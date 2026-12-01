"""Read quotas through installed CLIs; never submit a prompt or open a thread."""
import json
import os
from pathlib import Path
import selectors
import subprocess
import time


def codex_limits():
    process = subprocess.Popen(
        ["codex", "app-server", "--stdio"], stdin=subprocess.PIPE,
        stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
    )
    selector = selectors.DefaultSelector()
    selector.register(process.stdout, selectors.EVENT_READ)
    buffer = b""

    def request(message):
        process.stdin.write((json.dumps(message) + "\n").encode())
        process.stdin.flush()

    def response(identifier):
        nonlocal buffer
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            if b"\n" not in buffer:
                if not selector.select(max(0, deadline - time.monotonic())):
                    break
                chunk = os.read(process.stdout.fileno(), 65536)
                if not chunk:
                    break
                buffer += chunk
            while b"\n" in buffer:
                line, buffer = buffer.split(b"\n", 1)
                message = json.loads(line)
                if message.get("id") == identifier:
                    if "error" in message:
                        raise RuntimeError("Codex rechazó la consulta de cuotas")
                    return message["result"]
        raise TimeoutError("Codex no respondió a tiempo")

    try:
        request({"id": 1, "method": "initialize", "params": {
            "clientInfo": {"name": "dwm-usage", "version": "1.0"},
            "capabilities": {"experimentalApi": True},
        }})
        response(1)
        request({"method": "initialized"})
        request({"id": 2, "method": "account/rateLimits/read", "params": {}})
        result = response(2)
        limits = result.get("rateLimits") or {}
        windows = []
        for key in ("primary", "secondary"):
            window = limits.get(key)
            if not window:
                continue
            minutes = window.get("windowDurationMins")
            windows.append({
                "tag": {300: "5h", 10080: "7d"}.get(minutes, f"{minutes}m"),
                "windowMinutes": minutes, "usedPercentage": window.get("usedPercent"),
                "resetsAt": window.get("resetsAt"),
            })
        return {"family": "codex", "providerId": "codex",
                "source": "Codex account/rateLimits/read",
                "status": "ok" if windows else "no-data", "windows": windows}
    finally:
        selector.close()
        process.terminate()
        try:
            process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()
        process.stdin.close()
        process.stdout.close()


def grok_limits():
    result = subprocess.run(["grok", "usage", "--json"], capture_output=True, text=True, timeout=20, check=True)
    data = json.loads(result.stdout)
    used = data.get("usedPercent")
    # A missing period is not evidence for a 5h/7d window.
    return {"family": "grok", "providerId": "grok", "source": "grok usage --json",
            "status": "ok" if data.get("status") == "ok" and isinstance(used, (int, float)) else "unavailable",
            "note": f"Plan: {data.get('plan', '—')}",
            "windows": [] if used is None else [{
                "tag": data.get("period") if isinstance(data.get("period"), str) else "plan",
                "usedPercentage": used, "resetIn": data.get("resetsAt") or "",
            }]}


def main():
    binary = Path.home() / ".local/bin/usagebar"
    result = subprocess.run([str(binary), "collect", "--format", "v1", "--all",
                             "--quotas-only", "--panes", "[]"],
                            capture_output=True, text=True, check=True, timeout=45)
    report = json.loads(result.stdout)
    for family, collect in (("codex", codex_limits), ("grok", grok_limits)):
        # Explicit multiple-account configurations stay with the upstream collector.
        existing = [p for p in report.get("providers", []) if p.get("family") == family]
        if len(existing) > 1 or any(p.get("configured") for p in existing):
            continue
        try:
            provider = collect()
            provider["fetchedAtMs"] = int(time.time() * 1000)
        except Exception as error:
            provider = {"family": family, "providerId": family, "status": "unavailable",
                        "source": "CLI", "note": f"Consulta fallida ({type(error).__name__})", "windows": []}
        report["providers"] = [p for p in report.get("providers", []) if p.get("family") != family] + [provider]
    print(json.dumps(report))


if __name__ == "__main__":
    main()
