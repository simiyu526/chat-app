import { useEffect, useMemo } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/auth.js';

export function useSocket() {
  const token = useAuthStore((s) => s.token);
  const socket = useMemo(() => io(import.meta.env.VITE_SOCKET_URL, { autoConnect: false, auth: { token } }), [token]);

  useEffect(() => {
    if (!token) return;
    socket.connect();
    return () => socket.disconnect();
  }, [socket, token]);

  return socket;
}