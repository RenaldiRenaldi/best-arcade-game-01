// Seeded shards, expanding shock rings, chain filaments and score typography.
import { TAU } from './config.js';
export function burst(world, x, y, color, count = 22, power = 1) {
  const rng = world.fx;
  for (let i = 0; i < count; i++) {
    const a = rng.range(0, TAU), speed = rng.range(35, 240) * power, life = rng.range(0.25, 0.85);
    world.particles.push({ x, y, px: x, py: y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life, max: life, color, size: rng.range(1, 3.2), kind: i % 3 === 0 ? 'shard' : 'spark', angle: a });
  }
  world.rings.push({ x, y, radius: 6, max: 55 * power, life: 0.48, duration: 0.48, color });
  if (world.particles.length > 1800) world.particles.splice(0, world.particles.length - 1800);
}
export function floatText(world, x, y, text, color, size = 19) {
  // Reserve the fixed callout zone, including drift and screen-shake margins.
  const width = text.length * size * 0.65 + 20;
  x = Math.max(60 + width / 2, Math.min(1220 - width / 2, x));
  y = Math.max(185, Math.min(600, y));
  for (let attempt = 0; attempt < 14; attempt++) {
    if (x + width / 2 > 420 && x - width / 2 < 980 && y > 140 && y < 335) y = 335;
    const occupied = world.labels.some(label => label.life > 0.15 && Math.abs(label.x - x) < (width + label.width) / 2 && Math.abs(label.y - y) < (size + label.size) / 2 + 12);
    if (!occupied) { world.labels.push({ x, y, text, color, size, width, life: 0.9, max: 0.9 }); return; }
    y += size + 15;
    if (y > 605) { y = 205; x = Math.max(120, Math.min(1160, x + (attempt % 2 ? -180 : 180))); }
  }
  // A crowded cluster keeps its existing readable awards instead of piling on.
}
export function chainLink(world, a, b, depth) {
  world.links.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, depth, life: 0.7, max: 0.7 });
}
export function chainBurst(world, x, y, depth) {
  const rng = world.fx;
  for (let i = 0; i < 21; i++) {
    const angle = rng.range(0, TAU), speed = rng.range(45, 230) * (1 + Math.min(depth, 16) * 0.02);
    const life = rng.range(0.3, 0.72), kind = i < 3 ? 'smoke' : i < 8 ? 'mote' : 'ember';
    world.particles.push({ x, y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life, max: life, kind, angle, size: kind === 'smoke' ? rng.range(8, 15) : rng.range(2, 4),
      color: kind === 'smoke' ? '#624153' : kind === 'mote' ? '#ffe29a' : i % 2 ? '#ffae3d' : '#fff0a6' });
  }
  if (world.particles.length > 1800) world.particles.splice(0, world.particles.length - 1800);
}
export function trail(world, x, y, color, size = 5) {
  if (world.particles.length >= 1800) return;
  world.particles.push({ x, y, px: x, py: y, vx: 0, vy: 0, life: 0.35, max: 0.35, color, size, kind: 'trail', angle: 0 });
}
export function updateParticles(world, dt) {
  for (const p of world.particles) {
    p.px = p.x; p.py = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= Math.exp(-dt * 2); p.vy *= Math.exp(-dt * 2); p.life -= dt;
  }
  for (const ring of world.rings) { ring.life -= dt; ring.radius += (ring.max - ring.radius) * dt * 7; }
  for (const label of world.labels) { label.life -= dt; label.y -= dt * 28; }
  for (const link of world.links) link.life -= dt;
  for (const key of ['particles', 'rings', 'labels', 'links']) world[key] = world[key].filter(item => item.life > 0);
}
