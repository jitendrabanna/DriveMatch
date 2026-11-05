$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
& node scripts/local-operations.mjs stop
if($LASTEXITCODE -ne 0){throw 'DriveMatch stop failed. No volumes were removed.'}
