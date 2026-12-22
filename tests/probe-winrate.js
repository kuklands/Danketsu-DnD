// Unbuffered 15-fight-per-difficulty probe. No pipes, logs every fight.
const { chromium } = require('playwright');

const GAME_URL = process.env.GAME_URL || 'http://localhost:9081';
const N = Number(process.env.N || 15);
const TURN_CAP = 40;

function log(msg) {
  process.stdout.write(msg + '\n');
}

async function getState(page) {
  return page.evaluate(() => JSON.parse(JSON.stringify(state)));
}

async function resetAndHero(page, name, className, difficulty, stance) {
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(250);
  await page.waitForFunction(() => typeof createHero === 'function', { timeout: 10000 });
  await page.evaluate(({ name, className, difficulty, stance }) => {
    document.getElementById('heroName').value = name;
    document.getElementById('heroClass').value = className;
    document.getElementById('difficultySelect').value = difficulty;
    document.getElementById('stanceSelect').value = stance;
    state.difficulty = difficulty;
    state.stance = stance;
    createHero();
  }, { name, className, difficulty, stance });
}

async function fightOnce(page, difficulty, className, stance) {
  await resetAndHero(page, 'Probe', className, difficulty, stance);
  await page.evaluate(() => startEncounter());
  let t = 0;
  while (t < TURN_CAP) {
    const s = await getState(page);
    if (!s) break;
    if (!s.encounter && s.hp > 0) return { win: true, turns: t, hp: s.hp };
    if (!s.encounter || s.hp <= 0) return { win: false, turns: t, hp: s.hp || 0 };
    await page.evaluate(() => resolvePlayerAction('attack'));
    t++;
  }
  const s = await getState(page);
  return { win: false, turns: t, hp: s?.hp || 0, cap: true };
}

(async () => {
  log(`probe start url=${GAME_URL} n=${N} cap=${TURN_CAP}`);
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.goto(GAME_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForFunction(() => typeof createHero === 'function', { timeout: 15000 });

  const configs = [
    ['novice', 'Shinobi', 'balanced'],
    ['adept', 'Blade Monk', 'balanced'],
    ['legend', 'Tech Ninja', 'aggressive'],
  ];

  for (const [diff, cls, stance] of configs) {
    let wins = 0;
    let turns = 0;
    let hpLeft = 0;
    for (let i = 0; i < N; i++) {
      const r = await fightOnce(page, diff, cls, stance);
      if (r.win) wins++;
      turns += r.turns;
      hpLeft += r.hp;
      log(`${diff} ${i + 1}/${N} win=${r.win} turns=${r.turns} hp=${r.hp}${r.cap ? ' CAP' : ''}`);
    }
    log(`SUMMARY ${diff} wins=${wins}/${N} rate=${((wins / N) * 100).toFixed(1)}% avgTurns=${(turns / N).toFixed(1)} avgHp=${(hpLeft / N).toFixed(1)}`);
  }

  await browser.close();
  log('probe done');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
