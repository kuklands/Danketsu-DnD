# Danketsu DnD — Execution Plan (Fast Track)

## Goal
Ship Discord support as fast as possible for the existing Danketsu DnD beta while keeping Telegram and web flows stable.

## Current baseline (already live)
- Web beta live: `/preview/93c30afc/`
- Public share page live
- Telegram bot connected + command pack + reminders
- Cardano + Polygon wallet hooks in MVP
- Interactive encounter loop + lore forge

## Workflow (Plan-Driven)
For every new feature request:
1. Add/update this plan first
2. Build smallest working slice
3. Verify it live
4. Share test instructions
5. Move to next slice

---

## Phase A — Discord Fast Setup (now)
- [x] Install `discord-bot` skill (fastest route)
- [x] Collect secure Discord credentials
- [ ] Connect bot and validate it can post in target channel
  - Blocked in current runtime: Discord requests return Cloudflare/403 from this environment.
  - Next route: run bridge from user-controlled network/VPS, then verify channel post.
- [ ] Add command parity with Telegram:
  - `/dank_stats`
  - `/dank_daily`
  - `/dank_play`

## Phase B — Event Automation
- [ ] Daily reset message to Discord
- [ ] Weekly raid window ping to Discord
- [ ] Keep message format aligned across Telegram + Discord

## Phase C — Game Bridge
- [ ] Add deep link back to beta in all Discord responses
- [ ] Add moderator quick-replies (season update, event live, maintenance)
- [ ] Add optional lore spotlight broadcast

---

## Required secure env keys (for Phase A)
- `DISCORD_BOT_TOKEN`
- `DISCORD_GUILD_ID`
- `DISCORD_CHANNEL_ID`

## Done definition
Discord users can run core game helper commands and receive scheduled event pings, all pointing to the live beta.
