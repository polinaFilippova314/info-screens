# Project skeleton setup

## Step 1: Initialize the project

```bash
npm init -y
npm install express socket.io
```

- `package.json` describes the project and its dependencies (like `go.mod`)
- `package-lock.json` stores exact versions (like `go.sum`) → commit it
- `node_modules/` contains downloaded libraries → do NOT commit, it is in `.gitignore`
- `"main"` in package.json changed to `server.js`

## Step 2: Minimal server

- `server.js` creates an Express app and an HTTP server (`http.createServer(app)`)
- We use the HTTP server directly because Socket.IO will be attached to it later
- Run: `node server.js` → open http://localhost:3000

## Step 3: Biome (linter + formatter)

```bash
npm install --save-dev --exact @biomejs/biome
npx @biomejs/biome init
```

- Config is in `biome.json` (uses `.gitignore`, so `node_modules` is skipped)
- `npm run lint` → show problems
- `npm run format` → fix formatting and safe issues
- Run `npm run format` before every commit

## Step 4: npm start / npm run dev

- `npm start` → `node server.js` → race lasts 10 minutes
- `npm run dev` → `node server.js --dev` → race lasts 1 minute
- `config.js` reads the `--dev` flag from `process.argv` and exports `RACE_DURATION_MS`
- We use a flag instead of an env variable so it works on every OS

## Step 5: Access keys check

Copy `.env.example` to `.env` once in the project root. The server loads it
automatically (Node.js 22.15+), so exporting keys in each terminal is optional.
Existing environment variables override `.env` values. The local `.env` file is
ignored by Git and stays when switching branches; each branch needs the loader
in `config.js` to use it.

In PowerShell:

```powershell
Copy-Item .env.example .env
npm.cmd run dev
```

- Required env variables: `RECEPTIONIST_KEY`, `SAFETY_KEY`, `OBSERVER_KEY`
- Checked in `config.js` before the server starts
- The code loops over the key names and collects missing or empty ones
- If any are missing → prints which ones + usage example, then `process.exit(1)` (1 = error)
- Keys are exported as an object `keys` (`receptionist`, `observer`, `safety`) for authentication later
- Run with keys:

```bash
export RECEPTIONIST_KEY=111
export SAFETY_KEY=222
export OBSERVER_KEY=333
npm start
```

## Step 6: Routes for all interfaces

- HTML pages are in `public/` (placeholders for now, just a title)
- Page names are in an array; a `for...of` loop registers a route for each:
  `/<page>` → sends `public/<page>.html`
- `res.sendFile` needs an absolute path → `path.join(__dirname, "public", ...)`
- Use `const` in the loop: without it `page` becomes one global variable and all routes
  would send the last page (closure bug)
- Pages: front-desk, race-control, lap-line-tracker, leader-board, next-race, race-countdown, race-flags

## Step 7: ES Modules + Socket.IO

- The project uses `import`/`export` (`"type": "module"` in package.json)
  - own files need the `.js` extension: `import ... from "./config.js"`
  - built-in modules use the `node:` prefix: `node:http`, `node:path`
  - `__dirname` → `import.meta.dirname`
- Socket.IO is attached to the existing HTTP server: `new Server(server)`
  → pages and sockets share one server and one port
- `io.on("connection", ...)` runs every time a browser connects
- Browser side (in HTML):

```html
<script src="/socket.io/socket.io.js"></script>
<script>
  const socket = io();
</script>
```

- Socket.IO serves its client library automatically at `/socket.io/socket.io.js`
- Use a relative path (not `localhost`) so it works from other devices
- `server.js` runs in Node, never load it in the browser

## Step 9: Tailwind CSS

- Installed as dev dependencies: `tailwindcss`, `@tailwindcss/cli`
- Input file: `styles/input.css` (contains `@import "tailwindcss";`)
- Output file: `public/css/style.css` — generated, not committed (in `.gitignore`)
- Link it in every page: `<link rel="stylesheet" href="/css/style.css">`
- Tailwind puts only the classes it finds in our HTML/JS into the output file
  → after adding new classes the CSS must be rebuilt

### Commands

- `npm start` / `npm run dev` → CSS is built automatically before the server starts
- `npm run watch:css` → run in a second terminal while working on pages,
  rebuilds CSS on every save (then just refresh the browser)
- `npm run build:css` → build CSS once by hand
