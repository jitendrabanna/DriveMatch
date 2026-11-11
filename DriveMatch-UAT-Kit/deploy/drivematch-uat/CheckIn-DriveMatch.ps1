#requires -Version 5.1
[CmdletBinding()]
param(
    [ValidateSet('Review', 'Stage', 'Commit', 'Push')]
    [string]$Action = 'Review',
    [string]$Message = 'Add DriveMatch application and UAT deployment scripts'
)

$ErrorActionPreference = 'Stop'
# Native exit codes are checked explicitly, including git grep's no-match exit.
$PSNativeCommandUseErrorActionPreference = $false
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path

function Invoke-Git {
    & git --no-optional-locks -C $root @args
    if ($LASTEXITCODE -ne 0) { throw "Git failed (exit $LASTEXITCODE). Check the output above." }
}

function Assert-FileSet([switch]$Index) {
    $listArgs = @('--cached')
    $scope = '--cached'
    if (-not $Index) {
        $listArgs += @('--others', '--exclude-standard')
        $scope = '--untracked'
    }
    $files = @(Invoke-Git ls-files @listArgs)
    $flagged = @($files | Where-Object {
        $name = ($_ -split '/')[-1]
        ($name -match '^(\.env($|\.)|.+\.env$)' -and $name -notmatch '\.(example|template|sample)$') -or
        ($_ -match '(^|/)(node_modules|\.venv|playwright-report|test-results)/') -or
        ($_ -match '(^|/)(\.secrets?|secrets)/' -and $name -notmatch '(\.example|\.template|\.sample|^\.gitkeep)$') -or
        ($name -match '^(id_rsa|id_ed25519)$|\.(pfx|p12|key|pem|bak|dump|db|sqlite|sqlite3)$') -or
        ($_ -match '(^|/)(uploads?|scans?|customer[-_]documents?|kyc)/.*\.(pdf|zip|jpe?g|png|tiff?|docx?|xlsx?|csv)$')
    })
    if ($flagged.Count) {
        $flagged | Select-Object -First 20 | ForEach-Object { Write-Host "  Review path: $_" }
        throw "Found $($flagged.Count) sensitive or generated candidate path(s). Review the files and index, adjust .gitignore or move private data outside the repo, then retry."
    }
    # Git prints only matching filenames. Also inspect the actual changes privately.
    $markers = '-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{60,}'
    $matchesFound = @(& git --no-optional-locks -C $root grep $scope -I -l -E -e $markers -- .)
    if ($LASTEXITCODE -eq 0) {
        $matchesFound | Select-Object -First 20 | ForEach-Object { Write-Host "  Inspect privately: $_" }
        throw 'A private key or access-token pattern matched. Remove the sensitive value and rotate a real exposed credential before sharing.'
    }
    if ($LASTEXITCODE -ne 1) { throw 'Git could not inspect the candidate contents.' }
}

function Assert-FullyStaged {
    if (@(Invoke-Git status --porcelain=v1 --untracked-files=all | Where-Object { $_.Length -gt 1 -and $_[1] -ne ' ' }).Count) {
        throw 'Unstaged changes, conflicts or new files remain. Review and stage the intended snapshot.'
    }
    $indexed = @(Invoke-Git ls-files)
    $required = @('compose.yaml', 'Dockerfile', 'deploy/drivematch-uat/uat.sh',
        'deploy/drivematch-uat/prepare-ports.py', 'deploy/drivematch-uat/.gitattributes',
        'deploy/drivematch-uat/README.md', 'deploy/drivematch-uat/CheckIn-DriveMatch.ps1')
    foreach ($path in $required) {
        if ($indexed -cnotcontains $path) { throw "Missing from Git: $path. Review the ignore rules and filename case." }
    }
    if (-not ($indexed -clike 'api/*') -or -not ($indexed -clike 'web/*')) {
        throw 'The index must contain the application source under api/ and web/. Review ignore rules and nested repositories.'
    }
}

$actualRoot = (Resolve-Path -LiteralPath (Invoke-Git rev-parse --show-toplevel)).Path
if ($root -ne $actualRoot -or -not (Test-Path -LiteralPath (Join-Path $root 'compose.yaml')) -or
    -not (Test-Path -LiteralPath (Join-Path $root 'api') -PathType Container) -or
    -not (Test-Path -LiteralPath (Join-Path $root 'web') -PathType Container)) {
    throw 'Install this file under deploy/drivematch-uat/ in the DriveMatch repository root.'
}
if ((Invoke-Git symbolic-ref --short HEAD) -ne 'main') { throw 'This check-in procedure expects local main.' }

switch ($Action) {
    Review {
        Invoke-Git status --short --untracked-files=all
        Assert-FileSet
        Invoke-Git add --dry-run -A
        Write-Host 'Review ignored paths, docs/ and seeds/ locally for customer data, credentials and sample users.'
    }
    Stage {
        Assert-FileSet
        Invoke-Git add -A
        Assert-FileSet -Index
        Assert-FullyStaged
        Invoke-Git diff --cached --stat
        Write-Host 'Review git diff --cached locally and run the repository tests before Commit.'
    }
    Commit {
        Assert-FullyStaged
        Assert-FileSet -Index
        Invoke-Git commit -m $Message
        Invoke-Git rev-parse HEAD
    }
    Push {
        if (@(Invoke-Git status --porcelain=v1 --untracked-files=all).Count) { throw 'Push requires a clean working tree and index.' }
        Assert-FullyStaged
        Assert-FileSet -Index
        $sha = Invoke-Git rev-parse --verify HEAD
        if (@(Invoke-Git remote) -notcontains 'origin') { throw 'Set origin to your DriveMatch repository URL first.' }
        $fetchUrl = Invoke-Git remote get-url origin
        $pushUrls = @(Invoke-Git remote get-url --push --all origin)
        if ($pushUrls.Count -ne 1 -or $pushUrls[0] -cne $fetchUrl) { throw 'Use an origin with the same single fetch and push URL for this verification.' }
        # Suppress transport output: Git can include a credential-bearing remote URL in errors.
        $ErrorActionPreference = 'Continue'
        & git -C $root push --quiet -u origin refs/heads/main:refs/heads/main *> $null
        if ($LASTEXITCODE -ne 0) { throw 'Push failed. Check connectivity, authentication, remote history and branch protection. Use the PR route if main is protected.' }
        $remote = & git -C $root ls-remote --exit-code origin refs/heads/main 2>$null
        $verifyExitCode = $LASTEXITCODE
        $ErrorActionPreference = 'Stop'
        if ($verifyExitCode -ne 0 -or (($remote -split '\s+')[0] -ne $sha)) { throw 'Unable to verify the pushed main commit. Recheck before deploying.' }
        Write-Host "Verified origin/main: $sha"
    }
}
