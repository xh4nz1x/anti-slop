"""Docstring that mentions eval(x), yaml.load(f) and shell=True."""
import shlex
import subprocess
from collections.abc import Sequence
from datetime import UTC, datetime
from pathlib import Path

import yaml


def load(path: Path, seen: Sequence[str] | None = None) -> dict[str, str]:
    config = yaml.load(path.read_text(), Loader=yaml.SafeLoader)
    other = yaml.safe_load(path.read_text())
    subprocess.run(["cat", str(path)], check=True)
    subprocess.run("date '+%Y-%m' | wc -c", shell=True)  # anti-slop-ignore PY-03: fixed pipeline, nothing is interpolated
    subprocess.run(f"cat {shlex.quote(str(path))}", shell=True)
    try:
        model.eval()
    except ValueError:
        pass
    return {**config, **other, "at": datetime.now(UTC).isoformat(), "seen": str(seen)}
