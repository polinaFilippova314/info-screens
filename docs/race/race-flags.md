# Race flags page (#12)

Route: `/race-flags`
Who uses it: race drivers — screens around the track replace the flag bearers.

## What it shows

Only a colour, full screen, nothing else.

| `state.mode` | Screen                |
| ------------ | --------------------- |
| `safe`       | solid green           |
| `hazard`     | solid yellow          |
| `danger`     | solid red             |
| `finish`     | chequered black/white |

## How it works

1. The server sends `state` (on connect and after every change)
2. `public/js/race-flags.js` listens to `state`
3. It takes the Tailwind class for `state.mode` from the `modes` object
4. It sets `document.body.className` to that class

## Files

| File                      | What's inside                                         |
| ------------------------- | ----------------------------------------------------- |
| `public/race-flags.html`  | page markup, loads Socket.IO, CSS and `race-flags.js` |
| `public/js/race-flags.js` | listens to `state`, paints the screen                 |
| `styles/input.css`        | `.chequered` class for the finish flag                |
| `dev/cycle-modes.js`      | test helper, changes the mode every 2 seconds         |

## Notes

- Class names in JS must be complete (`"bg-green-500"`), because Tailwind finds classes
  as plain text. A name built from parts (`"bg-" + color`) will not be found.
- `className = ...` replaces all classes, so only one colour is active at a time.
  `classList.add` would keep the old colours, and the wrong one could win.
- `.chequered` uses `repeating-conic-gradient`: a square split into 4 parts
  (black, white, black, white), repeated over the whole screen.

## Testing without race control

```bash
npm run test:flags
```

- Runs `node server.js --dev --test-flags`
- `dev/cycle-modes.js` changes `state.mode` every 2 seconds and calls `broadcastState`
- Only runs with the `--test-flags` flag; `npm start` / `npm run dev` are not affected
- Open `/race-flags` and watch the colour change: red → green → yellow → chequered
