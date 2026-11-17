import { state } from "../src/state.js";

export function addTestLeaders() {
	const session1 = {
		id: "test-leaders",
		drivers: [
			{ car: 1, name: "Anna" },
			{ car: 2, name: "Peter" },
			{ car: 3, name: "Polina" },
			{ car: 4, name: "Peter Pen" },
			{ car: 5, name: "Mia" },
		],
	};
	const now = Date.now();
	const laps = {
		1: { lapCount: 5, lastCrossAt: now - 12000, fastestLapMs: 41230 },
		2: { lapCount: 4, lastCrossAt: now - 3000, fastestLapMs: 39540 },
		3: { lapCount: 5, lastCrossAt: now - 20000, fastestLapMs: 43010 },
		4: { lapCount: 1, lastCrossAt: now - 8000, fastestLapMs: null },
	};
	state.race = {
		session: session1,
		status: "ended",
		endsAt: now,
		laps,
	};
	state.mode = "danger";
}
