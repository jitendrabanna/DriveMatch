#!/usr/bin/env python3
"""Choose private UAT port mappings from the repository's Docker Compose services."""
import json
import os
from pathlib import Path
import subprocess
import sys


def ask_port(prompt, default=None):
    while True:
        hint = f" [{default}]" if default else ""
        value = input(f"{prompt}{hint}: ").strip() or default or ""
        if str(value).isascii() and str(value).isdigit() and 1 <= int(value) <= 65535:
            return int(value)
        print("Enter a TCP port from 1 to 65535.")


def ask_mapping(services, role, default_host, optional=False):
    while True:
        extra = " (Enter to skip)" if optional else ""
        service = input(f"{role} Compose service name{extra}: ").strip()
        if optional and not service:
            return None
        if service in services:
            break
        print("Use a service name from the list above.")
    ports = services[service].get("ports", [])
    targets = {p["target"] for p in ports if p.get("protocol", "tcp") == "tcp"}
    default = next(iter(targets)) if len(targets) == 1 else None
    target = ask_port(f"{role} TCP port inside {service}", default)
    published = ask_port(f"{role} free port on the Ubuntu host", default_host)
    return service, target, published


def main():
    config = Path(os.environ.get("UAT_CONFIG_DIR", "/etc/drivematch-uat")).resolve()
    env = config / "uat.env"
    overlay = config / "compose.uat.yaml"
    root = Path(__file__).resolve().parents[2]
    if not env.is_file():
        raise SystemExit(f"Configure {env} first. See README.md.")
    if overlay.exists():
        raise SystemExit(f"{overlay} already exists. Review or edit the existing override.")
    command = ["docker", "compose", "--project-directory", str(root), "-p", "drivematch-uat",
               "--env-file", str(env), "-f", str(root / "compose.yaml"), "config", "--format", "json"]
    # Interpolated values can contain secrets. Keep the model in process memory.
    model = json.loads(subprocess.check_output(command, cwd=root))
    services = model["services"]
    print("Service | container TCP targets in ports | expose")
    for service, spec in services.items():
        targets = [str(p["target"]) for p in spec.get("ports", [])
                   if p.get("protocol", "tcp") == "tcp"]
        expose = [str(p) for p in spec.get("expose", [])]
        print(f"{service} | {', '.join(targets) or '-'} | {', '.join(expose) or '-'}")
    print("Choose the browser-facing web service or gateway. Use a separate API mapping only if the browser needs it.")
    ui = ask_mapping(services, "Web", 18080)
    api = ask_mapping(services, "API", 18081, optional=True)
    if api and ui[2] == api[2]:
        raise SystemExit("Web and API host ports must differ. Run the wizard again.")
    selected = [ui] + ([api] if api else [])
    lines = ["# Private UAT port bindings, generated from compose.yaml.", "services:"]
    for name, spec in services.items():
        chosen = [m for m in selected if m[0] == name]
        if chosen or spec.get("ports"):
            lines.append(f"  {json.dumps(name)}:")
            if chosen:
                lines.append("    ports: !override")
                for _, target, published in chosen:
                    lines.append(f'      - "127.0.0.1:{published}:{target}/tcp"')
            else:
                lines.append("    ports: !reset []")
    os.umask(0o077)
    with overlay.open("x", encoding="utf-8") as out:
        out.write("\n".join(lines) + "\n")
    print(f"Saved {overlay}. Web host port: {ui[2]}.")
    if api:
        print(f"API host port: {api[2]}.")
    print("Review the file. Set probe.url to a confirmed HTTP(S) endpoint that returns 2xx.")
    print("Run uat.sh plan before deployment.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError, EOFError) as error:
        sys.exit(f"Port setup stopped: {error}")
