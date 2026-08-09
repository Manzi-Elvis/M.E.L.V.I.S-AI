"""End-to-end test of the voice relay: connects to our own Socket.IO
server as a client, streams backend/reply.wav (resampled to 16kHz) as
if it were mic input, and saves whatever audio comes back to
voice_reply.wav.

Requires the backend server to already be running in another terminal
(uvicorn app.main:app --reload --port 8000), and reply.wav from the
earlier Live API smoke test to still be in backend/.

Run: python scripts/test_voice_relay.py
"""

import asyncio
import audioop
import wave

import socketio

CHUNK_MS = 100  # size of each simulated "mic" chunk


def load_and_resample(path: str, target_rate: int = 16000) -> bytes:
    with wave.open(path, "rb") as wf:
        assert wf.getsampwidth() == 2, "expected 16-bit PCM"
        raw = wf.readframes(wf.getnframes())
        rate = wf.getframerate()
        channels = wf.getnchannels()
    if channels == 2:
        raw = audioop.tomono(raw, 2, 0.5, 0.5)
    if rate != target_rate:
        raw, _ = audioop.ratecv(raw, 2, 1, rate, target_rate, None)
    return raw


async def main():
    pcm = load_and_resample("reply.wav")
    chunk_size = int(16000 * 2 * (CHUNK_MS / 1000))
    chunks = [pcm[i : i + chunk_size] for i in range(0, len(pcm), chunk_size)]

    silence_chunk = b"\x00" * chunk_size
    chunks += [silence_chunk] * int(1200 / CHUNK_MS)  # ~1.2s trailing silence

    sio = socketio.AsyncClient()
    received = bytearray()
    ready = asyncio.Event()
    done = asyncio.Event()

    @sio.event
    async def connect():
        print("connected, requesting voice session")
        await sio.emit("voice:start")

    @sio.on("voice:ready")
    async def on_ready():
        print("session ready, streaming audio")
        ready.set()

    @sio.on("voice:audio_response")
    async def on_audio(data):
        received.extend(data)

    @sio.on("voice:turn_complete")
    async def on_turn_complete():
        print("turn complete")
        done.set()

    @sio.on("voice:error")
    async def on_error(data):
        print("voice error:", data)
        done.set()

    await sio.connect("http://127.0.0.1:8000", transports=["websocket"])

    try:
        await asyncio.wait_for(ready.wait(), timeout=15)
    except asyncio.TimeoutError:
        print("timed out waiting for voice:ready")
        await sio.disconnect()
        return

    for chunk in chunks:
        await sio.emit("voice:audio_chunk", chunk)
        await asyncio.sleep(CHUNK_MS / 1000)
    await sio.emit("voice:stop")

    try:
        await asyncio.wait_for(done.wait(), timeout=30)
    except asyncio.TimeoutError:
        print("timed out waiting for response")
    await sio.disconnect()

    if received:
        with wave.open("voice_reply.wav", "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(24000)
            wf.writeframes(bytes(received))
        print(f"Saved {len(received)} bytes to voice_reply.wav")
    else:
        print("No audio received back.")


asyncio.run(main())