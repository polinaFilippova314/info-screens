# Race lifecycle (#11)

Server logic for one race, in `src/race.js`.
Events come from race-control (later) or from the browser console (for testing).

## Statuses

| Status     | Meaning                                           | Mode                      |
| ---------- | ------------------------------------------------- | ------------------------- |
| `running`  | cars are driving, modes can be changed            | safe / hazard / danger    |
| `finished` | chequered flag, cars return to the pit lane       | finish (can't be changed) |
| `ended`    | session is over, results stay on the leader board | danger                    |

## Events

| Event        | Data       | Allowed when                                       | What happens                                                               |
| ------------ | ---------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| `race:start` | —          | there are sessions AND (no race OR status `ended`) | `sessions[0]` moves into `race` (`shift()`), status `running`, mode `safe` |
| `race:mode`  | `{ mode }` | race status `running`                              | mode changes; `finish` also sets status `finished`                         |
| `race:end`   | —          | race status `finished`                             | status `ended`, mode `danger`                                              |

After every change: `broadcastState(io)`.
If an action is not allowed: `action:error` with `{ message }` is sent only to that page, nothing changes.

## How it is built

- `registerRaceHandlers(io, socket)` is called in `server.js` inside `connection`
- Each handler: checks first (send error + `return`), then actions
- Data from the client is never trusted: the mode is checked against the list,
  `data?.mode` protects the server if no data is sent
- `endsAt` is `null` for now, the timer comes in the next issue

## Testing

```bash
npm run test:race
```

- Runs the server with `--test-sessions`: `dev/test-sessions.js` adds 2 test sessions
- Open `/race-flags`, then in the browser console:

```js
socket.on("action:error", (e) => console.log(e));
socket.emit("race:start"); // green
socket.emit("race:mode", { mode: "hazard" }); // yellow
socket.emit("race:mode", { mode: "finish" }); // chequered
socket.emit("race:end"); // red
socket.emit("race:start"); // green, second race
```

- Remember to restart the server after changing server code
