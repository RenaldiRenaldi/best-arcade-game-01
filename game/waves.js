// Ten formation recipes per loop. Clear all hostiles to earn a draft, not a timer.
import { TAU, clamp } from './config.js';
import { spawnEnemy } from './enemies.js';
import { spawnTitan } from './bosses.js';
import { announce, clearCombatText, notice } from './feel.js';
import { draftUpgrades } from './upgrades.js';
import { unlockWeapon } from './weapons.js';
import { applyShop } from './shop.js';
import { stageFor, stageType } from './stages.js';
const BOUNTIES=['ASH CROWN','DUSK RELIC','CINDER WRAITH','GILT SENTINEL','NIGHT HERALD'];
export const WAVE_NAMES = ['FIRST LIGHT', 'THREAD THE DARK', 'ORBITAL DECAY', 'THE SPIRAL TIGHTENS', 'A HOLLOW SUN', 'CHAIN REACTION', 'CROSS THE SILENCE', 'THE MIRROR SWARM', 'EDGE OF INFINITY', 'THE HUNGRY VOID'];
export function beginWave(world) {
  clearCombatText(world);
  world.stageClear = null;world.bounty=null;
  world.waveTime = 0; world.waveClearTime = 0; world.spawnQueue = []; world.hostile = [];
  world.combo = 0; world.chainHits = 0; world.comboTime = 0;
  world.player.invulnerable = Math.max(world.player.invulnerable, 1.3);
  world.player.shield = Math.max(world.player.shield, world.mods.shield > 0 ? 1 : 0);
  applyShop(world);
  const recipe = (world.wave - 1) % 10, loop = Math.floor((world.wave - 1) / 10);
  const stage = stageFor(world.wave);
  const total = Math.ceil(((world.wave === 1 ? 14 : 20 + recipe * 3) + loop * 4) * stage.count);
  const maxType = world.wave === 1 ? 0 : Math.min(11, world.wave === 2 ? 3 : world.wave === 3 ? 5 : world.wave === 4 ? 6 : world.wave===5?7:world.wave+2);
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
    if (stage.number > 1) {
      const anchor = group * 1.7;
      const cx = 640 + Math.cos(anchor) * 490, cy = 377 + Math.sin(anchor) * 190;
      const angle = within / 7 * TAU;
      x = cx + Math.cos(angle) * 100 * stage.tightness;
      y = cy + Math.sin(angle) * 80 * stage.tightness;
    }
    let type = world.wave === 1 ? world.rng.int(0, maxType) : stageType(world.rng, stage, maxType);
    if (world.wave === 2 && i % 3 === 0) type = 2;
    world.spawnQueue.push({ at: 0.7 + group * (world.wave === 1 ? 3.3 : 2.8), type, x: clamp(x, 75, 1205), y: clamp(y, 153, 600), ...(i===7?{bounty:{name:BOUNTIES[(world.wave-1)%5],complete:false}}:{}) });
  }
  if (world.wave % 5 === 0) { world.spawnQueue = world.spawnQueue.slice(0, Math.ceil(12 * stage.count)); spawnTitan(world); }
  else if ((world.wave-1)%5 === 0) announce(world, 'STAGE '+stage.number+' — '+stage.name, stage.flavor, 2.5);
  else announce(world, 'WAVE ' + String(world.wave).padStart(2, '0'), WAVE_NAMES[recipe], 2.5);
  world.audio.effect('wave');
}
export function updateWaves(world, dt) {
  world.waveTime += dt;
  while (world.spawnQueue.length && world.spawnQueue[0].at <= world.waveTime) {
    const entry = world.spawnQueue.shift(); spawnEnemy(world, entry.type, entry.x, entry.y,entry.bounty?{bounty:entry.bounty}:{});
    if(entry.bounty) {world.bounty=entry.bounty;notice(world,'HUNT / '+entry.bounty.name,'#ffd88a');}
  }
  if (world.spawnQueue.length === 0 && !world.enemies.some(e => !e.dead) && world.chainQueue.length === 0) {
    world.waveClearTime += dt;
    if (world.waveClearTime > 1.15) {
      world.stats.waves = world.wave; world.stats.waveTimes.push(world.waveTime);
      world.score += 1000 * world.wave; world.lastUnlock = unlockWeapon(world);
      const stage = stageFor(world.wave), stageEnd = world.wave % 5 === 0;
      const coins = 5 + (stageEnd ? 20 : 0);
      world.coins += coins; world.stats.coinsEarned += coins;
      world.stageClear = stageEnd ? { number:stage.number, name:stage.name, score:5000*stage.number, coins:20 } : null;
      if (world.stageClear) world.score += world.stageClear.score;
      world.hostile = []; world.player.invulnerable = 2;
      if (world.wave === 10 && !world.loopWon) {
        clearCombatText(world); world.loopWon = true; world.mode = 'victory'; world.audio.effect('victory'); world.saveBest();
      } else draftUpgrades(world);
    }
  } else world.waveClearTime = 0;
}
