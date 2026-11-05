$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
& node scripts/local-operations.mjs diagnostics
exit $LASTEXITCODE
