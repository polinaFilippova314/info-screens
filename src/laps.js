import { isAuto } from "../config.js";
import { broadcastState, state } from "./state.js";
import { tracks } from "./track.js";
export function lapTrackerHandler(io) {
	let automationTimer = null;
	io.of("/lap-line-tracker").on("connection", (socket) => {
		broadcastState(io);
		socket.emit("auto", isAuto);
		socket.on("lap:cross", (sessionid, car) => {
			const result = updateCarLap(sessionid, car);
			if (result.error) {
				socket.emit("action:error", { message: result.error });
				return;
			}
			broadcastState(io);
		});
		socket.on("lap:cross-auto", (sessionid) => {
			if (!isAuto) {
				return;
			}

			if (automationTimer !== null) return;
			automationTimer = setInterval(
				() => {
					if (
						!state.race ||
						state.race.status === "ended" ||
						state.race.session.id !== sessionid
					) {
						clearInterval(automationTimer);
						automationTimer = null;
						return;
					}
					const car = randomDriver(state.race, socket);
					if (car.error) return;
					const result = updateCarLap(sessionid, car);
					if (result.error) {
						socket.emit("action:error", { message: result.error });
						return;
					}
					broadcastState(io);
				},
				getRandomInt(500, 2500),
			);
		});
	});
}

function updateCarLap(sessionid, car) {
	const race = state.race;
	if (!race || race.status === "ended") {
		return { error: "No active session." };
	}
	if (
		race.session.id !== sessionid ||
		!race.session.drivers.some((driver) => driver.car === car)
	) {
		return { error: "Invalid Data." };
	}
	const now = Date.now();
	const current = race.laps[car] ? now - race.laps[car].lastCrossAt : null;
	const previous = race.laps[car] ? race.laps[car].fastestLapMs : null;
	const track = tracks.find((track) => track.id === race.trackId);

	if (!track) {
		return { error: "Track configuration not found." };
	}

	if (current !== null && current < track.minLapMs) {
		return { error: "Impossible finish time, did the car teleport?" };
	}

	race.laps[car] = {
		lapCount: (race.laps[car] ? race.laps[car].lapCount : 0) + 1,
		lastCrossAt: now,
		fastestLapMs: previous === null ? current : Math.min(current, previous),
	};

	return {};
}

function randomDriver(race) {
	const cars = race.session.drivers.filter((driver) => {
		return remainingMin(race, driver.car) === true;
	});
	if (cars.length === 0)
		return { error: "Impossible finish time, did the car teleport?" };
	const car = Math.floor(Math.random() * cars.length);
	console.log(cars[car].car);
	return cars[car].car;
}
function remainingMin(race, carNum) {
	const now = Date.now();
	const current = race.laps[carNum]
		? now - race.laps[carNum].lastCrossAt
		: null;
	const track = tracks.find((track) => track.id === race.trackId);
	return current === null || current > track.minLapMs;
}

function getRandomInt(min, max) {
	min = Math.ceil(min);
	max = Math.floor(max);
	return Math.floor(Math.random() * (max - min + 1)) + min;
}
