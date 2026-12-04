"""Generated from https://api.headwaters.ai/openapi.json by datamodel-code-generator (python scripts/gen.py).
Do not edit by hand: CI fails when this file and the schema disagree."""

from __future__ import annotations

from typing import Any, Literal, Optional, Union

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, RootModel


class APIKeyListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., title="Id")
    key_prefix: str = Field(..., title="Key Prefix")
    name: Optional[str] = Field(..., title="Name")
    created_at: AwareDatetime = Field(..., title="Created At")
    last_used_at: Optional[AwareDatetime] = Field(..., title="Last Used At")
    expires_at: Optional[AwareDatetime] = Field(..., title="Expires At")
    revoked: bool = Field(..., title="Revoked")
    scopes: list[str] = Field(..., title="Scopes")
    budget_usd: Optional[float] = Field(..., title="Budget Usd")
    spent_usd: float = Field(..., title="Spent Usd")
    allowed_face_ids: Optional[list[str]] = Field(..., title="Allowed Face Ids")
    allowed_llm_models: Optional[list[str]] = Field(..., title="Allowed Llm Models")


class AccountClosePreview(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    account_uid: str = Field(..., title="Account Uid")
    username: Optional[str] = Field(None, title="Username")
    email: Optional[str] = Field(None, title="Email")
    face_count: int = Field(..., title="Face Count")
    faces: list[Any] = Field(..., title="Faces")
    blockers: list[Any] = Field(..., title="Blockers")
    would_free: dict[str, Any] = Field(..., title="Would Free")
    retained: list[Any] = Field(..., title="Retained")


class AccountCloseResult(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    closed: bool = Field(..., title="Closed")
    subscription_cancelled: Optional[dict[str, Any]] = Field(
        None, title="Subscription Cancelled"
    )
    account_uid: str = Field(..., title="Account Uid")
    was_username: Optional[str] = Field(None, title="Was Username")
    was_email: Optional[str] = Field(None, title="Was Email")
    faces_deleted: list[Any] = Field(..., title="Faces Deleted")
    released: dict[str, Any] = Field(..., title="Released")
    retained: list[Any] = Field(..., title="Retained")
    archived_at: str = Field(..., title="Archived At")
    conversations_deleted: Optional[dict[str, Any]] = Field(
        None, title="Conversations Deleted"
    )


class AccountStateResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )


class AddGroupMembersRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    iam_id: Optional[str] = Field(None, title="Iam Id")
    iam_ids: Optional[list[str]] = Field(None, title="Iam Ids")


class BalanceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    iam_id: str = Field(..., title="Iam Id")
    balance_usd: float = Field(..., title="Balance Usd")
    frozen: bool = Field(..., title="Frozen")
    has_payment_method: bool = Field(..., title="Has Payment Method")
    is_active: bool = Field(..., title="Is Active")


class BodyTranscribeFaceFileV1FacesFaceIdTranscribePost(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    file: str = Field(
        ...,
        json_schema_extra={"contentMediaType": "application/octet-stream"},
        title="File",
    )


class BodyUploadFaceAvatarV1FacesFaceIdAvatarUploadPut(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    file: str = Field(
        ...,
        json_schema_extra={"contentMediaType": "application/octet-stream"},
        title="File",
    )


class BodyUploadFaceSourceFileV1FacesFaceIdUploadPost(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    file: str = Field(
        ...,
        json_schema_extra={"contentMediaType": "application/octet-stream"},
        title="File",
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
    job_id: str = Field(..., title="Job Id")
    status: str = Field(..., title="Status")


class BuildListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(..., title="Self Face")
    jobs: list[dict[str, Any]] = Field(..., title="Jobs")


class BuildRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(..., title="Self Face")
    model: Optional[str] = Field("gpt-6-luna", title="Model")
    oauth_only: Optional[bool] = Field(False, title="Oauth Only")
    sources: list[SourceRef] = Field(..., title="Sources")
    compile: Optional[bool] = Field(True, title="Compile")


class BuildStatusResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    job_id: str = Field(..., title="Job Id")
    status: str = Field(..., title="Status")
    media: Optional[list[str]] = Field([], title="Media")
    medium: Optional[str] = Field(None, title="Medium")
    progress: Optional[dict[str, Any]] = Field(None, title="Progress")
    report: Optional[dict[str, Any]] = Field(None, title="Report")
    face_id: Optional[str] = Field(None, title="Face Id")
    version_id: Optional[str] = Field(None, title="Version Id")
    error: Optional[str] = Field(None, title="Error")
    error_code: Optional[str] = Field(None, title="Error Code")


class CancelSubscriptionResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    canceled_at_period_end: bool = Field(..., title="Canceled At Period End")
    current_period_end: Optional[str] = Field(..., title="Current Period End")


class CardSetupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    make_default: Optional[bool] = Field(True, title="Make Default")


class ChangePasswordRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    current_password: str = Field(..., title="Current Password")
    new_password: str = Field(..., max_length=64, title="New Password")


class CheckoutResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    checkout_url: str = Field(..., title="Checkout Url")


class ChoicesOptionsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    state_id: str = Field(..., description="The state to write into.")
    into: str = Field(..., description="The premise these options are for.")
    kind: Optional[Literal["or", "and"]] = Field(
        "or",
        description="or: alternatives, one settles it; and: sub-goals that must all hold.",
    )
    options: list[Option] = Field(..., max_length=32, min_length=1)
    as_: Optional[str] = Field(
        None, alias="as", description="The writer, which a claim names."
    )


class ChoicesRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(..., title="Model")
    state: Optional[Union[str, dict[str, Any], list[Any]]] = Field(None, title="State")
    state_id: Optional[StateId] = Field(None, title="State Id")
    instructions: Optional[Union[str, dict[str, Any], list[Any]]] = Field(
        None, title="Instructions"
    )
    max_choices: Optional[int] = Field(8, ge=1, le=32, title="Max Choices")
    hint: Optional[dict[str, Optional[Union[str, dict[str, Any], list[Any]]]]] = Field(
        None, title="Hint"
    )
    depends_on: Optional[list[str]] = Field(None, title="Depends On")
    into: Optional[Into] = Field(None, title="Into")
    kind: Optional[str] = Field(None, title="Kind")
    premise: Optional[Premise] = Field(None, title="Premise")


class CompileDocumentEditRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: Optional[str] = Field(None, title="Label")
    content: Optional[str] = Field(None, title="Content")
    perspective: Optional[str] = Field(None, title="Perspective")
    medium: Optional[str] = Field(None, title="Medium")


class CompileDocumentPrepareResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    document_id: str = Field(..., title="Document Id")
    alias: str = Field(..., title="Alias")
    label: str = Field(..., title="Label")
    status: Optional[str] = Field("queued", title="Status")
    progress: Optional[float] = Field(0.0, title="Progress")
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
    document_id: str = Field(..., title="Document Id")
    alias: str = Field(..., title="Alias")
    label: str = Field(..., title="Label")
    source: str = Field(..., title="Source")
    version: int = Field(..., title="Version")
    content: str = Field(..., title="Content")
    token_count: int = Field(..., title="Token Count")
    tokens_used: int = Field(..., title="Tokens Used")
    tokens_limit: int = Field(..., title="Tokens Limit")
    synced: bool = Field(..., title="Synced")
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
    read_only: Optional[bool] = Field(False, title="Read Only")
    perspective: Optional[str] = Field("first-person", title="Perspective")
    created_at: AwareDatetime = Field(..., title="Created At")
    updated_at: AwareDatetime = Field(..., title="Updated At")
    medium: Optional[str] = Field(None, title="Medium")
    warnings: Optional[list[dict[str, Any]]] = Field(
        None,
        description="Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.",
        title="Warnings",
    )
    stall_reason: Optional[str] = Field(None, title="Stall Reason")
    error_code: Optional[str] = Field(None, title="Error Code")
    finishing: Optional[bool] = Field(False, title="Finishing")
    current_counts: Optional[list[int]] = Field(None, title="Current Counts")
    compilable: Optional[bool] = Field(True, title="Compilable")
    compile_blocked_reason: Optional[str] = Field(None, title="Compile Blocked Reason")
    word_count: Optional[int] = Field(None, title="Word Count")
    compile_min_words: Optional[int] = Field(None, title="Compile Min Words")
    style: Optional[dict[str, Any]] = Field(None, title="Style")
    status: str = Field(
        ...,
        description="One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,\n`paused`, `failed`.",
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
    alias: str = Field(..., title="Alias")
    label: Optional[str] = Field(None, title="Label")
    content: str = Field(..., title="Content")
    perspective: Optional[Literal["first-person", "third-person"]] = Field(
        "first-person", title="Perspective"
    )
    medium: Optional[str] = Field(None, title="Medium")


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
    role: str = Field(..., title="Role")
    content: str = Field(..., title="Content")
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
    id: str = Field(..., title="Id")
    alias: str = Field(..., title="Alias")
    label: Optional[str] = Field(None, title="Label")
    stall_reason: Optional[str] = Field(None, title="Stall Reason")
    error_code: Optional[str] = Field(None, title="Error Code")
    finishing: Optional[bool] = Field(False, title="Finishing")
    current_counts: Optional[list[int]] = Field(None, title="Current Counts")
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
    compilable: Optional[bool] = Field(True, title="Compilable")
    compile_blocked_reason: Optional[str] = Field(None, title="Compile Blocked Reason")
    word_count: Optional[int] = Field(None, title="Word Count")
    compile_min_words: Optional[int] = Field(None, title="Compile Min Words")
    status: str = Field(
        ...,
        description="One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,\n`paused`, `failed`.",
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
    thread_id: str = Field(..., title="Thread Id")
    label: str = Field(..., title="Label")
    alias: str = Field(..., title="Alias")
    source: str = Field(..., title="Source")
    messages: list[CompileMessageObject] = Field(..., title="Messages")
    message_count: int = Field(..., title="Message Count")
    messages_archived: int = Field(..., title="Messages Archived")
    synced: bool = Field(..., title="Synced")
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
    token_count: int = Field(..., title="Token Count")
    tokens_used: int = Field(..., title="Tokens Used")
    tokens_limit: int = Field(..., title="Tokens Limit")
    interviewer_billing_source: Optional[str] = Field(
        None, title="Interviewer Billing Source"
    )
    read_only: Optional[bool] = Field(False, title="Read Only")
    created_at: AwareDatetime = Field(..., title="Created At")
    updated_at: AwareDatetime = Field(..., title="Updated At")
    corpus_medium: Optional[str] = Field(None, title="Corpus Medium")
    medium: Optional[str] = Field(None, title="Medium")
    stall_reason: Optional[str] = Field(None, title="Stall Reason")
    finishing: Optional[bool] = Field(False, title="Finishing")
    current_counts: Optional[list[int]] = Field(None, title="Current Counts")
    compilable: Optional[bool] = Field(True, title="Compilable")
    compile_blocked_reason: Optional[str] = Field(None, title="Compile Blocked Reason")
    status: str = Field(
        ...,
        description="One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,\n`paused`, `failed`.",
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
    thread_id: str = Field(..., title="Thread Id")
    label: str = Field(..., title="Label")
    alias: str = Field(..., title="Alias")
    source: str = Field(..., title="Source")
    message_count: int = Field(..., title="Message Count")
    messages_archived: int = Field(..., title="Messages Archived")
    synced: bool = Field(..., title="Synced")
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
    token_count: int = Field(..., title="Token Count")
    user_token_count: int = Field(..., title="User Token Count")
    authored_message_count: Optional[int] = Field(0, title="Authored Message Count")
    tokens_used: int = Field(..., title="Tokens Used")
    tokens_limit: int = Field(..., title="Tokens Limit")
    read_only: Optional[bool] = Field(False, title="Read Only")
    created_at: AwareDatetime = Field(..., title="Created At")
    updated_at: AwareDatetime = Field(..., title="Updated At")
    stall_reason: Optional[str] = Field(None, title="Stall Reason")
    finishing: Optional[bool] = Field(False, title="Finishing")
    current_counts: Optional[list[int]] = Field(None, title="Current Counts")
    compilable: Optional[bool] = Field(True, title="Compilable")
    compile_blocked_reason: Optional[str] = Field(None, title="Compile Blocked Reason")
    style: Optional[dict[str, Any]] = Field(None, title="Style")
    corpus_medium: Optional[str] = Field(None, title="Corpus Medium")
    medium: Optional[str] = Field(None, title="Medium")
    status: str = Field(
        ...,
        description="One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,\n`paused`, `failed`.",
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
    thread_id: str = Field(..., title="Thread Id")
    status: Optional[str] = Field("queued", title="Status")
    progress: Optional[float] = Field(0.0, title="Progress")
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
    thread_id: str = Field(..., title="Thread Id")
    label: str = Field(..., title="Label")
    alias: str = Field(..., title="Alias")
    message: CompileMessageObject
    tokens_used: int = Field(..., title="Tokens Used")
    tokens_limit: int = Field(..., title="Tokens Limit")
    tokens_charged: Optional[int] = Field(0, title="Tokens Charged")
    interviewer_billing_source: Optional[str] = Field(
        None, title="Interviewer Billing Source"
    )
    read_only: Optional[bool] = Field(False, title="Read Only")
    compilable: Optional[bool] = Field(True, title="Compilable")
    compile_blocked_reason: Optional[str] = Field(None, title="Compile Blocked Reason")
    status: str = Field(
        ...,
        description="One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,\n`paused`, `failed`.",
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
    message: str = Field(..., title="Message")
    interviewer_billing_source: Optional[str] = Field(
        None, title="Interviewer Billing Source"
    )


class CompileThreadStartRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: str = Field(..., title="Label")
    alias: str = Field(..., title="Alias")
    interviewer_billing_source: Optional[str] = Field(
        None, title="Interviewer Billing Source"
    )


class ConnectedProvider(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    provider: str = Field(..., title="Provider")
    scope: Optional[str] = Field(..., title="Scope")
    connected_at: str = Field(..., title="Connected At")
    chatgpt_account_id: Optional[str] = Field(None, title="Chatgpt Account Id")
    chatgpt_plan_type: Optional[str] = Field(None, title="Chatgpt Plan Type")
    account_email: Optional[str] = Field(None, title="Account Email")


class CorpusDeleteResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    deleted: bool = Field(..., title="Deleted")
    alias: str = Field(..., title="Alias")
    medium: Optional[str] = Field(None, title="Medium")
    threads_deleted: int = Field(..., title="Threads Deleted")
    messages_deleted: int = Field(..., title="Messages Deleted")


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
    scopes: Optional[list[str]] = Field(["v1:*"], title="Scopes")
    budget_usd: Optional[BudgetUsd] = Field(
        None,
        description="Lifetime spend cap in USD. Omit for no cap.",
        title="Budget Usd",
    )
    allowed_face_ids: Optional[list[str]] = Field(None, title="Allowed Face Ids")
    allowed_llm_models: Optional[list[str]] = Field(None, title="Allowed Llm Models")


class CreateAPIKeyResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    key: str = Field(..., title="Key")
    id: str = Field(..., title="Id")
    name: Optional[str] = Field(..., title="Name")
    created_at: AwareDatetime = Field(..., title="Created At")
    expires_at: Optional[AwareDatetime] = Field(..., title="Expires At")
    key_prefix: str = Field(..., title="Key Prefix")
    budget_usd: Optional[float] = Field(..., title="Budget Usd")
    spent_usd: float = Field(..., title="Spent Usd")
    allowed_face_ids: Optional[list[str]] = Field(..., title="Allowed Face Ids")
    allowed_llm_models: Optional[list[str]] = Field(..., title="Allowed Llm Models")


class CreateFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: str = Field(..., title="Name")
    alias: str = Field(..., title="Alias")
    specialty: Optional[str] = Field(None, title="Specialty")
    description: Optional[str] = Field(None, title="Description")
    basic_facts: Optional[dict[str, Any]] = Field({}, title="Basic Facts")
    default_tools: Optional[list[str]] = Field([], title="Default Tools")
    default_model: Optional[str] = Field(None, title="Default Model")
    formula: Optional[str] = Field(None, title="Formula")
    profile_addendum: Optional[str] = Field(None, title="Profile Addendum")


class CreateGroupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: str = Field(..., title="Name")
    description: Optional[str] = Field(None, title="Description")
    protocol: Optional[str] = Field(None, title="Protocol")


class DecisionQuestion(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["noul", "choice", "score"] = Field(..., title="Type")
    instructions: Union[str, dict[str, Any], list[Any]] = Field(
        ..., title="Instructions"
    )
    criteria: Optional[
        Union[
            dict[str, Optional[Union[str, dict[str, Any], list[Any]]]],
            list[Union[str, dict[str, Any], list[Any]]],
        ]
    ] = Field(None, title="Criteria")


class DecisionUsage(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    input_tokens: int = Field(..., title="Input Tokens")
    output_tokens: int = Field(..., title="Output Tokens")
    input_tokens_details: Optional[dict[str, Any]] = Field(
        None, title="Input Tokens Details"
    )
    output_tokens_details: Optional[dict[str, Any]] = Field(
        None, title="Output Tokens Details"
    )
    total_tokens: Optional[int] = Field(None, title="Total Tokens")


class DecisionsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(..., min_length=1, title="Model")
    state: Union[str, dict[str, Any], list[Any]] = Field(..., title="State")
    questions: Optional[dict[str, DecisionQuestion]] = Field(
        None, max_length=32, title="Questions"
    )


class DetailedError(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    code: str = Field(..., title="Code")
    message: str = Field(..., title="Message")
    details: Optional[dict[str, Any]] = Field(None, title="Details")


class DeviceCancelRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    device_auth_id: str = Field(..., title="Device Auth Id")


class DevicePollRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    device_auth_id: str = Field(..., title="Device Auth Id")


class DevicePollResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    status: str = Field(..., title="Status")
    retry_after: Optional[int] = Field(None, title="Retry After")
    chatgpt_account_id: Optional[str] = Field(None, title="Chatgpt Account Id")
    chatgpt_plan_type: Optional[str] = Field(None, title="Chatgpt Plan Type")
    account_email: Optional[str] = Field(None, title="Account Email")


class DeviceStartResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    device_auth_id: str = Field(..., title="Device Auth Id")
    user_code: str = Field(..., title="User Code")
    verification_uri: str = Field(..., title="Verification Uri")
    interval: int = Field(..., title="Interval")
    expires_at: str = Field(..., title="Expires At")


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
    alias: str = Field(..., title="Alias")
    owned_by: Optional[str] = Field(None, title="Owned By")
    current_version: Optional[int] = Field(None, title="Current Version")
    versions: list[FaceAvatarVersion] = Field(..., title="Versions")


class FaceAvatarSaveResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    version: int = Field(..., title="Version")
    stale: Optional[bool] = Field(False, title="Stale")
    etag: str = Field(..., title="Etag")
    rows: int = Field(..., title="Rows")
    cols: int = Field(..., title="Cols")
    bytes: int = Field(..., title="Bytes")
    seed: Optional[int] = Field(None, title="Seed")
    created_at: Optional[str] = Field(None, title="Created At")
    alias: str = Field(..., title="Alias")
    url: str = Field(..., title="Url")
    current_url: str = Field(..., title="Current Url")
    amount_charged_usd: float = Field(..., title="Amount Charged Usd")


class FaceAvatarUploadResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., title="Alias")
    source: Optional[str] = Field("uploaded", title="Source")
    cols: int = Field(..., title="Cols")
    rows: int = Field(..., title="Rows")
    source_width: Optional[int] = Field(None, title="Source Width")
    source_height: Optional[int] = Field(None, title="Source Height")
    replaced: bool = Field(..., title="Replaced")
    url: str = Field(..., title="Url")


class FaceAvatarVersion(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    version: int = Field(..., title="Version")
    stale: Optional[bool] = Field(False, title="Stale")
    etag: str = Field(..., title="Etag")
    rows: int = Field(..., title="Rows")
    cols: int = Field(..., title="Cols")
    bytes: int = Field(..., title="Bytes")
    seed: Optional[int] = Field(None, title="Seed")
    created_at: Optional[str] = Field(None, title="Created At")


class FaceGroupItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., title="Id")
    name: str = Field(..., title="Name")


class FaceGroupsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    groups: list[FaceGroupItem] = Field(..., title="Groups")


class FaceListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", title="Object")
    data: list[FaceObject] = Field(..., title="Data")
    next_cursor: Optional[str] = Field(None, title="Next Cursor")
    has_more: Optional[bool] = Field(False, title="Has More")


class FaceObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., title="Alias")
    uid: Optional[str] = Field(None, title="Uid")
    object: Optional[str] = Field("face", title="Object")
    created: int = Field(..., title="Created")
    owned_by: str = Field(..., title="Owned By")
    name: Optional[str] = Field(None, title="Name")
    specialty: Optional[str] = Field(None, title="Specialty")
    description: Optional[str] = Field(None, title="Description")
    fit: Optional[float] = Field(None, title="Fit")
    basic_facts: Optional[dict[str, Any]] = Field(None, title="Basic Facts")
    default_tools: Optional[list[str]] = Field(None, title="Default Tools")
    default_model: Optional[str] = Field(None, title="Default Model")
    formula: Optional[str] = Field(None, title="Formula")
    profile_addendum: Optional[str] = Field(None, title="Profile Addendum")
    published: Optional[bool] = Field(None, title="Published")
    via: Optional[list[str]] = Field(None, title="Via")
    shared_with: Optional[list[str]] = Field(None, title="Shared With")
    read_only: Optional[bool] = Field(None, title="Read Only")
    warnings: Optional[list[str]] = Field(None, title="Warnings")
    fidelity: Optional[float] = Field(None, title="Fidelity")
    fidelity_at: Optional[str] = Field(None, title="Fidelity At")
    fidelity_competitor: Optional[str] = Field(None, title="Fidelity Competitor")
    tags: Optional[list[str]] = Field(None, title="Tags")
    groups: Optional[list[FaceGroupItem]] = Field(None, title="Groups")
    component_counts: Optional[list[int]] = Field(None, title="Component Counts")
    compiled: Optional[bool] = Field(None, title="Compiled")
    avatar_status: Optional[str] = Field(None, title="Avatar Status")
    avatar_version: Optional[int] = Field(None, title="Avatar Version")
    avatar_uploaded: Optional[bool] = Field(None, title="Avatar Uploaded")
    owner_followed: Optional[bool] = Field(None, title="Owner Followed")
    owner_avatar: Optional[bool] = Field(None, title="Owner Avatar")
    usage: Optional[dict[str, int]] = Field(None, title="Usage")
    updated_at: Optional[str] = Field(None, title="Updated At")
    compile_tokens_synced: Optional[int] = Field(None, title="Compile Tokens Synced")
    last_synced_at: Optional[str] = Field(None, title="Last Synced At")
    styles: list[str] = Field(
        ...,
        description='The media this face has a built style in, for `"style": "<medium>"` on chat. An empty list when it has none.',
        title="Styles",
    )


class FidelityChoiceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    pick: Literal["a", "b"] = Field(..., title="Pick")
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
        description="The model the face answers on. Defaults to the face's own default model.",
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
    following: Optional[int] = Field(0, title="Following")
    followers: Optional[int] = Field(None, title="Followers")


class FollowResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("follow", title="Object")
    username: str = Field(..., title="Username")
    is_following: bool = Field(..., title="Is Following")
    counts: Optional[FollowCounts] = Field({"following": 0}, validate_default=True)


class ForgotPasswordRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    email: str = Field(..., title="Email")


class Group(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., title="Id")
    name: str = Field(..., title="Name")
    tags: Optional[list[str]] = Field(None, title="Tags")
    description: Optional[str] = Field(None, title="Description")
    protocol: Optional[str] = Field(None, title="Protocol")
    member_count: Optional[int] = Field(None, title="Member Count")
    kind: Optional[str] = Field(None, title="Kind")
    created_at: Optional[str] = Field(None, title="Created At")
    updated_at: Optional[str] = Field(None, title="Updated At")


class GroupListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", title="Object")
    data: list[Group] = Field(..., title="Data")


class GroupMember(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    iam_id: str = Field(..., title="Iam Id")
    alias: Optional[str] = Field(None, title="Alias")
    reachable: Optional[bool] = Field(True, title="Reachable")
    unreachable_reason: Optional[str] = Field(None, title="Unreachable Reason")


class GroupMembersResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", title="Object")
    data: list[GroupMember] = Field(..., title="Data")


class HTTPValidationError(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    detail: Optional[list[ValidationError]] = Field(None, title="Detail")


class ImportRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    url: str = Field(..., title="Url")
    type: Optional[str] = Field("document", title="Type")
    perspective: Optional[str] = Field("third-person", title="Perspective")
    face_speaker: Optional[str] = Field(None, title="Face Speaker")
    medium: Optional[str] = Field(None, title="Medium")


class Into(RootModel[str]):
    root: str = Field(..., max_length=200, min_length=1, title="Into")


class InvoiceItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., title="Id")
    date: str = Field(..., title="Date")
    amount_usd: float = Field(..., title="Amount Usd")
    status: str = Field(..., title="Status")
    type: str = Field(..., title="Type")
    receipt_url: Optional[str] = Field(..., title="Receipt Url")
    description: Optional[str] = Field(..., title="Description")


class LLMCostRow(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    llm_model: str = Field(..., title="Llm Model")
    lab: Optional[str] = Field(None, title="Lab")
    input_cost_per_million: float = Field(..., title="Input Cost Per Million")
    output_cost_per_million: float = Field(..., title="Output Cost Per Million")
    markup_rate: Optional[float] = Field(0.0, title="Markup Rate")
    prices_include_markup: Optional[bool] = Field(False, title="Prices Include Markup")
    billing_unit: Optional[str] = Field(None, title="Billing Unit")
    unit_cost_usd: Optional[float] = Field(None, title="Unit Cost Usd")
    billing_applies_to: Optional[str] = Field(None, title="Billing Applies To")
    user_input_tokens: int = Field(..., title="User Input Tokens")
    user_output_tokens: int = Field(..., title="User Output Tokens")
    user_total_cost_usd: float = Field(..., title="User Total Cost Usd")
    user_request_count: int = Field(..., title="User Request Count")


class LockFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    read_only: bool = Field(..., title="Read Only")


class LockFaceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., title="Alias")
    read_only: bool = Field(..., title="Read Only")
    affected: Optional[list[str]] = Field([], title="Affected")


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
    password: str = Field(..., title="Password")


class LoginResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )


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


class MediumListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", title="Object")
    data: list[MediumObject] = Field(..., title="Data")


class MediumObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("medium", title="Object")
    name: str = Field(..., title="Name")
    description: str = Field(..., title="Description")
    subcategories: list[str] = Field(..., title="Subcategories")


class ModelStatsEntry(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    compile_tokens_used: int = Field(..., title="Compile Tokens Used")
    compile_tokens_synced: int = Field(..., title="Compile Tokens Synced")
    compile_quota_reset_at: Optional[str] = Field(..., title="Compile Quota Reset At")
    last_synced_at: Optional[str] = Field(..., title="Last Synced At")
    chat_input_tokens: int = Field(..., title="Chat Input Tokens")
    chat_output_tokens: int = Field(..., title="Chat Output Tokens")
    chat_total_cost_usd: float = Field(..., title="Chat Total Cost Usd")
    component_counts: Optional[list[int]] = Field(None, title="Component Counts")
    compiled: Optional[bool] = Field(None, title="Compiled")
    avatar_status: Optional[str] = Field(None, title="Avatar Status")
    avatar_version: Optional[int] = Field(None, title="Avatar Version")
    avatar_uploaded: Optional[bool] = Field(None, title="Avatar Uploaded")
    usage: Optional[dict[str, int]] = Field(None, title="Usage")
    updated_at: Optional[str] = Field(None, title="Updated At")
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


class OpenAIChoiceOption(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    value: str = Field(..., title="Value")
    description: Optional[str] = Field(None, title="Description")


class OpenAIDecisionAnswer(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["predicate", "choice", "score", "refusal"] = Field(..., title="Type")
    name: str = Field(..., title="Name")
    probability: Optional[float] = Field(None, title="Probability")
    choice: Optional[str] = Field(None, title="Choice")
    score: Optional[float] = Field(None, title="Score")
    confidence: Optional[float] = Field(None, title="Confidence")
    probabilities: Optional[list[OpenAIDecisionProbability]] = Field(
        None, title="Probabilities"
    )
    refusal: Optional[str] = Field(None, title="Refusal")


class OpenAIDecisionCause(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: str = Field(..., title="Name")
    cause: Optional[str] = Field(None, title="Cause")


class OpenAIDecisionProbability(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    value: Union[str, int] = Field(..., title="Value")
    label: Optional[str] = Field(None, title="Label")
    probability: float = Field(..., title="Probability")


class OpenAIDecisionQuestion(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["predicate", "choice", "score"] = Field(..., title="Type")
    name: str = Field(..., title="Name")
    instructions: Union[str, list[OpenAIInputText]] = Field(..., title="Instructions")
    choices: Optional[list[OpenAIChoiceOption]] = Field(None, title="Choices")
    levels: Optional[list[OpenAIScoreLevel]] = Field(None, title="Levels")


class OpenAIDecisionsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(..., title="Model")
    input: Union[str, list[Union[OpenAIInputMessage, dict[str, Any]]]] = Field(
        ..., title="Input"
    )
    questions: Optional[list[Union[OpenAIDecisionQuestion, dict[str, Any]]]] = Field(
        None, title="Questions"
    )
    prompt_cache_key: Optional[str] = Field(
        None, description="gpt-6-luna only: passed to OpenAI", title="Prompt Cache Key"
    )
    prompt_cache_options: Optional[dict[str, Any]] = Field(
        None,
        description="gpt-6-luna only: passed to OpenAI",
        title="Prompt Cache Options",
    )
    safety_identifier: Optional[str] = Field(
        None, description="gpt-6-luna only: passed to OpenAI", title="Safety Identifier"
    )


class OpenAIDecisionsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: Optional[str] = Field(None, title="Id")
    object: Literal["decision"] = Field("decision", title="Object")
    model: str = Field(..., title="Model")
    answers: Optional[list[OpenAIDecisionAnswer]] = Field(None, title="Answers")
    cause: Optional[str] = Field(None, title="Cause")
    causes: Optional[list[OpenAIDecisionCause]] = Field(None, title="Causes")
    usage: DecisionUsage
    answered_by: Optional[str] = Field(None, title="Answered By")
    fallback: Optional[dict[str, str]] = Field(None, title="Fallback")


class OpenAIInputMessage(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    role: Literal["user"] = Field("user", title="Role")
    content: Union[str, list[OpenAIInputText]] = Field(..., title="Content")


class OpenAIInputText(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["input_text"] = Field(..., title="Type")
    text: str = Field(..., title="Text")


class OpenAIScoreLevel(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: str = Field(..., title="Label")
    description: Optional[str] = Field(None, title="Description")


class Option(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: str
    description: Optional[str] = Field(None, max_length=4000)


class PaymentMethodItem(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., title="Id")
    brand: Optional[str] = Field(..., title="Brand")
    last4: Optional[str] = Field(..., title="Last4")
    exp_month: Optional[int] = Field(..., title="Exp Month")
    exp_year: Optional[int] = Field(..., title="Exp Year")
    is_default: bool = Field(..., title="Is Default")


class PaymentMethodsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    default_payment_method: Optional[str] = Field(..., title="Default Payment Method")
    payment_methods: list[PaymentMethodItem] = Field(..., title="Payment Methods")


class PlanChangeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    plan: str = Field(..., title="Plan")
    previous_plan: str = Field(..., title="Previous Plan")
    status: str = Field(..., title="Status")


class Premise(RootModel[str]):
    root: str = Field(..., max_length=200, min_length=1, title="Premise")


class PublishFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    published: bool = Field(..., title="Published")


class PublishFaceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., title="Alias")
    published: bool = Field(..., title="Published")
    handle: Optional[str] = Field(None, title="Handle")


class PurgeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    deleted: bool = Field(..., title="Deleted")
    self_face: str = Field(..., title="Self Face")
    versions_deleted: int = Field(..., title="Versions Deleted")
    build_jobs_deleted: int = Field(..., title="Build Jobs Deleted")
    medium: Optional[str] = Field(None, title="Medium")
    scoped: Optional[bool] = Field(False, title="Scoped")


class ReactivateSubscriptionResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    cancel_at_period_end: bool = Field(..., title="Cancel At Period End")
    current_period_end: Optional[str] = Field(..., title="Current Period End")


class RegisterEmailRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(None, title="Name")
    email: str = Field(..., title="Email")
    password: str = Field(..., title="Password")
    username: str = Field(..., title="Username")
    source: Optional[str] = Field(None, title="Source")


class RegisterResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )


class ReplaceFaceGroupsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    group_ids: list[str] = Field(..., title="Group Ids")


class ResetPasswordRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    token: str = Field(..., title="Token")
    new_password: str = Field(..., max_length=64, title="New Password")


class RevertResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(..., title="Self Face")
    medium: Optional[str] = Field(None, title="Medium")
    from_version: int = Field(..., title="From Version")
    to_version: int = Field(..., title="To Version")


class RunList(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    runs: list[RunStatus] = Field(..., title="Runs")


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
    run_id: str = Field(..., title="Run Id")
    self_face: str = Field(..., title="Self Face")
    status: str = Field(
        ..., description="One of queued, running, done or failed.", title="Status"
    )
    model: str = Field(..., title="Model")
    reference_model: str = Field(..., title="Reference Model")
    progress: Optional[dict[str, Any]] = Field(None, title="Progress")
    result: Optional[dict[str, Any]] = Field(None, title="Result")
    error: Optional[str] = Field(None, title="Error")
    created_at: Optional[str] = Field(None, title="Created At")


class SetTagsRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    tags: list[str] = Field(..., title="Tags")


class SetThreadMessagesRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    messages: list[ThreadMessageInput] = Field(..., title="Messages")


class ShareFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    shared_with: list[str] = Field(..., title="Shared With")


class ShareFaceResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    alias: str = Field(..., title="Alias")
    shared_with: list[str] = Field(..., title="Shared With")
    handle: Optional[str] = Field(None, title="Handle")


class SourceRef(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., title="Id")
    medium: Optional[str] = Field(None, title="Medium")
    source_type: Optional[str] = Field(
        "thread",
        description="`thread` (the default) or `document`.",
        title="Source Type",
    )


class StandardResponseDictStrStr(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(..., title="Success")
    messages: Optional[list[str]] = Field([], title="Messages")
    data: Optional[dict[str, str]] = Field(None, title="Data")
    error: Optional[Union[str, DetailedError]] = Field(None, title="Error")
    meta: Optional[dict[str, Any]] = Field(None, title="Meta")


class StandardResponseLoginResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(..., title="Success")
    messages: Optional[list[str]] = Field([], title="Messages")
    data: Optional[LoginResponse] = None
    error: Optional[Union[str, DetailedError]] = Field(None, title="Error")
    meta: Optional[dict[str, Any]] = Field(None, title="Meta")


class StandardResponseMeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(..., title="Success")
    messages: Optional[list[str]] = Field([], title="Messages")
    data: Optional[MeResponse] = None
    error: Optional[Union[str, DetailedError]] = Field(None, title="Error")
    meta: Optional[dict[str, Any]] = Field(None, title="Meta")


class StandardResponseRegisterResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(..., title="Success")
    messages: Optional[list[str]] = Field([], title="Messages")
    data: Optional[RegisterResponse] = None
    error: Optional[Union[str, DetailedError]] = Field(None, title="Error")
    meta: Optional[dict[str, Any]] = Field(None, title="Meta")


class StateId(RootModel[str]):
    root: str = Field(..., max_length=64, min_length=1, title="State Id")


class SubscriptionResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    plan: str = Field(..., title="Plan")
    status: str = Field(..., title="Status")
    face_count: int = Field(..., title="Face Count")
    face_limit: Optional[int] = Field(..., title="Face Limit")
    current_period_end: Optional[str] = Field(..., title="Current Period End")
    is_active: bool = Field(..., title="Is Active")
    cancel_at_period_end: Optional[bool] = Field(False, title="Cancel At Period End")
    allowances: Optional[dict[str, dict[str, Any]]] = Field(None, title="Allowances")
    rates: Optional[dict[str, Any]] = Field(None, title="Rates")


class SupportedModelListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", title="Object")
    data: list[SupportedModelObject] = Field(..., title="Data")


class SupportedModelObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    id: str = Field(..., title="Id")
    object: Optional[str] = Field("model", title="Object")
    provider: str = Field(..., title="Provider")
    owned_by: Optional[str] = Field("", title="Owned By")
    endpoint: Optional[str] = Field("/v1/chat/completions", title="Endpoint")
    endpoints: Optional[list[str]] = Field(None, title="Endpoints")
    kind: Optional[str] = Field("chat", title="Kind")
    layer: Optional[str] = Field("downstream", title="Layer")
    steering: Optional[dict[str, Any]] = Field(None, title="Steering")
    codex_eligible: Optional[bool] = Field(False, title="Codex Eligible")
    input_cost_per_million_tokens: Optional[float] = Field(
        None, title="Input Cost Per Million Tokens"
    )
    cached_input_cost_per_million_tokens: Optional[float] = Field(
        None, title="Cached Input Cost Per Million Tokens"
    )
    cache_write_cost_per_million_tokens: Optional[float] = Field(
        None, title="Cache Write Cost Per Million Tokens"
    )
    output_cost_per_million_tokens: Optional[float] = Field(
        None, title="Output Cost Per Million Tokens"
    )
    billing_unit: Optional[str] = Field(None, title="Billing Unit")
    unit_cost_usd: Optional[float] = Field(None, title="Unit Cost Usd")
    billing_applies_to: Optional[str] = Field(None, title="Billing Applies To")
    added_tokens_per_request: Optional[int] = Field(
        None, title="Added Tokens Per Request"
    )
    markup_applies: Optional[bool] = Field(None, title="Markup Applies")
    token_basis: Optional[str] = Field(None, title="Token Basis")
    included_tokens_per_month: Optional[dict[str, int]] = Field(
        None, title="Included Tokens Per Month"
    )
    rush_input_cost_per_million_tokens: Optional[float] = Field(
        None, title="Rush Input Cost Per Million Tokens"
    )
    max_input_tokens: Optional[int] = Field(None, title="Max Input Tokens")
    max_request_tokens_with_face: Optional[int] = Field(
        None, title="Max Request Tokens With Face"
    )


class SystemOneAnswer(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    type: Literal["noul", "choice", "score"] = Field(..., title="Type")
    noul: Optional[float] = Field(None, title="Noul")
    choice: Optional[str] = Field(None, title="Choice")
    score: Optional[float] = Field(None, title="Score")
    confidence: Optional[float] = Field(None, title="Confidence")
    probabilities: Optional[dict[str, float]] = Field(None, title="Probabilities")


class SystemOneResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    model: str = Field(..., title="Model")
    answers: Optional[dict[str, SystemOneAnswer]] = Field(None, title="Answers")
    cause: Optional[str] = Field(None, title="Cause")
    causes: Optional[dict[str, str]] = Field(None, title="Causes")
    usage: DecisionUsage
    answered_by: Optional[str] = Field(None, title="Answered By")
    fallback: Optional[dict[str, str]] = Field(None, title="Fallback")


class TagsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    tags: list[str] = Field(..., title="Tags")


class ThreadMessageInput(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    role: Literal["user", "assistant"] = Field(..., title="Role")
    content: str = Field(..., title="Content")
    name: Optional[str] = Field(
        None,
        description="Speaker label, e.g. the person's name in a multi-party transcript. Optional.",
        title="Name",
    )


class TopupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    amount_usd: float = Field(..., title="Amount Usd")
    allow_duplicate: Optional[bool] = Field(False, title="Allow Duplicate")
    payment_method_id: Optional[str] = Field(None, title="Payment Method Id")


class TopupResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    success: bool = Field(..., title="Success")
    new_balance_usd: float = Field(..., title="New Balance Usd")
    frozen: bool = Field(..., title="Frozen")


class TranscribeResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    text: str = Field(..., title="Text")
    duration_seconds: float = Field(..., title="Duration Seconds")
    has_speakers: bool = Field(..., title="Has Speakers")
    speakers: list[Any] = Field(..., title="Speakers")
    utterances: list[UtteranceObject] = Field(..., title="Utterances")
    amount_charged_usd: float = Field(..., title="Amount Charged Usd")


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
    reset_spent: Optional[bool] = Field(False, title="Reset Spent")
    allowed_face_ids: Optional[list[str]] = Field(None, title="Allowed Face Ids")
    allowed_llm_models: Optional[list[str]] = Field(None, title="Allowed Llm Models")
    clear_iam_allowlist: Optional[bool] = Field(False, title="Clear Iam Allowlist")
    clear_llm_allowlist: Optional[bool] = Field(False, title="Clear Llm Allowlist")
    clear_budget: Optional[bool] = Field(False, title="Clear Budget")


class UpdateFaceRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(None, title="Name")
    specialty: Optional[str] = Field(None, title="Specialty")
    description: Optional[str] = Field(None, title="Description")
    basic_facts: Optional[dict[str, Any]] = Field(None, title="Basic Facts")
    default_tools: Optional[list[str]] = Field(None, title="Default Tools")
    default_model: Optional[str] = Field(None, title="Default Model")
    formula: Optional[str] = Field(None, title="Formula")
    profile_addendum: Optional[str] = Field(None, title="Profile Addendum")


class UpdateGroupRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    name: Optional[str] = Field(None, title="Name")
    description: Optional[str] = Field(None, title="Description")
    protocol: Optional[str] = Field(None, title="Protocol")


class UpdateMeRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    current_password: str = Field(..., title="Current Password")
    username: Optional[str] = Field(
        None,
        description="Ignored when it equals the current username; any other value is refused, a username can't be changed.",
        title="Username",
    )
    email: Optional[str] = Field(None, title="Email")


class UpdateThreadRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    label: Optional[str] = Field(None, title="Label")
    medium: Optional[str] = Field(None, title="Medium")


class UploadDocumentResult(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    rush_premium_usd: Optional[float] = Field(
        None,
        description="While this compile is queued for its scheduled start: what a rush would cost you now, in USD, paid from credit (the difference from the standard rate when your plan covers the compile, the whole rush price when it is paid as you go). Null once it has started, when it is already a rush, or when there is no scheduled start.",
        title="Rush Premium Usd",
    )
    document_id: str = Field(..., title="Document Id")
    alias: str = Field(..., title="Alias")
    label: str = Field(..., title="Label")
    source: str = Field(..., title="Source")
    version: int = Field(..., title="Version")
    content: str = Field(..., title="Content")
    token_count: int = Field(..., title="Token Count")
    tokens_used: int = Field(..., title="Tokens Used")
    tokens_limit: int = Field(..., title="Tokens Limit")
    synced: bool = Field(..., title="Synced")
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
    read_only: Optional[bool] = Field(False, title="Read Only")
    perspective: Optional[str] = Field("first-person", title="Perspective")
    created_at: AwareDatetime = Field(..., title="Created At")
    updated_at: AwareDatetime = Field(..., title="Updated At")
    medium: Optional[str] = Field(None, title="Medium")
    warnings: Optional[list[dict[str, Any]]] = Field(
        None,
        description="Advice about the text just saved, as `{code, message}` entries. Empty when there is nothing to report.",
        title="Warnings",
    )
    stall_reason: Optional[str] = Field(None, title="Stall Reason")
    error_code: Optional[str] = Field(None, title="Error Code")
    finishing: Optional[bool] = Field(False, title="Finishing")
    current_counts: Optional[list[int]] = Field(None, title="Current Counts")
    compilable: Optional[bool] = Field(True, title="Compilable")
    compile_blocked_reason: Optional[str] = Field(None, title="Compile Blocked Reason")
    word_count: Optional[int] = Field(None, title="Word Count")
    compile_min_words: Optional[int] = Field(None, title="Compile Min Words")
    style: Optional[dict[str, Any]] = Field(None, title="Style")
    type: Optional[str] = Field("document", title="Type")
    status: str = Field(
        ...,
        description="One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,\n`paused`, `failed`.",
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
    thread_id: str = Field(..., title="Thread Id")
    label: str = Field(..., title="Label")
    alias: str = Field(..., title="Alias")
    source: str = Field(..., title="Source")
    messages: list[CompileMessageObject] = Field(..., title="Messages")
    message_count: int = Field(..., title="Message Count")
    messages_archived: int = Field(..., title="Messages Archived")
    synced: bool = Field(..., title="Synced")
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
    token_count: int = Field(..., title="Token Count")
    tokens_used: int = Field(..., title="Tokens Used")
    tokens_limit: int = Field(..., title="Tokens Limit")
    interviewer_billing_source: Optional[str] = Field(
        None, title="Interviewer Billing Source"
    )
    read_only: Optional[bool] = Field(False, title="Read Only")
    created_at: AwareDatetime = Field(..., title="Created At")
    updated_at: AwareDatetime = Field(..., title="Updated At")
    corpus_medium: Optional[str] = Field(None, title="Corpus Medium")
    medium: Optional[str] = Field(None, title="Medium")
    stall_reason: Optional[str] = Field(None, title="Stall Reason")
    finishing: Optional[bool] = Field(False, title="Finishing")
    current_counts: Optional[list[int]] = Field(None, title="Current Counts")
    compilable: Optional[bool] = Field(True, title="Compilable")
    compile_blocked_reason: Optional[str] = Field(None, title="Compile Blocked Reason")
    type: Optional[str] = Field("thread", title="Type")
    warning_count: Optional[int] = Field(0, title="Warning Count")
    warnings: Optional[list[dict[str, Any]]] = Field([], title="Warnings")
    status: str = Field(
        ...,
        description="One of `not_compiled`, `transcribing`, `queued`, `compiling`, `compiled`,\n`paused`, `failed`.",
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
    rows: list[UsageRow] = Field(..., title="Rows")
    totals: UsageRow


class UsageRow(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    group_key: str = Field(..., title="Group Key")
    group_label: str = Field(..., title="Group Label")
    input_tokens: Optional[int] = Field(..., title="Input Tokens")
    output_tokens: Optional[int] = Field(..., title="Output Tokens")
    provider_cost_usd: float = Field(..., title="Provider Cost Usd")
    markup_usd: float = Field(..., title="Markup Usd")
    total_cost_usd: float = Field(..., title="Total Cost Usd")
    request_count: int = Field(..., title="Request Count")


class UserCard(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("user", title="Object")
    username: str = Field(..., title="Username")
    name: Optional[str] = Field(None, title="Name")
    description: Optional[str] = Field(None, title="Description")
    created: Optional[int] = Field(None, title="Created")
    is_following: Optional[bool] = Field(None, title="Is Following")


class UserDetail(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("user", title="Object")
    username: str = Field(..., title="Username")
    name: Optional[str] = Field(None, title="Name")
    description: Optional[str] = Field(None, title="Description")
    created: Optional[int] = Field(None, title="Created")
    is_following: Optional[bool] = Field(None, title="Is Following")
    counts: Optional[FollowCounts] = Field({"following": 0}, validate_default=True)


class UserListResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    object: Optional[str] = Field("list", title="Object")
    data: list[UserCard] = Field(..., title="Data")
    counts: Optional[FollowCounts] = Field({"following": 0}, validate_default=True)
    next_cursor: Optional[str] = Field(None, title="Next Cursor")
    has_more: Optional[bool] = Field(False, title="Has More")


class UserPreferencesPatchRequest(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    api_fallback: Optional[bool] = Field(None, title="Api Fallback")
    default_model: Optional[str] = Field(None, title="Default Model")
    auto_style: Optional[str] = Field(None, title="Auto Style")
    auto_style_thresholds: Optional[dict[str, Optional[int]]] = Field(
        None, title="Auto Style Thresholds"
    )


class UserPreferencesResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    api_fallback: bool = Field(..., title="Api Fallback")
    default_model: Optional[str] = Field(None, title="Default Model")
    auto_style: Optional[bool] = Field(False, title="Auto Style")
    auto_style_setting: Optional[str] = Field(None, title="Auto Style Setting")
    auto_style_thresholds: Optional[dict[str, int]] = Field(
        {}, title="Auto Style Thresholds"
    )


class UtteranceObject(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    speaker: str = Field(..., title="Speaker")
    text: str = Field(..., title="Text")


class ValidationError(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    loc: list[Union[str, int]] = Field(..., title="Location")
    msg: str = Field(..., title="Message")
    type: str = Field(..., title="Error Type")
    input: Optional[Any] = Field(None, title="Input")
    ctx: Optional[dict[str, Any]] = Field(None, title="Context")


class VersionInfo(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    version: int = Field(..., title="Version")
    medium: Optional[str] = Field(None, title="Medium")
    active: bool = Field(..., title="Active")
    can_revert: Optional[bool] = Field(False, title="Can Revert")
    model: Optional[str] = Field(None, title="Model")
    created_at: Optional[str] = Field(None, title="Created At")
    sources_printed: Optional[int] = Field(None, title="Sources Printed")
    job_id: Optional[str] = Field(None, title="Job Id")


class VersionsResponse(BaseModel):
    model_config = ConfigDict(
        extra="allow",
    )
    self_face: str = Field(..., title="Self Face")
    versions: list[VersionInfo] = Field(..., title="Versions")
