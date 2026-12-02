// Twelve silhouettes, twelve movement rules. Spawn warnings give every arrival a tell.
import { ARENA, CORE, COLORS, TAU, clamp, angleTo, distance } from './config.js';
import { trail } from './particles.js';
import { enemyShot } from './shots.js';
import { stageFor } from './stages.js';
export const ENEMY_TYPES = [
  { name: 'DRIFTER', color: '#ed7960', sides: 4, radius: 18, hp: 1, speed: 46, score: 100, intro: 1, hint: 'Slow pursuit. Shoot the cluster.' },
  { name: 'DARTER', color: '#fff1ce', sides: 3, radius: 16, hp: 1, speed: 72, score: 150, intro: 2, hint: 'White flash, then a fast lunge.' },
  { name: 'SPINNER', color: '#ffad4d', sides: 8, radius: 18, hp: 2, speed: 44, score: 200, intro: 2, hint: 'Curves. Splits into two Drifters.' },
  { name: 'WEAVER', color: '#b8db87', sides: 5, radius: 15, hp: 1, speed: 61, score: 180, intro: 2, hint: 'Sways sideways. Lead your aim.' },
  { name: 'ORBITER', color: '#b9a7dc', sides: 16, radius: 19, hp: 3, speed: 38, score: 250, intro: 3, hint: 'Orbits. Fires slow orbs.' },
  { name: 'SPLITTER', color: COLORS.gold, sides: 6, radius: 21, hp: 3, speed: 39, score: 300, intro: 3, hint: 'Splits into three Darters.' },
  { name: 'SNIPER', color: COLORS.red, sides: 4, radius: 17, hp: 2, speed: 42, score: 300, intro: 4, hint: 'Red sightline. Dodge sideways.' },
  { name: 'MIMIC', color: '#cbd6e1', sides: 7, radius: 18, hp: 2, speed: 57, score: 350, intro: 5, hint: 'Mirrors your moves in reverse.' },
  { name:'STALKER', color:'#e995bd', sides:5, radius:18, hp:2, speed:64, score:380, intro:6, hint:'Crescent fades. Close range reveals it.' },
  { name:'BULWARK', color:'#c6a36b', sides:4, radius:24, hp:3, speed:33, score:450, intro:7, hint:'Front armor. Chain or flank it.' },
  { name:'SWARMER', color:'#d7ef70', sides:3, radius:10, hp:1, speed:82, score:90, intro:8, hint:'Six small wings. One big chain.' },
  { name:'MIRROR', color:'#929dff', sides:6, radius:20, hp:2, speed:48, score:420, intro:9, hint:'Direct kills split. Chains prevent it.' },
];
export function spawnEnemy(world, type, x, y, options = {}) {
  if (world.enemies.length > 180) return null;
  const def = ENEMY_TYPES[type], stageSpeed = stageFor(world.wave).speed;
  const enemy = { id: world.nextId++, type, x, y, px: x, py: y, r: def.radius,
    hp: def.hp, maxHp: def.hp, speed: def.speed, stageSpeed,
    color: def.color, age: 0, phase: world.rng.range(0, TAU), cooldown: world.rng.range(1.5, 3.5),
    warning: options.instant ? 0 : 0.85, flash: 0, grazed: false, dead: false, pending: false,
    ...options };
  enemy.facing = angleTo(enemy,world.player);
  if(options.bounty) { enemy.bounty=options.bounty; enemy.hp*=2; enemy.maxHp=enemy.hp; }
  world.enemies.push(enemy);
  if(type===10 && !options.pack) for(let i=1;i<6;i++) {
    const a=i/6*TAU; spawnEnemy(world,10,clamp(x+Math.cos(a)*24,60,1220),clamp(y+Math.sin(a)*24,140,614),{pack:true});
  }
  return enemy;
}
export function splitEnemy(world, enemy, source = 'shot') {
  if (world.enemies.length > 130 || enemy.child) return;
  const mirror=enemy.type===11 && !['chain','echo','lightning'].includes(source);
  const count = mirror ? 2 : enemy.type === 2 ? 2 : enemy.type === 5 ? 3 : 0;
  for (let i = 0; i < count; i++) {
    const a = enemy.phase + i / count * TAU;
    spawnEnemy(world, mirror ? 11 : enemy.type === 2 ? 0 : 1,
      clamp(enemy.x + Math.cos(a) * 26, ARENA.left + 20, ARENA.right - 20),
      clamp(enemy.y + Math.sin(a) * 26, ARENA.top + 20, ARENA.bottom - 20),
      { child: true, warning: 0.38, speed: 64, ...(mirror?{hp:1,maxHp:1,r:13}:{}) });
  }
}
export function updateEnemies(world, dt) {
  const player = world.player;
  for (const e of world.enemies) {
    if (e.dead || e.boss) continue;
    e.age += dt; e.flash = Math.max(0, e.flash - dt); e.px = e.x; e.py = e.y;
    if (e.warning > 0) { e.warning -= dt; continue; }
    const a = angleTo(e, player), d = distance(e, player);
    let vx = Math.cos(a) * e.speed, vy = Math.sin(a) * e.speed;
    if (e.type === 1) {
      const cycle = (e.age + e.phase) % 2.8;
      if (cycle < 0.6) { e.chargeAngle = a; vx *= 0.1; vy *= 0.1; }
      else if (cycle < 1.15) { vx = Math.cos(e.chargeAngle ?? a) * e.speed * 3.8; vy = Math.sin(e.chargeAngle ?? a) * e.speed * 3.8; }
      else { vx *= 0.5; vy *= 0.5; }
      e.charging = cycle < 0.6;
    }
    if (e.type === 2) { vx += Math.cos(a + Math.PI / 2) * 45; vy += Math.sin(a + Math.PI / 2) * 45; }
    if (e.type === 3) {
      vx += Math.cos(a + Math.PI / 2) * Math.sin(e.age * 4 + e.phase) * 70;
      vy += Math.sin(a + Math.PI / 2) * Math.sin(e.age * 4 + e.phase) * 70;
      if (world.tick % 5 === 0) trail(world, e.x, e.y, e.color, 5);
    }
    if (e.type === 4) {
      const target = { x: CORE.x + Math.cos(e.age * 0.4 + e.phase) * 245, y: CORE.y + Math.sin(e.age * 0.4 + e.phase) * 170 };
      const orbitAngle = angleTo(e, target); vx = Math.cos(orbitAngle) * e.speed; vy = Math.sin(orbitAngle) * e.speed;
      e.cooldown -= dt;
      if (e.cooldown <= 0) { enemyShot(world, e, a, 125, 7, e.color, 'ORBITER ORB'); e.cooldown = 3.1; }
    }
    if (e.type === 6) {
      const approach = d > 340 ? 1 : d < 260 ? -1 : 0;
      vx *= approach; vy *= approach; e.cooldown -= dt;
      e.aiming = e.cooldown < 0.9;
      if (e.cooldown > 0.35) e.aim = a;
      if (e.aiming) { vx = 0; vy = 0; }
      if (e.cooldown <= 0) { enemyShot(world, e, e.aim ?? a, 340, 5, e.color, 'SNIPER BOLT'); e.cooldown = 3.7; }
    }
    if (e.type === 7) { vx = vx * 0.55 - player.vx * 0.35; vy = vy * 0.55 - player.vy * 0.35; }
    if(e.type===8) { e.visibility=d<210?1:.3; vx*=d<210?1.3:.7; vy*=d<210?1.3:.7; }
    if(e.type===9) {
      const turn=Math.atan2(Math.sin(a-e.facing),Math.cos(a-e.facing)); e.facing+=clamp(turn,-dt*.9,dt*.9);
      vx=Math.cos(e.facing)*e.speed; vy=Math.sin(e.facing)*e.speed;
    }
    if(e.type===10) { vx+=Math.cos(e.phase+e.age*7)*27;vy+=Math.sin(e.phase+e.age*7)*27; }
    if(e.type===11) { vx+=Math.cos(a+Math.PI/2)*Math.sin(e.age*2+e.phase)*42;vy+=Math.sin(a+Math.PI/2)*Math.sin(e.age*2+e.phase)*42; }
    const slow=e.chilledUntil>world.time?.45:1; vx*=slow;vy*=slow;
    // Soft separation preserves clusters without hiding multiple collision bodies.
    for (const other of world.enemies) {
      if (other.id <= e.id || other.dead || other.warning > 0 || other.boss) continue;
      const ox = e.x - other.x, oy = e.y - other.y, gap = Math.hypot(ox, oy);
      if (gap > 0 && gap < e.r + other.r + 4) {
        const force = (e.r + other.r + 4 - gap) * dt * 3;
        e.x += ox / gap * force; e.y += oy / gap * force;
        other.x -= ox / gap * force; other.y -= oy / gap * force;
      }
    }
    e.x = clamp(e.x + vx * dt * e.stageSpeed, ARENA.left + e.r, ARENA.right - e.r);
    e.y = clamp(e.y + vy * dt * e.stageSpeed, ARENA.top + e.r, ARENA.bottom - e.r);
    if (d < e.r + player.r && player.dashTime <= 0) world.hit(ENEMY_TYPES[e.type].name, e);
    else if (d < e.r + player.r + 24 && !e.grazed && player.dashTime <= 0 && player.invulnerable <= 0) {
      e.grazed = true; world.graze(e);
    }
  }
}
