## Documentation

- [Lap-line Tracker: counting, tracks, events and verification](docs/lap-line-tracker.md)
- [Shared contract](docs/contract.md)
- [Task checklist](docs/tasks.md)

## Access from other devices (ngrok)

The interfaces must be reachable from devices on other networks
(phones, tablets, the big screens). We use [ngrok](https://ngrok.com) for this.

1. Create a free account on ngrok.com and copy your authtoken from the dashboard.
2. Install ngrok (`brew install ngrok` on macOS, or download it from the dashboard)
   and add the token once:

   ```bash
   ngrok config add-authtoken <your-token>
   ```

3. Start the server in one terminal (with the access keys set):

   ```bash
   npm start
   ```

4. Start the tunnel in another terminal:

   ```bash
   ngrok http 3000
   ```

5. Copy the `Forwarding` URL (`https://xxxx.ngrok-free.app`) and open any interface on it,
   for example `https://xxxx.ngrok-free.app/race-control`.

Notes:

- Free ngrok may show a warning page first — click **Visit Site**.
- Free accounts also get one static domain: `ngrok http 3000 --url https://<your-domain>`,
  so the URL stays the same after restarts.
- Never commit the authtoken.

Tested: race-control on a phone (mobile data) controls race-flags and race-countdown
on a laptop in real time.
