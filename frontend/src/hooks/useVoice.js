import { useCallback, useEffect, useRef, useState } from 'react';
import { socket } from '../lib/socket';

export function useVoice() {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(null);

  const readyRef = useRef(false);
  const audioCtxRef = useRef(null);
  const workletRef = useRef(null);
  const streamRef = useRef(null);
  const startingRef = useRef(false);
  const lastActionAtRef = useRef(0);

  const playCtxRef = useRef(null);
  const playTimeRef = useRef(0);
  const pendingSourcesRef = useRef(0);

  const ensurePlaybackContext = useCallback(() => {
    if (!playCtxRef.current) {
      playCtxRef.current = new AudioContext({ sampleRate: 24000 });
      playTimeRef.current = playCtxRef.current.currentTime;
    }
    return playCtxRef.current;
  }, []);

  const playChunk = useCallback(
    (arrayBuffer) => {
      const ctx = ensurePlaybackContext();
      const int16 = new Int16Array(arrayBuffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 0x8000;

      const buffer = ctx.createBuffer(1, float32.length, 24000);
      buffer.copyToChannel(float32, 0);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const startAt = Math.max(ctx.currentTime, playTimeRef.current);
      source.start(startAt);
      playTimeRef.current = startAt + buffer.duration;

      pendingSourcesRef.current += 1;
      setSpeaking(true);
      source.onended = () => {
        pendingSourcesRef.current -= 1;
        if (pendingSourcesRef.current <= 0) setSpeaking(false);
      };
    },
    [ensurePlaybackContext]
  );

  useEffect(() => {
    function onReady() {
      readyRef.current = true;
    }
    function onAudioResponse(data) {
      playChunk(data);
    }
    function onError(data) {
      setError(data?.error || 'voice error');
    }
    function onTurnComplete() {
      // nothing required here yet — playback finishes on its own timeline
    }

    socket.on('voice:ready', onReady);
    socket.on('voice:audio_response', onAudioResponse);
    socket.on('voice:error', onError);
    socket.on('voice:turn_complete', onTurnComplete);

    return () => {
      socket.off('voice:ready', onReady);
      socket.off('voice:audio_response', onAudioResponse);
      socket.off('voice:error', onError);
      socket.off('voice:turn_complete', onTurnComplete);
    };
  }, [playChunk]);


  const startListening = useCallback(async () => {
    const now = Date.now();
    if (listening || startingRef.current || now - lastActionAtRef.current < 500) return;
    lastActionAtRef.current = now;
    startingRef.current = true;
    setError(null);
    readyRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext({ sampleRate: 16000 });
      audioCtxRef.current = audioCtx;
      await audioCtx.audioWorklet.addModule('/pcm-worklet.js');

      const source = audioCtx.createMediaStreamSource(stream);
      const worklet = new AudioWorkletNode(audioCtx, 'pcm-worklet-processor');
      worklet.port.onmessage = (event) => {
        if (readyRef.current) {
          socket.emit('voice:audio_chunk', event.data);
        }
      };
      source.connect(worklet);
      workletRef.current = worklet;

      socket.emit('voice:start');
      setListening(true);
    } finally {
      startingRef.current = false;
    }
  }, [listening]);

  const stopListening = useCallback(() => {
    if (!listening) return;

    // Send trailing silence so Gemini's VAD can actually detect
    // end-of-speech — without this the stream just stops mid-utterance
    // with nothing telling the model the user is done talking (same
    // fix as backend/scripts/test_voice_relay.py needed).
    if (readyRef.current) {
      const silenceMs = 800;
      const sampleCount = Math.round(16000 * (silenceMs / 1000));
      const silence = new ArrayBuffer(sampleCount * 2); // 16-bit PCM, zeroed by default
      socket.emit('voice:audio_chunk', silence);
    }
    socket.emit('voice:stop');

    workletRef.current?.port.close();
    workletRef.current?.disconnect();
    workletRef.current = null;

    audioCtxRef.current?.close();
    audioCtxRef.current = null;

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    setListening(false);
  }, [listening]);

  return { listening, speaking, error, startListening, stopListening };
}