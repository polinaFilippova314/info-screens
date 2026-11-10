# Race countdown page (#13)

Route: `/race-countdown`
Who uses it: race drivers — a big screen with the time left in the race.

## What it shows

Only the remaining time, big, in the middle of the screen: `9:42`.
Shows `0:00` when no race is running.

## How it works

1. The server sends `state` every second while the race is running (with `remainingMs`)
2. `public/js/race-countdown.js` listens to `state`
3. `formatTime(ms)` turns milliseconds into `m:ss`
4. The text is written into `<div id="timer">` with `textContent`

## formatTime(ms)

- seconds = ms / 1000
- minutes = `Math.floor(seconds / 60)`
- seconds left = `Math.floor(seconds % 60)`
- `padStart(2, "0")` adds a leading zero: `5` → `05`
- Strings can't be changed: `padStart` returns a **new** string, so its result must be used

## Styles (Tailwind)

- `body`: black background, white text, full screen, content centered (flex)
- `#timer`: `text-[25vw]` (font size = 1/4 of the screen width), `tabular-nums`
  (all digits have the same width, so the time doesn't jump)

## Testing

1. `npm run test:race`
2. open `/race-countdown` → `0:00`
3. on another tab (`/race-flags`) in the console: `socket.emit("race:start")`
4. the timer counts down from `1:00`
