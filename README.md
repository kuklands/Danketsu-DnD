# Danketsu: Dungeons of Ninava — Full Project Extract

**Build:** Web2 MVP v23 · save schema `danketsu_dnd_mvp_v5`
**Live:** https://community.iamstarchild.com/2812-danketsu-dnd-beta-v2
**Extracted:** 2026-12-22

## Layout

```
app/       The game itself — 3 static files, no build step, no backend.
  index.html    Page shell, 8 sections, mobile combat HUD
  app.js        2,607-line engine (constants → state → subsystems → wiring)
  styles.css    Dark neon theme, mobile-first

tests/     Puppeteer E2E harness (8 suites) + difficulty probes.
  run-tests.js          Main suite; writes reports/latest-results.json
  probe-winrate.js      100-encounter win-rate sampling per difficulty
  probe-adept.js        Adept-tier specific probe
  reports/              Last recorded run: 44 pass / 7 fail (2026-09-02)

docs/      Documentation.
  dev-document.md       643-line developer document, verified against source
  execution-plan.md     Original fast-track plan (Discord phases, mostly blocked)

legacy/    Discord bridge, not wired to the web client.
  discord_bot.py        discord.py 2.5.2 bot; needs a network where Discord is reachable
  requirements-discord.txt
```

## Running the game

No build step. Serve `app/` over any static HTTP server (not `file://` — the
wallet scripts and localStorage need an origin):

```bash
cd app && python3 -m http.server 9081
```

Then open http://localhost:9081. Guest mode works with no wallet at all.

## Running the tests

```bash
cd tests
npm install          # puppeteer
node run-tests.js    # expects the game on http://localhost:9081
node probe-winrate.js
```

## State of the build

Playable and live. Three things are open (detail in `docs/dev-document.md` §14):

1. **Koios CORS** — `api.koios.rest` rejects browser-origin requests, so `$handle`
   resolution and the manual wallet scan fail in-browser. Needs a small server-side
   proxy route. This is the one real blocker; it kills the no-extension mobile path.
2. **Difficulty balance** — Adept and Legend both sit at 100% win rate against
   targets of 40–80% and <60%. Player power stacks additively and outruns the
   enemy HP curve. Levers listed in §14; no numbers changed yet.
3. **Leaderboard is client-side** — scores live in the player's own localStorage
   and nothing is signed. Fine for a beta, must move server-side before any prize.

## Architecture in one paragraph

Vanilla JS, no framework, no bundler, no backend. All state is one global object
serialized to `localStorage`; the only network calls are read-only chain queries
(Cardano via Koios, Polygon via public RPC). New `state` fields require a manual
`||=` backfill line in `load()` — that block is the entire migration mechanism.
NFT holdings assign a clan, and clan membership grants permanent combat perks.
