"""Prints the package's dependencies pinned at their floors, as pip constraints.

    python scripts/lowest.py > lowest.txt
    python -m pip install -e '.[test]' -c lowest.txt

CI installs these on the oldest Python, so a dependency floor in pyproject.toml is one
that is tested, not one that is hoped for. Reads pyproject.toml without tomllib, which
Python 3.9 does not have.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

PYPROJECT = Path(__file__).resolve().parent.parent / "pyproject.toml"


def floors(text: str) -> list[str]:
    block = re.search(r"^dependencies\s*=\s*\[(.*?)^\]", text, flags=re.S | re.M)
    if not block:
        raise SystemExit("pyproject.toml: no [project] dependencies list")
    out = []
    for spec in re.findall(r'"([^"]+)"', block.group(1)):
        m = re.match(r"^\s*([A-Za-z0-9_.\-]+)(?:\[[^\]]*\])?\s*.*?>=\s*([0-9][^,;\s]*)", spec)
        if not m:
            raise SystemExit(f"pyproject.toml: {spec!r} has no >= floor to test")
        out.append(f"{m.group(1)}=={m.group(2)}")
    return out


if __name__ == "__main__":
    sys.stdout.write("".join(f"{line}\n" for line in floors(PYPROJECT.read_text())))
