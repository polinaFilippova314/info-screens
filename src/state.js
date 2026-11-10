export const state = {
  sessions: [], // upcoming sessions, in order. sessions[0] = next to brief
  race: null, // the race on the track, or the last race
  mode: "danger", // current flag
};
export function broadcastState(io) {
  io.emit("state", getStateForClients());
}

// for new var for timer
export function getStateForClients() {
  const extendedState = { ...state, remainingMs: 0 };
  if (state.race !== null && state.race.endsAt !== null) {
    extendedState.remainingMs = Math.max(0, state.race.endsAt - Date.now());
  }
  return extendedState;
}
