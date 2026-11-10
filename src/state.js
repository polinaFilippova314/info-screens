export const state = {
	sessions: [], // upcoming sessions, in order. sessions[0] = next to brief
	race: null, // the race on the track, or the last race
	mode: "danger", // current flag
};
export function broadcastState(io) {
	io.emit("state", state);
}
