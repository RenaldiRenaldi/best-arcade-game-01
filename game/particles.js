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
  world.labels.push({ x, y, text, color, size, life: 1.2, max: 1.2 });
  if (world.labels.length > 70) world.labels.shift();
}
export function chainLink(world, a, b, depth) {
  world.links.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, depth, life: 0.55, max: 0.55 });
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
