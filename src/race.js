import { broadcastState, state } from "./state.js";
export function registerRaceHandlers(io, socket) {
  socket.on("race:start", () => {
    if (state.sessions.length === 0) {
      socket.emit("action:error", { message: "There are no sessions now" });
      return;
    }
    if (state.race !== null && state.race.status !== "ended") {
      socket.emit("action:error", {
        message: "There is a race now. Try later.",
      });
      return;
    }
    const session = state.sessions.shift();
    state.race = {
      session,
      status: "running",
      endsAt: null,
      laps: {},
    };
    state.mode = "safe";
    broadcastState(io);
  });
}
