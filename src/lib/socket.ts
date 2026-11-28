import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { TOKEN_KEY } from './api';

let socket: Socket | null = null;
export function getSocket(): Socket {
  if (!socket) {
    socket = io(import.meta.env.VITE_WS_URL || '/', {
      path: '/socket.io',
      auth: (cb) => cb({ token: localStorage.getItem(TOKEN_KEY) }),
    });
  }
  return socket;
}
export function useSocketEvent<T>(event: string, handler: (p: T) => void) {
  useEffect(() => {
    const s = getSocket();
    s.on(event, handler);
    return () => { s.off(event, handler); };
  }, [event, handler]);
}
