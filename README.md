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

- Walk mode is the default. On a phone, use the pad: forward, back, turn left, turn right, and strafe. Drag the view to look.
- On a desktop, WASD or the arrow keys move, Q and E turn, and dragging looks around.
- You collide with walls and desks. Doors are the gaps between rooms, and the front door opens onto the sidewalk and parking lot.
- **Overview** switches to the map camera. **Walk** comes back. **Reset view** returns to the front door, or reframes the map.
- Walk up to a bot and tap them. The card shows the name, status, note, and, when they need Kyle, their question as plain text. **Reply in Grok Bot** opens `grokbot://app/v1/agent?id=...`.
- **Needs you** lists those bots and walks you over to them.
- The **Motto** sign is upright on the wall just inside the front door, beside the next doorway.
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

Agent ids are placeholders. In `roster.json` every bot has `"id": "PLACEHOLDER"`, and `AGENT_IDS` in `js/office.js` is marked the same way. Replace those values with the real Grok Bot ids.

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

4. **Access.** Zero Trust → Access → Applications → Add an application → Self-hosted.
   - Domain: the Pages hostname (for example `bot-office.pages.dev`).
   - Policy name: family. Action: **Allow**. Include → Selector **Emails** → `kyle.epley1418@gmail.com` and `tramellshelbye2@gmail.com`. Identity: **One-time PIN**.
   - Second policy, above the Allow policy: name `Status reporter`, action **Bypass**, only for writes. Use a rule expression:
     ```
     (http.request.method eq "POST" or http.request.method eq "PUT") and http.request.uri.path eq "/api/status"
     ```
     GET stays behind the email PIN, so questions are not public. POST and PUT still fail without the bearer token, which the Worker checks.

   That bypass is the simplest safe option. A service token also works (the reporter would send `CF-Access-Client-Id` and `CF-Access-Client-Secret` plus the bearer token) but it is more setup. Do not bypass GET.

5. **Reporter.** `POST` or `PUT` `https://<your-domain>/api/status` with `Authorization: Bearer <REPORT_TOKEN>` and the JSON above. `GET /api/status` returns the stored JSON with `cache-control: no-store`.

Until KV has a value, GET returns `{ "updated": null, "bots": {} }` and the office shows everyone idle.
