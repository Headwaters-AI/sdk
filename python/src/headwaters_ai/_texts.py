"""The state loops' texts and pure helpers, ported from the TypeScript SDK's
refine.ts (which lifted them from the CLI) with the texts and order unchanged.
Keep them as they are unless a change is measured."""

from __future__ import annotations

import math
import re
from typing import Any, Mapping, Optional, Sequence

from typing_extensions import TypedDict


class Option(TypedDict):
    name: str
    description: str


# ---- the texts ---------------------------------------------------

#: AND-refinement: the conditions that together make it true.
AND = (
    'Before anything is done, "{P}" has to be broken into the conditions that together make '
    'it true, and the choice here is which conditions to require. Propose each condition as an '
    'option, written as "It holds only if: <a statement that is true or false of the finished '
    'work>". Each must be needed: if it were false, "{P}" would be false. No two conditions '
    'may be the same condition reworded, and none may be "{P}" in other words.'
)
AND_LEAD = "It holds only if:"

#: OR-refinement: the meanings it could be taken in.
OR = (
    'Before anything is done, the words "{P}" have to be pinned to one meaning, and the choice '
    "here is which meaning to take them in. Propose each meaning they could be taken in as an "
    'option, written as "Take it to mean: <a statement that is true or false of the finished '
    'work>". Any two meanings must disagree about some concrete case.'
)
OR_LEAD = "Take it to mean:"

#: The two judges, predicates on the condition model.
NEEDED = 'Is "{k}: {v}" needed for "{P}"? It is needed if "{P}" would be false without it.'
GATE = (
    'Is "{k}: {v}" a condition on the finished work that covers only part of what "{P}" '
    'requires, rather than a step to take or "{P}" in other words?'
)
GAP_ROUNDS = 3

#: Sufficiency, by finding a gap.
GAP_PROPOSE = (
    'The conditions already listed under "{P}" are required. Before anything is done, '
    'the choice here is whether they leave out a condition that "{P}" also needs. '
    'Propose each condition they leave out, as an option, written as "It holds only '
    'if: <a statement that is true or false of the finished work>". Each must be '
    'needed: if it were false, "{P}" would be false even with every listed condition '
    'true. None may be a listed condition reworded, and none may be "{P}" in other '
    "words."
)
GAP_MAX = 4

#: What the premise needs.
KIND = 'Before anything is done, "{P}" has to be settled, and the choice here is how it will be settled.'
KIND_OPTIONS: Sequence[tuple[str, str, str]] = (
    (
        "and",
        "split it into conditions",
        "Its meaning is clear, but it holds only if several separate things are all true of the "
        "finished work.",
    ),
    (
        "or",
        "pin it to one meaning",
        "Its words leave open what exactly would make it true (which cases count, how it is "
        "measured, how much is enough), and the possible meanings would change the finished work; "
        "they can be listed and one chosen.",
    ),
    (
        "test",
        "one test settles it",
        "It is already precise: one check, true or false of the finished work, settles it.",
    ),
    (
        "human",
        "ask the human",
        "It is about a person's own response (whether they accept, like, approve or agree), which "
        "no meaning of the words and no check of the work can settle.",
    ),
)

#: The one test that settles a premise.
TEST = (
    'Before anything is done, "{P}" has to be settled by one test run on the finished work. '
    'Propose the test as an option, written as "Passes only if: <a statement that is true or '
    'false of the finished work>. Reads: <the items or data it checks, by name>."'
)
TEST_LEAD = "Passes only if:"

#: The question an await puts.
AWAIT_QUESTION = (
    'Before anything is done, "{P}" has to be settled by asking {who}, because only '
    "they, or someone they can ask, know whether it holds. The choice here is which "
    'question to put to {who}. Propose each question as an option, written as "Ask '
    "{who}: <one question, ending with a question mark, about this case>, because "
    '<why their answer is needed>". Each must be a question {who} can answer, and '
    'its answer must settle "{P}".'
)
AWAIT_MAX = 2
WHO = "the human"

#: A rewritten goal's sub-goal, checked again: below 0.5 it is no longer needed.
RECHECK = (
    'The premise "{P}" was rewritten and now reads: "{new}". Is "{k}: {v}" still a condition '
    "it needs, as it now reads?"
)

#: Appended to every question whose options become keys.
NAME_LINE = (
    "Name each option by what it is, in a few words (e.g. the dishes themselves), and put the "
    "full statement in its description."
)

#: Is a proposal the same condition as a premise elsewhere in the state?
SAME = 'Is "{a}" the same condition as "{b}"?'

AT = 0.5
#: No clear winner among the candidates: the top p below this, or a lead under CLEAR_MARGIN.
CLEAR_P = 0.6
CLEAR_MARGIN = 0.2
#: The duplicate matcher's bar: a "Reads:" name, a repeated test, a premise elsewhere.
SIMILAR_AT = 0.85
DECISION_MODEL = "jev-latest"
CONDITION_MODEL = "clef"
MAX_PREDICATES = 10
#: The most items one POST .../items writes (all or none).
MAX_BATCH = 20
#: The most model calls one refine, choices or rank may send, unless the caller says otherwise.
DEFAULT_MAX_CALLS = 200

KIND_LINE = {"and": "an AND-refinement", "or": "an OR-refinement", "test": "one test", "human": "an authority"}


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


def reads_of(definition: str) -> tuple[str, list[str]]:
    """The test's statement (before "Reads:") and the names on its "Reads:" line."""
    parts = re.split(r"\bReads:", definition)
    statement = re.sub(r"\.$", "", parts[0].strip()).strip()
    if len(parts) < 2:
        return statement, []
    tail = re.sub(r"\.\s*$", "", parts[1])
    reads = []
    for x in re.split(r"\s*[,;]\s*", tail):
        x = x.strip()
        x = re.sub(r"^and\s+", "", x)
        x = re.sub(r'^["“]|["”]$', "", x)
        x = re.sub(r"\.$", "", x).strip()
        if x:
            reads.append(x)
    return statement, reads


_ASKED = re.compile(
    "^\\s*(?:Ask [^:,]{1,60}[:,]\\s*)?[\"“‘']?(.+?\\?)[\"”’']?(?:\\s*,?\\s*because\\b[\\s\\S]*)?\\s*$"
)


def asked(o: Mapping[str, Any]) -> str:
    """A question option as the question itself: "Ask the human: <q>?, because <why>" -> <q>?."""
    for t in (o.get("description"), o.get("name")):
        m = _ASKED.match(_s(t))
        if m:
            return m.group(1).strip()
    return (_s(o.get("description")) or _s(o.get("name"))).strip()


def condition(template: str, p: str, o: Option) -> str:
    """The judge's question on one condition: ``"{k}: {v}"``, or the statement alone when the
    key is the statement."""
    same = norm(o["name"]) == norm(re.sub(r"[.\s]+$", "", o["description"]))
    if same:
        return fill(template.replace('"{k}: {v}"', '"{v}"'), {"P": p, "v": o["description"]})
    return fill(template, {"P": p, "k": o["name"], "v": o["description"]})


def clear_winner(probs: Mapping[str, float]) -> Optional[str]:
    """Is one candidate clearly ahead? (top p at least CLEAR_P, ahead of the next by CLEAR_MARGIN)"""
    order = sorted(probs, key=lambda k: -probs[k])
    if not order:
        return None
    top = probs[order[0]]
    nxt = probs[order[1]] if len(order) > 1 else 0.0
    return order[0] if top >= CLEAR_P - 1e-9 and top - nxt >= CLEAR_MARGIN - 1e-9 else None


# ---- the premise graph, as the proof's json gives it ----------------------------------------

Premises = Mapping[str, Mapping[str, Any]]


def children(P: Premises, k: str) -> list[str]:
    p = P.get(k)
    return list(p.get("children") or []) if p else []


def descendants(P: Premises, k: str) -> list[str]:
    out: list[str] = []
    todo = children(P, k)
    while todo:
        x = todo.pop(0)
        if x not in out:
            out.append(x)
            todo.extend(children(P, x))
    return out


def ancestors(P: Premises, k: str) -> list[str]:
    out: list[str] = []
    todo = [x for x in P if k in children(P, x)]
    while todo:
        x = todo.pop(0)
        if x not in out:
            out.append(x)
            todo.extend(y for y in P if x in children(P, y))
    return out


def usable_input(P: Premises, k: str, below: set[str], above: set[str]) -> bool:
    p = P.get(k)
    if not p or k in below or k in above:
        return False
    return p.get("role") not in ("goal", "test")


#: The origins and message authors that are an authority's words (``human`` is the older name).
AUTHORITY = ("human", "authority")


def is_fact(n: Mapping[str, Any]) -> bool:
    """A fact: stated by an authority (``origin`` human, its older name, or authority), never refined."""
    return n.get("role") is None and n.get("origin") in AUTHORITY


def stops(n: Mapping[str, Any]) -> bool:
    return n.get("role") == "test" or is_fact(n) or bool(n.get("await"))
