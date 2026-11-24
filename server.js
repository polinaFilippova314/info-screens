import http from "node:http";
import path from "node:path";
import express from "express";
import { Server } from "socket.io";
import {
	isDev,
	isRecords,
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
import { registerRaceHandlers, resumeRace } from "./src/race.js";
import { raceSessionHandler } from "./src/race-session.js";
// AI addition (written by AI): monthly records
import { getRecordsForClients, loadRecords } from "./src/records.js";
import { getStateForClients, loadState } from "./src/state.js";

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
loadState();
// AI addition (written by AI): load the monthly records only with --records
if (isRecords) {
	loadRecords();
}
resumeRace(io);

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
	// AI addition (written by AI): send the monthly records to a new public page
	if (isRecords) {
		socket.emit("records", getRecordsForClients());
	}
});

//only for registered
io.of("/race-control").on("connection", (socket) => {
	console.log(`race-control connected`);
	socket.emit("state", getStateForClients());
	registerRaceHandlers(io, socket);
});

app.get("/", (_req, res) => {
	res.sendFile(path.join(import.meta.dirname, "public", "index.html"));
});
for (const page of pages) {
	app.get(`/${page}`, (_req, res) => {
		res.sendFile(path.join(import.meta.dirname, "public", `${page}.html`));
	});
}

// AI addition (written by AI): the records page exists only with --records
if (isRecords) {
	app.get("/records", (_req, res) => {
		res.sendFile(path.join(import.meta.dirname, "public", "records.html"));
	});
}

// 404: must be the last handler, after static files and all routes (also /records)
app.use((_req, res) => {
	res
		.status(404)
		.sendFile(path.join(import.meta.dirname, "public", "404.html"));
});

server.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
	console.log(
		`Mode: ${isDev ? "dev" : "production"}, race duration: ${RACE_DURATION_MS / 1000}s`,
	);
});
