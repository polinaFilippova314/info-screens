import http from "node:http";
import path from "node:path";
import express from "express";
import { Server } from "socket.io";
import { isDev, RACE_DURATION_MS, testFlag, testSessions } from "./config.js";
//import of test file
import { cycleMode } from "./dev/cycle-modes.js";
import { state } from "./src/state.js";
import { registerRaceHandlers } from "./src/race.js";
import { addTestSessions } from "./dev/test-sessions.js";

const app = express();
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
if (testFlag) {
  cycleMode(io);
}
if (testSessions) {
  addTestSessions();
}
io.on("connection", (socket) => {
  console.log(`connection success, ${socket.id}`);
  socket.emit("state", state);
  registerRaceHandlers(io, socket);
});

app.get("/", (req, res) => {
  res.send("Server works");
});
for (const page of pages) {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(import.meta.dirname, "public", `${page}.html`));
  });
}
app.use(express.static(path.join(import.meta.dirname, "public")));

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(
    `Mode: ${isDev ? "dev" : "production"}, race duration: ${RACE_DURATION_MS / 1000}s`,
  );
});
