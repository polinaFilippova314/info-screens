const socket = io();
const modes = {
	safe: "bg-green-500",
	hazard: "bg-yellow-500",
	danger: "bg-red-500",
	finish: "chequered",
};
socket.on("state", (state) => {
	console.log(state);
	const classCSS = modes[state.mode];
	document.body.className = classCSS;
});
