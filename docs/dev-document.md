# Danketsu: Dungeons of Ninava — Developer Document

**Version:** Web2 MVP (v23 build, save schema `danketsu_dnd_mvp_v5`)
**Status:** Live beta
**Live URL:** https://community.iamstarchild.com/2812-danketsu-dnd-beta-v2
**Source:** `output/danketsu-dnd-web2/`
**Last verified against code:** 2026-12-22

---

## 1. What this is

A browser-based, single-player dungeon crawler set in the Danketsu / Neon Ninava universe.
It is a **vanilla-JS client with no backend** — all game state lives in `localStorage`, and the
only network calls are read-only blockchain queries (Cardano via Koios, Polygon via public RPC).

The game's hook is **NFT-gated progression**: holding Danketsu clan NFTs assigns your character
a clan, and clan membership grants permanent stat perks. Wallet connection is optional — guest
mode is fully playable.

### Design constraints (deliberate)

| Constraint | Reason |
|---|---|
| No build step, no framework | Ships as three static files; deployable to any static host |
| No backend, no database | Zero infra cost; no account system to maintain |
| State in `localStorage` | Persistence without auth; acceptable for a beta |
| Read-only chain access | No transaction signing, no custody risk |
| Guest mode first-class | Removes wallet friction from the funnel |

### Known architectural ceiling

Because state is per-browser in `localStorage`, **there is no cross-device sync and no
server-authoritative validation**. The weekly leaderboard is therefore trust-based: a player can
edit `localStorage` and submit any score. This is acceptable for a beta, not for prizes. See §10.

---

## 2. File map

```
output/danketsu-dnd-web2/
├── index.html        223 lines   page shell, 8 numbered sections, mobile HUD
├── app.js          2,607 lines   entire game engine (single file, no modules)
├── styles.css        570 lines   dark neon theme, mobile-first combat HUD
├── discord_bot.py    120 lines   legacy Discord bridge (not wired to the web client)
├── plan.md            52 lines   execution plan — Discord phases, mostly blocked
└── requirements-discord.txt      discord.py

output/danketsu-tests/
├── run-tests.js     48,317 bytes  Puppeteer E2E harness, 8 suites
├── probe-winrate.js               difficulty win-rate probe
├── probe-adept.js                 Adept-tier specific probe
└── reports/                       latest-results.json + HTML report per run
```

`app.js` is one flat script: constants → state → helpers → subsystems → event wiring.
There are no imports and no exports; everything is global. Load order matters only in that
`index.html` must load `cardano_serialization_lib` from unpkg before `app.js` runs.

---

## 3. State model

Single global `state` object, serialized wholesale to `localStorage` under `SAVE_KEY`.

```js
const state = {
  wallet:   { connected, key, name, usedAddress, stakeAddress, guest },
  polygon:  { connected, address, chainId },
  hero:     null | { name, className },
  difficulty: 'novice',
  stance:     'balanced',

  assets: {
    synced, cardanoPolicyIds[], cardanoMatched, clanCounts{},
    polygonContracts[], polygonMatched, polygonManualCount, polygonOnChain,
    totalAssets, bonusPower,          // bonusPower capped at 18 from sync, 24 from wearables
    autoSync, lastAutoSyncIso, syncing, lastSyncIso
  },

  clan: { name, reason, updatedAt },   // name ∈ Aramar|Atsuko|Daisuke|Fourth|Unaligned
  daily: { date, usedRuns },           // UTC-day keyed, resets at 00:00 UTC

  hp, xp, level, relics,
  inventory: { gold, hpPotions, manaPotions, wearables, dankShards, ancientChainlight, tomesOfDead },

  encounter: null | {...},             // active combat
  dungeon:   null | {...},             // active multi-floor run
  party:     [],                       // max 3 companions
  quests:    [],                       // active/completed quest state
  stats: { dungeonsCleared, encountersWon, bossesDefeated, totalDamage, totalGold },
  lore: [],                            // forged lore chapters, capped at 60
  logs: []                             // newest first, capped at 80
};
```

### Save / load contract

`save()` is a plain `JSON.stringify(state)` — no debouncing, called on every mutation.
`load()` does `Object.assign(state, data)` then **defensively backfills every field added since
the save was written** (`state.inventory.dankShards ||= 0`, `state.party ||= []`, etc.).

**This backfill block is the migration mechanism.** There is no version number check and no
migration ladder. Any new field added to `state` MUST get a `||=` line in `load()`, or existing
players will hit `undefined` on first access. This is the single most fragile part of the codebase.

`resetSave()` removes the key and reloads.

---

## 4. Character systems

### 4.1 Classes (`CLASS_KITS`)

| Class | Kit |
|---|---|
| Shinobi | 15% evade, +5% XP, +5% relic drop |
| Blade Monk | +15% cleave XP, +4 HP on win, +8% relic drop |
| Onmyoji | +10 HP on win, +25% mana-potion bias, +3% XP |
| Tech Ninja | 20% crit chance, crit adds 25% power, −20% failed-turn damage |

### 4.2 Difficulty (`DIFFICULTY`)

| Tier | XP mult | Danger bonus | Drop bonus | Daily runs | Enemy ATK | Enemy HP |
|---|---|---|---|---|---|---|
| Novice | 1.00 | 0 | 0% | 10 | ×1.00 | ×1.00 |
| Adept | 1.35 | 2 | +8% | 20 | ×1.75 | ×1.90 |
| Legend | 1.80 | 4 | +16% | 30 | ×2.05 | ×2.45 |

`dangerBonus` is applied three separate ways — to enemy HP at build time, to enemy attack roll,
and to dungeon floor ramp. It is not a single multiplier; treat it as a tuning knob with
three effects.

### 4.3 Stance (`STANCES`)

| Stance | ATK | DEF | SKILL | XP |
|---|---|---|---|---|
| Balanced | 0 | 0 | 0 | 0% |
| Aggressive | +3 | −2 | +1 | +12% |
| Guardian | −1 | +3 | 0 | −8% |
| Arcane | 0 | −1 | +3 | +5% |

Changing stance mid-combat **costs one daily run** and is blocked when runs are exhausted.

### 4.4 Clans (`CLAN_PERKS`)

| Clan | ATK | DEF | SKILL | XP | Source |
|---|---|---|---|---|---|
| Aramar | 0 | 0 | +2 | +4% | Cardano policy |
| Atsuko | 0 | +2 | 0 | +2% | Cardano policy |
| Daisuke | +2 | 0 | 0 | +2% | Cardano policy |
| Fourth | +1 | +1 | +1 | +5% | Polygon assets |
| Unaligned | 0 | 0 | 0 | 0% | default |

### 4.5 Leveling

`level = floor(xp / 120) + 1`. Each level-up grants +20 HP (capped at 100). There is no
level cap and no stat point allocation — level affects combat only through
`levelBonus = min(6, floor(level / 2))` added to player power, and through loot quantity.

---

## 5. Combat engine

### 5.1 Turn order

```
player action → boss phase check → companion turns → enemy turn → death/win resolution
```

### 5.2 Player damage

```
playerPower = roll(7,13) + min(6, floor(level/2)) + floor(assetBonus/2)
            + stanceBuff(action) + clan[action]

attack → +clan.attack
skill  → +2 + clan.skill
defend → no damage dealt; sets enc.defending, adds 5 + stance.defense to defensePower

then: crit roll (Tech Ninja) → boss defense buff subtraction → enemyHp -= playerPower
```

### 5.3 Enemy damage

```
enemyBase = roll(enemyClass.attack) + dangerBonus
enemyDmg  = enemyBase × difficulty.atkMult
enemyDmg  = max(1, enemyDmg − defensePower − floor(assetBonus/3))

defending        → ×0.7
Shinobi evade    → 0
Tech Ninja       → ×(1 − 0.20)
```

Boss modifiers are layered on top of `enemyDmg` **before** the defend/evade reductions:
`+ bossAttackBuff + bossEnrageAtk`, then double-strike and multi-strike additions.

### 5.4 Boss system

Four bosses, each with HP-threshold phases. Phase entry merges new specials into
`enc.bossSpecials` and is **one-way** (never re-triggers).

| Boss | Phase 2 (60% HP) | Phase 3 (30% HP) |
|---|---|---|
| Warden of Aramar | +2 ATK, 25% double strike | +4 ATK, 40% double strike |
| Shardkeeper | +3 ATK, ×2 strike, heals 30% | +5 ATK, ×3 strike, heals 15% |
| Shardforge Last Warden | +4 ATK, heals 25%, +5 DEF | +6 ATK, heals 15%, +8 DEF, 30% double |
| Underpass Revenant | +2 ATK, 50% life drain | — (single phase) |

**Enrage:** from turn 9 onward, `bossEnrageAtk += 2` per turn, capped at +10.

**Defense buff** (`bossDefenseBuff`) is subtracted from player damage, floored at 1.

Boss HP is further scaled at build time by `1 + dangerBonus × 0.15`.

### 5.5 Death

Hero HP reaching 0 clears the encounter. If a dungeon run is active, the run ends and floors
cleared are logged; **loot is kept**. All fallen companions are revived to 30% max HP so a
death does not brick the party.

### 5.6 Win resolution

```
xp = roll(enemyClass.xp) × difficulty.xpMultiplier
   + class xpBonus + cleaveXp + stance.xp + clan.xp   (each applied multiplicatively on running xp)
loot = boss ? rollBossLoot(bossId) : rollLoot(enemyClass)
stats.encountersWon++; stats.bossesDefeated++ if boss
if (dungeon) advanceDungeonFloor()
levelCheck()
```

Quest encounters short-circuit this: they grant the choice's fixed XP/gold, advance the quest
step, and return before normal loot rolls.

---

## 6. Dungeon runs

Four themed dungeons, each a chain of encounters with rising danger.

| Theme | ID | Floors |
|---|---|---|
| Neon Shrine of Ninava | `ninava-shrine` | 3 |
| The Zero-Bridge Underpass | `zero-bridge` | 4 |
| Ruins of Aramar Keep | `aramar-keep` | 4 |
| Depths of the Shardforge | `shardforge` | 5 |

### Floor generation (`buildDungeonFloor`)

- Final floor is **always a boss** (`isBossFloor = true`).
- Non-final floors: `eliteChance = 0.15 + floorIdx × 0.12`, else trash.
- Enemy HP: `roll(class.hp) + dangerBonus × 2 + floorIdx × 3`, then × `difficulty.hpMult`.

### Run lifecycle

| Event | Effect |
|---|---|
| Start run | Costs 1 daily run. Floor 1 encounter created. |
| Win a floor | `floorsCleared++`. If final floor → run complete. |
| Descend | **+15 HP** to hero, **+10 HP** to each companion, next floor built. |
| Retreat | Refunds **0.5** daily runs. Loot kept. |
| Death | Run ends. Loot kept. `floorsCleared` logged. |
| Run complete | `+ (50 + dangerBonus × 12)` XP, `+roll(20,40)` gold, **+1 relic**, `stats.dungeonsCleared++` |

The 0.5 refund is intentional but creates a fractional `usedRuns` value. `dailyRemainingRuns()`
uses `Math.max(0, allowed − used)`, so fractional remainders are tolerated — but the UI displays
`usedRuns` directly in places. Worth cleaning up if the run economy is ever tightened.

---

## 7. Party system

Up to **3 companions** active, drawn from a pool of 8, recruited with gold.

| Companion | Class | Default behavior | Cost |
|---|---|---|---|
| Kira the Swift | Shinobi | aggressive | 40 |
| Boran Ironhand | Blade Monk | balanced | 50 |
| Yuki Mooncaller | Onmyoji | defensive | 60 |
| Rex Voltedge | Tech Ninja | aggressive | 70 |
| Sora Nightwhisper | Shinobi | balanced | 45 |
| Tao Stonefist | Blade Monk | defensive | 55 |
| Mira Hexweaver | Onmyoji | aggressive | 65 |
| Nyx Shadowcode | Tech Ninja | balanced | 60 |

Recruited companions start at **70/70 HP** with `power = roll(4,8) + floor(level × 0.5)`.

### Behavior weights

| Behavior | Attack | Skill | Defend | Power mult |
|---|---|---|---|---|
| Aggressive | 65% | 25% | 10% | ×1.00 |
| Balanced | 45% | 30% | 25% | ×0.90 |
| Defensive | 25% | 20% | 55% | ×0.85 |

### Companion turn resolution

Companions act **after the player, before the enemy**, in party order. Each takes exactly one
action. Skill damage is `attack damage × 1.4`. Defending companions take 50% damage from the
next hit and clear the flag.

### Enemy targeting

`enemyAttacksParty()` rolls **35%** to flank a random living companion instead of the hero.
If it does, the hero takes **zero** damage that turn and life-drain does not apply.

**Design note:** companions are a pure damage-and-damage-soak layer. They have no abilities,
no cooldowns, no equipment, and no progression beyond the level-scaled `power` snapshot taken
at recruit time. This is the clearest expansion slot in the whole design.

---

## 8. Quest system

Five branching narrative quests. Each is a fixed sequence of steps; each step offers 2–3
choices. Choices are either `narrative` (instant XP/gold, free) or `combat` (spawns a real
encounter, **costs 1 daily run**).

| Quest | Min level | Steps | Gate |
|---|---|---|---|
| The Missing Shard | 2 | 5 | — |
| Pact of the Four Clans | 3 | 4 | — |
| The Shardforge Rebellion | 3 | 3 | — |
| Whispers from the Underpass | 2 | 3 | — |
| Trial of the Shinobi | 2 | 4 | Shinobi class only |
| The Last Warden's Bargain | 4 | 5 | — |

### Resolution mechanics

- Narrative choice: XP and gold applied immediately; `quest.stepIdx++`; logged.
- Combat choice: `makeQuestEncounter()` builds an encounter tagged with
  `enc.questContext = { questId, choiceIdx }`. On win, `finishEncounterWin()` detects the tag,
  grants the choice's rewards, advances the step, and **returns early** (no normal loot roll).
- Completing the last step sets `quest.completed = true` and grants **+1 relic**.
- Some choices carry `requiresClan` — e.g. the oath option in *The Missing Shard* is only
  available to a clan-aligned player.

### Gating — how the two gates differ

- `requiresClass` is a **quest-level** gate. It is checked in `isQuestAvailable()` and the
  quest never appears in the list for a wrong-class hero. Declared on `QUEST_DEFINITIONS`.
- `requiresClan` is a **choice-level** gate. It is checked twice: at render (the choice shows
  as locked) and again inside `resolveQuestChoice()` before any reward is granted. Declared on
  individual `choices[]` entries.

Both are enforced server-side-equivalent (in-engine) rather than UI-only, so neither can be
bypassed by clicking a stale rendered button. Only one choice in the shipped data uses
`requiresClan`: the oath option in *The Missing Shard*.

---

## 9. Wallet & NFT integration

Three connection paths, all optional.

### 9.1 Cardano (CIP-30)

`window.cardano[walletKey].enable()` → `getUsedAddresses()`, `getRewardAddresses()`.
Supported keys: Lace, Eternl, Nami, Flint, Yoroi, Typhon, Begin, NuFi, Vespr, Gero.

**Injection timing is the main gotcha.** Wallets inject `window.cardano` asynchronously.
The client handles this with:
- an immediate scan at boot,
- a `cardanoWalletLoadedEvent` listener,
- a 200 ms poll up to 25 iterations (5 s max),
- a re-scan on dropdown focus.

Do not replace this with a single synchronous scan — it silently misses Eternl and Nami.

### 9.2 Polygon (EVM)

`window.ethereum` connect → `eth_chainId` + `eth_accounts`. Asset counting calls
`balanceOf(address)` (`0x70a08231`) against each configured ERC-721 contract via
`https://polygon-rpc.com`. Manual count field is the fallback when RPC read fails.

### 9.3 Manual address / handle scan

Works with **no wallet extension at all** — the mobile path.

1. Input is either `addr1...` or `$handle`.
2. `$handle` → CNS policy `f0ff48bbb7bbe9d59a40f1ce90e9e9d0ff5002ec48f232b49ca0fb9a`,
   name hex-encoded, resolved via Koios `asset_addresses`.
3. `address_assets` returns all holdings; matched against `DANKETSU_POLICIES`.

### 9.4 Clan policy IDs

| Policy ID | Clan |
|---|---|
| `83c0ab67afc9148bd1571b7a14de1df03cd5624f5992d3b8ec84d6fb` | Aramar |
| `83cb87b69639e20d7c99755fcfc310fb47882c3591778a3c869ea34c` | Atsuko |
| `8903555ad05ed1794f26240d44137717d0c8049e9133266222c4186a` | Daisuke |
| `a4b7f3bbb16b028739efc983967f1e631883f63a2671d508023b5dfb` | Fourth |

### 9.5 Clan derivation (`deriveClanFromAssets`)

```
if polygon > 0 and polygon >= cardano   → Fourth
else if cardano > 0                     → clan with highest matched NFT count
else                                    → Unaligned
```

Fallback when Cardano matched but no per-clan breakdown exists: deterministic hash of
`policyIds + stakeAddress` picks Aramar/Atsuko/Daisuke. This should not trigger after the
policy-mapping fix, but it is still live code.

### 9.6 Asset bonus

`bonusPower = min(18, (cardanoMatched + polygonMatched) × 2)`.

Applied as `floor(bonusPower / 2)` to player attack and `floor(bonusPower / 3)` to damage
reduction. Wearable shards raise `bonusPower` by +1 each, capped at **24** — so a maxed
NFT holder plus 6 wearables sits above the sync cap.

### 9.7 Auto-sync

`queueAutoSync(reason)` debounces 450 ms, requires at least one connected wallet, and skips
if a sync is already in flight. Fires on wallet connect, policy-field edits, and once silently
at boot.

---

## 10. Leaderboard

Weekly, ISO-week keyed (`YYYY-Wxx`, Monday start, UTC), stored in `localStorage` under
`danketsu_leaderboard_weekly`.

### Composite score

| Stat | Weight |
|---|---|
| Dungeons cleared | ×100 |
| Encounters won | ×1 |
| Bosses defeated | ×50 |
| Quests completed | ×75 |
| Total XP | ÷10 |
| Total damage | ÷5 |
| Total gold | ×1 |

### Idempotency

One submission per `sessionId` per UTC day. `sessionId = heroName + '_' + (usedAddress || 'guest')`.
Submissions are opt-in (`danketsu_leaderboard_optin`).

### Security posture — read this before adding prizes

The leaderboard is **client-side and unverified**. Scores live in the player's own
`localStorage`; the composite is computed in the browser; nothing is signed. Any player can
submit an arbitrary score. If real value is ever attached to the board, this must move to a
server with signed submissions before launch. Flagging it explicitly so it is a decision, not
an accident.

---

## 11. Lore Forge

Deterministic template generator, no LLM call. Takes title / hero / clan / relic / prompt and
picks one of three sentence templates at random, then persists the chapter.

```
"Under a fractured Polygon moon, {hero} of {clan} awakened the {relic}. {prompt} The oath was
etched into chainlight for every Dank holder to inherit."
```

Capped at 60 chapters. This is a **placeholder for real generative lore** — the function
signature and storage shape are already correct for swapping in an API call.

---

## 12. UI structure

`index.html` is eight numbered sections plus a fixed mobile HUD:

1. **Wallets** — Cardano connect, Polygon connect, guest mode, policy config, manual scan
2. **Hero + Difficulty** — name, class, difficulty, stance, daily runs, Rest, Reset
3. **Quests** — available and active quest cards
4. **Party** — active companions + recruit grid
5. **Dungeon Run** — theme grid, descend / retreat
6. **Interactive Encounter** — metrics (turn, enemy, enemy HP, hero HP), action buttons, inventory panel, event log
7. **Weekly Leaderboard** — current and last week
8. **Polygon Dank Lore Forge** — chapter inputs and list

**Mobile combat HUD** (`#mobileHud`) is a sticky bottom bar duplicating Attack / Skill /
Defend / Potion / Inventory. It exists because the main combat panel scrolls off-screen on
phones. Any new combat action must be added to **both** the desktop toolbar and the HUD, and
wired in `setCombatButtons()`.

### Event wiring

All listeners are attached at the bottom of `app.js` after `load()`. Optional-chained
(`el.foo?.addEventListener`) so a missing element degrades silently rather than throwing —
convenient during development, but it also means a renamed element ID fails without an error.
Check the console when adding UI.

---

## 13. Testing

`output/danketsu-tests/run-tests.js` — Puppeteer E2E, 8 suites:

| Suite | Covers |
|---|---|
| Smoke | page load, element presence, save creation |
| Combat | attack/skill/defend resolution, HP changes, win/loss |
| Dungeon | floor progression, boss floor, retreat, completion |
| Companion | recruit, party cap, behavior switching, companion damage |
| Quest | availability gates, narrative vs combat choice, completion |
| Wallet & NFT | handle resolution, manual scan, persistence across reload |
| Balance | 100-encounter win-rate sampling per difficulty |
| Edge cases | daily caps, reset, corrupted save |

Run:

```bash
cd output/danketsu-tests
node run-tests.js            # writes reports/latest-results.json + latest-report.html
node probe-winrate.js        # difficulty balance probe
```

### Current state — 44 pass / 7 fail (2026-09-02)

| Failing test | Cause | Status |
|---|---|---|
| Dungeon boss floor has boss mechanics | Harness doesn't survive to the final floor | Harness issue |
| Resolve `$kuklands` handle via Koios | `Failed to fetch` — Koios blocks browser CORS | **Real blocker** |
| Manual wallet scan sets wallet state | Depends on Koios | **Real blocker** |
| Wallet connection persists across reload | Depends on Koios | **Real blocker** |
| Adept win rate 40–80% | Got 100% | **Balance bug** |
| Legend win rate < 60% | Got 100% | **Balance bug** |
| XP gain scales with difficulty | Legend XP 0 ≥ Novice 28 | Harness ordering |

Three of the seven are one root cause: **`api.koios.rest` rejects browser-origin requests**,
so `$handle` resolution and the manual-scan path cannot work client-side. Fixing it requires a
server-side proxy route — a small endpoint that forwards `address_assets` / `asset_addresses`
and returns JSON with permissive CORS headers. Until then, manual scan works only for raw
`addr1...` addresses **if** the browser is not blocked, and handle resolution is dead in the UI.

The two win-rate failures are the substantive balance problem: **Adept and Legend both sit at
100% win rate** against a 40–80% / <60% target. Enemy scaling multipliers exist and are applied,
but player power outruns them — `levelBonus` plus `assetBonus` plus companions plus stance
bonuses stack additively against enemy HP that only scales linearly. See §14.

---

## 14. Open work

### Blockers

1. **Koios CORS** — handle resolution and manual wallet scan fail in-browser. Needs a proxy
   route. Highest-value fix because it unblocks the entire no-extension mobile onboarding path.

### Balance

2. **Difficulty is not dangerous enough.** Adept and Legend both hit 100% win rate. Levers, in
   order of preference:
   - Raise `atkMult` / `hpMult` further, or add a per-floor escalation multiplier.
   - Cap the additive player stack (`levelBonus + assetBonus/2 + stance + clan` currently sums
     to ~20 at mid-game against base rolls of 7–13 — a 2× swing).
   - Give bosses a damage floor so high-DEF builds cannot zero them out.
   Re-run `probe-winrate.js` after each change; target 40–80% Adept, <60% Legend.

3. **Legend XP test** reports 0 XP — likely a harness sequencing artifact rather than a game
   bug, but confirm before dismissing.

### Product

4. **Companion progression** — companions are static stat blocks. Levels, equipment, or
   per-companion abilities would give the party system real depth.
5. **Leaderboard hardening** — server-side validation before any prize is attached (§10).
6. **Lore Forge** — swap the template picker for a real generative call (§11).
7. **Discord integration** — `plan.md` Phase A is blocked: Discord requests return 403 from
   this environment. Needs a bridge running from a user-controlled network, or a webhook handoff.
   Command parity targets: `/dank_stats`, `/dank_daily`, `/dank_play`.

### Technical debt

8. **No save migration ladder.** Every new `state` field needs a manual `||=` in `load()`.
   A `saveVersion` integer plus explicit migration steps would remove a whole class of bug.
9. **Single 2,607-line file.** No modules, no build step. Fine for a beta; splitting into
   `combat.js` / `dungeon.js` / `wallet.js` / `quests.js` with ES modules costs nothing at
   runtime and would make the balance work far easier.
10. **Silent optional-chaining on element wiring** — renamed IDs fail without an error (§12).

---

## 15. Extending the game — checklists

### Add a boss

1. Add an entry to `BOSS_DEFINITIONS` with `name` and `phases[]` (`hpThreshold`, `attackBuff`,
   `label`, `special`, `log`).
2. Add a matching entry to `BOSS_LOOT`.
3. Nothing else — `attachBossMechanics()` picks randomly from all keys.

### Add a dungeon

Append to `DUNGEON_THEMES` with `id`, `name`, `floors`, `flavor`. The final floor is
automatically a boss floor.

### Add a quest

Append to `QUEST_DEFINITIONS`. Each step needs `text` and `choices[]`; each choice needs
`label`, `kind` (`narrative` | `combat`), and rewards. Combat choices need `enemyClass`.

### Add a companion

Append to `COMPANION_POOL` with `id`, `name`, `className`, `behavior`, `cost`. It appears in
the recruit grid automatically.

### Add a state field

Add it to the `state` literal **and** add a `||=` backfill line in `load()`. Skipping the
second step breaks existing players (§3).

### Add a combat action

1. Add the button to `index.html` in both the desktop toolbar and `#mobileHud`.
2. Add the element to the `el` map.
3. Extend `resolvePlayerAction(action)` — player power branch, then any enemy-turn effect.
4. Add to `setCombatButtons()` so it disables correctly.
5. Wire both buttons at the bottom of `app.js`.
6. Add a test to the Combat suite.

---

## 16. Glossary

| Term | Meaning |
|---|---|
| Chainlight | The in-world energy source; also the name for on-chain provenance |
| Dank Shard | Boss-drop currency item, tracked in inventory |
| Clan | NFT-gated lineage granting permanent stat perks |
| Daily run | The rate-limit unit; resets 00:00 UTC, per difficulty |
| Danger bonus | Difficulty scalar applied to enemy HP, ATK, and floor ramp |
| Composite score | Weighted leaderboard total (§10) |

---

*Document generated from source at `output/danketsu-dnd-web2/` on 2026-12-22. Every number,
table, and formula above was read from the code — not from design intent. Where the code
disagrees with the plan, the code is documented and the gap is listed in §14.*
