# AI addition: Records of the month

> This document and the code of the addition were written by AI, from our idea and our decisions.
> The base project works exactly as in the brief without this addition (see "How to run").

## What it is

The system remembers the **10 best lap times of the month** and shows them:

- on a new public screen, **`/records`** ("Records of the month");
- on the **leader board**, as "Record of the month" next to the timer.

When a race session is ended, the best lap of every driver in that session is checked.
If it is good enough, it goes into the monthly top 10. A new month starts with an empty top,
and the previous month is kept in an archive.

## Who it is for and why it matters

- **Race drivers.** In the base project the results disappear when the next race starts.
  With the records, a good lap is remembered, and drivers get a reason to come back
  and beat their own time or get into the top 10.
- **The racetrack.** Beachside Racetrack is in a touristic area with strong competition.
  A monthly ranking makes guests return and compete with each other, which means more race sessions.
- **Spectators.** On the leader board they can compare the current race with the best lap of the month.

## How to run

The addition is switched on only with the `--records` flag:

```bash
export RECEPTIONIST_KEY=111
export SAFETY_KEY=222
export OBSERVER_KEY=333

npm run records       # race lasts 10 minutes, with records
npm run records:dev   # race lasts 1 minute, with records
```

Then open `http://localhost:3000/records`.

Without the flag (`npm start`, `npm run dev`) the server works exactly as in the brief:
there is no `/records` page, nothing is saved about past races
("Past races are erased from the system for the MVP"), and the leader board looks the same.

## How it works

1. The Safety Official presses **End session** (`race:end` in `src/race.js`).
2. If `--records` is on, `addRaceResults(state.race)` runs:
   - for every driver with a finished lap (`fastestLapMs` is a number) it creates an entry
     `{ name, car, sessionId, date, lapMs }`;
   - all entries are sorted by `lapMs` and only the best 10 are kept.
3. The records are saved to `data/records.json` (safe write: temporary file, then rename).
4. The server sends the event **`records`** to the public pages.
   `/records` draws the table, the leader board shows the first place.
5. A page that connects later gets the records at once.

The records are a separate event, not part of `state`: `state` is sent every second during a race,
but the records change only once per session.

## Our decisions

- **One entry = the best lap of one driver in one race session.**
  The system only knows the driver's name, so it can't tell if "Anna" today and "Anna" last week
  are the same person. If the same person races three times, they can have three entries.
  Inside one session names are unique (a Front Desk rule), so name + session id is always one driver.
- **Records are written after End session**, when all laps of the race are counted.
- **Drivers without a finished lap are not recorded** — they have no lap time.
- **Monthly reset:** a new month starts with an empty top, the old top goes to `archive`.
- **Off by default**, behind the `--records` flag, so the base project is not changed.

## Files

| File                                          | What's inside                                                                              |
| --------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `src/records.js`                              | records in memory, load/save `data/records.json`, monthly reset, top 10, `records` event   |
| `src/race.js`                                 | after End session: `addRaceResults` + `broadcastRecords` (only with `--records`)           |
| `server.js`                                   | `loadRecords()` on start, `/records` route, records for a new page (only with `--records`) |
| `config.js`                                   | `isRecords` flag                                                                           |
| `public/records.html`, `public/js/records.js` | the "Records of the month" page                                                            |
| `public/js/leader-board-record.js`            | "Record of the month" block on the leader board                                            |

All new code is marked with `written by AI` comments.

## How to test

1. `npm run records:dev` (with the keys).
2. Create a session with drivers on Front Desk, start the race on Race Control.
3. On Lap-line Tracker tap each car at least twice, so it has a finished lap.
4. Finish, then End session.
5. `/records` and the leader board update at once, and `data/records.json` has the entries.
6. Run another race with a faster lap — it moves to first place.
7. Delete the `data` folder and start again — the server creates it and starts with empty records.
8. `npm run dev` without the flag — `/records` doesn't exist, no "Record of the month" on the leader board.

## Limitations

- Drivers are identified only by name (see "Our decisions").
- The archive of past months is saved but not shown on any page yet.
- The month is based on the server's local time.

## Working with AI

<!-- TODO: fill in yourselves, honestly — this is what the review asks about -->

- **Where AI helped the most:**
- **Where it fell short:**
- **Parts we don't fully understand:**
