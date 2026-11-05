# DriveMatch UAT deployment

Use this runbook for a Windows development checkout at `D:\DriveMatch` and a dedicated Ubuntu UAT host. It uses the project's root `compose.yaml`, a private SSH tunnel, and a release commit from `origin/main`. The application source, actual environment variables, database engine, web port and migration commands must be read from your checkout. The scripts can be checked into the repository alongside the application.

## 1. Check in the application on Windows

Save the ZIP under Downloads. Open PowerShell. The archive contains files under `deploy/drivematch-uat/`. If the destination already exists, compare the files before copying.

```powershell
Set-Location D:\DriveMatch
$zip = Join-Path "$env:USERPROFILE\Downloads" 'DriveMatch-UAT-Kit.zip'
Expand-Archive -LiteralPath $zip -DestinationPath .
$check = '.\deploy\drivematch-uat\CheckIn-DriveMatch.ps1'
& $check -Action Review
```

If Windows blocks the downloaded script, inspect it first. If your organization permits, run `Unblock-File -LiteralPath $check` and repeat Review.

Review the candidate files and exclusions. Include the source in `api/`, `web/`, reviewed migrations, synthetic seeds, tests, manifests, lockfiles, Docker files and startup scripts. Check the modified `.gitignore` and new `.dockerignore` separately. Exclude real environment files, tokens, private keys, customer/KYC files, database copies, dependency caches and local test output from Git and Docker build contexts. The helper screens common patterns. Open `docs/`, `seeds/`, the Compose file and Dockerfile privately to check anything a pattern could miss. Review ignored paths for missing source with `git status --short --ignored`. If you find a private file already staged or tracked, resolve that index entry before committing.

```powershell
& $check -Action Stage
git diff --cached --name-status
git diff --cached
```

Press `q` to leave the diff viewer. The Stage action uses `git add -A`, which also stages reviewed deletions. Run the tests specified in your root README, including the relevant API/web tests. Inspect `Test-DriveMatch-StaffAccess.ps1` for the test URL, credentials and parameters before using it against your local test instance. Check that Compose and your application build with the intended local test settings. These settings and test reports should stay outside the commit. If any source changes during testing, review and stage again.

```powershell
& $check -Action Commit
git remote
```

If `origin` already exists, verify privately that its fetch and push destination is **your DriveMatch repository**. If none exists, create an empty private repository in the intended account, copy its clone URL without embedded credentials and add it once.

```powershell
$repoUrl = Read-Host 'Paste the DriveMatch clone URL'
git remote add origin $repoUrl
```

Check your repository workflows for any deployments triggered by a push to main. If direct pushes to main are allowed, run the Push action.

```powershell
& $check -Action Push
```

Proceed when the script prints `Verified origin/main:` and the full commit ID. Record that ID.

**Protected main.** If a pull request is required and remote main already exists, publish your local commit to a new branch.

```powershell
$review = 'uat/drivematch-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
git switch -c $review
git push -u origin $review
```

Open a PR from that branch into `main`, run the required checks and merge. After the merge, use the full resulting commit on main as the release ID, including the new SHA after a squash merge. Fetch and confirm it against the merged PR and the remote.

```powershell
git fetch origin main
git log -1 --oneline origin/main
git ls-remote --exit-code origin refs/heads/main
```

If main advances again, use the merged PR's specific approved commit. The deployment helper verifies it is in main's history. If Git reports unrelated histories or a rejected non-fast-forward, inspect the destination and branch history before reconciling. Keep your local commit. An initial empty remote with rules blocking its first push needs the repository owner's normal branch initialization process.

## 2. Prepare Ubuntu and clone the release

Use an SSH-enabled Ubuntu server and a trusted deployment account with access to the local Docker Engine socket. Docker's Ubuntu guide includes the apt repository setup for Ubuntu 26.04 LTS. Install Docker Engine with the Compose plugin (`docker compose`), Buildx, Git, curl and Python 3. Use a current Engine (28 or newer) and Compose 2.24.4 or newer for private port overrides. The kit targets rootful Docker Engine on `/var/run/docker.sock`; grant Docker access only to the deployment administrator. [Docker Engine installation on Ubuntu](https://docs.docker.com/engine/install/ubuntu/)

Run on Ubuntu, one step at a time. If any command fails, resolve it before continuing.

```bash
git --version
python3 --version
curl --version
docker version
docker compose version
docker run --rm hello-world
```

For a private repository, configure the UAT account with read access to the correct DriveMatch repository. With GitHub, a read-only deploy key scoped to that repository works. Verify the Git host's SSH fingerprint on first use. [GitHub deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys)

```bash
read -r -p 'DriveMatch clone URL: ' repo
read -r -p 'Full approved DriveMatch main commit: ' release
sudo install -d -m 750 -o "$(id -un)" -g "$(id -gn)" /opt/drivematch-uat
git clone --branch main --single-branch "$repo" /opt/drivematch-uat
cd /opt/drivematch-uat
git switch --detach "$release"
git rev-parse HEAD
```

The last line must show the exact recorded release ID. On a later release, use the existing clone, run `git fetch origin main`, then select the new approved SHA. The scripts use the fixed Compose project name `drivematch-uat`.

## 3. Configure this UAT instance

Read `compose.yaml`, the Dockerfile, root README, `Start-DriveMatch.ps1`, `migrations/` and `seeds/` together. Identify the browser-facing process and its **container listening port**, browser-to-API route, database and uploads path, required variables and initialization order. If the Windows script starts part of the application outside Compose, port that step or add the missing UAT service before deploying. A successful Compose build can still omit part of an application.

```bash
sudo install -d -m 700 -o "$(id -un)" -g "$(id -gn)" /etc/drivematch-uat
umask 077
touch /etc/drivematch-uat/uat.env
chmod 600 /etc/drivematch-uat/uat.env
nano /etc/drivematch-uat/uat.env
```

Use the actual variable names from DriveMatch. Supply dedicated UAT credentials, signing/session keys, UAT database and storage, browser/API URLs, and approved test destinations for dealer CRM/DMS and bank submissions. Configure any required Compose profiles deliberately. If the web build embeds an API base URL, set it before building. Prefer the same-origin path if the application supports it. A separate API URL must be reachable from the tester's browser with matching allowed origins.

`--env-file` supplies Compose interpolation values. If a service declares a separate `env_file:`, bind-mounted config or secret, supply its required path as well. Keep sensitive files outside version control and build contexts. The shell takes precedence over `--env-file`; use a fresh UAT shell free of development overrides. [Compose environment interpolation](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)

**Choose the ports.** The wizard reads the current services and asks which one serves the web UI, the TCP port inside it and a free Ubuntu host port. Press Enter at the optional API service if the UI already proxies API calls. The suggested private host ports are 18080 for web and 18081 for a separate API. The wizard writes a first-time external override and removes other published ports from the selected configuration. If you already have an override, review it manually. [Compose port override rules](https://docs.docker.com/reference/compose-file/merge/)

```bash
cd /opt/drivematch-uat
python3 deploy/drivematch-uat/prepare-ports.py
nano /etc/drivematch-uat/probe.url
```

Enter **one URL** in `probe.url`. Use a real loopback endpoint on a chosen host port that returns HTTP 2xx to a GET without credentials, a query string or a redirect. For example, `http://127.0.0.1:18080/` works **if** the web service uses HTTP there and serves its login page with 200 at that path. If `/` redirects, use the final login page or the actual readiness route. HTTPS requires a trusted certificate valid for the loopback address.

## 4. Preview and deploy

```bash
cd /opt/drivematch-uat
bash deploy/drivematch-uat/uat.sh plan "$release"
```

Review the listed services, host ports, volumes, networks and bind mounts. The plan fetches main and verifies the selected commit and clean checkout before rendering the merged configuration. It prints resource names and mount paths while keeping the interpolated environment values out of the summary.

| Verify before first startup | What to look for |
| --- | --- |
| Database and uploads | Dedicated UAT database, persistent named volume or protected UAT path, and sufficient disk space. Check the database and upload connections inside the actual application config. |
| Mounts and names | Replace Windows paths, developer source mounts, shared storage and fixed container/network/volume names as needed in the UAT override. Use dedicated names beginning with `drivematch-uat-` or `drivematch-uat_`. Naming alone cannot prove data isolation. |
| Migration sequence | Check startup scripts, entrypoints and the README. For first-boot migrations built into the application, start against the new UAT database. If a separate migration job is required, complete the documented database-start/migrate/app-start sequence with the same Compose project/files. Verify the resulting schema version. |
| Seed data | Inspect `seeds/` and startup behavior. Use only approved synthetic UAT users, vehicles and offers. Check for seeded default staff credentials. |
| Updating an existing UAT | Record the current release ID and take a restorable, consistent backup of UAT data, uploads and required keys before any schema-changing deployment. |

If the plan flags a fixed volume or container name, edit the corresponding entry in `/etc/drivematch-uat/compose.uat.yaml`. For example, under the actual service key, set `container_name: drivematch-uat-api` for the API if appropriate. Under the actual top-level volume key, set `name: drivematch-uat_database` for a dedicated database volume. Inspect any external volume before use and preserve service DNS aliases needed by the application.

If a dedicated migration command is required, derive its service and command from the project. To invoke that command manually with the same project, use this Bash array from the repo root. Include the final `-f` only when that override exists.

```bash
dc=(docker --host unix:///var/run/docker.sock compose --project-directory "$PWD" -p drivematch-uat
    --env-file /etc/drivematch-uat/uat.env -f compose.yaml)
if [[ -f /etc/drivematch-uat/compose.uat.yaml ]]; then
  dc+=(-f /etc/drivematch-uat/compose.uat.yaml)
fi
"${dc[@]}" config --services
```

For example, use `"${dc[@]}" up -d ACTUAL_DB_SERVICE` and the repository's documented migration job if its instructions call for a pre-start migration. Replace the service token with an actual name. Avoid repeating a migration or seed already performed by the entrypoint. If the order or command is undocumented, confirm that part of the repository before first startup.

After the plan passes, complete the data steps above and run the deployment.

```bash
bash deploy/drivematch-uat/uat.sh deploy "$release"
bash deploy/drivematch-uat/uat.sh status
```

The deploy action builds and starts the Compose services, waits for the stack and checks the configured URL for HTTP 2xx. A failed probe can leave containers running for diagnosis. Use `status` and `logs` to investigate. The Git ID identifies the source snapshot. Reproducible image builds also require pinned dependencies and image versions. [Compose startup and health behavior](https://docs.docker.com/reference/cli/docker/compose/up/)

## 5. Open DriveMatch from Windows

Use the ports selected in the wizard. This PowerShell example assumes web on 18080. Enter the real UAT SSH user and hostname/IP. Keep the terminal open.

```powershell
$target = Read-Host 'UAT SSH user@hostname'
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18080:127.0.0.1:18080 $target
```

Open `http://127.0.0.1:18080` if the web listener uses HTTP. Use the application-configured browser origin consistently. If you configured a separate browser-facing API on 18081, use this tunnel.

```powershell
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18080:127.0.0.1:18080 -L 127.0.0.1:18081:127.0.0.1:18081 $target
```

Sign in as a UAT staff user. Using a synthetic applicant, complete a dealer journey from loan requirement through offer selection. Verify the DriveMatch Reference ID, upload a test document, confirm staff access restrictions, and check both outbound submissions against their approved simulator/test destinations. Stop and start UAT, then reopen the same record and document to verify persistence. If the UI loads but data requests fail, check the browser's API URL, chosen API tunnel, allowed origin and credentials configuration.

## 6. Day-to-day commands on Ubuntu

```bash
cd /opt/drivematch-uat
bash deploy/drivematch-uat/uat.sh status
bash deploy/drivematch-uat/uat.sh logs
bash deploy/drivematch-uat/uat.sh stop
bash deploy/drivematch-uat/uat.sh start
```

Run each command when needed. Add a real service name after `logs` to limit output; redact application logs before sharing. `stop` leaves containers and volumes in place. `start` resumes a previously deployed stack. Use `deploy` after changing code, images or UAT configuration. For automatic recovery after a host reboot, enable Docker at boot and verify the intended restart policies for each long-running service. Exclude one-off migration jobs from continuous restart policies.

For a failed release, keep the current data and capture status/logs first. Select the previous approved commit and its matching config. If the database schema remains compatible, rerun plan and deploy, then repeat the functional checks. If the schema or document layout changed incompatibly, restore the matching UAT snapshot before running the previous release. Avoid volume-removal options during recovery.
