param([switch]$NoBrowser,[switch]$Build,[ValidateRange(1024,65535)][int]$Port)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$options=@('scripts/local-operations.mjs','start')
if($Build){$options+='--build'}
if($PSBoundParameters.ContainsKey('Port')){$options+=@('--port',[string]$Port)}
& node @options
if($LASTEXITCODE -ne 0){throw 'DriveMatch startup stopped before readiness. Read the reason above. Data was preserved.'}
$origin=& node scripts/local-operations.mjs origin
if($LASTEXITCODE -ne 0){throw 'Cannot resolve the canonical URL.'}
if(-not $NoBrowser){Start-Process $origin}
