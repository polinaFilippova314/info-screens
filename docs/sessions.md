# Sessions and Front Desk (#4, #5)

Front Desk (`/front-desk`) manages upcoming sessions in `state.sessions`.
Server logic is in `src/race-session.js`; browser logic and authentication setup
are in `public/js/session-handlers.js`, using the shared `public/js/auth.js` helper.

## Using Front Desk

1. Enter the receptionist access key. A valid saved key is reused in the same browser tab.
2. Click **+ new session** to append an empty session to the queue.
3. Click **Manage drivers** on a session to open its driver dialog.
4. Type a name, choose an available car from the dropdown, and click **Add driver**.
5. To rename a driver, type the new name in that same input, then click **Edit** beside the driver.
6. Click **Delete** beside a driver to remove them, or **Close** to leave the dialog.
7. Click **Delete session** in the main list to remove an upcoming session.

Validation errors appear in the dialog. Successful driver actions clear the input.
The main list and open dialog refresh when updated state arrives. Closing a dialog
removes its state and error listeners; deleting its session also closes it.
The car dropdown is rebuilt on each state update and resets to **Choose a car**.
Choose the car again before submitting if an update resets the selection.

## IDs, names, and cars

- New sessions get a UUID string. Development test sessions currently use numeric IDs.
- Displayed `Session 1`, `Session 2`, etc. represent current queue positions.
  Deleting or starting the first session makes the next session display as `Session 1`.
  Display numbers are never sent as IDs; stored IDs remain unchanged.
- Edit/delete identify a driver by **session ID and numeric car number**. Renaming keeps the car number.
- Each session permits at most 8 drivers, with case-insensitive unique names.
- Empty names are rejected. The server trims the submitted name before validation.
- The receptionist chooses a car from the available numbers 1 through 8; assignment
  is no longer automatically the lowest free number. Removing a driver frees that number.
- The server rejects a missing selection and car values that are not integers from 1 through 8.
- Edits can keep the current name or change capitalization, but cannot take another driver's name.
- Started sessions leave the upcoming queue and cannot be managed through these handlers.

## Socket messages

These events use the authenticated `/front-desk` namespace and positional arguments:

| Event            | Arguments                     | Result                                                     |
| ---------------- | ----------------------------- | ---------------------------------------------------------- |
| `session:add`    | none                          | Append an empty session, then broadcast state              |
| `session:remove` | `sessionId`                   | Remove the matching upcoming session, then broadcast state |
| `driver:add`     | `sessionId, name, car, reply` | Acknowledge `{ car, name }` on success                     |
| `driver:edit`    | `sessionId, car, name, reply` | Acknowledge `{ car, name }` on success                     |
| `driver:remove`  | `sessionId, car, reply`       | Acknowledge `{}` on success                                |

Successful driver actions broadcast the full state, including `remainingMs`, to
`/`, `/front-desk`, `/race-control`, and `/lap-line-tracker`. Rejected driver actions
send `action:error` with `{ message }` only to the requester and do not broadcast
or call the success acknowledgement. The open dialog has one error listener that
displays the message; failed actions preserve the input. Success acknowledgements
clear the input. Connecting Front Desk triggers an initial broadcast.

The selected `car` is sent as the dropdown's string value. The server converts it
with `Number(car)` and stores it as a number. Edit/remove use the stored numeric
car number; their arguments have not changed.

## Known limitation

The dropdown excludes already assigned cars, but `addDriver()` does not yet reject
an already-used car number on the server. Two receptionist tabs with stale options
can therefore assign the same car twice. Unique car numbers remain a contract
requirement; the dropdown alone does not enforce it across clients.

## Manual verification

- Open Front Desk, authenticate, create two sessions, and confirm queue numbering.
- Add a driver with a chosen available car; confirm that exact number is assigned.
- Rename and remove a driver; verify the open dialog updates without reloading.
- Submit without selecting a car; expect a visible error and no added driver.
- Try car values outside 1–8 and fractional values; expect rejection without state changes.
- Try an empty name, a case-insensitive duplicate, and a ninth driver; expect visible errors.
- Rename a driver without changing spelling, then change only capitalization; both should work.
- Remove a driver; verify the freed number reappears in the dropdown and can be selected.
- Delete the first session; confirm the remaining session becomes `Session 1` and no dialog opens.
- Open a second Front Desk tab; verify initial state and subsequent changes appear in both tabs.
