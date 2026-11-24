function formatTime(ms) {
	const seconds = ms / 1000;
	const minutes = Math.floor(seconds / 60);
	const leftSeconds = Math.floor(seconds % 60);
	const strSeconds = `${leftSeconds}`;
	return `${minutes}:${strSeconds.padStart(2, "0")}`;
}
const modes = {
	safe: "bg-green-500",
	hazard: "bg-yellow-500",
	danger: "bg-red-500",
	finish: "chequered",
};
