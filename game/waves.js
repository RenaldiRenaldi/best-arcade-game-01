// Ten formation recipes per loop. Clear all hostiles to earn a draft, not a timer.
import { ARENA, TAU, clamp } from './config.js';
import { spawnEnemy } from './enemies.js';
import { spawnTitan } from './bosses.js';
import { announce, clearCombatText } from './feel.js';
import { draftUpgrades } from './upgrades.js';
import { unlockWeapon } from './weapons.js';
import { applyShop } from './shop.js';
export const WAVE_NAMES = ['FIRST LIGHT', 'THREAD THE DARK', 'ORBITAL DECAY', 'THE SPIRAL TIGHTENS', 'A HOLLOW SUN', 'CHAIN REACTION', 'CROSS THE SILENCE', 'THE MIRROR SWARM', 'EDGE OF INFINITY', 'THE HUNGRY VOID'];
export function beginWave(world) {
  clearCombatText(world);
  world.waveTime = 0; world.waveClearTime = 0; world.spawnQueue = []; world.hostile = [];
  world.combo = 0; world.chainHits = 0; world.comboTime = 0;
  world.player.invulnerable = Math.max(world.player.invulnerable, 1.3);
  world.player.shield = Math.max(world.player.shield, world.mods.shield > 0 ? 1 : 0);
  applyShop(world);
  const recipe = (world.wave - 1) % 10, loop = Math.floor((world.wave - 1) / 10);
  const total = (world.wave === 1 ? 14 : 20 + recipe * 3) + loop * 4;
  const maxType = world.wave === 1 ? 0 : Math.min(7, world.wave === 2 ? 3 : world.wave === 3 ? 5 : world.wave === 4 ? 6 : 7);
  for (let i = 0; i < total; i++) {
    const group = Math.floor(i / 7), within = i % 7;
    let x, y;
    if (recipe % 4 === 0) {
      const a = i / total * TAU; x = 640 + Math.cos(a) * 565; y = 377 + Math.sin(a) * 220;
    } else if (recipe % 4 === 1) {
      const side = group % 4; x = side % 2 === 0 ? 80 + within * 65 : side === 1 ? 1200 : 80;
      y = side % 2 === 0 ? side === 0 ? 155 : 595 : 170 + within * 60;
    } else if (recipe % 4 === 2) {
      const a = i * 0.5; x = 640 + Math.cos(a) * (440 + within * 8); y = 377 + Math.sin(a) * 210;
    } else {
      x = i % 2 ? 90 : 1190; y = 155 + within * 64;
    }
    // A connected opening constellation teaches chaining with the first real kill.
    if (world.wave === 1 && i < 7) {
      const a = i / 7 * TAU; x = 850 + Math.cos(a) * 64; y = 350 + Math.sin(a) * 54;
    }
    let type = world.rng.int(0, maxType);
    if (world.wave === 2 && i % 3 === 0) type = 2;
    world.spawnQueue.push({ at: 0.7 + group * (world.wave === 1 ? 3.3 : 2.8), type, x: clamp(x, 75, 1205), y: clamp(y, 153, 600) });
  }
  if (world.wave % 5 === 0) { world.spawnQueue = world.spawnQueue.slice(0, 12); spawnTitan(world); }
  else announce(world, 'WAVE ' + String(world.wave).padStart(2, '0'), WAVE_NAMES[recipe], 2.5);
  world.audio.effect('wave');
}
export function updateWaves(world, dt) {
  world.waveTime += dt;
  while (world.spawnQueue.length && world.spawnQueue[0].at <= world.waveTime) {
    const entry = world.spawnQueue.shift(); spawnEnemy(world, entry.type, entry.x, entry.y);
  }
  if (world.spawnQueue.length === 0 && !world.enemies.some(e => !e.dead) && world.chainQueue.length === 0) {
    world.waveClearTime += dt;
    if (world.waveClearTime > 1.15) {
      world.stats.waves = world.wave; world.stats.waveTimes.push(world.waveTime);
      world.score += 1000 * world.wave; world.lastUnlock = unlockWeapon(world);
      world.coins += 10; world.stats.coinsEarned += 10;
      world.hostile = []; world.player.invulnerable = 2;
      if (world.wave === 10 && !world.loopWon) {
        clearCombatText(world); world.loopWon = true; world.mode = 'victory'; world.audio.effect('victory'); world.saveBest();
      } else draftUpgrades(world);
    }
  } else world.waveClearTime = 0;
}
