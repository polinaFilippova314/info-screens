Authentication("front-desk", "Front desk access", (socket) => {
	socket.on("state", (state) => {
		renderSessions(state.sessions, socket);
	});

	document.getElementById("new-session").onclick = () => {
		createNewSession(socket);
	};
});
function renderSessions(sessions, socket) {
	const list = document.getElementById("session-list");
	list.replaceChildren();

	for (const session of sessions) {
		const item = document.createElement("div");

		const title = document.createElement("h2");
		title.textContent = `Session (${session.drivers.length}/8 drivers)`;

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

	addBtn.textContent = "Add driver";
	addBtn.onclick = () => {
		error.textContent = "";
		socket.emit("add:driver", session.id, input.value.trim(), (err) => {
			if (err.error) error.textContent = err.error;
			else input.value = "";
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
					"edit:driver",
					session.id,
					driver.name,
					input.value.trim(),
					(err) => {
						if (err.error) error.textContent = err.error;
						else input.value = "";
					},
				);
			};

			//remove :>
			const remove = document.createElement("button");
			remove.textContent = "Delete";
			remove.onclick = () => {
				error.textContent = "";
				socket.emit("remove:driver", session.id, driver.name, (err) => {
					if (err.error) error.textContent = err.error;
					else input.value = "";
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
		dialog.remove();
	});

	dialog.append(input, addBtn, error, list, close);
	document.body.appendChild(dialog);
	dialog.showModal();
}

function createNewSession(socket) {
	socket.emit("session:create");
}
function deleteSession(socket, sessionID) {
	socket.emit("session:delete", sessionID);
}
