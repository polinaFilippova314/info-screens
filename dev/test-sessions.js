import { EventEmitter } from "node:events";
import { registerRaceHandlers } from "../src/race.js";
import { state } from "../src/state.js";

// this triggers events without the need of a socket connection, useful for testing

const session1 = {
	id: 1,
	drivers: [
		{ car: 1, name: "Anna" },
		{ car: 2, name: "Peter" },
		{ car: 3, name: "Polina" },
		{ car: 4, name: "Colin" },
		{ car: 5, name: "Sofia" },
		{ car: 6, name: "Max" },
		{ car: 7, name: "Leo" },
		{ car: 8, name: "Mia" },
	],
};
const session2 = {
	id: 2,
	drivers: [
		{ car: 1, name: "Alex" },
		{ car: 2, name: "Emma" },
		{ car: 3, name: "Oscar" },
		{ car: 4, name: "Olivia" },
		{ car: 5, name: "Noah" },
		{ car: 6, name: "Amelia" },
		{ car: 7, name: "Luca" },
		{ car: 8, name: "Isla" },
	],
};
const session3 = {
	id: 3,
	drivers: [
		{ car: 1, name: "Daniel" },
		{ car: 2, name: "Charlotte" },
		{ car: 3, name: "Ethan" },
		{ car: 4, name: "Ava" },
		{ car: 5, name: "Oliver" },
		{ car: 6, name: "Freya" },
	],
};
const session4 = {
	id: 4,
	drivers: [
		{ car: 1, name: "Arthur" },
		{ car: 2, name: "Grace" },
		{ car: 3, name: "Theo" },
		{ car: 4, name: "Florence" },
	],
};
const session5 = {
	id: 5,
	drivers: [
		{ car: 1, name: "William" },
		{ car: 2, name: "Elizabeth Alexandra" },
	],
};
const session6 = {
	id: 6,
	drivers: [],
};

export function addTestSessions(io) {
	state.sessions.push(
		session1,
		session2,
		session3,
		session4,
		session5,
		session6,
	);
	io.on("connection", (socket) => {
		socket.emit("race:start");
	});

	const trigger = new EventEmitter();
	registerRaceHandlers(io, trigger);
	trigger.emit("race:start");
}
