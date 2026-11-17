const socket = io();
socket.on("state", (state) => {
  if (state.race !== null && state.race.laps !== undefined) {
    renderLeaders(state);
  }
  const classCSS = modes[state.mode];
  document.getElementById("status").className = classCSS;
});
//function helper to render leader board
function renderLeaders(state) {
  const list = document.getElementById("leaders");
  list.replaceChildren();
  const results = [];
  for (const driver of state.race.session.drivers) {
    let lapsCount = 0;
    let lapsBest = 0;
    if (state.race.laps[driver.car]?.lapCount !== undefined) {
      lapsCount = state.race.laps[driver.car].lapCount;
    }
    if (
      state.race.laps[driver.car]?.fastestLapMs !== undefined &&
      state.race.laps[driver.car]?.fastestLapMs !== null
    ) {
      lapsBest = state.race.laps[driver.car].fastestLapMs;
    }
    results.push({
      driverID: driver.car,
      driverName: driver.name,
      lapsCount,
      lapsBest,
    });
  }
  results.sort((a, b) => {
    if (a.lapsBest === 0 && b.lapsBest === 0) return 0;
    if (a.lapsBest === 0) return 1;
    if (b.lapsBest === 0) return -1;
    return a.lapsBest - b.lapsBest;
  });
  let position = 1;
  for (const li of results) {
    const listItem = document.createElement("li");
    const best = li.lapsBest !== 0 ? li.lapsBest + " ms" : "—";
    const values = [position, li.driverID, li.driverName, li.lapsCount, best];
    for (const value of values) {
      const span = document.createElement("span");
      span.textContent = value;
      listItem.append(span);
    }
    listItem.lastChild.className = "text-right tabular-nums";
    listItem.classList =
      "grid grid-cols-[4rem_6rem_1fr_6rem_10rem] gap-6 px-4 py-4 border-b border-gray-800";
    position++;
    list.appendChild(listItem);
  }
  const timeLeft = document.getElementById("time_left");
  const str = formatTime(state.remainingMs);
  timeLeft.textContent = str;
}
