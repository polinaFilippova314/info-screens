Authentication("front-desk", "Front desk access", (socket) => {
	// It listens for the "state" event from the server, which contains the current state of the sessions and race.
	// When the state is received, it calls renderSessions and renderActiveSession to update the UI.
	socket.on("state", (state) => {
		renderSessions(state.sessions, socket);
		renderActiveSession(state.race);
		renderRaceInfo(state);
	});

	document.getElementById("new-session").onclick = () => {
		createNewSession(socket);
	};
});

function renderRaceInfo(state) {
	const info = document.getElementById("race-info-content");
	info.replaceChildren();

	const flagInfo = document.createElement("p");
	const sessionid = document.createElement("p");
	const raceTimer = document.createElement("p");

	flagInfo.textContent = `Race state:${state.mode}`;
	sessionid.textContent = `Session id:${state.race?.session.id}`;
	raceTimer.textContent = `Time left:${formatTime(state.remainingMs ?? 0)}`;
	info.append(sessionid, raceTimer, flagInfo);
}

// this renders the list of active sessions and the active session status on the front desk page.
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
		row.append(car, name);
		list.append(row);
	}
}

function renderSessions(sessions, socket) {
	const list = document.getElementById("session-list");
	list.replaceChildren();

	for (const [index, session] of sessions.entries()) {
		const item = document.createElement("div");

		const title = document.createElement("h2");
		title.textContent = `Session ${index + 1} (`;
		const count = document.createElement("span");
		count.textContent = ` ${session.drivers.length} / 8 `;
		count.className = "session-count";
		title.append(count, " drivers)");

		const manage = document.createElement("button");
		manage.type = "button";
		manage.id = `manage-session-${session.id}`;
		manage.textContent = "Manage drivers";
		manage.setAttribute(
			"aria-label",
			`Manage drivers for Session ${index + 1}`,
		);
		manage.setAttribute("aria-haspopup", "dialog");
		manage.onclick = () => showDrivers(session, socket);

		const del = document.createElement("button");
		del.type = "button";
		del.id = `delete-session-${session.id}`;
		del.textContent = "Delete session";
		del.setAttribute("aria-label", `Delete Session ${index + 1}`);
		del.onclick = () => {
			const deleteRace = () => deleteSession(socket, session.id);
			areYouSure(
				deleteRace,
				`Delete Session ${index + 1} and all its drivers?`,
			);
		};

		item.append(title, manage, del);

		list.append(item);
	}
}

// list the drivers in a session and allow adding, editing, and removing drivers.
// It creates a dialog with an input field for the driver's name, a button to add the driver, and a list of existing drivers with edit and delete buttons.
// It listens for state updates from the server to keep the list current.
function showDrivers(session, socket) {
	const dialog = document.createElement("dialog");
	const input = document.createElement("input");
	input.placeholder = "Add/Edit driver name"
	const desc = document.createElement("span")
	desc.className = "block px-3 py-1 text-md text-gray-400"
	desc.textContent = "Select Add to create a new session, or select Edit to an existing session to update it."
	const select = document.createElement("select");
	select.className =
		"min-h-11 w-full min-w-0 cursor-pointer rounded border border-panel-border bg-page px-3.5 py-2.5 font-race text-base text-content transition-colors hover:border-content-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
	select.setAttribute("aria-label", "Car number");
	const addBtn = document.createElement("button");
	const error = document.createElement("p");
	error.setAttribute("role", "alert");
	function showError({ message }) {
		error.textContent = message;
	}
	socket.on("action:error", showError);

	addBtn.textContent = "Add driver";
	addBtn.onclick = () => {
		error.textContent = "";
		socket.emit("driver:add", session.id, input.value, select.value, () => {
			input.value = "";
		});
	};

	const list = document.createElement("div");
	let lastCars = null;
	function fillList(session) {
		list.replaceChildren();
		for (const driver of session.drivers) {
			const row = document.createElement("p");
			row.textContent = `Car ${driver.car} - ${driver.name}`;

			//edit
			const edit = document.createElement("button");
			edit.textContent = "Edit";
			edit.onclick = () => {
				const editDriver = () => {
					error.textContent = "";
					socket.emit(
						"driver:edit",
						session.id,
						driver.car,
						input.value,
						() => {
							input.value = "";
						},
					);
				};
				areYouSure(
					editDriver,
					`Rename "${driver.name}" (Car ${driver.car}) to "${input.value}"?`,
				);
			};

			//remove :>
			const remove = document.createElement("button");
			remove.textContent = "Delete";
			remove.onclick = () => {
				const deleteDriver = () => {
					error.textContent = "";
					socket.emit("driver:remove", session.id, driver.car, () => {
						input.value = "";
					});
				};
				areYouSure(
					deleteDriver,
					`Delete "${driver.name}" (Car ${driver.car})?`,
				);
			};

			row.append(edit, remove);
			list.append(row);
		}

		const cars = freeCar(session);
		if (lastCars === null || cars.toString() !== lastCars.toString()) {
			console.log(lastCars, ">>", cars);
			select.replaceChildren();
			const option = document.createElement("option");
			option.textContent = `Choose a car`;
			select.appendChild(option);
			for (const car of cars) {
				const option = document.createElement("option");
				option.value = car;
				option.textContent = `Car - ${car}`;

				select.appendChild(option);
			}
		}
		lastCars = cars;
	}

	fillList(session);

	function updateList(state) {
		const updated = state.sessions.find((s) => s.id === session.id);
		if (updated) fillList(updated);
		else dialog.close();
	}
	socket.on("state", updateList);

	const close = document.createElement("button");
	close.textContent = "Close";
	close.onclick = () => dialog.close();
	dialog.addEventListener("close", () => {
		socket.off("state", updateList);
		socket.off("action:error", showError);
		dialog.remove();
	});

	dialog.append(input, desc, select, addBtn, error, list, close);
	document.body.appendChild(dialog);
	dialog.showModal();
}
function freeCar(session) {
	const used = new Set(session.drivers.map((d) => d.car));
	const cars = [];
	for (let car = 1; car <= 8; car++) {
		if (!used.has(car)) {
			cars.push(car);
		}
	}
	return cars;
}

function createNewSession(socket) {
	socket.emit("session:add", (session) => {
		showDrivers(session, socket);
	});
}
function deleteSession(socket, sessionID) {
	socket.emit("session:remove", sessionID);
}
