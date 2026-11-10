# Race timer (#10)

The race lasts 10 minutes (`npm start`) or 1 minute (`npm run dev`), from `RACE_DURATION_MS` in `config.js`.

## How it works

- On `race:start` the server saves the moment the race ends:
  `state.race.endsAt = Date.now() + RACE_DURATION_MS`
- We store the end time, not the remaining time, so nothing has to be counted down by hand
  and the time is always exact
- While the race is running, the server sends `state` every second (`setInterval`)
- Every tick checks the time first:
  - time is up → `finishRace(io)`
  - otherwise → `broadcastState(io)`

## finishRace(io)

One function for both ways a race can finish (Finish button and timer):
mode → `finish`, status → `finished`, stop the interval (`clearInterval`), send `state`.

`timerID` is stored at the top of `src/race.js` (one timer for the whole server).
It must not be inside `registerRaceHandlers`, because that function runs for every connection.

## remainingMs

Pages never calculate time themselves (device clocks can differ from the server clock).
`getStateForClients()` in `src/state.js` adds `remainingMs` to a **copy** of the state:

- race status `running` → `endsAt - now` (never below 0)
- otherwise → `0`

Both `broadcastState` and the first `state` on connect use `getStateForClients()`.

## Testing

```bash
npm run test:race
```

In the browser console on `/race-flags`:

- `socket.emit("race:start")` → `remainingMs` goes down every second,
  after 1 minute the flag becomes chequered and `state` stops coming
- start the second race, then `socket.emit("race:mode", { mode: "finish" })` → `remainingMs` is `0`
