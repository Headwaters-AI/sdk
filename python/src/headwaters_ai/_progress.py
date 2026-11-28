"""A compile's progress, read from its status. Shared by the sync and async waits."""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Mapping, Optional

STATUSES = frozenset({"not_compiled", "transcribing", "queued", "compiling", "compiled", "paused", "failed"})


def compile_status_of(status: Any) -> Optional[str]:
    """A status the API publishes, or ``compiling`` for one this package does not know yet."""
    if status is None or status == "":
        return None
    s = str(status)
    return s if s in STATUSES else "compiling"


@dataclass(frozen=True)
class CompileProgress:
    status: Optional[str]
    #: 0 to 1. It is 1 only when compiled, and 0 while queued.
    progress: Optional[float]
    #: The server is still working on it, including an automatic retry.
    finishing: Optional[bool]
    #: Why a compile stopped, when it did.
    stall_reason: Optional[str]
    #: The scheduled start, or once started when it started; None when it starts at once.
    starts_at: Optional[str]
    rush: Optional[bool]

    def line(self) -> str:
        return json.dumps([self.status, self.progress, self.finishing, self.stall_reason])


def _iso(v: Any) -> Optional[str]:
    if isinstance(v, datetime):
        return v.isoformat()
    return v if isinstance(v, str) else None


def progress_of(d: Mapping[str, Any]) -> CompileProgress:
    p = d.get("progress")
    f = d.get("finishing")
    s = d.get("stall_reason")
    r = d.get("rush")
    return CompileProgress(
        status=compile_status_of(d.get("status")),
        progress=float(p) if isinstance(p, (int, float)) and not isinstance(p, bool) else None,
        finishing=f if isinstance(f, bool) else None,
        stall_reason=s if isinstance(s, str) else None,
        starts_at=_iso(d.get("starts_at")),
        rush=r if isinstance(r, bool) else None,
    )


def seconds_until(iso: Optional[str], now: float) -> float:
    """Seconds from ``now`` (a Unix time) to ``iso``, never negative; 0 for none."""
    if not iso:
        return 0.0
    try:
        t = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    except ValueError:
        return 0.0
    if t.tzinfo is None:
        t = t.replace(tzinfo=timezone.utc)
    return max(0.0, t.timestamp() - now)
