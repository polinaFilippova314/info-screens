Authentication("race-control", "Race control access", (socket) => {
  socket.on("state", render);
  socket.on("action:error", (error) => {
    errorMes.textContent = error.message;
    setTimeout(() => {
      errorMes.textContent = "";
    }, 2000);
  });
  //add event listeners for buttons
  document.getElementById("start").addEventListener("click", () => {
    const onStart = () => socket.emit("race:start");
    areYouSure(onStart);
  });
  document.getElementById("end").addEventListener("click", () => {
    const onEnd = () => socket.emit("race:end");
    areYouSure(onEnd);
  });
  const duringBtn = document.querySelectorAll("[data-mode]");
  for (const btn of duringBtn) {
    btn.addEventListener("click", () => {
      socket.emit("race:mode", { mode: btn.dataset.mode });
    });
  }
});

//constatnt of divs
const beforeDIV = document.getElementById("before-race");
const duringDIV = document.getElementById("during-race");
const afterDIV = document.getElementById("after-race");
const containerForList = document.getElementById("list-of-drivers");
const errorMes = document.getElementById("error");

function render(state) {
  let phase;
  if (state.race === null || state.race.status === "ended") {
    phase = "before";
  } else if (state.race.status === "running") {
    phase = "running";
  } else {
    phase = "finished";
  }
  duringDIV.classList.toggle("hidden", phase !== "running");
  beforeDIV.classList.toggle("hidden", phase !== "before");
  afterDIV.classList.toggle("hidden", phase !== "finished");
  containerForList.replaceChildren();
  if (state.sessions[0] === undefined) {
    const noSession = document.createElement("li");
    noSession.textContent = "No new sessions";
    containerForList.appendChild(noSession);
    return;
  }
  for (const item of state.sessions[0].drivers) {
    containerForList.append(renderListDriver(item));
  }
}

//function that creates list item of driver
function renderListDriver(item) {
  const list = document.createElement("li");
  list.textContent = `Car number: ${item.car}, Driver: ${item.name}`;
  return list;
}
