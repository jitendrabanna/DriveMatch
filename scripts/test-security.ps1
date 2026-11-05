$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
& node --check tests/security.mjs
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
& npx.cmd tsx tests/prepare-security.ts
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
& docker compose run --rm --no-deps -v "${PWD}/.local/bootstrap.json:/run/bootstrap.json:ro" -v "${PWD}/test-results:/evidence" -v "${PWD}/tests/security.mjs:/app/tests/security.mjs:ro" api node tests/security.mjs
exit $LASTEXITCODE
