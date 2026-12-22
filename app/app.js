const SAVE_KEY = 'danketsu_dnd_mvp_v5';

const KNOWN_WALLETS = {
  lace: 'Lace', eternl: 'Eternl', nami: 'Nami', flint: 'Flint', yoroi: 'Yoroi',
  typhoncip30: 'Typhon', begin: 'Begin', nufi: 'NuFi', vespr: 'Vespr', gero: 'Gero'
};

// Danketsu clan policy IDs (Cardano mainnet). Used as defaults for asset sync
// so holders don't need to manually configure anything.
const DANKETSU_POLICIES = {
  '83c0ab67afc9148bd1571b7a14de1df03cd5624f5992d3b8ec84d6fb': 'Aramar',
  '83cb87b69639e20d7c99755fcfc310fb47882c3591778a3c869ea34c': 'Atsuko',
  '8903555ad05ed1794f26240d44137717d0c8049e9133266222c4186a': 'Daisuke',
  'a4b7f3bbb16b028739efc983967f1e631883f63a2671d508023b5dfb': 'Fourth'
};

const DIFFICULTY = {
  novice: { name: 'Novice', xpMultiplier: 1.0, dangerBonus: 0, dropBonus: 0.00, dailyRuns: 10, atkMult: 1.0, hpMult: 1.0 },
  adept: { name: 'Adept', xpMultiplier: 1.35, dangerBonus: 2, dropBonus: 0.08, dailyRuns: 20, atkMult: 1.75, hpMult: 1.90 },
  legend: { name: 'Legend', xpMultiplier: 1.8, dangerBonus: 4, dropBonus: 0.16, dailyRuns: 30, atkMult: 2.05, hpMult: 2.45 }
};

const STANCES = {
  balanced: { attack: 0, defense: 0, skill: 0, xp: 0 },
  aggressive: { attack: 3, defense: -2, skill: 1, xp: 0.12 },
  guardian: { attack: -1, defense: 3, skill: 0, xp: -0.08 },
  arcane: { attack: 0, defense: -1, skill: 3, xp: 0.05 }
};

const ENEMY_CLASS = {
  trash: { weight: 70, hp: [16, 28], attack: [5, 9], xp: [16, 30], baseDrop: 0.35 },
  elite: { weight: 25, hp: [30, 50], attack: [8, 14], xp: [30, 55], baseDrop: 0.65 },
  boss:  { weight: 5,  hp: [56, 92], attack: [12, 20], xp: [60, 110], baseDrop: 0.95 }
};

// ─── Boss Definitions ────────────────────────────────────────────────────────
// Each boss has multiple phases that trigger at HP thresholds. Phases can buff
// attack, grant damage modifiers, heal the boss, or change behavior. Bosses
// also enrage after turn 8 (+2 ATK per turn, capped at +10).

const BOSS_DEFINITIONS = {
  'warden-aramar': {
    name: 'Warden of Aramar',
    phases: [
      { hpThreshold: 0.60, attackBuff: 2, label: 'Phase 2: Ancestral Fury', special: { doubleStrikeChance: 0.25 }, log: 'The Warden\'s eyes glow. Ancestral fury rises.' },
      { hpThreshold: 0.30, attackBuff: 4, label: 'Phase 3: Last Stand',      special: { doubleStrikeChance: 0.40 }, log: 'The Warden invokes the final oath. No mercy.' }
    ]
  },
  'shardkeeper': {
    name: 'Shardkeeper',
    phases: [
      { hpThreshold: 0.60, attackBuff: 3, label: 'Phase 2: Shard Resonance', special: { multiStrike: 2, selfHeal: 0.30 }, log: 'The Shardkeeper pulses with shardlight. It strikes faster.' },
      { hpThreshold: 0.30, attackBuff: 5, label: 'Phase 3: Shardstorm',      special: { multiStrike: 3, selfHeal: 0.15 }, log: 'The Shardkeeper unleashes a storm of shards.' }
    ]
  },
  'shardforge-warden': {
    name: 'Shardforge Last Warden',
    phases: [
      { hpThreshold: 0.65, attackBuff: 4, label: 'Phase 2: Forge Heart',  special: { selfHeal: 0.25, defenseBuff: 5 }, log: 'The Warden draws on the forge\'s heart. Its skin hardens.' },
      { hpThreshold: 0.35, attackBuff: 6, label: 'Phase 3: Final Forging',special: { selfHeal: 0.15, defenseBuff: 8, doubleStrikeChance: 0.30 }, log: 'The forge burns white. The Warden is remade in flame.' }
    ]
  },
  'underpass-revenant': {
    name: 'Underpass Revenant',
    phases: [
      { hpThreshold: 0.55, attackBuff: 2, label: 'Phase 2: Death\'s Reach', special: { lifeDrain: 0.50 }, log: 'The Revenant\'s blade drains your chainlight.' }
    ]
  }
};

// Boss loot table — drops special items instead of generic loot
const BOSS_LOOT = {
  'warden-aramar':     [{ id: 'clan-relic', weight: 60 }, { id: 'dank-shard', weight: 40 }],
  'shardkeeper':       [{ id: 'clan-relic', weight: 40 }, { id: 'dank-shard', weight: 60 }],
  'shardforge-warden': [{ id: 'clan-relic', weight: 30 }, { id: 'dank-shard', weight: 50 }, { id: 'ancient-chainlight', weight: 20 }],
  'underpass-revenant':[{ id: 'clan-relic', weight: 50 }, { id: 'tome-of-dead', weight: 50 }]
};

const DUNGEON_THEMES = [
  {
    id: 'ninava-shrine',
    name: 'Neon Shrine of Ninava',
    floors: 3,
    flavor: 'Beneath the pulsing sigils of the old shrine, corrupted wardens patrol the holographic halls.'
  },
  {
    id: 'zero-bridge',
    name: 'The Zero-Bridge Underpass',
    floors: 4,
    flavor: 'Where the chainlight dims and the old world bleeds into Neon Ninava, exiles gather in the dark.'
  },
  {
    id: 'aramar-keep',
    name: 'Ruins of Aramar Keep',
    floors: 4,
    flavor: 'The ancestral stronghold of Clan Aramar, cracked open by the Sundering. Its vaults still hum with old oaths.'
  },
  {
    id: 'shardforge',
    name: 'Depths of the Shardforge',
    floors: 5,
    flavor: 'The deepest known vault — where Danketsu shards are said to be born from raw chainlight and bone.'
  }
];

const CLASS_KITS = {
  'Shinobi': { evadeChance: 0.15, xpBonus: 0.05, relicBonus: 0.05 },
  'Blade Monk': { cleaveXp: 0.15, hpOnWin: 4, relicBonus: 0.08 },
  'Onmyoji': { hpOnWin: 10, manaPotionBias: 0.25, xpBonus: 0.03 },
  'Tech Ninja': { critChance: 0.2, critXpBonus: 0.25, failDmgReduction: 0.2 }
};

const LOOT_CATEGORIES = [
  { id: 'coin', weight: 45 },
  { id: 'potion', weight: 30 },
  { id: 'wearable', weight: 20 },
  { id: 'relic', weight: 5 }
];

const CLAN_PERKS = {
  'Aramar': { attack: 0, defense: 0, skill: 2, xp: 0.04 },
  'Atsuko': { attack: 0, defense: 2, skill: 0, xp: 0.02 },
  'Daisuke': { attack: 2, defense: 0, skill: 0, xp: 0.02 },
  'Fourth': { attack: 1, defense: 1, skill: 1, xp: 0.05 },
  'Unaligned': { attack: 0, defense: 0, skill: 0, xp: 0 }
};

// ─── Party System ───────────────────────────────────────────────────────────
// AI companions recruited from the player's clan. Each has a class kit and a
// behavior mode that determines their auto-action each turn. Companions deal
// damage to the enemy after the player acts, and can be targeted by enemies.

const COMPANION_POOL = [
  { id: 'kira',   name: 'Kira the Swift',     className: 'Shinobi',     behavior: 'aggressive', cost: 40 },
  { id: 'boran',  name: 'Boran Ironhand',      className: 'Blade Monk', behavior: 'balanced',   cost: 50 },
  { id: 'yuki',   name: 'Yuki Mooncaller',     className: 'Onmyoji',     behavior: 'defensive',  cost: 60 },
  { id: 'rex',    name: 'Rex Voltedge',        className: 'Tech Ninja',  behavior: 'aggressive', cost: 70 },
  { id: 'sora',   name: 'Sora Nightwhisper',   className: 'Shinobi',     behavior: 'balanced',   cost: 45 },
  { id: 'tao',    name: 'Tao Stonefist',       className: 'Blade Monk', behavior: 'defensive',  cost: 55 },
  { id: 'mira',   name: 'Mira Hexweaver',      className: 'Onmyoji',     behavior: 'aggressive', cost: 65 },
  { id: 'nyx',    name: 'Nyx Shadowcode',      className: 'Tech Ninja',  behavior: 'balanced',   cost: 60 }
];

const COMPANION_BEHAVIORS = {
  aggressive: { attackWeight: 0.65, skillWeight: 0.25, defendWeight: 0.10, powerMult: 1.0 },
  balanced:   { attackWeight: 0.45, skillWeight: 0.30, defendWeight: 0.25, powerMult: 0.9 },
  defensive:  { attackWeight: 0.25, skillWeight: 0.20, defendWeight: 0.55, powerMult: 0.85 }
};

// ─── Quest Narrative System ──────────────────────────────────────────────────
// Branching story quests with meaningful choices. Combat choices spin up real
// encounters (cost 1 daily run). Non-combat choices are free narrative beats
// with story outcomes. Quests can gate on hero level, class, or clan.

const QUEST_DEFINITIONS = [
  {
    id: 'missing-shard',
    title: 'The Missing Shard',
    minLevel: 2,
    steps: [
      {
        text: 'A wandering merchant claims a Danketsu shard was stolen from her caravan at the edge of the Zero-Bridge. She begs you to investigate.',
        choices: [
          { label: 'Investigate the wreckage (fight)', kind: 'combat', enemyClass: 'elite', xp: 50, gold: 25, log: 'You track the bandits to their cache and cut them down.' },
          { label: 'Negotiate with local informants', kind: 'narrative', xp: 30, gold: 15, log: 'The shadow brokers trade whispers for coin. They point you east.' },
          { label: 'Pray at the nearby shrine', kind: 'narrative', xp: 40, log: 'The shrine pulses with chainlight. A vision: the shard is in the Shardforge depths.' }
        ]
      },
      {
        text: 'The trail leads deeper. You stand at a crossroads: a guarded checkpoint, a smuggler\'s tunnel, or an abandoned watchtower.',
        choices: [
          { label: 'Force the checkpoint (fight)', kind: 'combat', enemyClass: 'elite', xp: 60, gold: 30, log: 'The guards fall. You take their keys and press on.' },
          { label: 'Take the smuggler\'s tunnel', kind: 'narrative', xp: 45, gold: 20, log: 'You crawl through forgotten drainage. The air tastes of old chainlight.' },
          { label: 'Climb the watchtower', kind: 'narrative', xp: 50, log: 'From the top you see the shard\'s glow pulsing in a vault below.' }
        ]
      },
      {
        text: 'You find the shard — but it is guarded by a Shardkeeper, an ancient construct bound to protect the relics.',
        choices: [
          { label: 'Strike first (fight boss)', kind: 'combat', enemyClass: 'boss', xp: 120, gold: 60, log: 'The Shardkeeper crumbles. The shard is yours.' },
          { label: 'Speak the oath of the Four Clans', kind: 'narrative', xp: 80, gold: 40, requiresClan: ['Aramar', 'Atsuko', 'Daisuke', 'Fourth'], log: 'The construct recognizes your clan sigil. It releases the shard willingly.' },
          { label: 'Offer your own chainlight as tribute', kind: 'narrative', xp: 70, gold: 50, log: 'You bleed chainlight into the vault. The Shardkeeper accepts and steps aside.' }
        ]
      },
      {
        text: 'The shard is heavy with memory. You can return it to the merchant, keep it, or bring it to the Shrine of Ninava.',
        choices: [
          { label: 'Return it to the merchant', kind: 'narrative', xp: 60, gold: 80, log: 'The merchant weeps. She pays you generously and whispers of a larger conspiracy.' },
          { label: 'Keep it for yourself', kind: 'narrative', xp: 50, gold: 100, log: 'The shard hums against your chest. Power flows through you.' },
          { label: 'Offer it to the Shrine of Ninava', kind: 'narrative', xp: 100, log: 'The shrine accepts the shard. Your clan standing rises.' }
        ]
      },
      {
        text: 'Word spreads of your deed. A hooded envoy from the Fourth Clan approaches with a final question: serve Ninava openly, or work in shadow?',
        choices: [
          { label: 'Serve openly', kind: 'narrative', xp: 80, gold: 50, log: 'You take the public oath. The Fourth Clan marks you as a sworn blade.' },
          { label: 'Work in shadow', kind: 'narrative', xp: 80, gold: 70, log: 'You vanish into the neon dark. Only the envoys know your face.' }
        ]
      }
    ]
  },
  {
    id: 'four-clan-pact',
    title: 'Pact of the Four Clans',
    minLevel: 3,
    steps: [
      {
        text: 'The Four Clans gather at a neutral ground to renew the old pact. Each clan must offer a token. You are sent as your clan\'s representative.',
        choices: [
          { label: 'Offer a Danketsu shard', kind: 'narrative', xp: 50, gold: 30, log: 'The shard glows. The other clans murmur approval.' },
          { label: 'Offer a blood oath (fight)', kind: 'combat', enemyClass: 'elite', xp: 70, gold: 20, log: 'You duel a champion of another clan to prove your clan\'s strength.' },
          { label: 'Offer a secret from your clan', kind: 'narrative', xp: 60, gold: 40, log: 'The pact-makers lean in. The secret tips the balance.' }
        ]
      },
      {
        text: 'A rival clan disputes the pact. They demand a trial by combat — one warrior, one round, no magic.',
        choices: [
          { label: 'Accept the trial (fight)', kind: 'combat', enemyClass: 'boss', xp: 100, gold: 50, log: 'You stand alone. The rival falls. The pact holds.' },
          { label: 'Challenge the trial\'s terms', kind: 'narrative', xp: 70, log: 'You argue the old laws. The arbitrators agree to a re-vote.' },
          { label: 'Walk away from the table', kind: 'narrative', xp: 40, gold: 20, log: 'You withdraw. The pact weakens, but your clan is not bound by it.' }
        ]
      },
      {
        text: 'The pact is renewed — but with a cost. One clan must surrender a border territory. Your clan is chosen.',
        choices: [
          { label: 'Accept the loss for the greater pact', kind: 'narrative', xp: 60, gold: 80, log: 'Your clan yields the territory. You are honored at home for the sacrifice.' },
          { label: 'Refuse and break the pact (fight)', kind: 'combat', enemyClass: 'boss', xp: 150, log: 'War erupts. You lead the first strike against the offending clan.' },
          { label: 'Negotiate a compromise', kind: 'narrative', xp: 80, gold: 50, log: 'You broker a shared-zone arrangement. Both clans keep face.' }
        ]
      },
      {
        text: 'The pact is sealed. You are offered a seat on the Council of Four, or you may return to the field as a free blade.',
        choices: [
          { label: 'Take the council seat', kind: 'narrative', xp: 100, gold: 60, log: 'You sit at the high table. Your word now shapes the clans.' },
          { label: 'Remain a free blade', kind: 'narrative', xp: 70, gold: 90, log: 'You bow and walk out. Freedom is its own reward.' }
        ]
      }
    ]
  },
  {
    id: 'shardforge-rebellion',
    title: 'The Shardforge Rebellion',
    minLevel: 3,
    steps: [
      {
        text: 'Workers in the Shardforge have revolted. They claim the forge masters are forging shards from prisoners\' chainlight. You are hired to investigate.',
        choices: [
          { label: 'Fight your way into the forge', kind: 'combat', enemyClass: 'elite', xp: 80, gold: 30, log: 'You carve through the outer guard. The inner chambers are worse.' },
          { label: 'Infiltrate as a new worker', kind: 'narrative', xp: 60, gold: 20, log: 'You labor beside the chained. You see the truth with your own eyes.' },
          { label: 'Bribe a forge overseer', kind: 'narrative', xp: 50, gold: 60, log: 'The overseer talks. He names names and points to the master forges.' }
        ]
      },
      {
        text: 'You find the prisoner cells. The rebels want to free them; the overseers want to silence you.',
        choices: [
          { label: 'Open the cells (fight boss)', kind: 'combat', enemyClass: 'boss', xp: 140, gold: 70, log: 'The prisoners flood out. The overseers are overrun.' },
          { label: 'Smuggle one prisoner out as proof', kind: 'narrative', xp: 90, gold: 50, log: 'You extract a witness. Their testimony will bring the council.' },
          { label: 'Negotiate prisoner release', kind: 'narrative', xp: 70, gold: 80, log: 'You broker a deal. Half the prisoners are freed; the other half stay as leverage.' }
        ]
      },
      {
        text: 'The rebellion spreads. The forge masters flee. You are asked to lead the new council, or to dissolve the forge entirely.',
        choices: [
          { label: 'Lead the new council', kind: 'narrative', xp: 100, gold: 60, log: 'You take the chair. The forge will be reformed, not destroyed.' },
          { label: 'Dissolve the forge', kind: 'narrative', xp: 80, gold: 100, log: 'You seal the forges. The shards within are scattered to the clans.' },
          { label: 'Leave the decision to the freed prisoners', kind: 'narrative', xp: 120, log: 'You step back. The survivors choose their own future.' }
        ]
      }
    ]
  },
  {
    id: 'underpass-whispers',
    title: 'Whispers from the Underpass',
    minLevel: 2,
    steps: [
      {
        text: 'In the Zero-Bridge Underpass, the dead have begun to speak. Their whispers name a traitor among the living.',
        choices: [
          { label: 'Follow the whispers (fight)', kind: 'combat', enemyClass: 'elite', xp: 70, gold: 25, log: 'The whispers lead you to a hollowed shrine. A revenant blocks the way.' },
          { label: 'Listen without acting', kind: 'narrative', xp: 50, log: 'You hear a name: a councilor you know. The dead do not lie.' },
          { label: 'Seek the Onmyoji for guidance', kind: 'narrative', xp: 40, gold: 15, log: 'The Onmyoji confirms the ritual. A binding oath was broken.' }
        ]
      },
      {
        text: 'The traitor is confronted. They offer you gold, a seat at their table, or a fight to the death.',
        choices: [
          { label: 'Take the gold', kind: 'narrative', xp: 30, gold: 120, log: 'You take the purse. The whispers fall silent. The traitor walks free.' },
          { label: 'Take the seat', kind: 'narrative', xp: 60, gold: 50, log: 'You join the traitor\'s circle. Power flows — and so does suspicion.' },
          { label: 'Fight (boss)', kind: 'combat', enemyClass: 'boss', xp: 130, log: 'The traitor draws a forbidden blade. You strike first.' }
        ]
      },
      {
        text: 'The Underpass falls quiet. A spirit approaches you with a final gift: a shard, a secret, or a warning.',
        choices: [
          { label: 'Accept the shard', kind: 'narrative', xp: 50, gold: 40, log: 'The shard settles into your pack. It hums with old oaths.' },
          { label: 'Accept the secret', kind: 'narrative', xp: 80, log: 'The spirit whispers the location of the Shardforge vault.' },
          { label: 'Accept the warning', kind: 'narrative', xp: 60, gold: 30, log: 'The spirit warns of a coming storm. You are now its witness.' }
        ]
      }
    ]
  },
  {
    id: 'shinobi-trial',
    title: 'Trial of the Shinobi',
    minLevel: 2,
    requiresClass: ['Shinobi'],
    steps: [
      {
        text: 'The Shinobi council tests your stealth. You must cross a guarded hall unseen.',
        choices: [
          { label: 'Use shadowstep', kind: 'narrative', xp: 70, log: 'You melt into the dark. The guards hear nothing.' },
          { label: 'Distract and slip past', kind: 'narrative', xp: 50, gold: 20, log: 'You throw a stone. The guards turn. You are through.' },
          { label: 'Strike the guards down (fight)', kind: 'combat', enemyClass: 'trash', xp: 60, gold: 15, log: 'Steel whispers. The guards never raise the alarm.' }
        ]
      },
      {
        text: 'A second trial: you must retrieve a marked scroll from a rival Shinobi\'s quarters.',
        choices: [
          { label: 'Steal it unseen', kind: 'narrative', xp: 80, log: 'Your fingers find the scroll in the dark. You vanish before dawn.' },
          { label: 'Challenge the rival openly (fight)', kind: 'combat', enemyClass: 'elite', xp: 90, gold: 30, log: 'You duel the rival at their door. They yield the scroll.' },
          { label: 'Forge a replica and swap it', kind: 'narrative', xp: 60, gold: 25, log: 'The swap goes unnoticed. The rival never knows.' }
        ]
      },
      {
        text: 'The final trial: the council asks you to choose — kill a traitor, or spare them and take their oath.',
        choices: [
          { label: 'Kill the traitor (fight)', kind: 'combat', enemyClass: 'boss', xp: 120, log: 'The blade is clean. The council nods.' },
          { label: 'Spare and bind them', kind: 'narrative', xp: 80, gold: 40, log: 'The traitor kneels. You take their oath in chainlight.' },
          { label: 'Refuse the trial', kind: 'narrative', xp: 30, log: 'You walk away. The council marks you as unbound.' }
        ]
      },
      {
        text: 'You are granted the title of Shadow Blade, or you may remain nameless.',
        choices: [
          { label: 'Accept the title', kind: 'narrative', xp: 60, gold: 50, log: 'You are named Shadow Blade. Your reputation precedes you.' },
          { label: 'Remain nameless', kind: 'narrative', xp: 40, log: 'You keep your name. The council respects the choice.' }
        ]
      }
    ]
  },
  {
    id: 'last-bargain',
    title: 'The Last Warden\'s Bargain',
    minLevel: 4,
    steps: [
      {
        text: 'The Last Warden of the Shardforge appears before you. They offer a deal: a share of the forge\'s output, in exchange for a service.',
        choices: [
          { label: 'Accept the deal', kind: 'narrative', xp: 50, gold: 100, log: 'The Warden smiles. The contract is sealed in chainlight.' },
          { label: 'Refuse and demand answers', kind: 'narrative', xp: 70, log: 'The Warden sighs. They tell you of the First Forging.' },
          { label: 'Attack the Warden (fight)', kind: 'combat', enemyClass: 'boss', xp: 160, log: 'The Warden fights back with the fury of ages. They fall.' }
        ]
      },
      {
        text: 'The Warden reveals the forge was built on a promise: one day, a blade would come to unmake it. You are that blade.',
        choices: [
          { label: 'Accept the role', kind: 'narrative', xp: 100, log: 'You take the burden. The forge will end at your hand.' },
          { label: 'Reject the prophecy', kind: 'narrative', xp: 50, log: 'You refuse. The Warden laughs and lets you go.' },
          { label: 'Seek a third path', kind: 'narrative', xp: 120, gold: 40, log: 'You find a way to reforge the forge under new laws.' }
        ]
      },
      {
        text: 'The forge\'s inner sanctum opens. You see the First Shard — the one from which all others were made.',
        choices: [
          { label: 'Claim the First Shard', kind: 'narrative', xp: 150, log: 'The First Shard binds to you. You are changed.' },
          { label: 'Leave it untouched', kind: 'narrative', xp: 80, log: 'You walk away. The First Shard remains.' },
          { label: 'Shatter it (fight)', kind: 'combat', enemyClass: 'boss', xp: 200, log: 'The First Shard explodes. Chainlight rains. The forge falls silent.' }
        ]
      },
      {
        text: 'The Warden\'s spirit fades. They leave you with a final choice: rule the forge, free it, or seal it forever.',
        choices: [
          { label: 'Rule the forge', kind: 'narrative', xp: 100, gold: 150, log: 'You take the Warden\'s seat. The forge bends to your will.' },
          { label: 'Free the forge', kind: 'narrative', xp: 120, log: 'You break the chains. The forge\'s workers walk free.' },
          { label: 'Seal the forge forever', kind: 'narrative', xp: 80, gold: 50, log: 'You seal the gates. The forge sleeps.' }
        ]
      },
      {
        text: 'Your deed echoes across Ninava. A final messenger arrives with news: you are invited to the high table, or you may vanish into legend.',
        choices: [
          { label: 'Take the seat', kind: 'narrative', xp: 100, gold: 80, log: 'You sit among the clan lords. Your voice shapes the future.' },
          { label: 'Vanish into legend', kind: 'narrative', xp: 150, log: 'You disappear. Songs will remember you, but no one will find you.' }
        ]
      }
    ]
  }
];

function simpleHash(input) {
  const s = String(input || '');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function deriveClanFromAssets() {
  const cardano = state.assets.cardanoMatched || 0;
  const polygon = state.assets.polygonMatched || 0;
  const clanCounts = state.assets.clanCounts || {};

  // Polygon assets map to the Fourth clan
  if (polygon > 0 && polygon >= cardano) {
    return { name: 'Fourth', reason: 'Polygon assets dominate this loadout.' };
  }

  // Cardano: pick the clan with the most matched NFTs
  if (cardano > 0) {
    let bestClan = null;
    let bestCount = 0;
    for (const [clan, count] of Object.entries(clanCounts)) {
      if (count > bestCount) {
        bestClan = clan;
        bestCount = count;
      }
    }
    if (bestClan) {
      return { name: bestClan, reason: `You hold ${bestCount} ${bestClan} clan NFT(s) — your dominant lineage.` };
    }
    // Fallback if cardano matched but no clan breakdown (shouldn't happen post-fix)
    const seed = `${state.assets.cardanoPolicyIds.join('|')}|${state.wallet.stakeAddress || state.wallet.usedAddress || ''}`;
    const clans = ['Aramar', 'Atsuko', 'Daisuke'];
    const pick = clans[simpleHash(seed) % clans.length];
    return { name: pick, reason: 'Cardano Danketsu holdings mapped your core lineage.' };
  }

  return { name: 'Unaligned', reason: 'No matched Danketsu assets yet.' };
}

function clanPerk() {
  return CLAN_PERKS[state.clan?.name] || CLAN_PERKS.Unaligned;
}

function applyClanAssignment() {
  const next = deriveClanFromAssets();
  const changed = !state.clan || state.clan.name !== next.name;
  state.clan = { ...next, updatedAt: new Date().toISOString() };
  if (changed) pushLog(`Clan aligned: ${next.name}. ${next.reason}`, 'ok');
}

const state = {
  wallet: { connected: false, key: null, name: null, usedAddress: null, stakeAddress: null, guest: false },
  polygon: { connected: false, address: null, chainId: null },
  hero: null,
  difficulty: 'novice',
  stance: 'balanced',
  assets: {
    synced: false,
    cardanoPolicyIds: [],
    cardanoMatched: 0,
    polygonContracts: [],
    polygonMatched: 0,
    polygonManualCount: 0,
    totalAssets: 0,
    bonusPower: 0,
    autoSync: true,
    lastAutoSyncIso: null,
    syncing: false,
    lastSyncIso: null
  },
  clan: { name: 'Unaligned', reason: 'No matched Danketsu assets yet.', updatedAt: null },
  daily: { date: null, usedRuns: 0 },
  hp: 100,
  xp: 0,
  level: 1,
  relics: 0,
  inventory: { gold: 0, hpPotions: 0, manaPotions: 0, wearables: 0, dankShards: 0, ancientChainlight: 0, tomesOfDead: 0 },
  encounter: null,
  dungeon: null,
  party: [],
  quests: [],
  stats: {
    dungeonsCleared: 0,
    encountersWon: 0,
    bossesDefeated: 0,
    totalDamage: 0,
    totalGold: 0
  },
  lore: [],
  logs: []
};

let walletApi = null;

const el = {
  walletSelect: document.getElementById('walletSelect'),
  connectBtn: document.getElementById('connectBtn'),
  walletStatus: document.getElementById('walletStatus'),
  connectPolygonBtn: document.getElementById('connectPolygonBtn'),
  guestBtn: document.getElementById('guestBtn'),
  polygonStatus: document.getElementById('polygonStatus'),
  policyInput: document.getElementById('policyInput'),
  polygonContractsInput: document.getElementById('polygonContractsInput'),
  polygonManualCount: document.getElementById('polygonManualCount'),
  syncAssetsBtn: document.getElementById('syncAssetsBtn'),
  assetStatus: document.getElementById('assetStatus'),
  manualAddrInput: document.getElementById('manualAddrInput'),
  scanAddrBtn: document.getElementById('scanAddrBtn'),
  manualScanStatus: document.getElementById('manualScanStatus'),
  heroName: document.getElementById('heroName'),
  heroClass: document.getElementById('heroClass'),
  difficultySelect: document.getElementById('difficultySelect'),
  stanceSelect: document.getElementById('stanceSelect'),
  dailyRunsView: document.getElementById('dailyRunsView'),
  createHeroBtn: document.getElementById('createHeroBtn'),
  restBtn: document.getElementById('restBtn'),
  resetBtn: document.getElementById('resetBtn'),
  heroStatus: document.getElementById('heroStatus'),
  stats: document.getElementById('stats'),
  lootStatus: document.getElementById('lootStatus'),
  startEncounterBtn: document.getElementById('startEncounterBtn'),
  actionAttackBtn: document.getElementById('actionAttackBtn'),
  actionSkillBtn: document.getElementById('actionSkillBtn'),
  actionDefendBtn: document.getElementById('actionDefendBtn'),
  usePotionBtn: document.getElementById('usePotionBtn'),
  inventoryBtn: document.getElementById('inventoryBtn'),
  inventoryPanel: document.getElementById('inventoryPanel'),
  inventorySummary: document.getElementById('inventorySummary'),
  useHpPotionInvBtn: document.getElementById('useHpPotionInvBtn'),
  useManaPotionInvBtn: document.getElementById('useManaPotionInvBtn'),
  useWearableInvBtn: document.getElementById('useWearableInvBtn'),
  hudAttackBtn: document.getElementById('hudAttackBtn'),
  hudSkillBtn: document.getElementById('hudSkillBtn'),
  hudDefendBtn: document.getElementById('hudDefendBtn'),
  hudPotionBtn: document.getElementById('hudPotionBtn'),
  hudInventoryBtn: document.getElementById('hudInventoryBtn'),
  encounterStatus: document.getElementById('encounterStatus'),
  dungeonStatus: document.getElementById('dungeonStatus'),
  dungeonGrid: document.getElementById('dungeonGrid'),
  dungeonChoiceRow: document.getElementById('dungeonChoiceRow'),
  descendBtn: document.getElementById('descendBtn'),
  retreatBtn: document.getElementById('retreatBtn'),
  partyList: document.getElementById('partyList'),
  recruitList: document.getElementById('recruitList'),
  questList: document.getElementById('questList'),
  leaderboardPanel: document.getElementById('leaderboardPanel'),
  metricTurn: document.getElementById('metricTurn'),
  metricEnemyType: document.getElementById('metricEnemyType'),
  metricEnemyHp: document.getElementById('metricEnemyHp'),
  metricHeroHp: document.getElementById('metricHeroHp'),
  loreTitle: document.getElementById('loreTitle'),
  loreHero: document.getElementById('loreHero'),
  loreClan: document.getElementById('loreClan'),
  loreRelic: document.getElementById('loreRelic'),
  lorePrompt: document.getElementById('lorePrompt'),
  generateLoreBtn: document.getElementById('generateLoreBtn'),
  loreStatus: document.getElementById('loreStatus'),
  loreList: document.getElementById('loreList'),
  log: document.getElementById('log')
};

function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }

function load() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    Object.assign(state, data);
    state.inventory ||= { gold: 0, hpPotions: 0, manaPotions: 0, wearables: 0 };
    state.inventory.dankShards ||= 0;
    state.inventory.ancientChainlight ||= 0;
    state.inventory.tomesOfDead ||= 0;
    state.daily ||= { date: null, usedRuns: 0 };
    state.assets ||= { synced: false, cardanoPolicyIds: [], cardanoMatched: 0, polygonContracts: [], polygonMatched: 0, polygonManualCount: 0, totalAssets: 0, bonusPower: 0, autoSync: true, lastAutoSyncIso: null, syncing: false, lastSyncIso: null };
    state.wallet ||= { connected: false, key: null, name: null, usedAddress: null, stakeAddress: null, guest: false };
    state.wallet.guest ||= false;
    state.polygon ||= { connected: false, address: null, chainId: null };
    state.assets.autoSync = state.assets.autoSync !== false;
    state.assets.syncing ||= false;
    state.clan ||= { name: 'Unaligned', reason: 'No matched Danketsu assets yet.', updatedAt: null };
    state.lore ||= [];
    state.dungeon ||= null;
    state.party ||= [];
    state.quests ||= [];
    state.stats ||= { dungeonsCleared: 0, encountersWon: 0, bossesDefeated: 0, totalDamage: 0, totalGold: 0 };
  } catch {}
}

function utcDateKey() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function ensureDailyWindow() {
  const today = utcDateKey();
  if (state.daily.date !== today) {
    state.daily.date = today;
    state.daily.usedRuns = 0;
  }
}

function dailyAllowedRuns() { return DIFFICULTY[state.difficulty].dailyRuns; }

function scaleEnemyHp(rawHp) {
  const m = DIFFICULTY[state.difficulty]?.hpMult || 1;
  return Math.max(1, Math.floor(rawHp * m));
}
function dailyRemainingRuns() { ensureDailyWindow(); return Math.max(0, dailyAllowedRuns() - state.daily.usedRuns); }

function roll(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function weightedPick(list, key = 'weight') {
  const total = list.reduce((s, x) => s + Math.max(0, x[key]), 0);
  let r = Math.random() * total;
  for (const item of list) {
    r -= Math.max(0, item[key]);
    if (r <= 0) return item;
  }
  return list[list.length - 1];
}

function classKit() { return CLASS_KITS[state.hero?.className] || {}; }

function pushLog(text, cls = '') {
  state.logs.unshift({ text, cls, ts: new Date().toISOString() });
  state.logs = state.logs.slice(0, 80);
  renderLog();
}

function renderLog() {
  el.log.innerHTML = state.logs.map(x => `<p class="${x.cls}">[${new Date(x.ts).toLocaleTimeString()}] ${x.text}</p>`).join('') || '<p>No logs yet.</p>';
}

// ─── Quest Functions ─────────────────────────────────────────────────────────

function isQuestAvailable(questDef) {
  if (!state.hero) return false;
  if (state.level < (questDef.minLevel || 1)) return false;
  if (questDef.requiresClass && !questDef.requiresClass.includes(state.hero.className)) return false;
  if (state.quests.some(q => q.id === questDef.id && !q.abandoned)) return false;
  return true;
}

function startQuest(questId) {
  if (!state.hero) {
    pushLog('Create hero first.', 'bad');
    return renderStatus();
  }
  const def = QUEST_DEFINITIONS.find(q => q.id === questId);
  if (!def) {
    pushLog('Unknown quest.', 'bad');
    return renderStatus();
  }
  if (!isQuestAvailable(def)) {
    pushLog(`Cannot start: ${def.title} (level or class requirement not met).`, 'bad');
    return renderStatus();
  }

  const quest = {
    id: def.id,
    title: def.title,
    stepIdx: 0,
    startedAt: new Date().toISOString(),
    completed: false,
    abandoned: false,
    log: []
  };
  state.quests.push(quest);
  pushLog(`Quest started: ${def.title}`, 'ok');
  save();
  renderStatus();
}

function abandonQuest(questId) {
  const quest = state.quests.find(q => q.id === questId);
  if (!quest || quest.completed) return;
  quest.abandoned = true;
  pushLog(`Quest abandoned: ${quest.title}`, 'warn');
  save();
  renderStatus();
}

function makeQuestEncounter(questId, choiceIdx) {
  const def = QUEST_DEFINITIONS.find(q => q.id === questId);
  if (!def) return;
  const step = def.steps[state.quests.find(q => q.id === questId).stepIdx];
  const choice = step.choices[choiceIdx];
  if (!choice || choice.kind !== 'combat') return;

  // Build a synthetic quest encounter that costs a daily run
  ensureDailyWindow();
  if (dailyRemainingRuns() <= 0) {
    pushLog('Daily runs exhausted. Reset at UTC midnight.', 'bad');
    return renderStatus();
  }

  state.daily.usedRuns += 1;
  const base = ENEMY_CLASS[choice.enemyClass];
  const enemyHp = scaleEnemyHp(roll(...base.hp) + DIFFICULTY[state.difficulty].dangerBonus * 2);
  state.encounter = {
    enemyClass: choice.enemyClass,
    enemyHp,
    enemyMaxHp: enemyHp,
    defending: false,
    turn: 1,
    itemUsedTurn: null,
    hpPotionReadyTurn: 1,
    manaPotionReadyTurn: 1,
    questContext: { questId, choiceIdx }
  };
  pushLog(`Quest combat: ${choice.label} vs ${choice.enemyClass.toUpperCase()} (HP ${enemyHp}).`, 'warn');
  save();
  renderStatus();
}

function resolveQuestChoice(questId, choiceIdx) {
  const quest = state.quests.find(q => q.id === questId);
  if (!quest || quest.completed || quest.abandoned) return;
  const def = QUEST_DEFINITIONS.find(q => q.id === questId);
  const step = def.steps[quest.stepIdx];
  const choice = step.choices[choiceIdx];
  if (!choice) return;

  if (choice.requiresClan && !choice.requiresClan.includes(state.clan?.name)) {
    pushLog(`This choice requires clan alignment (${choice.requiresClan.join(' or ')}).`, 'bad');
    return renderStatus();
  }

  if (choice.kind === 'combat') {
    makeQuestEncounter(questId, choiceIdx);
    return;
  }

  // Narrative choice: grant rewards, advance
  if (choice.xp) {
    state.xp += choice.xp;
    pushLog(`+${choice.xp} XP (quest reward)`, 'ok');
  }
  if (choice.gold) {
    state.inventory.gold += choice.gold;
    state.stats.totalGold += choice.gold;
    pushLog(`+${choice.gold} gold (quest reward)`, 'ok');
  }
  if (choice.log) pushLog(choice.log, 'warn');

  quest.log.push({ step: quest.stepIdx, choice: choiceIdx, label: choice.label });
  quest.stepIdx += 1;
  levelCheck();

  if (quest.stepIdx >= def.steps.length) {
    quest.completed = true;
    state.relics += 1;
    pushLog(`Quest complete: ${def.title} +1 relic`, 'ok');
  }
  save();
  renderStatus();
}

function renderQuestPanel() {
  if (!el.questList) return;

  const available = QUEST_DEFINITIONS.filter(isQuestAvailable);
  const active = state.quests.filter(q => !q.completed && !q.abandoned);
  const completed = state.quests.filter(q => q.completed);
  const abandoned = state.quests.filter(q => q.abandoned);

  let html = '';

  if (active.length > 0) {
    html += '<h3 class="tiny-title">Active Quests</h3>';
    active.forEach(q => {
      const def = QUEST_DEFINITIONS.find(d => d.id === q.id);
      const step = def.steps[q.stepIdx];
      const lockedChoices = step.choices.map((c, i) => {
        const locked = c.requiresClan && !c.requiresClan.includes(state.clan?.name);
        return `<button class="quest-choice ${locked ? 'locked' : ''}" data-quest="${q.id}" data-choice="${i}" ${locked ? 'disabled' : ''}>${c.label}${locked ? ' (clan-locked)' : ''}</button>`;
      }).join('');
      html += `
        <div class="quest-card active-quest">
          <div class="quest-header">
            <strong>${q.title}</strong>
            <span class="quest-progress">Step ${q.stepIdx + 1}/${def.steps.length}</span>
          </div>
          <p class="quest-text">${step.text}</p>
          <div class="quest-choices">${lockedChoices}</div>
          <button class="ghost abandon-btn" data-quest="${q.id}">Abandon</button>
        </div>
      `;
    });
  }

  if (available.length > 0) {
    html += '<h3 class="tiny-title" style="margin-top:14px">Available Quests</h3>';
    html += '<div class="quest-grid">';
    available.forEach(def => {
      const gates = [];
      if (def.minLevel > 1) gates.push(`Lv ${def.minLevel}`);
      if (def.requiresClass) gates.push(def.requiresClass.join('/'));
      html += `
        <button class="quest-card start-quest" data-quest="${def.id}">
          <strong>${def.title}</strong>
          <span class="quest-meta">${def.steps.length} steps${gates.length ? ' · ' + gates.join(' · ') : ''}</span>
        </button>
      `;
    });
    html += '</div>';
  }

  if (completed.length > 0) {
    html += `<h3 class="tiny-title" style="margin-top:14px">Completed (${completed.length})</h3>`;
    completed.forEach(q => {
      html += `<div class="quest-card completed-quest"><strong>${q.title}</strong> <span class="quest-meta">cleared</span></div>`;
    });
  }

  if (abandoned.length > 0 && abandoned.length < 5) {
    html += `<h3 class="tiny-title" style="margin-top:14px">Abandoned</h3>`;
    abandoned.forEach(q => {
      html += `<div class="quest-card abandoned-quest"><strong>${q.title}</strong> <span class="quest-meta">abandoned</span></div>`;
    });
  }

  if (!html) {
    html = '<p class="muted">No quests available. Reach level 2 to unlock the first quest.</p>';
  }

  el.questList.innerHTML = html;

  el.questList.querySelectorAll('.quest-choice').forEach(btn => {
    btn.addEventListener('click', () => resolveQuestChoice(btn.dataset.quest, parseInt(btn.dataset.choice, 10)));
  });
  el.questList.querySelectorAll('.abandon-btn').forEach(btn => {
    btn.addEventListener('click', () => abandonQuest(btn.dataset.quest));
  });
  el.questList.querySelectorAll('.start-quest').forEach(btn => {
    btn.addEventListener('click', () => startQuest(btn.dataset.quest));
  });
}

// ─── Weekly Leaderboard System ───────────────────────────────────────────────
// Tracks 7 stats (dungeons cleared, encounters won, bosses defeated, quests
// completed, total XP, total damage, total gold) per UTC week. Players opt-in
// to appear on the global leaderboard. Composite score ranks all 7 stats.
//
// NOTE: This is a single-player game with localStorage saves, so the global
// leaderboard is local to the same browser. The structure is designed so a
// backend can swap in later by replacing the load/save functions.

const LEADERBOARD_WEEKLY_KEY = 'danketsu_leaderboard_weekly';
const LEADERBOARD_OPTIN_KEY = 'danketsu_leaderboard_optin';

const LEADERBOARD_STATS = [
  { id: 'dungeonsCleared', label: 'Dungeons Cleared', score: (s) => s.dungeonsCleared * 100 },
  { id: 'encountersWon',   label: 'Encounters Won',   score: (s) => s.encountersWon },
  { id: 'bossesDefeated',  label: 'Bosses Defeated',  score: (s) => s.bossesDefeated * 50 },
  { id: 'questsCompleted', label: 'Quests Completed', score: (s) => s.questsCompleted * 75 },
  { id: 'totalXp',         label: 'Total XP',         score: (s) => Math.floor(s.totalXp / 10) },
  { id: 'totalDamage',     label: 'Total Damage',     score: (s) => Math.floor(s.totalDamage / 5) },
  { id: 'totalGold',       label: 'Total Gold',       score: (s) => s.totalGold }
];

function leaderboardWeekKey(date = new Date()) {
  // ISO week (UTC) — Monday start. Returns "YYYY-WW" key.
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

function leaderboardThisWeekKey() {
  return leaderboardWeekKey();
}

function leaderboardLastWeekKey() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 7);
  return leaderboardWeekKey(d);
}

function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(LEADERBOARD_WEEKLY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLeaderboard(lb) {
  try {
    localStorage.setItem(LEADERBOARD_WEEKLY_KEY, JSON.stringify(lb));
  } catch {}
}

function getLeaderboardOptIn() {
  return localStorage.getItem(LEADERBOARD_OPTIN_KEY) === '1';
}

function setLeaderboardOptIn(optIn) {
  localStorage.setItem(LEADERBOARD_OPTIN_KEY, optIn ? '1' : '0');
}

function currentStatsSnapshot() {
  return {
    dungeonsCleared: state.stats?.dungeonsCleared || 0,
    encountersWon: state.stats?.encountersWon || 0,
    bossesDefeated: state.stats?.bossesDefeated || 0,
    questsCompleted: state.quests?.filter(q => q.completed).length || 0,
    totalXp: state.xp || 0,
    totalDamage: state.stats?.totalDamage || 0,
    totalGold: state.inventory?.gold || 0
  };
}

function computeCompositeScore(snapshot) {
  return LEADERBOARD_STATS.reduce((sum, stat) => sum + stat.score(snapshot), 0);
}

function submitWeeklyScore() {
  if (!state.hero) {
    pushLog('Create hero first to submit a score.', 'bad');
    return renderStatus();
  }

  const week = leaderboardThisWeekKey();
  const lb = loadLeaderboard();
  if (!lb[week]) lb[week] = { entries: [], submissionsBySession: {} };

  // Idempotency: one submission per session per day (per browser localStorage)
  const sessionId = state.hero.name + '_' + (state.wallet.usedAddress || 'guest');
  const todayKey = new Date().toISOString().slice(0, 10);
  const subKey = `${sessionId}_${todayKey}`;
  if (lb[week].submissionsBySession[subKey]) {
    pushLog('Score already submitted today. Come back tomorrow.', 'warn');
    return renderStatus();
  }

  const snapshot = currentStatsSnapshot();
  const composite = computeCompositeScore(snapshot);
  const optIn = getLeaderboardOptIn();
  const entry = {
    sessionId,
    heroName: state.hero.name,
    heroClass: state.hero.className,
    clan: state.clan?.name || 'Unaligned',
    level: state.level,
    optIn,
    snapshot,
    composite,
    updatedAt: new Date().toISOString()
  };

  // Replace existing entry for this session if present
  lb[week].entries = lb[week].entries.filter(e => e.sessionId !== sessionId);
  lb[week].entries.push(entry);
  lb[week].submissionsBySession[subKey] = true;

  saveLeaderboard(lb);
  pushLog(`Weekly score submitted. Composite: ${composite}. Rank updates applied.`, 'ok');
  save();
  renderStatus();
}

function renderLeaderboard() {
  if (!el.leaderboardPanel) return;

  const optIn = getLeaderboardOptIn();
  const week = leaderboardThisWeekKey();
  const lastWeek = leaderboardLastWeekKey();
  const lb = loadLeaderboard();
  const weekData = lb[week] || { entries: [] };
  const lastWeekData = lb[lastWeek] || { entries: [] };

  // Compute per-category rankings for this week (using snapshots from entries)
  // Build a synthetic entry for "you" so you can see your rank even before submitting
  const yourSnapshot = currentStatsSnapshot();
  const yourComposite = computeCompositeScore(yourSnapshot);

  // Composite ranking
  const allEntries = weekData.entries.slice();
  const yourEntry = {
    sessionId: 'YOU',
    heroName: state.hero?.name || 'You',
    heroClass: state.hero?.className || '-',
    clan: state.clan?.name || 'Unaligned',
    level: state.level,
    optIn: optIn,
    snapshot: yourSnapshot,
    composite: yourComposite,
    isYou: true
  };

  const compositeRanked = allEntries.concat([yourEntry]).sort((a, b) => b.composite - a.composite);
  const yourRank = compositeRanked.findIndex(e => e.isYou) + 1;

  // Per-category top 3
  let categoryHtml = '';
  LEADERBOARD_STATS.forEach(stat => {
    const ranked = compositeRanked.slice().sort((a, b) => stat.score(b.snapshot) - stat.score(a.snapshot));
    const top3 = ranked.slice(0, 3).map((e, i) => {
      const val = stat.score(e.snapshot);
      const name = e.optIn ? e.heroName : 'Anonymous Blade';
      return `<div class="lb-cat-row"><span class="lb-rank">${i + 1}.</span><span class="lb-name">${name}</span><span class="lb-val">${val}</span></div>`;
    }).join('');
    const yourVal = stat.score(yourSnapshot);
    const yourCatRank = ranked.findIndex(e => e.isYou) + 1;
    categoryHtml += `
      <div class="lb-cat-card">
        <div class="lb-cat-header">
          <strong>${stat.label}</strong>
          <span class="lb-you-rank">You: ${yourVal} (rank ${yourCatRank || '-'})</span>
        </div>
        <div class="lb-cat-top">${top3 || '<div class="muted">No entries yet.</div>'}</div>
      </div>
    `;
  });

  // Composite top 10
  const top10 = compositeRanked.slice(0, 10).map((e, i) => {
    const name = e.optIn ? e.heroName : 'Anonymous Blade';
    const isYouRow = e.isYou ? ' lb-you-row' : '';
    return `<div class="lb-row${isYouRow}"><span class="lb-rank">${i + 1}.</span><span class="lb-name">${name} <span class="muted">(${e.heroClass} · Lv ${e.level} · ${e.clan})</span></span><span class="lb-val">${e.composite}</span></div>`;
  }).join('');

  // Last week archive
  let archiveHtml = '';
  if (lastWeekData.entries.length > 0) {
    const lastRanked = lastWeekData.entries.slice().sort((a, b) => b.composite - a.composite);
    const lastYouEntry = lastRanked.find(e => e.sessionId === (state.hero?.name + '_' + (state.wallet.usedAddress || 'guest')));
    archiveHtml = `
      <div class="lb-archive">
        <h4 class="tiny-title">Last Week (${lastWeek})</h4>
        ${lastYouEntry ? `<div class="muted">Your rank: ${lastRanked.indexOf(lastYouEntry) + 1} · Composite: ${lastYouEntry.composite}</div>` : '<div class="muted">No entry last week.</div>'}
      </div>
    `;
  }

  el.leaderboardPanel.innerHTML = `
    <div class="lb-controls">
      <label class="lb-optin">
        <input type="checkbox" id="lbOptInChk" ${optIn ? 'checked' : ''}>
        Show my name on the leaderboard
      </label>
      <button id="lbSubmitBtn">Submit This Week</button>
    </div>
    <div class="lb-meta">
      Week: <strong>${week}</strong> · Your rank: <strong>${yourRank || '-'}</strong> · Your composite: <strong>${yourComposite}</strong>
    </div>
    <h3 class="tiny-title" style="margin-top:12px">Composite Top 10</h3>
    <div class="lb-list">${top10 || '<div class="muted">No entries yet — submit yours!</div>'}</div>
    <h3 class="tiny-title" style="margin-top:14px">Per-Category Top 3</h3>
    <div class="lb-categories">${categoryHtml}</div>
    ${archiveHtml}
  `;

  el.leaderboardPanel.querySelector('#lbOptInChk')?.addEventListener('change', (e) => {
    setLeaderboardOptIn(e.target.checked);
    pushLog(`Leaderboard visibility: ${e.target.checked ? 'public' : 'anonymous'}.`, 'warn');
    renderLeaderboard();
  });
  el.leaderboardPanel.querySelector('#lbSubmitBtn')?.addEventListener('click', submitWeeklyScore);
}

function renderLore() {
  if (!state.lore.length) {
    el.loreStatus.textContent = 'No lore chapters yet';
    el.loreList.innerHTML = '<p>No entries yet.</p>';
    return;
  }
  el.loreStatus.textContent = `${state.lore.length} chapter(s) forged by players`;
  el.loreList.innerHTML = state.lore.slice().reverse().map(item => `<p><strong>${escapeHtml(item.title)}</strong> · ${escapeHtml(item.clan)}\n${escapeHtml(item.text)}</p>`).join('');
}

function escapeHtml(s) {
  return String(s || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getInstalledWallets() {
  const cardano = window.cardano || {};
  return Object.keys(cardano)
    .filter(k => typeof cardano[k]?.enable === 'function')
    .map(k => ({ key: k, name: KNOWN_WALLETS[k.toLowerCase()] || cardano[k]?.name || k }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function renderWallets() {
  el.walletSelect.innerHTML = '';
  const wallets = getInstalledWallets();
  if (!wallets.length) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No CIP-30 wallet detected';
    el.walletSelect.appendChild(opt);
    el.connectBtn.disabled = true;
  } else {
    el.connectBtn.disabled = false;
    wallets.forEach(w => {
      const opt = document.createElement('option');
      opt.value = w.key;
      opt.textContent = w.name;
      el.walletSelect.appendChild(opt);
    });
    if (state.wallet.key && wallets.some(w => w.key === state.wallet.key)) el.walletSelect.value = state.wallet.key;
  }
}

// ─── Wallet Detection (async injection) ───────────────────────────────────
// CIP-30 wallets (Lace, Eternl, Nami, etc.) inject window.cardano asynchronously,
// often AFTER the page's scripts finish executing. We poll for ~5 seconds, listen
// for the cardanoWalletLoadedEvent, and re-scan on dropdown focus.
let _walletScanCount = 0;
const _WALLET_SCAN_MAX = 25; // 25 × 200ms = 5s

function scanForWallets() {
  const prevCount = el.walletSelect.options.length;
  renderWallets();
  const newCount = el.walletSelect.options.length;
  if (prevCount <= 1 && newCount > 1) {
    pushLog(`${newCount} Cardano wallet(s) detected.`, 'ok');
  }
  _walletScanCount++;
  if (_walletScanCount < _WALLET_SCAN_MAX && newCount <= 1) {
    setTimeout(scanForWallets, 200);
  }
}

function hexToBytes(hex) {
  const clean = (hex || '').replace(/^0x/, '');
  const out = [];
  for (let i = 0; i < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16));
  return new Uint8Array(out);
}

function bytesToHex(bytes) {
  return Array.from(bytes || []).map(b => b.toString(16).padStart(2, '0')).join('');
}

function toStakeAddressFromRewardHex(rewardHex) {
  try {
    const CSL = window.CardanoWasm;
    if (!CSL || !rewardHex) return null;
    const reward = CSL.RewardAddress.from_address(CSL.Address.from_bytes(hexToBytes(rewardHex)));
    if (!reward) return null;
    return reward.to_address().to_bech32();
  } catch {
    return null;
  }
}

function parseCsvLower(str) {
  return (str || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i);
}

function parseContractCsv(str) {
  return (str || '').split(',').map(x => x.trim()).filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i);
}

const POLYGON_RPC = 'https://polygon-rpc.com';
const ABI_BALANCE_OF = '0x70a08231'; // balanceOf(address)

function padAddress(addr) {
  return '0x' + addr.replace(/^0x/i, '').padStart(64, '0');
}

async function polygonRpcCall(to, data) {
  const body = {
    jsonrpc: '2.0',
    id: 1,
    method: 'eth_call',
    params: [{ to, data }, 'latest']
  };
  const resp = await fetch(POLYGON_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!resp.ok) throw new Error(`RPC HTTP ${resp.status}`);
  const json = await resp.json();
  if (json.error) throw new Error(json.error.message || 'RPC error');
  return json.result;
}

async function countPolygonAssets(userAddress, contractAddresses) {
  let total = 0;
  const data = ABI_BALANCE_OF + padAddress(userAddress);

  for (const contract of contractAddresses) {
    try {
      const raw = await polygonRpcCall(contract, data);
      if (raw && raw !== '0x' && raw !== '0x0') {
        const count = parseInt(raw, 16);
        total += count;
      }
    } catch {
      // skip contracts that fail (may not be ERC-721 or may revert)
    }
  }

  return total;
}

function matchedRelicBoost() {
  const combined = state.assets.cardanoMatched + state.assets.polygonMatched;
  return Math.min(0.25, combined * 0.02);
}

function renderInventoryPanel() {
  if (!el.inventoryPanel) return;
  const inv = state.inventory;
  const parts = [
    `HP Potions: ${inv.hpPotions}`,
    `Mana Potions: ${inv.manaPotions}`,
    `Wearables: ${inv.wearables}`,
    `Gold: ${inv.gold}`
  ];
  if (inv.dankShards) parts.push(`Dank Shards: ${inv.dankShards}`);
  if (inv.ancientChainlight) parts.push(`Ancient Chainlight: ${inv.ancientChainlight}`);
  if (inv.tomesOfDead) parts.push(`Tomes of the Dead: ${inv.tomesOfDead}`);
  if (el.inventorySummary) el.inventorySummary.textContent = parts.join(' · ');
}

function toggleInventory() {
  if (!el.inventoryPanel) return;
  const willShow = el.inventoryPanel.hasAttribute('hidden');
  if (willShow) {
    renderInventoryPanel();
    el.inventoryPanel.removeAttribute('hidden');
    pushLog('Inventory opened.', 'warn');
  } else {
    el.inventoryPanel.setAttribute('hidden', 'hidden');
  }
  save();
}

function canUseItemThisTurn(kind) {
  if (!state.encounter) return { ok: true };
  const e = state.encounter;

  if (e.itemUsedTurn === e.turn) {
    return { ok: false, reason: 'You can use only 1 item per turn.' };
  }

  if (kind === 'hp' && e.turn < (e.hpPotionReadyTurn || 1)) {
    return { ok: false, reason: `HP potion cooldown: ready on turn ${e.hpPotionReadyTurn}.` };
  }

  if (kind === 'mana' && e.turn < (e.manaPotionReadyTurn || 1)) {
    return { ok: false, reason: `Mana potion cooldown: ready on turn ${e.manaPotionReadyTurn}.` };
  }

  return { ok: true };
}

function markItemUsed(kind) {
  if (!state.encounter) return;
  const e = state.encounter;
  e.itemUsedTurn = e.turn;
  if (kind === 'hp') e.hpPotionReadyTurn = e.turn + 2;
  if (kind === 'mana') e.manaPotionReadyTurn = e.turn + 3;
}

function useHpPotion() {
  if (!state.hero) {
    pushLog('Create hero first.', 'bad');
    return renderStatus();
  }
  const gate = canUseItemThisTurn('hp');
  if (!gate.ok) {
    pushLog(gate.reason, 'warn');
    return renderStatus();
  }
  if (state.inventory.hpPotions <= 0) {
    pushLog('No HP potions left.', 'bad');
    return renderStatus();
  }
  if (state.hp >= 100) {
    pushLog('HP already full.', 'warn');
    return renderStatus();
  }
  state.inventory.hpPotions -= 1;
  const healed = Math.min(35, 100 - state.hp);
  state.hp += healed;
  markItemUsed('hp');
  pushLog(`Used HP potion. +${healed} HP.`, 'ok');
  save();
  renderStatus();
}

function useManaPotion() {
  if (!state.hero) {
    pushLog('Create hero first.', 'bad');
    return renderStatus();
  }
  const gate = canUseItemThisTurn('mana');
  if (!gate.ok) {
    pushLog(gate.reason, 'warn');
    return renderStatus();
  }
  if (state.inventory.manaPotions <= 0) {
    pushLog('No mana potions left.', 'bad');
    return renderStatus();
  }
  state.inventory.manaPotions -= 1;
  const gain = 20;
  state.xp += gain;
  markItemUsed('mana');
  pushLog(`Used mana potion. +${gain} XP focus.`, 'ok');
  levelCheck();
  save();
  renderStatus();
}

function useWearableShard() {
  if (!state.hero) {
    pushLog('Create hero first.', 'bad');
    return renderStatus();
  }
  const gate = canUseItemThisTurn('wearable');
  if (!gate.ok) {
    pushLog(gate.reason, 'warn');
    return renderStatus();
  }
  if (state.inventory.wearables <= 0) {
    pushLog('No wearable shards left.', 'bad');
    return renderStatus();
  }
  state.inventory.wearables -= 1;
  state.assets.bonusPower = Math.min(24, (state.assets.bonusPower || 0) + 1);
  markItemUsed('wearable');
  pushLog('Equipped wearable shard. +1 power bonus.', 'ok');
  save();
  renderStatus();
}

let autoSyncTimer = null;
function queueAutoSync(reason = 'background') {
  if (!state.assets.autoSync) return;
  const hasAnyWallet = !!(state.wallet.connected || state.polygon.connected);
  const policyText = el.policyInput?.value ?? (state.assets.cardanoPolicyIds || []).join(',');
  const contractText = el.polygonContractsInput?.value ?? (state.assets.polygonContracts || []).join(',');
  const manualCount = Number(el.polygonManualCount?.value ?? state.assets.polygonManualCount ?? 0);
  if (!hasAnyWallet || state.assets.syncing) return;

  if (autoSyncTimer) clearTimeout(autoSyncTimer);
  autoSyncTimer = setTimeout(async () => {
    try {
      state.assets.syncing = true;
      await syncAssets();
      state.assets.lastAutoSyncIso = new Date().toISOString();
      if (reason !== 'silent') pushLog('Background asset sync complete.', 'ok');
    } catch {
      pushLog('Background asset sync skipped due to temporary read issue.', 'warn');
    } finally {
      state.assets.syncing = false;
      save();
      renderStatus();
    }
  }, 450);
}

function renderStatus() {
  ensureDailyWindow();
  const diff = DIFFICULTY[state.difficulty];

  el.walletStatus.textContent = state.wallet.connected
    ? (state.wallet.guest
      ? 'Guest mode active (no wallet required).\nProgress is local to this browser.'
      : `Connected: ${state.wallet.name}\nAddress: ${state.wallet.usedAddress || 'n/a'}\nStake: ${state.wallet.stakeAddress || 'n/a'}`)
    : 'Not connected';

  el.polygonStatus.textContent = state.polygon.connected
    ? `Connected: ${state.polygon.address}\nChain: ${state.polygon.chainId || 'n/a'}`
    : 'Not connected';

  const syncAt = state.assets.lastSyncIso ? new Date(state.assets.lastSyncIso).toLocaleString() : 'n/a';
  const autoAt = state.assets.lastAutoSyncIso ? new Date(state.assets.lastAutoSyncIso).toLocaleString() : 'n/a';
  if (el.assetStatus) {
    const clanBreakdown = state.assets.clanCounts && Object.keys(state.assets.clanCounts).length
      ? ' · ' + Object.entries(state.assets.clanCounts).map(([c, n]) => `${c}: ${n}`).join(', ')
      : '';
    el.assetStatus.textContent = state.assets.synced
      ? `Synced: ${syncAt}\nCardano matches: ${state.assets.cardanoMatched}${clanBreakdown}\nPolygon matches: ${state.assets.polygonMatched}${state.assets.polygonOnChain ? ' (on-chain)' : ' (manual)'}\nCombined power bonus: +${state.assets.bonusPower}\nAuto-sync: ${state.assets.autoSync ? 'on' : 'off'} · Last background sync: ${autoAt}`
      : 'No asset sync yet';
  }

  el.heroStatus.textContent = state.hero
    ? `${state.hero.name} the ${state.hero.className} ready · Clan ${state.clan.name} · Difficulty ${diff.name} · Stance ${state.stance}`
    : 'No hero yet';

  el.dailyRunsView.value = `${dailyRemainingRuns()} / ${dailyAllowedRuns()} remaining today (UTC reset)`;

  const clan = clanPerk();
  el.stats.textContent = state.hero
    ? `Level ${state.level} · XP ${state.xp} · HP ${state.hp} · Relics ${state.relics} · Gold ${state.inventory.gold} · Bonus +${state.assets.bonusPower} · Clan ${state.clan.name} (+ATK ${clan.attack}, +DEF ${clan.defense}, +SKL ${clan.skill})`
    : 'Create hero to start';

  const lootParts = [`HP Pots ${state.inventory.hpPotions}`, `Mana Pots ${state.inventory.manaPotions}`, `Wearables ${state.inventory.wearables}`];
  if (state.inventory.dankShards) lootParts.push(`Dank Shards ${state.inventory.dankShards}`);
  if (state.inventory.ancientChainlight) lootParts.push(`Chainlight ${state.inventory.ancientChainlight}`);
  if (state.inventory.tomesOfDead) lootParts.push(`Tomes ${state.inventory.tomesOfDead}`);
  el.lootStatus.textContent = lootParts.join(' · ');

  renderEncounterStatus();
  renderDungeonPanel();
  renderPartyPanel();
  renderQuestPanel();
  renderLeaderboard();
  setCombatButtons(!state.encounter);
  renderInventoryPanel();
  renderLore();
}

function rollLoot(enemyClass) {
  const diff = DIFFICULTY[state.difficulty];
  const baseDrop = ENEMY_CLASS[enemyClass].baseDrop;
  const dropChance = Math.min(0.98, baseDrop + diff.dropBonus + matchedRelicBoost());
  if (Math.random() > dropChance) return 'No drop';

  const loot = weightedPick(LOOT_CATEGORIES).id;
  const kit = classKit();
  if (loot === 'coin') {
    const qty = roll(12, 35) + Math.floor(state.level * 0.8);
    state.inventory.gold += qty;
    state.stats.totalGold += qty;
    return `Loot ${qty} gold`;
  }
  if (loot === 'potion') {
    const manaBias = Math.min(0.8, 0.45 + (kit.manaPotionBias || 0));
    if (Math.random() < manaBias) {
      state.inventory.manaPotions += 1;
      return 'Loot 1 mana potion';
    }
    state.inventory.hpPotions += 1;
    return 'Loot 1 HP potion';
  }
  if (loot === 'wearable') {
    state.inventory.wearables += 1;
    return 'Loot 1 wearable shard';
  }
  state.relics += 1;
  return 'Loot 1 clan relic';
}

// Roll boss-specific loot from BOSS_LOOT table. Bosses always drop something
// special — no "no drop" rolls for bosses.
function rollBossLoot(bossId) {
  const table = BOSS_LOOT[bossId] || [{ id: 'clan-relic', weight: 100 }];
  const pick = weightedPick(table);
  const id = pick.id;
  if (id === 'clan-relic') {
    state.relics += 1;
    return 'Loot 1 clan relic (boss)';
  }
  if (id === 'dank-shard') {
    state.inventory.dankShards = (state.inventory.dankShards || 0) + 1;
    return 'Loot 1 Dank Shard (boss)';
  }
  if (id === 'ancient-chainlight') {
    state.inventory.ancientChainlight = (state.inventory.ancientChainlight || 0) + 1;
    return 'Loot Ancient Chainlight (boss)';
  }
  if (id === 'tome-of-dead') {
    state.inventory.tomesOfDead = (state.inventory.tomesOfDead || 0) + 1;
    return 'Loot Tome of the Dead (boss)';
  }
  // Fallback
  state.relics += 1;
  return 'Loot 1 clan relic (boss)';
}

function levelCheck() {
  const newLevel = Math.floor(state.xp / 120) + 1;
  if (newLevel > state.level) {
    state.level = newLevel;
    state.hp = Math.min(100, state.hp + 20);
    pushLog(`Level up: ${state.level}`, 'ok');
  }
}

async function connectCardanoWallet() {
  const choice = el.walletSelect.value;
  if (!choice || !window.cardano?.[choice]) {
    el.walletStatus.textContent = 'No compatible wallet selected.';
    return;
  }
  try {
    walletApi = await window.cardano[choice].enable();
    const used = await walletApi.getUsedAddresses();
    const reward = await walletApi.getRewardAddresses();
    const walletName = KNOWN_WALLETS[choice.toLowerCase()] || window.cardano[choice]?.name || choice;
    state.wallet = {
      connected: true,
      key: choice,
      name: walletName,
      usedAddress: used?.[0] ? `${used[0].slice(0, 18)}...${used[0].slice(-8)}` : 'Connected',
      stakeAddress: reward?.[0] ? toStakeAddressFromRewardHex(reward[0]) : null,
      guest: false
    };
    pushLog(`Cardano wallet connected: ${walletName}`, 'ok');
    save();
    renderStatus();
    queueAutoSync('wallet-connect');
  } catch (e) {
    el.walletStatus.textContent = `Connection failed: ${e?.info || e?.message || 'unknown error'}`;
  }
}

function enableGuestMode() {
  walletApi = null;
  state.wallet = {
    connected: true,
    key: 'guest',
    name: 'Guest Adventurer',
    usedAddress: 'guest-session',
    stakeAddress: null,
    guest: true
  };
  state.polygon.connected = false;
  state.polygon.address = null;
  state.polygon.chainId = null;
  pushLog('Guest mode enabled. You can beta test without connecting wallets.', 'ok');
  pushLog('Next step: create a hero, then press Start Encounter.', 'warn');
  save();
  renderStatus();
}

async function connectPolygonWallet() {
  if (!window.ethereum) {
    el.polygonStatus.textContent = 'No EVM wallet found (install MetaMask/Rabby).';
    return;
  }
  try {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    let chainId = await window.ethereum.request({ method: 'eth_chainId' });

    if (chainId !== '0x89') {
      try {
        await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x89' }] });
        chainId = '0x89';
      } catch {}
    }

    state.polygon = {
      connected: true,
      address: accounts?.[0] || null,
      chainId
    };

    pushLog('Polygon wallet connected.', 'ok');
    save();
    renderStatus();
    queueAutoSync('wallet-connect');
  } catch (e) {
    el.polygonStatus.textContent = `Polygon connect failed: ${e?.message || 'unknown error'}`;
  }
}

async function syncAssets() {
  const cardanoPolicies = el.policyInput?.value?.trim()
    ? parseCsvLower(el.policyInput.value)
    : (state.assets.cardanoPolicyIds?.length ? state.assets.cardanoPolicyIds : Object.keys(DANKETSU_POLICIES));
  const polygonContracts = el.polygonContractsInput
    ? parseContractCsv(el.polygonContractsInput.value)
    : (state.assets.polygonContracts || []);
  const polygonManual = el.polygonManualCount
    ? Math.max(0, Number(el.polygonManualCount.value || 0))
    : Math.max(0, Number(state.assets.polygonManualCount || 0));

  let cardanoMatched = 0;
  let totalAssets = 0;
  const clanCounts = {};

  if (state.wallet.connected && walletApi && cardanoPolicies.length) {
    try {
      const balanceHex = await walletApi.getBalance();
      if (window.CardanoWasm && balanceHex) {
        const CSL = window.CardanoWasm;
        const value = CSL.Value.from_bytes(hexToBytes(balanceHex));
        const multi = value.multiasset();
        if (multi) {
          const policiesList = multi.keys();
          for (let i = 0; i < policiesList.len(); i++) {
            const policy = policiesList.get(i);
            const policyHex = bytesToHex(policy.to_bytes()).toLowerCase();
            const assets = multi.get(policy);
            const names = assets.keys();
            totalAssets += names.len();
            if (cardanoPolicies.includes(policyHex)) {
              cardanoMatched += names.len();
              const clan = DANKETSU_POLICIES[policyHex];
              if (clan) clanCounts[clan] = (clanCounts[clan] || 0) + names.len();
            }
          }
        }
      }
    } catch {
      pushLog('Cardano asset sync skipped due to wallet read error.', 'warn');
    }
  }

  let polygonMatched = polygonManual;

  if (state.polygon.connected && polygonContracts.length && state.polygon.address) {
    try {
      const onChainCount = await countPolygonAssets(state.polygon.address, polygonContracts);
      polygonMatched = Math.max(polygonMatched, onChainCount);
    } catch (e) {
      pushLog(`Polygon on-chain read failed: ${e?.message || 'unknown'}. Falling back to manual count.`, 'warn');
    }
  }

  const combined = cardanoMatched + polygonMatched;
  const bonusPower = Math.min(18, combined * 2);

  const polygonOnChain = state.polygon.connected && polygonContracts.length && state.polygon.address;

  state.assets = {
    synced: true,
    cardanoPolicyIds: cardanoPolicies,
    cardanoMatched,
    clanCounts,
    polygonContracts,
    polygonMatched,
    polygonManualCount: polygonManual,
    polygonOnChain: !!polygonOnChain,
    totalAssets,
    bonusPower,
    autoSync: state.assets.autoSync !== false,
    lastAutoSyncIso: state.assets.lastAutoSyncIso,
    lastSyncIso: new Date().toISOString()
  };

  applyClanAssignment();
  pushLog(`Assets synced. Cardano ${cardanoMatched}, Polygon ${polygonMatched}, bonus +${bonusPower}.`, 'ok');
  save();
  renderStatus();
}

// ─── Manual Address / Handle Scan ──────────────────────────────────────────
// Lets players scan any Cardano address or $handle for Danketsu NFTs without
// needing a browser wallet extension. Uses the free Koios API (CORS-enabled).
// Resolves $handles via the CNS (Cardano Name System) policy, then queries
// address_assets for all token holdings and matches against DANKETSU_POLICIES.
const KOIOS_API = 'https://api.koios.rest/api/v1';
const CNS_POLICY = 'f0ff48bbb7bbe9d59a40f1ce90e9e9d0ff5002ec48f232b49ca0fb9a';

function strToHex(str) {
  let hex = '';
  for (let i = 0; i < str.length; i++) hex += str.charCodeAt(i).toString(16).padStart(2, '0');
  return hex;
}

async function koiosPost(endpoint, body) {
  const res = await fetch(`${KOIOS_API}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Koios API ${res.status}: ${res.statusText}`);
  return res.json();
}

async function resolveHandle(handle) {
  // Strip leading $ if present
  const clean = handle.replace(/^\$/, '').trim();
  const hexName = strToHex(clean);
  const results = await koiosPost('asset_addresses', {
    _asset_policy: CNS_POLICY,
    _asset_name: hexName
  });
  if (!Array.isArray(results) || !results.length) return null;
  return results[0].payment_address;
}

async function scanAddressForDanketsu(address) {
  // Query all assets at this address via Koios, then match against Danketsu policies
  const results = await koiosPost('address_assets', { _addresses: [address] });
  if (!Array.isArray(results) || !results.length) return { matched: 0, clanCounts: {}, totalAssets: 0 };

  const policySet = new Set(Object.keys(DANKETSU_POLICIES));
  let matched = 0;
  let totalAssets = 0;
  const clanCounts = {};

  for (const asset of results) {
    const policy = (asset.policy_id || '').toLowerCase();
    const qty = parseInt(asset.quantity || '1', 10);
    totalAssets += qty;
    if (policySet.has(policy)) {
      matched += qty;
      const clan = DANKETSU_POLICIES[policy];
      if (clan) clanCounts[clan] = (clanCounts[clan] || 0) + qty;
    }
  }

  return { matched, clanCounts, totalAssets };
}

async function manualScan() {
  const input = (el.manualAddrInput?.value || '').trim();
  if (!input) {
    el.manualScanStatus.textContent = 'Enter an address or handle first.';
    return;
  }

  el.scanAddrBtn.disabled = true;
  el.manualScanStatus.textContent = 'Scanning…';

  try {
    let address = input;
    let resolvedHandle = null;

    // Detect handle: starts with $ or is not an addr1/stake1 address
    const isHandle = input.startsWith('$') || (!input.startsWith('addr1') && !input.startsWith('stake1'));
    if (isHandle) {
      resolvedHandle = input.replace(/^\$/, '');
      el.manualScanStatus.textContent = `Resolving handle "$${resolvedHandle}"…`;
      address = await resolveHandle(input);
      if (!address) {
        el.manualScanStatus.textContent = `Handle "$${resolvedHandle}" not found on Cardano.`;
        return;
      }
    }

    // Validate address format
    if (!address.startsWith('addr1') && !address.startsWith('stake1')) {
      el.manualScanStatus.textContent = 'Invalid Cardano address. Expected addr1... or $handle.';
      return;
    }

    el.manualScanStatus.textContent = `Scanning ${resolvedHandle ? '$' + resolvedHandle : address.slice(0, 12) + '…'}…`;
    const { matched, clanCounts, totalAssets } = await scanAddressForDanketsu(address);

    // Update state with scan results — merges into existing assets
    const prevCardano = state.assets.cardanoMatched || 0;
    const prevPolygon = state.assets.polygonMatched || 0;
    const bonusPower = Math.min(18, (matched + prevPolygon) * 2);

    state.assets = {
      ...state.assets,
      synced: true,
      cardanoMatched: matched,
      clanCounts,
      bonusPower,
      totalAssets: Math.max(totalAssets, state.assets.totalAssets || 0),
      manualScan: {
        input,
        handle: resolvedHandle,
        address,
        matched,
        clanCounts,
        totalAssets,
        scannedAt: new Date().toISOString()
      },
      lastSyncIso: new Date().toISOString()
    };

    applyClanAssignment();
    save();

    const clanBreakdown = Object.keys(clanCounts).length
      ? ' · ' + Object.entries(clanCounts).map(([c, n]) => `${c}: ${n}`).join(', ')
      : '';
    const handleLabel = resolvedHandle ? `$${resolvedHandle}` : address.slice(0, 14) + '…';
    el.manualScanStatus.textContent = matched > 0
      ? `${handleLabel}: ${matched} Danketsu NFT(s) found${clanBreakdown} · +${bonusPower} bonus power`
      : `${handleLabel}: no Danketsu NFTs found (scanned ${totalAssets} total assets)`;
    pushLog(
      matched > 0
        ? `Manual scan: ${handleLabel} holds ${matched} Danketsu NFT(s)${clanBreakdown}. Clan aligned.`
        : `Manual scan: ${handleLabel} has no Danketsu NFTs.`,
      matched > 0 ? 'ok' : 'warn'
    );
    renderStatus();
  } catch (e) {
    el.manualScanStatus.textContent = `Scan failed: ${e?.message || 'unknown error'}`;
    pushLog(`Manual scan failed: ${e?.message || 'unknown error'}`, 'bad');
  } finally {
    el.scanAddrBtn.disabled = false;
  }
}

function createHero() {
  const name = (el.heroName.value || '').trim();
  const className = el.heroClass.value;
  if (!name) {
    el.heroStatus.textContent = 'Enter hero name first.';
    return;
  }

  state.hero = { name, className };
  state.hp = 100;
  state.xp = 0;
  state.level = 1;
  state.relics = 0;
  state.inventory = { gold: 0, hpPotions: 0, manaPotions: 0, wearables: 0 };
  state.encounter = null;
  state.party = [];
  state.quests = [];
  state.stats = { dungeonsCleared: 0, encountersWon: 0, bossesDefeated: 0, totalDamage: 0, totalGold: 0 };
  state.logs = [];
  applyClanAssignment();
  pushLog(`${name} (${className}) enters Ninava.`, 'ok');
  save();
  renderStatus();
}

function buildEncounter() {
  const enemyClass = weightedPick([
    { id: 'trash', weight: ENEMY_CLASS.trash.weight },
    { id: 'elite', weight: ENEMY_CLASS.elite.weight },
    { id: 'boss', weight: ENEMY_CLASS.boss.weight }
  ]).id;

  const enemyHp = scaleEnemyHp(roll(...ENEMY_CLASS[enemyClass].hp) + DIFFICULTY[state.difficulty].dangerBonus * 2);

  const enc = {
    enemyClass,
    enemyHp,
    enemyMaxHp: enemyHp,
    defending: false,
    turn: 1,
    itemUsedTurn: null,
    hpPotionReadyTurn: 1,
    manaPotionReadyTurn: 1
  };

  attachBossMechanics(enc);
  return enc;
}

// Attach boss phase mechanics to an encounter if it's a boss.
function attachBossMechanics(enc) {
  if (enc.enemyClass !== 'boss') return;

  // Pick a random boss and scale HP based on difficulty
  const bossKeys = Object.keys(BOSS_DEFINITIONS);
  const bossId = bossKeys[roll(0, bossKeys.length - 1)];
  const def = BOSS_DEFINITIONS[bossId];

  enc.bossId = bossId;
  enc.bossName = def.name;
  enc.bossPhase = 0;
  enc.bossEnrageAtk = 0;
  enc.bossAttackBuff = 0;
  enc.bossDefenseBuff = 0;
  enc.bossSpecials = {};

  const dangerMult = 1 + DIFFICULTY[state.difficulty].dangerBonus * 0.15;
  enc.enemyMaxHp = Math.floor(enc.enemyMaxHp * dangerMult);
  enc.enemyHp = enc.enemyMaxHp;
}

// Check and advance boss phase if HP threshold crossed. Called after each
// player action that damages the boss.
function checkBossPhase(enc) {
  if (!enc.bossId) return;
  const def = BOSS_DEFINITIONS[enc.bossId];
  const hpPct = enc.enemyHp / enc.enemyMaxHp;

  // Find next phase to trigger
  for (let i = enc.bossPhase; i < def.phases.length; i++) {
    const phase = def.phases[i];
    if (hpPct <= phase.hpThreshold) {
      enc.bossPhase = i + 1;
      enc.bossAttackBuff += (phase.attackBuff || 0);
      enc.bossDefenseBuff += (phase.special.defenseBuff || 0);
      // Merge special abilities from this phase into the active set
      if (phase.special.doubleStrikeChance) {
        enc.bossSpecials.doubleStrikeChance = Math.max(enc.bossSpecials.doubleStrikeChance || 0, phase.special.doubleStrikeChance);
      }
      if (phase.special.multiStrike) {
        enc.bossSpecials.multiStrike = Math.max(enc.bossSpecials.multiStrike || 0, phase.special.multiStrike);
      }
      if (phase.special.selfHeal) {
        enc.bossSpecials.selfHeal = phase.special.selfHeal;
        const heal = Math.floor(enc.enemyMaxHp * phase.special.selfHeal);
        enc.enemyHp = Math.min(enc.enemyMaxHp, enc.enemyHp + heal);
        pushLog(`${enc.bossName} heals for ${heal}.`, 'bad');
      }
      if (phase.special.lifeDrain) {
        enc.bossSpecials.lifeDrain = phase.special.lifeDrain;
      }
      pushLog(`⚠ ${enc.bossName}: ${phase.label}`, 'bad');
      pushLog(phase.log, 'warn');
      break;
    }
  }
}

function startEncounter() {
  if (!state.hero) {
    pushLog('Create hero first.', 'bad');
    return renderStatus();
  }
  if (state.hp <= 0) {
    pushLog('You are down. Rest first.', 'bad');
    return renderStatus();
  }
  ensureDailyWindow();
  if (dailyRemainingRuns() <= 0) {
    pushLog('Daily runs exhausted. Reset at UTC midnight.', 'bad');
    return renderStatus();
  }

  state.daily.usedRuns += 1;
  state.encounter = buildEncounter();
  pushLog(`Encounter started vs ${state.encounter.enemyClass.toUpperCase()} (HP ${state.encounter.enemyHp}).`, 'warn');
  save();
  renderStatus();
}

// ─── Dungeon Run System ─────────────────────────────────────────────────────
// Chains multiple encounters into a themed multi-floor run with rising danger,
// partial heal between floors, guaranteed boss on the final floor, and a
// bonus-relic reward on completion. Death mid-run ends the run (loot kept).

function buildDungeonFloor(theme, floorIdx, totalFloors) {
  const isBoss = floorIdx === totalFloors - 1;
  const dangerRamp = floorIdx * 3;

  let enemyClass;
  if (isBoss) {
    enemyClass = 'boss';
  } else {
    const eliteChance = 0.15 + floorIdx * 0.12;
    enemyClass = Math.random() < eliteChance ? 'elite' : 'trash';
  }

  const base = ENEMY_CLASS[enemyClass];
  const enemyHp = scaleEnemyHp(roll(...base.hp) + DIFFICULTY[state.difficulty].dangerBonus * 2 + dangerRamp);

  const enc = {
    enemyClass,
    enemyHp,
    enemyMaxHp: enemyHp,
    defending: false,
    turn: 1,
    itemUsedTurn: null,
    hpPotionReadyTurn: 1,
    manaPotionReadyTurn: 1,
    floor: floorIdx + 1,
    isBossFloor: isBoss
  };

  // Boss floors get phase mechanics, enrage, and special abilities
  if (isBoss) {
    attachBossMechanics(enc);
  }

  return enc;
}

function startDungeonRun(themeId) {
  if (!state.hero) {
    pushLog('Create hero first.', 'bad');
    return renderStatus();
  }
  if (state.hp <= 0) {
    pushLog('You are down. Rest first.', 'bad');
    return renderStatus();
  }
  ensureDailyWindow();
  if (dailyRemainingRuns() <= 0) {
    pushLog('Daily runs exhausted. Reset at UTC midnight.', 'bad');
    return renderStatus();
  }

  const theme = DUNGEON_THEMES.find(t => t.id === themeId);
  if (!theme) {
    pushLog('Unknown dungeon.', 'bad');
    return renderStatus();
  }

  state.daily.usedRuns += 1;
  state.dungeon = {
    themeId: theme.id,
    themeName: theme.name,
    flavor: theme.flavor,
    totalFloors: theme.floors,
    floorIdx: 0,
    floorsCleared: 0,
    bossDefeated: false,
    startedAt: new Date().toISOString()
  };
  state.encounter = buildDungeonFloor(theme, 0, theme.floors);
  pushLog(`Dungeon entered: ${theme.name}. ${theme.flavor}`, 'warn');
  pushLog(`Floor 1 of ${theme.floors} — ${state.encounter.enemyClass.toUpperCase()} appears (HP ${state.encounter.enemyHp}).`, 'warn');
  save();
  renderStatus();
}

function descendDungeon() {
  if (!state.dungeon || state.encounter) return;
  const d = state.dungeon;
  const theme = DUNGEON_THEMES.find(t => t.id === d.themeId);
  if (!theme) return;

  d.floorIdx += 1;
  state.encounter = buildDungeonFloor(theme, d.floorIdx, d.totalFloors);
  state.hp = Math.min(100, state.hp + 15);
  // Companions partially heal between floors
  state.party.forEach(c => { c.hp = Math.min(c.maxHp, c.hp + 10); c.defending = false; });
  pushLog(`You descend to floor ${d.floorIdx + 1} of ${d.totalFloors}. +15 HP recovered.`, 'ok');
  pushLog(`${state.encounter.isBossFloor ? '⚠ BOSS FLOOR — ' : ''}${state.encounter.enemyClass.toUpperCase()} appears (HP ${state.encounter.enemyHp}).`, state.encounter.isBossFloor ? 'bad' : 'warn');
  save();
  renderStatus();
}

function retreatFromDungeon() {
  if (!state.dungeon) return;
  const d = state.dungeon;
  // Refund 50% of the daily run cost
  state.daily.usedRuns = Math.max(0, state.daily.usedRuns - 0.5);
  pushLog(`Retreated from ${d.themeName}. Floors cleared: ${d.floorsCleared}/${d.totalFloors}. Loot kept (50% daily run refunded).`, 'warn');
  state.dungeon = null;
  state.encounter = null;
  save();
  renderStatus();
}

function advanceDungeonFloor() {
  const d = state.dungeon;
  if (!d) return;
  d.floorsCleared += 1;

  if (d.floorIdx + 1 >= d.totalFloors) {
    d.bossDefeated = true;
    const bonusXp = 50 + DIFFICULTY[state.difficulty].dangerBonus * 12;
    const bonusGold = roll(20, 40);
    state.xp += bonusXp;
    state.inventory.gold += bonusGold;
    state.stats.totalGold += bonusGold;
    state.stats.dungeonsCleared += 1;
    state.relics += 1;
    pushLog(`⚔ DUNGEON CLEARED: ${d.themeName}. Bonus +${bonusXp} XP, +${bonusGold} gold, +1 relic.`, 'ok');
    state.dungeon = null;
    state.encounter = null;
    levelCheck();
    save();
    renderStatus();
    return;
  }

  state.encounter = null;
  pushLog(`Floor ${d.floorIdx + 1} cleared. Choose: Descend or Retreat with loot.`, 'ok');
  save();
  renderStatus();
}

function stanceBuff(action) {
  const s = STANCES[state.stance] || STANCES.balanced;
  if (action === 'attack') return s.attack || 0;
  if (action === 'skill') return s.skill || 0;
  if (action === 'defense') return s.defense || 0;
  return 0;
}

function resolvePlayerAction(action) {
  const enc = state.encounter;
  if (!enc) {
    pushLog('No active encounter. Start one first.', 'bad');
    return renderStatus();
  }

  const kit = classKit();
  const clan = clanPerk();
  const levelBonus = Math.min(6, Math.floor(state.level / 2));
  const assetBonus = state.assets.bonusPower || 0;

  let playerPower = roll(7, 13) + levelBonus + Math.floor(assetBonus / 2);
  let defensePower = clan.defense;

  if (action === 'attack') playerPower += stanceBuff('attack') + clan.attack;
  if (action === 'skill') playerPower += 2 + stanceBuff('skill') + clan.skill;
  if (action === 'defend') {
    defensePower += 5 + stanceBuff('defense');
    enc.defending = true;
    pushLog('You brace for impact.', 'warn');
  }

  if (action !== 'defend') {
    if (kit.critChance && Math.random() < kit.critChance) {
      const boost = Math.floor(playerPower * (kit.critXpBonus || 0.25));
      playerPower += boost;
      pushLog(`Critical strike +${boost} power.`, 'ok');
    }

    // Boss defense buff reduces player damage (floor 1)
    if (enc.bossDefenseBuff) {
      playerPower = Math.max(1, playerPower - enc.bossDefenseBuff);
    }

    enc.enemyHp = Math.max(0, enc.enemyHp - playerPower);
    state.stats.totalDamage += playerPower;
    pushLog(`You used ${action}. Dealt ${playerPower} damage. Enemy HP ${enc.enemyHp}/${enc.enemyMaxHp}.`, 'ok');
    checkBossPhase(enc);
  }

  // Companions act after the player
  if (enc.enemyHp > 0 && state.party.length > 0) {
    resolveCompanionTurns(enc);
  }

  if (enc.enemyHp <= 0) {
    return finishEncounterWin();
  }

  let enemyBase = roll(...ENEMY_CLASS[enc.enemyClass].attack) + DIFFICULTY[state.difficulty].dangerBonus;
  enemyBase = Math.floor(enemyBase * (DIFFICULTY[state.difficulty].atkMult || 1));
  let enemyDmg = Math.max(1, enemyBase - defensePower - Math.floor(assetBonus / 3));

  // ─── Boss mechanics on enemy turn ─────────────────────────────────────────
  // Bosses gain accumulated attack buffs from triggered phases, enrage after
  // turn 8 (+2 ATK/turn, capped at +10), and can use special abilities:
  // doubleStrike, multiStrike, lifeDrain. Defense buff reduces player damage
  // (applied during player action — see below).
  if (enc.bossId) {
    // Enrage: +2 ATK per turn after turn 8, capped at +10 total
    if (enc.turn > 8 && enc.bossEnrageAtk < 10) {
      enc.bossEnrageAtk += 2;
      if (enc.bossEnrageAtk === 2) {
        pushLog(`⚠ ${enc.bossName} enrages! Attack power rising.`, 'bad');
      }
    }
    enemyDmg += enc.bossAttackBuff + enc.bossEnrageAtk;

    // (Life drain moved below — needs companionTanked which isn't computed yet)

    // Double strike: 25-40% chance to attack twice
    if (enc.bossSpecials.doubleStrikeChance && Math.random() < enc.bossSpecials.doubleStrikeChance) {
      const secondHit = Math.max(1, enemyDmg - defensePower);
      enemyDmg += secondHit;
      pushLog(`${enc.bossName} strikes twice!`, 'bad');
    }

    // Multi-strike: attack N times (Shardkeeper)
    if (enc.bossSpecials.multiStrike && enc.bossSpecials.multiStrike > 1) {
      const hits = enc.bossSpecials.multiStrike - 1; // first hit already counted
      let extra = 0;
      for (let i = 0; i < hits; i++) extra += Math.max(1, enemyDmg - defensePower);
      enemyDmg += extra;
      pushLog(`${enc.bossName} unleashes ${enc.bossSpecials.multiStrike} strikes!`, 'bad');
    }
  }
  // ─── End boss mechanics ────────────────────────────────────────────────────

  if (enc.defending) {
    enemyDmg = Math.floor(enemyDmg * 0.7);
    enc.defending = false;
  }

  if ((kit.evadeChance || 0) > 0 && Math.random() < kit.evadeChance) {
    enemyDmg = 0;
    pushLog('Shinobi evade triggered. No damage.', 'ok');
  }

  enemyDmg = Math.floor(enemyDmg * (1 - (kit.failDmgReduction || 0)));

  // Enemy may target a companion instead of the hero
  const companionTanked = enemyAttacksParty(enc, enemyDmg, defensePower, assetBonus);

  // Life drain: heal boss for a fraction of damage dealt (only if hero took the hit)
  if (enc.bossSpecials?.lifeDrain && enemyDmg > 0 && !companionTanked) {
    const drain = Math.floor(enemyDmg * enc.bossSpecials.lifeDrain);
    enc.enemyHp = Math.min(enc.enemyMaxHp, enc.enemyHp + drain);
    pushLog(`${enc.bossName} drains ${drain} HP. Boss HP ${enc.enemyHp}/${enc.enemyMaxHp}.`, 'bad');
  }

  if (!companionTanked) {
    state.hp = Math.max(0, state.hp - enemyDmg);
    pushLog(`Enemy hits you for ${enemyDmg}. Your HP ${state.hp}.`, enemyDmg ? 'bad' : 'ok');
  }

  if (state.hp <= 0) {
    state.encounter = null;
    if (state.dungeon) {
      const d = state.dungeon;
      pushLog(`You fell in ${d.themeName}. Run ended. Floors cleared: ${d.floorsCleared}/${d.totalFloors}. Loot kept.`, 'bad');
      state.dungeon = null;
    } else {
      pushLog('You were defeated in battle.', 'bad');
    }
    // Revive fallen companions to 30% HP so the player can keep going
    state.party.forEach(c => {
      if (c.hp <= 0) {
        c.hp = Math.floor(c.maxHp * 0.3);
        pushLog(`${c.name} is back on their feet (revived to ${c.hp} HP).`, 'warn');
      }
    });
  } else {
    enc.turn += 1;
  }

  save();
  renderStatus();
}

function finishEncounterWin() {
  const enc = state.encounter;
  const diff = DIFFICULTY[state.difficulty];
  const kit = classKit();

  // Quest encounter resolution: if this was a quest combat, advance the quest
  if (enc.questContext) {
    const { questId, choiceIdx } = enc.questContext;
    const quest = state.quests.find(q => q.id === questId);
    const def = QUEST_DEFINITIONS.find(d => d.id === questId);
    const choice = def?.steps[quest.stepIdx]?.choices[choiceIdx];
    if (quest && def && choice) {
      if (choice.xp) {
        state.xp += choice.xp;
        pushLog(`+${choice.xp} XP (quest reward)`, 'ok');
      }
      if (choice.gold) {
        state.inventory.gold += choice.gold;
        state.stats.totalGold += choice.gold;
        pushLog(`+${choice.gold} gold (quest reward)`, 'ok');
      }
      if (choice.log) pushLog(choice.log, 'warn');
      quest.log.push({ step: quest.stepIdx, choice: choiceIdx, label: choice.label });
      quest.stepIdx += 1;
      if (quest.stepIdx >= def.steps.length) {
        quest.completed = true;
        state.relics += 1;
        pushLog(`Quest complete: ${def.title} +1 relic`, 'ok');
      }
      save();
      renderStatus();
      return;
    }
  }

  const clan = clanPerk();
  let xp = Math.floor(roll(...ENEMY_CLASS[enc.enemyClass].xp) * diff.xpMultiplier);
  xp += Math.floor(xp * (kit.xpBonus || 0));
  xp += Math.floor(xp * (kit.cleaveXp || 0));
  xp += Math.floor(xp * (STANCES[state.stance]?.xp || 0));
  xp += Math.floor(xp * (clan.xp || 0));

  state.xp += xp;
  if (kit.hpOnWin) state.hp = Math.min(100, state.hp + kit.hpOnWin);

  const lootLine = enc.bossId ? rollBossLoot(enc.bossId) : rollLoot(enc.enemyClass);
  pushLog(`Victory. +${xp} XP. ${lootLine}.`, 'ok');

  // Track stats for leaderboard
  state.stats.encountersWon += 1;
  if (enc.bossId) state.stats.bossesDefeated += 1;
  // Stats: gold added inside rollLoot is already in state.inventory.gold

  state.encounter = null;
  if (state.dungeon) advanceDungeonFloor();
  levelCheck();
  save();
  renderStatus();
}

function renderEncounterStatus() {
  if (!state.encounter) {
    el.encounterStatus.textContent = 'No active encounter';
    if (el.metricTurn) el.metricTurn.textContent = '-';
    if (el.metricEnemyType) el.metricEnemyType.textContent = '-';
    if (el.metricEnemyHp) el.metricEnemyHp.textContent = '-';
    if (el.metricHeroHp) el.metricHeroHp.textContent = `${state.hp}/100`;
    return;
  }
  const e = state.encounter;
  const hpCd = Math.max(0, (e.hpPotionReadyTurn || 1) - e.turn);
  const manaCd = Math.max(0, (e.manaPotionReadyTurn || 1) - e.turn);
  const itemLine = e.itemUsedTurn === e.turn ? 'Item used: yes (limit reached this turn)' : 'Item used: no';

  if (el.metricTurn) el.metricTurn.textContent = String(e.turn);
  if (el.metricEnemyType) el.metricEnemyType.textContent = e.bossName ? `${e.bossName} (BOSS)` : e.enemyClass.toUpperCase();
  if (el.metricEnemyHp) el.metricEnemyHp.textContent = `${e.enemyHp}/${e.enemyMaxHp}`;
  if (el.metricHeroHp) el.metricHeroHp.textContent = `${state.hp}/100`;

  el.encounterStatus.textContent = `${itemLine}\nPotion CD — HP: ${hpCd} turn(s), Mana: ${manaCd} turn(s)`;
}

function renderDungeonPanel() {
  if (!el.dungeonGrid) return;
  const d = state.dungeon;

  if (!d) {
    el.dungeonStatus.textContent = 'No active dungeon. Pick one below to start a run.';
    el.dungeonChoiceRow.hidden = true;
    el.dungeonGrid.innerHTML = DUNGEON_THEMES.map(t => `
      <button class="dungeon-card" data-theme="${t.id}">
        <strong>${t.name}</strong>
        <span class="dungeon-meta">${t.floors} floors</span>
        <span class="dungeon-flavor">${t.flavor}</span>
      </button>
    `).join('');
    el.dungeonGrid.querySelectorAll('.dungeon-card').forEach(btn => {
      btn.addEventListener('click', () => startDungeonRun(btn.dataset.theme));
    });
    return;
  }

  el.dungeonGrid.innerHTML = '';
  el.dungeonStatus.textContent = `${d.themeName} — Floor ${d.floorIdx + 1}/${d.totalFloors} · Cleared ${d.floorsCleared}`;
  el.dungeonChoiceRow.hidden = !!state.encounter;
}

// ─── Party System Functions ─────────────────────────────────────────────────

function recruitCompanion(companionId) {
  if (!state.hero) {
    pushLog('Create hero first.', 'bad');
    return renderStatus();
  }
  if (state.party.length >= 3) {
    pushLog('Party is full (max 3 companions).', 'bad');
    return renderStatus();
  }
  const template = COMPANION_POOL.find(c => c.id === companionId);
  if (!template) {
    pushLog('Unknown companion.', 'bad');
    return renderStatus();
  }
  if (state.party.some(p => p.id === companionId)) {
    pushLog(`${template.name} is already in your party.`, 'bad');
    return renderStatus();
  }
  if (state.inventory.gold < template.cost) {
    pushLog(`Need ${template.cost} gold to recruit ${template.name}. You have ${state.inventory.gold}.`, 'bad');
    return renderStatus();
  }

  state.inventory.gold -= template.cost;
  const companion = {
    id: template.id,
    name: template.name,
    className: template.className,
    behavior: template.behavior,
    hp: 70,
    maxHp: 70,
    power: roll(4, 8) + Math.floor(state.level * 0.5)
  };
  state.party.push(companion);
  pushLog(`${companion.name} (${companion.className}) joined the party. -${template.cost} gold.`, 'ok');
  save();
  renderStatus();
}

function dismissCompanion(companionId) {
  const idx = state.party.findIndex(p => p.id === companionId);
  if (idx === -1) return;
  const removed = state.party.splice(idx, 1)[0];
  pushLog(`${removed.name} left the party.`, 'warn');
  save();
  renderStatus();
}

function setCompanionBehavior(companionId, behavior) {
  const companion = state.party.find(p => p.id === companionId);
  if (!companion) return;
  companion.behavior = behavior;
  pushLog(`${companion.name} set to ${behavior}.`, 'warn');
  save();
  renderStatus();
}

function renderPartyPanel() {
  if (!el.partyList) return;

  if (state.party.length === 0) {
    el.partyList.innerHTML = '<p class="muted">No companions recruited. Hire one below.</p>';
  } else {
    el.partyList.innerHTML = state.party.map(c => `
      <div class="companion-card">
        <div class="companion-info">
          <strong>${c.name}</strong>
          <span class="companion-meta">${c.className} · ${c.behavior} · HP ${c.hp}/${c.maxHp} · PWR ${c.power}</span>
        </div>
        <div class="companion-actions">
          <select class="behavior-select" data-companion="${c.id}">
            <option value="aggressive" ${c.behavior === 'aggressive' ? 'selected' : ''}>Aggressive</option>
            <option value="balanced" ${c.behavior === 'balanced' ? 'selected' : ''}>Balanced</option>
            <option value="defensive" ${c.behavior === 'defensive' ? 'selected' : ''}>Defensive</option>
          </select>
          <button class="ghost dismiss-btn" data-companion="${c.id}">Dismiss</button>
        </div>
      </div>
    `).join('');

    el.partyList.querySelectorAll('.behavior-select').forEach(sel => {
      sel.addEventListener('change', () => setCompanionBehavior(sel.dataset.companion, sel.value));
    });
    el.partyList.querySelectorAll('.dismiss-btn').forEach(btn => {
      btn.addEventListener('click', () => dismissCompanion(btn.dataset.companion));
    });
  }

  if (el.recruitList) {
    const available = COMPANION_POOL.filter(c => !state.party.some(p => p.id === c.id));
    if (available.length === 0) {
      el.recruitList.innerHTML = '<p class="muted">All companions recruited.</p>';
    } else {
      el.recruitList.innerHTML = available.map(c => `
        <button class="recruit-card" data-companion="${c.id}" ${state.inventory.gold < c.cost ? 'disabled' : ''}>
          <strong>${c.name}</strong>
          <span class="companion-meta">${c.className} · ${c.behavior}</span>
          <span class="recruit-cost">${c.cost} gold</span>
        </button>
      `).join('');
      el.recruitList.querySelectorAll('.recruit-card').forEach(btn => {
        btn.addEventListener('click', () => recruitCompanion(btn.dataset.companion));
      });
    }
  }
}

// Companions act after the player. Each takes one auto-action based on behavior.
function resolveCompanionTurns(enc) {
  if (enc.enemyHp <= 0) return;

  for (const companion of state.party) {
    if (companion.hp <= 0) continue;
    if (enc.enemyHp <= 0) break;

    const beh = COMPANION_BEHAVIORS[companion.behavior] || COMPANION_BEHAVIORS.balanced;
    const roll_val = Math.random();
    let action;

    if (roll_val < beh.attackWeight) action = 'attack';
    else if (roll_val < beh.attackWeight + beh.skillWeight) action = 'skill';
    else action = 'defend';

    if (action === 'defend') {
      companion.defending = true;
      pushLog(`${companion.name} braces.`, 'warn');
      continue;
    }

    let dmg = Math.floor((roll(4, 8) + companion.power) * beh.powerMult);
    if (action === 'skill') dmg = Math.floor(dmg * 1.4);

    enc.enemyHp = Math.max(0, enc.enemyHp - dmg);
    state.stats.totalDamage += dmg;
    pushLog(`${companion.name} ${action}s for ${dmg}. Enemy HP ${enc.enemyHp}/${enc.enemyMaxHp}.`, 'ok');
  }
}

// Enemy may target a companion instead of the hero (35% chance per companion alive)
function enemyAttacksParty(enc, baseDmg, heroDefensePower, assetBonus) {
  const aliveCompanions = state.party.filter(c => c.hp > 0);

  if (aliveCompanions.length > 0 && Math.random() < 0.35) {
    const target = aliveCompanions[roll(0, aliveCompanions.length - 1)];
    let dmg = Math.max(1, baseDmg - 1);

    if (target.defending) {
      dmg = Math.floor(dmg * 0.5);
      target.defending = false;
    }

    target.hp = Math.max(0, target.hp - dmg);
    pushLog(`Enemy flanks ${target.name} for ${dmg}. ${target.name} HP ${target.hp}/${target.maxHp}.`, 'bad');

    if (target.hp <= 0) {
      pushLog(`${target.name} has fallen!`, 'bad');
    }
    return true; // hero took no damage
  }

  return false; // hero is the target
}

function rest() {
  if (!state.hero) return;
  if (state.encounter) {
    // Mid-combat meditation is limited
    state.hp = Math.min(100, state.hp + 10);
    pushLog('You meditated at the shrine. +10 HP.', 'ok');
  } else {
    // Out of combat the shrine fully restores (and revives) the hero
    const wasDown = state.hp <= 0;
    state.hp = 100;
    pushLog(wasDown ? 'The shrine revives you. HP fully restored.' : 'The shrine restores you. HP fully restored.', 'ok');
  }
  save();
  renderStatus();
}

function generateLore() {
  const title = (el.loreTitle.value || '').trim() || 'Untitled Chapter';
  const hero = (el.loreHero.value || '').trim() || (state.hero?.name || 'Unknown Hero');
  const clan = (el.loreClan.value || '').trim() || 'Danketsu Vanguard';
  const relic = (el.loreRelic.value || '').trim() || 'Unnamed Relic';
  const prompt = (el.lorePrompt.value || '').trim();

  if (!prompt) {
    el.loreStatus.textContent = 'Write a core prompt first.';
    return;
  }

  const templates = [
    `Under a fractured Polygon moon, ${hero} of ${clan} awakened the ${relic}. ${prompt} The oath was etched into chainlight for every Dank holder to inherit.`,
    `${hero} crossed the Zero-Bridge and carried the ${relic} into ${clan} territory. ${prompt} By dawn, a new shard-chapter became canon in the Polygon archives.`,
    `In the ruins beneath Neon Ninava, ${hero} invoked the ${relic}. ${prompt} The sigil of ${clan} burned bright, binding this tale to Polygon Dank history.`
  ];

  const text = templates[roll(0, templates.length - 1)];
  state.lore.push({ title, hero, clan, relic, text, ts: new Date().toISOString() });
  state.lore = state.lore.slice(-60);

  pushLog(`Lore chapter forged: ${title}`, 'ok');
  save();
  renderStatus();
}

function resetSave() {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
}

el.connectBtn?.addEventListener('click', connectCardanoWallet);
el.connectPolygonBtn?.addEventListener('click', connectPolygonWallet);
el.guestBtn?.addEventListener('click', enableGuestMode);
el.syncAssetsBtn?.addEventListener('click', syncAssets);
el.createHeroBtn.addEventListener('click', createHero);
el.startEncounterBtn.addEventListener('click', startEncounter);
el.descendBtn?.addEventListener('click', descendDungeon);
el.retreatBtn?.addEventListener('click', retreatFromDungeon);
el.actionAttackBtn.addEventListener('click', () => resolvePlayerAction('attack'));
el.actionSkillBtn.addEventListener('click', () => resolvePlayerAction('skill'));
el.actionDefendBtn.addEventListener('click', () => resolvePlayerAction('defend'));

function setCombatButtons(disabled) {
  [
    el.actionAttackBtn, el.actionSkillBtn, el.actionDefendBtn,
    el.usePotionBtn,
    el.hudAttackBtn, el.hudSkillBtn, el.hudDefendBtn, el.hudPotionBtn
  ].forEach(btn => {
    if (btn) btn.disabled = disabled;
  });
}
el.usePotionBtn?.addEventListener('click', useHpPotion);
el.inventoryBtn?.addEventListener('click', toggleInventory);
el.useHpPotionInvBtn?.addEventListener('click', useHpPotion);
el.useManaPotionInvBtn?.addEventListener('click', useManaPotion);
el.useWearableInvBtn?.addEventListener('click', useWearableShard);
el.hudAttackBtn?.addEventListener('click', () => resolvePlayerAction('attack'));
el.hudSkillBtn?.addEventListener('click', () => resolvePlayerAction('skill'));
el.hudDefendBtn?.addEventListener('click', () => resolvePlayerAction('defend'));
el.hudPotionBtn?.addEventListener('click', useHpPotion);
el.hudInventoryBtn?.addEventListener('click', toggleInventory);
el.scanAddrBtn?.addEventListener('click', manualScan);
el.manualAddrInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') manualScan(); });
el.restBtn.addEventListener('click', rest);
el.generateLoreBtn.addEventListener('click', generateLore);
el.resetBtn.addEventListener('click', resetSave);

el.difficultySelect.addEventListener('change', () => {
  state.difficulty = el.difficultySelect.value;
  save();
  renderStatus();
});

el.stanceSelect.addEventListener('change', () => {
  const newStance = el.stanceSelect.value;
  if (newStance === state.stance) return;
  if (state.encounter) {
    ensureDailyWindow();
    if (dailyRemainingRuns() <= 0) {
      pushLog('Cannot change stance mid-combat: daily runs exhausted.', 'bad');
      el.stanceSelect.value = state.stance;
      return renderStatus();
    }
    state.daily.usedRuns += 1;
    pushLog(`Stance changed to ${newStance} mid-combat (cost 1 daily run).`, 'warn');
  } else {
    pushLog(`Stance changed to ${newStance}.`, 'warn');
  }
  state.stance = newStance;
  save();
  renderStatus();
});

el.policyInput?.addEventListener('input', () => queueAutoSync('config-change'));
el.policyInput?.addEventListener('change', () => queueAutoSync('config-change'));
el.polygonContractsInput?.addEventListener('input', () => queueAutoSync('config-change'));
el.polygonContractsInput?.addEventListener('change', () => queueAutoSync('config-change'));
el.polygonManualCount?.addEventListener('input', () => queueAutoSync('config-change'));
el.polygonManualCount?.addEventListener('change', () => queueAutoSync('config-change'));

load();
if (el.policyInput) el.policyInput.value = state.assets.cardanoPolicyIds?.length ? state.assets.cardanoPolicyIds.join(', ') : Object.keys(DANKETSU_POLICIES).join(', ');
if (el.polygonContractsInput && state.assets.polygonContracts?.length) el.polygonContractsInput.value = state.assets.polygonContracts.join(', ');
if (el.polygonManualCount) el.polygonManualCount.value = String(state.assets.polygonManualCount || 0);
el.difficultySelect.value = state.difficulty || 'novice';
el.stanceSelect.value = state.stance || 'balanced';

// Wallet detection: scan immediately, then poll for async-injected wallets.
// Also listen for the CIP-30 standard event that wallets fire on injection.
scanForWallets();
window.addEventListener('cardanoWalletLoadedEvent', () => {
  _walletScanCount = 0;
  scanForWallets();
});
// Re-scan when the dropdown gets focus (belt + suspenders)
el.walletSelect?.addEventListener('focus', () => {
  _walletScanCount = 0;
  scanForWallets();
});

renderStatus();
renderLog();
queueAutoSync('silent');
