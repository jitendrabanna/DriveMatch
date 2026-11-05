$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
$manifest=Get-Content -LiteralPath package.json -Raw | ConvertFrom-Json
$lock=Get-Content -LiteralPath package-lock.json -Raw | ConvertFrom-Json -AsHashtable
$results=@()
foreach($entry in @($manifest.dependencies.PSObject.Properties)+@($manifest.devDependencies.PSObject.Properties)) {
  if($entry.Value -notmatch '^\d+\.\d+\.\d+$'){throw "Dependency is not exactly pinned: $($entry.Name)"}
  $raw=& npm.cmd view "$($entry.Name)@$($entry.Value)" version engines peerDependencies dist.integrity repository.url --json --fetch-timeout=20000 --fetch-retries=0
  if($LASTEXITCODE -ne 0){throw "Registry verification failed: $($entry.Name)"}
  $metadata=($raw -join "`n") | ConvertFrom-Json
  if($metadata.version -ne $entry.Value -or $metadata.'dist.integrity' -ne $lock.packages["node_modules/$($entry.Name)"].integrity){throw "Version or integrity mismatch: $($entry.Name)"}
  $results+=[pscustomobject]@{name=$entry.Name;version=$metadata.version;engines=$metadata.engines;peerDependencies=$metadata.peerDependencies;repository=$metadata.'repository.url';integrityMatches=$true}
}
@{at=(Get-Date).ToUniversalTime().ToString('o');source='npm publisher metadata via npm view';results=$results} | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath test-results/structure-dependency-verification.json -Encoding utf8
& npm.cmd ls --all --omit=optional --json | Set-Content -LiteralPath test-results/structure-dependency-tree.json -Encoding utf8
if($LASTEXITCODE -ne 0){throw 'Installed dependency tree failed compatibility checks'}
Write-Host "Verified $($results.Count) published versions, lockfile integrities and installed dependency tree. No versions changed."
