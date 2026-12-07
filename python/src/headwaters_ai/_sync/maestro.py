# Written by scripts/unasync.py from the async client in ../_async/. Do not edit by hand.
from __future__ import annotations

from typing import Any, Mapping, Optional, Sequence, Union

from .._errors import HeadwatersError
from .._model import CHOICES_DECODER, CompositeOp, MaestroName, composite, maestro_model, model
from .._shared import Req, RequestOptions, as_model, dump
from ..types import ChoicesResponse, DecisionQuestion, DecisionsResponse, OptionParam, WeighResult
from ._core import Core
from .refine import Loop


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

    def choices(
        self,
        *,
        face: str,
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

        ``face`` is ``@alias``, ``@owner~alias``, a composite, or a full model string. Out of
        a state, pass ``state``: the situation, as text or JSON. With ``state_id``, the state's
        text is the situation (the route reads no state) and the options are written back to it
        as a choices item (``choices_item``, and an ``id`` on each option); with ``premise`` too,
        the face is shown the path down to that premise and nothing is written. ``as_`` is sent
        as ``as``: who writes."""
        in_state = state_id is not None
        if in_state and state is not None:
            raise ValueError("Send state_id or state, not both.")
        if not in_state and premise is not None:
            raise ValueError("premise names a premise of a state: send state_id too.")
        L = Loop(self._core, state_id, "", as_, options=options) if state_id is not None else None
        if L is not None:
            state = (L.text(premise, up=True) if premise is not None else L.text())
        # in a state the model is the face and its maestro; out of one, the choices decoder too
        body: dict[str, Any] = {"model": maestro_model(face, fast=fast, decoder=None if in_state else CHOICES_DECODER)}
        if state is not None:
            body["state"] = state
        if question is not None:
            body["instructions"] = question
        if max_choices is not None:
            body["max_choices"] = max_choices
        body.update(extra or {})
        data = self._core.request(Req("POST", "/v1/choices", body=body, check_held=True, options=options))
        out = as_model(ChoicesResponse, data)
        if L is None or premise is not None or not out.choices:
            return out
        item_body: dict[str, Any] = {
            "type": "choices",
            "model": body["model"],
            "options": [{"name": c.name, "description": c.description} for c in out.choices],
        }
        if question is not None:
            item_body["question"] = question
        if as_:
            item_body["as"] = as_
        got = self._core.request(Req("POST", self._core.state_path(L.sid, "/items"), body=item_body, options=options))
        items = got.get("items") if isinstance(got, dict) else None
        item = items[0] if isinstance(items, list) and items and isinstance(items[0], dict) else {}
        ids = [o.get("id") if isinstance(o, dict) else None for o in (item.get("options") or [])]
        out.choices_item = item.get("id")
        for i, c in enumerate(out.choices):
            c.id = ids[i] if i < len(ids) else None
        return out

    def decide(
        self,
        *,
        face: str,
        decoder: Optional[str] = None,
        state_id: Optional[str] = None,
        input: Union[str, Sequence[Mapping[str, Any]], None] = None,
        questions: Optional[Sequence[Union[DecisionQuestion, Mapping[str, Any]]]] = None,
        options: Optional[Sequence[Union[OptionParam, Any]]] = None,
        question: Optional[str] = None,
        depends_on: Optional[Sequence[str]] = None,
        rank: Optional[str] = None,
        as_: Optional[str] = None,
        fast: bool = False,
        extra: Optional[Mapping[str, Any]] = None,
        request_options: Optional[RequestOptions] = None,
    ) -> DecisionsResponse:
        """What a face would decide: probabilities, as this face. POST /v1/decisions.

        ``options`` (from ``choices``) are asked as one choice question named ``pick``, sent
        beside ``questions`` when both are given. ``decoder`` is the decision model that
        answers; default jev-latest. With ``state_id``, the state's text is the input (the
        route reads no state) and each answer is written back as a decision item resting on
        ``depends_on`` (``decision_items``); with ``rank`` (an OR premise's key) instead of
        questions, its candidates are ranked and each one's p written (``weigh``).
        ``request_options`` are the per-request overrides, named so here because ``options``
        are the options to pick between."""
        qs: list[Any] = [dump(q) for q in (questions or [])]
        if options is not None:
            picks = []
            for o in options:
                d = dump(o)
                if not isinstance(d, Mapping):
                    d = {"name": getattr(o, "name", ""), "description": getattr(o, "description", "")}
                desc = d.get("description")
                picks.append({"value": d.get("name"), "description": ("" if desc is None else str(desc))[:1000]})
            qs.append(
                {
                    "type": "choice",
                    "name": "pick",
                    "instructions": question if question is not None else "Which of these would you pick?",
                    "choices": picks,
                }
            )
        m = maestro_model(face, fast=fast, decoder=decoder or "jev-latest")
        if state_id is not None:
            if input is not None:
                raise ValueError("Send state_id or input, not both.")
            if extra is not None:
                raise ValueError("extra is sent only out of a state.")
            L = Loop(self._core, state_id, "", as_, options=request_options)
            if rank is not None:
                if qs:
                    raise ValueError("Send rank or questions, not both.")
                w = L.weigh(rank, m)
                res = as_model(DecisionsResponse, w["response"])
                res.weigh = WeighResult(premise=rank, kind="or", written=True, decision=w["decision"], weights=w["weights"])
                return res
            if not qs:
                raise HeadwatersError(0, "Nothing to decide: send questions, options or rank.")
            got = L.decided(qs, list(depends_on or []), m, L.text())
            res = as_model(DecisionsResponse, got["response"])
            res.decision_items = [got["ids"][str(q.get("name"))] for q in qs if str(q.get("name")) in got["ids"]]
            return res
        if rank is not None or depends_on is not None:
            raise ValueError("rank and depends_on need a state_id.")
        body: dict[str, Any] = {"model": m}
        if input is not None:
            body["input"] = dump(input)
        if qs:
            body["questions"] = qs
        body.update(extra or {})
        data = self._core.request(Req("POST", "/v1/decisions", body=body, check_held=True, options=request_options))
        return as_model(DecisionsResponse, data)
