const socket = io();
socket.on("state", (state) => {
	const str = formatTime(state.remainingMs);
	const status = document.getElementById("active-session-status");
	status.textContent =
		state.race?.status === "running"
			? `Current race · ${str} remaining`
			: "Waiting for race control";

	const padlock = document.getElementById("active-session-heading");
	state.race?.status === "ended"
		? (padlock.textContent = "Proceed to the paddock.")
		: (padlock.textContent = "Get ready to race.");

	renderNextSession(state.sessions[0], status);
});

function renderNextSession(session, status) {
	const list = document.getElementById("active-drivers");
	list.replaceChildren();

	if (!session) {
		status.textContent = "No upcoming session";
		return;
	}

	for (const driver of session.drivers) {
		const row = document.createElement("p");
		const car = document.createElement("span");
		car.textContent = `Car ${driver.car}`;
		const name = document.createElement("span");
		name.textContent = driver.name;
		row.append(car, name);
		list.append(row);
	}
}
