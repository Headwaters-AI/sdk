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

#: ``verified``, ``refuted`` or ``open``; the older words are still taken.
PremiseStatus = Literal["verified", "refuted", "open", "stated", "assumed", "unresolved", "invalidated", "chosen", "pruned", "retracted"]
#: What a premise is: what is wanted, what must hold (the default), a fact (stated by an authority), or a check whose result settles it.
PremiseKind = Literal["goal", "condition", "fact", "test"]
#: What a premise needs: a group ``{"and": [...]}`` (all of them) or ``{"or": [...]}`` (any
#: one), whose operands are premise keys, ``{"key", "p"}`` or groups, to any depth; or the same
#: as text, such as ``'"a" & ("b" | "c")'``.
PremiseNeeds = Union[str, dict[str, list[Any]]]
#: What a premise was written from: ``{"id": ...}`` for an item of the log (a message, a tool
#: result, an option, a set of choices or a decision; a read fills in its ``type``), or
#: ``{"type": "note", "text": ...}`` for free text. A plain string (the older form) is sent
#: typed: an id as ``{"id"}``, anything else as a note.
PremiseContext = Union[str, dict[str, str]]


class CausalState(TypedDict, total=False):
    """A state and the parts of it a virtual model reads, beside the call's own input. ``id``
    and at least one part: an id alone is refused."""

    id: Required[str]
    #: Every premise in force.
    graph: bool
    #: The log, newest first, as much as fits.
    log: bool
    #: The 5 premises closest to this text by meaning, and what relates to them. 1 to 2,000 characters.
    query: str
    #: These premises and what relates to them. At most 40.
    keys: list[str]
    #: Each goal, the facts, and what can be worked on now.
    synopsis: bool


class CausalStateReport(BaseModel):
    """What a response says about a call that named a causal state: what the model read, and
    the ids of what the call wrote into the state's log, in order."""

    model_config = ConfigDict(extra="allow")
    id: Optional[str] = None
    premises: Optional[int] = None
    log_items: Optional[int] = None
    log_dropped: Optional[int] = None
    tokens: Optional[int] = None
    written: Optional[list[str]] = None
#: text: the outline, for a person. context: each premise with what it says, for a model.
ItemsFormat = Literal["text", "context", "json", "problog", "dot"]


class _Open(BaseModel):
    model_config = ConfigDict(extra="allow")


class WeighResult(_Open):
    """With ``rank``: the candidates' weights as written, and the decision item that set them."""

    premise: Optional[str] = None
    kind: Optional[str] = None
    written: Optional[bool] = None
    decision: Optional[str] = None
    weights: Optional[dict[str, float]] = None


class DecisionsResponse(_g.OpenAIDecisionsResponse):
    """The decisions answer, with what ``maestro.decide`` adds when it writes back to a state."""

    #: With a causal state: the ids (``dec_...``) of the decisions the server wrote, in question order.
    decision_items: Optional[list[str]] = None
    #: With a causal state: what the model read from it, and what the call wrote into its log.
    causal_state: Optional[CausalStateReport] = None
    #: With ``rank``: the weights written.
    weigh: Optional[WeighResult] = None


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

#: A premise to add (POST /v1/states/{id}/items): a node of a tree. One with no parent
#: (``and`` / ``or``) is a root of its own. A dict, since its keys ``and``, ``or``, ``as`` and
#: ``await`` are Python keywords.
PremiseItemInput = TypedDict(
    "PremiseItemInput",
    {
        "type": Literal["premise"],
        # Its key: plain text, 1 to 120 characters, unique in the state.
        "key": Required[str],
        # Its value: any JSON.
        "value": Required[Any],
        "description": str,
        # What it is: goal, condition (the default), fact or test. Not with role or origin.
        "kind": PremiseKind,
        # What it needs: a group of premise keys, or the same as text.
        "needs": PremiseNeeds,
        # A test only: the keys of the premises it checks.
        "reads": list[str],
        # What it was written from: log items by reference, and notes.
        "context": list[PremiseContext],
        # Free text it was written from, kept in its context as {"type": "note", "text"}.
        "note": str,
        # Deprecated: the older name of kind (goal or test); sent as kind when it comes alone.
        "role": Literal["goal", "test"],
        "status": PremiseStatus,
        # Deprecated: use kind. Who set it (human is sent as authority).
        "origin": Literal["authority", "human", "agent", "tool", "web"],
        # Its parent's key, as a sub-goal (AND). A premise has one parent.
        "and": str,
        # Its parent's key, as a candidate (OR). A premise has one parent.
        "or": str,
        # The inputs it reads (support, not a parent): keys, each plain or weighted.
        "on": list[PremiseOn],
        # What it waits on: authority, environment, a test's key, or none (human is sent as authority).
        "await": str,
        # An authority's words, stored once as a message and linked, or the id (msg_...) of one in the log.
        "said": str,
        # Who writes: a write into a branch another is tasked on is refused (409).
        "author": str,
        # Deprecated: the older name of author; sent as author.
        "as": str,
        # The weight of the edge from its parent, 0 to 1: under an ``and`` parent its
        # importance, under an ``or`` parent its probability.
        "p": float,
        # The decision item that set ``p``.
        "decision": str,
        # Why the edge holds.
        "why": str,
        # The resources working on it touches (a repo, a file).
        "touches": Optional[list[str]],
        # How long a verification of it holds, in seconds (1 to 31622400, 366 days). Once that
        # long has passed since it was last verified, it reads as ``expired`` and counts as not
        # verified until it is verified again. None (the default): it never expires.
        "ttl_seconds": Optional[int],
    },
    total=False,
)


class TextPart(TypedDict):
    type: Literal["input_text", "output_text", "text"]
    text: str


#: A message: a user's words (``user``, the default) or an agent's note (``assistant``),
#: linked to premises by ``about``.
MessageItemInput = TypedDict(
    "MessageItemInput",
    {
        "type": Required[Literal["message"]],
        "role": Literal["user", "assistant"],
        "content": Required[Union[str, list[TextPart]]],
        # The premise keys it is about; it is shown with them.
        "about": Union[str, list[str]],
        "author": str,
        # Deprecated: the older name of author.
        "as": str,
    },
    total=False,
)

#: A decision the client made, written back. It gets a ``dec_...`` id.
DecisionItemInput = TypedDict(
    "DecisionItemInput",
    {
        "type": Required[Literal["decision"]],
        "question": Required[str],
        "options": Required[list[str]],
        # The option chosen: one of ``options``. Stored as sent, never taken from ``p``.
        "chosen": str,
        # Each option's probability.
        "p": dict[str, float],
        # What it rests on: premise keys, decision, choices and option ids.
        "depends_on": list[str],
        "why": str,
        "model": str,
        # The client's own bookkeeping, such as a yes or no check it asks of itself: it stays
        # in the log, and a model that reads the log is never shown it.
        "gate": bool,
        "author": str,
        # Deprecated: the older name of author.
        "as": str,
    },
    total=False,
)


class ChoiceParam(TypedDict, total=False):
    name: Required[str]
    description: str


#: Options the client was given, written back. It gets a ``cho_...`` id, each option an ``opt_...`` id.
ChoicesItemInput = TypedDict(
    "ChoicesItemInput",
    {
        "type": Required[Literal["choices"]],
        "question": str,
        "options": Required[list[Union[str, ChoiceParam]]],
        "about": Union[str, list[str]],
        "depends_on": list[str],
        "model": str,
        "author": str,
        # Deprecated: the older name of author.
        "as": str,
    },
    total=False,
)

#: One item to add: POST /v1/states/{id}/items.
ItemInput = Union[PremiseItemInput, MessageItemInput, DecisionItemInput, ChoicesItemInput]

#: A partial update of one premise: PATCH /v1/states/{id}/items/{key}. Only premises are edited.
#: A field set to None is sent as null, which clears it.
PremiseEdit = TypedDict(
    "PremiseEdit",
    {
        "value": Any,
        # A new key: its edges, tasks and messages follow.
        "to": str,
        # A new key, as ``to`` says it.
        "key": str,
        # What it is: goal, condition, fact or test. Not with role or origin.
        "kind": PremiseKind,
        # What it needs: a group of premise keys, or the same as text.
        "needs": PremiseNeeds,
        # Replaces the premises a test checks.
        "reads": list[str],
        # What it was changed from: log items by reference, and notes.
        "context": list[PremiseContext],
        # Free text it was changed from, kept in its context as {"type": "note", "text"}.
        "note": str,
        # Whether its refinement is complete: True, False, or None (sent as null) to clear it.
        "complete": Optional[bool],
        "status": PremiseStatus,
        "description": str,
        # What it waits on: authority, environment, a test's key, or none (human is sent as authority).
        "await": str,
        # A test's run: the candidate it ran on.
        "tested": str,
        # A test's run: what it showed, a message linked to the test.
        "evidence": str,
        # Replaces its inputs.
        "on": list[PremiseOn],
        "refinement": Optional[Literal["complete", "incomplete"]],
        # Which path set the refinement; without it, it was set by hand.
        "refined_by": Literal["refine", "choices"],
        # An authority's words behind this change, or the id (msg_...) of one in the log.
        "said": str,
        # Who writes.
        "author": str,
        # Deprecated: the older name of author; sent as author.
        "as": str,
        # Switches every child of this premise to that operator at once.
        "op": Literal["and", "or"],
        # A parent's key: moves it there, off the parent it had, as a sub-goal.
        "and": str,
        # A parent's key: moves it there, off the parent it had, as a candidate.
        "or": str,
        # A new weight for the edge from its parent.
        "p": float,
        # The decision item that set ``p``.
        "decision": str,
        # Why the edge holds.
        "why": str,
        # Deprecated: the older name of kind. goal or test; None (sent as null) makes it a fact.
        "role": Optional[Literal["goal", "test"]],
        # Deprecated: use kind. Who set it; None clears it (human is sent as authority).
        "origin": Optional[Literal["authority", "human", "agent", "tool", "web"]],
        # The resources working on it touches; None clears it.
        "touches": Optional[list[str]],
        # How long a verification of it holds, in seconds (1 to 31622400); None clears it
        # (never expires).
        "ttl_seconds": Optional[int],
    },
    total=False,
)


class GoalParams(TypedDict, total=False):
    """A goal to start a state from, naming its key."""

    key: Required[str]
    value: Any
    said: str
    description: str


class StateItem(_Open):
    """An item of the state, as GET /items shows it: a ``premise`` (``key``, ``value``, ``op``,
    ``children``, ``candidates``, ``next_to_try``, ...), a ``message`` (``role``, ``content``,
    ``about``), a ``decision`` (``question``, ``options``, ``chosen``, ``p``, ``depends_on``,
    ``status``) or a ``choices`` record (``question``, ``options`` with ids). Every field is
    kept; those named here are the ones most read."""

    type: str = ""
    #: A message, decision or choices record's id; premises are named by ``key``.
    id: Optional[str] = None
    key: Optional[str] = None
    value: Any = None
    role: Optional[str] = None
    #: A premise's status; ``expired`` for a verification whose TTL has passed (open until it is
    #: verified again).
    status: Optional[str] = None
    parent: Optional[str] = None
    op: Optional[str] = None
    children: Optional[list[str]] = None
    candidates: Optional[list[str]] = None
    next_to_try: Optional[str] = None
    #: A premise's edge weight (a number), or a decision's p of each option (a dict).
    p: Any = None
    about: Optional[list[str]] = None
    content: Any = None
    question: Optional[str] = None
    options: Any = None
    chosen: Optional[str] = None
    depends_on: Optional[list[str]] = None
    #: Who wrote a record (message, decision, choices).
    author: Optional[str] = None
    #: With a TTL: how long a verification of it holds, in seconds.
    ttl_seconds: Optional[int] = None
    #: With a TTL, while verified: when it was last verified (set by the server only).
    verified_at: Optional[str] = None
    #: With a TTL, while verified: when that verification stops holding; after it, the status
    #: reads ``expired``.
    verified_until: Optional[str] = None


class PremiseReading(_Open):
    """A premise written, as it reads now."""

    type: str = "premise"
    key: Optional[str] = None
    value: Any = None
    #: goal, condition, fact or test.
    kind: Optional[str] = None
    #: verified, refuted or open; expired for a verification whose TTL has passed.
    status: Optional[str] = None
    needs: Any = None
    #: A test only: what it checks.
    reads: Optional[list[str]] = None
    complete: Optional[bool] = None
    #: Its value before, when the write changed it.
    was: Any = None
    #: What the write reopened.
    reopened: Optional[list[str]] = None
    #: What this write references, as a read returns it: ``{"id", "type"}`` or ``{"type": "note", "text"}``.
    context: Optional[list[dict[str, Any]]] = None
    #: With a TTL: how long a verification of it holds, in seconds.
    ttl_seconds: Optional[int] = None
    #: With a TTL, while verified: when it was last verified (set by the server only).
    verified_at: Optional[str] = None
    #: With a TTL, while verified: when that verification stops holding; after it, the status
    #: reads ``expired``.
    verified_until: Optional[str] = None


class StateReply(_Open):
    """What a state write answers. ``text`` is the result and the trees' last lines."""

    object: str = "state.reply"
    result: Optional[str] = None
    text: str = ""
    summary: Optional[list[str]] = None
    #: On an add: each item written, in order: a premise as its reading, a record (message,
    #: decision, choices) with its ``id`` and ``author``. Read a premise from ``reading`` / ``readings``.
    items: Optional[list[StateItem]] = None
    task: Optional[dict[str, Any]] = None
    #: On release: the tasks released.
    released: Optional[list[str]] = None
    #: On add when one premise was written, and on edit: the premise as it reads now.
    reading: Optional[PremiseReading] = None
    #: On add: the reading of each premise written, in order.
    readings: Optional[list[PremiseReading]] = None
    #: What the write reopened: premise keys that fell from proved to open, then decision ids.
    reopened: Optional[list[str]] = None
    #: On an add or edit: every status the write moved (an invalidation spreads along the
    #: edges), each ``{type, key | id, from, to, because}`` (``type`` premise or decision).
    status_changes: Optional[list[dict[str, Any]]] = None
    #: On an add or edit: what holds but looks wrong, such as an ``or`` parent's children's
    #: ``p`` not summing to 1. Never a refusal.
    warnings: Optional[list[str]] = None


class StateItems(_Open):
    """The state's trees. As text (or context, problog, dot): ``text``. As json: ``data``, every item
    with its fields, and ``summary``; with ``query``, ``matches`` too."""

    object: Optional[str] = None
    format: Optional[str] = None
    text: Optional[str] = None
    data: Optional[list[StateItem]] = None
    summary: Optional[list[str]] = None
    matches: Optional[list[dict[str, Any]]] = None


class StateObject(_Open):
    id: str
    object: Optional[str] = None
    #: Up to 128 characters; ``None`` when unset.
    name: Optional[str] = None
    #: Up to 1024 characters; ``None`` when unset.
    description: Optional[str] = None
    status: Optional[str] = None
    created_at: Optional[str] = None
    last_used_at: Optional[str] = None
    expires_at: Optional[str] = None
    #: With ``goal`` on create: the reply to the write that added it.
    goal: Optional[StateReply] = None


class StateParts(StateObject):
    """A state read by its parts (GET /v1/states/{id}): the record, and each part asked for.
    With ``format="input"``, ``input["text"]`` is what a model would read."""

    graph: Optional[dict[str, Any]] = None
    log: Optional[dict[str, Any]] = None
    synopsis: Optional[dict[str, Any]] = None
    input: Optional[dict[str, Any]] = None
    summary: Any = None


class StateDeleted(_Open):
    id: str = ""
    object: str = "state.deleted"
    deleted: bool = False


class HistoryItem(_Open):
    """One write in the state's history."""

    id: str
    type: Optional[str] = None


class StateListPage(_Open):
    """A page of states, newest first."""

    object: Optional[str] = None
    data: list[StateObject] = []
    first_id: Optional[str] = None
    last_id: Optional[str] = None
    has_more: Optional[bool] = None


class StateHistoryPage(_Open):
    object: Optional[str] = None
    data: list[HistoryItem] = []
    first_id: Optional[str] = None
    last_id: Optional[str] = None
    has_more: Optional[bool] = None


# ---- choices ----------------------------------------------------------------------------------


class ChoiceOption(_Open):
    #: Written back to a state: its id (``opt_...``), for a premise's ``on`` or a decision's ``depends_on``.
    id: Optional[str] = None
    name: str
    description: str


class ChoicesResponse(_Open):
    object: Optional[str] = None
    model: Optional[str] = None
    choices: Optional[list[ChoiceOption]] = None
    #: With a causal state: the id (``cho_...``) of the choices the server wrote into its log.
    choices_item: Optional[str] = None
    #: With a causal state: what the model read from it, and what the call wrote into its log.
    causal_state: Optional[CausalStateReport] = None
    question: Optional[str] = None
    alternatives: Optional[list[str]] = None
    warnings: Optional[list[str]] = None
    usage: Optional[dict[str, Any]] = None


class OptionParam(TypedDict, total=False):
    """An option to pick between: a name (or ``value``) and what it is."""

    name: str
    value: str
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
    #: With a causal state: what the model read from it, and what the call wrote into its log.
    causal_state: Optional[CausalStateReport] = None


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
