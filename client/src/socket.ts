export const clientId = Math.random().toString(36).slice(2);
export const username = "user-" + Math.floor(Math.random() * 1000);

export const socket = new WebSocket(import.meta.env.VITE_WS_URL ?? "ws://localhost:5001");

// Sends now if connected, otherwise queues until the socket opens
export const send = (msg: Record<string, unknown>) => {
  const payload = JSON.stringify({ ...msg, from: clientId });
  if (socket.readyState === WebSocket.OPEN) socket.send(payload);
  else socket.addEventListener("open", () => socket.send(payload), { once: true });
};

// Subscribes to incoming messages (ignores your own echoes). Returns an unsubscribe fn.
export const onMessage = (handler: (data: any) => void) => {
  const listener = (e: MessageEvent) => {
    const data = JSON.parse(e.data);
    if (data.from === clientId) return;
    handler(data);
  };
  socket.addEventListener("message", listener);
  return () => socket.removeEventListener("message", listener);
};
