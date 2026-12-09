# Written by scripts/unasync.py from the async client in ../_async/. Do not edit by hand.
from __future__ import annotations

import json
from typing import Any, Mapping, Optional, Sequence, Union

from .._causal import NO_PARTS, check_causal_state, check_key
from .._errors import HeadwatersError
from .._model import CHOICES_DECODER, CompositeOp, MaestroName, composite, maestro_model, model
from .._shared import Req, RequestOptions, as_model, dump
from ..types import CausalState, ChoicesResponse, DecisionQuestion, DecisionsResponse, JSONObject, OptionParam, WeighResult
from ._core import Core
from .refine import Loop


def _causal_of(
    causal_state: Union[CausalState, Mapping[str, Any], None], state_id: Optional[str], premise: Optional[str] = None
) -> Optional[dict[str, Any]]:
    """The ``causal_state`` a call names, checked: as given, or ``state_id`` with ``premise`` as its keys."""
    if causal_state is not None and state_id is not None:
        raise ValueError("Send causal_state or state_id, not both.")
    if causal_state is None and state_id is not None:
        if premise is None:
            raise ValueError(f"{NO_PARTS} Send causal_state={{'id': ..., <parts>}}, or state_id with premise.")
        causal_state = {"id": state_id, "keys": [premise]}
    return check_causal_state(causal_state) if causal_state is not None else None


def _written(data: Any) -> list[str]:
    cs = data.get("causal_state") if isinstance(data, dict) else None
    w = cs.get("written") if isinstance(cs, dict) else None
    return [str(x) for x in w] if isinstance(w, list) else []


class Maestro:
    """Maestro: what a face would propose, and what it would decide. Billed per call."""

    def __init__(self, core: Core) -> None:
        self._core = core

    def model(
        self,
        face: str,
        *,
        owner: Optional[str] = None,
        maestro: Optional[MaestroName] = None,
        decoder: Optional[str] = None,
    ) -> str:
        """A model string from its parts: ``@owner~face:maestro-1/<decoder>``."""
        return model(face, owner=owner, maestro=maestro, decoder=decoder)

    def composite(self, faces: Sequence[str], op: CompositeOp = "|") -> str:
        """Faces combined with one operator: ``(@a | @b)``."""
        return composite(faces, op)

    def _option_ids(self, sid: str, cho: str, options: Optional[RequestOptions]) -> Optional[list[str]]:
        """The option ids of the choices item the server wrote (``cho_...``), read from the state's log."""
        got = self._core.request(
            Req("GET", self._core.state_path(sid), query={"log": True, "order": "desc", "limit": 20}, options=options)
        )
        log = got.get("log") if isinstance(got, dict) else None
        for e in (log.get("data") if isinstance(log, dict) else None) or []:
            if isinstance(e, dict) and e.get("call_id") == cho and e.get("type") == "function_call_output" and isinstance(e.get("output"), str):
                out = json.loads(e["output"])
                return [str(o.get("id") or "") for o in out.get("options") or [] if isinstance(o, dict)]
        return None

    def choices(
        self,
        *,
        face: str,
        causal_state: Union[CausalState, Mapping[str, Any], None] = None,
        state_id: Optional[str] = None,
        state: Any = None,
        question: Optional[str] = None,
        premise: Optional[str] = None,
        max_choices: Optional[int] = None,
        fast: bool = False,
        as_: Optional[str] = None,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> ChoicesResponse:
        """The options a face would weigh, or with no question, the question it would ask.
        POST /v1/choices.

        ``face`` is ``@alias``, ``@owner~alias``, a composite, or a full model string. ``state``
        is the text (or JSON) the face considers. ``causal_state`` names a state and the parts of
        it the face reads beside ``state`` (any mix of graph, log, query, keys, synopsis; at
        least one); the server writes the options into the state's log (``choices_item``, and an
        ``id`` on each option, read back from the log once; when that read fails the answer is
        returned without them). ``state_id`` with ``premise`` is short for
        ``causal_state={"id": state_id, "keys": [premise]}``. ``as_`` is deprecated and ignored:
        the author of what the server writes is the client's ``agent``."""
        if state_id is None and premise is not None:
            raise ValueError("premise names a premise of a state: send state_id too.")
        if premise is not None:
            check_key(premise)
        cs = _causal_of(causal_state, state_id, premise)
        if cs is None and state is None:
            raise ValueError("Describe the state: send state, or name a causal state with causal_state.")
        # in a state the model is the face and its maestro; out of one, the choices decoder too
        body: dict[str, Any] = {"model": maestro_model(face, fast=fast, decoder=None if cs else CHOICES_DECODER)}
        if state is not None:
            body["state"] = state
        if cs is not None:
            body["causal_state"] = cs
        if question is not None:
            body["instructions"] = question
        if max_choices is not None:
            body["max_choices"] = max_choices
        body.update(extra or {})
        data = self._core.request(Req("POST", "/v1/choices", body=body, check_held=True, options=options))
        out = as_model(ChoicesResponse, data)
        written = _written(data)
        if cs is None or not written or not out.choices:
            return out
        out.choices_item = written[0]
        # the answer is paid for: a failed read of the ids never loses it
        try:
            ids = self._option_ids(cs["id"], written[0], options)
        except (HeadwatersError, ValueError):
            ids = None
        for i, c in enumerate(out.choices):
            if ids and i < len(ids) and ids[i]:
                c.id = ids[i]
        return out

    def decide(
        self,
        *,
        face: str,
        decoder: Optional[str] = None,
        causal_state: Union[CausalState, Mapping[str, Any], None] = None,
        state_id: Optional[str] = None,
        input: Union[str, Sequence[Mapping[str, Any]], None] = None,
        questions: Optional[Sequence[Union[DecisionQuestion, Mapping[str, Any]]]] = None,
        options: Optional[Sequence[Union[OptionParam, Any]]] = None,
        question: Optional[str] = None,
        depends_on: Optional[Sequence[str]] = None,
        rank: Optional[str] = None,
        author: Optional[str] = None,
        as_: Optional[str] = None,
        fast: bool = False,
        extra: Optional[Mapping[str, Any]] = None,
        request_options: Optional[RequestOptions] = None,
    ) -> DecisionsResponse:
        """What a face would decide: probabilities, as this face. POST /v1/decisions.

        ``options`` (from ``choices``; each with a ``name`` or ``value``) are asked as one choice
        question named ``pick``, sent beside ``questions`` when both are given. ``decoder`` is
        the decision model that answers; default jev-latest. ``input`` is the state the face
        decides in, required without a causal state. ``causal_state`` names a state and the parts
        of it the face reads (any mix of graph, log, query, keys, synopsis; at least one); the
        server writes each answer into its log (``decision_items``, in question order), resting
        on ``depends_on``. With ``state_id`` and ``rank`` (an OR premise's key) instead of
        questions, its candidates are ranked and each one's p written (``weigh``), by ``author``
        (``as_`` is its older name).
        ``request_options`` are the per-request overrides, named so here because ``options``
        are the options to pick between."""
        qs: list[Any] = [dump(q) for q in (questions or [])]
        if options is not None:
            picks = []
            for i, o in enumerate(options):
                d = dump(o)
                if not isinstance(d, Mapping):
                    d = {"name": getattr(o, "name", None), "value": getattr(o, "value", None), "description": getattr(o, "description", "")}
                name = d.get("name")
                value = d.get("value")
                v = name if isinstance(name, str) and name.strip() else value if isinstance(value, str) and value.strip() else None
                if v is None:
                    raise ValueError(f"options[{i}] has no name: give each option a name (or value), as choices returns them.")
                desc = d.get("description")
                picks.append({"value": v, "description": ("" if desc is None else str(desc))[:1000]})
            qs.append(
                {
                    "type": "choice",
                    "name": "pick",
                    "instructions": question if question is not None else "Which of these would you pick?",
                    "choices": picks,
                }
            )
        m = maestro_model(face, fast=fast, decoder=decoder or "jev-latest")
        if rank is not None:
            if state_id is None:
                raise ValueError("rank names an OR premise of a state: send state_id too.")
            if qs:
                raise ValueError("Send rank or questions, not both.")
            check_key(rank)
            if author is not None and as_ is not None and author != as_:
                raise ValueError("author and as_ both name who writes: send author alone (as_ is its older name).")
            L = Loop(self._core, state_id, "", author if author is not None else as_, options=request_options)
            w = L.weigh(rank, m)
            res = as_model(DecisionsResponse, w["response"])
            res.weigh = WeighResult(premise=rank, kind="or", written=True, decision=w["decision"], weights=w["weights"])
            return res
        cs = _causal_of(causal_state, state_id)
        if depends_on is not None and cs is None:
            raise ValueError("depends_on needs a causal state: it is what the decisions written there rest on.")
        if cs is None and input is None:
            raise ValueError("Describe the state: send input, or name a causal state with causal_state.")
        if cs is not None and not qs:
            raise HeadwatersError(0, "Nothing to decide: send questions, options or rank.")
        body: dict[str, Any] = {"model": m}
        if input is not None:
            body["input"] = dump(input)
        if qs:
            body["questions"] = qs
        if cs is not None:
            body["causal_state"] = cs
            if depends_on:
                body["depends_on"] = list(depends_on)
        body.update(extra or {})
        data = self._core.request(Req("POST", "/v1/decisions", body=body, check_held=True, options=request_options))
        res = as_model(DecisionsResponse, data)
        written = _written(data)
        if cs is None or not (isinstance(data, dict) and isinstance(data.get("causal_state"), dict)):
            return res
        # one decision written for each answered question, in order
        answers = [a for a in (data.get("answers") or []) if isinstance(a, dict) and a.get("type") != "refusal"]
        ids = {str(a.get("name")): written[i] for i, a in enumerate(answers) if i < len(written)}
        res.decision_items = [ids[str(q.get("name"))] for q in qs if str(q.get("name")) in ids]
        return res

    def systemone(
        self,
        *,
        face: str,
        questions: Mapping[str, Mapping[str, Any]],
        decoder: Optional[str] = None,
        state: Any = None,
        causal_state: Union[CausalState, Mapping[str, Any], None] = None,
        depends_on: Optional[Sequence[str]] = None,
        fast: bool = False,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> JSONObject:
        """What a face would decide, in the System One format: ``state`` and ``questions`` keyed
        by id (``noul``, ``choice`` or ``score``), answered by id. POST /v1/systemone. With a
        causal state, each answer is written into its log."""
        cs = _causal_of(causal_state, None)
        if depends_on is not None and cs is None:
            raise ValueError("depends_on needs a causal state: it is what the decisions written there rest on.")
        if cs is None and state is None:
            raise ValueError("Describe the state: send state, or name a causal state with causal_state.")
        body: dict[str, Any] = {"model": maestro_model(face, fast=fast, decoder=decoder or "jev-latest")}
        if state is not None:
            body["state"] = dump(state)
        body["questions"] = dump(dict(questions))
        if cs is not None:
            body["causal_state"] = cs
            if depends_on:
                body["depends_on"] = list(depends_on)
        body.update(extra or {})
        data = self._core.request(Req("POST", "/v1/systemone", body=body, check_held=True, options=options))
        return data if isinstance(data, dict) else {}
