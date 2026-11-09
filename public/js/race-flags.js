const socket = io();
socket.on("state", (state) => {
	console.log(state);
});
