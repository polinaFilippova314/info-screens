import { broadcastState, state } from "./state.js";
import { tracks } from "./track.js";
export function lapTrackerHandler(io) {
	io.of("/lap-line-tracker").on("connection", (socket) => {
		broadcastState(io);
		console.log("in sockert io finc");
		socket.on("lap:cross", (sessionid, car) => {
			const result = updateCarLap(sessionid, car);
			if (result.error) {
				socket.emit("action:error", { message: result.error });
				return;
			}
			broadcastState(io);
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
    const track = tracks.find((track)=> track.id === race.trackId)
   
    if (!track) {
	    return { error: "Track configuration not found." };
    }

    if (current !== null && current < track.minLapMs){
        return { error: "Impossible finish time, did the car teleport?" };
    }
    
    race.laps[car] = {
		lapCount: (race.laps[car] ? race.laps[car].lapCount : 0) + 1,
		lastCrossAt: now,
		fastestLapMs: previous === null ? current : Math.min(current, previous),
	};

	return {};
}
