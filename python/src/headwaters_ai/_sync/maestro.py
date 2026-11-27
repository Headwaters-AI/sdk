# Written by scripts/unasync.py from the async client in ../_async/. Do not edit by hand.
from __future__ import annotations

from typing import Any, Mapping, Optional, Sequence, Union

from .._model import CHOICES_DECODER, CompositeOp, MaestroName, composite, maestro_model, model
from .._shared import Req, RequestOptions, as_model, dump
from ..types import ChoicesResponse, DecisionQuestion, DecisionsResponse, OptionParam, WeighParams
from ._core import Core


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
        depends_on: Optional[Sequence[str]] = None,
        max_choices: Optional[int] = None,
        fast: bool = False,
        extra: Optional[Mapping[str, Any]] = None,
        options: Optional[RequestOptions] = None,
    ) -> ChoicesResponse:
        """The options a face would weigh, or with no question, the question it would ask.
        POST /v1/choices.

        ``face`` is ``@alias``, ``@owner~alias``, a composite, or a full model string. In a
        state, pass ``state_id``: the face reads the state, and the options are added to it.
        Out of one, pass ``state``: the situation, as text or JSON."""
        in_state = state_id is not None
        # in a state the model is the face and its maestro; out of one, the choices decoder too
        body: dict[str, Any] = {"model": maestro_model(face, fast=fast, decoder=None if in_state else CHOICES_DECODER)}
        if in_state:
            body["state_id"] = state_id
        if state is not None:
            body["state"] = state
        if question is not None:
            body["instructions"] = question
        if premise is not None:
            body["premise"] = premise
        if depends_on is not None:
            body["depends_on"] = list(depends_on)
        if max_choices is not None:
            body["max_choices"] = max_choices
        body.update(extra or {})
        data = self._core.request(Req("POST", "/v1/choices", body=body, check_held=True, options=options))
        return as_model(ChoicesResponse, data)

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
        weigh: Optional[WeighParams] = None,
        fast: bool = False,
        extra: Optional[Mapping[str, Any]] = None,
        request_options: Optional[RequestOptions] = None,
    ) -> DecisionsResponse:
        """What a face would decide: probabilities, as this face. POST /v1/decisions.

        ``options`` (from ``choices``) are asked as one choice question named ``pick``, sent
        beside ``questions`` when both are given. ``decoder`` is the decision model that
        answers; default jev-latest. ``request_options`` are the per-request overrides,
        named so here because ``options`` are the options to pick between."""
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
        body: dict[str, Any] = {"model": maestro_model(face, fast=fast, decoder=decoder or "jev-latest")}
        if input is not None:
            body["input"] = dump(input)
        if state_id is not None:
            body["conversation"] = state_id
        if qs:
            body["questions"] = qs
        if depends_on is not None:
            body["depends_on"] = list(depends_on)
        if weigh is not None:
            body["weigh"] = {"kind": "or", **weigh}
        body.update(extra or {})
        data = self._core.request(Req("POST", "/v1/decisions", body=body, check_held=True, options=request_options))
        return as_model(DecisionsResponse, data)
