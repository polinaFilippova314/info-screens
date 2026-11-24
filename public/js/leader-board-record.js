// AI addition: record of the month on the leader board. The whole file was written by AI.
// It uses the socket from leader-board.js (loaded before this file), so there is no second connection.
// The server sends "records" only with --records, so without the flag this block stays hidden.

const monthRecord = document.getElementById("month-record");
const monthRecordName = document.getElementById("month-record-name");
const monthRecordTime = document.getElementById("month-record-time");

// written by AI: lap time as "m:ss.mmm", e.g. 39540 -> "0:39.540"
function formatRecordTime(ms) {
	const minutes = Math.floor(ms / 60000);
	const seconds = Math.floor((ms % 60000) / 1000);
	const millis = ms % 1000;
	return `${minutes}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

// written by AI: show the best lap of the month (first entry of the top), or hide the block
socket.on("records", ({ top }) => {
	const best = top[0];
	monthRecord.classList.toggle("hidden", !best);
	if (!best) {
		return;
	}
	monthRecordName.textContent = best.name;
	monthRecordTime.textContent = formatRecordTime(best.lapMs);
});
