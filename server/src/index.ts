import express from "express";
import http from "http";
import cors from "cors";
import { setupWebSocket } from "./socket";

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: "*" }));

setupWebSocket(server);

app.get("/", (_, res) => {
  res.send("Server running");
});

const PORT = Number(process.env.PORT) || 5001;
server.listen(PORT, () => {
  console.log(`Server on port ${PORT}`);
});
