Authentication("lap-line-tracker", "lap line tracker access", (socket) => {
	socket.on("action:error", ({ message }) => {
		document.getElementById("lap-crossing-error").textContent = message;
	});
	socket.on("state", (state) => {
		renderCurrentTrack(state);
		renderActiveSession(state.race);
		renderLapLineTracker(state.race, socket);
	});
});

function renderCurrentTrack(state) {
	const race = state.race;
	const image = document.getElementById("current-track-map");
	const heading = document.getElementById("current-track-heading");
	const empty = document.getElementById("current-track-empty");
	document.getElementById("lap-race-timer").textContent = formatTime(
		state.remainingMs ?? 0,
	);
	const hasTrack = Boolean(race && race.status !== "ended" && race.trackId);
	image.hidden = !hasTrack;
	empty.hidden = hasTrack;
	if (!hasTrack) {
		heading.textContent = "Waiting for a race";
		image.removeAttribute("src");
		return;
	}
	heading.textContent = race.trackId.replace("track-", "Track ");
	const source = `/images/tracks/${encodeURIComponent(race.trackId)}.svg`;
	if (image.getAttribute("src") !== source) image.src = source;
	image.alt = "track map";
}

function renderActiveSession(race) {
	const status = document.getElementById("active-session-status");
	const list = document.getElementById("active-drivers");
	list.replaceChildren();

	if (!race || race.status === "ended") {
		status.textContent = "No active session";
		return;
	}

	status.textContent =
		race.status === "running" ? "On track" : "Returning to pits";

	for (const driver of race.session.drivers) {
		const row = document.createElement("p");
		const car = document.createElement("span");
		car.textContent = `Car ${driver.car}`;
		const name = document.createElement("span");
		name.textContent = driver.name;
		const lap = document.createElement("span");
		lap.textContent = `lap: ${race.laps[driver.car]?.lapCount ?? 0}`;
		row.append(car, name, lap);
		list.append(row);
	}
}

function renderLapLineTracker(race, socket) {
	const list = document.getElementById("lap-line-tracker-container");
	const buttonList = document.getElementById("lap-line-tracker-buttons");

	list.replaceChildren();
	buttonList.replaceChildren();
	//     race = {
	//   session: { id: "550e8400-e29b-41d4-a716-446655440000", drivers: [...] },
	//   status: "running",                   // "running" | "finished" | "ended"
	//   endsAt: 1731150000000,               // server time (ms) when the timer ends
	//   laps: {
	//     1: { lapCount: 2, lastCrossAt: 1731149500000, fastestLapMs: 41230 },
	//     2: { lapCount: 1, lastCrossAt: 1731149510000, fastestLapMs: null },
	//   },
	// };
	if (!race || race.status === "ended") {
		list.textContent = "No active session ....";
		return;
	}
	for (const driver of race.session.drivers) {
		const btn = document.createElement("button");
		btn.textContent = `Car ${driver.car}`;
		btn.addEventListener("click", () => {
			document.getElementById("lap-crossing-error").textContent = "";
			socket.emit("lap:cross", race.session.id, driver.car);
		});
		buttonList.append(btn);
	}
}
