import { state } from "./state.js";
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
    console.log("can start");
  });
}
