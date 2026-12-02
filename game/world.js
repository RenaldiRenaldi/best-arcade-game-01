// Authoritative fixed-step simulation: life, scoring, chains, pickups and run state.
// 12 enemy types · 7 weapons · 16 upgrades · 5 bosses · 10 waves/loop · chain x16 · 3 lives.
import { ARENA, clamp, distance, segmentDistance, angleTo } from './config.js';
import { randomStream } from './random.js';
import { createFeel, updateFeel, impact, announce, notice, clearCombatText } from './feel.js';
import { burst, chainBurst, floatText, chainLink, trail, updateParticles } from './particles.js';
import { updateEnemies, splitEnemy, ENEMY_TYPES } from './enemies.js';
import { updateTitan } from './bosses.js';
import { updateShots } from './shots.js';
import { fireWeapon, WEAPONS } from './weapons.js';
import { beginWave, updateWaves } from './waves.js';
import { UPGRADES, chooseUpgrade, draftUpgrades } from './upgrades.js';
import { createShop, buyItem, updateShop } from './shop.js';

export function createWorld(audio, seed = 0x1a6e2026) {
  const world = {
    seed, audio, coinFraction:0, windUsed:false, bounty:null, rng: randomStream(seed), fx: randomStream(seed ^ 0x92fc), draftRng: randomStream(seed ^ 0x1f45),
    mode: 'title', time: 0, tick: 0, wave: 1, score: 0, coins: 0, shop: createShop(), best: 0, waveTime: 0, nextId: 1,
    player: { x: 640, y: 475, px: 640, py: 475, vx: 0, vy: 0, r: 11, aim: -Math.PI / 2,
      lives: 3, maxLives: 3, invulnerable: 0, dashes: 1, dashRecharge: 0, dashTime: 0, dashX: 0, dashY: -1,
      fireCooldown: 0, weapon: 0, shield: 0 },
    aim: { x: 900, y: 360 }, enemies: [], shots: [], hostile: [], particles: [], rings: [], labels: [], links: [],
    pickups: [], chainQueue: [], spawnQueue: [], mods: Object.fromEntries(UPGRADES.map(u => [u.id, 0])),
    unlocked: [true, false, false, false, false, false, false], history: [], draft: [], draftAge: 0,
    combo: 0, chainHits: 0, comboTime: 0, multiplier: 1, grazeCharge: 0, grazeDecay: 0, nova: 0,
    feel: createFeel(), boss: null, cause: '', deathWave: 0, deathMarker: null,
    lastUnlock: '', loopWon: false, goalClaimed: false,
    stats: { kills: 0, maxChain: 0, maxHits: 0, bestMultiplier: 1, grazes: 0, dashKills: 0, novaKills: 0,
      titans: 0, bounties:0, waves: 0, shots: 0, scoreFromChains: 0, coinsEarned: 0, coinsSpent: 0, waveTimes: [], elapsed: 0 },
  };
  try { world.best = Number(localStorage.getItem('lumen.chain.best.v1')) || 0; } catch {}
  world.saveBest = () => {
    world.best = Math.max(world.best, world.score);
    try { localStorage.setItem('lumen.chain.best.v1', String(Math.floor(world.best))); } catch {}
  };
  world.beginWave = () => beginWave(world);
  world.damageEnemy = (enemy, amount, source = 'shot', half = false) => damageEnemy(world, enemy, amount, source, half);
  world.hit = (cause, source) => hitPlayer(world, cause, source);
  world.graze = source => graze(world, source);
  return world;
}
export function startRun(world) { world.mode = 'playing'; world.audio.unlock(); world.beginWave(); }

export function damageEnemy(world, enemy, amount, source = 'shot', half = false) {
  if (enemy.dead || enemy.warning > 0) return;
  if(enemy.type===9 && !enemy.boss && ['shot','frost','vortex','orbit'].includes(source)) {
    const from=angleTo(enemy,world.player);
    if(Math.cos(from-enemy.facing)>.15) {amount*=.2;enemy.armorFlash=.15;}
  }
  enemy.hp -= amount; enemy.flash = 0.12;
  if (enemy.hp <= 0) detonate(world, enemy, source, half);
}
export function detonate(world, enemy, source = 'shot', half = false) {
  if (enemy.dead) return;
  enemy.dead = true;
  world.chainHits = world.comboTime > 0 ? world.chainHits + 1 : 1;
  world.stats.maxHits = Math.max(world.stats.maxHits, world.chainHits);
  world.combo = world.comboTime > 0 ? Math.min(16, world.combo + 1) : 1;
  world.comboTime = 3;
  const depth = world.combo;
  const baseCoins=1+Math.floor(depth/4);
  world.coinFraction+=baseCoins*(world.mods.greed?1.5:1);
  const coins=Math.floor(world.coinFraction);world.coinFraction-=coins;
  world.coins += coins; world.stats.coinsEarned += coins;
  const base = enemy.boss ? 5000 : ENEMY_TYPES[enemy.type].score;
  const points = Math.round(base * depth * world.multiplier * (half ? 0.5 : 1));
  world.score += points;
  if(enemy.bounty) { const reward=2000*Math.ceil(world.wave/5);world.score+=reward;world.coins+=10;world.stats.coinsEarned+=10;world.stats.bounties++;
    world.feel.notices=world.feel.notices.filter(n=>!n.text.startsWith('HUNT /'));world.bounty={...enemy.bounty,complete:true};notice(world,'BOUNTY CLAIMED / +'+reward.toLocaleString('en-US')); }
  world.stats.kills++; world.stats.maxChain = Math.max(world.stats.maxChain, depth);
  if (depth > 1) world.stats.scoreFromChains += points;
  if (source === 'dash') world.stats.dashKills++;
  if (half) world.stats.novaKills++;
  world.nova = clamp(world.nova + (1.4 + depth * 0.16) * (1 + world.mods.nova * 0.35) * (world.mods.overdrive && world.player.lives===1?2:1), 0, 100);
  if (world.nova >= 100 && !world.novaAnnounced) { notice(world, 'NOVA READY — Q', '#b58aff'); world.novaAnnounced = true; }
  burst(world, enemy.x, enemy.y, enemy.color, enemy.boss ? 100 : 19 + Math.min(15, depth), enemy.boss ? 3 : 1 + depth * 0.035);
  chainBurst(world, enemy.x, enemy.y, depth);
  floatText(world, enemy.x, enemy.y - 25, '+' + points.toLocaleString('en-US'), depth >= 8 ? '#ffd88a' : enemy.color, depth >= 8 ? 24 : 17);
  impact(world, enemy.boss ? 14 : depth >= 10 ? 7 : Math.min(6, 1.5 + depth * 0.2));
  world.audio.effect('kill', depth);
  world.feel.chainDepth = depth; world.feel.chainTime = 0.95; world.feel.lastChainX = enemy.x; world.feel.lastChainY = enemy.y;
  const radius = 105 * (1 + world.mods.radius * 0.4);
  world.rings.push({ x: enemy.x, y: enemy.y, radius: 10, max: radius, life: 0.55, duration: 0.55, color: enemy.color, blast: true });
  queueBlast(world, enemy, radius, half, false);
  if (world.mods.echo) world.chainQueue.push({ at: world.time + 0.4, echo: true, x: enemy.x, y: enemy.y, radius, half });
  if (!enemy.boss) {
    splitEnemy(world, enemy, source);
    world.pickups.push({ x: enemy.x, y: enemy.y, vx: world.rng.range(-45, 45), vy: world.rng.range(-45, 45), life: 14 });
  } else {
    world.stats.titans++; world.player.lives = Math.min(world.player.maxLives, world.player.lives + 1);
    world.hostile = []; world.feel.slow = 0.3;
    announce(world, 'TITAN DOWN', enemy.name + ' / +1 LIFE', 3.2); world.audio.effect('victory');
    for (const e of world.enemies) if (!e.dead && !e.boss) world.damageEnemy(e, 100, 'titan');
    world.boss = null;
  }
  if (depth >= 10 && !world.goalClaimed) {
    world.goalClaimed = true; world.score += 5000; notice(world, 'CHAIN 10 / CONTRACT +5,000');
  }
}
function queueBlast(world, origin, radius, half, echo) {
  const targets=world.enemies.filter(e=>!e.dead && e.warning<=0 && !e.pending);
  const far=world.mods.lightning?targets.filter(e=>distance(origin,e)>radius+e.r).sort((a,b)=>distance(origin,a)-distance(origin,b))[0]:null;
  for (const target of world.enemies) {
    if (target.dead || target.warning > 0 || target.pending || (distance(origin, target) > radius + target.r && (target!==far || distance(origin,target)>radius+130))) continue;
    target.pending = true;
    world.chainQueue.push({ at: world.time + 0.065 + distance(origin, target) * 0.00045,
      target: target.id, origin: { x: origin.x, y: origin.y }, half, echo });
  }
}
function updateChains(world) {
  const ready = world.chainQueue.filter(event => event.at <= world.time);
  world.chainQueue = world.chainQueue.filter(event => event.at > world.time);
  for (const event of ready) {
    if (event.echo && !event.target) { queueBlast(world, event, event.radius, event.half, true); continue; }
    const target = world.enemies.find(e => e.id === event.target);
    if (!target || target.dead) continue;
    target.pending = false; chainLink(world, event.origin, target, world.combo + 1);
    world.damageEnemy(target, target.boss ? 3 : 3.5, event.echo ? 'echo' : 'chain', event.half);
  }
}
export function graze(world, source) {
  if (world.player.invulnerable > 0 || world.player.dashTime > 0) return;
  world.stats.grazes++; world.grazeCharge += 0.25 * (1 + world.mods.graze * 0.5); world.grazeDecay = 7;
  if (world.grazeCharge >= 1 && world.multiplier < 8) {
    world.grazeCharge -= 1; world.multiplier++; notice(world, 'RISK MULTIPLIER ×' + world.multiplier, '#ffd88a');
  }
  world.stats.bestMultiplier = Math.max(world.stats.bestMultiplier, world.multiplier);
  world.feel.notices=world.feel.notices.filter(n=>!n.text.startsWith('RISK MULTIPLIER') || n.text.endsWith('×'+world.multiplier));
  floatText(world, source.x, source.y - 15, 'GRAZE', '#ffd88a', 13); world.audio.effect('graze');
}
export function hitPlayer(world, cause, source) {
  const p = world.player;
  if (world.mode !== 'playing' || p.invulnerable > 0 || p.dashTime > 0) return false;
  if (p.shield > 0) {
    p.shield--; p.invulnerable = 1; burst(world, p.x, p.y, '#88ffbc', 32, 1.5);
    notice(world, 'SHIELD BROKEN', '#88ffbc'); world.audio.effect('hit'); return true;
  }
  world.feel.notices=world.feel.notices.filter(n=>!n.text.startsWith('RISK MULTIPLIER'));
  p.lives--; p.invulnerable = 2.3; world.multiplier = 1; world.grazeCharge = 0;
  world.combo = 0; world.chainHits = 0; world.comboTime = 0;
  world.cause = cause; world.deathWave = world.wave;
  world.deathMarker = { x: p.x, y: p.y, sx: source?.x ?? p.x, sy: source?.y ?? p.y, life: 2.3 };
  burst(world, p.x, p.y, '#fff0ca', 52, 1.7); impact(world, 11, true); world.audio.effect('hit');
  notice(world, 'HIT BY ' + cause + ' / ×1', '#ff6a7d');
  if (source && !source.boss && source.type !== undefined && !source.dead) world.damageEnemy(source, 100, 'revenge');
  if(p.lives<=0 && world.mods.wind && !world.windUsed) {
    world.windUsed=true;p.lives=1;p.invulnerable=3;world.cause='';notice(world,'SECOND WIND / 1 HEART','#88ffbc');return true;
  }
  if (p.lives <= 0) {
    world.mode = 'over'; world.audio.effect('over'); world.saveBest();
    clearCombatText(world);
  }
  return true;
}
export function dash(world, direction) {
  const p = world.player;
  if (p.dashes < 1 || p.dashTime > 0 || world.mode !== 'playing') return false;
  const a = Math.hypot(direction.x, direction.y) > 0 ? Math.atan2(direction.y, direction.x) : angleTo(p, world.aim);
  p.dashX = Math.cos(a); p.dashY = Math.sin(a); p.dashTime = 0.2; p.dashes--;
  p.invulnerable = Math.max(p.invulnerable, 0.27); world.audio.effect('dash');
  burst(world, p.x, p.y, '#65edff', 15, 0.8); return true;
}
export function nova(world) {
  if (world.nova < 100 || world.mode !== 'playing') return false;
  world.nova = 0; world.novaAnnounced = false;
  world.audio.effect('nova'); impact(world, 17); world.player.invulnerable = Math.max(1, world.player.invulnerable);
  world.rings.push({ x: world.player.x, y: world.player.y, radius: 10, max: 1500, life: 1, duration: 1, color: '#c09aff' });
  announce(world, 'NOVA', 'A CLEAR SKY. HALF THE SCORE.', 1.4);
  for (const enemy of world.enemies) if (!enemy.dead && enemy.warning <= 0) world.damageEnemy(enemy, enemy.boss ? 30 : 100, 'nova', true);
  world.hostile = []; return true;
}
function updatePlayer(world, dt, controls) {
  const p = world.player;
  p.invulnerable = Math.max(0, p.invulnerable - dt);
  p.muzzleFlash = Math.max(0, (p.muzzleFlash || 0) - dt);
  if (controls.aim) { world.aim.x = controls.aim.x; world.aim.y = controls.aim.y; }
  let dx = controls.x || 0, dy = controls.y || 0;
  const length = Math.hypot(dx, dy); if (length > 1) { dx /= length; dy /= length; }
  if (controls.dash) dash(world, { x: dx, y: dy });
  if (controls.nova) nova(world);
  if (controls.weapon !== undefined && world.unlocked[controls.weapon]) p.weapon = controls.weapon;
  p.px = p.x; p.py = p.y;
  const speed = 260 * (1 + world.mods.swift * 0.15);
  p.vx = dx * speed; p.vy = dy * speed;
  if (p.dashTime > 0) {
    p.dashTime -= dt; p.vx = p.dashX * 1080; p.vy = p.dashY * 1080;
    trail(world, p.x, p.y, '#65edff', 16);
  }
  p.x = clamp(p.x + p.vx * dt, ARENA.left + 14, ARENA.right - 14);
  p.y = clamp(p.y + p.vy * dt, ARENA.top + 14, ARENA.bottom - 14);
  if (p.dashTime > 0) {
    for (const e of world.enemies) if (!e.dead && e.warning <= 0 && segmentDistance(e, { x: p.px, y: p.py }, p) < e.r + 24 && (e.dashHitAt || 0) <= world.time) {
      e.dashHitAt = world.time + 0.4; world.damageEnemy(e, e.boss ? 10 : 10, 'dash');
    }
  }
  const maxDashes = 1 + world.mods.dash;
  if (p.dashes < maxDashes) {
    p.dashRecharge += dt;
    if (p.dashRecharge >= 1.8 / (1 + world.mods.dash * 0.15)) { p.dashes++; p.dashRecharge = 0; }
  } else p.dashRecharge = 0;
  if (world.tick % 3 === 0 && length > 0) trail(world, p.x - Math.cos(p.aim) * 11, p.y - Math.sin(p.aim) * 11, '#ffd88a', 4);
  fireWeapon(world, dt, controls.fire);
}
function updatePickups(world, dt) {
  for (const drop of world.pickups) {
    const d = distance(drop, world.player); drop.life -= dt;
    if (world.shop.magnetWave === world.wave || d < 72 + world.mods.magnet * 220) { const a = angleTo(drop, world.player); drop.vx += Math.cos(a) * dt * 1400; drop.vy += Math.sin(a) * dt * 1400; }
    drop.x += drop.vx * dt; drop.y += drop.vy * dt; drop.vx *= Math.exp(-dt * 2); drop.vy *= Math.exp(-dt * 2);
    if (d < 20) { drop.life = 0; world.coins += 2; world.stats.coinsEarned += 2; world.score += 25 * world.multiplier; world.nova = Math.min(100, world.nova + 0.8); }
  }
  world.pickups = world.pickups.filter(p => p.life > 0);
}
export function stepWorld(world, dt, controls = {}) {
  world.tick++; world.time += dt;
  updateFeel(world, dt); updateParticles(world, dt);
  if (world.mode === 'draft') {
    world.draftAge += dt;
    if (controls.buy !== undefined) buyItem(world, controls.buy);
    if (controls.choice !== undefined) chooseUpgrade(world, controls.choice);
    return;
  }
  if (world.mode !== 'playing') return;
  world.stats.elapsed += dt;
  updatePlayer(world, dt, controls); updateChains(world);
  const enemyDt = dt * (world.shop.slowTime > 0 ? 0.5 : 1);
  updateEnemies(world, enemyDt);
  if (world.mode !== 'playing') return;
  updateTitan(world, enemyDt);
  if (world.mode !== 'playing') return;
  updateShots(world, dt, world.shop.slowTime > 0 ? 0.5 : 1);
  if (world.mode !== 'playing') return;
  updateShop(world, dt);
  updatePickups(world, dt);
  world.enemies = world.enemies.filter(e => !e.dead);
  if (world.comboTime > 0) world.comboTime = Math.max(0, world.comboTime - dt);
  if (world.comboTime === 0) { world.combo = 0; world.chainHits = 0; }
  world.grazeDecay -= dt;
  if (world.grazeDecay <= 0 && world.multiplier > 1) { world.multiplier--; world.grazeDecay = 7; world.feel.notices=world.feel.notices.filter(n=>!n.text.startsWith('RISK MULTIPLIER')); }
  if (world.deathMarker) world.deathMarker.life -= dt;
  if (world.mode === 'playing') updateWaves(world, dt);
}
export function continueLoop(world) {
  if (world.mode !== 'victory') return;
  draftUpgrades(world);
}
