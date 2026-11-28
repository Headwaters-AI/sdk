"""Builds the wheel and the sdist, then installs the wheel into a fresh environment
for each Python given and, in each, imports it and sends one request through a
mock transport, sync and async.

    python scripts/pack_test.py               the running Python
    python scripts/pack_test.py 3.9 3.14      those, through uv (uv finds or fetches them)
"""

from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

CHECK = r'''
import asyncio, json, sys
import httpx
import headwaters_ai
from headwaters_ai import AsyncHeadwaters, Headwaters, HeadwatersError

sent = []
def answer(request):
    sent.append((request.method, str(request.url), json.loads(request.content or b"null")))
    return httpx.Response(200, json={"id": "fs_1"})

hw = Headwaters(api_key="hw_pack_test", http_client=httpx.Client(transport=httpx.MockTransport(answer)))
s = hw.states.create()
assert s.id == "fs_1", s
assert sent[-1] == ("POST", "https://api.headwaters.ai/v1/states", {}), sent
assert "hw_pack_test" not in repr(hw) + repr(hw.core) + repr(vars(hw.core))
assert issubclass(HeadwatersError, Exception)

async def go():
    async with AsyncHeadwaters(api_key="hw_pack_test", http_client=httpx.AsyncClient(transport=httpx.MockTransport(answer))) as ahw:
        return await ahw.states.get("fs_1")
assert asyncio.run(go()).id == "fs_1"
assert sent[-1][:2] == ("GET", "https://api.headwaters.ai/v1/states/fs_1"), sent
print("ok", headwaters_ai.__version__, sys.version.split()[0])
'''


def run(cmd: list[str], **kw: object) -> str:
    return subprocess.run(cmd, check=True, capture_output=True, text=True, **kw).stdout  # type: ignore[call-overload,no-any-return]


def main() -> None:
    work = Path(tempfile.mkdtemp(prefix="hw-py-pack-"))
    dist = work / "dist"
    run([sys.executable, "-m", "build", "--outdir", str(dist), str(ROOT)])
    wheel = next(dist.glob("*.whl"))
    sdist = next(dist.glob("*.tar.gz"))
    names = zipfile.ZipFile(wheel).namelist()
    print(f"built {wheel.name} ({len(names)} files) and {sdist.name}")
    bad = [n for n in names if n.startswith(("tests/", "scripts/", "out/")) or "/tests/" in n]
    if bad:
        raise SystemExit(f"the wheel carries {bad}")
    for need in ("headwaters_ai/py.typed", "headwaters_ai/_sync/_client.py", "headwaters_ai/_generated/models.py"):
        if need not in names:
            raise SystemExit(f"the wheel is missing {need}")

    pythons = sys.argv[1:] or [sys.executable]
    uv = shutil.which("uv")
    for py in pythons:
        env = work / f"venv-{Path(py).name}"
        if uv:
            run([uv, "venv", "-q", "-p", py, str(env)])
            bindir = env / ("Scripts" if sys.platform == "win32" else "bin")
            run([uv, "pip", "install", "-q", "-p", str(bindir / "python"), str(wheel)])
        else:
            run([py, "-m", "venv", str(env)])
            bindir = env / ("Scripts" if sys.platform == "win32" else "bin")
            run([str(bindir / "python"), "-m", "pip", "install", "-q", str(wheel)])
        # run from the scratch folder, isolated, so the source tree cannot be imported by mistake
        out = run([str(bindir / "python"), "-I", "-c", CHECK], cwd=str(work))
        print(f"{py}: {out.strip()}")
    print(f"pack test passed ({work})")


if __name__ == "__main__":
    main()
