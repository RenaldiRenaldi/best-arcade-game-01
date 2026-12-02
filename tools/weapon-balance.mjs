// Matched late-wave replay benchmark. These fixtures never create screenshots.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createWorld, startRun, stepWorld } from '../game/world.js';
import { WEAPONS } from '../game/weapons.js';
const source = readFileSync(new URL('./playtest.mjs', import.meta.url), 'utf8');
const window = {};
new Function('window', source.slice(source.indexOf('window.bot = function'), source.indexOf('  window.advanceBot')))(window);
const rows = [];
for (let weapon = 0; weapon < WEAPONS.length; weapon++) {
  let clears = 0, kills = 0, livesLost = 0, seconds = 0;
  for (const wave of [9, 10, 11, 12]) for (const seed of [1729, 4421, 8821]) {
    const w = createWorld({ effect() {}, unlock() {} }, seed);
    w.wave = wave; w.unlocked.fill(true);
    Object.assign(w.mods, { twin: 3, rapid: 2, radius: 1, shield: 1 });
    startRun(w);
    for (let frame = 0; frame < 3600 && w.mode === 'playing'; frame++) {
      const input = window.bot(w); input.weapon = weapon; input.nova = false;
      stepWorld(w, 1 / 60, input);
    }
    clears += Number(w.mode === 'draft' || w.mode === 'victory');
    kills += w.stats.kills; livesLost += 3 - w.player.lives; seconds += w.stats.elapsed;
  }
  rows.push({ weapon: WEAPONS[weapon].name, trials: 12, clears, kills, livesLost,
    meanSeconds: Math.round(seconds / 12 * 100) / 100 });
}
const times = rows.map(row => row.meanSeconds);
assert.ok(rows.every(row => row.clears === row.trials));
assert.ok(Math.max(...times) / Math.min(...times) < 1.35, 'Matched clear times diverge by more than 35%');
const report = { ok: true, scope: 'Matched waves 9–12, three seeds, Twin Shot rank 3, Rapid rank 2, Radius rank 1, Shield rank 1; same movement/aim, no NOVA, weapon locked per trial.', rows };
writeFileSync('weapon-balance.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
