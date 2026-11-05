# Local startup and recovery

Applies to the Phase 1 fictional salesperson demo in `D:\DriveMatch`. The single Docker Compose project is `drivematch`, containing `web`, `api`, `worker`, `postgres` and `scanner`. The retired port 56604 and other applications are not part of these commands.

## Everyday use

Start Docker Desktop in Linux-container mode. Node.js and Docker Compose must be on the Windows PATH. In PowerShell:

```powershell
Set-Location -LiteralPath D:\DriveMatch
.\Start-DriveMatch.ps1
```

The script waits for Docker, checks project ownership, the selected port and private configuration, checks the image's migration hashes, stops application writers, starts PostgreSQL/scanner, waits for the application database, applies checksum-checked migrations and safe seeds, checks fresh scanner definitions, then starts the application. It opens the browser only after all five services are running and the canonical API and frontend respond. Each readiness polling loop uses a three-minute deadline; individual Docker commands and image builds can take longer. An initial scanner signature download may need more time. Retry startup after the dependency is ready; never bypass the safety gate.

The default address is **http://localhost:7180**. Credentials remain in the private, gitignored `.local/DEMO_ACCESS.txt`; startup does not reset passwords. No scheduled startup task was installed by this change. Run this script once after Docker Desktop starts, or use it as the action of a separately configured Windows logon task with `-NoBrowser`.

```powershell
.\Start-DriveMatch.ps1 -NoBrowser  # same readiness checks, no browser window
.\Start-DriveMatch.ps1 -Build      # rebuild the reviewed source after a code change
.\Diagnostics-DriveMatch.ps1       # JSON READY/NOT_READY; exit 0/1
.\Stop-DriveMatch.ps1              # stop this project, retaining all data
```

Diagnostics check local Docker, checkout/port ownership, network/environment configuration, all five running services, PostgreSQL, migration checksums, scanner freshness and the API/frontend. An API responding while its worker is stopped is NOT_READY. READY is local operational readiness, not business or production acceptance. Diagnostics do not print environment secrets or document contents.

Normal stop/start preserves database volumes, private object storage, keys, source effective dates, permanent references, snapshots, receipts and completed destination deliveries. No destructive seed or volume removal is part of startup.

## A port is occupied

The script refuses a conflicting listener without killing it or selecting a random port. If you deliberately choose 7181, run:

```powershell
.\Start-DriveMatch.ps1 -Port 7181
```

This persists the single selected port in the private, port-only `.env` file, changes the web binding and API/worker canonical origin, and updates the URL in the private access guide. It replaces the previous binding; it does not create a second application. Later starts, diagnostics and backups use the saved selection. Return explicitly with `-Port 7180` once that port is free. Existing unrecognized `.env` contents cause a refusal instead of being overwritten.

Cookies are host-scoped, not port-scoped. Close old tabs and sign in at the selected URL after changing ports. SameSite/HttpOnly session cookies and origin/CSRF checks remain enforced; old-origin mutations are denied. Do not use the retired 56604 URL. Tests and older reports that explicitly name 7180 refer to that recorded test environment.

## Safe seeds, failure recovery and reset

Ordinary startup reapplies versioned, validated seeds idempotently. It checks the migration ledger and installation metadata; it does not erase purchases, rewrite scenario masters, extend an expired offer, resequence references or regenerate keys. Seed editing/import is a reviewed source change followed by `-Build`, never a direct SQL workaround. Applied migrations must remain unchanged; add a new migration for an approved change.

If migration/seed validation fails, application writers remain stopped. Run diagnostics, identify the mismatching build/ledger and restore the reviewed matching source/image or add the necessary migration. Do not delete the database to make startup pass. If Docker is unavailable, start Docker Desktop and rerun. If `.local/settings.json` is absent while DriveMatch containers or volumes exist, startup refuses to generate replacement keys. Recover the original private files from their separate secure recovery copy.

Start, stop and backup share `.local/operation.lock`. Concurrent operations are refused. After a forcibly interrupted command, inspect its non-secret `owner.json` (PID, operation and UTC start time), verify the process and any DriveMatch one-off containers have ended, and inspect service state. Do not remove a live lock. Once the owner is confirmed gone, archive that exact lock directory within `.local`, run diagnostics, then explicitly restart. No automatic lock-breaking or process killing occurs.

For a new presentation, use **New application** and a named scenario. Existing work stays available. There is deliberately no one-click destructive reset. A full reset requires a separate explicit request naming this checkout and its exact Compose-owned volumes, a verified backup plus separately recoverable keys, and a reviewed list of what will be discarded. No reset was executed for this work. Do not use `down -v`, Docker prune, bulk container deletion, or folder cleanup as recovery steps. Do not delete `.local` to reset a password; the named password-reset helper is separate and preserves the encryption keys.

## Encrypted backup and isolated restore

With the existing DriveMatch database running:

```powershell
node scripts/backup.mjs
node scripts/verify-restore.mjs "D:\DriveMatch\.local\backups\<exact timestamp printed above>"
```

Backup stops only this project's web/API/worker during capture and returns **only the services that were running before backup** to their previous running state. An intentionally stopped worker stays stopped. A failed/partial backup is not reported as complete. Overlapping lifecycle operations are refused.

A complete metadata-version-2 directory contains:

| Artifact | Content |
|---|---|
| `database.aes` | AES-256-GCM authenticated PostgreSQL custom-format dump |
| `objects.aes` | Authenticated private object archive: originals, previews, fixtures, snapshots and outbound payloads |
| `inventory.aes` | Authenticated exact document/version/hash, purchase, mapping, job, receipt, withdrawal and migration inventory |
| `manifest.json` | UTC capture time, hashes, byte counts, PostgreSQL version/pinned image, application image IDs and consistency boundary |

The key stays in `.local/settings.json`, outside the backup artifact. Keep a protected recovery copy of the original private configuration and keys **separately** from backup files. No key is printed. Missing/wrong keys or changed encrypted bytes fail authentication. Losing the original key prevents recovery. The current host helper bounds each Docker capture output to 256 MiB; this is a local demo tool, not a streaming large-estate backup product.

The verifier accepts a trusted local backup, decrypts and checks hashes before creating a uniquely named `drivematch-restore-<suffix>` Compose project. It pins the reviewed PostgreSQL image, rejects an incompatible recorded image, restores DB plus objects with `network_mode: none` and no published ports, and compares the encrypted inventory. It verifies every referenced original/fixture/snapshot/payload hash and all saved previews. Withdrawal and accepted/pending delivery states must survive unchanged. No restored API, web or worker starts. Finally it removes only its ownership-labelled test container and its anonymous test volume; the presenter database and volumes are untouched. Redacted results are in `test-results/restore-results.json` and `recovery-results.json`.

Legacy backups without an encrypted inventory receive an explicit reduced-verification result; they cannot prove original job/mapping equality from a missing inventory. Only restore trusted artifacts: PostgreSQL backups can contain executable database definitions.

**Disaster recovery is not automatic promotion.** First recover the matching code/image and original keys, verify the selected backup in isolation, preserve the damaged presenter dataset, and reconcile any subsequent work before planning a separate restoration/promotion. Keep outbound workers stopped until exact mappings, receipts, withdrawal permissions and hashes have been checked. The supplied verifier intentionally destroys its test copy after checking it; it is not an in-place presenter restore command. No experiment was performed over saved demo work.

These backups are on the same host. No off-device destination, retention-deletion schedule, unattended backup task, PITR/WAL recovery or RPO/RTO guarantee is configured by this section. No backup has been automatically deleted.

## Physical tablet / LAN testing

`localhost` on a tablet refers to the tablet, not this Windows computer. The current publish address is loopback only; PostgreSQL, API, worker and scanner have no host ports. No firewall/router changes were made. The scanner can download signatures separately from business traffic; this is not an air-gapped deployment.

Before a controlled device test, agree the private LAN hostname/IP, selected devices, network access boundary and certificate trust. Configure trusted HTTPS, the single canonical origin, secure cookies and allowed origin consistently, then run camera/permission/upload/session tests on the actual devices. A network interface binding or certificate change requires a reviewed deployment change; the current startup validator intentionally rejects non-loopback publishing. Do not simply change `127.0.0.1` to `0.0.0.0`, disable CSRF or assume desktop emulation proves physical camera support.

## References

- [Docker startup order and readiness](https://docs.docker.com/compose/how-tos/startup-order/): starting a container alone is not readiness.
- [Docker Compose up](https://docs.docker.com/reference/cli/docker/compose/up/): container recreation and mounted-volume preservation.
- [PostgreSQL 18 pg_restore](https://www.postgresql.org/docs/18/app-pgrestore.html): restore failure handling and trusted-backup considerations.
