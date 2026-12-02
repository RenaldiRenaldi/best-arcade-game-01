// Five Void Titans: readable tells, escalating phases and chainable escort waves.
import { ARENA, CORE, TAU, angleTo, distance, segmentDistance, clamp } from './config.js';
import { enemyShot } from './shots.js';
import { spawnEnemy } from './enemies.js';
import { announce, impact } from './feel.js';
import { trail } from './particles.js';
export const TITANS = [
  { name: 'HOLLOW STAR', subtitle: 'A dead sun with a hungry heart', color: '#ffa46f', hp: 105, radius: 70 },
  { name: 'THE MAW', subtitle: 'Seven teeth. One endless hunger.', color: '#88ffbc', hp: 155, radius: 68 },
  { name: 'VOID KING', subtitle: 'The darkness remembers your light', color: '#c09aff', hp: 210, radius: 76 },
  { name:'CINDER WHEEL', subtitle:'A furnace turns behind the stars', color:'#ffca66', hp:255, radius:74 },
  { name:'ECLIPSE CHOIR', subtitle:'Two voices. The last silence.', color:'#ff94b7', hp:300, radius:80 },
];
export function spawnTitan(world) {
  const index = Math.floor((world.wave - 5) / 5) % TITANS.length, def = TITANS[index];
  const hp = def.hp * (1 + Math.floor((world.wave - 1) / 25) * 0.35);
  const boss = { id: world.nextId++, boss: true, titan: index, type: -1, x: 820, y: 300, px: 820, py: 300,
    hp, maxHp: hp, r: def.radius, color: def.color, name: def.name, age: 0, warning: 2.2, flash: 0,
    cooldown: 1.1, curtain:3.6, summon: 1.6, phase: 0, dead: false, pending: false, chargeAngle: 0, segments: [] };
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
  b.cooldown -= dt * rate; b.summon -= dt; b.curtain-=dt; b.phase = rage ? 2 : 1;
  if (b.titan === 0) {
    b.x = 640 + Math.cos(b.age * 0.38) * 235; b.y = 340 + Math.sin(b.age * 0.57) * 120;
    if (b.cooldown <= 0) {
      for (let i = 0; i < 18; i++) enemyShot(world, b, b.age * 0.27 + i / 18 * TAU, rage ? 150 : 115, 6, b.color, 'HOLLOW STAR BURST');
      b.cooldown = 1.7;
    }
  } else if (b.titan === 1) {
    const cycle = b.age % 5;
    if (cycle < 1.3) { b.chargeAngle = angleTo(b, world.player); b.charging = true; }
    else { b.charging = false; const speed = cycle < 2.5 ? 410 : 85; b.x += Math.cos(b.chargeAngle) * speed * dt; b.y += Math.sin(b.chargeAngle) * speed * dt; }
    b.x = clamp(b.x, ARENA.left + 70, ARENA.right - 70); b.y = clamp(b.y, ARENA.top + 70, ARENA.bottom - 70);
    b.segments.unshift({ x: b.x, y: b.y }); if (b.segments.length > 100) b.segments.pop();
    if (b.cooldown <= 0) {
      for (const direction of [-1, 1]) for(let i=-1;i<=1;i++) enemyShot(world, b, b.chargeAngle + direction * Math.PI / 2+i*.18, 125, 6, b.color, 'THE MAW CROSSFIRE');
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
  } else if(b.titan===2) {
    b.x = CORE.x + Math.cos(b.age * 0.3) * 220; b.y = CORE.y - 65 + Math.sin(b.age * 0.45) * 100;
    if (b.cooldown <= 0) {
      for (let i = 0; i < 3; i++) enemyShot(world, b, b.age * 1.7 + i / 3 * TAU, 150, 6, b.color, 'VOID KING SPIRAL');
      if (rage) enemyShot(world, b, angleTo(b, world.player), 220, 5, '#ff6a7d', 'VOID KING LANCE');
      b.cooldown = 0.19;
    }
  }
  if(b.titan===3) {
    b.x=CORE.x+Math.cos(b.age*.48)*290;b.y=330+Math.sin(b.age*.72)*110;
    if(b.cooldown<=0) {
      for(let i=0;i<20;i++) if(i%5!==Math.floor(b.age)%5) enemyShot(world,b,i/20*TAU+b.age*.19,120,5,b.color,'CINDER WHEEL RING');
      b.cooldown=rage?.85:1.2;
    }
  }
  if(b.titan===4) {
    b.x=CORE.x+Math.sin(b.age*.34)*210;b.y=310+Math.sin(b.age*.67)*100;
    if(b.cooldown<=0) {
      for(const side of [-1,1]) {
        const mouth={x:b.x+side*64,y:b.y},a=angleTo(mouth,world.player);
        for(let i=-2;i<=2;i++) enemyShot(world,mouth,a+i*.2,135,5,b.color,'ECLIPSE CHOIR FAN');
      }
      b.cooldown=rage?.65:1.05;
    }
  }
  // Gapped curtains keep boss frames active without sealing every escape route.
  if(b.curtain<=0) {
    const offset=Math.floor(b.age)%3;
    for(let i=0;i<13;i++) if(i%4!==offset) enemyShot(world,{x:100+i*88,y:145},Math.PI/2,76,5,'#ffd88a',b.name+' CURTAIN');
    b.curtain=5;
  }
  if (b.summon <= 0) {
    for (let i = 0; i < 6; i++) {
      const a=i/6*TAU+b.age, type=b.titan===2?4:b.titan===3?(i%2?8:0):b.titan===4?(i%2?11:0):0;
      spawnEnemy(world,type,clamp(b.x+Math.cos(a)*145,80,1200),clamp(b.y+Math.sin(a)*125,163,585));
    }
    b.summon = 3.8;
  }
  if (world.tick % 3 === 0) trail(world, b.x, b.y, b.color, 18);
  if (distance(b, world.player) < b.r + world.player.r && world.player.dashTime <= 0) world.hit(b.name, b);
}
