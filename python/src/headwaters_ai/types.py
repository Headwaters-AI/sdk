"""Types.

Where the API's schema types a body, the type here is the generated model
(``headwaters_ai._generated.models``, from https://api.headwaters.ai/openapi.json).
Where the schema leaves a body open (states, choices, chat, and the fields of
decisions it leaves out, faces-backend-shared#2101), the type is written by
hand from what the route takes, as the TypeScript SDK does. Every model keeps
fields it does not name (``extra="allow"``), so a field added later passes through.
"""

from __future__ import annotations

from typing import Any, Literal, Optional, Union

from pydantic import BaseModel, ConfigDict
from typing_extensions import Required, TypedDict

from ._generated import models as _g

# ---- generated ------------------------------------------------------------------------------

Face = _g.FaceObject
FaceList = _g.FaceListResponse
FaceCreateParams = _g.CreateFaceRequest
FaceEditParams = _g.UpdateFaceRequest
FaceImportParams = _g.ImportRequest
FaceShareResult = _g.ShareFaceResponse
FacePublishResult = _g.PublishFaceResponse
FaceLockResult = _g.LockFaceResponse
ModelStatsEntry = _g.ModelStatsEntry
UploadResult = Union[_g.UploadDocumentResult, _g.UploadThreadResult]

CompileDocument = _g.CompileDocumentResponse
CompileDocumentCreateParams = _g.CompileDocumentSubmitRequest
CompileDocumentEditParams = _g.CompileDocumentEditRequest
CompileDocumentMakeResult = _g.CompileDocumentPrepareResponse
CompileStatus = _g.CompileStatusResponse
CompileThread = _g.CompileThreadResponse
CompileThreadFull = _g.CompileThreadGetResponse
CompileThreadListItem = _g.CompileThreadListItem
CompileThreadCreateParams = _g.CompileThreadStartRequest
CompileThreadEditParams = _g.UpdateThreadRequest
CompileThreadMakeResult = _g.CompileThreadMakeResponse
CompileThreadMessage = _g.ThreadMessageInput

ModelList = _g.SupportedModelListResponse

Me = _g.StandardResponseMeResponse
AccountState = _g.AccountStateResponse
Balance = _g.BalanceResponse
Usage = _g.UsageQueryResponse

ApiKey = _g.APIKeyListResponse
ApiKeyCreateParams = _g.CreateAPIKeyRequest
ApiKeyCreated = _g.CreateAPIKeyResponse
ApiKeyEditParams = _g.UpdateAPIKeyRequest

DecisionQuestion = _g.OpenAIDecisionQuestion
DecisionAnswer = _g.OpenAIDecisionAnswer

#: A JSON object whose fields this package does not fix.
JSONObject = dict[str, Any]

PremiseStatus = Literal["stated", "verified", "assumed", "unresolved", "invalidated", "chosen", "pruned", "retracted"]
ProofFormat = Literal["text", "json", "problog", "dot"]


class _Open(BaseModel):
    model_config = ConfigDict(extra="allow")


class WeighResult(_Open):
    premise: Optional[str] = None
    kind: Optional[str] = None
    edges: Optional[list[dict[str, Any]]] = None
    written: Optional[bool] = None
    reason: Optional[str] = None
    side_node: Optional[str] = None
    decision: Optional[str] = None


class DecisionsResponse(_g.OpenAIDecisionsResponse):
    """The decisions answer, with the fields the route sends that the published schema leaves out."""

    #: Each question's decision id (``dec_...``), to name in a depends_on.
    decision_ids: Optional[dict[str, str]] = None
    decisions_reopened: Optional[list[Any]] = None
    weigh: Optional[WeighResult] = None


class WeighParams(TypedDict, total=False):
    """In a state: weigh an OR premise's candidates, writing each one's p."""

    premise: Required[str]
    kind: Literal["or"]
    # ``as``: who writes. A keyword in Python, so it is a key of the dict here.


# ---- states (the schema leaves these bodies open) ---------------------------------------------

class WeightedInput(TypedDict, total=False):
    """An input a premise reads, weighted: a premise key, or a decision or choices option id
    of the state."""

    key: Required[str]
    #: The input's weight, 0 to 1.
    p: float
    #: The decision id that set ``p``.
    decision: str
    #: Why the edge holds.
    why: str


#: An input a premise reads: a key, plain or weighted.
PremiseOn = Union[str, WeightedInput]

#: One premise to add: POST /v1/states/{id}/premises. A dict, since its keys
#: ``and``, ``or``, ``as`` and ``await`` are Python keywords.
PremiseInput = TypedDict(
    "PremiseInput",
    {
        # Its key: plain text, 1 to 120 characters.
        "key": Required[str],
        # Its value: any JSON.
        "value": Any,
        "description": str,
        # goal or test. None: a fact, a leaf.
        "role": Literal["goal", "test"],
        "status": PremiseStatus,
        "origin": Literal["human", "agent", "tool", "web"],
        # The parent it is a sub-goal of (AND).
        "and": str,
        # The parent it is a candidate for (OR).
        "or": str,
        # The inputs it reads (support, not refinement): keys, each plain or weighted.
        "on": list[PremiseOn],
        # What it waits on: human, environment, a test's key, or none.
        "await": str,
        # The human's words it comes from, as they said them.
        "said": str,
        # Who writes: a write into a branch another has claimed is refused (409).
        "as": str,
        # The weight of the edge from its parent, 0 to 1: under an ``and`` parent its
        # importance, under an ``or`` parent its probability (the reply's ``warnings`` says
        # when an ``or`` parent's children's ``p`` do not sum to 1).
        "p": float,
        # The decision id that set ``p``.
        "decision": str,
        # Why the edge holds.
        "why": str,
        # The resources working on it touches (a repo, a file): two that share one are not
        # worked in parallel. None clears it.
        "touches": Optional[list[str]],
    },
    total=False,
)

#: A partial update of one premise: PATCH /v1/states/{id}/premises.
PremiseEdit = TypedDict(
    "PremiseEdit",
    {
        "key": Required[str],
        "value": Any,
        # A new key: references follow.
        "to": str,
        "status": PremiseStatus,
        "description": str,
        "await": str,
        # A test's run: the candidate it ran on.
        "tested": str,
        # A test's run: what it found.
        "evidence": str,
        # A message linked to it.
        "note": str,
        # Replaces its inputs.
        "on": list[PremiseOn],
        "refinement": Optional[Literal["complete", "incomplete"]],
        # Which path set the refinement; without it, it was set by hand.
        "refined_by": Literal["refine", "choices"],
        "said": str,
        "as": str,
        # Switches every child of this premise to that operator at once.
        "op": Literal["and", "or"],
        # A parent's key: moves it there, as a sub-goal.
        "and": str,
        # A parent's key: moves it there, as a candidate.
        "or": str,
        # A new weight for the edge from its parent.
        "p": float,
        # The decision id that set ``p``.
        "decision": str,
        # Why the edge holds.
        "why": str,
        # goal or test; None (sent as null) makes it a fact.
        "role": Optional[Literal["goal", "test"]],
        # Who set it; None clears it.
        "origin": Optional[Literal["human", "agent", "tool", "web"]],
        # The resources working on it touches; None clears it.
        "touches": Optional[list[str]],
    },
    total=False,
)


class GoalParams(TypedDict, total=False):
    """A goal to start a state from, naming its key."""

    key: Required[str]
    value: Any
    said: str
    description: str


class StateReply(_Open):
    """What a state write answers. ``text`` is the result and the proof's last line."""

    object: str = "state.reply"
    result: Optional[str] = None
    text: str = ""
    summary: Optional[list[str]] = None
    premise: Optional[dict[str, Any]] = None
    claim: Optional[dict[str, Any]] = None
    released: Any = None
    #: On a premise add or edit: every status the write moved (an invalidation spreads along
    #: the edges), each ``{kind, key | id, from, to, because}``.
    status_changes: Optional[list[dict[str, Any]]] = None
    #: On a premise add or edit: what holds but looks wrong, such as an ``or`` parent's
    #: children's ``p`` not summing to 1. Never a refusal.
    warnings: Optional[list[str]] = None
    #: On a premise add or edit: each earlier decision made while a value it changes held
    #: another. Nothing is decided again.
    decisions_made_under_old_values: Optional[list[dict[str, Any]]] = None


class StateProof(_Open):
    """A state's proof as text, ProbLog or dot. With format json, the raw fields instead."""

    object: Optional[str] = None
    format: Optional[str] = None
    text: Optional[str] = None
    premises: Optional[list[dict[str, Any]]] = None
    matches: Optional[list[dict[str, Any]]] = None


class StateObject(_Open):
    id: str
    object: Optional[str] = None
    #: Up to 128 characters; ``None`` when unset.
    name: Optional[str] = None
    #: Up to 1024 characters; ``None`` when unset.
    description: Optional[str] = None
    #: With ``goal`` on create: the reply to the write that added it.
    goal: Optional[StateReply] = None


class StateDeleted(_Open):
    id: str = ""
    object: str = "state.deleted"
    deleted: bool = False


class StateItem(_Open):
    id: str
    type: Optional[str] = None


class StateListPage(_Open):
    """A page of states, newest first."""

    object: Optional[str] = None
    data: list[StateObject] = []
    first_id: Optional[str] = None
    last_id: Optional[str] = None
    has_more: Optional[bool] = None


class StateItemsPage(_Open):
    object: Optional[str] = None
    data: list[StateItem] = []
    first_id: Optional[str] = None
    last_id: Optional[str] = None
    has_more: Optional[bool] = None
    premises: Optional[dict[str, Any]] = None


# ---- choices ----------------------------------------------------------------------------------


class ChoiceOption(_Open):
    #: With a state and a question: its id (``opt_...``), to name in a depends_on.
    id: Optional[str] = None
    name: str
    description: str
    premise: Optional[str] = None


class ChoicesResponse(_Open):
    object: Optional[str] = None
    model: Optional[str] = None
    choices: Optional[list[ChoiceOption]] = None
    choices_item: Optional[str] = None
    into: Optional[dict[str, Any]] = None
    question: Optional[str] = None
    alternatives: Optional[list[str]] = None
    warnings: Optional[list[str]] = None
    usage: Optional[dict[str, Any]] = None


class OptionParam(TypedDict):
    """An option to pick between: a name and what it is."""

    name: str
    description: str


# ---- chat -------------------------------------------------------------------------------------


class ChatMessageParam(TypedDict, total=False):
    role: Required[Literal["system", "developer", "user", "assistant", "tool"]]
    content: Required[Union[str, list[dict[str, Any]], None]]
    name: str
    tool_call_id: str
    tool_calls: list[dict[str, Any]]


class MessagesMessageParam(TypedDict):
    role: Literal["user", "assistant"]
    content: Any


class ChatMessage(_Open):
    role: Optional[str] = None
    content: Union[str, list[dict[str, Any]], None] = None


class ChatChoice(_Open):
    index: int = 0
    message: ChatMessage = ChatMessage()
    finish_reason: Optional[str] = None


class ChatCompletion(_Open):
    id: str = ""
    object: str = "chat.completion"
    model: str = ""
    choices: list[ChatChoice] = []
    usage: Optional[dict[str, Any]] = None


class ChatDelta(_Open):
    role: Optional[str] = None
    content: Optional[str] = None


class ChatChunkChoice(_Open):
    index: int = 0
    delta: ChatDelta = ChatDelta()
    finish_reason: Optional[str] = None


class ChatCompletionChunk(_Open):
    id: str = ""
    object: str = "chat.completion.chunk"
    model: str = ""
    choices: list[ChatChunkChoice] = []
    usage: Optional[dict[str, Any]] = None


# ---- the loops --------------------------------------------------------------------------------


class RefineTree(_Open):
    refined: list[str] = []
    awaits: list[str] = []
    beyond: list[str] = []


class RefineResult(_Open):
    #: What it did, in lines.
    result: list[str] = []
    #: Each step, in order.
    steps: list[str] = []
    #: How many billed calls it made.
    calls: int = 0
    usage: dict[str, int] = {}
    #: With recursive: the premises refined, those awaiting the human, and those the depth limit left.
    tree: Optional[RefineTree] = None


__all__ = [n for n in dir() if not n.startswith("_") and n not in ("annotations", "Any", "Literal", "Optional", "Union", "BaseModel", "ConfigDict", "Required", "TypedDict")]
