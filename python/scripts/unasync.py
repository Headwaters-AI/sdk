"""Writes the sync client from the async one.

    python scripts/unasync.py          writes src/headwaters_ai/_sync/ from src/headwaters_ai/_async/
    python scripts/unasync.py --check  fails when they differ

The async code is the source. Each file in _async/ becomes one in _sync/ by
plain replacements (async def -> def, await x -> x, AsyncX -> X, the httpx
async names -> the sync ones), and the lines between `# async-only-start` and
`# async-only-end` are dropped. The result is parsed, and fails if any await
or async construct is left.
"""

from __future__ import annotations

import ast
import re
import sys
from pathlib import Path

PKG = Path(__file__).resolve().parent.parent / "src" / "headwaters_ai"
SRC = PKG / "_async"
DST = PKG / "_sync"

HEADER = "# Written by scripts/unasync.py from the async client in ../_async/. Do not edit by hand.\n"

RULES: list[tuple[str, str]] = [
    (r"^import asyncio\n", ""),
    (r"\basyncio\.sleep\b", "time.sleep"),
    (r"\basync def\b", "def"),
    (r"\basync for\b", "for"),
    (r"\basync with\b", "with"),
    (r"\bawait ", ""),
    (r"\bAwaitable\[([^\[\]]+)\]", r"\1"),
    (r"\bStopAsyncIteration\b", "StopIteration"),
    (r"\b__aiter__\b", "__iter__"),
    (r"\b__anext__\b", "__next__"),
    (r"\b__aenter__\b", "__enter__"),
    (r"\b__aexit__\b", "__exit__"),
    (r"\.aclose\(\)", ".close()"),
    (r"\.aread\(\)", ".read()"),
    (r"\.aiter_bytes\(\)", ".iter_bytes()"),
    (r"\bAsync([A-Z]\w*)", r"\1"),
    (r"\basync iterator\b", "iterator"),
    (r"The async client: the source the sync client is written from \(scripts/unasync.py\)\.",
     "The sync client, written from the async one by scripts/unasync.py."),
]


def convert(text: str) -> str:
    text = re.sub(r"[ \t]*# async-only-start\n.*?# async-only-end\n\n?", "", text, flags=re.S)
    for pat, rep in RULES:
        text = re.sub(pat, rep, text, flags=re.M)
    # a name only the async code used is no longer imported
    for name in ("Awaitable", "AsyncIterator"):
        if len(re.findall(rf"\b{name}\b", text)) == 1:
            text = re.sub(rf"\b{name}, |, {name}\b", "", text)
    return HEADER + text


def check_sync(name: str, text: str) -> None:
    tree = ast.parse(text, filename=name)
    for node in ast.walk(tree):
        if isinstance(node, (ast.Await, ast.AsyncFor, ast.AsyncWith, ast.AsyncFunctionDef)):
            raise SystemExit(f"{name}:{node.lineno}: an async construct is left in the sync client")


def outputs() -> dict[Path, str]:
    out: dict[Path, str] = {}
    for f in sorted(SRC.glob("*.py")):
        text = convert(f.read_text())
        check_sync(f.name, text)
        out[DST / f.name] = text
    return out


def main() -> None:
    want = outputs()
    if "--check" in sys.argv:
        have = {p: p.read_text() for p in DST.glob("*.py")}
        bad = sorted(str(p.name) for p in set(want) | set(have) if want.get(p) != have.get(p))
        if bad:
            print(f"src/headwaters_ai/_sync/ is out of date ({', '.join(bad)}). Run python scripts/unasync.py.", file=sys.stderr)
            sys.exit(1)
        print("src/headwaters_ai/_sync/ matches src/headwaters_ai/_async/.")
        return
    DST.mkdir(exist_ok=True)
    for p in DST.glob("*.py"):
        if p not in want:
            p.unlink()
    for p, text in want.items():
        p.write_text(text)
    print(f"wrote {len(want)} files to {DST}")


if __name__ == "__main__":
    main()
