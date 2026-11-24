// AI addition: monthly lap records.
// The whole file was written by AI. It only runs when the server starts with --records.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

const TOP_SIZE = 10;
const DATA_DIR = path.join(import.meta.dirname, "..", "data");
const RECORDS_FILE = path.join(DATA_DIR, "records.json");
const TMP_FILE = path.join(DATA_DIR, "records.json.tmp");

// month: "2026-11"
// top: best laps of this month, one entry per driver per race session, max 10
// archive: { "2026-10": [...top of that month] }
const records = {
	month: currentMonth(),
	top: [],
	archive: {},
};

let lastSavedJson = null;

// written by AI: the current month as "YYYY-MM" in server local time
function currentMonth() {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	return `${now.getFullYear()}-${month}`;
}

// written by AI: when a new month starts, move the old top to the archive and start empty
function rollMonth() {
	const month = currentMonth();
	if (records.month === month) {
		return;
	}
	if (records.top.length > 0) {
		records.archive[records.month] = records.top;
	}
	records.month = month;
	records.top = [];
}

// written by AI: safe write, same idea as saveState in state.js (tmp file + rename)
function saveRecords() {
	const json = JSON.stringify(records, null, 2);
	if (json === lastSavedJson) {
		return;
	}
	// written by AI: if saving fails (disk full, no rights, file busy), log it and keep running;
	// lastSavedJson is not updated, so the next change tries to save again
	try {
		mkdirSync(DATA_DIR, { recursive: true });
		writeFileSync(TMP_FILE, json);
		renameSync(TMP_FILE, RECORDS_FILE);
		lastSavedJson = json;
	} catch (err) {
		console.error("Could not save records: " + err.message);
	}
}

// written by AI: load records.json when the server starts; no file or broken file -> start empty
export function loadRecords() {
	try {
		const loaded = JSON.parse(readFileSync(RECORDS_FILE, "utf8"));
		records.month = loaded.month ?? records.month;
		records.top = Array.isArray(loaded.top) ? loaded.top : [];
		records.archive = loaded.archive ?? {};
	} catch (err) {
		if (err.code === "ENOENT") {
			console.log("No saved records yet, starting empty");
		} else {
			console.error("Could not load records: " + err.message);
		}
	}
	rollMonth();
	saveRecords();
}

// written by AI: after a race session ends, add each driver's best lap and keep the top 10
export function addRaceResults(race) {
	if (!race || !race.session) {
		return;
	}
	rollMonth();
	const date = new Date().toISOString();

	for (const driver of race.session.drivers) {
		const lapMs = race.laps?.[driver.car]?.fastestLapMs;
		if (typeof lapMs !== "number") {
			continue; // no finished lap -> nothing to record
		}
		// the same driver from the same session is recorded only once
		const already = records.top.some(
			(entry) =>
				entry.sessionId === race.session.id && entry.name === driver.name,
		);
		if (already) {
			continue;
		}
		records.top.push({
			name: driver.name,
			car: driver.car,
			sessionId: race.session.id,
			date,
			lapMs,
		});
	}

	records.top.sort((a, b) => a.lapMs - b.lapMs);
	records.top = records.top.slice(0, TOP_SIZE);
	saveRecords();
}

// written by AI: send the records to the public pages (namespace "/")
export function broadcastRecords(io) {
	io.emit("records", getRecordsForClients());
}

// written by AI: what the pages get (no archive, it can grow big)
export function getRecordsForClients() {
	rollMonth();
	return { month: records.month, top: records.top };
}
