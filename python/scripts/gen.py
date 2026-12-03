"""Models from the live schema: https://api.headwaters.ai/openapi.json (or OPENAPI_URL).

    python scripts/gen.py          writes src/headwaters_ai/_generated/models.py
    python scripts/gen.py --check  fails when that file and the schema disagree

One fix is made before generating, the same one the TypeScript SDK makes: the
schema gives PUT and POST on /v1/faces/{face_id}/avatar/upload the same
operationId. The POST's is renamed with a _post suffix. Filed as
Headwaters-AI/faces-backend-shared#2100; drop this once the schema is fixed.

The generator's version is pinned in pyproject.toml (the dev extra), so the
output is the same on every machine.
"""

from __future__ import annotations

import json
import re
import os
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

SCHEMA_URL = os.environ.get("OPENAPI_URL") or "https://api.headwaters.ai/openapi.json"
OUT = Path(__file__).resolve().parent.parent / "src" / "headwaters_ai" / "_generated" / "models.py"

HEADER = f'''"""Generated from {SCHEMA_URL} by datamodel-code-generator (python scripts/gen.py).
Do not edit by hand: CI fails when this file and the schema disagree."""

'''

ARGS = [
    "--input-file-type", "openapi",
    "--output-model-type", "pydantic_v2.BaseModel",
    "--target-python-version", "3.10",
    "--no-use-union-operator",
    "--use-standard-collections",
    "--disable-timestamp",
    "--extra-fields", "allow",
    "--enum-field-as-literal", "all",
    "--use-double-quotes",
    "--field-constraints",
    "--keep-model-order",
    "--formatters", "builtin",
]


def fetch() -> dict:
    # Named, because the API's edge refuses urllib's default User-Agent with a 403.
    req = urllib.request.Request(SCHEMA_URL, headers={"User-Agent": "headwaters-ai-sdk-gen"})
    with urllib.request.urlopen(req, timeout=60) as r:  # noqa: S310 (a fixed https URL)
        if r.status != 200:
            raise SystemExit(f"{SCHEMA_URL} answered {r.status}")
        return json.load(r)


def fix(schema: dict) -> dict:
    seen: set[str] = set()
    for item in (schema.get("paths") or {}).values():
        for method, op in item.items():
            if not isinstance(op, dict) or not op.get("operationId"):
                continue
            if op["operationId"] in seen:
                op["operationId"] = f"{op['operationId']}_{method}"
            seen.add(op["operationId"])
    return schema


def generate() -> str:
    schema = fix(fetch())
    with tempfile.TemporaryDirectory() as d:
        src = Path(d) / "openapi.json"
        out = Path(d) / "models.py"
        src.write_text(json.dumps(schema))
        exe = Path(sys.executable).with_name("datamodel-codegen")
        cmd = [str(exe) if exe.exists() else "datamodel-codegen", "--input", str(src), "--output", str(out), *ARGS]
        subprocess.run(cmd, check=True)
        text = out.read_text()
    # the generator's own first lines name a temporary file: the header says where it came from
    lines = text.splitlines(keepends=True)
    while lines and lines[0].startswith("#"):
        lines.pop(0)
    while lines and not lines[0].strip():
        lines.pop(0)
    return HEADER + root_defaults("".join(lines))


def root_defaults(text: str) -> str:
    """An optional field whose value has its own limits (`anyOf: [{string, maxLength}, null]`)
    comes out as a RootModel wrapping the string, used as `Optional[Wrapper] = None`. The
    generator also gives the wrapper's own `root` a `None` default, which contradicts its `str`
    type (mypy refuses it) and is never used: the field is what may be left out, not the string
    inside it. Make the wrapper's value required."""
    return re.sub(r"(class \w+\(RootModel\[[^\]]+\]\):\n    root: [^\n=]+= Field\()None, ", r"\1..., ", text)


def main() -> None:
    want = generate()
    if "--check" in sys.argv:
        have = OUT.read_text() if OUT.exists() else ""
        if want != have:
            print(f"{OUT.relative_to(Path.cwd()) if OUT.is_relative_to(Path.cwd()) else OUT} does not match {SCHEMA_URL}. "
                  "Run python scripts/gen.py and commit the result.", file=sys.stderr)
            sys.exit(1)
        print(f"src/headwaters_ai/_generated/models.py matches {SCHEMA_URL}.")
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(want)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
