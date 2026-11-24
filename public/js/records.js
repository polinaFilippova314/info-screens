// AI addition: monthly records page. The whole file was written by AI.
const socket = io();
const recordsList = document.getElementById("records-list");
const recordsEmpty = document.getElementById("records-empty");
const recordsMonth = document.getElementById("records-month");

// written by AI: lap time as "m:ss.mmm", e.g. 39540 -> "0:39.540"
function formatLapTime(ms) {
	const minutes = Math.floor(ms / 60000);
	const seconds = Math.floor((ms % 60000) / 1000);
	const millis = ms % 1000;
	return `${minutes}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

// written by AI: "2026-11" -> "November 2026"
function formatMonth(month) {
	const date = new Date(`${month}-01T00:00:00`);
	return date.toLocaleString("en-GB", { month: "long", year: "numeric" });
}

// written by AI: one cell of a row; textContent keeps driver names safe (no XSS)
function cell(text, className = "") {
	const span = document.createElement("span");
	span.textContent = text;
	span.className = className;
	return span;
}

// written by AI: draw the top 10 every time new records come from the server
function renderRecords({ month, top }) {
	recordsMonth.textContent = formatMonth(month);
	recordsList.replaceChildren();
	recordsEmpty.classList.toggle("hidden", top.length > 0);

	top.forEach((entry, index) => {
		const row = document.createElement("li");
		const date = new Date(entry.date).toLocaleDateString("en-GB");
		row.append(
			cell(index + 1),
			cell(entry.name),
			cell(`Car ${entry.car}`, "wide"),
			cell(date, "wide date"),
			cell(formatLapTime(entry.lapMs), "time"),
		);
		recordsList.append(row);
	});
}

socket.on("records", renderRecords);
