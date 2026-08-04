"""FastAPI application entrypoint for the MELVIS AI backend."""

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings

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


# Socket.IO server for realtime chat streaming (used from Phase 2 onward).
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins=settings.cors_origins)


@sio.event
async def connect(sid, environ):
    print(f"[socket.io] client connected: {sid}")


@sio.event
async def disconnect(sid):
    print(f"[socket.io] client disconnected: {sid}")


# Combined ASGI app: FastAPI handles HTTP routes, Socket.IO handles the
# realtime channel, both served from the same process/port.
app = socketio.ASGIApp(sio, other_asgi_app=fastapi_app)
