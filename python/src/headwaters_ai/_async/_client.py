from __future__ import annotations

from typing import Mapping, Optional

import httpx

from ._core import AsyncCore
from .account import AsyncAccount, AsyncKeys, AsyncModels
from .chat import AsyncChat, AsyncMessages, AsyncResponses
from .compile import AsyncCompile
from .faces import AsyncFaces
from .maestro import AsyncMaestro
from .states import AsyncStates


class AsyncHeadwaters:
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
        http_client: Optional[httpx.AsyncClient] = None,
    ) -> None:
        core = AsyncCore(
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
        self.states = AsyncStates(core)
        self.maestro = AsyncMaestro(core)
        self.chat = AsyncChat(core)
        self.responses = AsyncResponses(core)
        self.messages = AsyncMessages(core)
        self.faces = AsyncFaces(core)
        self.compile = AsyncCompile(core)
        self.models = AsyncModels(core)
        self.account = AsyncAccount(core)
        self.keys = AsyncKeys(core)

    @property
    def base_url(self) -> str:
        return self.core.base_url

    def __repr__(self) -> str:
        return f"AsyncHeadwaters(base_url={self.core.base_url!r}, api_key='[redacted]')"

    async def close(self) -> None:
        await self.core.close()

    async def __aenter__(self) -> AsyncHeadwaters:
        return self

    async def __aexit__(self, *exc: object) -> None:
        await self.close()
