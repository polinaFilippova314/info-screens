import { broadcastState, state } from "../src/state.js";
export function cycleMode(io) {
	const modes = ["safe", "hazard", "danger", "finish"];
	let index = 0;
	setInterval(() => {
		state.mode = modes[index];
		index = (index + 1) % modes.length;
		broadcastState(io);
	}, 2000);
}
