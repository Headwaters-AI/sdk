"""Errors, and how a refusal from the Headwaters API becomes one.

Ported from the TypeScript SDK's errors.ts, which lifted them from the CLI: the
error shapes, the refusals that arrive under a 200, the stream errors and the
guidance attached to refusals that hinge on the account.
"""

from __future__ import annotations

import json
import re
from typing import Any, Mapping, Optional

__all__ = [
    "HeadwatersError",
    "CompileStopped",
    "CompileWaitTimeout",
    "MAX_RATE_LIMIT_WAIT_S",
    "MAX_WARM_UP_WAIT_S",
    "error_from_body",
    "held_error",
    "parse_retry_after",
    "rate_limit_wait",
    "readable_detail",
    "refusal_hint",
    "stream_error_of",
]

#: The longest rate-limit wait sat out before asking again: the limit is per minute.
MAX_RATE_LIMIT_WAIT_S = 60

#: The longest wait, summed, for a 503 that names one (a model warming up).
MAX_WARM_UP_WAIT_S = 300


class HeadwatersError(Exception):
    """A refusal from the Headwaters API, or a failure to reach it.

    ``status`` is the HTTP status (0 when the API could not be reached), ``code``
    the server's error code when it named one, and ``message`` the server's
    sentence. ``hint`` says what to do, for the refusals that hinge on the account.
    """

    status: int
    message: str
    code: Optional[str]
    details: Optional[dict[str, Any]]
    retry_after: Optional[int]
    retryable: Optional[bool]
    fallback_available: Optional[bool]
    hint: Optional[str]
    body: Any
    request: Optional[dict[str, str]]
    #: On a refusal part way through ``states.refine``, ``choices`` or ``rank``: a
    #: ``RefineResult`` of what the loop had done and spent until then (its steps, billed
    #: calls and tokens). What it wrote stays in the state.
    spent: Any

    def __init__(
        self,
        status: int,
        message: str,
        *,
        code: Optional[str] = None,
        details: Optional[dict[str, Any]] = None,
        retry_after: Optional[int] = None,
        retryable: Optional[bool] = None,
        fallback_available: Optional[bool] = None,
        hint: Optional[str] = None,
        body: Any = None,
        request: Optional[dict[str, str]] = None,
    ) -> None:
        super().__init__(message)
        self.status = status
        self.message = message
        self.code = code
        self.details = details
        self.retry_after = retry_after
        if retryable is None and details is not None and isinstance(details.get("retryable"), bool):
            retryable = bool(details["retryable"])
        self.retryable = retryable
        self.fallback_available = fallback_available
        self.hint = hint
        self.body = body
        #: The request that was refused: its method and path, never its headers.
        self.request = request
        self.spent = None

    @property
    def status_code(self) -> int:
        """The CLI's name for ``status``."""
        return self.status

    def __str__(self) -> str:
        where = f" ({self.request['method']} {self.request['path']})" if self.request else ""
        code = f" {self.code}" if self.code else ""
        hint = f"\n{self.hint}" if self.hint else ""
        return f"{self.status}{code}{where}: {self.message}{hint}"

    def __repr__(self) -> str:
        return f"HeadwatersError(status={self.status!r}, code={self.code!r}, message={self.message!r})"

    def __reduce__(self) -> Any:
        return (
            _rebuild,
            (
                self.status,
                self.message,
                {
                    "code": self.code,
                    "details": self.details,
                    "retry_after": self.retry_after,
                    "retryable": self.retryable,
                    "fallback_available": self.fallback_available,
                    "hint": self.hint,
                    "body": self.body,
                    "request": self.request,
                },
            ),
        )


def _rebuild(status: int, message: str, kw: dict[str, Any]) -> HeadwatersError:
    return HeadwatersError(status, message, **kw)


class CompileWaitTimeout(Exception):
    """Waiting for a compile ran out while it was still queued or running. The compile goes on."""

    def __init__(self, seconds: float, last_status: Optional[str]) -> None:
        self.seconds = seconds
        self.last_status = last_status
        where = "still queued" if last_status == "queued" else "still running"
        super().__init__(f"Stopped waiting after {round(seconds)}s: the compile is {where} and goes on without this wait.")


class CompileStopped(Exception):
    """A compile ended without compiling: it failed with no retries left, or it was paused."""

    def __init__(self, status: str, message: str, last: dict[str, Any]) -> None:
        self.status = status
        self.last = last
        super().__init__(message)


def refusal_hint(status: int, code: Optional[str], message: str) -> Optional[str]:
    """What to do about a refusal that can come from almost any route, or None.

    These hinge on the account, which no single call owns: allowances are spent by
    compiling and chat alike, credit by everything. The server's message is kept
    as it is; this only adds what acts on it.
    """
    if status == 429 and re.search(r"allowance", message, re.I):
        return (
            "To continue on credits until it resets, turn on api_fallback in your account "
            "preferences (hwai account:preferences api_fallback true)."
        )
    if status == 429 and re.search(r"rate limit", message, re.I):
        return (
            "Wait that long before asking again: a request sent sooner is refused too. "
            "Limits per plan: https://api.headwaters.ai/v1/rates"
        )
    if status == 402 and re.search(r"card", message, re.I):
        return "Add a card in the dashboard, or with: hwai account:card-add"
    if status == 401:
        return "Check the API key: it may be revoked, expired or mistyped."
    if status == 402 and code == "insufficient_credit_for_rush":
        return "Add credit, or call make again without rush to start at the scheduled time."
    if status == 402:
        return "Add credit in the dashboard, or with: hwai account:topup --amount <usd>"
    if status == 422 and code == "oauth_only_unavailable":
        return (
            "Your connected subscription cannot serve this request. Leave out oauth_only to run "
            "it on credits instead."
        )
    if status == 422 and code == "empty_composite":
        return (
            "Nothing is left once the formula is applied, so there is no face to answer. Use a "
            "formula whose result is not empty, such as a union (|)."
        )
    if status in (502, 503) and code == "oauth_incomplete":
        return (
            "Your connected subscription stopped its reply partway, twice in a row. Nothing was "
            "charged; try again."
        )
    return None


def readable_detail(detail: Any) -> Optional[str]:
    """The sentence inside a refusal's ``detail``, which is sometimes another
    service's JSON body as a string."""
    if not isinstance(detail, str) or not detail.strip():
        return None
    try:
        inner = json.loads(detail)
    except ValueError:
        return detail
    if isinstance(inner, dict):
        err = inner.get("error")
        said = inner.get("detail") or inner.get("message") or (err.get("message") if isinstance(err, dict) else None)
        if isinstance(said, str) and said.strip():
            return said
    return detail


def parse_retry_after(raw: Optional[str]) -> Optional[int]:
    """``Retry-After`` as seconds. Only the delta-seconds form is read: the API sends that."""
    if not raw or not re.fullmatch(r"\s*\d+\s*", raw):
        return None
    return int(raw.strip())


def rate_limit_wait(retry_after: Optional[int], body: str) -> Optional[int]:
    """Seconds to wait before the one retry of a rate-limited request, or None
    to give the 429 back as it is: no ``Retry-After``, a wait past a minute, or a
    used allowance, which is a different refusal that shares the status."""
    if retry_after is None or retry_after > MAX_RATE_LIMIT_WAIT_S:
        return None
    if re.search(r"allowance", body, re.I):
        return None
    return retry_after


def _validation_message(items: list[Any]) -> str:
    out = []
    for e in items:
        o = e if isinstance(e, dict) else {}
        loc = o.get("loc")
        where = " → ".join(str(x) for x in loc) if isinstance(loc, list) else ""
        msg = o.get("msg")
        if where:
            out.append(f"{where}: {'' if msg is None else msg}")
        else:
            out.append(str(msg) if msg is not None else json.dumps(e))
    return "; ".join(out)


def error_from_body(
    status: int,
    body: Any,
    *,
    status_text: Optional[str] = None,
    retry_after: Optional[int] = None,
    request: Optional[dict[str, str]] = None,
) -> HeadwatersError:
    """A refusal's body as a HeadwatersError. Every shape the API sends is read:
    ``{detail: "..."}``, ``{detail: {error, message}}``, ``{error: "<code>", detail}``,
    ``{detail, error_code}``, a nested ``{detail: {error: {message, code}}}``, and the
    states' ``{object: "state.reply", error, text}``."""
    msg = status_text or f"HTTP {status}"
    code: Optional[str] = None
    fallback: Optional[bool] = None
    details: Optional[dict[str, Any]] = None

    if isinstance(body, dict):
        b = body
        if b.get("error") == "oauth_rejected":
            code = "oauth_rejected"
            fb = b.get("fallback_available")
            fallback = fb if isinstance(fb, bool) else None
            d = b.get("detail")
            msg = str(d) if d is not None else "The request was rejected"
        elif b.get("object") == "state.reply" and isinstance(b.get("text"), str):
            msg = b["error"] if isinstance(b.get("error"), str) else b["text"]
        else:
            if isinstance(b.get("error"), str) and b.get("detail") is not None:
                code = b["error"]
            elif isinstance(b.get("error_code"), str):
                code = b["error_code"]
            raw: Any = next((b[k] for k in ("detail", "error", "message") if b.get(k) is not None), msg)
            if isinstance(raw, dict):
                inner = raw.get("error")
                if isinstance(inner, dict) and "message" in inner:
                    raw = inner
            if isinstance(raw, list):
                msg = _validation_message(raw)
            elif isinstance(raw, dict):
                details = raw
                if isinstance(raw.get("error"), str):
                    code = raw["error"]
                elif isinstance(raw.get("code"), str):
                    code = raw["code"]
                elif isinstance(raw.get("error_code"), str):
                    code = raw["error_code"]
                if "message" in raw:
                    msg = str(raw["message"])
                else:
                    msg = readable_detail(raw.get("detail")) or json.dumps(raw)
            else:
                msg = str(raw)
    elif isinstance(body, str) and body.strip():
        msg = body.strip()[:500]

    return HeadwatersError(
        status,
        msg,
        code=code,
        details=details,
        fallback_available=fallback,
        retry_after=retry_after,
        hint=refusal_hint(status, code, msg),
        body=body,
        request=request,
    )


#: Error types in the Messages format, as the HTTP status each stands for.
ERROR_TYPE_STATUS: Mapping[str, int] = {
    "invalid_request_error": 400,
    "authentication_error": 401,
    "billing_error": 402,
    "permission_error": 403,
    "not_found_error": 404,
    "request_too_large": 413,
    "rate_limit_error": 429,
    "api_error": 500,
    "overloaded_error": 503,
}


def _int_status(v: Any) -> Optional[int]:
    """A status from a number or a string of digits, when it is 400 to 599."""
    if isinstance(v, bool) or v is None:
        return None
    if isinstance(v, str):
        if not v.strip().isdigit():
            return None
        n = int(v)
    elif isinstance(v, int):
        n = v
    elif isinstance(v, float) and v.is_integer():
        n = int(v)
    else:
        return None
    return n if 400 <= n < 600 else None


def _named(code: Any) -> Optional[str]:
    return code if isinstance(code, str) and code != "" and not code.isdigit() else None


def _flag(v: Any) -> Optional[bool]:
    return v if isinstance(v, bool) else None


def stream_error_of(data: str) -> Optional[HeadwatersError]:
    """The refusal in one server-sent event's ``data``, or None when it is not one.

    Each endpoint sends a late refusal in its own format:
      - Chat Completions: ``{"error": {"message", "code": 503}}``, then ``[DONE]``
      - Responses: ``{"type": "error", "code": "503", "message"}``
      - Messages: ``{"type": "error", "error": {"type": "overloaded_error", "message"}}``
    A status the payload does not name is taken as 503, the retry signal.
    """
    if "error" not in data:
        return None
    try:
        parsed = json.loads(data)
    except ValueError:
        return None
    if not isinstance(parsed, dict):
        return None

    def make(st: int, message: str, code: Optional[str], retryable: Optional[bool]) -> HeadwatersError:
        return HeadwatersError(st, message, code=code, retryable=retryable, hint=refusal_hint(st, code, message), body=parsed)

    if parsed.get("type") == "error":
        inner = parsed.get("error")
        if isinstance(inner, dict):
            typ = inner.get("type") if isinstance(inner.get("type"), str) else None
            st = _int_status(inner.get("status")) or (ERROR_TYPE_STATUS.get(typ, 0) if typ else 0) or 503
            m = inner.get("message")
            return make(
                st,
                str(m if m is not None else (typ or "The stream ended with an error.")),
                _named(inner.get("code")) or typ,
                _flag(inner.get("retryable")),
            )
        st = _int_status(parsed.get("status")) or _int_status(parsed.get("code")) or 503
        m = parsed.get("message")
        return make(st, str(m if m is not None else "The stream ended with an error."), _named(parsed.get("code")), _flag(parsed.get("retryable")))

    inner = parsed.get("error")
    if isinstance(inner, dict) and not parsed.get("choices"):
        by_type = ERROR_TYPE_STATUS.get(inner["type"]) if isinstance(inner.get("type"), str) else None
        st = _int_status(inner.get("status")) or _int_status(inner.get("code")) or by_type or 503
        m = inner.get("message")
        return make(
            st,
            str(m if m is not None else "The stream ended with an error."),
            _named(inner.get("code")) or (inner["type"] if isinstance(inner.get("type"), str) else None),
            _flag(inner.get("retryable")),
        )
    return None


def held_error(data: Any) -> Optional[HeadwatersError]:
    """The refusal inside a held response, or None when the body is an answer.

    A model call that runs past about 40 seconds is held open: the server sends
    200 at once with ``X-Headwaters-Held: 1``, keeps the connection alive with spaces,
    and writes the JSON when it is done. A refusal after that point arrives as
    the body, with the real status in ``error.status``. A body that is an answer
    in any format is never read as one.
    """
    if not isinstance(data, dict):
        return None
    e = data.get("error")
    if not e or not isinstance(e, dict):
        return None
    if any(k in data for k in ("choices", "output", "answers", "cause")):
        return None
    if data.get("object") in ("response", "chat.completion", "state.reply"):
        return None
    if data.get("type") == "message" or "content" in data:
        return None
    status = _int_status(e.get("status")) or 502
    em = e.get("message")
    said = readable_detail(data.get("detail")) or (em if isinstance(em, str) and em.strip() else None)
    c = e.get("code")
    code = c if isinstance(c, str) and not c.isdigit() else (e["type"] if isinstance(e.get("type"), str) else None)
    message = said or "The request failed after the server held it open."
    return HeadwatersError(
        status,
        message,
        code=code,
        retryable=_flag(e.get("retryable")),
        hint=refusal_hint(status, code, message),
        body=data,
    )
