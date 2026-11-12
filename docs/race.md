# Race & time (part B)

Everything about the race itself: start, flags, timer and the screens for drivers.

| Issue                   | Status  |
| ----------------------- | ------- |
| Race flags page         | ✅ done |
| Race lifecycle (server) | ✅ done |
| Race timer (server)     | ✅ done |
| Race countdown page     | ✅ done |
| Race control page       | ✅ done |
| Fullscreen button       | ⏳ todo |

---

## Files

| File                                                        | What's inside                                                            |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| `src/race.js`                                               | race events (`race:start`, `race:mode`, `race:end`), timer, `finishRace` |
| `src/state.js`                                              | shared state, `getStateForClients()`, `broadcastState()` (shared with A) |
| `public/race-flags.html`, `public/js/race-flags.js`         | flag screen                                                              |
| `public/race-countdown.html`, `public/js/race-countdown.js` | countdown screen                                                         |
| `public/race-control.html`                                  | Safety Official page (in progress)                                       |
| `styles/input.css`                                          | `.chequered` class for the finish flag                                   |
| `dev/cycle-modes.js`                                        | test helper: changes the flag every 2 seconds                            |
| `dev/test-sessions.js`                                      | test helper: adds 2 test sessions                                        |

---

## How it fits together

```
race-control ──race:start / race:mode / race:end──▶ server (src/race.js)
                                                      │ changes state
                                                      ▼
                                              broadcastState(io)
                                                      │ sends `state` to all namespaces
                         ┌────────────────────────────┼──────────────────────┐
                         ▼                            ▼                      ▼
                    race-flags                 race-countdown           leader-board ...
```

Pages never keep their own data. They only show the `state` the server sends.

---

## Security: namespaces

Each employee page connects to its own Socket.IO **namespace** with a key
(see `contract.md`, section 4).

- Race events exist **only** in `/race-control`:
  `registerRaceHandlers(io, socket)` is called on connection to `/race-control`
- Public pages connect to `/` — there are no race events there,
  so nobody can control the race without the Safety Official key
- `broadcastState` sends `state` to **all** namespaces:
  `/`, `/front-desk`, `/race-control`, `/lap-line-tracker`
- Every namespace sends `state` on connect, so a page opened mid-race shows everything at once

---

## Race lifecycle

```
(no race) → running → finished → ended → (next race: running) ...
```

| Status     | Meaning                                           | Mode                      |
| ---------- | ------------------------------------------------- | ------------------------- |
| `running`  | cars are driving, modes can be changed            | safe / hazard / danger    |
| `finished` | chequered flag, cars return to the pit lane       | finish (can't be changed) |
| `ended`    | session is over, results stay on the leader board | danger                    |

| Event        | Data       | Allowed when                                       | What happens                                                                             |
| ------------ | ---------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `race:start` | —          | there are sessions AND (no race OR status `ended`) | `sessions[0]` moves into `race` (`shift()`), status `running`, mode `safe`, timer starts |
| `race:mode`  | `{ mode }` | status `running`                                   | mode changes; `finish` → `finishRace()`                                                  |
| `race:end`   | —          | status `finished`                                  | status `ended`, mode `danger`                                                            |

- If an action is not allowed, the server sends `action:error` with `{ message }`
  only to that page, and nothing changes
- Each handler: checks first (error + `return`), then actions
- Data from the client is never trusted: the mode is checked against the list,
  `data?.mode` keeps the server alive if no data is sent
- The last race stays in `state.race` with status `ended` until the next start,
  so the leader board can show the results

---

## Timer

- The race lasts 10 minutes (`npm start`) or 1 minute (`npm run dev`), `RACE_DURATION_MS` in `config.js`
- On start: `state.race.endsAt = Date.now() + RACE_DURATION_MS`
- We store the **end time**, not the remaining time: it is written once and is always exact.
  `setInterval` is ~1ms late every tick, but the time is calculated from `endsAt` again each time,
  so the error doesn't add up
- While the race is running, a `setInterval` every 1000ms:
  - time is up → `finishRace(io)`
  - otherwise → `broadcastState(io)`

### finishRace(io)

One function for both ways a race can finish (Finish button and timer):
mode `finish`, status `finished`, `clearInterval(timerID)`, `timerID = null`, `broadcastState(io)`.

`timerID` is declared at the top of `src/race.js`, **not** inside `registerRaceHandlers`:
that function runs for every connection, and the timer is one for the whole server.

### remainingMs

Pages never calculate time themselves (device clocks can differ from the server clock).
`getStateForClients()` returns a **copy** of the state (`{ ...state }`) with `remainingMs`:

- status `running` → `Math.max(0, endsAt - Date.now())`
- otherwise → `0`

---

## Race flags page

Route: `/race-flags` — screens around the track instead of flag bearers. Only a colour, full screen.

| `state.mode` | Screen    | Class                   |
| ------------ | --------- | ----------------------- |
| `safe`       | green     | `bg-green-500`          |
| `hazard`     | yellow    | `bg-yellow-500`         |
| `danger`     | red       | `bg-red-500`            |
| `finish`     | chequered | `chequered` (own class) |

- `document.body.className = modes[state.mode]` — replaces all classes, so only one colour is active
  (`classList.add` would keep the old colours)
- `.chequered` in `styles/input.css`: `repeating-conic-gradient` makes a square of 4 cells, repeated

---

## Race countdown page

Route: `/race-countdown` — a big timer for drivers. Shows `0:00` when there is no race.

`formatTime(ms)`:

- minutes = `Math.floor(seconds / 60)`, seconds left = `Math.floor(seconds % 60)`
- `padStart(2, "0")` adds a leading zero (`5` → `05`).
  Strings can't be changed: `padStart` returns a **new** string, its result must be used

Styles: black background, white text, centered; `text-[25vw]` (huge digits),
`tabular-nums` (all digits the same width, so the time doesn't jump).

---

## Testing

| Command              | What it does                                                       |
| -------------------- | ------------------------------------------------------------------ |
| `npm run test:flags` | dev server + flags change every 2 seconds (no race control needed) |
| `npm run test:race`  | dev server (1 min race) + 2 test sessions                          |

Test helpers run only with their flags (`--test-flags`, `--test-sessions`);
`npm start` / `npm run dev` are not affected.

### Testing the race

1. `npm run test:race`
2. open `/race-control`, enter `SAFETY_KEY`
3. in `public/race-control.html`, inside the `Authentication` callback,
   temporarily add `window.s = socket;` (**remove before commit**)
4. keep `/race-flags` and `/race-countdown` open in other tabs
5. in the console on `/race-control`:

```js
s.on("action:error", (e) => console.log(e));
s.emit("race:start"); // flag green, timer starts
s.emit("race:mode", { mode: "hazard" }); // yellow
s.emit("race:mode", { mode: "finish" }); // chequered, timer stops, remainingMs 0
s.emit("race:end"); // red
s.emit("race:start"); // second race
```

From `/race-flags` (no key) `race:start` does nothing — this is expected.

---

## Things to remember

- Restart the server after changing **server** code; for **browser** code just refresh the page
- Tailwind puts only used classes into `style.css` → rebuild CSS after adding new classes
  (`npm run build:css`, or `npm run watch:css` while working). Use full class names in JS
- Own files are imported with `./` or `../` and `.js`; without `./` Node looks in `node_modules`
- `src/state.js` is shared with A — tell the teammate before changing it

## Race control page

Route: `/race-control` — the Safety Official's phone. Needs `SAFETY_KEY`.

`Authentication(...)` (from `public/js/auth.js`) asks for the key and gives us a `socket`
in the `/race-control` namespace. Everything that uses the socket is inside that callback.

| Phase    | When                          | Shown                                                    |
| -------- | ----------------------------- | -------------------------------------------------------- |
| before   | no race, or last race `ended` | drivers and cars of `state.sessions[0]` + **Start race** |
| running  | status `running`              | 4 mode buttons: Safe / Hazard / Danger / Finish          |
| finished | status `finished`             | **End session**                                          |

- `render(state)` runs on every `state`: picks the phase, shows one block
  (`classList.toggle("hidden", phase !== "...")`), rebuilds the driver list
- Buttons only **ask** the server (`socket.emit`), they never change the state themselves.
  The page updates when the new `state` comes back
- Mode buttons store their mode in `data-mode`; one loop adds all listeners
  (`const` in the loop, otherwise every button sends the last mode)
- Driver list: cleared with `replaceChildren()` every time (otherwise it grows),
  items made with `createElement` + `textContent` (never `innerHTML` with names — XSS)
- `action:error` is shown in `#error` and cleared with `setTimeout` after a few seconds
- Mobile first: big buttons, mode buttons in a 2×2 grid, colours like the flags
