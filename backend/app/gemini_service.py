"""Thin wrapper around the Gemini chats API.

Keeps one stateful chat session per connected socket, so the model
has conversational context without us managing history manually yet
(Phase 5 replaces this with real persisted project memory).
"""

from google import genai


class GeminiService:
    def __init__(self, api_key: str, model: str):
        self._client = genai.Client(api_key=api_key)
        self._model = model
        self._chats: dict[str, object] = {}

    def start_chat(self, sid: str) -> None:
        self._chats[sid] = self._client.chats.create(model=self._model)

    def end_chat(self, sid: str) -> None:
        self._chats.pop(sid, None)

    def send_message(self, sid: str, message: str) -> str:
        chat = self._chats.get(sid)
        if chat is None:
            chat = self._client.chats.create(model=self._model)
            self._chats[sid] = chat
        response = chat.send_message(message)
        return response.text