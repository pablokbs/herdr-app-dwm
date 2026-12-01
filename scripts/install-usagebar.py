"""Build the pinned upstream collector; requires Git and Go (toolchain auto-download)."""
from pathlib import Path
import os
import subprocess
import tempfile

revision = "001ae75634a03fb654bd249c1b90131abbb781cf"
binary = Path.home() / ".local/bin/usagebar"
if binary.exists():
    raise SystemExit(f"Already installed: {binary}; leaving it unchanged.")
binary.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(prefix="dwm-usagebar-") as temp:
    subprocess.run(["git", "clone", "https://github.com/senna-lang/herdr-agent-usage.git", temp], check=True)
    subprocess.run(["git", "checkout", "--detach", revision], cwd=temp, check=True)
    staged = binary.with_name("usagebar.dwm-install")
    try:
        subprocess.run(["go", "build", "-o", str(staged), "./cmd/usagebar"], cwd=temp, check=True)
        os.replace(staged, binary)
    finally:
        staged.unlink(missing_ok=True)
print(binary)
