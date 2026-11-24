import { randomUUID } from "node:crypto";
import { broadcastState, state } from "./state.js";

export function raceSessionHandler(io) {
	io.of("/front-desk").on("connection", (socket) => {
		broadcastState(io);
		socket.on("session:add", (openDiolog) => {
			const session = addNewSession();
			if (typeof openDiolog !== "function") {
				socket.emit("action:error", { message: "Something went wrong." });
				return;
			}
			openDiolog(session);
			broadcastState(io);
		});
		socket.on("session:remove", (sessionid) => {
			deleteSession(sessionid);
			broadcastState(io);
		});
		socket.on("driver:add", (sessionid, value, car, handle) => {
			if (
				typeof value !== "string" ||
				typeof car !== "string" ||
				typeof handle !== "function"
			) {
				socket.emit("action:error", { message: "Something went wrong." });
				return;
			}
			value = value.toString().trim();
			const result = addDriver(sessionid, value, Number(car));
			if (result.error) {
				socket.emit("action:error", { message: result.error });
				return;
			}
			handle(result);
			broadcastState(io);
		});
		socket.on("driver:edit", (sessionid, car, value, handle) => {
			if (typeof value !== "string" || typeof handle !== "function") {
				socket.emit("action:error", { message: "Something went wrong." });
				return;
			}
			value = value.toString().trim();
			const result = editDriver(sessionid, car, value);
			if (result.error) {
				socket.emit("action:error", { message: result.error });
				return;
			}
			handle(result);
			broadcastState(io);
		});
		socket.on("driver:remove", (sessionid, car, handle) => {
			if (typeof handle !== "function") {
				socket.emit("action:error", { message: "Something went wrong." });
				return;
			}
			const result = deleteDriver(sessionid, car);
			if (result.error) {
				socket.emit("action:error", { message: result.error });
				return;
			}
			handle(result);
			broadcastState(io);
		});
	});
}
export function addNewSession() {
	const session = {
		id: randomUUID(),
		drivers: [],
	};
	state.sessions.push(session);
	return session;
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
export function addDriver(sessionid, driverName, car) {
	const session = getSession(sessionid);
	if (!session) return { error: "Session is not found." };
	const foundCar = nextFreeCar(session);
	if (!foundCar) return { error: "Session is full." };
	if (session.drivers.some((d) => d.car === car))
		return { error: "Car already taken." };
	if (!Number.isInteger(car) || car < 1 || car > 8)
		return { error: "Select a Car." };

	if (driverName === "") return { error: "Name can't be empty." };

	const validDriver = isValidDriver(session, driverName);
	if (!validDriver) return { error: "Driver is already in session." };

	const driver = { car: car, name: driverName };
	session.drivers.push(driver);
	return driver;
}
export function editDriver(sessionid, car, value) {
	const session = getSession(sessionid);
	if (!session) return { error: "Session is not found." };

	if (value === "") return { error: "Name can't be empty." };
	const index = session.drivers.findIndex((driver) => driver.car === car);
	if (index === -1) return { error: "Driver not found." };
	const taken = session.drivers.some(
		(driver) =>
			driver.car !== car && driver.name.toLowerCase() === value.toLowerCase(),
	);
	if (taken) return { error: "Driver is already in session." };
	if (index > -1) {
		session.drivers[index].name = value;
	}
	return session.drivers[index];
}
export function deleteDriver(sessionid, car) {
	const session = getSession(sessionid);
	if (!session) return { error: "Session is not found." };
	const index = session.drivers.findIndex((driver) => driver.car === car);
	if (index === -1) return { error: "Driver not found." };
	if (index > -1) {
		session.drivers.splice(index, 1);
	}
	return {};
}
