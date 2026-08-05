import { useCallback, useEffect, useState } from 'react';
import { socket } from '../lib/socket';

export function useChat() {
  const [connected, setConnected] = useState(socket.connected);
  const [lastReply, setLastReply] = useState(
    'I am here to assist you. How can I help you today?'
  );
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    function onConnect() {
      setConnected(true);
    }
    function onDisconnect() {
      setConnected(false);
    }
    function onResponse(data) {
      setThinking(false);
      setLastReply(data.message);
    }
    function onError(data) {
      setThinking(false);
      setError(data.error);
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('chat:response', onResponse);
    socket.on('chat:error', onError);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('chat:response', onResponse);
      socket.off('chat:error', onError);
    };
  }, []);

  const sendMessage = useCallback((message) => {
    setError(null);
    setThinking(true);
    socket.emit('chat:message', { message });
  }, []);

  return { connected, lastReply, thinking, error, sendMessage };
}