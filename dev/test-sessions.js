import { state } from "../src/state.js";
const session1 = {
  id: 1,
  drivers: [
    { car: 1, name: "Anna" },
    { car: 2, name: "Peter" },
  ],
};
const session2 = {
  id: 2,
  drivers: [
    { car: 1, name: "Polina" },
    { car: 2, name: "Colin" },
  ],
};
export function addTestSessions() {
  state.sessions.push(session1, session2);
}
