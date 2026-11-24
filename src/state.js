//persist data
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
export const state = {
	sessions: [], // upcoming sessions, in order. sessions[0] = next to brief
	race: null, // the race on the track, or the last race
	mode: "danger", // current flag
};
const FOLDER = "data";
const DATA_DIR = path.join(import.meta.dirname, "..", FOLDER);
const TMP_FILE = path.join(DATA_DIR, "state.json.tmp");
const STATE_FILE = path.join(DATA_DIR, "state.json");
const namespaces = ["/", "/front-desk", "/race-control", "/lap-line-tracker"];
let lastSavedJson = null;
export function broadcastState(io) {
	const newState = getStateForClients();
	for (const ns of namespaces) {
		io.of(ns).emit("state", newState);
	}
	saveState();
}

// for new var for timer
export function getStateForClients() {
	const extendedState = { ...state, remainingMs: 0 };
	if (state.race !== null && state.race.status === "running") {
		extendedState.remainingMs = Math.max(0, state.race.endsAt - Date.now());
	}
	return extendedState;
}
//persist data
function saveState() {
	const savedState = JSON.stringify(state, null, 2);
	if (savedState !== lastSavedJson) {
		try {
			mkdirSync(DATA_DIR, {
				recursive: true,
			});
			writeFileSync(TMP_FILE, savedState);

			renameSync(TMP_FILE, STATE_FILE);
			lastSavedJson = savedState;
		} catch (err) {
			console.error("Could not save race: " + err.message);
		}
	}
}
//load the saved state when the server starts
export function loadState() {
	try {
		const str = readFileSync(STATE_FILE, "utf8");
		const loadedState = JSON.parse(str);
		state.sessions = loadedState.sessions ?? state.sessions;
		state.race = loadedState.race ?? state.race;
		state.mode = loadedState.mode ?? state.mode;
	} catch (err) {
		if (err.code === "ENOENT") {
			console.log("No saved state yet, starting empty");
		} else {
			console.error("Could not load saved state: " + err.message);
		}
	}
}
