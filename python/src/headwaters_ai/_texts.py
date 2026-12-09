"""The state loops' texts and pure helpers, ported from the TypeScript SDK's
loop.ts (which lifted them from the CLI) with the texts and order unchanged.
Keep them as they are unless a change is measured."""

from __future__ import annotations

import math
import re
from typing import Any, Mapping, Sequence

from typing_extensions import TypedDict


class Option(TypedDict):
    name: str
    description: str


# ---- the texts ---------------------------------------------------

#: Appended to every question whose options become keys.
NAME_LINE = (
    "Name each option by what it is, in a few words (e.g. the dishes themselves), and put the "
    "full statement in its description."
)

#: The ranking question states.rank asks of an OR premise's candidates.
def rank_question(key: str) -> str:
    return f'Which candidate for "{key}", if it works, settles it on its own and is most likely to work?'


#: Is a proposal the same condition as a premise elsewhere in the state?
SAME = 'Is "{a}" the same condition as "{b}"?'

AT = 0.5
#: The duplicate matcher's bar: a premise elsewhere.
SIMILAR_AT = 0.85
DECISION_MODEL = "jev-latest"
CONDITION_MODEL = "clef"
MAX_PREDICATES = 10
#: The most items one POST .../items writes (all or none).
MAX_BATCH = 20
#: The most model calls one choices or rank may send, unless the caller says otherwise.
DEFAULT_MAX_CALLS = 200



def named(question: str) -> str:
    return f"{question}\n{NAME_LINE}"


def fill(t: str, vars: Mapping[str, str]) -> str:
    return re.sub(r"\{(\w+)\}", lambda m: vars[m.group(1)] if m.group(1) in vars else m.group(0), t)


def norm(x: str) -> str:
    return re.sub(r"\s+", " ", x.lower()).strip()


def p_round(p: float) -> str:
    """A p as the CLI prints it: two places at most, no trailing zeros."""
    r = math.floor(p * 100 + 0.5) / 100
    return str(int(r)) if r.is_integer() else repr(r)


def strip_lead(text: str, lead: str) -> str:
    """``text`` without the lead our own question prescribed for it, case aside, the colon
    optional, the quotes around it dropped when the lead came inside them."""
    esc = re.escape(re.sub(r":$", "", lead))
    m = re.match(r'^\s*(["“]?)\s*' + esc + r"(?:\s*:\s*|\s+)", text, re.I)
    if not m:
        return text
    rest = text[m.end() :]
    if m.group(1) and re.search(r'["”]\s*$', rest):
        rest = rest.rstrip()[:-1]
    return rest.strip() or text


_CONTROL = re.compile("[\x00-\x1f\x7f‎‏‪-‮⁦-⁩]")
_TRAIL = re.compile("[\\s,;:.\\-\u2013\u2014]+$")


def plain_key(text: str, limit: int = 120) -> str:
    """A premise key from a proposal's own words: one line, at most 120 characters cut at a word."""
    t = re.sub(r"\s+", " ", _CONTROL.sub(" ", text)).strip()
    if len(t) > limit:
        cut = t[: limit + 1]
        at = cut.rfind(" ")
        t = cut[:at] if at > limit / 3 else t[:limit]
    t = _TRAIL.sub("", t).strip()
    # a cut never leaves a parenthesis open: drop the unclosed part
    while t.count("(") > t.count(")"):
        t = _TRAIL.sub("", t[: t.rfind("(")]).strip()
    return t


def _s(v: Any) -> str:
    return "" if v is None else str(v)


def strip_options(opts: Sequence[Mapping[str, Any]], lead: str = "") -> list[Option]:
    """Each option with its lead taken off and, when it was written in our form, named by its
    statement rather than the writer's short label."""

    def base(n: str) -> str:
        return re.sub(r"\s+\d+$", "", norm(n))

    count: dict[str, int] = {}
    for o in opts:
        b = base(_s(o.get("name")))
        count[b] = count.get(b, 0) + 1
    out: list[Option] = []
    for o in opts:
        nm = _s(o.get("name"))
        desc = o.get("description")
        whole = _s(desc if desc is not None else o.get("name"))
        bare = strip_lead(whole, lead) if lead else whole
        name = plain_key(strip_lead(nm, lead) if lead else nm)
        own = bool(name) and count.get(base(nm)) == 1
        key = (name if own else plain_key(re.sub(r"\.$", "", bare))) or name
        out.append({"name": key, "description": bare})
    return out


# ---- the premise graph, as the proof's json gives it ----------------------------------------

Premises = Mapping[str, Mapping[str, Any]]


def children(P: Premises, k: str) -> list[str]:
    p = P.get(k)
    return list(p.get("children") or []) if p else []


#: The origins and message authors that are an authority's words (``human`` is the older name).
AUTHORITY = ("human", "authority")


def is_fact(n: Mapping[str, Any]) -> bool:
    """A fact: stated by an authority (``origin`` human, its older name, or authority), never refined."""
    return n.get("role") is None and n.get("origin") in AUTHORITY
