const socket = io();
const timer = document.getElementById("timer");
socket.on("state", (state) => {
  const str = formatTime(state.remainingMs);
  timer.textContent = str;
});
