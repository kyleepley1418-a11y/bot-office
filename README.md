# Bot Office

A walkable 3D office for the assistant team. Each team has a room. Every bot has a low-poly body in the team color and its avatar on a face screen. Walk the halls to see who is working and who needs Kyle.

The private host is Cloudflare Pages behind Cloudflare Access. GitHub Pages still deploys the same files and shows the idle fallback in `status.json`, because it has no Worker or KV.

GitHub Pages URL: https://kyleepley1418-a11y.github.io/bot-office/

## Run it locally

```bash
python3 -m http.server 8765
```

Visit http://127.0.0.1:8765/

The page asks for `/api/status` first. A plain static server answers 404, and the office then uses `status.json`. That 404 in the console is the fallback working.

## Controls

- Walk mode is the default. On a phone, the left stick moves (forward, back, and strafe) and the right stick looks. Push the move stick farther to go faster. Drag the view to look, too.
- On a desktop, WASD or the arrow keys move, Q and E turn, and dragging looks around. The sticks work there as well.
- You collide with walls and desks. Doors are the gaps between rooms, and the front door opens onto the sidewalk and parking lot.
- **Overview** switches to the map camera. **Walk** comes back. **Reset view** returns to the front door, or reframes the map.
- Walk up to a bot and tap them. The card shows the name, status, note, and, when they need Kyle, their question as plain text. **Reply in Grok Bot** opens `grokbot://app/v1/agent?id=...`.
- **Joke Vault** adds **Tell me an Elon joke** on that card, then **Another one**. The jokes are part of the page. The same joke is never told twice in a row.
- **Needs you** lists those bots and walks you over to them.
- The **Motto** sign is on the far wall of the first room, to the right of the doorway ahead, facing the front door.
- Eight hidden finds are tucked around the rooms: a shelf, under desks, behind a plant, the coffee counter, a printer, and the wall by the Christmas tree. Tap one for a short line. Help shows `Easter eggs found: 3/8`, saved in this browser. Finding all eight plays a small celebration.
- **Refresh** reloads status. Coming back to the tab does too.

## Status

The page requests same-origin `/api/status` first, then `status.json`. It does not use a public feed. A missing bot is idle.

```json
{
  "updated": "2026-12-02T16:00:00-06:00",
  "bots": {
    "Finance Admin": {
      "status": "needs_kyle",
      "note": "A budget choice is waiting.",
      "question": "Which bill should be paid first?"
    }
  }
}
```

| Field | Meaning |
| --- | --- |
| `updated` | ISO timestamp, shown in America/Chicago. |
| `status` | `working`, `needs_kyle`, `idle`, or `paused`. |
| `note` | Short text. The API stores at most 120 characters. |
| `question` | Only for `needs_kyle`. Plain text, at most 600 characters. |

Desk lights stay put: green working, yellow idle, red needs Kyle, dim gray paused. Bots that need Kyle walk with a `!`. Idle bots sometimes wander or sit in the break room.

Each bot's Grok Bot agent id is in `roster.json` and in `AGENT_IDS` in `js/office.js`. **Reply in Grok Bot** uses that id.

## Day, night, and Christmas

Lighting follows America/Chicago. Windows and the sky outside show day, sunset, or a starry night, with warm lamps after dark. In December the break room gets a tree, string lights, garland, Santa hats, and light snow. The Theme menu can force that on or off.

## Install

The site is a PWA. In Chrome: **Install app** or **Add to Home screen**. `sw.js` caches the shell and always loads `/api/status` and `status.json` from the network.

## GitHub Pages

Pushing to `main` runs `.github/workflows/pages.yml`. That host only has the static fallback, so everyone there looks idle.

## Cloudflare Pages

Do these in the Cloudflare dashboard. This repo cannot create the project, the KV namespace, or the Access application for you.

1. **Create the Pages project** from this GitHub repo. Build command: leave empty. Build output directory: `/` (the repo root). The `functions` folder is the Pages Function. `wrangler.toml` names the KV binding `STATUS_KV`.

2. **Create the KV namespace.**
   ```bash
   npx wrangler kv namespace create STATUS_KV
   ```
   Put the printed id in `wrangler.toml` in place of `REPLACE_WITH_KV_NAMESPACE_ID`, and bind that namespace to the Pages project as `STATUS_KV` (Settings → Functions → KV namespace bindings).

3. **Set the secret** `REPORT_TOKEN` on the Pages project (Settings → Variables and secrets → Secret). Pick a long random value. The reporter sends it as `Authorization: Bearer <REPORT_TOKEN>`.

4. **Passcode, not Access.** The office lock is a passcode stored in KV. Cloudflare Access is not required. `GET /api/status` returns `401` `{"locked":true}` until the browser has a valid `bo_session` cookie. The page then shows the unlock card and keeps the idle `status.json` office behind it. `POST /api/status` does not use that cookie. It still requires `Authorization: Bearer <REPORT_TOKEN>`.

5. **Set the passcode** from your machine. Hash it locally and `POST /api/passcode` with the bearer token. The site never receives the passcode hash from the repo.

6. **Reporter.** `POST` or `PUT` `https://<your-domain>/api/status` with `Authorization: Bearer <REPORT_TOKEN>` and the JSON above. A signed-in browser `GET /api/status` returns the stored JSON with `cache-control: no-store`.

Until KV has a status value, a signed-in GET returns `{ "updated": null, "bots": {} }` and the office shows everyone idle.

## Passcode hash

`POST /api/passcode` body, written to KV key `passcode_hash`:

```json
{ "salt": "<hex>", "iterations": 100000, "hash": "<hex>" }
```

PBKDF2-SHA256, dklen 32. The password is the passcode's UTF-8 bytes with no trimming and no extra newline. The salt is the **decoded** hex bytes, not the hex string. `iterations` must be 100000. Cloudflare Workers WebCrypto PBKDF2 supports at most 100000 iterations. `POST /api/passcode` rejects a higher value with 400. A stored hash above that limit makes `POST /api/unlock` return an error instead of running PBKDF2. `salt` is 8 to 64 bytes (16 to 128 hex characters). `hash` is exactly 32 bytes (64 hex characters). Store lowercase hex.

This matches Python:

```python
import hashlib, os, json

passcode = "your-passcode"
salt = os.urandom(16)
iterations = 100_000
digest = hashlib.pbkdf2_hmac(
    "sha256",
    passcode.encode("utf-8"),
    salt,
    iterations,
    dklen=32,
)
body = {
    "salt": salt.hex(),
    "iterations": iterations,
    "hash": digest.hex(),
}
print(json.dumps(body))
```

`POST /api/unlock` with `{ "passcode": "..." }` checks that hash. Five wrong tries from one IP in 15 minutes return 429. Success sets cookie `bo_session` for 180 days: `HttpOnly; Secure; SameSite=Strict; Path=/`. The value is `<unix-expiry>.<hmac-hex>`. The HMAC is SHA-256, the key is the `REPORT_TOKEN` secret as UTF-8, and the message is the expiry decimal string as UTF-8. Help → **Lock** calls `POST /api/lock`, which clears the cookie.

GitHub Pages has no Worker, so `/api/status` 404s and that copy stays on the idle `status.json` fallback. Do not put question text in `status.json`.
