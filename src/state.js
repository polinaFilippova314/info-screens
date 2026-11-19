//persist data
import { writeFileSync } from "node:fs";
export const state = {
	sessions: [], // upcoming sessions, in order. sessions[0] = next to brief
	race: null, // the race on the track, or the last race
	mode: "danger", // current flag
};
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
		writeFileSync("data/state.json", savedState);
		lastSavedJson = savedState;
	}
}
