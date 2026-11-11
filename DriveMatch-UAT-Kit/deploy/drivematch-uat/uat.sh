#!/usr/bin/env bash
# DriveMatch UAT. Run on the Ubuntu server, from a Git clone of the project.
set -euo pipefail

fail() { echo "DriveMatch UAT: $*" >&2; exit 1; }
usage() { echo "Usage: bash uat.sh {plan|deploy} FULL_MAIN_SHA | start | status | logs [SERVICE] | stop" >&2; exit 2; }
[ "$#" -gt 0 ] || usage
action=$1
shift
case "$action" in
  plan|deploy) [ "$#" -eq 1 ] || usage ;;
  start|status|stop) [ "$#" -eq 0 ] || usage ;;
  logs) [ "$#" -le 1 ] || usage ;;
  *) usage ;;
esac

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
root=$(git -C "$script_dir" rev-parse --show-toplevel)
cd -- "$root"
project=drivematch-uat
settings=${UAT_CONFIG_DIR:-/etc/drivematch-uat}
[[ "$settings" = /* ]] || fail "Set UAT_CONFIG_DIR to an absolute path."
[[ -r "$settings/uat.env" ]] || fail "Create $settings/uat.env with the approved UAT settings."
[[ -f compose.yaml ]] || fail "Missing compose.yaml in the repository root."
dc=(docker --host unix:///var/run/docker.sock compose --project-directory "$root"
    --project-name "$project" --env-file "$settings/uat.env" -f "$root/compose.yaml")
override="$settings/compose.uat.yaml"
if [[ -e "$override" ]]; then
  [[ -r "$override" ]] || fail "Cannot read $override."
  dc+=(-f "$override")
fi

verify_release() {
  local sha=$1 head changes
  [[ "$sha" =~ ^([0-9a-f]{40}|[0-9a-f]{64})$ ]] || fail "Supply the full lowercase Git commit ID."
  head=$(git rev-parse HEAD)
  [[ "$head" == "$sha" ]] || fail "Select the approved commit first: git switch --detach $sha"
  changes=$(git status --porcelain=v1 --untracked-files=all)
  [[ -z "$changes" ]] || fail "Git checkout has local changes. Inspect git status."
  git fetch --no-tags origin refs/heads/main:refs/remotes/origin/main
  git merge-base --is-ancestor "$sha" refs/remotes/origin/main || fail "$sha is outside the fetched origin/main history."
  echo "Release: $sha (in origin/main)"
}

probe=
read_settings() {
  if [[ -r "$settings/probe.url" ]]; then
    probe=$(<"$settings/probe.url")
    probe=${probe%$'\r'}
  fi
  if [[ "$action" != plan ]]; then
    command -v curl >/dev/null || fail "Install curl to verify the release."
    [[ -n "$probe" ]] || fail "Set the real loopback UI or readiness URL in $settings/probe.url."
  fi
}

review_config() {
  # JSON can include credentials. Send it directly to the filter, never to disk or stdout.
  "${dc[@]}" config --format json | python3 /dev/fd/3 "$project" "$probe" 3<<'PY'
import json
import sys
from urllib.parse import urlsplit

project, url = sys.argv[1:]
model = json.load(sys.stdin)
errors = []
bindings = set()
prefixes = (project + "_", project + "-")

def check_name(label, name):
    if name and not name.startswith(prefixes):
        errors.append(f"{label} {name!r} needs a dedicated {project} name in the UAT override.")

for kind in ("volumes", "networks"):
    for key, item in (model.get(kind) or {}).items():
        item = item or {}
        name = item.get("name", f"{project}_{key}")
        scope = "external" if item.get("external") else "managed"
        print(f"{kind}: {key} -> {name} ({scope})")
        check_name(kind, name)
        if kind == "networks" and (item.get("driver") in ("host", "macvlan", "ipvlan") or name == "host"):
            errors.append(f"Network {key} bypasses the expected private bridge configuration.")

for service, spec in model["services"].items():
    print(f"Service: {service}")
    check_name("container_name for " + service, spec.get("container_name"))
    if spec.get("network_mode") == "host":
        errors.append(f"{service} uses host networking. Configure a private bridge network.")
    for port in spec.get("ports") or []:
        host = port.get("host_ip", "")
        published = str(port.get("published") or "")
        proto = port.get("protocol", "tcp")
        print(f"  port {host or '*'}:{published or 'automatic'} -> {port['target']}/{proto}")
        if host not in ("127.0.0.1", "::1"):
            errors.append(f"{service} publishes outside loopback. Replace its ports in the UAT override.")
        if published.isdecimal() and proto == "tcp":
            bindings.add((host, int(published)))
    for mount in spec.get("volumes") or []:
        mode = "read-only" if mount.get("read_only") else "read-write"
        print(f"  {mount['type']} {mount.get('source', '(anonymous)')} -> {mount['target']} ({mode})")

if url:
    try:
        target = urlsplit(url)
        host, port = target.hostname, target.port
        if (target.scheme not in ("http", "https") or host not in ("127.0.0.1", "::1")
                or target.username is not None or target.password is not None or target.fragment
                or target.query or any(c.isspace() or ord(c) < 32 or ord(c) == 127 for c in url)):
            raise ValueError()
        if (host, port) not in bindings:
            errors.append("probe.url must use an explicit TCP host port listed for a UAT service.")
    except ValueError:
        errors.append("Use a loopback http(s)://host:port/path in probe.url without credentials, query, or fragment.")
else:
    print("Set probe.url to a listed loopback TCP host port and a real readiness or UI path before deploying.")
for error in errors:
    print(error, file=sys.stderr)
sys.exit(1 if errors else 0)
PY
}

probe_release() {
  local attempt code
  for attempt in {1..8}; do
    if code=$(curl -q --noproxy '*' --connect-timeout 2 --max-time 4 --silent \
        --output /dev/null --write-out '%{http_code}' -- "$probe") && [[ "$code" =~ ^2[0-9]{2}$ ]]; then
      echo "Loopback GET succeeded (HTTP $code)."
      return
    fi
    if [[ "$attempt" -lt 8 ]]; then sleep 2; fi
  done
  fail "Loopback probe failed (last HTTP code ${code:-000}). Check status and service logs."
}

case "$action" in
  plan|deploy)
    verify_release "$1"
    read_settings
    review_config
    if [[ "$action" == deploy ]]; then
      "${dc[@]}" up -d --build --wait --wait-timeout 180
      probe_release
    fi ;;
  start)
    read_settings
    review_config
    # Preserve original containers, images and persistent data.
    existing=$("${dc[@]}" ps --all --quiet)
    [[ -n "$existing" ]] || fail "No UAT containers exist. Use deploy FULL_MAIN_SHA for the first release."
    "${dc[@]}" start
    probe_release ;;
  status) "${dc[@]}" ps --all ;;
  logs) "${dc[@]}" logs --tail 100 "$@" ;;
  stop) "${dc[@]}" stop ;;
esac
