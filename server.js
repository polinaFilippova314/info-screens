import express from "express";
import http from "node:http";
import path from "node:path";
import { isDev, RACE_DURATION_MS } from "./config.js";
import { Server } from "socket.io";

import { authenticateEmployee } from "./src/authenticate.js";

const app = express();
app.use(express.static(path.join(import.meta.dirname, "public")));
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;
const pages = [
  "front-desk",
  "race-control",
  "lap-line-tracker",
  "leader-board",
  "next-race",
  "race-countdown",
  "race-flags",
];

const io = new Server(server);

// authenticate the key for corresponding endpoint
authenticateEmployee(io)

io.on("connection", (socket) => {
  console.log(`connection success, ${socket.id}`);
});

app.get("/", (req, res) => {
  res.send("Server works");
});
for (const page of pages) {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(import.meta.dirname, "public", `${page}.html`));
  });
}

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(
    `Mode: ${isDev ? "dev" : "production"}, race duration: ${RACE_DURATION_MS / 1000}s`,
  );
});
