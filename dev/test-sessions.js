import { EventEmitter } from "node:events";
import { registerRaceHandlers } from "../src/race.js";
import { state } from "../src/state.js";

export function addTestSessions(io) {
	const groups = [
		["Anna", "Peter", "Polina", "Colin", "Sofia", "Max", "Leo", "Mia"],
		["Alex", "Emma", "Oscar", "Olivia", "Noah", "Amelia", "Luca", "Isla"],
		["Daniel", "Charlotte", "Ethan", "Ava", "Oliver", "Freya"],
		["Arthur", "Grace", "Theo", "Florence"],
		["William", "Elizabeth Alexandra"],
		[],
	];

	for (const [index, names] of groups.entries()) {
		state.sessions.push({
			id: index + 1,
			drivers: names.map((name, carIndex) => ({ car: carIndex + 1, name })),
		});
	}

	// Start the first fixture through the normal lifecycle, including its timer.
	const testSocket = new EventEmitter();
	registerRaceHandlers(io, testSocket);
	testSocket.emit("race:start");
}
