// Keep a single socket instance across the app lifecycle
let socket: any = null;

export async function connectRealtime(customUrl?: string) {
  if (socket) return socket;

 //@ts-expect-error: types are provided by the package at runtime; bundler will resolve
  const { io } = await import('socket.io-client');
  const url =
    customUrl || (import.meta as any).env?.VITE_SOCKET_URL || 'http://localhost:4000';

  socket = io(url, {
    transports: ['websocket'],
    autoConnect: true,
  });

  return socket;
}

export function disconnectRealtime() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}
