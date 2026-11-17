const socket = io();
socket.on("state", (state) => {
  const classCSS = modes[state.mode];
  document.body.className = classCSS;
});
