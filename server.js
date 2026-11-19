import http from "node:http";
import path from "node:path";
import express from "express";
import { Server } from "socket.io";
import {
	isDev,
	RACE_DURATION_MS,
	testFlag,
	testLeaders,
	testNewRace,
	testSessions,
} from "./config.js";
//import of test file
import { cycleMode } from "./dev/cycle-modes.js";
import { addTestLeaders } from "./dev/test-leaders.js";
import { addTestNewRace } from "./dev/test-newRace.js";
import { addTestSessions } from "./dev/test-sessions.js";
import { authenticateEmployee } from "./src/authenticate.js";
import { lapTrackerHandler } from "./src/laps.js";
import { registerRaceHandlers } from "./src/race.js";
import { raceSessionHandler } from "./src/race-session.js";
import { getStateForClients } from "./src/state.js";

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
authenticateEmployee(io);
raceSessionHandler(io);
lapTrackerHandler(io);

if (testFlag) {
	cycleMode(io);
}
if (testSessions) {
	addTestSessions();
}
if (testLeaders) {
	addTestLeaders();
}
if (testNewRace) {
	console.log("test new race");
	addTestNewRace(io);
}
//for all users
io.on("connection", (socket) => {
	console.log(`connection success, ${socket.id}`);
	socket.emit("state", getStateForClients());
});
//only for registered
io.of("/race-control").on("connection", (socket) => {
	console.log(`race-control connected`);
	socket.emit("state", getStateForClients());
	registerRaceHandlers(io, socket);
});

app.get("/", (_req, res) => {
	res.send("Server works");
});
for (const page of pages) {
	app.get(`/${page}`, (_req, res) => {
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
