"""FastAPI application entrypoint for the MELVIS AI backend."""

import asyncio

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.gemini_service import GeminiService
from app.voice_service import VoiceSession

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

voice_sessions: dict[str, VoiceSession] = {}
_chunk_counts: dict[str, int] = {}


@sio.event
async def connect(sid, environ):
    print(f"[socket.io] client connected: {sid}")
    if gemini_service:
        gemini_service.start_chat(sid)


_starting_sids: set[str] = set()


@sio.event
async def disconnect(sid, reason=None):
    print(f"[socket.io] client disconnected: {sid}")
    if gemini_service:
        gemini_service.end_chat(sid)
    _chunk_counts.pop(sid, None)
    _starting_sids.discard(sid)
    session = voice_sessions.pop(sid, None)
    if session:
        await session.close()


@sio.on("voice:start")
async def handle_voice_start(sid, data=None):
    if sid in _starting_sids:
        print(f"[voice] ignoring duplicate start for {sid}")
        return
    _starting_sids.add(sid)
    try:
        print(f"[voice] start requested by {sid}")
        if not settings.gemini_api_key:
            await sio.emit("voice:error", {"error": "GEMINI_API_KEY not configured on the server"}, to=sid)
            return

        existing = voice_sessions.pop(sid, None)
        if existing:
            await existing.close()
        _chunk_counts[sid] = 0

        session = VoiceSession(api_key=settings.gemini_api_key, model=settings.gemini_live_model)
        voice_sessions[sid] = session

        async def on_audio_chunk(chunk: bytes):
            await sio.emit("voice:audio_response", chunk, to=sid)

        async def on_turn_complete():
            print(f"[voice] turn complete for {sid}")
            await sio.emit("voice:turn_complete", to=sid)
            if session.is_stopping:
                popped = voice_sessions.pop(sid, None)
                if popped:
                    await popped.close()

        async def on_error(message: str):
            print(f"[voice] session error for {sid}: {message}")
            await sio.emit("voice:error", {"error": message}, to=sid)

        try:
            await session.start(on_audio_chunk, on_turn_complete, on_error)
            print(f"[voice] session started for {sid}")
            await sio.emit("voice:ready", to=sid)
        except Exception:
            import traceback
            traceback.print_exc()
            voice_sessions.pop(sid, None)
            await sio.emit("voice:error", {"error": "failed to start voice session (see server logs)"}, to=sid)
    finally:
        _starting_sids.discard(sid)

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
    except Exception as exc:
        await sio.emit("chat:error", {"error": str(exc)}, to=sid)

@sio.on("voice:audio_chunk")
async def handle_voice_audio_chunk(sid, data):
    session = voice_sessions.get(sid)
    if session and data:
        try:
            await session.send_audio_chunk(data)
        except Exception:
            import traceback
            traceback.print_exc()

@sio.on("voice:stop")
async def handle_voice_stop(sid, data=None):
    print(f"[voice] stop requested by {sid}, total chunks sent: {_chunk_counts.get(sid, 0)}")
    session = voice_sessions.get(sid)
    if session:
        session.request_stop()


app = socketio.ASGIApp(sio, other_asgi_app=fastapi_app)