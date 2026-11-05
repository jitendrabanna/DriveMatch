$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
& node scripts/test-staff-access.mjs
if($LASTEXITCODE -ne 0){throw 'A staff-access check failed. Review the evidence folder printed above; no presenter account was intentionally changed.'}
Write-Output 'Staff access checks passed. Riya and boundary retain their existing access. The temporary test account is disabled.'
