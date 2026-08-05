"""FastAPI application entrypoint for the MELVIS AI backend."""

import asyncio

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.gemini_service import GeminiService

fastapi_app = FastAPI(title=settings.app_name, version="0.1.0")

fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@fastapi_app.get("/health")
async def health_check() -> dict:
    """Basic liveness check used by the frontend and by ops tooling."""
    return {"status": "ok", "service": settings.app_name}


sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins=settings.cors_origins)

gemini_service = (
    GeminiService(api_key=settings.gemini_api_key, model=settings.gemini_model)
    if settings.gemini_api_key
    else None
)


@sio.event
async def connect(sid, environ):
    print(f"[socket.io] client connected: {sid}")
    if gemini_service:
        gemini_service.start_chat(sid)


@sio.event
async def disconnect(sid):
    print(f"[socket.io] client disconnected: {sid}")
    if gemini_service:
        gemini_service.end_chat(sid)


@sio.on("chat:message")
async def handle_chat_message(sid, data):
    message = (data or {}).get("message", "").strip()
    if not message:
        return

    if not gemini_service:
        await sio.emit("chat:error", {"error": "GEMINI_API_KEY not configured on the server"}, to=sid)
        return

    try:
        loop = asyncio.get_event_loop()
        reply = await loop.run_in_executor(None, gemini_service.send_message, sid, message)
        await sio.emit("chat:response", {"message": reply}, to=sid)
    except Exception as exc:  # surfaced to the UI rather than silently dropped
        await sio.emit("chat:error", {"error": str(exc)}, to=sid)


app = socketio.ASGIApp(sio, other_asgi_app=fastapi_app)