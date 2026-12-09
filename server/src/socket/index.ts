import { WebSocketServer } from "ws";
import { joinRoom, leaveRoom } from "../rooms/roomManager";
import { subscribe } from "../pubsub/pubsub";
import { setupHeartbeat } from "./heartbeat";
import { validateMessage } from "./validate";
import { isRateLimited } from "./rateLimit";
import { emitEvent } from "../events/eventBus";
import { registerHandlers } from "../events/registerHandlers";

export const setupWebSocket = (server: any) => {
  const wss = new WebSocketServer({ server });

  registerHandlers();

  setInterval(() => {
    wss.clients.forEach((ws: any) => {
      if (!ws.isAlive) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 10000);

  wss.on("connection", (ws: any) => {
    setupHeartbeat(ws);
    let currentRoom = "";

    ws.on("message", (message: any) => {
      if (isRateLimited(ws)) return;

      let data;
      try {
        data = JSON.parse(message.toString());
      } catch {
        return;
      }

      if (!validateMessage(data)) return;

      if (data.type === "join") {
        if (currentRoom) return;
        currentRoom = data.room;
        joinRoom(currentRoom, ws);

        subscribe(currentRoom, (msg) => {
          if (ws.readyState === 1) ws.send(JSON.stringify(msg));
        });

        emitEvent("request-sync", {}, ws, currentRoom);
      } else {
        emitEvent(data.type, data, ws, currentRoom);
      }
    });

    ws.on("close", () => {
      if (currentRoom) leaveRoom(currentRoom, ws);
    });
  });
};
