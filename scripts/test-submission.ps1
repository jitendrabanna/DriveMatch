$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
& node --check tests/submission.mjs
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
& npx.cmd tsx tests/prepare-submission.ts
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
& docker compose pause worker
if($LASTEXITCODE -ne 0){exit $LASTEXITCODE}
$result=1
try {
  & docker compose run --rm --no-deps -v "${PWD}/.local/bootstrap.json:/run/bootstrap.json:ro" -v "${PWD}/test-results:/evidence" -v "${PWD}/tests/submission.mjs:/app/tests/submission.mjs:ro" api node tests/submission.mjs
  $result=$LASTEXITCODE
} finally {
  & docker compose unpause worker
  if($LASTEXITCODE -ne 0){throw 'DriveMatch worker could not be resumed; inspect its status.'}
}
exit $result
