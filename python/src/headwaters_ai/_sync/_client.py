# Written by scripts/unasync.py from the async client in ../_async/. Do not edit by hand.
from __future__ import annotations

from typing import Mapping, Optional

import httpx

from ._core import Core
from .account import Account, Keys, Models
from .chat import Chat, Messages, Responses
from .compile import Compile
from .faces import Faces
from .maestro import Maestro
from .states import States


class Headwaters:
    """The Headwaters API.

    ``api_key`` defaults to the HEADWATERS_API_KEY environment variable. ``base_url``
    defaults to the HEADWATERS_BASE_URL environment variable, or https://api.headwaters.ai/v1
    (with or without the trailing /v1).
    ``timeout`` is in seconds (default 600: a held model call can take up to
    five minutes), one deadline over every attempt, every wait between them and the
    reading of the answer. ``max_retries`` (default 2) covers network errors and 5xx.
    ``agent`` names the agent writing to states, sent as ``X-Headwaters-Agent`` on
    every request: it is the author of state writes and of what a model call that names a
    ``causal_state`` writes into its log; a claim records it, and ``states.release_all``
    releases them. ``http_client`` is your own httpx client.

    Use it in a ``with`` block, or call ``close()``, to close its connections.
    """

    def __init__(
        self,
        *,
        api_key: Optional[str] = None,
        base_url: Optional[str] = None,
        timeout: Optional[float] = None,
        max_retries: Optional[int] = None,
        default_headers: Optional[Mapping[str, str]] = None,
        agent: Optional[str] = None,
        http_client: Optional[httpx.Client] = None,
    ) -> None:
        core = Core(
            api_key=api_key,
            base_url=base_url,
            timeout=timeout,
            max_retries=max_retries,
            default_headers=default_headers,
            agent=agent,
            http_client=http_client,
        )
        #: The transport, for a route this package has no method for yet.
        self.core = core
        self.states = States(core)
        self.maestro = Maestro(core)
        self.chat = Chat(core)
        self.responses = Responses(core)
        self.messages = Messages(core)
        self.faces = Faces(core)
        self.compile = Compile(core)
        self.models = Models(core)
        self.account = Account(core)
        self.keys = Keys(core)

    @property
    def base_url(self) -> str:
        return self.core.base_url

    def __repr__(self) -> str:
        return f"Headwaters(base_url={self.core.base_url!r}, api_key='[redacted]')"

    def close(self) -> None:
        self.core.close()

    def __enter__(self) -> Headwaters:
        return self

    def __exit__(self, *exc: object) -> None:
        self.close()
