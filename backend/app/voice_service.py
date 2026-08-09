"""Manages Gemini Live API voice sessions — one per connected socket.
Streams mic audio in, streams model audio out, close to real time.
"""

import asyncio
from typing import Awaitable, Callable

from google import genai
from google.genai import types


class VoiceSession:
    def __init__(self, api_key: str, model: str):
        self._client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(api_version="v1alpha"),
        )
        self._model = model
        self._session_cm = None
        self._session = None
        self._receive_task: asyncio.Task | None = None
        self._stopping = False

    async def start(
        self,
        on_audio_chunk: Callable[[bytes], Awaitable[None]],
        on_turn_complete: Callable[[], Awaitable[None]],
        on_error: Callable[[str], Awaitable[None]],
    ) -> None:
        config = types.LiveConnectConfig(
            response_modalities=[types.Modality.AUDIO],
            realtime_input_config=types.RealtimeInputConfig(
                automatic_activity_detection=types.AutomaticActivityDetection(
                    disabled=False,
                    silence_duration_ms=600,
                )
            ),
        )
        self._session_cm = self._client.aio.live.connect(model=self._model, config=config)
        self._session = await self._session_cm.__aenter__()
        self._receive_task = asyncio.create_task(
            self._receive_loop(on_audio_chunk, on_turn_complete, on_error)
        )

    async def _receive_loop(self, on_audio_chunk, on_turn_complete, on_error):
        try:
            async for response in self._session.receive():
                if response.data:
                    await on_audio_chunk(response.data)
                if response.server_content and response.server_content.turn_complete:
                    await on_turn_complete()
        except asyncio.CancelledError:
            pass
        except Exception as exc:  # surfaced to the client rather than dropped
            await on_error(str(exc))
            
    async def send_audio_chunk(self, pcm_bytes: bytes) -> None:
        if self._session and not self._stopping:
            await self._session.send_realtime_input(
                audio=types.Blob(data=pcm_bytes, mime_type="audio/pcm;rate=16000")
            )

    def request_stop(self) -> None:
        """Client is done sending audio. Don't close yet — let any
        in-flight response finish (see on_turn_complete in main.py)."""
        self._stopping = True

    @property
    def is_stopping(self) -> bool:
        return self._stopping

    async def close(self) -> None:
        if self._receive_task:
            self._receive_task.cancel()
            try:
                await self._receive_task
            except BaseException:
                pass
            self._receive_task = None
        if self._session_cm:
            try:
                await self._session_cm.__aexit__(None, None, None)
            except Exception:
                pass
            self._session_cm = None
            self._session = None