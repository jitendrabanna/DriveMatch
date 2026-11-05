$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
$plan=Get-Content -LiteralPath tests/contracts/phase1-stages.json -Raw | ConvertFrom-Json
& node scripts/candidate-manifest.mjs
if($LASTEXITCODE -ne 0){throw 'Runtime must match the current candidate before acceptance.'}
& node scripts/acceptance-evidence.mjs begin
if($LASTEXITCODE -ne 0){throw 'Cannot begin acceptance evidence.'}
$run=Get-Content -LiteralPath test-results/acceptance-run.json -Raw | ConvertFrom-Json
$results=[System.Collections.Generic.List[object]]::new()
$logRoot="test-results/command-logs/$($run.runId)"
New-Item -ItemType Directory -Force -Path $logRoot | Out-Null
function Run-Check([string]$Name,[string]$Exe,[string[]]$Arguments){
  if($plan[$results.Count].name -ne $Name){throw 'Acceptance stage manifest does not match the runner.'}
  $at=(Get-Date).ToUniversalTime().ToString('o')
  $log="$logRoot/$($results.Count+1).log"
  & $Exe @Arguments | ForEach-Object { $_ -replace 'dm_session=[^;\s]+','dm_session=[REDACTED]' -replace 'dm_csrf=[^;\s]+','dm_csrf=[REDACTED]' } | Tee-Object -FilePath $log
  $code=$LASTEXITCODE
  if($Name -match 'browser|presenter journeys'){ & node scripts/redact-browser-evidence.mjs }
  $results.Add([pscustomobject]@{name=$Name;runId=$run.runId;command=($Exe+' '+($Arguments -join ' '));log=$log;startedAt=$at;completedAt=(Get-Date).ToUniversalTime().ToString('o');exitCode=$code;status=$(if($code -eq 0){'PASS'}else{'FAIL'})})
  $results | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath test-results/command-results.json -Encoding utf8
  if($code -ne 0){throw "Check failed: $Name (exit $code). Evidence preserved."}
}
Run-Check 'TypeScript' 'npm.cmd' @('run','typecheck')
Run-Check 'Local lifecycle unit checks' 'node' @('--test','--test-reporter=tap','tests/local-operations.test.mjs')
Run-Check 'Acceptance reporting guards' 'node' @('--test','--test-reporter=tap','tests/acceptance-report.test.mjs','tests/result-register.test.mjs')
Run-Check 'Versioned seed validation' 'npx.cmd' @('tsx','--test','--test-reporter=tap','tests/seed-validation.test.ts')
Run-Check 'Isolated seed database and reapplication' 'docker' @('compose','run','--rm','--no-deps','-v',"${PWD}/.local/bootstrap.json:/run/bootstrap.json:ro",'-v',"${PWD}/test-results:/evidence",'-v',"${PWD}/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro",'api','node','tests/seed-database.mjs')
Run-Check 'Decimal unit tests' 'npx.cmd' @('tsx','--test','--test-reporter=tap','tests/unit.test.ts')
Run-Check 'Handoff and atomic finance/selection' 'docker' @('compose','run','--rm','--no-deps','-v',"${PWD}/.local/bootstrap.json:/run/bootstrap.json:ro",'-v',"${PWD}/test-results:/evidence",'-v',"${PWD}/tests/finance.mjs:/app/tests/finance.mjs:ro",'api','node','tests/finance.mjs')
Run-Check 'Document provenance, retry and recipient permissions' 'docker' @('compose','run','--rm','--no-deps','-v',"${PWD}/.local/bootstrap.json:/run/bootstrap.json:ro",'-v',"${PWD}/test-results:/evidence",'-v',"${PWD}/tests/documents.mjs:/app/tests/documents.mjs:ro",'api','node','tests/documents.mjs')
Run-Check 'Persisted API journeys' 'npm.cmd' @('run','test:api')
Run-Check 'Atomic submission and independent outbound recovery' 'powershell' @('-NoProfile','-ExecutionPolicy','Bypass','-File','scripts/test-submission.ps1')
Run-Check 'Frozen snapshot download and permissions' 'npx.cmd' @('tsx','tests/snapshot-download.ts')
Run-Check 'S01-S13 scoped screen API checks' 'docker' @('compose','run','--rm','--no-deps','-v',"${PWD}/.local/bootstrap.json:/run/bootstrap.json:ro",'-v',"${PWD}/test-results:/evidence",'-v',"${PWD}/tests/screens-api.mjs:/app/tests/screens-api.mjs:ro",'api','node','tests/screens-api.mjs')
Run-Check 'Module and API contract boundaries' 'npm.cmd' @('run','test:structure')
Run-Check 'Internal request contracts' 'node' @('tests/openapi.mjs')
Run-Check 'Session, tenant, worker and environment security boundaries' 'powershell' @('-NoProfile','-ExecutionPolicy','Bypass','-File','scripts/test-security.ps1')
Run-Check 'Private configuration and runtime log redaction' 'node' @('tests/security-host.mjs')
Run-Check 'Security and actual scanner boundary tests' 'docker' @('compose','run','--rm','--no-deps','-v',"${PWD}/.local/bootstrap.json:/run/bootstrap.json:ro",'-v',"${PWD}/test-results:/evidence",'-v',"${PWD}/tests/deep.mjs:/app/tests/deep.mjs:ro",'api','node','tests/deep.mjs')
Run-Check 'Correction and worker crash lifecycle' 'npx.cmd' @('tsx','tests/lifecycle.ts')
Run-Check 'Remaining synthetic acceptance' 'npx.cmd' @('tsx','tests/acceptance.ts')
Run-Check 'Seed provenance and durable draft journeys' 'npx.cmd' @('tsx','tests/seed-journey.ts')
Run-Check 'Linked scenario demonstration' 'npx.cmd' @('tsx','tests/scenario-demonstration.ts')
Run-Check 'Firefox availability' 'node' @('tests/firefox-probe.mjs')
$browserArgs=@('playwright','test','--project=chromium','--project=webkit')
if((Get-Content test-results/firefox-probe.json -Raw | ConvertFrom-Json).status -eq 'PASS'){$browserArgs+='--project=firefox'}
Run-Check 'Available browser presenter journeys' 'npx.cmd' $browserArgs
Run-Check 'Restart and isolated restore' 'node' @('tests/recovery.mjs')
if($results.Count -ne $plan.Count){throw 'Acceptance stage list is incomplete.'}
Write-Host 'Phase 1 local test commands passed. Firefox OS-runtime and physical-device acceptance are tracked separately.'
