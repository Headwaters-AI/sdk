"""Model strings: the one parameter that names what answers, on every endpoint.

  @alice:maestro-1/choices            a face proposes options
  @alice:maestro-1/jev-latest         a face steers a decision model
  @dana~alice:maestro-1/<chat model>  another account's face, steering a chat model
  (@alice | @bob):maestro-1-fast      a composite of faces

The part before the first ``/`` is ours when ``:maestro-N`` ends it. Everything
after that ``/`` is the answering model's id, verbatim.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Literal, Optional, Sequence

__all__ = [
    "MAESTROS",
    "DEFAULT_MAESTRO",
    "CHOICES_DECODER",
    "ParsedModel",
    "as_face",
    "composite",
    "maestro_model",
    "model",
    "parse_model",
]

MaestroName = Literal["maestro-1", "maestro-1-fast"]
MAESTROS: tuple[MaestroName, ...] = ("maestro-1", "maestro-1-fast")
DEFAULT_MAESTRO: MaestroName = "maestro-1"

#: The decoder /v1/choices runs: ``@alice:maestro-1/choices``.
CHOICES_DECODER = "choices"

CompositeOp = Literal["|", "&", "-", "^"]


def as_face(face: str) -> str:
    """``alice`` or ``dana~alice`` as a face in the grammar: ``@alice``, ``@dana~alice``.
    Anything already marked is left as it is."""
    f = face.strip()
    if not f:
        raise ValueError("Name the face: @alice, or @owner~alice for one shared with you.")
    return f if f[0] in "@(" else f"@{f}"


def model(
    face: str,
    *,
    owner: Optional[str] = None,
    maestro: Optional[MaestroName] = None,
    decoder: Optional[str] = None,
) -> str:
    """A model string from its parts: ``model("home-cook", owner="head", decoder="chat")``
    is ``@head~home-cook:maestro-1/chat``."""
    f = re.sub(r"^@", "", face.strip())
    if not f:
        raise ValueError("Name the face.")
    o = re.sub(r"^@", "", owner.strip()) if owner else ""
    up = f"@{o + '~' if o else ''}{f}:{maestro or DEFAULT_MAESTRO}"
    d = decoder.strip() if decoder else ""
    return f"{up}/{d}" if d else up


def composite(faces: Sequence[str], op: CompositeOp = "|") -> str:
    """Faces combined with one operator: ``composite(["@a", "@b"])`` is ``(@a | @b)``."""
    if isinstance(faces, str) or len(faces) < 2:
        raise ValueError("A composite takes two faces or more.")
    return "(" + f" {op} ".join(as_face(f) for f in faces) + ")"


@dataclass(frozen=True)
class ParsedModel:
    """A model string taken apart."""

    #: Our part, ``@alice:maestro-1``, or None when there is none.
    upstream: Optional[str] = None
    #: The face expression, ``@alice`` or ``(@alice | @bob)``.
    faces: Optional[str] = None
    maestro: Optional[str] = None
    #: The model after the first ``/``, verbatim, or None.
    downstream: Optional[str] = None


_MAESTRO_END = re.compile(r":\s*(maestro-[^\s:/()@|&^~]*)\s*$", re.I)


def parse_model(raw: str) -> ParsedModel:
    """A model string taken apart. Never raises: the server judges the grammar."""
    s = raw.strip()
    slash = s.find("/")
    prefix = s[:slash] if slash >= 0 else s
    m = _MAESTRO_END.search(prefix)
    if not m or not re.match(r"^[@(]", prefix.strip()):
        return ParsedModel(downstream=s or None)
    faces = prefix[: m.start()].strip()
    down = s[slash + 1 :].strip() if slash >= 0 else ""
    return ParsedModel(upstream=f"{faces}:{m.group(1)}", faces=faces, maestro=m.group(1), downstream=down or None)


def maestro_model(face: str, *, decoder: Optional[str] = None, fast: bool = False) -> str:
    """The model string for a face and a decoder. ``face`` is the face alone
    (``@owner~face``, a composite) or a full model string, which is sent as it is."""
    p = parse_model(face)
    if p.upstream:
        if p.downstream or not decoder:
            return face.strip()
        return f"{p.upstream}/{decoder}"
    up = f"{as_face(face)}:{'maestro-1-fast' if fast else DEFAULT_MAESTRO}"
    return f"{up}/{decoder}" if decoder else up
