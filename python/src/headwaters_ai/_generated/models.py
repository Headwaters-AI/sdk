"""Generated from https://api.headwaters.ai/openapi.json by datamodel-code-generator (python scripts/gen.py).
Do not edit by hand: CI fails when this file and the schema disagree."""

from __future__ import annotations

from typing import Any, Literal, Optional, Union

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, RootModel


class APIKeyListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., description="The key's id.", title="Id")
    key_prefix: str = Field(
        ..., description="The start of the key, to recognise it by.", title="Key Prefix"
    )
    name: Optional[str] = Field(
        ..., description="The key's label, or null.", title="Name"
    )
    created_at: AwareDatetime = Field(
        ..., description="When the key was created.", title="Created At"
    )
    last_used_at: Optional[AwareDatetime] = Field(
        ...,
        description="When the key was last used, or null if never.",
        title="Last Used At",
    )
    expires_at: Optional[AwareDatetime] = Field(
        ...,
        description="When the key expires, or null if it never does.",
        title="Expires At",
    )
    revoked: bool = Field(
        ...,
        description="True once the key has been revoked: it no longer works.",
        title="Revoked",
    )
    budget_usd: Optional[float] = Field(
        ...,
        description="The key's lifetime spend cap in USD, or null for none.",
        title="Budget Usd",
    )
    spent_usd: float = Field(
        ..., description="What the key has spent, in USD.", title="Spent Usd"
    )
    allowed_face_ids: Optional[list[str]] = Field(
        ...,
        description="The faces this key may use, by alias; null for all of yours.",
        title="Allowed Face Ids",
    )
    allowed_llm_models: Optional[list[str]] = Field(
        ...,
        description="The models this key may call; null for all.",
        title="Allowed Llm Models",
    )


class AccountClosePreview(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    account_uid: str = Field(..., description="The account's id.", title="Account Uid")
    username: Optional[str] = Field(
        None, description="The account's username.", title="Username"
    )
    email: Optional[str] = Field(
        None, description="The account's email.", title="Email"
    )
    face_count: int = Field(
        ..., description="How many faces closing would delete.", title="Face Count"
    )
    faces: list[Any] = Field(
        ...,
        description="The faces closing would delete, each with its `uid` and alias (`username`).",
        title="Faces",
    )
    blockers: list[Any] = Field(
        ...,
        description="What stops the close now, such as a subscription that would renew. Empty when nothing does.",
        title="Blockers",
    )
    would_free: dict[str, Any] = Field(
        ...,
        description="What closing would release for reuse: the `username` and `email`.",
        title="Would Free",
    )
    retained: list[Any] = Field(
        ...,
        description="What closing keeps, because billing and tax records must outlive the account: usage_records (what was used and charged), payments (credit bought), credit_balance (the balance at close) and subscription_history.",
        title="Retained",
    )


class AccountCloseResult(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    closed: bool = Field(
        ..., description="True: the account is closed.", title="Closed"
    )
    subscription_cancelled: Optional[dict[str, Any]] = Field(
        None,
        description="The subscription cancelled as part of the close, or null when there was none.",
        title="Subscription Cancelled",
    )
    account_uid: str = Field(
        ..., description="The closed account's id.", title="Account Uid"
    )
    was_username: Optional[str] = Field(
        None,
        description="The username it had, now free for reuse.",
        title="Was Username",
    )
    was_email: Optional[str] = Field(
        None, description="The email it had, now free for reuse.", title="Was Email"
    )
    faces_deleted: list[Any] = Field(
        ..., description="The faces deleted.", title="Faces Deleted"
    )
    released: dict[str, Any] = Field(
        ..., description="What the close released for reuse.", title="Released"
    )
    retained: list[Any] = Field(
        ...,
        description="What closing keeps, because billing and tax records must outlive the account: usage_records (what was used and charged), payments (credit bought), credit_balance (the balance at close) and subscription_history.",
        title="Retained",
    )
    archived_at: str = Field(
        ..., description="When the account was closed.", title="Archived At"
    )
    states_deleted: Optional[dict[str, Any]] = Field(
        None,
        description="How much of the account's states was deleted, or null when that is left to their expiry.",
        title="States Deleted",
    )


class AccountStateResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    user_id: str = Field(..., description="The account's id.", title="User Id")
    plan: str = Field(
        ..., description="The plan: `free`, `connect` or `pro`.", title="Plan"
    )
    subscription_status: str = Field(
        ...,
        description="The subscription's status, e.g. `active` or `past_due`.",
        title="Subscription Status",
    )
    has_payment_method: Optional[bool] = Field(
        ...,
        description="Whether a card is saved. Null to a connected app.",
        title="Has Payment Method",
    )
    has_first_face: bool = Field(
        ...,
        description="Whether the account has created a face besides its own `me` face.",
        title="Has First Face",
    )
    onboarding_complete: bool = Field(
        ...,
        description="True once a card is saved and the first face exists.",
        title="Onboarding Complete",
    )
    balance_usd: Optional[float] = Field(
        ...,
        description="The credit balance, in USD. Null to a connected app.",
        title="Balance Usd",
    )
    frozen: bool = Field(
        ...,
        description="True when the account is frozen: paid requests are refused.",
        title="Frozen",
    )


class AddGroupMembersRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    face_id: Optional[str] = Field(
        None,
        description="One face to add: its id or `<owner>:<alias>`.",
        title="Face Id",
    )
    face_ids: Optional[list[str]] = Field(
        None,
        description="Several faces to add, each an id or `<owner>:<alias>`.",
        title="Face Ids",
    )


class AddIdentityRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    kind: str = Field(
        ...,
        description="`name`, `email`, `phone` (international form, `+` and the country code) or `handle`.",
        title="Kind",
    )
    value: str = Field(
        ..., description="The name, email, phone number or handle.", title="Value"
    )


class AddLocationRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    uri: str = Field(
        ...,
        description="An http(s) URL, a file: uri or a path, 1 to 2048 characters. A shared location is an http(s) URL.",
        title="Uri",
    )
    label: Optional[str] = Field(
        None,
        description="What it is, at most 128 characters (`google doc`, `my laptop`).",
        title="Label",
    )
    shared: Optional[bool] = Field(
        False,
        description="true: everyone who can read the state sees it. false (the default): only you do.",
        title="Shared",
    )


class AddVersionRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    hash: str = Field(
        ...,
        description="The version's content hash: 7 to 128 letters, digits or `:. _ + / = -` (a git commit, a file's sha256, an export's id).",
        title="Hash",
    )
    note: Optional[str] = Field(
        None, description="What changed, at most 256 characters.", title="Note"
    )


class AvatarUpload(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    file: str = Field(
        ...,
        description="The picture: JPEG, PNG, WebP, GIF or BMP, up to 12 MB.",
        json_schema_extra={"contentMediaType": "application/octet-stream"},
        title="File",
    )


class BalanceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    account_id: str = Field(..., description="The account's id.", title="Account Id")
    balance_usd: float = Field(
        ..., description="The credit balance, in USD.", title="Balance Usd"
    )
    frozen: bool = Field(
        ...,
        description="True when the account is frozen: paid requests are refused.",
        title="Frozen",
    )
    has_payment_method: bool = Field(
        ..., description="Whether a card is saved.", title="Has Payment Method"
    )
    is_active: bool = Field(
        ..., description="Whether the credit account is active.", title="Is Active"
    )


class BudgetUsd(RootModel[float]):
    root: float = Field(
        ...,
        description="Lifetime spend cap in USD. Omit for no cap.",
        ge=0.0,
        le=999999.0,
        title="Budget Usd",
    )


class BudgetUsd1(RootModel[float]):
    root: float = Field(
        ...,
        description="Lifetime spend cap in USD. Null leaves it unchanged.",
        ge=0.0,
        le=999999.0,
        title="Budget Usd",
    )


class BuildJobResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    job_id: str = Field(
        ...,
        description="The build's id: poll `GET /v1/style/builds/{job_id}`.",
        title="Job Id",
    )
    status: str = Field(
        ..., description="The build's status: `queued` at first.", title="Status"
    )


class BuildListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(..., description="The face, by alias.", title="Self Face")
    jobs: list[dict[str, Any]] = Field(
        ...,
        description="The builds, newest first, each with its `job_id`, `status`, `kind` and `created_at`.",
        title="Jobs",
    )


class BuildRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(
        ...,
        description="The face to build a style for, by alias: one of yours.",
        title="Self Face",
    )
    model: Optional[str] = Field(
        "gpt-6-luna",
        description="The model to build with. On a paid plan with a linked ChatGPT account a build runs on that account at no charge; otherwise it runs on the default model and is charged to credits.",
        title="Model",
    )
    oauth_only: Optional[bool] = Field(
        False,
        description="Build only on the linked ChatGPT account, and never charge credits.",
        title="Oauth Only",
    )
    sources: list[SourceRef] = Field(
        ...,
        description="The threads and documents to build from, each with its medium. Each medium is built on its own.",
        title="Sources",
    )
    compile: Optional[bool] = Field(
        True,
        description="First compile any named source that has not been compiled (charged as a compile). Defaults to true; false builds from the sources as they stand.",
        title="Compile",
    )


class BuildStatusResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    job_id: str = Field(..., description="The build's id.", title="Job Id")
    status: str = Field(
        ...,
        description="`queued`, `intake`, `analyzing`, `applying`, `done` or `failed`.",
        title="Status",
    )
    media: Optional[list[str]] = Field(
        [], description="Every medium the build covers.", title="Media"
    )
    medium: Optional[str] = Field(
        None,
        description="The medium, when the build covers exactly one; null otherwise.",
        title="Medium",
    )
    progress: Optional[dict[str, Any]] = Field(
        None, description="How far the build has got.", title="Progress"
    )
    report: Optional[dict[str, Any]] = Field(
        None, description="When done: what the build read and made.", title="Report"
    )
    face_id: Optional[str] = Field(
        None, description="The face the build is for.", title="Face Id"
    )
    version_id: Optional[str] = Field(
        None, description="When done: the style version it made.", title="Version Id"
    )
    error: Optional[str] = Field(
        None, description="When failed: what went wrong.", title="Error"
    )
    error_code: Optional[str] = Field(
        None, description="When failed: why, as a code.", title="Error Code"
    )


class CancelSubscriptionResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    canceled_at_period_end: bool = Field(
        ...,
        description="True: the subscription ends at `current_period_end`.",
        title="Canceled At Period End",
    )
    current_period_end: Optional[str] = Field(
        ..., description="When the paid plan ends.", title="Current Period End"
    )


class CardSetupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    make_default: Optional[bool] = Field(
        True,
        description="Make the new card the default, the one renewals and top-ups charge. Defaults to true; the first card is always the default.",
        title="Make Default",
    )


class CausalStateInput(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., description="The id of one of your states.")
    graph: Optional[bool] = Field(None, description="Every premise in force.")
    log: Optional[bool] = Field(
        None, description="The history, newest first, the oldest left out to fit."
    )
    query: Optional[str] = Field(
        None, description="The premises that best match this text."
    )
    keys: Optional[list[str]] = Field(
        None, description="Premise keys: each one's branch."
    )
    synopsis: Optional[bool] = Field(None, description="The state's synopsis.")


class ChangePasswordRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    current_password: str = Field(
        ..., description="The account's current password.", title="Current Password"
    )
    new_password: str = Field(
        ...,
        description="The new password, up to 64 characters.",
        max_length=64,
        title="New Password",
    )


class CheckoutResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    checkout_url: str = Field(
        ..., description="The payment page to send the user to.", title="Checkout Url"
    )


class ChoicesItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["choices"] = Field(..., description="Always `choices`.")
    question: Optional[str] = Field(
        None, description="The question the options answer."
    )
    options: list[Union[str, Options]] = Field(
        ...,
        description="The options, each `{name, description}` or text. Each gets an id a premise's `on` or a decision's `depends_on` may name.",
        max_length=32,
        min_length=1,
    )
    about: Optional[Union[str, list[str]]] = Field(
        None, description="The premise keys the options are for."
    )
    depends_on: Optional[list[str]] = Field(
        None,
        description="What it rests on: premise keys, decision, choices and option ids of this state. When one is invalidated, it is too.",
    )
    model: Optional[str] = Field(
        None,
        description="What proposed them, e.g. the model string sent to /v1/choices.",
    )
    as_: Optional[str] = Field(
        None,
        alias="as",
        description="The writer, which a task names: the older name of `author`.",
    )
    author: Optional[str] = Field(
        None,
        description="Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name.",
    )


class ChoicesRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(
        ...,
        description="`@<owner>~<face>:maestro-1` (or `maestro-1-fast`), or a composite of faces in place of the face, e.g. `(@you~a | @you~b):maestro-1`.",
        title="Model",
    )
    state: Optional[Union[str, dict[str, Any], list[Any]]] = Field(
        None,
        description="The state: the text content you ask a virtual model to consider. It can be the same context you give a typical chat or decision model: messages, tool calls, structured prompts, retrieved document chunks, and so on. Up to 14,000 tokens here. It goes in `state` on /v1/choices and /v1/systemone, and in `input` on /v1/decisions (the field name of OpenAI's Decisions format, the only exception). To have the model read one of your causal states as well, name it in `causal_state`: the parts you ask for (graph, log, query, keys, synopsis) are read after this text, and the reply is written into that state's log.",
        title="State",
    )
    instructions: Optional[Union[str, dict[str, Any], list[Any]]] = Field(
        None,
        description="The question the options answer. Leave it out to get the question the face would ask.",
        title="Instructions",
    )
    max_choices: Optional[int] = Field(
        8,
        description="The most options to return, 1 to 32 (default 8). The face may propose fewer.",
        ge=1,
        le=32,
        title="Max Choices",
    )
    hint: Optional[dict[str, Optional[Union[str, dict[str, Any], list[Any]]]]] = Field(
        None,
        description="Not accepted: options you already have go in `state` or the question (422).",
        title="Hint",
    )
    causal_state: Optional[CausalStateInput] = None


class CompileDocumentEditRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: Optional[str] = Field(None, description="A new label.", title="Label")
    content: Optional[Content] = Field(
        None, description="New text. Makes a new revision.", title="Content"
    )
    perspective: Optional[str] = Field(
        None, description="`first-person` or `third-person`.", title="Perspective"
    )
    medium: Optional[str] = Field(
        None,
        description="What the document is: one of `GET /v1/media`.",
        title="Medium",
    )


class CompileDocumentPrepareResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    document_id: str = Field(..., description="The document's id.", title="Document Id")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    label: str = Field(..., description="The document's label.", title="Label")
    status: Optional[str] = Field(
        "queued",
        description="`queued`: the compile is waiting to start.",
        title="Status",
    )
    progress: Optional[float] = Field(
        0.0, description="0: nothing has run yet.", title="Progress"
    )
    starts_at: Optional[str] = Field(
        None,
        description="The compile's scheduled start, ISO 8601 UTC. Null when it starts at once.",
        title="Starts At",
    )
    rush: Optional[bool] = Field(
        False,
        description="True when this compile was queued as a rush: it starts as soon as possible. The rush rate applies only if it starts before the scheduled start it would otherwise have waited for; otherwise it is charged the standard rate.",
        title="Rush",
    )
    queued_reason: Optional[str] = Field(
        None,
        description='Why a compile that would start now is waiting, e.g. "this face already has 3 compiles running": a face runs at most 3 compiles at once, rushed or not, and the rest wait their turn. Null when nothing holds it.',
        title="Queued Reason",
    )


class CompileDocumentResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    document_id: str = Field(..., description="The document's id.", title="Document Id")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    label: str = Field(..., description="The source's label.", title="Label")
    source: str = Field(
        ...,
        description="How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.",
        title="Source",
    )
    version: int = Field(
        ...,
        description="The document's current revision. Changes when its text changes.",
        title="Version",
    )
    content: str = Field(..., description="The document's text.", title="Content")
    token_count: int = Field(
        ...,
        description="How many tokens the source holds. A preview: nothing is charged until it compiles.",
        title="Token Count",
    )
    tokens_used: int = Field(
        ...,
        description="Source tokens compiled on this account in the plan's current month.",
        title="Tokens Used",
    )
    tokens_limit: int = Field(
        ...,
        description="The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.",
        title="Tokens Limit",
    )
    synced: bool = Field(
        ...,
        description="True when the current revision has been compiled.",
        title="Synced",
    )
    synced_version: Optional[int] = Field(
        None,
        description="Which revision the compile ran on. Null means this source has never been compiled. Lower than `version` means the text has been edited since.",
        title="Synced Version",
    )
    synced_at: Optional[AwareDatetime] = Field(
        None,
        description="When this document was last compiled. Null means never, or compiled before the instant was recorded.",
        title="Synced At",
    )
    read_only: Optional[bool] = Field(
        False,
        description="True when the source is locked: edits to it are refused.",
        title="Read Only",
    )
    perspective: Optional[str] = Field(
        "first-person",
        description="`first-person` when the face wrote it, `third-person` when it is about the face.",
        title="Perspective",
    )
    created_at: AwareDatetime = Field(
        ..., description="When it was created.", title="Created At"
    )
    updated_at: AwareDatetime = Field(
        ..., description="When it was last changed.", title="Updated At"
    )
    medium: Optional[str] = Field(
        None,
        description="What the document is, as declared, or null when nothing was.",
        title="Medium",
    )
    warnings: Optional[list[dict[str, Any]]] = Field(
        None,
        description="Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.",
        title="Warnings",
    )
    stall_reason: Optional[str] = Field(
        None,
        description="Why a compile stopped, when it did; null while it is healthy.",
        title="Stall Reason",
    )
    error_code: Optional[str] = Field(
        None,
        description="Why a failed compile cannot succeed as it stands, as a code: `nothing_extracted` when nothing usable was found in the text. Null otherwise.",
        title="Error Code",
    )
    finishing: Optional[bool] = Field(
        False,
        description="True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.",
        title="Finishing",
    )
    current_counts: Optional[list[int]] = Field(
        None,
        description="How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.",
        title="Current Counts",
    )
    compilable: Optional[bool] = Field(
        True,
        description="Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.",
        title="Compilable",
    )
    compile_blocked_reason: Optional[str] = Field(
        None,
        description="Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.",
        title="Compile Blocked Reason",
    )
    word_count: Optional[int] = Field(
        None,
        description="Documents: the text's length in words, counted as the minimum-length rule counts it.",
        title="Word Count",
    )
    compile_min_words: Optional[int] = Field(
        None,
        description="Documents: the fewest words a document needs to compile, or null when there is no minimum.",
        title="Compile Min Words",
    )
    style: Optional[dict[str, Any]] = Field(
        None,
        description="When this source was last read by a style build, and as what: `{captured_at, medium, job_id}`. Null when no build has read it.",
        title="Style",
    )
    status: str = Field(
        ...,
        description="One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.\n`transcribing` appears only on an older upload still being prepared.",
        title="Status",
    )
    progress: float = Field(
        ...,
        description="How far the compile has got, from 0 to 1. 1 only when `compiled`.",
        title="Progress",
    )
    starts_at: Optional[str] = Field(
        ...,
        description="The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it\nstarts at once.",
        title="Starts At",
    )
    rush: bool = Field(
        ...,
        description="True when this compile was queued as a rush: it starts as soon as possible, at the\nrush rate only if it starts before its scheduled start would have come.",
        title="Rush",
    )


class CompileDocumentSubmitRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(
        ..., description="The face the document is for, by alias.", title="Alias"
    )
    label: Optional[str] = Field(
        None,
        description="A label; defaults to one with the time it was added.",
        title="Label",
    )
    content: str = Field(
        ..., description="The document's text.", max_length=10000000, title="Content"
    )
    perspective: Optional[Literal["first-person", "third-person"]] = Field(
        "first-person",
        description="`first-person` (the default) when the face wrote it, `third-person` when it is about the face.",
        title="Perspective",
    )
    medium: Optional[str] = Field(
        None,
        description="What the document is (email, essay, conversation and so on): one of `GET /v1/media`. Never guessed from the text.",
        title="Medium",
    )


class CompileMakeRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush: Optional[bool] = Field(
        False,
        description="Start as soon as possible rather than at the scheduled start. The rush rate applies only if the compile starts before the scheduled start it would otherwise have waited for; otherwise it is charged the standard rate. A face runs at most 3 compiles at once, rushed or not, so a rush can wait its turn (`queued_reason` says so). Also accepted on a compile already queued for its scheduled start; once a compile has started it is too late, and the answer is 409 `compile_already_started`. Has an effect only where compiles are scheduled; otherwise every compile already starts at once, at the standard rate, and the response says `rush: false`.",
        title="Rush",
    )


class CompileMessageObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    role: str = Field(
        ...,
        description="`user` for the person's words, `assistant` for the other side.",
        title="Role",
    )
    content: str = Field(..., description="The message text.", title="Content")
    name: Optional[str] = Field(
        None,
        description="Speaker label. Null when the message has no speaker attribution.",
        title="Name",
    )
    timestamp: Optional[AwareDatetime] = Field(
        None,
        description="When this message was last written: created, or edited in place. Compare it against the thread's `synced_at` to tell whether this particular message has been compiled. Null means the instant is not recorded, which is not the same as edited.",
        title="Timestamp",
    )


class CompileStatusResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    id: str = Field(..., description="The thread's or document's id.", title="Id")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    label: Optional[str] = Field(None, description="The source's label.", title="Label")
    stall_reason: Optional[str] = Field(
        None,
        description="Why a compile stopped, when it did; null while it is healthy.",
        title="Stall Reason",
    )
    error_code: Optional[str] = Field(
        None,
        description="Why a failed compile cannot succeed as it stands, as a code: `nothing_extracted` when nothing usable was found in the text. Null otherwise.",
        title="Error Code",
    )
    finishing: Optional[bool] = Field(
        False,
        description="True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.",
        title="Finishing",
    )
    current_counts: Optional[list[int]] = Field(
        None,
        description="How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.",
        title="Current Counts",
    )
    synced: Optional[bool] = Field(
        False,
        description="True when the compile is current with the source as it stands now. False covers never compiled AND compiled-then-edited; the pair below tells them apart.",
        title="Synced",
    )
    version: Optional[int] = Field(
        1, description="The source's current revision.", title="Version"
    )
    synced_version: Optional[int] = Field(
        None,
        description="The revision the compile read. Lower than `version` means the source has changed since. Null means never compiled for a document; for a thread, read it against `synced_at`: an instant with no revision is a compile from before the revision was recorded, which is unknown, not stale.",
        title="Synced Version",
    )
    synced_at: Optional[AwareDatetime] = Field(
        None,
        description="When this source was last compiled. Null means never. For a thread, a message whose `timestamp` is later than this is one the compile has not read.",
        title="Synced At",
    )
    compilable: Optional[bool] = Field(
        True,
        description="Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.",
        title="Compilable",
    )
    compile_blocked_reason: Optional[str] = Field(
        None,
        description="Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.",
        title="Compile Blocked Reason",
    )
    word_count: Optional[int] = Field(
        None,
        description="Documents: the text's length in words, counted as the minimum-length rule counts it.",
        title="Word Count",
    )
    compile_min_words: Optional[int] = Field(
        None,
        description="Documents: the fewest words a document needs to compile, or null when there is no minimum.",
        title="Compile Min Words",
    )
    status: str = Field(
        ...,
        description="One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.\n`transcribing` appears only on an older upload still being prepared.",
        title="Status",
    )
    progress: float = Field(
        ...,
        description="How far the compile has got, from 0 to 1. 1 only when `compiled`.",
        title="Progress",
    )
    starts_at: Optional[str] = Field(
        ...,
        description="The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it\nstarts at once.",
        title="Starts At",
    )
    rush: bool = Field(
        ...,
        description="True when this compile was queued as a rush: it starts as soon as possible, at the\nrush rate only if it starts before its scheduled start would have come.",
        title="Rush",
    )


class CompileThreadGetResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    thread_id: str = Field(..., description="The thread's id.", title="Thread Id")
    label: str = Field(..., description="The source's label.", title="Label")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    source: str = Field(
        ...,
        description="How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.",
        title="Source",
    )
    messages: list[CompileMessageObject] = Field(
        ..., description="The thread's messages, in order.", title="Messages"
    )
    message_count: int = Field(
        ..., description="How many messages the thread holds.", title="Message Count"
    )
    messages_archived: int = Field(
        ...,
        description="How many messages the last compile read; 0 when never compiled.",
        title="Messages Archived",
    )
    synced: bool = Field(
        ..., description="True when every message has been compiled.", title="Synced"
    )
    synced_at: Optional[AwareDatetime] = Field(
        None,
        description="When this thread was last compiled. Null means never. A message whose `timestamp` is later than this is one the compile has not read.",
        title="Synced At",
    )
    version: Optional[int] = Field(
        1,
        description="The thread's current revision. Changes when the messages change, including a reorder; a label edit does not move it.",
        title="Version",
    )
    synced_version: Optional[int] = Field(
        None,
        description="The revision the compile read. Lower than `version` means the messages have changed since. Null with a non-null `synced_at` means the thread was compiled before this was recorded: unknown, not stale.",
        title="Synced Version",
    )
    token_count: int = Field(
        ...,
        description="How many tokens the messages hold. A preview: nothing is charged until it compiles.",
        title="Token Count",
    )
    tokens_used: int = Field(
        ...,
        description="Source tokens compiled on this account in the plan's current month.",
        title="Tokens Used",
    )
    tokens_limit: int = Field(
        ...,
        description="The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.",
        title="Tokens Limit",
    )
    interviewer_billing_source: Optional[str] = Field(
        None,
        description="How the interviewer would be paid next: `oauth` or `credits`.",
        title="Interviewer Billing Source",
    )
    read_only: Optional[bool] = Field(
        False,
        description="True when the source is locked: edits to it are refused.",
        title="Read Only",
    )
    created_at: AwareDatetime = Field(
        ..., description="When it was created.", title="Created At"
    )
    updated_at: AwareDatetime = Field(
        ..., description="When it was last changed.", title="Updated At"
    )
    corpus_medium: Optional[str] = Field(
        None,
        description="Bulk uploads only: the medium the upload's own messages declared, e.g. `email`. Null for any other thread. `unknown` when nothing declared one: set `medium` instead.",
        title="Corpus Medium",
    )
    medium: Optional[str] = Field(
        None,
        description="The medium you set for the thread, or null for none (then `corpus_medium` applies).",
        title="Medium",
    )
    stall_reason: Optional[str] = Field(
        None,
        description="Why a compile stopped, when it did; null while it is healthy.",
        title="Stall Reason",
    )
    finishing: Optional[bool] = Field(
        False,
        description="True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.",
        title="Finishing",
    )
    current_counts: Optional[list[int]] = Field(
        None,
        description="How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.",
        title="Current Counts",
    )
    compilable: Optional[bool] = Field(
        True,
        description="Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.",
        title="Compilable",
    )
    compile_blocked_reason: Optional[str] = Field(
        None,
        description="Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.",
        title="Compile Blocked Reason",
    )
    status: str = Field(
        ...,
        description="One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.\n`transcribing` appears only on an older upload still being prepared.",
        title="Status",
    )
    progress: float = Field(
        ...,
        description="How far the compile has got, from 0 to 1. 1 only when `compiled`.",
        title="Progress",
    )
    starts_at: Optional[str] = Field(
        ...,
        description="The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it\nstarts at once.",
        title="Starts At",
    )
    rush: bool = Field(
        ...,
        description="True when this compile was queued as a rush: it starts as soon as possible, at the\nrush rate only if it starts before its scheduled start would have come.",
        title="Rush",
    )


class CompileThreadListItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    thread_id: str = Field(..., description="The thread's id.", title="Thread Id")
    label: str = Field(..., description="The source's label.", title="Label")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    source: str = Field(
        ...,
        description="How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.",
        title="Source",
    )
    message_count: int = Field(
        ..., description="How many messages the thread holds.", title="Message Count"
    )
    messages_archived: int = Field(
        ...,
        description="How many messages the last compile read; 0 when never compiled.",
        title="Messages Archived",
    )
    synced: bool = Field(
        ..., description="True when every message has been compiled.", title="Synced"
    )
    synced_at: Optional[AwareDatetime] = Field(
        None,
        description="When this thread was last compiled. Null means never. A message whose `timestamp` is later than this is one the compile has not read.",
        title="Synced At",
    )
    version: Optional[int] = Field(
        1,
        description="The thread's current revision. Changes when the messages change, including a reorder; a label edit does not move it.",
        title="Version",
    )
    synced_version: Optional[int] = Field(
        None,
        description="The revision the compile read. Lower than `version` means the messages have changed since. Null with a non-null `synced_at` means the thread was compiled before this was recorded: unknown, not stale.",
        title="Synced Version",
    )
    token_count: int = Field(
        ...,
        description="How many tokens the messages hold, from both sides.",
        title="Token Count",
    )
    user_token_count: int = Field(
        ...,
        description="How many tokens the person's own messages hold: what a compile counts.",
        title="User Token Count",
    )
    authored_message_count: Optional[int] = Field(
        0,
        description="How many messages a style build would read from this thread: the person's own. Zero means a build over it will fail.",
        title="Authored Message Count",
    )
    tokens_used: int = Field(
        ...,
        description="Source tokens compiled on this account in the plan's current month.",
        title="Tokens Used",
    )
    tokens_limit: int = Field(
        ...,
        description="The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.",
        title="Tokens Limit",
    )
    read_only: Optional[bool] = Field(
        False,
        description="True when the source is locked: edits to it are refused.",
        title="Read Only",
    )
    created_at: AwareDatetime = Field(
        ..., description="When it was created.", title="Created At"
    )
    updated_at: AwareDatetime = Field(
        ..., description="When it was last changed.", title="Updated At"
    )
    stall_reason: Optional[str] = Field(
        None,
        description="Why a compile stopped, when it did; null while it is healthy.",
        title="Stall Reason",
    )
    finishing: Optional[bool] = Field(
        False,
        description="True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.",
        title="Finishing",
    )
    current_counts: Optional[list[int]] = Field(
        None,
        description="How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.",
        title="Current Counts",
    )
    compilable: Optional[bool] = Field(
        True,
        description="Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.",
        title="Compilable",
    )
    compile_blocked_reason: Optional[str] = Field(
        None,
        description="Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.",
        title="Compile Blocked Reason",
    )
    style: Optional[dict[str, Any]] = Field(
        None,
        description="When this source was last read by a style build, and as what: `{captured_at, medium, job_id}`. Null when no build has read it.",
        title="Style",
    )
    corpus_medium: Optional[str] = Field(
        None,
        description="Bulk uploads only: the medium the upload's own messages declared, e.g. `email`. Null for any other thread. `unknown` when nothing declared one: set `medium` instead.",
        title="Corpus Medium",
    )
    medium: Optional[str] = Field(
        None,
        description="The medium you set for the thread, or null for none (then `corpus_medium` applies).",
        title="Medium",
    )
    status: str = Field(
        ...,
        description="One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.\n`transcribing` appears only on an older upload still being prepared.",
        title="Status",
    )
    progress: float = Field(
        ...,
        description="How far the compile has got, from 0 to 1. 1 only when `compiled`.",
        title="Progress",
    )
    starts_at: Optional[str] = Field(
        ...,
        description="The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it\nstarts at once.",
        title="Starts At",
    )
    rush: bool = Field(
        ...,
        description="True when this compile was queued as a rush: it starts as soon as possible, at the\nrush rate only if it starts before its scheduled start would have come.",
        title="Rush",
    )


class CompileThreadMakeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    thread_id: str = Field(..., description="The thread's id.", title="Thread Id")
    status: Optional[str] = Field(
        "queued",
        description="`queued`: the compile is waiting to start.",
        title="Status",
    )
    progress: Optional[float] = Field(
        0.0, description="0: nothing has run yet.", title="Progress"
    )
    starts_at: Optional[str] = Field(
        None,
        description="The compile's scheduled start, ISO 8601 UTC. Null when it starts at once.",
        title="Starts At",
    )
    rush: Optional[bool] = Field(
        False,
        description="True when this compile was queued as a rush: it starts as soon as possible. The rush rate applies only if it starts before the scheduled start it would otherwise have waited for; otherwise it is charged the standard rate.",
        title="Rush",
    )
    queued_reason: Optional[str] = Field(
        None,
        description='Why a compile that would start now is waiting, e.g. "this face already has 3 compiles running": a face runs at most 3 compiles at once, rushed or not, and the rest wait their turn. Null when nothing holds it.',
        title="Queued Reason",
    )


class CompileThreadResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    thread_id: str = Field(..., description="The thread's id.", title="Thread Id")
    label: str = Field(..., description="The thread's label.", title="Label")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    message: CompileMessageObject = Field(
        ..., description="The interviewer's latest message."
    )
    tokens_used: int = Field(
        ...,
        description="Source tokens compiled on this account in the plan's current month.",
        title="Tokens Used",
    )
    tokens_limit: int = Field(
        ...,
        description="The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.",
        title="Tokens Limit",
    )
    tokens_charged: Optional[int] = Field(
        0,
        description="Compile tokens charged for this message.",
        title="Tokens Charged",
    )
    interviewer_billing_source: Optional[str] = Field(
        None,
        description="How the interviewer was paid: `oauth` or `credits`.",
        title="Interviewer Billing Source",
    )
    read_only: Optional[bool] = Field(
        False,
        description="True when the thread is locked: edits to it are refused.",
        title="Read Only",
    )
    compilable: Optional[bool] = Field(
        True,
        description="Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.",
        title="Compilable",
    )
    compile_blocked_reason: Optional[str] = Field(
        None,
        description="Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.",
        title="Compile Blocked Reason",
    )
    status: str = Field(
        ...,
        description="One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.\n`transcribing` appears only on an older upload still being prepared.",
        title="Status",
    )
    progress: float = Field(
        ...,
        description="How far the compile has got, from 0 to 1. 1 only when `compiled`.",
        title="Progress",
    )
    starts_at: Optional[str] = Field(
        ...,
        description="The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it\nstarts at once.",
        title="Starts At",
    )
    rush: bool = Field(
        ...,
        description="True when this compile was queued as a rush: it starts as soon as possible, at the\nrush rate only if it starts before its scheduled start would have come.",
        title="Rush",
    )


class CompileThreadSendRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    message: str = Field(
        ..., description="The person's answer.", max_length=2000000, title="Message"
    )
    interviewer_billing_source: Optional[str] = Field(
        None,
        description="How the interviewer is paid: `oauth` (a linked ChatGPT account), `credits`, or null to choose automatically.",
        title="Interviewer Billing Source",
    )


class CompileThreadStartRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: str = Field(..., description="A label for the thread.", title="Label")
    alias: str = Field(
        ..., description="The face to interview, by alias.", title="Alias"
    )
    interviewer_billing_source: Optional[str] = Field(
        None,
        description="How the interviewer is paid: `oauth` (a linked ChatGPT account), `credits`, or null to choose automatically.",
        title="Interviewer Billing Source",
    )


class ConnectedProvider(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    provider: str = Field(
        ..., description="The provider, e.g. `openai`.", title="Provider"
    )
    scope: Optional[str] = Field(
        ..., description="What the link allows.", title="Scope"
    )
    connected_at: str = Field(
        ..., description="When it was linked.", title="Connected At"
    )
    chatgpt_account_id: Optional[str] = Field(
        None, description="The linked ChatGPT account's id.", title="Chatgpt Account Id"
    )
    chatgpt_plan_type: Optional[str] = Field(
        None,
        description="The linked ChatGPT account's plan.",
        title="Chatgpt Plan Type",
    )
    account_email: Optional[str] = Field(
        None, description="The linked account's email.", title="Account Email"
    )


class Content(RootModel[str]):
    root: str = Field(
        ...,
        description="New text. Makes a new revision.",
        max_length=10000000,
        title="Content",
    )


class ContentItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["input_text", "output_text", "text"] = Field(
        ..., description="The part's type: `input_text`, `output_text` or `text`."
    )
    text: str = Field(..., description="The part's text.")


class Context(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(
        ...,
        description="The id of an item of the log: a message, a tool result, an option, a set of choices or a decision.",
    )
    type: Optional[
        Literal["message", "said", "tool_result", "option", "choices", "decision"]
    ] = Field(
        None,
        description="What it is, as a read returns it; the server fills it in. `said` marks an authority's words, as `said` does.",
    )
    why_id: Optional[str] = Field(None, description="As a read returns it; not needed.")


class Context1(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["note"]
    text: str = Field(..., description="A paraphrase or a remark, as free text.")


class Context2(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(
        ...,
        description="The id of an item of the log: a message, a tool result, an option, a set of choices or a decision.",
    )
    type: Optional[
        Literal["message", "said", "tool_result", "option", "choices", "decision"]
    ] = Field(
        None,
        description="What it is, as a read returns it; the server fills it in. `said` marks an authority's words, as `said` does.",
    )
    why_id: Optional[str] = Field(None, description="As a read returns it; not needed.")


class Context3(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["note"]
    text: str = Field(..., description="A paraphrase or a remark, as free text.")


class Cookbook(RootModel[str]):
    root: str = Field(..., max_length=200)


class CorpusDeleteResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    deleted: bool = Field(
        ..., description="True: the corpus was deleted.", title="Deleted"
    )
    alias: str = Field(..., description="The face, by alias.", title="Alias")
    medium: Optional[str] = Field(
        None,
        description="The medium deleted, or null when every medium was.",
        title="Medium",
    )
    threads_deleted: int = Field(
        ...,
        description="How many corpus threads were deleted.",
        title="Threads Deleted",
    )
    messages_deleted: int = Field(
        ..., description="How many messages they held.", title="Messages Deleted"
    )


class CreateAPIKeyRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[Name] = Field(
        None, description="Label for the key. At most 255 characters.", title="Name"
    )
    expires_in_days: Optional[ExpiresInDays] = Field(
        None,
        description="Days until the key expires. Omit or 0 for a key that never expires.",
        title="Expires In Days",
    )
    budget_usd: Optional[BudgetUsd] = Field(
        None,
        description="Lifetime spend cap in USD. Omit for no cap.",
        title="Budget Usd",
    )
    allowed_face_ids: Optional[list[str]] = Field(
        None,
        description="The faces this key may use, by alias. Omit or null for all of yours.",
        title="Allowed Face Ids",
    )
    allowed_llm_models: Optional[list[str]] = Field(
        None,
        description="The models this key may call, by id. Omit or null for all.",
        title="Allowed Llm Models",
    )


class CreateAPIKeyResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    key: str = Field(
        ...,
        description="The full API key. Shown only in this response: store it now.",
        title="Key",
    )
    id: str = Field(..., description="The key's id.", title="Id")
    name: Optional[str] = Field(
        ..., description="The key's label, or null.", title="Name"
    )
    created_at: AwareDatetime = Field(
        ..., description="When the key was created.", title="Created At"
    )
    expires_at: Optional[AwareDatetime] = Field(
        ...,
        description="When the key expires, or null if it never does.",
        title="Expires At",
    )
    key_prefix: str = Field(
        ..., description="The start of the key, to recognise it by.", title="Key Prefix"
    )
    budget_usd: Optional[float] = Field(
        ...,
        description="The key's lifetime spend cap in USD, or null for none.",
        title="Budget Usd",
    )
    spent_usd: float = Field(
        ..., description="What the key has spent, in USD.", title="Spent Usd"
    )
    allowed_face_ids: Optional[list[str]] = Field(
        ...,
        description="The faces this key may use, by alias; null for all of yours.",
        title="Allowed Face Ids",
    )
    allowed_llm_models: Optional[list[str]] = Field(
        ...,
        description="The models this key may call; null for all.",
        title="Allowed Llm Models",
    )


class CreateFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: str = Field(..., description="The face's display name.", title="Name")
    alias: str = Field(
        ...,
        description="A unique alias among your faces: lowercase letters, numbers and dashes, up to 32 characters.",
        title="Alias",
    )
    specialty: Optional[str] = Field(
        None,
        description="What the face is known for, in a few words (up to 80 characters).",
        title="Specialty",
    )
    description: Optional[str] = Field(
        None,
        description="A plain-text description, up to 1,500 characters.",
        title="Description",
    )
    basic_facts: Optional[dict[str, Any]] = Field(
        {},
        description="Basic facts about the person, by the keys `GET /v1/faces/attributes` lists.",
        title="Basic Facts",
    )
    formula: Optional[str] = Field(
        None,
        description="Makes a composite face: a formula over your other faces, e.g. `a | b` (operators `|` `&` `-` `^`).",
        title="Formula",
    )
    profile_addendum: Optional[str] = Field(
        None,
        description="Text added after the face's profile when it answers, up to 100,000 characters.",
        title="Profile Addendum",
    )


class CreateGroupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: str = Field(..., description="The group's name.", title="Name")
    description: Optional[str] = Field(
        None,
        description="A plain-text description, up to 1,500 characters.",
        title="Description",
    )
    protocol: Optional[str] = Field(
        None,
        description="Free text, often a diagram, for how the group's faces work together; up to 1,000 words.",
        title="Protocol",
    )


class CreateStateRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(
        None,
        description='A name for finding the state again; null or "" is none.',
        max_length=128,
    )
    description: Optional[str] = Field(
        None,
        description='What the state is about, searched with its name; null or "" is none.',
        max_length=1024,
    )


class DecisionItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["decision"] = Field(..., description="Always `decision`.")
    question: str = Field(..., description="What was decided.")
    options: list[str] = Field(
        ..., description="The options it chose among.", max_length=255, min_length=1
    )
    chosen: Optional[str] = Field(
        None, description="The option chosen: one of `options`."
    )
    p: Optional[dict[str, P]] = Field(None, description="Each option's probability.")
    depends_on: Optional[list[str]] = Field(
        None,
        description="What it rests on: premise keys, decision, choices and option ids of this state. When one is invalidated, it is too.",
    )
    why: Optional[str] = Field(None, description="Why, in plain words.")
    model: Optional[str] = Field(
        None,
        description="What decided it, e.g. the model string sent to /v1/decisions.",
    )
    gate: Optional[bool] = Field(
        None,
        description="True for a decision that is the client's own bookkeeping, such as a yes or no check it asks of itself. It stays in the log, and a virtual model that reads the log is never shown it. Left out, the decision is shown.",
    )
    as_: Optional[str] = Field(
        None,
        alias="as",
        description="The writer, which a task names: the older name of `author`.",
    )
    author: Optional[str] = Field(
        None,
        description="Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name.",
    )


class DecisionQuestion(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["noul", "choice", "score"] = Field(
        ...,
        description="`noul` (yes or no), `choice` (one of several options) or `score` (a level on a scale).",
        title="Type",
    )
    instructions: Union[str, dict[str, Any], list[Any]] = Field(
        ...,
        description="The question, as text or structured content.",
        title="Instructions",
    )
    criteria: Optional[
        Union[
            dict[str, Optional[Union[str, dict[str, Any], list[Any]]]],
            list[Union[str, dict[str, Any], list[Any]]],
        ]
    ] = Field(
        None,
        description='By type: for `noul`, optionally `{"true":..., "false":...}`; for `choice`, `{option: description or null}` with 2 to 255 options; for `score`, the level descriptions in order, 2 to 10 levels.',
        title="Criteria",
    )


class DecisionUsage(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    input_tokens: int = Field(
        ..., description="Input tokens counted.", title="Input Tokens"
    )
    output_tokens: int = Field(
        ..., description="Output tokens counted.", title="Output Tokens"
    )
    input_tokens_details: Optional[dict[str, Any]] = Field(
        None,
        description="For decision models that cache prompts: `cached_tokens` and `cache_write_tokens`, both included in `input_tokens`.",
        title="Input Tokens Details",
    )
    output_tokens_details: Optional[dict[str, Any]] = Field(
        None,
        description="A breakdown of the output tokens, where the model reports one.",
        title="Output Tokens Details",
    )
    total_tokens: Optional[int] = Field(
        None,
        description="Input and output tokens together, where reported.",
        title="Total Tokens",
    )


class DecisionsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(
        ...,
        description="`@<owner>~<face>:maestro-1/<decision model>`, a composite of faces in its place, or a decision model alone, which the default face `@seed` steers.",
        min_length=1,
        title="Model",
    )
    state: Union[str, dict[str, Any], list[Any]] = Field(
        ...,
        description="The state the face is deciding in, as text or structured content.",
        title="State",
    )
    questions: Optional[dict[str, DecisionQuestion]] = Field(
        None,
        description="The questions, keyed by an id of your choosing; the answers come back under the same ids.",
        max_length=32,
        title="Questions",
    )
    causal_state: Optional[CausalStateInput] = None


class DetailedError(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    code: str = Field(..., description="A stable code for the error.", title="Code")
    message: str = Field(..., description="What went wrong.", title="Message")
    details: Optional[dict[str, Any]] = Field(
        None, description="More about it, where there is more.", title="Details"
    )


class DeviceCancelRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    device_auth_id: str = Field(
        ..., description="The id from `device/start`.", title="Device Auth Id"
    )


class DevicePollRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    device_auth_id: str = Field(
        ..., description="The id from `device/start`.", title="Device Auth Id"
    )


class DevicePollResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    status: str = Field(
        ..., description="`pending`, `completed` or `expired`.", title="Status"
    )
    retry_after: Optional[int] = Field(
        None,
        description="Present when polling too fast: wait this many seconds before polling again.",
        title="Retry After",
    )
    chatgpt_account_id: Optional[str] = Field(
        None,
        description="When completed: the linked ChatGPT account's id.",
        title="Chatgpt Account Id",
    )
    chatgpt_plan_type: Optional[str] = Field(
        None,
        description="When completed: the linked ChatGPT account's plan.",
        title="Chatgpt Plan Type",
    )
    account_email: Optional[str] = Field(
        None,
        description="When completed: the linked account's email.",
        title="Account Email",
    )


class DeviceStartResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    device_auth_id: str = Field(
        ...,
        description="This sign-in's id: send it to `device/poll` and `device/cancel`.",
        title="Device Auth Id",
    )
    user_code: str = Field(
        ..., description="The code for the user to enter.", title="User Code"
    )
    verification_uri: str = Field(
        ..., description="Where the user enters it.", title="Verification Uri"
    )
    interval: int = Field(
        ..., description="How often to poll, in seconds.", title="Interval"
    )
    expires_at: str = Field(
        ..., description="When the code stops working.", title="Expires At"
    )


class EditItemRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    value: Optional[Any] = Field(
        None,
        description="A new value: any JSON. A goal's new value sets its refinement back to incomplete.",
    )
    to: Optional[str] = Field(
        None, description="A new key: renames it; its edges, tasks and messages follow."
    )
    key: Optional[str] = Field(
        None, description="A new key, as `to` says it: renames it."
    )
    kind: Optional[Literal["goal", "condition", "fact", "test"]] = Field(
        None,
        description="What it is: `goal` (what is wanted), `condition` (the default: what must hold), `fact` (stated by an authority: verified by being written) or `test` (a check whose result settles it).",
    )
    reads: Optional[list[str]] = Field(
        None, description="Replaces the premises a test checks."
    )
    context: Optional[list[Union[Context2, Context3, str]]] = Field(
        None,
        description='What it was written from, by reference, as a read returns it: `{id, type}` for an item of the log (nothing is copied) and `{type: "note", text}` for free text. An id that is not in the log is a 404.',
    )
    complete: Optional[bool] = Field(
        None,
        description="Whether its refinement is complete, as a flag: true, false, or null to clear it.",
    )
    status: Optional[
        Literal[
            "stated",
            "verified",
            "assumed",
            "unresolved",
            "invalidated",
            "chosen",
            "pruned",
            "retracted",
            "refuted",
            "open",
        ]
    ] = Field(
        None,
        description="Its status: `verified`, `refuted` or `open`. On a test it is the result of a run, and needs nothing else. On any other premise it is an authority's verdict, and needs `said`. (The older words still work.)",
    )
    description: Optional[str] = Field(None, description="A new description.")
    await_: Optional[str] = Field(
        None,
        alias="await",
        description="What it waits on: authority (older name: human), environment, a test's key, or none.",
    )
    evidence: Optional[str] = Field(
        None, description="A test's run: what it showed, a message linked to the test."
    )
    tested: Optional[str] = Field(
        None, description="With a test's status: the candidate it ran on."
    )
    on: Optional[list[Union[str, On]]] = Field(None, description="Replaces its inputs.")
    needs: Optional[Union[dict[str, Any], str]] = Field(
        None,
        description="Replaces what it needs: the whole expression. Every child placed under it must be named.",
    )
    refinement: Optional[Literal["complete", "incomplete"]] = Field(
        None,
        description="Whether its children are enough, as you judge it: a stored flag that never changes a status.",
    )
    refined_by: Optional[Literal["choices"]] = Field(
        None,
        description='Which path set the refinement: choices, when it wrote an OR\'s candidates. Left out, you set it. "refine" is refused: refine was removed.',
    )
    said: Optional[str] = Field(
        None,
        description="An authority's words, stored once as a message and linked, or the id (`msg_...`) of a message of theirs already in the log, which is referenced and not stored again. An id that is not in the log is a 404.",
    )
    as_: Optional[str] = Field(
        None,
        alias="as",
        description="The writer, which a task names: the older name of `author`.",
    )
    op: Optional[Literal["and", "or"]] = Field(
        None,
        description="Switches every child of this premise to that operator at once, and clears its `needs`.",
    )
    and_: Optional[str] = Field(
        None,
        alias="and",
        description="A parent's key: moves this premise there, off the parent it had, as a sub-goal.",
    )
    or_: Optional[str] = Field(
        None,
        alias="or",
        description="A parent's key: moves this premise there, off the parent it had, as a candidate.",
    )
    p: Optional[float] = Field(
        None,
        description="A new weight for the edge from its parent (the one `and` / `or` names, or the one it has).",
        ge=0.0,
        le=1.0,
    )
    decision: Optional[str] = Field(
        None, description="The id of the decision item that set `p`."
    )
    why: Optional[str] = Field(None, description="Why the edge holds.")
    role: Optional[Literal["goal", "test"]] = Field(
        None, description="goal or test; null makes it a fact."
    )
    origin: Optional[Literal["human", "agent", "tool", "web", "authority"]] = Field(
        None,
        description="Who set it: authority (older name: human), agent, tool or web; null clears it.",
    )
    note: Optional[str] = Field(
        None,
        description='Free text it was written from (a paraphrase or a remark), kept in its `context` as `{"type": "note", "text"}`. Ids go in `context`.',
    )
    author: Optional[str] = Field(
        None,
        description="Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name.",
    )
    touches: Optional[list[str]] = Field(
        None,
        description="The resources working on it touches (a repo, a file): two that share one are not worked in parallel. null clears it.",
    )
    refs: Optional[list[Ref]] = Field(
        None,
        description="The sources it was read from, each a URI and the version last seen, one per URI. When a version report (`POST /v1/sources/report`) names one of these URIs at another version, the premise is open again. Replaces the list; null clears it.",
        max_length=50,
    )
    ttl_seconds: Optional[int] = Field(
        None,
        description="How long a verification of it holds, in seconds (1 to 366 days); null clears it (never expires).",
        ge=1,
        le=31622400,
    )


class ExpiresInDays(RootModel[int]):
    root: int = Field(
        ...,
        description="Days until the key expires. Omit or 0 for a key that never expires.",
        ge=0,
        le=36500,
        title="Expires In Days",
    )


class FaceAvatarListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., description="The face, by alias.", title="Alias")
    owned_by: Optional[str] = Field(
        None, description="The face's owner.", title="Owned By"
    )
    current_version: Optional[int] = Field(
        None,
        description="The current version's number, or null when there is none.",
        title="Current Version",
    )
    versions: list[FaceAvatarVersion] = Field(
        ..., description="The versions, newest first.", title="Versions"
    )


class FaceAvatarSaveResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    version: int = Field(..., description="The version's number.", title="Version")
    stale: Optional[bool] = Field(
        False,
        description="True when the face has changed since this version was drawn.",
        title="Stale",
    )
    etag: str = Field(
        ..., description="The picture's ETag, for `If-None-Match`.", title="Etag"
    )
    rows: int = Field(..., description="The dot grid's rows.", title="Rows")
    cols: int = Field(..., description="The dot grid's columns.", title="Cols")
    bytes: int = Field(..., description="The stored size, in bytes.", title="Bytes")
    seed: Optional[int] = Field(
        None,
        description="The seed it was drawn with: pass it again to redraw the same picture.",
        title="Seed",
    )
    created_at: Optional[str] = Field(
        None, description="When it was drawn.", title="Created At"
    )
    alias: str = Field(..., description="The face, by alias.", title="Alias")
    url: str = Field(
        ...,
        description="This version's address. It never changes, so it can be cached forever.",
        title="Url",
    )
    current_url: str = Field(
        ...,
        description="The address of the face's current avatar, whichever that becomes.",
        title="Current Url",
    )
    amount_charged_usd: float = Field(
        ..., description="What drawing it cost, in USD.", title="Amount Charged Usd"
    )


class FaceAvatarUploadResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., description="The face, by alias.", title="Alias")
    source: Optional[str] = Field(
        "uploaded", description="Always `uploaded`.", title="Source"
    )
    cols: int = Field(..., description="The dot grid's columns.", title="Cols")
    rows: int = Field(..., description="The dot grid's rows.", title="Rows")
    source_width: Optional[int] = Field(
        None,
        description="The width of the picture sent, before cropping.",
        title="Source Width",
    )
    source_height: Optional[int] = Field(
        None,
        description="The height of the picture sent, before cropping.",
        title="Source Height",
    )
    replaced: bool = Field(
        ...,
        description="Whether it replaced a picture uploaded before.",
        title="Replaced",
    )
    url: str = Field(
        ...,
        description="Where to fetch it: the avatar with `prefer=uploaded`.",
        title="Url",
    )


class FaceAvatarVersion(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    version: int = Field(..., description="The version's number.", title="Version")
    stale: Optional[bool] = Field(
        False,
        description="True when the face has changed since this version was drawn.",
        title="Stale",
    )
    etag: str = Field(
        ..., description="The picture's ETag, for `If-None-Match`.", title="Etag"
    )
    rows: int = Field(..., description="The dot grid's rows.", title="Rows")
    cols: int = Field(..., description="The dot grid's columns.", title="Cols")
    bytes: int = Field(..., description="The stored size, in bytes.", title="Bytes")
    seed: Optional[int] = Field(
        None,
        description="The seed it was drawn with: pass it again to redraw the same picture.",
        title="Seed",
    )
    created_at: Optional[str] = Field(
        None, description="When it was drawn.", title="Created At"
    )


class FaceGroupItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., description="The group's id.", title="Id")
    name: str = Field(..., description="The group's name.", title="Name")


class FaceGroupsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    groups: list[FaceGroupItem] = Field(
        ..., description="The groups the face now belongs to.", title="Groups"
    )


class FaceListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", description="Always `list`.", title="Object")
    data: list[FaceObject] = Field(
        ..., description="The faces on this page.", title="Data"
    )
    next_cursor: Optional[str] = Field(
        None,
        description="Pass as `cursor` for the next page; absent on the last one.",
        title="Next Cursor",
    )
    has_more: Optional[bool] = Field(
        False, description="Whether there is another page.", title="Has More"
    )


class FaceObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(
        ...,
        description="The face's alias: unique among its owner's faces.",
        title="Alias",
    )
    uid: Optional[str] = Field(None, description="The face's id.", title="Uid")
    object: Optional[str] = Field("face", description="Always `face`.", title="Object")
    created: int = Field(
        ..., description="When the face was created, in Unix seconds.", title="Created"
    )
    owned_by: str = Field(
        ...,
        description="The owner's username. Another account's face is addressed as `<owned_by>:<alias>`.",
        title="Owned By",
    )
    name: Optional[str] = Field(
        None, description="The face's display name.", title="Name"
    )
    specialty: Optional[str] = Field(
        None,
        description="What the face is known for, in a few words.",
        title="Specialty",
    )
    description: Optional[str] = Field(
        None,
        description="A plain-text description of the face, up to 1,500 characters.",
        title="Description",
    )
    fit: Optional[float] = Field(
        None,
        description="With `for` on `GET /v1/faces`: how well the face fits the task, 0 to 1, best highest. Comparable only within one response.",
        title="Fit",
    )
    basic_facts: Optional[dict[str, Any]] = Field(
        None,
        description="Basic facts about the person: the keys `GET /v1/faces/attributes` lists.",
        title="Basic Facts",
    )
    formula: Optional[str] = Field(
        None,
        description="For a composite face: the formula over other faces it is made of, e.g. `a | b`. Null for a face compiled from its own sources.",
        title="Formula",
    )
    profile_addendum: Optional[str] = Field(
        None,
        description="Text added after the face's profile when it answers. Shown to the owner only.",
        title="Profile Addendum",
    )
    published: Optional[bool] = Field(
        None,
        description="True when the face is published: every account can read it and chat with it as `<owned_by>:<alias>`.",
        title="Published",
    )
    via: Optional[list[str]] = Field(
        None,
        description="With `include_shared`, on another account's face: how you reach it, `shared`, `workspace` or both. Null for your own and for published faces.",
        title="Via",
    )
    shared_with: Optional[list[str]] = Field(
        None,
        description="The accounts the face is shared with, by username. Owner only; null when not requested, `[]` when shared with nobody.",
        title="Shared With",
    )
    state: Optional[dict[str, Any]] = Field(
        None,
        description="The face's state, as `{id, name}`: null when it has none, or when you cannot read it. Its owner sets it with `state` on PATCH /v1/faces/{face}.",
        title="State",
    )
    read_only: Optional[bool] = Field(
        None,
        description="True when the face is locked: every change to it or its sources is refused (409); reading and chat still work.",
        title="Read Only",
    )
    warnings: Optional[list[str]] = Field(
        None,
        description="Notes about the request, such as attributes that were dropped.",
        title="Warnings",
    )
    fidelity: Optional[float] = Field(
        None,
        description="The owner's latest fidelity score for the face, out of 10. Owner only; null when never run.",
        title="Fidelity",
    )
    fidelity_at: Optional[str] = Field(
        None, description="When that fidelity run finished.", title="Fidelity At"
    )
    fidelity_competitor: Optional[str] = Field(
        None,
        description="The model the face was compared with in that run.",
        title="Fidelity Competitor",
    )
    tags: Optional[list[str]] = Field(
        None, description="The face's tags.", title="Tags"
    )
    groups: Optional[list[FaceGroupItem]] = Field(
        None,
        description="With `include=groups`: the groups the face belongs to.",
        title="Groups",
    )
    component_counts: Optional[list[int]] = Field(
        None,
        description="With `include=profile`: how much the face holds, one count per kind of knowledge, in a fixed order. New kinds are added at the end.",
        title="Component Counts",
    )
    compiled: Optional[bool] = Field(
        None,
        description="With `include=profile`: true once a compile has added knowledge to the face.",
        title="Compiled",
    )
    avatar_status: Optional[str] = Field(
        None,
        description="With `include=avatar`: `none`, `current`, or `stale` when the face has changed since its avatar was drawn.",
        title="Avatar Status",
    )
    avatar_version: Optional[int] = Field(
        None,
        description="With `include=avatar`: the current avatar's version, for a URL that never changes (`.../avatar?v=<version>`).",
        title="Avatar Version",
    )
    avatar_uploaded: Optional[bool] = Field(
        None,
        description="With `include=avatar`: whether the owner uploaded a picture for the face.",
        title="Avatar Uploaded",
    )
    owner_followed: Optional[bool] = Field(
        None,
        description="With `include=owner_follow`: whether you follow the face's owner. Null on your own faces.",
        title="Owner Followed",
    )
    owner_avatar: Optional[bool] = Field(
        None,
        description="With `include=owner_avatar`: whether the owner's own `me` face has a picture.",
        title="Owner Avatar",
    )
    usage: Optional[dict[str, int]] = Field(
        None,
        description="With `include=usage`: `{users_30d, tokens_30d}`, other accounts' use of the face over 30 days.",
        title="Usage",
    )
    updated_at: Optional[str] = Field(
        None,
        description="When the face last changed in any way a card shows: renamed, published, locked, compiled, or given a new avatar. Pass it as `since` to fetch only what changed.",
        title="Updated At",
    )
    compile_tokens_synced: Optional[int] = Field(
        None,
        description="With `include=profile`: source tokens compiled into the face.",
        title="Compile Tokens Synced",
    )
    last_synced_at: Optional[str] = Field(
        None,
        description="With `include=profile`: when the face last finished a compile.",
        title="Last Synced At",
    )
    styles: list[str] = Field(
        ...,
        description='The media this face has a built style in, for `"style": "<medium>"` on chat. An empty list when it has none.',
        title="Styles",
    )


class FidelityChoiceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    pick: Literal["a", "b"] = Field(
        ...,
        description="The answer that sounds more like the person: `a` or `b`.",
        title="Pick",
    )
    correction: Optional[str] = Field(
        None,
        description="What the person would actually have said, if the answer you picked is not quite right. Leave it out to accept the answer.",
        title="Correction",
    )


class FidelityStartRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    competitor: Optional[str] = Field(
        None,
        description="The chat model the face is compared with. Defaults to the cheapest chat model a ChatGPT plan can run.",
        title="Competitor",
    )
    model: Optional[str] = Field(
        None,
        description="The model the face answers on. Defaults to the competitor's model, so both sides answer on the same one.",
        title="Model",
    )


class FidelityTurnRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    message: str = Field(
        ..., description="Your message for this turn.", min_length=1, title="Message"
    )


class FollowCounts(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    following: Optional[int] = Field(
        0, description="How many accounts it follows.", title="Following"
    )
    followers: Optional[int] = Field(
        None,
        description="How many accounts follow it. Null when it could not be counted, which is not zero.",
        title="Followers",
    )


class FollowResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field(
        "follow", description="Always `follow`.", title="Object"
    )
    username: str = Field(..., description="The account acted on.", title="Username")
    is_following: bool = Field(
        ..., description="Whether you follow it now.", title="Is Following"
    )
    counts: Optional[FollowCounts] = Field(
        {"following": 0}, description="Its follow counts now.", validate_default=True
    )


class ForgotPasswordRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    email: str = Field(..., description="The account's email.", title="Email")


class ForkStateRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    at: Optional[str] = Field(
        None,
        description="The log item to copy up to and including (an id from GET /v1/states/{state_id}/history); without it, everything. It must be the last item of the write it belongs to: a 422 names that item otherwise.",
    )
    name: Optional[str] = Field(
        None, description="The copy's name; defaults to the original's.", max_length=128
    )
    description: Optional[str] = Field(
        None,
        description="The copy's description; defaults to the original's.",
        max_length=1024,
    )


class ForkedFrom(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: Optional[str] = Field(None, description="The original state's id.")
    at: Optional[str] = Field(
        None, description="The log item copied up to, or null for everything."
    )


class GrantRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    uri_prefix: str = Field(
        ...,
        description="The sources it covers: every URI that starts with this. A folder's ends in `/` (`file://ada-mbp/Users/ada/deck/`); the longest matching prefix decides a URI's access.",
        title="Uri Prefix",
    )
    access: str = Field(..., description="`read` or `read_write`.", title="Access")
    credential_ref: Optional[str] = Field(
        None,
        description="A name for a sign-in kept on the server, or null. Never the token itself.",
        title="Credential Ref",
    )


class Group(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., description="The group's id.", title="Id")
    name: str = Field(..., description="The group's name.", title="Name")
    tags: Optional[list[str]] = Field(
        None, description="The group's tags, lowercase.", title="Tags"
    )
    description: Optional[str] = Field(
        None,
        description="A plain-text description, up to 1,500 characters.",
        title="Description",
    )
    protocol: Optional[str] = Field(
        None,
        description="Free text, often a diagram, for how the group's faces work together; up to 1,000 words.",
        title="Protocol",
    )
    member_count: Optional[int] = Field(
        None, description="How many faces are in the group.", title="Member Count"
    )
    kind: Optional[str] = Field(
        None,
        description="`personal` for your own group, made with your account, or `group` for one you created.",
        title="Kind",
    )
    created_at: Optional[str] = Field(
        None, description="When the group was created.", title="Created At"
    )
    updated_at: Optional[str] = Field(
        None, description="When the group was last changed.", title="Updated At"
    )


class GroupListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", description="Always `list`.", title="Object")
    data: list[Group] = Field(..., description="The groups.", title="Data")


class GroupMember(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    face_id: str = Field(..., description="The face's id.", title="Face Id")
    alias: Optional[str] = Field(
        None,
        description="The face's alias, or null when it has been deleted.",
        title="Alias",
    )
    reachable: Optional[bool] = Field(
        True,
        description="Whether you can still read this face. A face that was deleted, unpublished or unshared stays in the group, marked false.",
        title="Reachable",
    )
    unreachable_reason: Optional[str] = Field(
        None,
        description="Why not, when `reachable` is false: `deleted` or `unpublished_or_unshared`.",
        title="Unreachable Reason",
    )


class GroupMembersResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", description="Always `list`.", title="Object")
    data: list[GroupMember] = Field(..., description="The group's faces.", title="Data")


class HTTPValidationError(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    detail: Optional[str] = Field(
        None,
        description="What was wrong: each problem as `<where>: <what>`, joined by `; `.",
    )


class InvoiceItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., description="The invoice's id.", title="Id")
    date: str = Field(..., description="The date, in UTC.", title="Date")
    amount_usd: float = Field(
        ..., description="The amount, in USD.", title="Amount Usd"
    )
    status: str = Field(
        ...,
        description="`paid`, `open`, `void`, `uncollectible` or `draft`.",
        title="Status",
    )
    type: str = Field(..., description="`topup` or `subscription`.", title="Type")
    receipt_url: Optional[str] = Field(
        ...,
        description="A link to the receipt or the invoice's PDF.",
        title="Receipt Url",
    )
    description: Optional[str] = Field(
        ..., description="What it was for.", title="Description"
    )


class ItemBatch(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    items: list[Union[PremiseItem, MessageItem, DecisionItem, ChoicesItem]] = Field(
        ..., description="The items, 1 to 20.", max_length=20, min_length=1
    )


class LLMCostRow(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    llm_model: str = Field(..., description="The model's id.", title="Llm Model")
    lab: Optional[str] = Field(
        None, description="The lab that made the model.", title="Lab"
    )
    input_cost_per_million: float = Field(
        ...,
        description="The price per million input tokens, in USD, as charged.",
        title="Input Cost Per Million",
    )
    output_cost_per_million: float = Field(
        ...,
        description="The price per million output tokens, in USD, as charged.",
        title="Output Cost Per Million",
    )
    billing_unit: Optional[str] = Field(
        None,
        description="Null for a model priced per token; `per_hour` for one priced by time.",
        title="Billing Unit",
    )
    unit_cost_usd: Optional[float] = Field(
        None,
        description="For a model not priced per token: its price per unit, as charged.",
        title="Unit Cost Usd",
    )
    billing_applies_to: Optional[str] = Field(
        None,
        description="Which tokens the price applies to: `input`, `output` or `both`; null for both.",
        title="Billing Applies To",
    )
    user_input_tokens: int = Field(
        ...,
        description="Your input tokens on this model, all time.",
        title="User Input Tokens",
    )
    user_output_tokens: int = Field(
        ...,
        description="Your output tokens on this model, all time.",
        title="User Output Tokens",
    )
    user_total_cost_usd: float = Field(
        ...,
        description="What you have spent on this model, in USD, all time.",
        title="User Total Cost Usd",
    )
    user_request_count: int = Field(
        ...,
        description="How many requests you have made to this model, all time.",
        title="User Request Count",
    )


class LockFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    read_only: bool = Field(
        ..., description="True to lock the face, false to unlock it.", title="Read Only"
    )


class LockFaceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., description="The face, by alias.", title="Alias")
    read_only: bool = Field(
        ..., description="Whether it is locked now.", title="Read Only"
    )
    affected: Optional[list[str]] = Field(
        [], description="Every face whose lock was set by this call.", title="Affected"
    )


class LoginRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    login: Optional[str] = Field(
        None, description="The account's email or username.", title="Login"
    )
    email: Optional[str] = Field(
        None,
        deprecated=True,
        description="Deprecated alias of `login` (an email or a username). Send `login`.",
        title="Email",
    )
    password: str = Field(..., description="The account's password.", title="Password")


class LoginResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    token: str = Field(
        ...,
        description="The session token: send it as `Authorization: Bearer <token>`.",
        title="Token",
    )
    user_id: str = Field(..., description="The account's id.", title="User Id")


class MaxSpendUsd(RootModel[float]):
    root: float = Field(
        ...,
        description="A hard ceiling on what the run may spend. When it is reached the run stops and reports what it scored.",
        gt=0.0,
        title="Max Spend Usd",
    )


class MeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    user_id: str = Field(..., description="The account's id.", title="User Id")
    username: str = Field(..., description="The account's username.", title="Username")
    email: Optional[str] = Field(..., description="The account's email.", title="Email")
    name: Optional[str] = Field(
        ..., description="The account's display name.", title="Name"
    )


class MediumListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", description="Always `list`.", title="Object")
    data: list[MediumObject] = Field(..., description="The media.", title="Data")


class MediumObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field(
        "medium", description="Always `medium`.", title="Object"
    )
    name: str = Field(
        ..., description="The medium's name, as you send it in `medium`.", title="Name"
    )
    description: str = Field(..., description="What it covers.", title="Description")
    subcategories: list[str] = Field(
        ..., description="Kinds of writing it includes.", title="Subcategories"
    )


class MessageItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["message"] = Field(..., description="Always `message`.")
    role: Optional[Literal["user", "assistant"]] = Field(
        "user", description="user: a user's words; assistant: an agent's note."
    )
    content: Union[str, list[ContentItem]] = Field(
        ..., description="The message: text, or a list of text parts."
    )
    about: Optional[Union[str, list[str]]] = Field(
        None, description="The premise keys it is about; it is shown with them."
    )
    as_: Optional[str] = Field(
        None,
        alias="as",
        description="The writer, which a task names: the older name of `author`.",
    )
    author: Optional[str] = Field(
        None,
        description="Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name.",
    )


class Model(RootModel[str]):
    root: str = Field(..., max_length=200)


class ModelStatsEntry(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    compile_tokens_used: int = Field(
        ...,
        description="Source tokens compiled into this face in the current month.",
        title="Compile Tokens Used",
    )
    compile_tokens_synced: int = Field(
        ...,
        description="Source tokens compiled into this face in all.",
        title="Compile Tokens Synced",
    )
    compile_quota_reset_at: Optional[str] = Field(
        ...,
        description="When the monthly compile allowance resets, or null.",
        title="Compile Quota Reset At",
    )
    last_synced_at: Optional[str] = Field(
        ...,
        description="When this face last finished a compile, or null if never.",
        title="Last Synced At",
    )
    chat_input_tokens: int = Field(
        ...,
        description="Input tokens of chat with this face, all time.",
        title="Chat Input Tokens",
    )
    chat_output_tokens: int = Field(
        ...,
        description="Output tokens of chat with this face, all time.",
        title="Chat Output Tokens",
    )
    chat_total_cost_usd: float = Field(
        ...,
        description="What chat with this face has cost, in USD, all time.",
        title="Chat Total Cost Usd",
    )
    component_counts: Optional[list[int]] = Field(
        None,
        description="How much the face holds: one count per kind of knowledge, in a fixed order. New kinds are added at the end.",
        title="Component Counts",
    )
    compiled: Optional[bool] = Field(
        None,
        description="True once a compile has added knowledge to the face. The field to read for whether a face has compiled anything.",
        title="Compiled",
    )
    avatar_status: Optional[str] = Field(
        None,
        description="With `include=avatar`: `none`, `current`, or `stale` when the face has changed since its avatar was drawn.",
        title="Avatar Status",
    )
    avatar_version: Optional[int] = Field(
        None,
        description="With `include=avatar`: the current avatar's version, for a URL that never changes (`.../avatar?v=<version>`).",
        title="Avatar Version",
    )
    avatar_uploaded: Optional[bool] = Field(
        None,
        description="With `include=avatar`: whether the owner uploaded a picture for the face.",
        title="Avatar Uploaded",
    )
    usage: Optional[dict[str, int]] = Field(
        None,
        description="With `include=usage`: `{users_30d, tokens_30d}`, other accounts' use of the face over 30 days.",
        title="Usage",
    )
    updated_at: Optional[str] = Field(
        None,
        description="When the face last changed in any way a card shows: renamed, published, locked, compiled, or given a new avatar. Pass it as `since` to fetch only what changed.",
        title="Updated At",
    )
    styles: list[str] = Field(
        ...,
        description='The media this face has a built style in, for `"style": "<medium>"` on chat. An empty list when it has none.',
        title="Styles",
    )


class Name(RootModel[str]):
    root: str = Field(
        ...,
        description="Label for the key. At most 255 characters.",
        max_length=255,
        title="Name",
    )


class On(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    key: str = Field(
        ...,
        description="An input: a premise key, or a decision, choices or option id of this state.",
    )
    p: Optional[float] = Field(
        None, description="The input's weight, 0 to 1.", ge=0.0, le=1.0
    )
    decision: Optional[str] = Field(
        None, description="The id of the decision item that set `p`."
    )
    why: Optional[str] = Field(None, description="Why the edge holds.")


class OpenAIChoiceOption(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    value: str = Field(..., description="The option.", title="Value")
    description: Optional[str] = Field(
        None, description="What choosing it means.", title="Description"
    )


class OpenAIDecisionAnswer(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["predicate", "choice", "score", "refusal"] = Field(
        ...,
        description="The question's type, or `refusal` when it has no usable answer.",
        title="Type",
    )
    name: str = Field(..., description="The question's name.", title="Name")
    probability: Optional[float] = Field(
        None,
        description="For a yes-or-no question: the probability of yes, 0 to 1.",
        title="Probability",
    )
    choice: Optional[str] = Field(
        None, description="For `choice`: the option picked.", title="Choice"
    )
    score: Optional[float] = Field(
        None, description="For `score`: the level picked.", title="Score"
    )
    confidence: Optional[float] = Field(
        None,
        description="For `choice` and `score`: the probability of the pick, 0 to 1.",
        title="Confidence",
    )
    probabilities: Optional[list[OpenAIDecisionProbability]] = Field(
        None,
        description="For `choice` and `score`: each option's or level's probability.",
        title="Probabilities",
    )
    refusal: Optional[str] = Field(
        None, description="For `refusal`: why there is no answer.", title="Refusal"
    )


class OpenAIDecisionProbability(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    value: Union[str, int] = Field(
        ..., description="The option's value, or the level's index.", title="Value"
    )
    label: Optional[str] = Field(
        None, description="The level's label, for a score.", title="Label"
    )
    probability: float = Field(
        ..., description="Its probability, 0 to 1.", title="Probability"
    )


class OpenAIDecisionQuestion(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["predicate", "choice", "score"] = Field(
        ...,
        description="The kind of question: yes or no, `choice` or `score`.",
        title="Type",
    )
    name: str = Field(
        ...,
        description="The question's name; its answer carries the same name.",
        title="Name",
    )
    instructions: Union[str, list[OpenAIInputText]] = Field(
        ...,
        description="The question: text, or a list of `input_text` parts read in order.",
        title="Instructions",
    )
    choices: Optional[list[OpenAIChoiceOption]] = Field(
        None, description="For a `choice` question: the options.", title="Choices"
    )
    levels: Optional[list[OpenAIScoreLevel]] = Field(
        None,
        description="For a `score` question: the levels, lowest first.",
        title="Levels",
    )


class OpenAIDecisionsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(
        ...,
        description="`@<owner>~<face>:maestro-1/<decision model>`, a composite of faces in its place, or a decision model alone, which the default face `@seed` steers.",
        title="Model",
    )
    input: Union[str, list[Union[OpenAIInputMessage, dict[str, Any]]]] = Field(
        ...,
        description="The state, under the name OpenAI's Decisions format uses: text, or an array of messages.",
        title="Input",
    )
    questions: Optional[list[Union[OpenAIDecisionQuestion, dict[str, Any]]]] = Field(
        None, description="The questions, answered in order.", title="Questions"
    )
    prompt_cache_key: Optional[str] = Field(
        None,
        description="Only with a decision model that caches prompts (one with a cached input price in `GET /v1/models?kind=decision`): a key for requests that share a prompt, as in OpenAI's Decisions format. Refused with any other model.",
        title="Prompt Cache Key",
    )
    prompt_cache_options: Optional[dict[str, Any]] = Field(
        None,
        description="Only with a decision model that caches prompts: cache options, as in OpenAI's Decisions format. Refused with any other model.",
        title="Prompt Cache Options",
    )
    safety_identifier: Optional[str] = Field(
        None,
        description="Only with a decision model that caches prompts: an identifier for your end user, as in OpenAI's Decisions format. Refused with any other model.",
        title="Safety Identifier",
    )
    causal_state: Optional[CausalStateInput] = None


class OpenAIDecisionsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: Optional[str] = Field(
        None,
        description="The response's id, where the decision model gives one.",
        title="Id",
    )
    object: Literal["decision"] = Field(
        "decision", description="Always `decision`.", title="Object"
    )
    model: str = Field(..., description="The model, as sent.", title="Model")
    answers: Optional[list[OpenAIDecisionAnswer]] = Field(
        None,
        description="The answers, in the order the questions were asked.",
        title="Answers",
    )
    usage: DecisionUsage = Field(..., description="The tokens counted.")
    answered_by: Optional[str] = Field(
        None, description="The decision model that answered.", title="Answered By"
    )
    fallback: Optional[dict[str, str]] = Field(
        None,
        description="Present when the decision model that answered is not the one asked for: `{requested, answered_by}`.",
        title="Fallback",
    )


class OpenAIInputMessage(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    role: Literal["user"] = Field("user", description="Always `user`.", title="Role")
    content: Union[str, list[OpenAIInputText]] = Field(
        ...,
        description="The message: text, or a list of `input_text` parts.",
        title="Content",
    )


class OpenAIInputText(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["input_text"] = Field(
        ..., description="Always `input_text`.", title="Type"
    )
    text: str = Field(..., description="The text.", title="Text")


class OpenAIScoreLevel(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: str = Field(..., description="The level's label.", title="Label")
    description: Optional[str] = Field(
        None, description="What the level means.", title="Description"
    )


class Options(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: str = Field(..., description="The option itself.")
    description: Optional[str] = Field(None, description="What choosing it means.")


class P(RootModel[float]):
    root: float = Field(..., ge=0.0, le=1.0)


class PaymentMethodItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., description="The card's id.", title="Id")
    brand: Optional[str] = Field(
        ..., description="The card's brand, e.g. `visa`.", title="Brand"
    )
    last4: Optional[str] = Field(
        ..., description="The card number's last 4 digits.", title="Last4"
    )
    exp_month: Optional[int] = Field(
        ..., description="The expiry month.", title="Exp Month"
    )
    exp_year: Optional[int] = Field(
        ..., description="The expiry year.", title="Exp Year"
    )
    is_default: bool = Field(
        ..., description="Whether this is the default card.", title="Is Default"
    )


class PaymentMethodsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    default_payment_method: Optional[str] = Field(
        ...,
        description="The default card's id, or null when no card is saved.",
        title="Default Payment Method",
    )
    payment_methods: list[PaymentMethodItem] = Field(
        ..., description="The saved cards.", title="Payment Methods"
    )


class PlanChangeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    plan: str = Field(..., description="The plan now.", title="Plan")
    previous_plan: str = Field(
        ..., description="The plan before.", title="Previous Plan"
    )
    status: str = Field(..., description="The subscription's status.", title="Status")


class PremiseItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Optional[Literal["premise"]] = Field(
        None,
        description="Left out: a premise, unless the item has `content` and no `key` (a message).",
    )
    key: str = Field(
        ...,
        description="The premise key: plain text, 1 to 120 characters, unique in the state.",
    )
    value: Any = Field(..., description="Its value: any JSON.")
    description: Optional[str] = Field(
        None, description="What it means, in plain words."
    )
    kind: Optional[Literal["goal", "condition", "fact", "test"]] = Field(
        None,
        description="What it is: `goal` (what is wanted), `condition` (the default: what must hold), `fact` (stated by an authority: verified by being written) or `test` (a check whose result settles it).",
    )
    reads: Optional[list[str]] = Field(
        None,
        description="A test only: the keys of the premises it checks. They never count for its truth; a change to one of them reopens the test until it is run again.",
    )
    context: Optional[list[Union[Context, Context1, str]]] = Field(
        None,
        description='What it was written from, by reference, as a read returns it: `{id, type}` for an item of the log (nothing is copied) and `{type: "note", text}` for free text. An id that is not in the log is a 404.',
    )
    role: Optional[Literal["goal", "test"]] = Field(
        None, description="goal or test; left out, a fact. The older name of `kind`."
    )
    origin: Optional[Literal["human", "agent", "tool", "web", "authority"]] = Field(
        None,
        description="Who set it: authority (older name: human), agent, tool or web. The older name of `kind` with `role`.",
    )
    note: Optional[str] = Field(
        None,
        description='Free text it was written from (a paraphrase or a remark), kept in its `context` as `{"type": "note", "text"}`. Ids go in `context`.',
    )
    author: Optional[str] = Field(
        None,
        description="Who writes it, as a read's `author` names it (and a task): 1 to 100 characters. `as` is its older name.",
    )
    status: Optional[
        Literal[
            "stated",
            "verified",
            "assumed",
            "unresolved",
            "invalidated",
            "chosen",
            "pruned",
            "retracted",
            "refuted",
            "open",
        ]
    ] = Field(
        None,
        description="Its status: `verified`, `refuted` or `open`. On a test it is the result of a run, and needs nothing else. On any other premise it is an authority's verdict, and needs `said`. (The older words still work.)",
    )
    and_: Optional[str] = Field(
        None,
        alias="and",
        description="Its parent's key: this premise is a sub-goal of it (the parent needs all its AND children). A premise has one parent.",
    )
    or_: Optional[str] = Field(
        None,
        alias="or",
        description="Its parent's key: this premise is a candidate for it (one proved candidate settles it). A premise has one parent.",
    )
    on: Optional[list[Union[str, On]]] = Field(
        None,
        description="The inputs it reads: keys, each plain or weighted. A test reads them to check them, whatever they are. For any other premise a premise named here is needed too, as one more AND operand of what it needs (see `needs`); decisions and choices are only read.",
    )
    needs: Optional[Union[dict[str, Any], str]] = Field(
        None,
        description="What it needs: one AND/OR expression over premises of this state, its children or any other (a shared fact). It is proved when the expression is, refuted when it is, whether or not its refinement is marked complete. A fact (stated by an authority) takes none. Every child placed under it must be named.",
    )
    await_: Optional[str] = Field(
        None,
        alias="await",
        description="What it waits on: authority (older name: human), environment, a test's key, or none.",
    )
    said: Optional[str] = Field(
        None,
        description="An authority's words, stored once as a message and linked, or the id (`msg_...`) of a message of theirs already in the log, which is referenced and not stored again. An id that is not in the log is a 404.",
    )
    as_: Optional[str] = Field(
        None,
        alias="as",
        description="The writer, which a task names: the older name of `author`.",
    )
    p: Optional[float] = Field(
        None,
        description="The weight of the edge from its parent: under an `and` parent its importance, under an `or` parent its probability (an or parent's children's `p` sum to 1; the reply's `warnings` says when they do not).",
        ge=0.0,
        le=1.0,
    )
    decision: Optional[str] = Field(
        None, description="The id of the decision item that set `p`."
    )
    why: Optional[str] = Field(None, description="Why the edge holds.")
    touches: Optional[list[str]] = Field(
        None,
        description="The resources working on it touches (a repo, a file): two that share one are not worked in parallel. null clears it.",
    )
    refs: Optional[list[Ref]] = Field(
        None,
        description="The sources it was read from, each a URI and the version last seen, one per URI. When a version report (`POST /v1/sources/report`) names one of these URIs at another version, the premise is open again. Replaces the list; null clears it.",
        max_length=50,
    )
    ttl_seconds: Optional[int] = Field(
        None,
        description="How long a verification of it holds, in seconds (1 to 366 days). Once that long has passed since it was last verified, it reads as `expired` and counts as not verified until it is verified again; each verification restarts the clock. A read shows `verified_at` and `verified_until`. null: never expires (the default).",
        ge=1,
        le=31622400,
    )


class AddItemsRequest(
    RootModel[Union[PremiseItem, MessageItem, DecisionItem, ChoicesItem, ItemBatch]]
):
    root: Union[PremiseItem, MessageItem, DecisionItem, ChoicesItem, ItemBatch] = Field(
        ...,
        description='One item, or several as `{"items": [...]}`.',
        title="AddItemsRequest",
    )


class PublishFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    published: bool = Field(
        ...,
        description="True to publish the face, false to unpublish it.",
        title="Published",
    )


class PublishFaceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., description="The face, by alias.", title="Alias")
    published: bool = Field(
        ..., description="Whether it is published now.", title="Published"
    )
    handle: Optional[str] = Field(
        None,
        description="How every account addresses it, `<owner>:<alias>`, when published; else null.",
        title="Handle",
    )


class PublishStateRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    published: bool = Field(
        ..., description="true to let every account read it; false to withdraw it."
    )


class PurgeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    deleted: bool = Field(
        ..., description="True: the style was deleted.", title="Deleted"
    )
    self_face: str = Field(..., description="The face, by alias.", title="Self Face")
    versions_deleted: int = Field(
        ...,
        description="How many style versions were deleted.",
        title="Versions Deleted",
    )
    build_jobs_deleted: int = Field(
        ..., description="How many builds were deleted.", title="Build Jobs Deleted"
    )
    medium: Optional[str] = Field(
        None,
        description="The medium deleted, or null when every style was.",
        title="Medium",
    )
    scoped: Optional[bool] = Field(
        False,
        description="True when one medium was deleted and the face's other styles remain.",
        title="Scoped",
    )


class ReactivateSubscriptionResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    cancel_at_period_end: bool = Field(
        ...,
        description="False: the subscription renews again.",
        title="Cancel At Period End",
    )
    current_period_end: Optional[str] = Field(
        ..., description="When it next renews.", title="Current Period End"
    )


class Ref(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    uri: str = Field(
        ...,
        description="The source: a URI (`file://ada-mbp/Users/ada/deck/notes.md`, `gmail://thread/18c`, `git+https://github.com/org/repo`). Its identity: exactly as written.",
        max_length=2048,
    )
    version: str = Field(
        ...,
        description="The version last seen: opaque text (a hash, a commit, a revision id).",
        max_length=256,
    )


class RegisterEmailRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(
        None, description="A display name; defaults to the username.", title="Name"
    )
    email: str = Field(
        ..., description="The account's email. Must not be in use.", title="Email"
    )
    password: str = Field(..., description="The account's password.", title="Password")
    username: str = Field(
        ...,
        description="The account's username: public, it is the owner in every face handle, and it can't be changed later.",
        title="Username",
    )
    source: Optional[str] = Field(
        None, description="Where the sign-up came from, e.g. `cli`.", title="Source"
    )


class RegisterResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    token: str = Field(
        ...,
        description="The session token: send it as `Authorization: Bearer <token>`.",
        title="Token",
    )
    user_id: str = Field(..., description="The new account's id.", title="User Id")
    activation_required: Optional[bool] = Field(
        True,
        description="Whether the credit account still needs its first purchase of credits before paid requests succeed.",
        title="Activation Required",
    )
    activation_checkout_url: Optional[str] = Field(
        None,
        description="The payment page for that first purchase, when there is one.",
        title="Activation Checkout Url",
    )


class ReleaseAllRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    author: Optional[str] = Field(
        None,
        description="Whose tasks are released (default: the X-Headwaters-Agent header). `agent` is its older name.",
    )
    agent: Optional[str] = Field(
        None,
        description="The older name of `author`: whose tasks are released (default: the X-Headwaters-Agent header).",
    )


class ReleaseRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    key: str = Field(..., description="The premise whose tasks are released.")
    author: Optional[str] = Field(
        None,
        description="Release only the tasks this author holds. `agent` is its older name.",
    )
    agent: Optional[str] = Field(None, description="The older name of `author`.")


class ReplaceFaceGroupsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    group_ids: list[str] = Field(
        ...,
        description="Every group the face should belong to, by id. `[]` removes it from all.",
        title="Group Ids",
    )


class ReportRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    uri: str = Field(
        ..., description="The source, exactly as premises ref it.", title="Uri"
    )
    version: str = Field(
        ...,
        description="Its version now: opaque text, 1 to 256 characters.",
        title="Version",
    )


class ResetPasswordRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    token: str = Field(
        ..., description="The token from the password-reset email.", title="Token"
    )
    new_password: str = Field(
        ...,
        description="The new password, up to 64 characters.",
        max_length=64,
        title="New Password",
    )


class RevertResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(..., description="The face, by alias.", title="Self Face")
    medium: Optional[str] = Field(
        None, description="The medium whose style was reverted.", title="Medium"
    )
    from_version: int = Field(
        ..., description="The version that was active.", title="From Version"
    )
    to_version: int = Field(
        ..., description="The version active now.", title="To Version"
    )


class RunList(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    runs: list[RunStatus] = Field(
        ..., description="The runs, newest first.", title="Runs"
    )


class RunRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(
        ..., description="Alias of a face you own.", title="Self Face"
    )
    model: Optional[str] = Field(
        "gpt-5.6-terra", description="The model the face answers with.", title="Model"
    )
    reference_model: Optional[str] = Field(
        "gpt-5.6-terra",
        description="The model to compare the face against.",
        title="Reference Model",
    )
    rounds: Optional[int] = Field(
        100, description="How many rounds to run.", ge=1, le=300, title="Rounds"
    )
    seed: Optional[int] = Field(
        None,
        description="Fixes which rounds are drawn, so two runs on the same face are comparable. Omit for a fresh draw.",
        title="Seed",
    )
    max_spend_usd: Optional[MaxSpendUsd] = Field(
        None,
        description="A hard ceiling on what the run may spend. When it is reached the run stops and reports what it scored.",
        title="Max Spend Usd",
    )
    dry_run: Optional[bool] = Field(
        False,
        description="Return a price estimate without starting a run or spending anything.",
        title="Dry Run",
    )


class RunStatus(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    run_id: str = Field(..., description="The run's id.", title="Run Id")
    self_face: str = Field(
        ..., description="The face benchmarked, by alias.", title="Self Face"
    )
    status: str = Field(
        ..., description="One of queued, running, done or failed.", title="Status"
    )
    model: str = Field(
        ..., description="The model the face answered with.", title="Model"
    )
    reference_model: str = Field(
        ..., description="The model it was compared with.", title="Reference Model"
    )
    progress: Optional[dict[str, Any]] = Field(
        None, description="How far the run has got.", title="Progress"
    )
    result: Optional[dict[str, Any]] = Field(
        None,
        description="When done: a summary of the result. The full result is at `.../results`.",
        title="Result",
    )
    error: Optional[str] = Field(
        None, description="When failed: what went wrong.", title="Error"
    )
    created_at: Optional[str] = Field(
        None, description="When the run started.", title="Created At"
    )


class SetTagsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    tags: list[str] = Field(
        ...,
        description="The tags: lowercase, 1 to 64 characters each, starting with a letter or digit, using `a-z 0-9: - _.`.",
        title="Tags",
    )


class SetThreadMessagesRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    messages: list[ThreadMessageInput] = Field(
        ...,
        description="Every message the thread should hold, in order.",
        max_length=100000,
        title="Messages",
    )


class ShareFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    shared_with: list[str] = Field(
        ...,
        description="Every account the face should be shared with, each a username or an email. An account left out loses access; `[]` stops sharing.",
        title="Shared With",
    )


class ShareFaceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., description="The face, by alias.", title="Alias")
    shared_with: list[str] = Field(
        ...,
        description="The accounts it is shared with now, by username.",
        title="Shared With",
    )
    handle: Optional[str] = Field(
        None,
        description="How those accounts address it: `<owner>:<alias>`.",
        title="Handle",
    )


class ShareStateRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    shared_with: list[str] = Field(
        ...,
        description="Usernames or emails of existing accounts, and `*` for every account. The complete list: anyone left out loses access, and `[]` stops sharing.",
        max_length=100,
    )


class SourceFileUpload(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    file: str = Field(
        ...,
        description="The file to upload, of the `type` named.",
        json_schema_extra={"contentMediaType": "application/octet-stream"},
        title="File",
    )


class SourceRef(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., description="The thread's or document's id.", title="Id")
    medium: Optional[str] = Field(
        None,
        description="What the source is (one of `GET /v1/media`). Omit to use the medium the source already declares; a source that declares none is refused.",
        title="Medium",
    )
    source_type: Optional[str] = Field(
        "thread",
        description="`thread` (the default) or `document`.",
        title="Source Type",
    )


class StandardResponseDictStrStr(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(
        ..., description="True when the request succeeded.", title="Success"
    )
    messages: Optional[list[str]] = Field(
        [], description="Notes about the request.", title="Messages"
    )
    data: Optional[dict[str, str]] = Field(
        None, description="The result.", title="Data"
    )
    error: Optional[Union[str, DetailedError]] = Field(
        None, description="What went wrong, when it did.", title="Error"
    )
    meta: Optional[dict[str, Any]] = Field(
        None, description="More about the response, where there is more.", title="Meta"
    )


class StandardResponseLoginResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(
        ..., description="True when the request succeeded.", title="Success"
    )
    messages: Optional[list[str]] = Field(
        [], description="Notes about the request.", title="Messages"
    )
    data: Optional[LoginResponse] = Field(None, description="The result.")
    error: Optional[Union[str, DetailedError]] = Field(
        None, description="What went wrong, when it did.", title="Error"
    )
    meta: Optional[dict[str, Any]] = Field(
        None, description="More about the response, where there is more.", title="Meta"
    )


class StandardResponseMeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(
        ..., description="True when the request succeeded.", title="Success"
    )
    messages: Optional[list[str]] = Field(
        [], description="Notes about the request.", title="Messages"
    )
    data: Optional[MeResponse] = Field(None, description="The result.")
    error: Optional[Union[str, DetailedError]] = Field(
        None, description="What went wrong, when it did.", title="Error"
    )
    meta: Optional[dict[str, Any]] = Field(
        None, description="More about the response, where there is more.", title="Meta"
    )


class StandardResponseRegisterResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(
        ..., description="True when the request succeeded.", title="Success"
    )
    messages: Optional[list[str]] = Field(
        [], description="Notes about the request.", title="Messages"
    )
    data: Optional[RegisterResponse] = Field(None, description="The result.")
    error: Optional[Union[str, DetailedError]] = Field(
        None, description="What went wrong, when it did.", title="Error"
    )
    meta: Optional[dict[str, Any]] = Field(
        None, description="More about the response, where there is more.", title="Meta"
    )


class State(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[Literal["state"]] = Field(None, description="Always `state`.")
    id: Optional[str] = Field(None, description="The state's id.")
    name: Optional[str] = Field(None, description="Its name, or null.")
    description: Optional[str] = Field(None, description="Its description, or null.")
    forked_from: Optional[ForkedFrom] = Field(
        None,
        description="Present on a fork: the state it was copied from (`id`) and the log item it was copied up to (`at`, null for everything).",
    )
    owner: Optional[str] = Field(
        None, description="The username of the account that owns it."
    )
    access: Optional[Literal["owner", "write", "read"]] = Field(
        None,
        description="What you can do with it: `owner` (everything), `write` (shared with you: read and write) or `read` (published: read and fork).",
    )
    shared_with: Optional[list[str]] = Field(
        None,
        description="Its owner only: the accounts it is shared with, by username, and `*` when it is shared with every account.",
    )
    published: Optional[bool] = Field(
        None, description="Its owner only: whether every account can read it."
    )
    status: Optional[str] = Field(
        None,
        description="`open`. A closed or expired state is not returned: it is a 404.",
    )
    created_at: Optional[AwareDatetime] = Field(None, description="When it was opened.")
    last_used_at: Optional[AwareDatetime] = Field(
        None, description="When it was last used."
    )
    expires_at: Optional[AwareDatetime] = Field(
        None, description="When it expires: its items are deleted then."
    )
    graph: Optional[dict[str, Any]] = Field(
        None,
        description="Present when the graph, `query`, `keys` or `synopsis` was read: the premises in force (`premises`, each once, with its `key`, `value`, `kind`, `needs`, `status` (verified, open, refuted, or expired: verified once, but its `ttl_seconds` has passed since), `context`, and with a TTL `ttl_seconds`, `verified_at` and `verified_until`), how many are left out (`not_shown`), the faces its premises name (`faces`: each `@owner~name` with the `keys` that name it) and, with `query`, the closest ones (`matches`).",
    )
    log: Optional[dict[str, Any]] = Field(
        None,
        description="Present when `log` was read: a page of log items, each with its `id`, `type`, `author` and `created_at`; a premise change is a `premise` call and its output, which holds the reading in force, its `status`, what it replaced (`was`) and what it reopened (`reopened`).",
    )
    synopsis: Optional[dict[str, Any]] = Field(
        None,
        description="Present when `synopsis` was read: the next goal to work on (`next`), what blocks it (`frontier`), what can be worked on now (`ready`, `groups`) and who holds what (`tasks`).",
    )
    input: Optional[dict[str, Any]] = Field(
        None,
        description="Present with `format=input`, in place of the parts: what a virtual model would read for them. On the `text` route, `text` (the graph, then the log) and `log_dropped` (how many log items were left out to fit, null without the log). On the `chat` route, `messages` (the `<premises>` block as one developer message, then the log as messages) and `frame` (the lines added to the system message).",
    )
    summary: Optional[str] = Field(
        None,
        description="One line: whether the goals are open, and how many premises are verified.",
    )


class ForkedState(State):
    model_config = ConfigDict(
        extra="allow",
    )
    copied: Optional[int] = Field(
        None, description="How many log items the copy holds."
    )


class StateClosed(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: Optional[str] = Field(None, description="The state's id.")
    object: Optional[Literal["state.deleted"]] = Field(
        None, description="Always `state.deleted`."
    )
    deleted: Optional[Literal[True]] = Field(None, description="Always true.")


class StateHistory(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[Literal["list"]] = Field(None, description="Always `list`.")
    data: Optional[list[dict[str, Any]]] = Field(
        None,
        description="The log items on this page, each with its `id` (what a fork's `at` and the synopsis' `since` take) and its `type`.",
    )
    first_id: Optional[str] = Field(
        None, description="The first id on this page, or null when it is empty."
    )
    last_id: Optional[str] = Field(
        None,
        description="The last id on this page: pass it as `after` for the next page.",
    )
    has_more: Optional[bool] = Field(None, description="Whether there is another page.")
    premises: Optional[list[dict[str, Any]]] = Field(
        None,
        description="Every premise in force now, each key's latest reading, with its effective `status` (`stated`, `verified`, `assumed`, `unresolved` or `invalidated`, or `expired`: verified, but its `ttl_seconds` has passed since, with `verified_at` and `verified_until`); when something it depends on is invalidated, also the status the agent set (`asserted_status`) and the first item to blame (`because`).",
    )


class StateItems(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field(
        None, description="`state.items` for a text format, `list` for json."
    )
    format: Optional[str] = Field(None, description="The format of `text`.")
    text: Optional[str] = Field(None, description="The items in that format.")
    data: Optional[list[dict[str, Any]]] = Field(
        None,
        description="With `format=json`: every item with its fields: the premises in outline order, then decisions and choices, then messages.",
    )
    summary: Optional[list[str]] = Field(
        None, description="With `format=json`: the state's last line."
    )
    challenges: Optional[list[dict[str, Any]]] = Field(
        None,
        description="With `format=json`: the premises due a head-to-head challenge, each `{signal, key, detail}`, `signal` `rewritten` (its text changed since it was last compared) or `undiscriminated` (an `or` premise settled without a test that reads two of its candidates), most urgent first. The first is the last line of the `text` read. Information only, never a refusal.",
    )
    matches: Optional[list[dict[str, Any]]] = Field(
        None,
        description="With `format=json` and `query`: each match's `key` and `score`, best first.",
    )


class StateList(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[Literal["list"]] = Field(None, description="Always `list`.")
    data: Optional[list[State]] = Field(None, description="The states on this page.")
    first_id: Optional[str] = Field(
        None, description="The first id on this page, or null when it is empty."
    )
    last_id: Optional[str] = Field(
        None,
        description="The last id on this page: pass it as `after` for the next page.",
    )
    has_more: Optional[bool] = Field(None, description="Whether there is another page.")


class StateReply(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[Literal["state.reply"]] = Field(
        None, description="Always `state.reply`."
    )
    result: Optional[str] = Field(
        None, description="What the write did, in a sentence."
    )
    reading: Optional[dict[str, Any]] = Field(
        None,
        description="The premise written, as it reads now: `key`, `value`, `kind`, `status` (verified, refuted, open, or expired: verified once, but its `ttl_seconds` has passed since), `needs`, a test's `reads`, `complete`, `was` (its value before, when the write changed it), `reopened` (what the write reopened) and `context` (what this write references, as a read returns it). On add when one premise was written, and on edit.",
    )
    readings: Optional[list[dict[str, Any]]] = Field(
        None, description="On add: the reading of each premise written, in order."
    )
    summary: Optional[list[str]] = Field(
        None,
        description="The state's last line after the write: verified, refuted or open, the weakest link and what would verify it.",
    )
    text: Optional[str] = Field(None, description="`result` and `summary` as one text.")
    challenges: Optional[list[dict[str, Any]]] = Field(
        None,
        description="After the write: the premises due a head-to-head challenge, each `{signal, key, detail}`, `signal` `rewritten` (its text changed since it was last compared) or `undiscriminated` (an `or` premise settled without a test that reads two of its candidates), most urgent first. The first is also the last line of `summary` and of the `text` read. Information only, never a refusal.",
    )
    items: Optional[list[dict[str, Any]]] = Field(
        None,
        description="On add: each item written, in order: a premise as its `reading`, a record with its `author`.",
    )
    status_changes: Optional[list[dict[str, Any]]] = Field(
        None,
        description="Every status the write moved, each `{type, key | id, from, to, because}` (`type` premise or decision): an invalidated premise invalidates what rests on it, and setting it valid again restores them.",
    )
    reopened: Optional[list[str]] = Field(
        None,
        description="What the write reopened: the premise keys that fell from proved to open because of it (a test whose `reads` premise changed, and what rests on it through `needs`), then the ids of the decisions that rested on a premise it changed. Empty when nothing.",
    )
    warnings: Optional[list[str]] = Field(
        None,
        description="Present when an `or` premise's children's `p` do not sum to 1. Never a refusal.",
    )
    task: Optional[dict[str, Any]] = Field(
        None,
        description="On task: the task, with its agent, expiry, and the `prompt`, `models`, `cookbooks` and `rules` it was given.",
    )
    released: Optional[list[str]] = Field(
        None, description="On release: the tasks released."
    )
    error: Optional[str] = Field(
        None, description="On a refusal (with its 4xx status): why."
    )


class StateSynopsis(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: Optional[str] = Field(None, description="The state's id.")
    next: Optional[Any] = Field(
        None,
        description="The first goal premise not yet achieved whose goal premises under it all are, or null when there is none.",
    )
    frontier: Optional[list[dict[str, Any]]] = Field(
        None,
        description="What blocks `next`, each with its action (test, decide, ask, expand or reopen), ordered by path weight.",
    )
    changed: Optional[list[dict[str, Any]]] = Field(
        None, description="The log items written after `since`; null without it."
    )
    outline: Optional[Any] = Field(
        None,
        description="The support tree under each goal premise. A goal set invalidated is shown, and nothing under it is offered as work.",
    )
    text: Optional[str] = Field(
        None,
        description="`next`, `frontier` and `changed` as text, in under 1,500 characters.",
    )


class SubscriptionResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    plan: str = Field(
        ..., description="The plan: `free`, `connect` or `pro`.", title="Plan"
    )
    status: str = Field(
        ...,
        description="The subscription's status, e.g. `active` or `past_due`.",
        title="Status",
    )
    face_count: int = Field(
        ..., description="How many faces you have.", title="Face Count"
    )
    face_limit: Optional[int] = Field(
        ...,
        description="The most faces the plan allows, or null for no limit.",
        title="Face Limit",
    )
    current_period_end: Optional[str] = Field(
        ...,
        description="When the current period ends: the renewal date.",
        title="Current Period End",
    )
    is_active: bool = Field(
        ..., description="Whether the subscription is in effect.", title="Is Active"
    )
    cancel_at_period_end: Optional[bool] = Field(
        False,
        description="True when it is cancelled and ends at `current_period_end`.",
        title="Cancel At Period End",
    )
    allowances: Optional[dict[str, dict[str, Any]]] = Field(
        None,
        description="The plan's allowances, each `{limit, used, remaining, resets_at}`. Null on the free plan, which pays as it goes.",
        title="Allowances",
    )
    rates: Optional[dict[str, Any]] = Field(
        None, description="The pay-as-you-go prices, per million tokens.", title="Rates"
    )


class SupportedModelListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", description="Always `list`.", title="Object")
    data: list[SupportedModelObject] = Field(
        ..., description="The models.", title="Data"
    )


class SupportedModelObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(
        ..., description="The model's id, as you name it in `model`.", title="Id"
    )
    object: Optional[str] = Field(
        "model", description="Always `model`.", title="Object"
    )
    provider: str = Field(
        ..., description="The lab that made the model.", title="Provider"
    )
    owned_by: Optional[str] = Field(
        "",
        description="The lab that made the model (the same as `provider`).",
        title="Owned By",
    )
    endpoint: Optional[str] = Field(
        "/v1/chat/completions",
        description="The main route that serves the model.",
        title="Endpoint",
    )
    endpoints: Optional[list[str]] = Field(
        None, description="Every route that serves the model.", title="Endpoints"
    )
    kind: Optional[str] = Field(
        "chat",
        description="What the model is for: `upstream` (a maestro, written after a face), `chat`, `decision`, `compile` or `image`.",
        title="Kind",
    )
    layer: Optional[str] = Field(
        "downstream",
        description="`upstream` for the maestros, which steer a face, and `downstream` for the models that write the answer. A call to `@<owner>~<face>:maestro-1/<model>` pays for both.",
        title="Layer",
    )
    steering: Optional[dict[str, Any]] = Field(
        None,
        description="A maestro's price for steering a face over a downstream model: its routes, input price per million tokens, fixed price per call and what its tokens count. Null for other models.",
        title="Steering",
    )
    codex_eligible: Optional[bool] = Field(
        False,
        description="True when, on the Connect plan with a linked ChatGPT account, the model runs on that account at no charge through `POST /v1/responses`.",
        title="Codex Eligible",
    )
    input_cost_per_million_tokens: Optional[float] = Field(
        None,
        description="The price per million input tokens, in USD, as charged.",
        title="Input Cost Per Million Tokens",
    )
    cached_input_cost_per_million_tokens: Optional[float] = Field(
        None,
        description="The price per million input tokens read from the prompt cache, for models that cache. Null otherwise.",
        title="Cached Input Cost Per Million Tokens",
    )
    cache_write_cost_per_million_tokens: Optional[float] = Field(
        None,
        description="The price per million input tokens written to the prompt cache, for models that cache. Null otherwise.",
        title="Cache Write Cost Per Million Tokens",
    )
    output_cost_per_million_tokens: Optional[float] = Field(
        None,
        description="The price per million output tokens, in USD, as charged.",
        title="Output Cost Per Million Tokens",
    )
    billing_unit: Optional[str] = Field(
        None,
        description="Null for a model priced per token; `per_hour` for one priced by time.",
        title="Billing Unit",
    )
    unit_cost_usd: Optional[float] = Field(
        None,
        description="For a model not priced per token: its price per unit.",
        title="Unit Cost Usd",
    )
    billing_applies_to: Optional[str] = Field(
        None,
        description="Which tokens the price applies to: `input`, `output` or `both`; null for both.",
        title="Billing Applies To",
    )
    added_tokens_per_request: Optional[int] = Field(
        None,
        description="Tokens added to every request's input count before it is priced. Null for most models.",
        title="Added Tokens Per Request",
    )
    token_basis: Optional[str] = Field(
        None,
        description="What the listed price counts: `source` (the text compiled, each time it compiles), `processed` (every token a run processed for you), or null for the request's own tokens.",
        title="Token Basis",
    )
    included_tokens_per_month: Optional[dict[str, int]] = Field(
        None,
        description="Tokens each plan includes per month before the listed price applies, by plan. Null when no plan includes any.",
        title="Included Tokens Per Month",
    )
    rush_input_cost_per_million_tokens: Optional[float] = Field(
        None,
        description="The compile model's rush price per million source tokens. Null for every other model.",
        title="Rush Input Cost Per Million Tokens",
    )
    max_input_tokens: Optional[int] = Field(
        None,
        description="The most input the model takes, in tokens, where known.",
        title="Max Input Tokens",
    )
    max_request_tokens_with_face: Optional[int] = Field(
        None,
        description="The most a request to a face on this model may carry, in tokens. Null for models that are not chat models.",
        title="Max Request Tokens With Face",
    )


class SystemOneAnswer(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["noul", "choice", "score"] = Field(
        ...,
        description="The question's type: `noul`, `choice` or `score`.",
        title="Type",
    )
    noul: Optional[float] = Field(
        None, description="For `noul`: the probability of yes, 0 to 1.", title="Noul"
    )
    choice: Optional[str] = Field(
        None, description="For `choice`: the option picked.", title="Choice"
    )
    score: Optional[float] = Field(
        None, description="For `score`: the level picked.", title="Score"
    )
    confidence: Optional[float] = Field(
        None,
        description="For `choice` and `score`: the probability of the pick, 0 to 1.",
        title="Confidence",
    )
    probabilities: Optional[dict[str, float]] = Field(
        None,
        description="For `choice` and `score`: each option's or level's probability.",
        title="Probabilities",
    )


class SystemOneResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(..., description="The model, as sent.", title="Model")
    answers: Optional[dict[str, SystemOneAnswer]] = Field(
        None, description="The answers, keyed by question id.", title="Answers"
    )
    usage: DecisionUsage = Field(..., description="The tokens counted.")
    answered_by: Optional[str] = Field(
        None, description="The decision model that answered.", title="Answered By"
    )
    fallback: Optional[dict[str, str]] = Field(
        None,
        description="Present when the decision model that answered is not the one asked for: `{requested, answered_by}`.",
        title="Fallback",
    )


class TagsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    tags: list[str] = Field(..., description="The tags, lowercase.", title="Tags")


class TaskRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    key: str = Field(..., description="The premise whose branch is tasked.")
    author: Optional[str] = Field(
        None,
        description="Who holds the task: 1 to 100 characters. `agent` is its older name.",
    )
    agent: Optional[str] = Field(None, description="The older name of `author`.")
    ttl_seconds: Optional[int] = Field(
        None,
        description="How long the task holds, in seconds (default 1800).",
        ge=1,
        le=86400,
    )
    prompt: Optional[str] = Field(
        None,
        description="What the agent was asked to do: the prompt it was given.",
        max_length=20000,
    )
    models: Optional[list[Model]] = Field(
        None,
        description="The virtual models it may call, each whole (`@owner~face:maestro-1/<decoder>`) or any part of one: `@owner`, `@owner~face`, `@owner~face:maestro-1`, `maestro-1/<decoder>`, `<decoder>`, `@owner/<decoder>`, `@owner~face/<decoder>`.",
        max_length=20,
    )
    cookbooks: Optional[list[Cookbook]] = Field(
        None, description="The cookbooks it reads.", max_length=20
    )
    rules: Optional[str] = Field(
        None, description="Rules for using those models and cookbooks.", max_length=4000
    )


class ThreadMessageInput(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    role: Literal["user", "assistant"] = Field(
        ...,
        description="`user` for the person's words, `assistant` for the other side.",
        title="Role",
    )
    content: str = Field(
        ..., description="The message text.", max_length=2000000, title="Content"
    )
    name: Optional[str] = Field(
        None,
        description="Speaker label, e.g. the person's name in a multi-party transcript. Optional.",
        title="Name",
    )


class TopupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    amount_usd: float = Field(
        ...,
        description="The amount to add, in USD: at least 1.00, in whole cents.",
        title="Amount Usd",
    )
    allow_duplicate: Optional[bool] = Field(
        False,
        description="Allow a second top-up of the same amount shortly after the first. Without it, one is refused (409) as a likely double click.",
        title="Allow Duplicate",
    )
    payment_method_id: Optional[str] = Field(
        None,
        description="A saved card to charge, from `GET /v1/billing/payment-methods`. Omit to charge the default.",
        title="Payment Method Id",
    )


class TopupResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(
        ..., description="True when the top-up went through.", title="Success"
    )
    new_balance_usd: float = Field(
        ..., description="The balance after it, in USD.", title="New Balance Usd"
    )
    frozen: bool = Field(
        ..., description="Whether the account is still frozen.", title="Frozen"
    )


class UpdateAPIKeyRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[Name] = Field(
        None, description="Label for the key. At most 255 characters.", title="Name"
    )
    budget_usd: Optional[BudgetUsd1] = Field(
        None,
        description="Lifetime spend cap in USD. Null leaves it unchanged.",
        title="Budget Usd",
    )
    reset_spent: Optional[bool] = Field(
        False, description="Set what the key has spent back to 0.", title="Reset Spent"
    )
    allowed_face_ids: Optional[list[str]] = Field(
        None,
        description="Replace the faces this key may use, by alias. Null leaves them unchanged.",
        title="Allowed Face Ids",
    )
    allowed_llm_models: Optional[list[str]] = Field(
        None,
        description="Replace the models this key may call. Null leaves them unchanged.",
        title="Allowed Llm Models",
    )
    clear_face_allowlist: Optional[bool] = Field(
        False,
        description="Let the key use all your faces again.",
        title="Clear Face Allowlist",
    )
    clear_llm_allowlist: Optional[bool] = Field(
        False,
        description="Let the key call every model again.",
        title="Clear Llm Allowlist",
    )
    clear_budget: Optional[bool] = Field(
        False, description="Remove the key's spend cap.", title="Clear Budget"
    )


class UpdateFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(None, description="A new display name.", title="Name")
    specialty: Optional[str] = Field(
        None, description='What the face is known for; "" clears it.', title="Specialty"
    )
    description: Optional[str] = Field(
        None, description='A new description; "" clears it.', title="Description"
    )
    basic_facts: Optional[dict[str, Any]] = Field(
        None, description="New basic facts.", title="Basic Facts"
    )
    formula: Optional[str] = Field(
        None, description="A new formula, for a composite face.", title="Formula"
    )
    profile_addendum: Optional[str] = Field(
        None,
        description='New text added after the profile; "" clears it.',
        title="Profile Addendum",
    )
    state: Optional[str] = Field(
        None,
        description='The id of a state you own (`fs_...`) to give the face; `null` or "" clears it. A face has one state and a state one face: giving a face another state lets its old one go, a state that belongs to another face is refused (409), and only a state\'s owner can give it to a face (403 for a state you can read but do not own).',
        title="State",
    )


class UpdateGroupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(None, description="A new name.", title="Name")
    description: Optional[str] = Field(
        None, description='A new description; "" clears it.', title="Description"
    )
    protocol: Optional[str] = Field(
        None, description='A new protocol; "" clears it.', title="Protocol"
    )


class UpdateMeRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    current_password: str = Field(
        ..., description="The account's current password.", title="Current Password"
    )
    username: Optional[str] = Field(
        None,
        description="Ignored when it equals the current username; any other value is refused, a username can't be changed.",
        title="Username",
    )
    email: Optional[str] = Field(None, description="The new email.", title="Email")


class UpdateStateRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(
        None,
        description='A name for finding the state again; null or "" is none.',
        max_length=128,
    )
    description: Optional[str] = Field(
        None,
        description='What the state is about, searched with its name; null or "" is none.',
        max_length=1024,
    )


class UpdateThreadRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: Optional[str] = Field(None, description="A new label.", title="Label")
    medium: Optional[str] = Field(
        None,
        description="The medium the thread should be read as (one of `GET /v1/media`); null clears it, so the medium its messages declared applies.",
        title="Medium",
    )


class UploadDocumentResult(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    document_id: str = Field(..., description="The document's id.", title="Document Id")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    label: str = Field(..., description="The source's label.", title="Label")
    source: str = Field(
        ...,
        description="How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.",
        title="Source",
    )
    version: int = Field(
        ...,
        description="The document's current revision. Changes when its text changes.",
        title="Version",
    )
    content: str = Field(..., description="The document's text.", title="Content")
    token_count: int = Field(
        ...,
        description="How many tokens the source holds. A preview: nothing is charged until it compiles.",
        title="Token Count",
    )
    tokens_used: int = Field(
        ...,
        description="Source tokens compiled on this account in the plan's current month.",
        title="Tokens Used",
    )
    tokens_limit: int = Field(
        ...,
        description="The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.",
        title="Tokens Limit",
    )
    synced: bool = Field(
        ...,
        description="True when the current revision has been compiled.",
        title="Synced",
    )
    synced_version: Optional[int] = Field(
        None,
        description="Which revision the compile ran on. Null means this source has never been compiled. Lower than `version` means the text has been edited since.",
        title="Synced Version",
    )
    synced_at: Optional[AwareDatetime] = Field(
        None,
        description="When this document was last compiled. Null means never, or compiled before the instant was recorded.",
        title="Synced At",
    )
    read_only: Optional[bool] = Field(
        False,
        description="True when the source is locked: edits to it are refused.",
        title="Read Only",
    )
    perspective: Optional[str] = Field(
        "first-person",
        description="`first-person` when the face wrote it, `third-person` when it is about the face.",
        title="Perspective",
    )
    created_at: AwareDatetime = Field(
        ..., description="When it was created.", title="Created At"
    )
    updated_at: AwareDatetime = Field(
        ..., description="When it was last changed.", title="Updated At"
    )
    medium: Optional[str] = Field(
        None,
        description="What the document is, as declared, or null when nothing was.",
        title="Medium",
    )
    warnings: Optional[list[dict[str, Any]]] = Field(
        None,
        description="Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.",
        title="Warnings",
    )
    stall_reason: Optional[str] = Field(
        None,
        description="Why a compile stopped, when it did; null while it is healthy.",
        title="Stall Reason",
    )
    error_code: Optional[str] = Field(
        None,
        description="Why a failed compile cannot succeed as it stands, as a code: `nothing_extracted` when nothing usable was found in the text. Null otherwise.",
        title="Error Code",
    )
    finishing: Optional[bool] = Field(
        False,
        description="True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.",
        title="Finishing",
    )
    current_counts: Optional[list[int]] = Field(
        None,
        description="How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.",
        title="Current Counts",
    )
    compilable: Optional[bool] = Field(
        True,
        description="Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.",
        title="Compilable",
    )
    compile_blocked_reason: Optional[str] = Field(
        None,
        description="Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.",
        title="Compile Blocked Reason",
    )
    word_count: Optional[int] = Field(
        None,
        description="Documents: the text's length in words, counted as the minimum-length rule counts it.",
        title="Word Count",
    )
    compile_min_words: Optional[int] = Field(
        None,
        description="Documents: the fewest words a document needs to compile, or null when there is no minimum.",
        title="Compile Min Words",
    )
    style: Optional[dict[str, Any]] = Field(
        None,
        description="When this source was last read by a style build, and as what: `{captured_at, medium, job_id}`. Null when no build has read it.",
        title="Style",
    )
    type: Optional[str] = Field(
        "document", description="Always `document`.", title="Type"
    )
    status: str = Field(
        ...,
        description="One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.\n`transcribing` appears only on an older upload still being prepared.",
        title="Status",
    )
    progress: float = Field(
        ...,
        description="How far the compile has got, from 0 to 1. 1 only when `compiled`.",
        title="Progress",
    )
    starts_at: Optional[str] = Field(
        ...,
        description="The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it\nstarts at once.",
        title="Starts At",
    )
    rush: bool = Field(
        ...,
        description="True when this compile was queued as a rush: it starts as soon as possible, at the\nrush rate only if it starts before its scheduled start would have come.",
        title="Rush",
    )


class UploadThreadResult(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    thread_id: str = Field(..., description="The thread's id.", title="Thread Id")
    label: str = Field(..., description="The source's label.", title="Label")
    alias: str = Field(..., description="The face's alias.", title="Alias")
    source: str = Field(
        ...,
        description="How the source was created: `compile_upload` for an uploaded file, `compile_interview` for an interview, `compile_import` for an import, `compile_v1` for one written through the API.",
        title="Source",
    )
    messages: list[CompileMessageObject] = Field(
        ..., description="The thread's messages, in order.", title="Messages"
    )
    message_count: int = Field(
        ..., description="How many messages the thread holds.", title="Message Count"
    )
    messages_archived: int = Field(
        ...,
        description="How many messages the last compile read; 0 when never compiled.",
        title="Messages Archived",
    )
    synced: bool = Field(
        ..., description="True when every message has been compiled.", title="Synced"
    )
    synced_at: Optional[AwareDatetime] = Field(
        None,
        description="When this thread was last compiled. Null means never. A message whose `timestamp` is later than this is one the compile has not read.",
        title="Synced At",
    )
    version: Optional[int] = Field(
        1,
        description="The thread's current revision. Changes when the messages change, including a reorder; a label edit does not move it.",
        title="Version",
    )
    synced_version: Optional[int] = Field(
        None,
        description="The revision the compile read. Lower than `version` means the messages have changed since. Null with a non-null `synced_at` means the thread was compiled before this was recorded: unknown, not stale.",
        title="Synced Version",
    )
    token_count: int = Field(
        ...,
        description="How many tokens the messages hold. A preview: nothing is charged until it compiles.",
        title="Token Count",
    )
    tokens_used: int = Field(
        ...,
        description="Source tokens compiled on this account in the plan's current month.",
        title="Tokens Used",
    )
    tokens_limit: int = Field(
        ...,
        description="The plan's monthly compile allowance, in source tokens: 0 on a plan with none (pay as you go), -1 when unlimited.",
        title="Tokens Limit",
    )
    interviewer_billing_source: Optional[str] = Field(
        None,
        description="How the interviewer would be paid next: `oauth` or `credits`.",
        title="Interviewer Billing Source",
    )
    read_only: Optional[bool] = Field(
        False,
        description="True when the source is locked: edits to it are refused.",
        title="Read Only",
    )
    created_at: AwareDatetime = Field(
        ..., description="When it was created.", title="Created At"
    )
    updated_at: AwareDatetime = Field(
        ..., description="When it was last changed.", title="Updated At"
    )
    corpus_medium: Optional[str] = Field(
        None,
        description="Bulk uploads only: the medium the upload's own messages declared, e.g. `email`. Null for any other thread. `unknown` when nothing declared one: set `medium` instead.",
        title="Corpus Medium",
    )
    medium: Optional[str] = Field(
        None,
        description="The medium you set for the thread, or null for none (then `corpus_medium` applies).",
        title="Medium",
    )
    stall_reason: Optional[str] = Field(
        None,
        description="Why a compile stopped, when it did; null while it is healthy.",
        title="Stall Reason",
    )
    finishing: Optional[bool] = Field(
        False,
        description="True while the compile is running or will be retried without you doing anything. False once it is done, out of attempts, or paused.",
        title="Finishing",
    )
    current_counts: Optional[list[int]] = Field(
        None,
        description="How much the face holds as this compile runs: one count per kind of knowledge, in the same fixed order as a face's `component_counts`.",
        title="Current Counts",
    )
    compilable: Optional[bool] = Field(
        True,
        description="Whether this source can be compiled at all. `POST.../make` refuses one that cannot, for the reason in `compile_blocked_reason`.",
        title="Compilable",
    )
    compile_blocked_reason: Optional[str] = Field(
        None,
        description="Why the source cannot be compiled, as a code, when `compilable` is false: `empty` (a document with no text), `no_medium` (a document that has not said what it is), `no_user_messages` (a thread with nothing the person wrote) or `corpus_room` (a bulk corpus upload). More codes may be added. Null when it can be compiled.",
        title="Compile Blocked Reason",
    )
    type: Optional[str] = Field("thread", description="Always `thread`.", title="Type")
    warning_count: Optional[int] = Field(
        0,
        description="How many problems were found in the file.",
        title="Warning Count",
    )
    warnings: Optional[list[dict[str, Any]]] = Field(
        [],
        description="What did not become a message, each with a `code` (e.g. `unattributed_lines`, `face_speaker_not_found`) and a message. The list may be capped; `warning_count` is exact.",
        title="Warnings",
    )
    status: str = Field(
        ...,
        description="One of `not_compiled`, `queued`, `compiling`, `compiled`, `paused` or `failed`.\n`transcribing` appears only on an older upload still being prepared.",
        title="Status",
    )
    progress: float = Field(
        ...,
        description="How far the compile has got, from 0 to 1. 1 only when `compiled`.",
        title="Progress",
    )
    starts_at: Optional[str] = Field(
        ...,
        description="The compile's scheduled start, ISO 8601 UTC, or when it started. Null when it\nstarts at once.",
        title="Starts At",
    )
    rush: bool = Field(
        ...,
        description="True when this compile was queued as a rush: it starts as soon as possible, at the\nrush rate only if it starts before its scheduled start would have come.",
        title="Rush",
    )


class UsageQueryResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rows: list[UsageRow] = Field(..., description="One row per group.", title="Rows")
    totals: UsageRow = Field(..., description="The totals over every row.")


class UsageRow(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    group_key: str = Field(
        ...,
        description="The value this row groups by: an id, a model, an alias or a date.",
        title="Group Key",
    )
    group_label: str = Field(
        ..., description="A readable label for it.", title="Group Label"
    )
    input_tokens: Optional[int] = Field(
        ...,
        description="Input tokens; null when the row's requests were not priced by token.",
        title="Input Tokens",
    )
    output_tokens: Optional[int] = Field(
        ...,
        description="Output tokens; null when the row's requests were not priced by token.",
        title="Output Tokens",
    )
    total_cost_usd: float = Field(
        ..., description="What you were charged, in USD.", title="Total Cost Usd"
    )
    request_count: int = Field(
        ..., description="How many requests.", title="Request Count"
    )


class UserCard(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("user", description="Always `user`.", title="Object")
    username: str = Field(..., description="The account's username.", title="Username")
    name: Optional[str] = Field(
        None, description="Its display name, or null.", title="Name"
    )
    description: Optional[str] = Field(
        None, description="Its description, or null.", title="Description"
    )
    created: Optional[int] = Field(
        None, description="When it joined, in Unix seconds.", title="Created"
    )
    is_following: Optional[bool] = Field(
        None,
        description="Whether you follow it. Null on your own row.",
        title="Is Following",
    )


class UserDetail(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("user", description="Always `user`.", title="Object")
    username: str = Field(..., description="The account's username.", title="Username")
    name: Optional[str] = Field(
        None, description="Its display name, or null.", title="Name"
    )
    description: Optional[str] = Field(
        None, description="Its description, or null.", title="Description"
    )
    created: Optional[int] = Field(
        None, description="When it joined, in Unix seconds.", title="Created"
    )
    is_following: Optional[bool] = Field(
        None,
        description="Whether you follow it. Null when it is your own account.",
        title="Is Following",
    )
    counts: Optional[FollowCounts] = Field(
        {"following": 0},
        description="How many accounts it follows and how many follow it.",
        validate_default=True,
    )


class UserListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", description="Always `list`.", title="Object")
    data: list[UserCard] = Field(
        ..., description="The accounts on this page.", title="Data"
    )
    counts: Optional[FollowCounts] = Field(
        {"following": 0},
        description="The counts of the account whose list this is.",
        validate_default=True,
    )
    next_cursor: Optional[str] = Field(
        None,
        description="Pass as `cursor` for the next page; absent on the last one.",
        title="Next Cursor",
    )
    has_more: Optional[bool] = Field(
        False, description="Whether there is another page.", title="Has More"
    )


class UserPreferencesPatchRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    api_fallback: Optional[bool] = Field(
        None,
        description="When a linked ChatGPT account cannot serve a request, pay for it from credits instead of refusing it.",
        title="Api Fallback",
    )
    auto_style: Optional[str] = Field(
        None,
        description="`on`, `off`, or `default` (back to the plan's default).",
        title="Auto Style",
    )
    auto_style_thresholds: Optional[dict[str, Optional[int]]] = Field(
        None,
        description="Per medium, how many words of new writing start an automatic style build. A null value resets that medium to its default.",
        title="Auto Style Thresholds",
    )


class UserPreferencesResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    api_fallback: bool = Field(
        ...,
        description="When a linked ChatGPT account cannot serve a request, pay for it from credits instead of refusing it.",
        title="Api Fallback",
    )
    auto_style: Optional[bool] = Field(
        False,
        description="Whether style builds run automatically for this account: the setting, or the plan's default when it is not set.",
        title="Auto Style",
    )
    auto_style_setting: Optional[str] = Field(
        None,
        description="What is set: `on`, `off`, or null for the plan's default.",
        title="Auto Style Setting",
    )
    auto_style_thresholds: Optional[dict[str, int]] = Field(
        {},
        description="For each medium, how many words of new writing start an automatic style build.",
        title="Auto Style Thresholds",
    )


class VersionInfo(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    version: int = Field(
        ..., description="The version's number, counted per medium.", title="Version"
    )
    medium: Optional[str] = Field(
        None,
        description="The medium the style is for. Null for one built before media were recorded.",
        title="Medium",
    )
    active: bool = Field(
        ...,
        description="Whether this is the active style for its medium.",
        title="Active",
    )
    can_revert: Optional[bool] = Field(
        False,
        description="Whether `POST /v1/style/versions/revert` would succeed for this medium now.",
        title="Can Revert",
    )
    model: Optional[str] = Field(
        None, description="The model the style was built with.", title="Model"
    )
    created_at: Optional[str] = Field(
        None, description="When it was built.", title="Created At"
    )
    sources_printed: Optional[int] = Field(
        None,
        description="How many sources the build read, or null when not recorded.",
        title="Sources Printed",
    )
    job_id: Optional[str] = Field(
        None, description="The build that made it.", title="Job Id"
    )


class VersionsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(..., description="The face, by alias.", title="Self Face")
    versions: list[VersionInfo] = Field(
        ...,
        description="The kept versions: per medium, the active one and the one before it.",
        title="Versions",
    )
