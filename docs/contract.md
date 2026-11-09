# Contract (#2)

This file is our agreement about **data** and **messages**.
Both A and B follow it, so we can work in parallel without waiting for each other.
If something here must change → discuss first, then update this file.

Fill in every `TBD`.

---

## 1. General rules

- [ ] **Event naming style.** Examples: `addDriver`, `add-driver`, `driver:add`.
      Pick one and use it everywhere.
      Decision: TBD

- [ ] **One big state event or many small events?**
  - One big: server always sends the whole state (`state:update`). Simple, every page
    gets everything and shows what it needs. More data sent, but our data is small.
  - Many small: separate events (`timer:update`, `mode:update`, `laps:update`...).
    Less data, but more events to agree on and more places for bugs.
    Decision: TBD

- [ ] **Page opened in the middle of a race.** How does it get the current state?
      (Example: the leader board screen is restarted during a race. It must show the race
      immediately, not wait for the next change.)
      Decision: TBD

---

## 2. State

What the server stores in memory. Write the fields and their types.

### Session

- [ ] How is a session identified? (id number? something else?)
- [ ] What does a session contain?
      Decision: TBD

### Driver

- [ ] Is a driver identified by name or by an id?
      (Name must be unique in a session, but the receptionist can **edit** the name.
      What happens to references to that driver after the edit?)
- [ ] Which car numbers exist? (1–8? any number?)
- [ ] How are cars assigned automatically?
      Decision: TBD

### Race

- [ ] Which sessions does the server need to know about at the same time?
      Think about: upcoming sessions, the next one to brief, the one running now,
      the last finished one (the leader board keeps showing it).
- [ ] Race mode values (exact strings): TBD
- [ ] Race status (not the same as mode!). Example: not started → running → finished → ended.
      Values: TBD
- [ ] **Timer:** store remaining time, or the time when the race ends?
      (Hint: if we store the end time, remaining time can always be calculated,
      and nothing has to be updated every second.)
      Decision: TBD

### Laps (per car)

- [ ] What do we need to store to calculate a lap time?
      (Hint: a lap time = time between two crossings.)
- [ ] Fields: TBD (lap count, fastest lap, ...?)
- [ ] What is shown for a car that has no completed lap yet?

---

## 3. Events

### Client → server (actions)

Fill in the name and the data each event sends.

| Action               | Sent by          | Event name | Data |
| -------------------- | ---------------- | ---------- | ---- |
| Add session          | front-desk       | TBD        | TBD  |
| Remove session       | front-desk       | TBD        | TBD  |
| Add driver           | front-desk       | TBD        | TBD  |
| Edit driver          | front-desk       | TBD        | TBD  |
| Remove driver        | front-desk       | TBD        | TBD  |
| Start race           | race-control     | TBD        | TBD  |
| Change mode          | race-control     | TBD        | TBD  |
| End session          | race-control     | TBD        | TBD  |
| Car crossed the line | lap-line-tracker | TBD        | TBD  |

### Server → client (updates)

| What changed            | Who needs it                                     | Event name | Data |
| ----------------------- | ------------------------------------------------ | ---------- | ---- |
| Sessions / drivers list | front-desk, next-race, race-control              | TBD        | TBD  |
| Race mode               | race-flags, leader-board, race-control, lap-line | TBD        | TBD  |
| Timer                   | race-countdown, leader-board, race-control       | TBD        | TBD  |
| Laps                    | leader-board                                     | TBD        | TBD  |
| Session ended           | lap-line, next-race, race-control                | TBD        | TBD  |

- [ ] **Errors.** If an action is invalid (duplicate driver name, 9th driver, changing mode
      after Finish), how does the server tell the page?
      Decision: TBD

- [ ] **Timer updates.** Send remaining time every second, or send the end time once and
      let each page count down by itself?
      Decision: TBD

---

## 4. Authentication

- [ ] How does a page send its access key? (when connecting, or as a separate event?)
- [ ] How does the server know which page/role is connecting?
- [ ] What does the server send back on wrong key? (remember: wait 500ms)
- [ ] Which events are allowed for which role?
      (Example: only race-control may change the mode.)
      Decision: TBD

---

## 5. Edge cases

Decide what should happen:

- [ ] "Start race" pressed but there are no sessions: TBD
- [ ] Receptionist removes the session that is currently running: TBD
- [ ] Receptionist edits drivers of the session that is currently running: TBD
- [ ] Lap button pressed before the race started: TBD
- [ ] A session has 0 drivers and is started: TBD

---

## 6. File structure

- [ ] Where does the shared state live, and who may change which part?
- [ ] Where does each part's server code live? (so `server.js` stays small)
- [ ] Where does browser code live? (inline in HTML or separate files in `public/`?)

| File        | Owner    | What's inside |
| ----------- | -------- | ------------- |
| `server.js` | together | TBD           |
| TBD         | A        | TBD           |
| TBD         | B        | TBD           |
