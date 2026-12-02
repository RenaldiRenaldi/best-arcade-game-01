// Seven selectable weapons; every two cleared waves permanently unlocks the next.
import { angleTo, distance } from './config.js';
import { playerShot } from './shots.js';
import { trail } from './particles.js';
export const WEAPONS = [
  { name: 'PULSE', short: 'PLS', interval: 0.16, color: '#65edff', description: 'Fast, precise single bolts', unlock: 0 },
  { name: 'SPREAD', short: 'SPR', interval: 0.28, color: '#ff91ce', description: 'Three bolts, wide coverage', unlock: 2 },
  { name: 'RAIL', short: 'RAL', interval: 0.62, color: '#ffd88a', description: 'Piercing beam, heavy damage', unlock: 4 },
  { name: 'ORBIT', short: 'ORB', interval: 0.4, color: '#88ffbc', description: 'Two close-range detonation blades', unlock: 6 },
  { name: 'NOVA LANCE', short: 'LNC', interval: 1.05, color: '#b58aff', description: 'Charged lance, detonates a line', unlock: 8 },
  { name:'FROST', short:'FRT', interval:.36, color:'#b7edff', description:'Freezing cone, slows for 1.6s', unlock:10 },
  { name:'VORTEX', short:'VTX', interval:.48, color:'#ffba70', description:'Gravity seeds gather chain targets', unlock:12 },
];
export function fireWeapon(world, dt, firing) {
  const p = world.player, weapon = WEAPONS[p.weapon];
  p.fireCooldown -= dt; p.aim = angleTo(p, world.aim);
  if (p.weapon === 3) {
    for (let i = 0; i < 2; i++) {
      const a = world.time * 4.2 + i * Math.PI;
      const blade = { x: p.x + Math.cos(a) * 67, y: p.y + Math.sin(a) * 67 };
      if (world.tick % 2 === 0) trail(world, blade.x, blade.y, weapon.color, 7);
      for (const e of world.enemies) if (!e.dead && e.warning <= 0 && distance(e, blade) < e.r + 13 && (e.bladeCooldown || 0) < world.time) {
        e.bladeCooldown = world.time + 0.35; world.damageEnemy(e, 2, 'orbit');
      }
    }
  }
  if (!firing || p.fireCooldown > 0) return;
  p.muzzleFlash = 0.055;
  p.fireCooldown = weapon.interval / (1 + world.mods.rapid * 0.25);
  const extra = world.mods.twin;
  const beamDamage = 1 / (1 + extra * 0.22);
  const count = (p.weapon === 1 || p.weapon === 5 ? 3 : 1) + extra;
  for (let i = 0; i < count; i++) {
    const a = p.aim + (i - (count - 1) / 2) * (p.weapon === 1 || p.weapon === 5 ? 0.18 : 0.065);
    if(p.weapon===5) playerShot(world,a,{speed:650,damage:.8,pierce:2,life:.72,r:6,color:weapon.color,kind:'frost'});
    else if(p.weapon===6) playerShot(world,a,{speed:420,damage:1.1,pierce:4,life:1.5,r:8,color:weapon.color,kind:'vortex'});
    else if (p.weapon === 2) playerShot(world, a, { speed: 1450, damage: 4 * beamDamage, pierce: 12, r: 6, color: weapon.color, life: 0.9, beam: true });
    else if (p.weapon === 4) playerShot(world, a, { speed: 1150, damage: 4 * beamDamage, pierce: 8, r: 10, color: weapon.color, life: 1.2, beam: true });
    else playerShot(world, a, { color: weapon.color, damage: p.weapon === 3 ? 0.7 : 1 });
  }
  world.stats.shots += count;
  world.audio.effect(p.weapon === 2 || p.weapon === 4 ? 'rail' : 'shot');
}
export function unlockWeapon(world) {
  const unlock = WEAPONS.findIndex((w, i) => i > 0 && w.unlock === world.wave);
  if (unlock > 0) { world.unlocked[unlock] = true; world.player.weapon = unlock; return WEAPONS[unlock].name; }
  return '';
}
