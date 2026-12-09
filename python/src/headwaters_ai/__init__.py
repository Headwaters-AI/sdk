"""The Headwaters Python SDK.

    from headwaters_ai import Headwaters

    hw = Headwaters()  # the key from HEADWATERS_API_KEY
    s = hw.states.create(goal="Find why churn jumped in October")
"""

from . import types
from ._async import AsyncCore, AsyncHeadwaters, AsyncPager, AsyncStream
from ._causal import MAX_KEYS, MAX_QUERY_CHARS, NO_PARTS, check_causal_state, check_key, key_problem, parse_causal_state_header
from ._errors import (
    MAX_RATE_LIMIT_WAIT_S,
    MAX_WARM_UP_WAIT_S,
    CompileStopped,
    CompileWaitTimeout,
    HeadwatersError,
    error_from_body,
    held_error,
    parse_retry_after,
    rate_limit_wait,
    readable_detail,
    refusal_hint,
    stream_error_of,
)
from ._model import CHOICES_DECODER, DEFAULT_MAESTRO, MAESTROS, ParsedModel, as_face, composite, maestro_model, model, parse_model
from ._progress import CompileProgress, compile_status_of
from ._shared import DEFAULT_BASE_URL, DEFAULT_MAX_RETRIES, DEFAULT_TIMEOUT, RequestOptions, ServerSentEvent, SSEDecoder, seg
from ._sync import Core, Headwaters, Pager, Stream
from ._texts import DEFAULT_MAX_CALLS
from ._version import __version__

__all__ = [
    "Headwaters",
    "MAX_KEYS",
    "MAX_QUERY_CHARS",
    "NO_PARTS",
    "check_causal_state",
    "check_key",
    "key_problem",
    "parse_causal_state_header",
    "AsyncHeadwaters",
    "HeadwatersError",
    "CompileStopped",
    "CompileWaitTimeout",
    "Core",
    "AsyncCore",
    "Stream",
    "AsyncStream",
    "Pager",
    "AsyncPager",
    "RequestOptions",
    "ServerSentEvent",
    "SSEDecoder",
    "CompileProgress",
    "ParsedModel",
    "types",
    "seg",
    "as_face",
    "composite",
    "model",
    "maestro_model",
    "parse_model",
    "compile_status_of",
    "error_from_body",
    "held_error",
    "parse_retry_after",
    "rate_limit_wait",
    "readable_detail",
    "refusal_hint",
    "stream_error_of",
    "CHOICES_DECODER",
    "DEFAULT_MAESTRO",
    "MAESTROS",
    "DEFAULT_BASE_URL",
    "DEFAULT_MAX_CALLS",
    "DEFAULT_MAX_RETRIES",
    "DEFAULT_TIMEOUT",
    "MAX_RATE_LIMIT_WAIT_S",
    "MAX_WARM_UP_WAIT_S",
    "__version__",
]
