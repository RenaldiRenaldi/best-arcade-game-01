// Eight silhouettes, eight movement rules. Spawn warnings give every arrival a tell.
import { ARENA, CORE, COLORS, TAU, clamp, angleTo, distance } from './config.js';
import { trail } from './particles.js';
import { enemyShot } from './shots.js';
export const ENEMY_TYPES = [
  { name: 'DRIFTER', color: COLORS.pink, sides: 4, radius: 18, hp: 1, speed: 46, score: 100, intro: 1, hint: 'Slow pursuit. Cluster them before you fire.' },
  { name: 'DARTER', color: COLORS.cyan, sides: 3, radius: 16, hp: 1, speed: 72, score: 150, intro: 1, hint: 'A straight-line lunge after its white flash.' },
  { name: 'SPINNER', color: COLORS.orange, sides: 8, radius: 18, hp: 2, speed: 44, score: 200, intro: 2, hint: 'Curves toward you; breaks into two Drifters.' },
  { name: 'WEAVER', color: COLORS.green, sides: 5, radius: 15, hp: 1, speed: 61, score: 180, intro: 2, hint: 'Sways across your aim. Lead the head.' },
  { name: 'ORBITER', color: COLORS.purple, sides: 16, radius: 19, hp: 3, speed: 38, score: 250, intro: 3, hint: 'Circles the core and launches slow orbs.' },
  { name: 'SPLITTER', color: COLORS.gold, sides: 6, radius: 21, hp: 3, speed: 39, score: 300, intro: 3, hint: 'Breaks into three fast Darters. Dash the fragments.' },
  { name: 'SNIPER', color: COLORS.red, sides: 4, radius: 17, hp: 2, speed: 42, score: 300, intro: 4, hint: 'Red sightline, then one aimed bolt. Move sideways.' },
  { name: 'MIMIC', color: '#e1eaff', sides: 7, radius: 18, hp: 2, speed: 57, score: 350, intro: 5, hint: 'Mirrors your motion while creeping closer.' },
];
export function spawnEnemy(world, type, x, y, options = {}) {
  if (world.enemies.length > 180) return null;
  const def = ENEMY_TYPES[type], loop = Math.floor((world.wave - 1) / 10);
  const enemy = { id: world.nextId++, type, x, y, px: x, py: y, r: def.radius,
    hp: def.hp * (1 + loop * 0.15), maxHp: def.hp * (1 + loop * 0.15), speed: def.speed * (1 + loop * 0.08),
    color: def.color, age: 0, phase: world.rng.range(0, TAU), cooldown: world.rng.range(1.5, 3.5),
    warning: options.instant ? 0 : 0.85, flash: 0, grazed: false, dead: false, pending: false,
    ...options };
  world.enemies.push(enemy); return enemy;
}
export function splitEnemy(world, enemy) {
  if (world.enemies.length > 130 || enemy.child) return;
  const count = enemy.type === 2 ? 2 : enemy.type === 5 ? 3 : 0;
  for (let i = 0; i < count; i++) {
    const a = enemy.phase + i / count * TAU;
    spawnEnemy(world, enemy.type === 2 ? 0 : 1,
      clamp(enemy.x + Math.cos(a) * 26, ARENA.left + 20, ARENA.right - 20),
      clamp(enemy.y + Math.sin(a) * 26, ARENA.top + 20, ARENA.bottom - 20),
      { child: true, warning: 0.38, speed: 64 });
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
    e.x = clamp(e.x + vx * dt, ARENA.left + e.r, ARENA.right - e.r);
    e.y = clamp(e.y + vy * dt, ARENA.top + e.r, ARENA.bottom - e.r);
    if (d < e.r + player.r && player.dashTime <= 0) world.hit(ENEMY_TYPES[e.type].name, e);
    else if (d < e.r + player.r + 24 && !e.grazed && player.dashTime <= 0 && player.invulnerable <= 0) {
      e.grazed = true; world.graze(e);
    }
  }
}
