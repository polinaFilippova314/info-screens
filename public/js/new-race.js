
socket.on("state", (state) => {
    const str = formatTime(state.remainingMs);
    const status = document.getElementById("active-session-status")
    status.textContent = `${state.race.status}  (${str})`;

    renderNextSession(state.sessions[0], status);
});

function renderNextSession(session, status) {
	const list = document.getElementById("active-drivers");
	list.replaceChildren();

	if (!session) {
		status.textContent = "No active session";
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