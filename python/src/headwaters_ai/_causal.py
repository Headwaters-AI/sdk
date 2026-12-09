"""``causal_state`` on the inference routes (chat, responses, messages, choices, decisions,
systemone): a call names a state and the parts of it a virtual model reads (the graph, the
log, a query, a set of keys, the synopsis). The id alone is refused: say which parts, any mix.
The server writes what the call produced into that state's log and reports what it read in
the response's ``causal_state`` (and, on a stream, in the ``Headwaters-Causal-State`` header).

The checks here are the server's own, made before any request so a refusal costs nothing.
"""

from __future__ import annotations

import json
from typing import Any, Mapping, Optional

#: The server's words for a ``causal_state`` that names no part.
NO_PARTS = "Say which parts of the causal state to send: graph, log, query, keys or synopsis (any mix)."
MAX_KEYS = 40
MAX_QUERY_CHARS = 2000
FIELDS = ("id", "graph", "log", "query", "keys", "synopsis")


def key_problem(key: Any) -> Optional[str]:
    """Why a premise key is refused, in the server's words, or None when it is fine. A key of
    only dots is a path segment a URL folds away (``..`` would address the state itself);
    ``[[`` and ``]]`` are the marks a key is written in where it is named in text."""
    if not isinstance(key, str):
        return None
    k = key.strip()
    if k.replace(".", "") == "" or "[[" in k or "]]" in k:
        return (
            "a premise `key` is plain text of 1 to 120 characters on one line, with no control "
            f"characters, not only dots, and without [[ or ]] (got {json.dumps(key, ensure_ascii=False)})"
        )
    return None


def check_key(key: Any) -> None:
    """Raise ValueError, before any request, for a premise key the server would refuse."""
    why = key_problem(key)
    if why:
        raise ValueError(why)


def check_causal_state(cs: Any) -> dict[str, Any]:
    """Raise ValueError, before any request, for a ``causal_state`` the server would refuse:
    an id with no part, a field it does not take, a query out of bounds, too many keys or a bad
    key. -> the causal state as a dict."""
    if hasattr(cs, "model_dump"):
        cs = cs.model_dump(exclude_none=True)
    if not isinstance(cs, Mapping):
        raise ValueError("causal_state is an object: {id, graph, log, query, keys, synopsis}; id and at least one part are required.")
    c = dict(cs)
    extra = [k for k in c if k not in FIELDS]
    if extra:
        raise ValueError(f"causal_state takes {', '.join(FIELDS)}; not {', '.join(extra)}.")
    sid = c.get("id")
    if not isinstance(sid, str) or not sid.strip():
        raise ValueError("causal_state.id is the id of a state: text.")
    for k in ("graph", "log", "synopsis"):
        if k in c and not isinstance(c[k], bool):
            raise ValueError(f"causal_state.{k} is true or false.")
    q = c.get("query")
    if "query" in c and (not isinstance(q, str) or not q.strip() or len(q) > MAX_QUERY_CHARS):
        raise ValueError(f"causal_state.query is text of 1 to {MAX_QUERY_CHARS} characters.")
    keys = c.get("keys")
    if "keys" in c:
        if not isinstance(keys, (list, tuple)) or any(not isinstance(k, str) or not k.strip() for k in keys):
            raise ValueError("causal_state.keys is a list of premise keys (text).")
        if len(keys) > MAX_KEYS:
            raise ValueError(f"causal_state.keys takes at most {MAX_KEYS} keys.")
        for k in keys:
            check_key(k)
        c["keys"] = list(keys)
    if not (c.get("graph") or c.get("log") or q is not None or keys or c.get("synopsis")):
        raise ValueError(NO_PARTS)
    return c


def parse_causal_state_header(value: Optional[str]) -> Optional[dict[str, int]]:
    """The counts of the ``Headwaters-Causal-State`` response header (``premises=..;
    log_items=..; log_dropped=..``): a streamed reply has no body to carry them. None when
    there is none."""
    if not value:
        return None
    out: dict[str, int] = {}
    for part in value.split(";"):
        k, _, n = part.partition("=")
        k = k.strip()
        if k in ("premises", "log_items", "log_dropped"):
            try:
                out[k] = int(n.strip())
            except ValueError:
                continue
    return out or None
