import { isRecords, RACE_DURATION_MS } from "../config.js";
// AI addition (written by AI): monthly records
import { addRaceResults, broadcastRecords } from "./records.js";
import { broadcastState, state } from "./state.js";
import { randomTrack } from "./track.js";

const modes = ["safe", "hazard", "danger", "finish"];

let timerID = null;
export function registerRaceHandlers(io, socket) {
	socket.on("race:start", () => {
		if (state.sessions.length === 0) {
			socket.emit("action:error", { message: "There are no sessions now" });
			return;
		}
		if (state.race !== null && state.race.status !== "ended") {
			socket.emit("action:error", {
				message: "There is a race now. Try later.",
			});
			return;
		}
		if (state.sessions[0].drivers.length === 0) {
			socket.emit("action:error", {
				message:
					"The next session has no drivers. Add drivers on the front desk.",
			});
			return;
		}
		const session = state.sessions.shift();
		state.race = {
			session,
			status: "running",
			endsAt: Date.now() + RACE_DURATION_MS,
			laps: {},
			trackId: randomTrack(),
		};
		startTimer(io);
		state.mode = "safe";
		broadcastState(io);
	});
	socket.on("race:mode", (data) => {
		if (state.race === null || state.race.status !== "running") {
			socket.emit("action:error", {
				message: "There is no race now. Try later.",
			});
			return;
		}
		if (!modes.includes(data?.mode)) {
			socket.emit("action:error", {
				message: `There is no such a mode as ${data?.mode}`,
			});
			return;
		}
		state.mode = data.mode;
		if (data.mode === "finish") {
			finishRace(io);
			return;
		}
		broadcastState(io);
	});
	socket.on("race:end", () => {
		if (state.race === null) {
			socket.emit("action:error", {
				message: "There is no race now. Try later.",
			});
			return;
		} else if (state.race.status !== "finished") {
			socket.emit("action:error", {
				message: "The race isn't finished yet. Try later.",
			});
			return;
		}
		state.mode = "danger";
		state.race.status = "ended";
		broadcastState(io);
		// AI addition (written by AI): save the finished race to the monthly records
		if (isRecords) {
			addRaceResults(state.race);
			broadcastRecords(io);
		}
	});
}
function finishRace(io) {
	state.mode = "finish";
	state.race.status = "finished";
	clearInterval(timerID);
	timerID = null;
	broadcastState(io);
}
function startTimer(io) {
	timerID = setInterval(() => {
		if (state.race.endsAt - Date.now() < 0) {
			finishRace(io);
			return;
		}
		broadcastState(io);
	}, 1000);
}
export function resumeRace(io) {
	if (state.race === null || state.race.status !== "running") {
		return;
	}
	if (state.race.endsAt - Date.now() < 0) {
		finishRace(io);
		return;
	}
	startTimer(io);
}
