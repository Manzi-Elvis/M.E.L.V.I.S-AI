"""Smoke test: confirms GEMINI_API_KEY and the chats API work,
independent of FastAPI/Socket.IO. Run from backend/ with the venv
active: python scripts/test_gemini_connection.py
"""

import os

from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise SystemExit("GEMINI_API_KEY not set in .env")

model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
client = genai.Client(api_key=api_key)
chat = client.chats.create(model=model)
response = chat.send_message("Say hello in exactly five words.")
print("Gemini replied:", response.text)