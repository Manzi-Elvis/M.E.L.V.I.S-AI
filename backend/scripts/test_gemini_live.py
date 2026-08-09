"""Smoke test for the Gemini Live API: sends one text turn, saves the
audio reply to reply.wav so you can play it and confirm it's real speech.
Run: python scripts/test_gemini_live.py
"""

import asyncio
import logging
import os
import wave

from dotenv import load_dotenv
from google import genai
from google.genai import types

logging.basicConfig(level=logging.DEBUG)

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise SystemExit("GEMINI_API_KEY not set in .env")

MODEL = "gemini-2.5-flash-native-audio-preview-12-2025"


async def main():
    client = genai.Client(api_key=api_key, http_options=types.HttpOptions(api_version="v1alpha"))
    config = types.LiveConnectConfig(response_modalities=[types.Modality.AUDIO])

    audio_chunks = bytearray()

    async with client.aio.live.connect(model=MODEL, config=config) as session:
        await session.send_client_content(
            turns=types.Content(
                role="user",
                parts=[types.Part(text="Say hello in one short sentence.")],
            ),
            turn_complete=True,
        )

        async for response in session.receive():
            if response.data:
                audio_chunks.extend(response.data)
            if response.server_content and response.server_content.turn_complete:
                break

    if not audio_chunks:
        raise SystemExit("No audio received — check model name/API access.")

    with wave.open("reply.wav", "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(24000)
        wf.writeframes(bytes(audio_chunks))

    print(f"Saved {len(audio_chunks)} bytes of audio to reply.wav")


asyncio.run(main())