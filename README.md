# Bot Office

A static 3D office for the assistant team. Each team has its own colored room. Every bot stands at a desk with a low-poly body in the team color and its avatar on a face screen. Open it on a phone or a desktop browser to see who is working and who needs Kyle.

Expected GitHub Pages URL, after Pages is enabled and `main` is deployed:

https://kyleepley1418-a11y.github.io/bot-office/

## Run it locally

The page is an ES module, so open it from a local server rather than a `file://` URL.

```bash
python3 -m http.server 8765
```

Then visit http://127.0.0.1:8765/

## Install on an Android home screen

The site is a PWA. In Chrome: menu, **Install app** or **Add to Home screen**. The name is **Bot Office**. It opens standalone.

`manifest.webmanifest` uses a relative `start_url` and `scope` of `./`, so on GitHub Pages the installed app opens `/bot-office/`. Icons are the 192 and 512 images, including maskable ones, plus an Apple touch icon.

`sw.js` caches the app shell (HTML, CSS, JS, roster, icons). **Status (the feed and `status.json`) is always fetched from the network and is never cached.**

## Controls

- Drag to orbit. Scroll or pinch to zoom. Right-drag, or two fingers, to slide.
- **Reset view** frames the office again. On a phone the frame is one column of rooms; swipe to the other columns or tap a team chip.
- Tap a bot for a card with its avatar, name, title, team, role, status, and note.
- **Needs you** lists every `needs_kyle` bot and flies the camera to that bot, wherever they are walking.
- **Lite mode / Full detail** lowers the pixel ratio on small or low-power devices. The choice is remembered on this browser. The office also starts in lite mode when the device asks for reduced data, reports 2 GB of memory or less, or is a narrow screen with four or fewer cores.
- **Refresh** reloads the live status. The page also reloads it when you come back to the tab. The request uses a cache-busting query string and `cache: "no-store"`.

## Live status

Status is live. Each bot runs a one-line report on the owner's computer, which rebuilds a privacy-filtered status and uploads it to a free public read-only JSON feed (`STATUS_FEED` in `js/office.js`). The site reads the feed first and falls back to this repo's `status.json` (all idle) if the feed is unreachable. The site does not invent status. A bot missing from the data is shown as idle. The format is:

```json
{
  "updated": "2026-12-01T21:00:00-06:00",
  "bots": {
    "Glad Scientist": { "status": "working", "note": "Sending the morning briefing." },
    "Finance Admin": { "status": "needs_kyle", "note": "A budget choice is waiting on you." }
  }
}
```

| Field | Meaning |
| --- | --- |
| `updated` | ISO timestamp. Shown in the HUD in `America/Chicago`. |
| `bots` | Object keyed by the bot's roster name. |
| `status` | `working`, `needs_kyle`, `idle`, or `paused`. Anything else is treated as idle. |
| `note` | Short public text, or `""`. |

The fallback `status.json` lists every bot as idle.

### What the lights and bodies do

Each desk has a stack light that stays at the desk:

| Status | Desk light | Bot |
| --- | --- | --- |
| `working` | Green | Stays at the desk and types |
| `idle` | Yellow | Dim. Sometimes wanders, and sometimes visits the break room, then comes back |
| `needs_kyle` | Red | Walks the office with a pulsing `!` overhead |
| `paused` | Dim gray, off | Stays at the desk, gray |

## Day and night

Lighting follows the real clock in `America/Chicago`, including a longer December night. The sky, the sun, and the windows move through day, sunrise or sunset, and a starry night. After dark the hanging lamps and a warm fill light keep the rooms readable. The HUD clock shows the Chicago time and the period.

## Christmas

In December (Chicago date) the office decorates itself: a tree in the break room, string lights, garland, Santa hats, and light snow outside the windows. The **Theme** menu can force it on, force it off, or leave it on Auto. The choice is saved on this browser.

## Hidden bits

Small objects are scattered in random spots each visit. Tap one for a joke, confetti, a pop, or a short dance. They are family-friendly.

The front wall has a **Motto** sign. Tap it and the page shows and speaks "Bot teams are the future, we are the future". Then every bot jumps and shouts "Woohoo! The future!" Sound is generated in the browser and only starts after that tap.

## Privacy

This site is public. It publishes bot names, titles, teams, avatars, short roles, and the status file. Role text stays generic: no family names, account names, health details, or amounts. There is no analytics and no tracker.

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`, which uploads the static site with `actions/upload-pages-artifact` and deploys it with `actions/deploy-pages`. No build step.

If GitHub Pages is not enabled yet, turn it on once:

**Settings → Pages → Build and deployment → Source: GitHub Actions.**

The first deploy happens on the next push to `main` after that setting is saved.
