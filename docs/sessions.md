# Sessions and Front Desk (#4, #5)

Front Desk (`/front-desk`) manages upcoming sessions in `state.sessions`.
Server logic is in `src/race-session.js`; browser logic and authentication setup
are in `public/js/session-handlers.js`, using the shared `public/js/auth.js` helper.

## Using Front Desk

1. Enter the receptionist access key. A valid saved key is reused in the same browser tab.
2. Click **+ new session** to append an empty session to the queue.
3. Click a session to open its driver dialog.
4. Type a name in the dialog's input and click **Add driver**.
5. To rename a driver, type the new name in that same input, then click **Edit** beside the driver.
6. Click **Delete** beside a driver to remove them, or **Close** to leave the dialog.
7. Click **Delete session** in the main list to remove an upcoming session.

Validation errors appear in the dialog. Successful driver actions clear the input.
The main list and open dialog refresh when updated state arrives. Closing a dialog
removes its state and error listeners; deleting its session also closes it.

## IDs, names, and cars

- New sessions get a UUID string. Development test sessions currently use numeric IDs.
- Displayed `Session 1`, `Session 2`, etc. represent current queue positions.
  Deleting or starting the first session makes the next session display as `Session 1`.
  Display numbers are never sent as IDs; stored IDs remain unchanged.
- Edit/delete identify a driver by **session ID and numeric car number**. Renaming keeps the car number.
- Each session permits at most 8 drivers, with case-insensitive unique names.
- Empty names are rejected. The browser trims name input before sending it.
- Adding assigns the lowest free car number from 1 through 8. Removing a driver frees that number.
- Edits can keep the current name or change capitalization, but cannot take another driver's name.
- Started sessions leave the upcoming queue and cannot be managed through these handlers.

## Socket messages

These events use the authenticated `/front-desk` namespace and positional arguments:

| Event            | Arguments                     | Result                                                     |
| ---------------- | ----------------------------- | ---------------------------------------------------------- |
| `session:add`    | none                          | Append an empty session, then broadcast state              |
| `session:remove` | `sessionId`                   | Remove the matching upcoming session, then broadcast state |
| `driver:add`     | `sessionId, name, reply`      | Acknowledge `{ car, name }` on success                     |
| `driver:edit`    | `sessionId, car, name, reply` | Acknowledge `{ car, name }` on success                     |
| `driver:remove`  | `sessionId, car, reply`       | Acknowledge `{}` on success                                |

Successful driver actions broadcast the full state, including `remainingMs`, to
`/`, `/front-desk`, `/race-control`, and `/lap-line-tracker`. Rejected driver actions
send `action:error` with `{ message }` only to the requester and do not broadcast
or call the success acknowledgement. The open dialog has one error listener that
displays the message; failed actions preserve the input. Success acknowledgements
clear the input. Connecting Front Desk triggers an initial broadcast.

## Manual verification

- Open Front Desk, authenticate, create two sessions, and confirm queue numbering.
- Add, rename, and remove a driver; verify the open dialog updates without reloading.
- Try an empty name, a case-insensitive duplicate, and a ninth driver; expect visible errors.
- Rename a driver without changing spelling, then change only capitalization; both should work.
- Remove a driver and add another; verify the freed car number is reused.
- Delete the first session; confirm the remaining session becomes `Session 1` and no dialog opens.
- Open a second Front Desk tab; verify initial state and subsequent changes appear in both tabs.
