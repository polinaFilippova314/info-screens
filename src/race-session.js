import { randomUUID } from "node:crypto";
import { broadcastState, state } from "./state.js";

export function raceSessionHandler(io) {
	io.of("/front-desk").on("connection", (socket) => {
		broadcastState(io);
		socket.on("session:create", () => {
			addNewSession();
			broadcastState(io);
		});
		socket.on("session:delete", (sessionid) => {
			deleteSession(sessionid);
			broadcastState(io);
		});
		socket.on("add:driver", (sessionid, value, handle) => {
			const err = addDriver(sessionid, value);
			console.log(err);
			handle(err);
			if (!err.error) {
				broadcastState(io);
			}
		});
		socket.on("edit:driver", (sessionid, driverName, value, handle) => {
			const err = editDriver(sessionid, driverName, value);
			handle(err);
			if (!err.error) {
				broadcastState(io);
			}
		});
		socket.on("remove:driver", (sessionid, driverName, handle) => {
			const err = deleteDriver(sessionid, driverName);
			handle(err);
			if (!err.error) {
				broadcastState(io);
			}
		});
	});
}
export function addNewSession() {
	const session = {
		id: randomUUID(),
		drivers: [],
	};
	state.sessions.push(session);
}

export function deleteSession(sessionID) {
	const index = state.sessions.findIndex((session) => session.id === sessionID);
	if (index > -1) {
		state.sessions.splice(index, 1);
	}
}

function nextFreeCar(session) {
	const used = new Set(session.drivers.map((d) => d.car));
	for (let car = 1; car <= 8; car++) {
		if (!used.has(car)) return car;
	}
	return null;
}

function isValidDriver(session, name) {
	const taken = session.drivers.some(
		(d) => d.name.toLowerCase() === name.toLowerCase(),
	);
	return !taken;
}
function getSession(id) {
	return state.sessions.find((s) => s.id === id);
}
export function addDriver(sessionid, driverName) {
	const session = getSession(sessionid);
	if (!session) return { error: "Session is not found." };
	const car = nextFreeCar(session);
	if (!car) return { error: "Session is full." };

	if (driverName === "") return { error: "Name can't be empty." };

	const validDriver = isValidDriver(session, driverName);
	if (!validDriver) return { error: "Driver is already in session." };

	const driver = { car: car, name: driverName };
	session.drivers.push(driver);
	return driver;
}
export function editDriver(sessionid, driverName, value) {
	const session = getSession(sessionid);
	if (!session) return { error: "Session is not found." };

	if (value === "") return { error: "Name can't be empty." };
	if (driverName.toLowerCase() !== value.toLowerCase()) {
		const validDriver = isValidDriver(session, value);
		if (!validDriver) return { error: "Driver is already in session." };
	}

	const index = session.drivers.findIndex(
		(driver) => driver.name === driverName,
	);
	if (index === -1) return { error: "Driver not found." };
	if (index > -1) {
		session.drivers[index].name = value;
	}
	return session.drivers[index];
}
export function deleteDriver(sessionid, driverName) {
	const session = getSession(sessionid);
	if (!session) return { error: "Session is not found." };
	const index = session.drivers.findIndex(
		(driver) => driver.name === driverName,
	);
	if (index === -1) return { error: "Driver not found." };
	if (index > -1) {
		session.drivers.splice(index, 1);
	}
	return {};
}
