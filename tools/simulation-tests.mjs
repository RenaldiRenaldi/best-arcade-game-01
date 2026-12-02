// Behavioral checks for the risk/reward rules, swept hits and endless progression.
import assert from 'node:assert/strict';
import { createWorld, startRun, stepWorld, dash, nova, continueLoop } from '../game/world.js';
import { spawnEnemy } from '../game/enemies.js';
import { playerShot, enemyShot } from '../game/shots.js';
import { fireWeapon } from '../game/weapons.js';
import { UPGRADES, draftUpgrades, chooseUpgrade } from '../game/upgrades.js';
import { spawnTitan, updateTitan } from '../game/bosses.js';
import { randomStream } from '../game/random.js';
import { floatText, updateParticles } from '../game/particles.js';
const sound = { effect() {}, unlock() {} };
function arena(seed = 1729) {
  const w = createWorld(sound, seed); w.mode = 'playing'; w.player.invulnerable = 0;
  w.spawnQueue = [{ at: 100000, type: 0, x: 100, y: 100 }];
  return w;
}
function advance(w, frames, controls = {}) { for (let i = 0; i < frames; i++) stepWorld(w, 1 / 60, controls); }
const checks = [];
function check(name, fn) { fn(); checks.push(name); }
check('Seeded simulation repeats independently of visual randomness', () => {
  function run() {
    const w = createWorld(sound, 9191); startRun(w);
    for (let i = 0; i < 720; i++) { stepWorld(w, 1 / 60, { x: Math.sin(i * 0.03), y: Math.cos(i * 0.02), fire: true, aim: { x: 250, y: 280 }, dash: i === 100 }); }
    return JSON.stringify({ score: w.score, kills: w.stats.kills, lives: w.player.lives, enemies: w.enemies.map(e => [e.id, e.type, e.x, e.y, e.hp]), rng: w.rng.state });
  }
  assert.equal(run(), run());
  const a = randomStream(42), b = randomStream(42); for (let i = 0; i < 100; i++) assert.equal(a.next(), b.next());
});
check('One detonation propagates to thirteen clustered enemies', () => {
  const w = arena(); w.player.x = 70; w.player.y = 600;
  const first = spawnEnemy(w, 0, 270, 300, { instant: true, speed: 0 });
  for (let i = 1; i < 13; i++) spawnEnemy(w, 0, 270 + i * 53, 300, { instant: true, speed: 0 });
  w.damageEnemy(first, 1, 'shot'); advance(w, 180);
  assert.equal(w.stats.maxHits, 13); assert.equal(w.chainHits, 13); assert.equal(w.stats.kills, 13); assert.equal(w.stats.maxChain, 13); assert.ok(w.stats.scoreFromChains > 7000);
  for (let i = 0; i < 8; i++) {
    const e = spawnEnemy(w, 0, 1100, 180, { instant: true, speed: 0 }); w.damageEnemy(e, 1);
  }
  assert.equal(w.chainHits, 21); assert.equal(w.combo, 16); assert.equal(w.stats.maxHits, 21);
  advance(w, 181); assert.equal(w.chainHits, 0); assert.equal(w.combo, 0);
});
check('Dash detonates a crossed shard and prevents contact damage', () => {
  const w = arena(); spawnEnemy(w, 0, 705, 475, { instant: true, speed: 0 });
  dash(w, { x: 1, y: 0 }); advance(w, 6, { x: 1 });
  assert.equal(w.stats.dashKills, 1); assert.equal(w.player.lives, 3); assert.equal(w.player.dashes, 0);
});
check('A grazed bullet pays once; four distinct grazes raise risk', () => {
  const w = arena();
  for (let i = 0; i < 4; i++) {
    enemyShot(w, { x: w.player.x + 34, y: w.player.y }, 0, 0, 5);
    advance(w, 1); advance(w, 2); w.hostile = [];
  }
  assert.equal(w.stats.grazes, 4); assert.equal(w.multiplier, 2); assert.equal(w.player.lives, 3);
  for (let i = 0; i < 40; i++) { w.hostile = []; enemyShot(w, { x: w.player.x + 34, y: w.player.y }, 0, 0, 5); advance(w, 1); }
  assert.equal(w.multiplier, 8);
});
check('A hit resets risk and grants a real cooldown; fatal hit names its cause', () => {
  const w = arena(); w.multiplier = 6;
  w.hit('SNIPER BOLT', { x: 300, y: 200 }); w.hit('SECOND BOLT', {});
  assert.equal(w.player.lives, 2); assert.equal(w.multiplier, 1);
  w.player.invulnerable = 0; w.hit('ORBITER ORB', {});
  w.labels.push({ text: 'old award' }); w.feel.chainTime = 1; w.feel.chainDepth = 16;
  w.player.invulnerable = 0; w.hit('HOLLOW STAR BURST', {});
  assert.equal(w.labels.length, 0); assert.equal(w.feel.chainTime, 0); assert.equal(w.feel.chainDepth, 0);
  assert.equal(w.mode, 'over'); assert.equal(w.player.lives, 0); assert.equal(w.cause, 'HOLLOW STAR BURST'); assert.equal(w.chainHits, 0);
});
check('NOVA pays half score, removes bullets and damages a Titan', () => {
  const w = arena(); spawnEnemy(w, 0, 200, 250, { instant: true, speed: 0 });
  w.nova = 100; enemyShot(w, { x: 100, y: 100 }, 0, 100);
  assert.equal(nova(w), true); assert.equal(w.score, 50); assert.equal(w.hostile.length, 0); assert.equal(w.stats.novaKills, 1);
  w.wave = 5; spawnTitan(w); w.boss.warning = 0; const hp = w.boss.hp; w.nova = 100; nova(w);
  assert.equal(w.boss.hp, hp - 30); assert.ok(w.player.invulnerable >= 1);
});
check('Swept projectile collision catches a shard crossed in one step', () => {
  const w = arena(); w.player.x = 100; w.player.y = 300;
  spawnEnemy(w, 0, 210, 300, { instant: true, speed: 0 });
  playerShot(w, 0, { speed: 18000 }); advance(w, 1);
  assert.equal(w.stats.kills, 1);
});
check('All five weapons produce their distinct attacks', () => {
  for (let weapon = 0; weapon < 5; weapon++) {
    const w = arena(); w.player.weapon = weapon; w.aim = { x: 1000, y: 475 };
    fireWeapon(w, 1 / 60, true);
    assert.equal(w.shots.length, weapon === 1 ? 3 : 1);
    if (weapon === 2 || weapon === 4) assert.equal(w.shots[0].pierce, weapon === 2 ? 12 : 8);
    if (weapon === 3) assert.ok(w.particles.some(p => p.color === '#88ffbc'));
  }
});
check('Drafts offer three unique upgrades, respect max ranks and continue', () => {
  const w = arena();
  for (let i = 0; i < 30; i++) floatText(w, 640, 300, '+1,000', '#fff', 24);
  assert.ok(w.labels.length > 0 && w.labels.length < 30);
  for (let frame = 0; frame < 55; frame++) {
    for (const a of w.labels) for (const b of w.labels) if (a !== b) assert.ok(Math.abs(a.x-b.x) >= (a.width+b.width)/2 || Math.abs(a.y-b.y) >= (a.size+b.size)/2+12);
    updateParticles(w, 1/60);
  }
  w.feel.chainTime = 1; w.feel.chainDepth = 16;
  draftUpgrades(w);
  assert.equal(w.labels.length, 0); assert.equal(w.feel.chainTime, 0); assert.equal(w.feel.chainDepth, 0);
  assert.equal(new Set(w.draft.map(c => c.id)).size, 3);
  assert.equal(chooseUpgrade(w, 0), false);
  w.draftAge = 1; const id = w.draft[0].id; assert.equal(chooseUpgrade(w, 0), true);
  assert.equal(w.wave, 2); assert.equal(w.mods[id], 1);
  for (const u of UPGRADES) w.mods[u.id] = u.max;
  draftUpgrades(w); w.draftAge = 1; w.nova = 0; const capped = { ...w.mods };
  assert.ok(w.draft.every(c => c.recycled)); chooseUpgrade(w, 0);
  assert.deepEqual(w.mods, capped); assert.equal(w.nova, 20);
});
check('Titans rotate through wave 5, 10, 15 and 20 with live patterns', () => {
  for (const [wave, name] of [[5, 'HOLLOW STAR'], [10, 'THE MAW'], [15, 'VOID KING'], [20, 'HOLLOW STAR']]) {
    const w = arena(); w.wave = wave; spawnTitan(w); w.boss.warning = 0;
    assert.equal(w.boss.name, name); const hp = w.boss.hp;
    for (let i = 0; i < 180; i++) { w.time += 1 / 60; updateTitan(w, 1 / 60); }
    assert.ok(w.hostile.length > 0); w.damageEnemy(w.boss, hp + 1, 'shot'); assert.equal(w.stats.titans, 1);
  }
});
check('A loop victory continues through the ordinary upgrade draft', () => {
  const w = arena(); w.wave = 10; w.mode = 'victory'; continueLoop(w);
  assert.equal(w.mode, 'draft'); w.draftAge = 1; chooseUpgrade(w, 0);
  assert.equal(w.wave, 11); assert.equal(w.mode, 'playing'); assert.equal(w.combo, 0);
  assert.equal(w.comboTime, 0); assert.ok(w.spawnQueue.length > 0);
});
console.log(JSON.stringify({ ok: true, checks: checks.length, passed: checks }, null, 2));
