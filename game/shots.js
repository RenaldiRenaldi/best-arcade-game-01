// Swept collision prevents fast rails, darts and dashes tunnelling through targets.
import { ARENA, segmentDistance, distance } from './config.js';
import { trail, burst } from './particles.js';
export function enemyShot(world, origin, angle, speed, radius = 6, color = '#ff6a7d', cause = 'VOID BOLT') {
  world.hostile.push({ x: origin.x, y: origin.y, px: origin.x, py: origin.y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: radius, color, life: 9, cause, grazed: false });
}
export function playerShot(world, angle, settings = {}) {
  const p = world.player, speed = settings.speed || 800;
  world.shots.push({ x: p.x + Math.cos(angle) * 21, y: p.y + Math.sin(angle) * 21,
    px: p.x, py: p.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    r: 4, life: 1.6, damage: 1, pierce: world.mods.piercing, color: '#b5f9ff', hit: new Set(), ...settings });
}
export function updateShots(world, dt, hostileScale = 1) {
  for (const shot of world.shots) {
    shot.px = shot.x; shot.py = shot.y; shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.life -= dt;
    if(shot.kind==='vortex') for(const e of world.enemies) {
      const d=distance(e,shot);
      if(!e.boss && !e.dead && e.warning<=0 && d>e.r+10 && d<150) {
        const pull=Math.min(140*dt,d-e.r-10);e.x+=(shot.x-e.x)/d*pull;e.y+=(shot.y-e.y)/d*pull;
      }
    }
    for (const enemy of world.enemies) {
      if (enemy.dead || enemy.warning > 0 || shot.hit.has(enemy.id)) continue;
      if (segmentDistance(enemy, { x: shot.px, y: shot.py }, shot) < enemy.r + shot.r) {
        shot.hit.add(enemy.id); if(shot.kind==='frost') enemy.chilledUntil=world.time+1.6; world.damageEnemy(enemy, shot.damage, shot.kind || 'shot');
        if (shot.pierce-- <= 0) { shot.life = 0; break; }
      }
    }
    if (world.tick % 2 === 0) trail(world, shot.x, shot.y, shot.color, shot.r * 0.6);
  }
  for (const shot of world.hostile) {
    const hostileDt = dt * hostileScale;
    shot.px = shot.x; shot.py = shot.y; shot.x += shot.vx * hostileDt; shot.y += shot.vy * hostileDt; shot.life -= hostileDt;
    const d = segmentDistance(world.player, { x: shot.px, y: shot.py }, shot);
    if (d < world.player.r + shot.r) {
      if (world.player.dashTime > 0) { burst(world, shot.x, shot.y, '#65edff', 4, 0.5); shot.life = 0; }
      else { world.hit(shot.cause, shot); shot.life = 0; }
    } else if (distance(shot, world.player) < shot.r + world.player.r + 24 && !shot.grazed && world.player.invulnerable <= 0) {
      shot.grazed = true; world.graze(shot);
    }
    if (shot.x < ARENA.left - 20 || shot.x > ARENA.right + 20 || shot.y < ARENA.top - 20 || shot.y > ARENA.bottom + 20) shot.life = 0;
  }
  world.shots = world.shots.filter(s => s.life > 0 && s.x > -100 && s.x < 1380 && s.y > -100 && s.y < 820);
  world.hostile = world.hostile.filter(s => s.life > 0).slice(-600);
}
