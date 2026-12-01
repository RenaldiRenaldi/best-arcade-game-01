// Three Void Titans rotate at five-wave intervals, including wave 15 and endless loops.
import { ARENA, CORE, TAU, angleTo, distance, segmentDistance, clamp } from './config.js';
import { enemyShot } from './shots.js';
import { spawnEnemy } from './enemies.js';
import { announce, impact } from './feel.js';
import { trail } from './particles.js';
export const TITANS = [
  { name: 'HOLLOW STAR', subtitle: 'A dead sun with a hungry heart', color: '#ffa46f', hp: 105, radius: 57 },
  { name: 'THE MAW', subtitle: 'Seven teeth. One endless hunger.', color: '#88ffbc', hp: 155, radius: 49 },
  { name: 'VOID KING', subtitle: 'The darkness remembers your light', color: '#c09aff', hp: 210, radius: 63 },
];
export function spawnTitan(world) {
  const index = Math.floor((world.wave - 5) / 5) % 3, def = TITANS[index];
  const hp = def.hp * (1 + Math.floor((world.wave - 1) / 15) * 0.35);
  const boss = { id: world.nextId++, boss: true, titan: index, type: 8, x: 820, y: 300, px: 820, py: 300,
    hp, maxHp: hp, r: def.radius, color: def.color, name: def.name, age: 0, warning: 2.2, flash: 0,
    cooldown: 1.4, summon: 4.5, phase: 0, dead: false, pending: false, chargeAngle: 0, segments: [] };
  world.boss = boss; world.enemies.push(boss);
  announce(world, def.name, 'VOID TITAN / ' + def.subtitle.toUpperCase(), 3.5);
  world.audio.effect('boss'); impact(world, 4);
}
export function updateTitan(world, dt) {
  const b = world.boss;
  if (!b || b.dead) return;
  b.age += dt; b.flash = Math.max(0, b.flash - dt); b.px = b.x; b.py = b.y;
  if (b.warning > 0) { b.warning -= dt; return; }
  const rage = b.hp < b.maxHp * 0.4, rate = rage ? 1.4 : 1;
  b.cooldown -= dt * rate; b.summon -= dt; b.phase = rage ? 2 : 1;
  if (b.titan === 0) {
    b.x = 640 + Math.cos(b.age * 0.38) * 235; b.y = 340 + Math.sin(b.age * 0.57) * 120;
    if (b.cooldown <= 0) {
      for (let i = 0; i < 12; i++) enemyShot(world, b, b.age * 0.27 + i / 12 * TAU, rage ? 150 : 115, 6, b.color, 'HOLLOW STAR BURST');
      b.cooldown = 2.1;
    }
  } else if (b.titan === 1) {
    const cycle = b.age % 5;
    if (cycle < 1.3) { b.chargeAngle = angleTo(b, world.player); b.charging = true; }
    else { b.charging = false; const speed = cycle < 2.5 ? 410 : 85; b.x += Math.cos(b.chargeAngle) * speed * dt; b.y += Math.sin(b.chargeAngle) * speed * dt; }
    b.x = clamp(b.x, ARENA.left + 70, ARENA.right - 70); b.y = clamp(b.y, ARENA.top + 70, ARENA.bottom - 70);
    b.segments.unshift({ x: b.x, y: b.y }); if (b.segments.length > 100) b.segments.pop();
    if (b.cooldown <= 0) {
      for (const direction of [-1, 1]) enemyShot(world, b, b.chargeAngle + direction * Math.PI / 2, 140, 7, b.color, 'THE MAW CROSSFIRE');
      b.cooldown = 0.7;
    }
    // Tail segments share the Titan's health and are genuine shot targets.
    for (let i = 12; i < b.segments.length; i += 13) {
      const s = b.segments[i];
      for (const shot of world.shots) if (shot.life > 0 && !shot.hit.has(b.id) && segmentDistance(s, { x: shot.px, y: shot.py }, shot) < 25 + shot.r) {
        shot.hit.add(b.id); world.damageEnemy(b, shot.damage, 'shot'); if (shot.pierce-- <= 0) shot.life = 0;
      }
      if (distance(s, world.player) < 28 + world.player.r && world.player.dashTime <= 0) world.hit('THE MAW TAIL', s);
    }
  } else {
    b.x = CORE.x + Math.cos(b.age * 0.3) * 220; b.y = CORE.y - 65 + Math.sin(b.age * 0.45) * 100;
    if (b.cooldown <= 0) {
      for (let i = 0; i < 3; i++) enemyShot(world, b, b.age * 1.7 + i / 3 * TAU, 150, 6, b.color, 'VOID KING SPIRAL');
      if (rage) enemyShot(world, b, angleTo(b, world.player), 220, 5, '#ff6a7d', 'VOID KING LANCE');
      b.cooldown = 0.19;
    }
  }
  if (b.summon <= 0) {
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + b.age; spawnEnemy(world, b.titan === 2 ? 4 : 0, clamp(b.x + Math.cos(a) * 100, 70, 1210), clamp(b.y + Math.sin(a) * 100, 150, 600)); }
    b.summon = b.titan === 2 ? 7 : 6;
  }
  if (world.tick % 3 === 0) trail(world, b.x, b.y, b.color, 18);
  if (distance(b, world.player) < b.r + world.player.r && world.player.dashTime <= 0) world.hit(b.name, b);
}
