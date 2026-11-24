Authentication("lap-line-tracker", "lap line tracker access", (socket) => {
	socket.on("action:error", ({ message }) => {
		document.getElementById("lap-crossing-error").textContent = message;
	});
	let automationEnabled = false;
	let latestState = null;

	function renderControls() {
		automationEnabled
			? renderAutomatedTracker(latestState.race, socket)
			: renderLapLineTracker(latestState.race, socket);
	}
	socket.on("auto", (isAutomatic) => {
		automationEnabled = isAutomatic;
		if (latestState) renderControls();
	});
	console.log(isAuto, automationEnabled);
	socket.on("state", (state) => {
		const sessionChanged =
			latestState?.race?.session.id !== state.race?.session.id;
		latestState = state;
		if (
			!state.race ||
			state.race.status === "ended" ||
			sessionChanged ||
			!automationEnabled
		) {
			isAuto = false;
		}
		if (!state.race || state.race.status === "ended" || sessionChanged) {
			renderControls();
		}
		renderCurrentTrack(state);
		renderActiveSession(state.race);
	});
});

let isAuto = false;
function renderCurrentTrack(state) {
	const race = state.race;
	const image = document.getElementById("current-track-map");
	const heading = document.getElementById("current-track-heading");
	const empty = document.getElementById("current-track-empty");
	document.getElementById("lap-race-timer").textContent = formatTime(
		state.remainingMs ?? 0,
	);

	if (race && race.trackId === undefined) race.trackId = "track-1";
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
	const container = document.getElementById(
		"lap-crossing-automation-container",
	);
	document.getElementById("lap-line-tracker-parent-container").hidden = false;
	list.replaceChildren();
	buttonList.replaceChildren();
	container.hidden = true;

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

function renderAutomatedTracker(race, socket) {
	const container = document.getElementById("lap-crossing-automation");
	const list = document.getElementById("lap-line-tracker-parent-container");
	const sessionMsg = document.getElementById("auto-session-msg");

	document.getElementById("lap-crossing-automation-container").hidden = false;
	container.replaceChildren();
	list.hidden = true;

	if (!race || race.status === "ended") {
		sessionMsg.textContent = "No active session";
		return;
	}
	sessionMsg.textContent = "Automatic lap tracking";
	const btn = document.createElement("button");
	btn.textContent = "Automate";
	btn.addEventListener("click", () => {
		isAuto = true;
		socket.emit("lap:cross-auto", race.session.id);
	});
	if (isAuto) {
		socket.emit("lap:cross-auto", race.session.id);
	}
	container.append(btn);
}
