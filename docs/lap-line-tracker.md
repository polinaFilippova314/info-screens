# Lap-line Tracker

The authenticated observer page at `/lap-line-tracker` records car crossings.
Race control starts and ends races; the tracker does not control the race lifecycle.

## Files

| File                            | Purpose                                            |
| ------------------------------- | -------------------------------------------------- |
| `src/laps.js`                   | Crossing handler, validation and lap calculations  |
| `src/track.js`                  | Five sample tracks and random track selection      |
| `src/race.js`                   | Assigns `race.trackId` once at race start          |
| `public/lap-line-tracker.html`  | Tailwind layout, map, timer, lineup and buttons    |
| `public/js/lap-line-tracker.js` | Renders state, sends crossings and displays errors |
| `public/js/utils.js`            | Shared `formatTime()` helper                       |
| `public/images/tracks/`         | SVG circuit maps                                   |

## Connection and events

The page authenticates on `/lap-line-tracker` using `OBSERVER_KEY`.
The server broadcasts state on connection, so an existing race appears immediately,
even during Finish mode. Running races also broadcast timer updates every second.

In manual mode, each car button sends the session ID and car number as positional arguments.

```js
socket.emit("lap:cross", race.session.id, driver.car);
```

Send the session ID unchanged (UUID strings for normal sessions, numbers in some
development fixtures). The car number must be numeric. There is no success
acknowledgement: accepted crossings broadcast the updated whole state. Failures
send `action:error` with `{ message }` only to the requester and do not broadcast.

The server sends the boolean `auto` flag once per tracker connection. When enabled,
the page shows an **Automate** button that emits `lap:cross-auto` with the session ID.
The server ignores manual clicks in this mode. Once started, a shared server timer
checks every 2.5 seconds for a car eligible to cross based on the track's minimum
lap time. The timer stops when it detects that the session ended or changed.

## Lap counting

Starting a race creates `laps: {}`; it does not record an initial crossing.

1. First crossing starts lap 1: `lapCount: 1`, `lastCrossAt: now`, `fastestLapMs: null`.
2. Second crossing completes the first timed lap and starts lap 2.
3. Further accepted crossings increment the count and keep the shortest completed time.

Data lives at `race.laps[car]`. The server reads its clock once per crossing and
calculates elapsed time from the previous accepted timestamp. No completed lap
means no fastest time; the leader board should show a dash rather than zero.

Both `running` and `finished` races accept crossings. A missing or `ended` race
rejects them. Finish mode means cars are returning to the pits, not that counting stops.

## Track validation

At race start, a random track ID is assigned to `race.trackId`. Each configuration
contains `id`, `svg`, `lengthMetres`, and `minLapMs`. Maps and timings are illustrative
sample data, not surveyed circuits or measured lap limits.

Before updating a lap, the server validates the session ID, car membership and
track configuration. After the first crossing, elapsed time must be at least
`minLapMs`. Exactly the minimum is accepted. Track length is descriptive and does
not calculate the minimum time automatically.

Rejected crossings leave the count, fastest time and last timestamp unchanged.
The error appears above the buttons and clears on the next attempt.
A new race gets a configured track ID. If a race exists without a `trackId` when
the tracker connects, the server defaults it to `track-1`. An unrecognized ID
produces a track configuration error on manual crossings.

## Display

- In manual mode, large buttons identify current cars (`Car 1`, etc.).
- The lineup shows car numbers, driver names and lap counts.
- The current track ID selects the map; the timer uses server `remainingMs` and `formatTime()`.
- Timer and lap counts refresh on each state update. The crossing controls stay in place during ordinary updates for the same active session.
- The lap controls sit directly below the map and timer panel. The map image is hidden below 640 px.
- Finish mode keeps the buttons available and the timer shows zero.
- With no race or an ended session, buttons are removed and a message is displayed.
- Tailwind breakpoints adapt the panels and button grid for narrow and wide screens.

## Verification

- Open the tracker during a race and confirm initial state, map and timer.
- Confirm that timer updates preserve the car buttons during an active session.
- In automatic mode, click **Automate** and confirm that laps update and the button disappears when the session ends.
- First crossing: count 1, fastest time null.
- Wait at least `minLapMs`; the next crossing produces the first completed lap time.
- Complete slower and faster laps; confirm the shortest time is retained.
- Click too soon; confirm an error without any lap-data change.
- Finish the race; confirm valid crossings still count, including after refreshing.
- End the session; confirm buttons disappear and server requests are rejected.
- Invalid session IDs and car numbers must leave state unchanged.
- Check eight cars and long names in portrait and landscape on a real browser.

Portrait and landscape layouts still need interactive browser verification.

## Separate known issue

State saving can fail on a fresh checkout when the ignored `data/` directory is
missing (`ENOENT` writing `state.json.tmp`). Persistence is a separate issue and
is not changed by the lap tracker work.
