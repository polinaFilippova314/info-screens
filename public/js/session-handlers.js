Authentication("front-desk", "Front desk access", (socket) => {
	socket.on("state", (state) => {
		renderSessions(state.sessions, socket);
		renderActiveSession(state.race);
	});

	document.getElementById("new-session").onclick = () => {
		createNewSession(socket);
	};
});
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
		title.textContent = `Session ${index + 1} (${session.drivers.length}/8 drivers)`;

		const del = document.createElement("button");
		del.type = "button";
		del.textContent = "Delete session";
		del.onclick = (event) => {
			event.stopPropagation();
			deleteSession(socket, session.id);
		};

		item.append(title, del);
		item.addEventListener("click", () => {
			showDrivers(session, socket);
		});

		list.append(item);
	}
}

function showDrivers(session, socket) {
	const dialog = document.createElement("dialog");
	const input = document.createElement("input");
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
		socket.emit("driver:add", session.id, input.value.trim(), () => {
			input.value = "";
		});
	};

	const list = document.createElement("div");

	function fillList(session) {
		list.replaceChildren();
		for (const driver of session.drivers) {
			const row = document.createElement("p");
			row.textContent = `Car ${driver.car} - ${driver.name}`;

			//edit
			const edit = document.createElement("button");
			edit.textContent = "Edit";
			edit.onclick = () => {
				error.textContent = "";
				socket.emit(
					"driver:edit",
					session.id,
					driver.car,
					input.value.trim(),
					() => {
						input.value = "";
					},
				);
			};

			//remove :>
			const remove = document.createElement("button");
			remove.textContent = "Delete";
			remove.onclick = () => {
				error.textContent = "";
				socket.emit("driver:remove", session.id, driver.car, () => {
					input.value = "";
				});
			};

			row.append(edit, remove);
			list.append(row);
		}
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

	dialog.append(input, addBtn, error, list, close);
	document.body.appendChild(dialog);
	dialog.showModal();
}

function createNewSession(socket) {
	socket.emit("session:add");
}
function deleteSession(socket, sessionID) {
	socket.emit("session:remove", sessionID);
}
