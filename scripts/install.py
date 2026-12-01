"""Install this prototype without replacing another mod or existing bindings."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
home = Path(os.environ.get("HERDR_APP_HOME", Path.home() / ".config/herdr-app"))
with_usage = "--usage" in sys.argv
if with_usage:
    usage_mod = home / "mods/dwm-usage"
    if usage_mod.exists() and not (usage_mod / ".herdr-app-dwm").exists():
        raise SystemExit(f"Refusing to overwrite an unowned mod: {usage_mod}")
    if not (Path.home() / ".local/bin/usagebar").exists():
        raise SystemExit("Build usagebar first: python3 scripts/install-usagebar.py")
    subprocess.run(["herdr-app", "check", str(root / "mods/dwm-usage")], check=True)
destination = home / "mods/dwm"
layout = home / "layouts/dwm.json"
marker = destination / ".herdr-app-dwm"
modern = home / "layouts/dwm-modern.json"
fallbacks = {"pelado-chrome": "workspace-chrome", "pelado-agents": "agents",
             "pelado-tabs": "tabs", "pelado-status": "workspace-status"}
if modern.exists() and not marker.exists():
    raise SystemExit(f"Refusing to overwrite an existing layout: {modern}")
if destination.exists() and not marker.exists():
    raise SystemExit(f"Refusing to overwrite an unowned mod: {destination}")
if layout.exists() and not marker.exists():
    raise SystemExit(f"Refusing to overwrite an existing layout: {layout}")
navigation = home / "mods/dwm-nav"
if navigation.exists() and not (navigation / ".herdr-app-dwm").exists():
    raise SystemExit(f"Refusing to overwrite an unowned mod: {navigation}")

keys_path = home / "keys.json"
original = keys_path.read_text() if keys_path.exists() else "{}"
keys = json.loads(original)
bindings = json.loads((root / "keys.json").read_text())["layout:dwm"]
for key, action in bindings.items():
    # These layout-scoped shortcuts intentionally override global pane controls.
    # Terminal/mod bindings take precedence, so conflicts there must be resolved.
    for section in ("terminal", "layout:dwm", "mod:dwm"):
        previous = keys.get(section, {}).get(key)
        if previous is not None and previous != action:
            raise SystemExit(f"Binding conflict: {section}: {key} = {previous}")
for key, action in bindings.items():
    previous = keys.get("layout:dwm-modern", {}).get(key)
    if previous is not None and previous != action:
        raise SystemExit(f"Binding conflict: layout:dwm-modern: {key} = {previous}")
subprocess.run(["herdr-app", "check", str(root / "mods/dwm")], check=True)
subprocess.run(["herdr-app", "check", str(root / "mods/dwm-nav")], check=True)
destination.parent.mkdir(parents=True, exist_ok=True)
layout.parent.mkdir(parents=True, exist_ok=True)
shutil.copytree(root / "mods/dwm", destination, dirs_exist_ok=True)
shutil.copytree(root / "mods/dwm-nav", navigation, dirs_exist_ok=True)
(navigation / ".herdr-app-dwm").touch()
# Preserve the live generated workspace on updates.
if not layout.exists():
    shutil.copyfile(root / "layouts/dwm.json", layout)
shutil.copyfile(root / "layouts/dwm.svg", home / "layouts/dwm.svg")
if not modern.exists():
    tree = json.loads((root / "layouts/dwm-modern.json").read_text())
    def resolve(node):
        content = node.get("content", {})
        mod = content.get("mod")
        if mod in fallbacks and not (home / "mods" / mod / "main.js").exists():
            content["mod"] = fallbacks[mod]
        for child in node.get("children", []):
            resolve(child)
    resolve(tree)
    if not (home / "themes/pelado-nerd.json").exists():
        tree.pop("theme", None)
    modern.write_text(json.dumps(tree, indent=2) + "\n")
shutil.copyfile(root / "layouts/dwm-modern.svg", home / "layouts/dwm-modern.svg")
marker.touch()
keys.setdefault("layout:dwm", {}).update(bindings)
keys.setdefault("layout:dwm-modern", {}).update(bindings)
backup = home / "keys.before-dwm.json"
if not backup.exists():
    backup.write_text(original)
keys_path.write_text(json.dumps(keys, indent=2) + "\n")
if with_usage:
    shutil.copytree(root / "mods/dwm-usage", usage_mod, dirs_exist_ok=True)
    (usage_mod / ".herdr-app-dwm").touch()
    config = Path.home() / ".config/agent-usage-dwm/config.toml"
    config.parent.mkdir(parents=True, exist_ok=True)
    if not config.exists():
        shutil.copyfile(root / "config/agent-usage.toml", config)
    original_layout = modern.read_text()
    tree = json.loads(original_layout)
    def usage_status(node):
        if node.get("id") == "status":
            node["content"] = {"mod": "dwm-usage"}
        for child in node.get("children", []):
            usage_status(child)
    usage_status(tree)
    backup_layout = modern.with_suffix(".before-usage.json.bak")
    if not backup_layout.exists():
        backup_layout.write_text(original_layout)
    modern.write_text(json.dumps(tree, indent=2) + "\n")
print("Installed. Activate: herdr-app do layout.switch '{\"name\":\"dwm\"}'")
