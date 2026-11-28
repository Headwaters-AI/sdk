"""What the sync and async clients share: URLs, headers, the reading of an
answer or a refusal, server-sent events, and the parsing of bodies into models.
Nothing here does I/O."""

from __future__ import annotations

import codecs
import json
import logging
import random
import re
from dataclasses import dataclass, field
from typing import Any, Mapping, Optional, Sequence, TypeVar, Union, get_args, get_origin
from urllib.parse import quote, urlencode, urlsplit

from pydantic import BaseModel, TypeAdapter, ValidationError
from typing_extensions import TypedDict

from ._errors import HeadwatersError, error_from_body, held_error, stream_error_of

logger = logging.getLogger("headwaters_ai")

DEFAULT_BASE_URL = "https://api.headwaters.ai/v1"
#: Ten minutes, in seconds: a model call that runs long is held open by the server for up to five.
DEFAULT_TIMEOUT = 600.0
DEFAULT_MAX_RETRIES = 2

IDEMPOTENT = frozenset({"GET", "PUT", "DELETE"})

QueryValue = Union[str, int, float, bool, Sequence[Union[str, int]], None]
Query = Mapping[str, QueryValue]


class RequestOptions(TypedDict, total=False):
    """Per-request overrides, passed as ``options=`` to any method."""

    #: Seconds before the request is given up on: one deadline over every attempt, every wait
    #: between them and the reading of the answer. None is no limit.
    timeout: Optional[float]
    #: How many times to retry a network error or a 5xx.
    max_retries: int
    #: Extra headers for this request.
    headers: Mapping[str, str]


class _Unset:
    def __repr__(self) -> str:
        return "UNSET"


#: No body at all, as distinct from an empty one.
UNSET: Any = _Unset()


@dataclass
class Req:
    method: str
    path: str
    query: Optional[Query] = None
    body: Any = UNSET
    files: Optional[Mapping[str, Any]] = None
    #: Read a 200 body for a refusal the server sent after holding the request open.
    check_held: bool = False
    options: Optional[RequestOptions] = None
    where: dict[str, str] = field(init=False)

    def __post_init__(self) -> None:
        self.where = {"method": self.method, "path": self.path}


class Secret:
    """The API key. Its repr, str and pickle never show it."""

    __slots__ = ("_value",)

    def __init__(self, value: str) -> None:
        self._value = value

    def get(self) -> str:
        return self._value

    def __repr__(self) -> str:
        return "Secret('[redacted]')"

    __str__ = __repr__

    def __reduce__(self) -> Any:
        raise TypeError("The API key is not picklable.")


def seg(value: str) -> str:
    """Encode one path segment, refusing one that would change the path it sits in."""
    if not isinstance(value, str) or value in ("", ".", ".."):
        raise ValueError(f'"{value}" is not an id or alias.')
    return quote(value, safe="-_.!~*'()")


def _q(v: Union[str, int, float, bool]) -> str:
    if isinstance(v, bool):
        return "true" if v else "false"
    return str(v)


def build_url(root: str, path: str, query: Optional[Query] = None) -> str:
    full = f"{root}{path}"
    parts = urlsplit(full)
    if any(s in (".", "..") for s in parts.path.split("/")):
        raise ValueError(f"Refusing to send a request whose path would be rewritten: {parts.path}")
    if not query:
        return full
    pairs: list[tuple[str, str]] = []
    for k, v in query.items():
        if v is None:
            continue
        if isinstance(v, (list, tuple)):
            pairs.extend((k, _q(x)) for x in v)
        else:
            pairs.append((k, _q(v)))  # type: ignore[arg-type]
    if not pairs:
        return full
    return f"{full}{'&' if '?' in full else '?'}{urlencode(pairs)}"


_LOOPBACK = frozenset({"localhost", "127.0.0.1", "::1"})


def check_base_url(raw: str) -> str:
    """The base URL, checked when the client is made rather than at its first request: it
    must have a scheme, and be https, since the key goes in every request; plain http is
    taken only for this machine (localhost, 127.0.0.1, ::1). The default port is dropped
    (``https://api.headwaters.ai:443/v1`` is ``https://api.headwaters.ai/v1``), as is a
    trailing slash."""
    p = urlsplit(raw.strip())
    if not p.scheme or not p.hostname:
        raise ValueError(f'base_url "{raw}" is not a URL: it needs its scheme, as in https://api.headwaters.ai/v1.')
    scheme = p.scheme.lower()
    host = p.hostname
    if scheme != "https" and not (scheme == "http" and host in _LOOPBACK):
        raise ValueError(f'base_url "{raw}" must be https: the API key is sent with every request (plain http is taken only for localhost).')
    if p.username or p.password or p.query or p.fragment:
        raise ValueError(f'base_url "{raw}" must be a scheme, host and path only.')
    try:
        port = p.port
    except ValueError:
        raise ValueError(f'base_url "{raw}" has a port that is not a number.') from None
    netloc = f"[{host}]" if ":" in host else host
    if port is not None and port != {"https": 443, "http": 80}[scheme]:
        netloc += f":{port}"
    return f"{scheme}://{netloc}{p.path}".rstrip("/")


def origin(base_url: str) -> str:
    p = urlsplit(base_url)
    return f"{p.scheme}://{p.netloc}"


def backoff(n: int) -> float:
    """Seconds before retry n: growing, capped at 8, with jitter."""
    base = min(0.5 * float(2**n), 8.0)
    return round(base * (0.75 + random.random() * 0.5), 3)


class _Bad:
    pass


BAD = _Bad()


def parse_json(text: str) -> Any:
    """The parsed JSON, or BAD."""
    try:
        return json.loads(text)
    except ValueError:
        return BAD


def refusal(
    status: int,
    reason: str,
    content_type: str,
    text: str,
    retry_after: Optional[int],
    base_url: str,
    where: dict[str, str],
) -> HeadwatersError:
    body = parse_json(text)
    if "json" not in content_type or body is BAD:
        ct = f", {content_type.split(';')[0]}" if content_type else ""
        return HeadwatersError(
            status,
            f"{origin(base_url)} did not answer like the Headwaters API (HTTP {status}{ct}). Check base_url.",
            retry_after=retry_after,
            request=where,
            body=text[:500] or None,
        )
    return error_from_body(status, body, status_text=reason, retry_after=retry_after, request=where)


def read_answer(text: str, held_header: Optional[str], check_held: bool, where: dict[str, str]) -> Any:
    """A 2xx body as JSON: None for an empty one, and a refusal under a 200 raised. A request
    the server held open sends spaces until its answer, so an empty body there never got its
    answer: it is raised, not read as an empty one."""
    held = check_held or held_header == "1"
    if not text.strip():
        if held:
            raise HeadwatersError(
                502,
                f"{where['method']} {where['path']} answered 200 with no body: the server held it open and sent no answer. Retry.",
                request=where,
            )
        return None
    data = parse_json(text)
    if data is BAD:
        raise HeadwatersError(
            502,
            f"{where['method']} {where['path']} answered 200 with a body that is not JSON.",
            request=where,
            body=text[:500],
        )
    if held:
        refused = held_error(data)
        if refused is not None:
            refused.request = where
            raise refused
    return data


# ---- server-sent events ---------------------------------------------------------------------


@dataclass(frozen=True)
class ServerSentEvent:
    """One server-sent event."""

    data: str
    event: Optional[str] = None
    id: Optional[str] = None


class SSEDecoder:
    """Reads server-sent events from bytes, fed in any chunks.

    Comment lines (``: keep-alive``, which the server sends while a face takes
    long) are skipped, an event or a character split across chunks is put back
    together, and an error event is raised as a HeadwatersError. A bare JSON
    body under a 200, with no event fields at all, is a refusal too, and is raised.
    """

    def __init__(self) -> None:
        self._dec = codecs.getincrementaldecoder("utf-8")(errors="replace")
        self._buf = ""
        self._saw_field = False
        self._bare = ""
        self._data: list[str] = []
        self._event: Optional[str] = None
        self._id: Optional[str] = None

    def _flush(self) -> Optional[ServerSentEvent]:
        if not self._data:
            self._event = None
            return None
        ev = ServerSentEvent(data="\n".join(self._data), event=self._event or None, id=self._id or None)
        self._data = []
        self._event = None
        err = stream_error_of(ev.data)
        if err is not None:
            raise err
        return ev

    def _line(self, raw: str) -> Optional[ServerSentEvent]:
        line = raw[:-1] if raw.endswith("\r") else raw
        if line == "":
            return self._flush()
        if line.startswith(":"):
            return None
        at = line.find(":")
        name = line if at == -1 else line[:at]
        value = "" if at == -1 else line[at + 1 :]
        if value.startswith(" "):
            value = value[1:]
        if name in ("data", "event", "id", "retry"):
            self._saw_field = True
        elif not self._saw_field:
            self._bare += line + "\n"
            return None
        if name == "data":
            self._data.append(value)
        elif name == "event":
            self._event = value
        elif name == "id":
            self._id = value
        return None

    def feed(self, chunk: bytes) -> list[ServerSentEvent]:
        self._buf += self._dec.decode(chunk)
        lines = self._buf.split("\n")
        self._buf = lines.pop()
        out = []
        for raw in lines:
            ev = self._line(raw)
            if ev is not None:
                out.append(ev)
        return out

    def finish(self) -> list[ServerSentEvent]:
        self._buf += self._dec.decode(b"", final=True)
        out = []
        if self._buf:
            ev = self._line(self._buf)
            self._buf = ""
            if ev is not None:
                out.append(ev)
        last = self._flush()
        if last is not None:
            out.append(last)
        bare = self._bare.strip()
        if not self._saw_field and bare:
            raise stream_error_of(bare) or HeadwatersError(502, f"The server sent a stream with no events in it: {bare[:200]}")
        return out


# ---- bodies as models -----------------------------------------------------------------------

M = TypeVar("M", bound=BaseModel)
_warned: set[str] = set()


def _mismatch(name: str, err: ValidationError) -> None:
    if name not in _warned:
        _warned.add(name)
        logger.warning(
            "An answer did not match %s in the published schema; it is returned unchecked. %s",
            name,
            str(err).splitlines()[0],
        )


def _lenient(tp: Any, v: Any) -> Any:
    """``v`` as ``tp`` without checking: nested models are built, anything that does not fit is kept as it came."""
    if v is None:
        return None
    origin = get_origin(tp)
    if origin is Union:
        for arg in get_args(tp):
            if _is_model(arg) and isinstance(v, dict):
                return _construct(arg, v)
        for arg in get_args(tp):
            if get_origin(arg) in (list, dict) and isinstance(v, get_origin(arg)):
                return _lenient(arg, v)
        return v
    if origin is list and isinstance(v, list):
        (item,) = get_args(tp) or (Any,)
        return [_lenient(item, x) for x in v]
    if origin is dict and isinstance(v, dict):
        args = get_args(tp)
        return {k: _lenient(args[1], x) for k, x in v.items()} if len(args) == 2 else v
    if _is_model(tp) and isinstance(v, dict):
        return _construct(tp, v)
    return v


def _is_model(tp: Any) -> bool:
    """Is ``tp`` a model class? A parameterized generic (``list[X]``) is not one, though on
    Python 3.9 it passes ``isinstance(tp, type)``, and pydantic before 2.11 raises TypeError
    when it is handed to ``issubclass``."""
    return get_origin(tp) is None and isinstance(tp, type) and issubclass(tp, BaseModel)


def _construct(cls: type[M], data: dict[str, Any]) -> M:
    """``cls`` from ``data`` unchecked, but with its nested models built, so attribute access works."""
    fields = cls.model_fields
    built = {k: (_lenient(fields[k].annotation, v) if k in fields else v) for k, v in data.items()}
    return cls.model_construct(**built)


def as_model(cls: type[M], data: Any) -> M:
    """``data`` as ``cls``. An answer the schema does not describe is still
    returned, unchecked, with a warning: the API may be ahead of this package."""
    if data is None:
        data = {}
    try:
        return cls.model_validate(data)
    except ValidationError as err:
        _mismatch(cls.__name__, err)
        return _construct(cls, data) if isinstance(data, dict) else cls.model_construct()


def as_models(cls: type[M], data: Any) -> list[M]:
    if not isinstance(data, list):
        data = [] if data is None else [data]
    return [as_model(cls, x) for x in data]


_adapters: dict[Any, TypeAdapter[Any]] = {}


def as_type(tp: Any, data: Any) -> Any:
    """``data`` as any type pydantic reads (a union, a dict of models), leniently."""
    ad = _adapters.get(tp)
    if ad is None:
        ad = _adapters[tp] = TypeAdapter(tp)
    try:
        return ad.validate_python(data)
    except ValidationError as err:
        _mismatch(str(tp), err)
        return data


def dump(body: Any) -> Any:
    """A body as JSON-ready data: a model as the fields set on it, anything else as it is."""
    if isinstance(body, BaseModel):
        return body.model_dump(mode="json", exclude_unset=True, by_alias=True)
    if isinstance(body, Mapping):
        return {k: dump(v) for k, v in body.items()}
    if isinstance(body, (list, tuple)):
        return [dump(v) for v in body]
    return body


def drop_none(body: Mapping[str, Any]) -> dict[str, Any]:
    """Drop unset fields: the state routes refuse fields they do not take, and unset is not null."""
    return {k: v for k, v in body.items() if v is not None}



def fmt_seconds(s: float) -> str:
    return f"{s:g}s"


def strip_v1(base_url: str) -> str:
    return re.sub(r"/v1$", "", base_url)
