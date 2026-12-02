// One canvas renderer for play and title, boss, draft, victory and final-score screens.
import { WIDTH, HEIGHT, LIFE_CAP, ARENA, CORE, FEATURES, RULE, TAU, formatScore, clamp } from './config.js';
import { ENEMY_TYPES } from './enemies.js';
import { TITANS } from './bosses.js';
import { WEAPONS } from './weapons.js';
import { UPGRADES } from './upgrades.js';
import { SHOP, SHOP_LAYOUT, shopStatus } from './shop.js';
import { stageFor } from './stages.js';
import { drawScenery } from './scenery.js';

const stars = Array.from({ length: 145 }, (_, i) => ({
  x: (i * 739 + (i % 11) * 91) % WIDTH,
  y: (i * 421 + (i % 13) * 57) % HEIGHT,
  r: 0.65 + i % 4 * 0.34, a: 0.12 + i % 7 * 0.047, phase: i * 1.73,
}));
const font = 'Arial,Helvetica,sans-serif';

function text(ctx, value, x, y, size, color, options = {}) {
  ctx.save(); ctx.font = `${options.weight || 700} ${size}px ${font}`;
  ctx.textAlign = options.align || 'left'; ctx.textBaseline = options.baseline || 'middle';
  ctx.fillStyle = color; ctx.globalAlpha = options.alpha ?? 1;
  if (options.shadow) { ctx.shadowColor = options.shadow; ctx.shadowBlur = options.blur || 12; }
  if (options.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = options.stroke; ctx.lineWidth = options.strokeWidth || 4; ctx.strokeText(value, x, y); }
  ctx.fillText(value, x, y); ctx.restore();
}
function rounded(ctx, x, y, w, h, radius, fill, stroke, line = 1) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function glowDot(ctx, x, y, radius, color, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.shadowColor = color; ctx.shadowBlur = radius * 4;
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill(); ctx.restore();
}
function polygon(ctx, x, y, radius, sides, angle, color, fill = false, line = 2) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = angle + i / sides * TAU, px = x + Math.cos(a) * radius, py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.strokeStyle = color; ctx.lineWidth = line; ctx.lineJoin = 'round';
  ctx.shadowColor = color; ctx.shadowBlur = 13;
  if (fill) { ctx.globalAlpha = 0.2; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.stroke(); ctx.shadowBlur = 0;
}
function background(ctx, world) {
  const stage = stageFor(world.wave);
  const gradient = ctx.createRadialGradient(CORE.x, CORE.y, 40, CORE.x, CORE.y, 850);
  gradient.addColorStop(0, stage.center); gradient.addColorStop(0.46, stage.middle); gradient.addColorStop(1, stage.edge);
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.save();
  for (let lane = 0; lane < 4; lane++) {
    const y = 202 + lane * 100;
    const haze = ctx.createLinearGradient(0, y - 45, 1280, y + 45);
    haze.addColorStop(0, 'rgba(37,51,95,0)'); haze.addColorStop(0.45, 'rgba(37,51,95,.034)'); haze.addColorStop(1, 'rgba(37,51,95,0)');
    ctx.fillStyle = haze; ctx.beginPath(); ctx.moveTo(0, y - 40); ctx.bezierCurveTo(380, y - 65, 760, y + 75, 1280, y + 10);
    ctx.lineTo(1280, y + 60); ctx.bezierCurveTo(760, y + 120, 380, y, 0, y + 10); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  for (const star of stars) glowDot(ctx, star.x, star.y, star.r, star.r > 1.3 ? '#8f9bc9' : '#55658f', star.a * (0.82 + Math.sin(world.time * 1.2 + star.phase) * 0.18));
  // Broken constellation arcs give the playfield its own identity without a grid.
  ctx.save(); ctx.globalAlpha = 0.14; ctx.setLineDash([3, 12]); ctx.lineWidth = 1;
  ctx.strokeStyle = stage.rim; ctx.beginPath();
  ctx.ellipse(CORE.x, CORE.y, 462, 203, -0.12, 0.15, 2.45); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(CORE.x, CORE.y, 510, 226, 0.17, 3.16, 5.58); ctx.stroke(); ctx.restore();
  rounded(ctx, ARENA.left - 13, ARENA.top - 9, ARENA.right - ARENA.left + 26, ARENA.bottom - ARENA.top + 18, 24, null, 'rgba(119,141,204,.29)', 1.4);
  rounded(ctx, ARENA.left - 7, ARENA.top - 3, ARENA.right - ARENA.left + 14, ARENA.bottom - ARENA.top + 6, 19, null, 'rgba(119,141,204,.075)', 1);
  for (const [x, y, sx, sy] of [[51, 130, 1, 1], [1229, 130, -1, 1], [51, 625, 1, -1], [1229, 625, -1, -1]]) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy); ctx.strokeStyle = 'rgba(255,216,138,.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, 0); ctx.lineTo(20, 0); ctx.stroke(); ctx.restore();
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(ARENA.left, ARENA.top, ARENA.right-ARENA.left, ARENA.bottom-ARENA.top); ctx.clip();
  const warmth = ctx.createRadialGradient(CORE.x, CORE.y, 35, CORE.x, CORE.y, 410);
  warmth.addColorStop(0, stage.glow); warmth.addColorStop(0.42, '#d67a2918'); warmth.addColorStop(1, '#ffb54400');
  ctx.fillStyle = warmth; ctx.fillRect(ARENA.left, ARENA.top, ARENA.right-ARENA.left, ARENA.bottom-ARENA.top); ctx.restore();
  drawScenery(ctx, world, stage);
}
function drawCore(ctx, world) {
  // LUMEN's last star is a fractured amber heart; resonance closes its fragments.
  const resonance = world.feel.chainTime > 0 ? world.feel.chainDepth / 16 : 0;
  const beat = 1 + Math.pow(Math.max(0, Math.sin(world.time * 3.5)), 9) * 0.12 + resonance * 0.12;
  ctx.save(); ctx.globalAlpha = world.boss ? 0.85 : 1; ctx.translate(CORE.x, CORE.y); ctx.scale(beat * 1.8, beat * 1.8);
  const halo = ctx.createRadialGradient(0, 0, 15, 0, 0, 112);
  halo.addColorStop(0, '#ffba5270'); halo.addColorStop(1, '#ffbe4d00');
  ctx.fillStyle = halo; ctx.fillRect(-112, -112, 224, 224);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + world.time * 0.12, r = 71 - resonance * 9;
    ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a);
    ctx.strokeStyle = '#eeb96c'; ctx.fillStyle = '#ffbf5933'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(2, -5); ctx.lineTo(13, 0); ctx.lineTo(2, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(0, 39); ctx.lineTo(-34, 5); ctx.lineTo(-37, -17);
  ctx.lineTo(-21, -32); ctx.lineTo(-8, -29); ctx.lineTo(0, -17); ctx.lineTo(8, -29);
  ctx.lineTo(21, -32); ctx.lineTo(37, -17); ctx.lineTo(34, 5); ctx.closePath();
  const amber = ctx.createLinearGradient(0, -32, 0, 39);
  amber.addColorStop(0, '#ffe9a9'); amber.addColorStop(0.45, '#de963e'); amber.addColorStop(1, '#f7d484');
  ctx.fillStyle = amber; ctx.strokeStyle = '#fff0ca'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ffc267'; ctx.shadowBlur = 30; ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#fff1bf'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-34, 5); ctx.lineTo(0, 0); ctx.lineTo(34, 5); ctx.moveTo(0, 0); ctx.lineTo(0, 39);
  ctx.moveTo(-21, -32); ctx.lineTo(0, 0); ctx.lineTo(21, -32); ctx.stroke();
  ctx.restore();
  if (world.mode === 'playing' && !world.boss && world.comboTime <= 0 && !(Math.abs(world.player.x-CORE.x)<140 && Math.abs(world.player.y-(CORE.y+124))<40)) text(ctx, 'LAST STAR', CORE.x, CORE.y + 124, 21, '#ffe1a0', { align: 'center', weight: 800 });
}
function drawShots(ctx, world) {
  for (const shot of world.hostile) {
    ctx.save(); ctx.globalAlpha = 0.84; ctx.strokeStyle = shot.color; ctx.lineWidth = shot.r * 0.82;
    ctx.lineCap = 'round'; ctx.shadowColor = shot.color; ctx.shadowBlur = 15; ctx.beginPath();
    ctx.moveTo(shot.x - shot.vx * 0.065, shot.y - shot.vy * 0.065); ctx.lineTo(shot.x, shot.y); ctx.stroke(); ctx.restore();
    glowDot(ctx, shot.x, shot.y, shot.r * 0.9, shot.color);
    glowDot(ctx, shot.x, shot.y, shot.r * 0.4, '#fff3e3');
  }
  for (const shot of world.shots) {
    ctx.save(); ctx.globalAlpha = Math.min(1, shot.life * 2); ctx.lineCap = 'round';
    ctx.strokeStyle = shot.color; ctx.lineWidth = shot.beam ? shot.r : 2 + shot.r * 0.4;
    ctx.shadowColor = shot.color; ctx.shadowBlur = shot.beam ? 20 : 11;
    ctx.beginPath(); ctx.moveTo(shot.px, shot.py); ctx.lineTo(shot.x, shot.y); ctx.stroke(); ctx.restore();
  }
}
function drawEnemies(ctx, world) {
  for (const enemy of world.enemies) {
    if (enemy.dead) continue;
    const alpha = (enemy.visibility || 1) * (enemy.warning > 0 ? clamp(1 - enemy.warning / 0.85, 0.1, 0.75) : 1);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(enemy.x, enemy.y);
    const pulse = 1 + Math.sin(world.time * 4 + enemy.phase) * 0.07;
    if (enemy.boss) { ctx.restore(); drawTitan(ctx, world, enemy); continue; }
    ctx.scale(1.2, 1.2);
    ctx.rotate(enemy.type===9?enemy.facing:enemy.phase + world.time * 0.24);
    const threat = Math.hypot(enemy.x - world.player.x, enemy.y - world.player.y) < 145;
    // A glassy dark body, a hot rim and a white glint keep silhouettes readable.
    const glass = ctx.createRadialGradient(-enemy.r * 0.3, -enemy.r * 0.38, 1, 0, 0, enemy.r);
    glass.addColorStop(0, enemy.color + 'a8'); glass.addColorStop(0.26, enemy.color + '49');
    glass.addColorStop(0.64, '#10142b'); glass.addColorStop(1, enemy.color + '66');
    ctx.fillStyle = glass; ctx.beginPath(); ctx.arc(0, 0, enemy.r * 0.68, 0, TAU); ctx.fill();
    glowDot(ctx, 0, 0, enemy.r * 0.72 * pulse, enemy.color, threat ? 0.38 : 0.14);
    if (threat) {
      ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(world.time * 10) * 0.2;
      ctx.strokeStyle = enemy.color; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0, 0, enemy.r + 7, 0, TAU); ctx.stroke(); ctx.restore();
    }
    drawEnemySilhouette(ctx, enemy.type, enemy.r * pulse, enemy.flash > 0 ? '#ffffff' : enemy.color, enemy.flash > 0 ? 4.2 : 3.2);
    if(enemy.bounty) {
      ctx.save();ctx.rotate(-(enemy.type===9?enemy.facing:enemy.phase+world.time*.24));
      ctx.strokeStyle='#fff0ca';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-10,-enemy.r-11);ctx.lineTo(-8,-enemy.r-3);ctx.lineTo(8,-enemy.r-3);ctx.lineTo(10,-enemy.r-11);ctx.lineTo(0,-enemy.r-6);ctx.closePath();ctx.stroke();ctx.restore();
    }
    // Every type has an inner mark, not just an outline colour.
    if (enemy.type === 0 || enemy.type === 2 || enemy.type === 5) {
      polygon(ctx, 0, 0, enemy.r * 0.4, 4, Math.PI / 4, '#fff0ca', false, 1.4);
    } else if (enemy.type === 1) {
      glowDot(ctx, enemy.r * 0.16, 0, 2.6, '#fff');
    } else if (enemy.type === 3) {
      ctx.strokeStyle = '#d8ffea'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke();
    } else if (enemy.type === 4) {
      ctx.beginPath(); ctx.arc(0, 0, enemy.r * 0.48, 0, TAU); ctx.strokeStyle = '#e2d5ff'; ctx.lineWidth = 2; ctx.stroke();
    } else if (enemy.type === 6) {
      ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(5, -5); ctx.lineTo(-5, 5); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
      if (enemy.aiming) { ctx.restore(); drawAim(ctx, enemy); continue; }
    } else if (enemy.type === 7) {
      ctx.strokeStyle = '#263754'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, enemy.r * 0.56, 0, TAU); ctx.stroke();
    }
    ctx.save(); ctx.rotate(-enemy.phase - world.time * 0.24); ctx.strokeStyle = '#ffffffc4'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-2, -2, enemy.r * 0.65, Math.PI * 1.12, Math.PI * 1.47); ctx.stroke(); ctx.restore();
    if (enemy.warning > 0) {
      ctx.save(); ctx.globalAlpha = 0.8; ctx.setLineDash([3, 4]); ctx.strokeStyle = enemy.color; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, enemy.r + enemy.warning * 22, 0, TAU); ctx.stroke(); ctx.restore();
    }
    if (enemy.charging) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, TAU); ctx.fill();
    }
    if (enemy.hp < enemy.maxHp && enemy.maxHp > 1) {
      ctx.fillStyle = '#202540'; ctx.fillRect(-enemy.r, enemy.r + 7, enemy.r * 2, 3);
      ctx.fillStyle = enemy.color; ctx.fillRect(-enemy.r, enemy.r + 7, enemy.r * 2 * clamp(enemy.hp / enemy.maxHp, 0, 1), 3);
    }
    ctx.restore();
  }
}
function drawEnemySilhouette(ctx, type, radius, color, line = 2.5) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = line;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = color; ctx.shadowBlur = 7;
  if(type===8) {
    ctx.beginPath();ctx.arc(0,0,radius,.6,TAU-.6);ctx.bezierCurveTo(-radius*.3,radius*.8,-radius*.3,-radius*.8,Math.cos(.6)*radius,Math.sin(.6)*radius);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-radius*.3,0);ctx.lineTo(radius*.4,0);ctx.stroke();
  } else if(type===9) {
    ctx.beginPath();ctx.moveTo(-radius,-radius*.8);ctx.lineTo(radius*.6,-radius*.8);ctx.lineTo(radius,0);ctx.lineTo(radius*.6,radius*.8);ctx.lineTo(-radius,radius*.8);ctx.closePath();ctx.stroke();
    ctx.lineWidth=line*1.8;ctx.beginPath();ctx.moveTo(radius*.65,-radius*.9);ctx.lineTo(radius*1.1,0);ctx.lineTo(radius*.65,radius*.9);ctx.stroke();
  } else if(type===10) {
    ctx.beginPath();ctx.moveTo(radius,0);ctx.lineTo(-radius,-radius*.9);ctx.lineTo(-radius*.35,0);ctx.lineTo(-radius,radius*.9);ctx.closePath();ctx.stroke();
  } else if(type===11) {
    polygon(ctx,-radius*.3,0,radius*.82,3,0,color,false,line);polygon(ctx,radius*.3,0,radius*.82,3,Math.PI,color,false,line);
  } else if (type === 4) {
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, radius * 1.25, radius * 0.42, -0.55, 0, TAU); ctx.stroke();
  } else if (type === 2) {
    for (let arm = 0; arm < 4; arm++) {
      ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -radius * 0.22); ctx.lineTo(radius, -radius * 0.18);
      ctx.lineTo(radius * 0.58, radius * 0.57); ctx.lineTo(radius * 0.28, radius * 0.25); ctx.stroke();
    }
  } else if (type === 3) {
    ctx.beginPath(); ctx.moveTo(radius, 0); ctx.bezierCurveTo(radius * 0.5, -radius, -radius * 0.65, -radius, -radius, 0);
    ctx.bezierCurveTo(-radius * 0.55, radius, radius * 0.5, radius, radius, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-radius * 0.7, 0); ctx.bezierCurveTo(-radius * 0.3, radius * 0.5, radius * 0.3, -radius * 0.5, radius * 0.7, 0); ctx.stroke();
  } else if (type === 6) {
    ctx.beginPath();
    for (const [x, y] of [[-1,-.34],[-.34,-.34],[-.34,-1],[.34,-1],[.34,-.34],[1,-.34],[1,.34],[.34,.34],[.34,1],[-.34,1],[-.34,.34],[-1,.34]]) {
      ctx.lineTo(x * radius, y * radius);
    }
    ctx.closePath(); ctx.stroke();
  } else if (type === 7) {
    ctx.beginPath(); ctx.moveTo(-radius, radius * 0.7); ctx.lineTo(-radius, -radius * 0.1);
    ctx.bezierCurveTo(-radius, -radius * 1.3, radius, -radius * 1.3, radius, -radius * 0.1);
    ctx.lineTo(radius, radius * 0.7); ctx.lineTo(radius * 0.5, radius * 0.36); ctx.lineTo(0, radius * 0.85);
    ctx.lineTo(-radius * 0.5, radius * 0.36); ctx.closePath(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = color; ctx.fillRect(-radius * 0.39, -radius * 0.18, 3, 4); ctx.fillRect(radius * 0.2, -radius * 0.18, 3, 4);
  } else polygon(ctx, 0, 0, radius, ENEMY_TYPES[type].sides, 0, color, true, line);
  ctx.restore();
}
function drawAim(ctx, enemy) {
  const x2 = enemy.x + Math.cos(enemy.aim) * 190, y2 = enemy.y + Math.sin(enemy.aim) * 190;
  ctx.save(); ctx.setLineDash([4, 9]); ctx.strokeStyle = 'rgba(255,106,125,.76)'; ctx.lineWidth = 2; ctx.shadowColor = '#ff6a7d'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.moveTo(enemy.x, enemy.y); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x2, y2, 12, 0, TAU); ctx.stroke(); ctx.restore();
}
function drawTitan(ctx, world, boss) {
  const tint = boss.color;
  if (boss.titan === 1 && boss.segments.length) {
    for (let i = boss.segments.length - 1; i >= 0; i -= 2) {
      const s = boss.segments[i]; ctx.globalAlpha = 0.18 + 0.7 * (1 - i / boss.segments.length);
      glowDot(ctx, s.x, s.y, Math.max(5, 20 - i * 0.12), tint, 0.24);
      if (i % 12 === 0) polygon(ctx, s.x, s.y, Math.max(6, 16 - i * 0.09), 6, world.time, tint, true, 2);
    }
    ctx.globalAlpha = 1;
  }
  ctx.save(); ctx.translate(boss.x, boss.y); ctx.rotate(world.time * (boss.titan === 2 ? -0.35 : 0.22));
  glowDot(ctx, 0, 0, boss.r * 1.28, tint, 0.34); glowDot(ctx, 0, 0, boss.r * 0.58, '#100e2b', 0.96);
  if (boss.titan === 0) {
    ctx.strokeStyle = boss.flash > 0 ? '#fff' : tint; ctx.lineWidth = 6; ctx.shadowColor = tint; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(0, 0, boss.r, 0.2, TAU - 0.2); ctx.stroke();
    ctx.setLineDash([5, 8]); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, boss.r * 0.78, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) polygon(ctx, Math.cos(i * Math.PI / 2) * boss.r * 0.47, Math.sin(i * Math.PI / 2) * boss.r * 0.47, 9, 4, Math.PI / 4, '#ffd88a', false, 2);
    glowDot(ctx, 0, 0, 12 + Math.sin(world.time * 5) * 3, '#fff0ca');
  } else if (boss.titan === 1) {
    for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); polygon(ctx, boss.r * 0.65, 0, 15, 3, 0, tint, true, 2.4); }
    polygon(ctx, 0, 0, boss.r * 0.58, 6, 0, '#d8ffea', false, 3);
    if (boss.charging) text(ctx, 'CHARGING', 0, -boss.r - 16, 12, '#fff', { align: 'center', shadow: tint });
  } else if(boss.titan===2) {
    polygon(ctx, 0, 0, boss.r, 6, 0, tint, true, 4);
    polygon(ctx, 0, 0, boss.r * 0.76, 6, Math.PI / 6, '#f8eaff', false, 2);
    polygon(ctx, 0, 0, boss.r * 0.36, 4, Math.PI / 4, '#fff0ca', true, 1.5);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3; glowDot(ctx, Math.cos(a) * boss.r * 0.49, Math.sin(a) * boss.r * 0.49, 5, '#fff0ca'); }
  }
  else if(boss.titan===3) {
    for(let i=0;i<12;i++) {ctx.rotate(TAU/12);ctx.strokeStyle=tint;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(boss.r*.7,-13);ctx.lineTo(boss.r*1.13,0);ctx.lineTo(boss.r*.7,13);ctx.stroke();}
    polygon(ctx,0,0,boss.r*.68,8,0,'#fff0ca',false,4);glowDot(ctx,0,0,23,tint,.8);
  } else {
    for(const side of [-1,1]) {ctx.save();ctx.translate(side*boss.r*.42,0);ctx.strokeStyle=tint;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,boss.r*.65,side<0?.6:Math.PI+.6,side<0?TAU-.6:Math.PI+TAU-.6);ctx.stroke();glowDot(ctx,0,0,12,'#fff0ca');ctx.restore();}
    polygon(ctx,0,0,boss.r*.3,4,Math.PI/4,'#ffd88a',false,3);
  }
  ctx.restore();
}
function drawPlayer(ctx, world) {
  const p = world.player;
  if (p.invulnerable > 0 && Math.floor(world.time * 18) % 2 === 0 && p.dashTime <= 0) ctx.globalAlpha = 0.56;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.aim); ctx.scale(1.23, 1.23);
  if (p.muzzleFlash > 0) {
    glowDot(ctx, 26, 0, 6, WEAPONS[p.weapon].color, p.muzzleFlash / 0.055);
    ctx.strokeStyle = '#fff0ca'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(22, -7); ctx.lineTo(35, 0); ctx.lineTo(22, 7); ctx.stroke();
  }
  if (p.dashTime > 0) {
    glowDot(ctx, -15, 0, 15, '#65edff', 0.4);
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = `rgba(101,237,255,${0.5 - i * 0.08})`; ctx.lineWidth = 4 - i * 0.4; ctx.beginPath(); ctx.moveTo(-12 - i * 10, -7 + i * 3); ctx.lineTo(-39 - i * 17, 0); ctx.stroke(); }
  }
  glowDot(ctx, 0, 0, 21, p.shield ? '#88ffbc' : '#ffd88a', 0.27);
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-9, -11); ctx.lineTo(-4, 0); ctx.lineTo(-9, 11); ctx.closePath();
  ctx.fillStyle = '#101629'; ctx.strokeStyle = '#91f6ff'; ctx.lineWidth = 2.7; ctx.shadowColor = '#65edff'; ctx.shadowBlur = 16; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#65edff'; ctx.shadowColor = '#65edff'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-3, -5); ctx.lineTo(-1, 0); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill();
  glowDot(ctx, 1, 0, 3, '#fff');
  ctx.restore(); ctx.globalAlpha = 1;
  if (world.player.shield > 0) {
    ctx.save(); ctx.strokeStyle = 'rgba(136,255,188,.85)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.arc(p.x, p.y, 29 + Math.sin(world.time * 6) * 2, 0, TAU); ctx.stroke(); ctx.restore();
  }
  if (world.mods.twin) {
    for (let i = 0; i < Math.min(world.mods.twin, 2); i++) {
      const a = world.time * 1.6 + i * Math.PI;
      glowDot(ctx, p.x + Math.cos(a) * 28, p.y + Math.sin(a) * 28, 3.6, '#ff91ce');
    }
  }
}
function drawEffects(ctx, world) {
  ctx.save(); ctx.beginPath(); ctx.rect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top); ctx.clip();
  const newestBlasts = world.rings.filter(r => r.blast).slice(-7);
  for (const ring of world.rings) {
    const alpha = clamp(ring.life / ring.duration, 0, 1);
    if (ring.blast && !newestBlasts.includes(ring)) continue;
    ctx.save(); ctx.globalAlpha = ring.blast ? Math.sqrt(alpha) * 0.88 : alpha * 0.5;
    const radii = ring.blast ? [0.58, 0.82, 1.15] : [1];
    radii.forEach((fraction, i) => {
      ctx.strokeStyle = ring.blast ? ['#fff2ac', '#ffbd48', '#ff742d'][i] : ring.color;
      ctx.lineWidth = ring.blast ? [2, 4, 2.5][i] : 1.5;
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = ring.blast ? 12 : 6;
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius * fraction, 0, TAU); ctx.stroke();
    });
    if (ring.blast) {
      ctx.strokeStyle = '#ffd579'; ctx.lineWidth = 1.7; ctx.shadowBlur = 8;
      for (let ray = 0; ray < 8; ray++) {
        const a = ray * TAU / 8 + ring.x * 0.01;
        ctx.beginPath(); ctx.moveTo(ring.x + Math.cos(a) * ring.radius * 1.1, ring.y + Math.sin(a) * ring.radius * 1.1);
        ctx.lineTo(ring.x + Math.cos(a) * (ring.radius * 1.1 + 9 * alpha), ring.y + Math.sin(a) * (ring.radius * 1.1 + 9 * alpha)); ctx.stroke();
      }
    }
    ctx.restore();
  }
  for (const link of world.links.slice(-28)) {
    const alpha = clamp(link.life / link.max, 0, 1);
    ctx.save(); ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = '#ff87c5'; ctx.shadowColor = '#ff57ad'; ctx.shadowBlur = 12; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(link.ax, link.ay); ctx.lineTo(link.bx, link.by); ctx.stroke();
    ctx.strokeStyle = '#ffe0f1'; ctx.lineWidth = 1.3; ctx.stroke();
    const travel = clamp((1 - alpha) * 3, 0, 1);
    glowDot(ctx, link.ax + (link.bx - link.ax) * travel, link.ay + (link.by - link.ay) * travel, 4, '#ffe0f1', alpha);
    ctx.restore();
  }
  for (const p of world.particles) {
    const alpha = clamp(p.life / p.max, 0, 1);
    ctx.save(); ctx.globalAlpha = alpha * (p.kind === 'trail' ? 0.65 : 0.95);
    ctx.strokeStyle = p.color; ctx.fillStyle = p.color; ctx.lineWidth = p.kind === 'shard' ? 1.8 : p.size;
    ctx.shadowColor = p.color; ctx.shadowBlur = p.size * 3;
    ctx.beginPath();
    if (p.kind === 'smoke') {
      ctx.shadowBlur = 0; ctx.globalAlpha = alpha * 0.09;
      ctx.arc(p.x, p.y, p.size * (2 - alpha), 0, TAU); ctx.fill(); ctx.restore(); continue;
    }
    if (p.kind === 'mote') {
      ctx.lineWidth = 1.3; ctx.ellipse(p.x, p.y, p.size, p.size * 0.65, p.angle, 0, TAU); ctx.stroke(); ctx.restore(); continue;
    }
    if (p.kind === 'trail') {
      ctx.arc(p.x, p.y, Math.max(0.2, p.size * alpha), 0, TAU); ctx.fill(); ctx.restore(); continue;
    }
    if (p.kind === 'shard') { ctx.moveTo(p.px, p.py); ctx.lineTo(p.x + Math.cos(p.angle) * p.size * 2, p.y + Math.sin(p.angle) * p.size * 2); }
    else { ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); }
    ctx.stroke(); ctx.restore();
  }
  for (const drop of world.pickups) {
    ctx.save(); ctx.translate(drop.x, drop.y); ctx.rotate(world.time * 1.5); polygon(ctx, 0, 0, 6, 4, 0, '#ffd88a', true, 1.4); ctx.restore();
  }
  if (world.deathMarker?.life > 0) {
    const d = world.deathMarker;
    ctx.save(); ctx.globalAlpha = Math.min(1, d.life); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#ff6a7d'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.sx, d.sy); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(d.x, d.y, 16 + Math.sin(world.time * 9) * 2, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
// This view selects awards without consuming labels or changing any run state.
export function visibleCombatLabels(world) {
  if (world.mode !== 'playing') return [];
  return world.labels.filter(label => {
    if (label.life <= 0 || Math.hypot(label.x-world.player.x,label.y-world.player.y)<55) return false;
    if (world.feel.notices.some((item,index) => {
      const width=clamp(item.text.length*9+28,170,360), y=170+index*37;
      return label.x+label.width/2>45 && label.x-label.width/2<80+width && label.y+label.size>y-14 && label.y-label.size<y+43;
    })) return false;
    if (label.x+label.width/2>420 && label.x-label.width/2<980 && label.y+label.size>140 && label.y-label.size<310) return false;
    if (label.x+label.width/2>560 && label.x-label.width/2<720 && label.y+label.size>305 && label.y-label.size<463) return false;
    return true;
  }).map((label,index)=>({label,index,value:(Number(label.text.replace(/[^0-9]/g,''))||0)*(0.65+0.35*clamp(label.life/label.max,0,1))}))
    .sort((a,b)=>b.value-a.value || b.index-a.index).slice(0,5).map(item=>item.label);
}
function drawCombatLabels(ctx, world) {
  for (const label of visibleCombatLabels(world)) {
    text(ctx, label.text, label.x, label.y, label.size, label.color, { align: 'center', alpha: clamp(label.life / 0.35, 0, 1), stroke: '#080b1b', strokeWidth: 6, shadow: label.color, blur: 3 });
  }
}
function drawCoin(ctx, x, y, radius = 10, muted = false) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 1.7;
  ctx.fillStyle = muted ? '#303444' : '#876025'; ctx.strokeStyle = muted ? '#778091' : '#ffdc85';
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.65, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -radius * 0.4); ctx.lineTo(0, radius * 0.4); ctx.stroke(); ctx.restore();
}
function drawHud(ctx, world) {
  const p = world.player;
  // Quiet header plate remains visible above the brightest arena action.
  ctx.fillStyle = 'rgba(5,7,22,.91)'; ctx.fillRect(0, 0, WIDTH, 114);
  ctx.fillStyle = 'rgba(255,216,138,.53)'; ctx.fillRect(0, 112, WIDTH, 1);
  text(ctx, 'L U M E N', 49, 29, 24, '#ffd88a', { weight: 800, shadow: '#ffd88a', blur: 8 });
  text(ctx, 'CHAIN THE VOID', 51, 55, 15, '#d8e3f4', { weight: 700 });
  text(ctx, 'WAVE', 51, 90, 18, '#dae4f5', { weight: 700 });
  text(ctx, String(world.wave).padStart(2, '0'), 119, 90, 38, '#f6f3e9', { weight: 800 });
  const stage = stageFor(world.wave);
  text(ctx, 'STAGE ' + stage.number, 224, 32, 24, '#ffe2a0', { weight:800 });
  text(ctx, stage.name, 224, 65, 22, '#fff0ca', { weight:800 });
  text(ctx, 'WAVES ' + ((stage.number-1)*5+1) + '–' + stage.number*5, 224, 92, 17, '#cbbca4', { weight:700 });
  const displayScore = formatScore(world.score);
  text(ctx, 'SCORE', 570, 15, 17, '#dae4f5', { align: 'center', weight: 700 });
  text(ctx, displayScore, 629, 51, displayScore.length>9?34:42, '#fff0ca', { align: 'right', weight: 800, shadow: '#ffd88a', blur: 12 });
  const multiplier = '×' + world.multiplier;
  rounded(ctx, 642, 30, 96, 43, 14, 'rgba(255,216,138,.17)', '#bda469', 1.5);
  text(ctx, multiplier, 690, 51, 29, '#ffd88a', { align: 'center', weight: 800, shadow: '#ffd88a', blur: 8 });
  text(ctx, 'RISK', 690, 99, 16, '#ffd88a', { align: 'center', weight: 800 });
  for (let i = 0; i < 4; i++) {
    const active = world.multiplier >= 8 || i < Math.floor(world.grazeCharge * 4);
    rounded(ctx, 651 + i * 22, 79, 13, 3, 1.5, active ? '#ffd88a' : '#2a3554');
  }
  drawCoin(ctx, 783, 49, 12);
  text(ctx, world.coins.toLocaleString('en-US'), 807, 50, world.coins >= 10000 ? 22 : 27, '#ffe2a0', { weight: 800 });
  text(ctx, 'COINS', 825, 18, 15, '#f2d399', { align: 'center', weight: 800 });
  const best = 'BEST ' + world.stats.maxChain;
  text(ctx, best, 574, 94, 16, world.stats.maxChain >= 10 ? '#ffd88a' : '#91a0bd', { align: 'center', weight: 700 });
  text(ctx, 'LIVES', 974, 27, 17, '#dae4f5', { weight: 700 });
  for (let i = 0; i < p.maxLives; i++) drawHeart(ctx, 1067 + i * 29, 31, i < p.lives, i < p.lives ? '#ffd082' : '#45455f');
  text(ctx, p.lives + '/' + p.maxLives, 1231, 32, 26, '#fff0ca', { align: 'right', weight: 700 });
  text(ctx, 'SHIFT', 974, 75, 17, '#dae4f5', { weight: 700 });
  for (let i = 0; i < 1 + world.mods.dash; i++) {
    rounded(ctx, 1044 + i * 31, 62, 23, 21, 6, i < p.dashes ? 'rgba(255,216,138,.19)' : 'rgba(123,140,179,.08)', i < p.dashes ? '#ffd88a' : '#34415f');
    text(ctx, '↗', 1055 + i * 31, 72, 14, i < p.dashes ? '#ffd88a' : '#526080', { align: 'center' });
  }
  text(ctx, WEAPONS[p.weapon].name, 1230, 98, 21, '#fff0ca', { align: 'right', weight: 800 });
  const barX = 50, barY = 664, barW = 240;
  text(ctx, 'NOVA', barX, 646, 19, '#ffd88a', { weight: 800 });
  rounded(ctx, barX, barY, barW, 13, 6, 'rgba(150,142,198,.15)', 'rgba(173,163,226,.35)');
  rounded(ctx, barX + 2, barY + 2, (barW - 4) * world.nova / 100, 9, 5, world.nova >= 100 ? '#f8d88c' : '#ad874e', null);
  text(ctx, world.nova >= 100 ? 'Q  /  NOVA READY' : 'Q  /  NOVA', barX, 685, 15, world.nova >= 100 ? '#ffd88a' : '#8796b3', { weight: 800 });
  text(ctx, 'CHAIN', 978, 647, 17, '#dae4f5', { weight: 800 });
  for (let i = 0; i < 16; i++) {
    rounded(ctx, 978 + i * 15, 662, 11, 14, 3, i < world.combo ? 'rgba(255,216,138,.34)' : 'rgba(123,140,179,.06)', i < world.combo ? '#ffd88a' : 'rgba(115,130,166,.22)');
  }
  text(ctx, '×' + (world.combo || 1) + ' / 16', 1207, 647, 17, '#c9f9ff', { align: 'right', weight: 800 });
  drawLoadout(ctx, world);
  text(ctx, FEATURES, 640, 703, 22, '#efcf9c', { align: 'center', weight: 700 });
  if (world.boss && !world.boss.dead) drawBossBar(ctx, world.boss);
}
function drawLoadout(ctx, world) {
  const p = world.player, start = 405, top = 648;
  for (let index = 0; index < WEAPONS.length; index++) {
    const weapon = WEAPONS[index], selected = p.weapon === index, unlocked = world.unlocked[index];
    const x = start + index * 66;
    rounded(ctx, x, top, 59, 31, 8, selected ? weapon.color + '20' : 'rgba(103,125,173,.04)', selected ? weapon.color : 'rgba(103,125,173,.2)', selected ? 1.5 : 1);
    text(ctx, String(index + 1), x + 9, top + 8, 8, unlocked ? weapon.color : '#4c5c7d', { weight: 800 });
    text(ctx, unlocked ? weapon.short : '—', x + 33, top + 18, 15, selected ? '#fff0ca' : unlocked ? '#9bacc7' : '#4c5c7d', { align: 'center', weight: 800 });
  }
  if (world.mode === 'playing') text(ctx, 'WASD MOVE  /  CLICK FIRE  /  SHIFT DASH  /  Q NOVA', 640, 685, 15, '#b9c9e0', { align: 'center', weight: 600 });
}
function drawHeart(ctx, x, y, filled, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(0.62, 0.62); ctx.beginPath();
  ctx.moveTo(0, 10); ctx.bezierCurveTo(-4, 6, -17, -2, -13, -11); ctx.bezierCurveTo(-9, -20, -1, -17, 0, -10);
  ctx.bezierCurveTo(4, -20, 14, -17, 14, -8); ctx.bezierCurveTo(14, -1, 5, 8, 0, 12); ctx.closePath();
  ctx.fillStyle = color; ctx.shadowColor = filled ? color : 'transparent'; ctx.shadowBlur = filled ? 12 : 0;
  if (filled) ctx.fill(); else { ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke(); }
  ctx.restore();
}
function drawBossBar(ctx, boss) {
  const x = 350, y = 123, w = 580, fraction = clamp(boss.hp / boss.maxHp, 0, 1);
  rounded(ctx, x, y, w, 43, 11, 'rgba(8,10,30,.9)', 'rgba(255,255,255,.22)');
  const color = boss.color;
  rounded(ctx, x + 3, y + 32, (w - 6) * fraction, 7, 4, color, null);
  text(ctx, boss.name, x + 17, y + 16, 25, color, { weight: 800, shadow: color, blur: 10 });
  text(ctx, 'VOID TITAN', x + w - 14, y + 16, 18, '#f0e7d3', { align: 'right', weight: 700 });
}
function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(5,7,20,.61)'; ctx.fillRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  const pulse = Math.sin(world.time * 1.3) * 2;
  text(ctx, 'LUMEN', 640, 205 + pulse, 78, '#fff0ca', { align: 'center', weight: 800, shadow: '#ffd88a', blur: 27, stroke: '#15152e', strokeWidth: 7 });
  text(ctx, 'CHAIN THE VOID', 640, 256 + pulse, 24, '#ffd88a', { align: 'center', weight: 800, shadow: '#ffd88a', blur: 15 });
  rounded(ctx, 122, 301, 1036, 56, 16, 'rgba(255,216,138,.09)', 'rgba(255,216,138,.42)');
  text(ctx, RULE, 640, 329, 27, '#fff0ca', { align: 'center', weight: 800 });
  text(ctx, 'GRAZE DANGER TO MULTIPLY YOUR SCORE.', 640, 397, 21, '#e6e5e1', { align: 'center', weight: 600 });
  rounded(ctx, 451, 449, 378, 56, 16, 'rgba(255,216,138,.12)', 'rgba(255,216,138,.8)', 1.5);
  text(ctx, 'ENTER / CLICK TO IGNITE', 640, 477, 22, '#f3fbff', { align: 'center', weight: 800, shadow: '#ffd88a' });
  text(ctx, 'WASD MOVE   /   MOUSE AIM   /   CLICK FIRE   /   SHIFT DASH   /   Q NOVA', 640, 535, 18, '#e5e7ef', { align: 'center', weight: 700 });
  text(ctx, 'R RESTART   /   P PAUSE   /   M SOUND   /   H HELP', 640, 563, 18, '#9eacc4', { align: 'center', weight: 600 });
  text(ctx, FEATURES, 640, 599, 20, '#ffd88a', { align: 'center', weight: 700, shadow: '#9e6e37', blur: 7 });
  text(ctx, 'ONE LAST STAR. THREE LIVES. MAKE THEM COUNT.', 640, 626, 18, '#7788a9', { align: 'center', weight: 700 });
  if (world.best > 0) text(ctx, 'PERSONAL BEST  ' + formatScore(world.best), 640, 282, 16, '#c6bb91', { align: 'center', weight: 700 });
}
function drawBossBanner(ctx, world) {
  if (world.feel.bannerTime <= 0 || !world.boss || world.comboTime > 0 && world.chainHits > 0) return;
  const t = world.feel.bannerTime, alpha = Math.min(1, (3.6 - t) * 2.2, t * 1.5);
  text(ctx, world.boss.name, 640, 205, 31, world.boss.color, { align: 'center', alpha, weight: 800, shadow: world.boss.color, blur: 18, stroke: '#080b22', strokeWidth: 5 });
  text(ctx, TITANS[world.boss.titan].subtitle.toUpperCase(), 640, 232, 11, '#e9e4d7', { align: 'center', alpha, weight: 700 });
}
function drawChainCallout(ctx, world) {
  if (world.feel.chainTime <= 0) return;
  const depth = world.feel.chainDepth, t = world.feel.chainTime;
  ctx.save(); ctx.globalAlpha = Math.min(1, t * 2);
  rounded(ctx, 425, 177, 285, 60, 14, '#080b22', depth >= 8 ? '#bc9155' : '#a9657d', 1.5);
  text(ctx, 'CHAIN ×' + depth + '!', 568, 198, 34, depth >= 8 ? '#fff0ca' : '#ffb7da', {
    align: 'center', weight: 900, shadow: depth >= 8 ? '#ffb956' : '#ff80bb', blur: 12,
  });
  text(ctx, depth >= 16 ? 'MAXIMUM RESONANCE' : depth >= 8 ? 'MEGA CHAIN' : 'KEEP THE LIGHT MOVING', 568, 224, 14, '#ffd88a', { align: 'center', weight: 800 });
  ctx.restore();
}
function drawComboHits(ctx, world) {
  if (world.comboTime <= 0 || world.chainHits <= 0) return;
  const alpha = Math.min(1, world.comboTime / 0.5);
  const pop = 1 + Math.max(0, world.feel.chainTime - 0.8) * 0.2;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(836, 223); ctx.scale(pop, pop);
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const angle = -Math.PI / 2 + i * TAU / 24, radius = i % 2 ? 0.77 : 1;
    const x = Math.cos(angle) * 116 * radius, y = Math.sin(angle) * 57 * radius;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = '#331b32'; ctx.strokeStyle = '#ff91c9'; ctx.lineWidth = 2;
  ctx.shadowColor = '#ff57ad'; ctx.shadowBlur = 8; ctx.fill(); ctx.stroke();
  text(ctx, world.chainHits + (world.chainHits === 1 ? ' HIT' : ' HITS'), 0, 0, world.chainHits >= 100 ? 35 : 40, '#ffdaec', {
    align: 'center', weight: 900, stroke: '#2b122c', strokeWidth: 5, shadow: '#ff77be', blur: 6,
  });
  ctx.restore();
}
function drawNotices(ctx, world) {
  world.feel.notices.forEach((item, index) => {
    const alpha = Math.min(1, item.life * 2, (2.8 - item.life) * 4);
    const width = clamp(item.text.length * 9 + 28, 170, 360), x = 62, y = 170 + index * 37;
    rounded(ctx, x, y, width, 29, 12, 'rgba(7,10,29,.9)', item.color + '90');
    text(ctx, item.text, x + width / 2, y + 15, 14, item.color, { align: 'center', alpha, weight: 800, shadow: item.color, blur: 7 });
  });
}
function drawMiniChallenge(ctx, world) {
  if (world.wave < 4 || world.mode !== 'playing' || world.boss || world.comboTime > 0 || world.feel.bannerTime > 0) return;
  const next = world.stats.maxChain >= 10 ? 'NEXT  /  ×16 CHAIN' : 'CONTRACT  /  CHAIN ×10';
  text(ctx, next, 640, 190, 16, world.stats.maxChain >= 10 ? '#ffd88a' : '#b1bdd5', { align: 'center', weight: 700 });
}
function drawDraft(ctx, world) {
  ctx.fillStyle = 'rgba(5,7,20,.78)'; ctx.fillRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  const stage = stageFor(world.wave);
  text(ctx, 'STAGE '+stage.number+' / '+stage.name+' / WAVE ' + String(world.wave).padStart(2, '0') + ' CLEARED', 640, 148, 19, '#ffd88a', { align: 'center', weight: 800 });
  text(ctx, world.stageClear ? 'STAGE CLEAR' : 'SHAPE YOUR CHAIN', 640, 181, 32, '#fff0ca', { align: 'center', weight: 800, shadow: '#ffd88a', blur: 18 });
  text(ctx, world.stageClear ? '+'+formatScore(world.stageClear.score)+' SCORE / +20 COINS / 1–3 CONTINUE' : '1 / 2 / 3 PICK UPGRADE AND CONTINUE', 640, 214, 17, '#a8b5ce', { align: 'center', weight: 700 });
  const cardWidth = 270, cardHeight = 190, gap = 22, startX = 213, topY = 234;
  world.draft.forEach((upgrade, index) => {
    const x = startX + index * (cardWidth + gap), highlighted = world.draftAge > 0.25;
    ctx.save(); ctx.shadowColor = upgrade.color; ctx.shadowBlur = 19; rounded(ctx, x, topY, cardWidth, cardHeight, 17, '#11172f', upgrade.color + 'aa', 1.4); ctx.restore();
    rounded(ctx, x + 13, topY + 13, 36, 30, 9, upgrade.color + '22', upgrade.color + '66');
    text(ctx, upgrade.icon, x + 31, topY + 28, 20, upgrade.color, { align: 'center', weight: 800 });
    text(ctx, '0' + (index + 1), x + cardWidth - 17, topY + 27, 10, '#71809f', { align: 'right', weight: 800 });
    text(ctx, upgrade.tag, x + 17, topY + 54, 14, upgrade.color, { weight: 800 });
    text(ctx, upgrade.name, x + 17, topY + 79, upgrade.name.length>14?22:25, '#fff0ca', { weight: 800 });
    text(ctx, upgrade.description, x + 17, topY + 107, 16, '#eef0ee', { weight: 600 });
    text(ctx, upgrade.detail, x + 17, topY + 131, 17, '#ddcdb5', { weight: 500 });
    const stack = world.mods[upgrade.id];
    text(ctx, upgrade.id==='blessing' ? 'HEAL 1 / HEART CAP '+LIFE_CAP : upgrade.id==='wind' && world.windUsed ? 'REVIVE USED THIS RUN' : stack >= upgrade.max ? 'MAXED OUT' : 'OWNED  ' + stack + '  /  MAX  ' + upgrade.max, x + 17, topY + 152, 13, stack ? upgrade.color : '#8291ad', { weight: 800 });
    if (highlighted) {
      rounded(ctx, x + 15, topY + 163, cardWidth - 30, 21, 8, 'rgba(255,216,138,.11)', 'rgba(255,216,138,.52)');
      text(ctx, 'PRESS ' + (index + 1) + '  /  PICK THIS', x + cardWidth / 2, topY + 174, 14, '#c9f9ff', { align: 'center', weight: 800 });
    }
  });
  text(ctx, 'COIN SHOP / 4–8 OR CLICK TO BUY', 88, 452, 19, '#ffe2a0', { weight: 800 });
  drawCoin(ctx, 1041, 451, 11);
  text(ctx, world.coins.toLocaleString('en-US') + ' COINS', 1061, 452, 19, '#ffe2a0', { weight: 800 });
  drawShop(ctx, world);
  text(ctx, 'OPTIONAL GEAR / ACTIVATES NEXT WAVE / LIFE HEALS NOW', 640, 615, 16, '#c6d3e9', { align: 'center', weight: 700 });
}
function drawShopIcon(ctx, id, x, y, color) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
  ctx.beginPath();
  if (id === 'bomb') {
    ctx.arc(0, 2, 10, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(2, -8); ctx.quadraticCurveTo(2, -18, 11, -15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(9, -20); ctx.lineTo(14, -12); ctx.moveTo(7, -14); ctx.lineTo(15, -17);
  } else if (id === 'shield') {
    ctx.moveTo(0, -13); ctx.lineTo(11, -7); ctx.lineTo(9, 6); ctx.lineTo(0, 14); ctx.lineTo(-9, 6); ctx.lineTo(-11, -7); ctx.closePath();
  } else if (id === 'slow') {
    ctx.arc(0, 0, 12, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 0); ctx.lineTo(6, 3);
  } else if (id === 'magnet') {
    ctx.moveTo(-10, -11); ctx.lineTo(-10, 3); ctx.bezierCurveTo(-10, 16, 10, 16, 10, 3); ctx.lineTo(10, -11);
    ctx.moveTo(-14, -6); ctx.lineTo(-6, -6); ctx.moveTo(6, -6); ctx.lineTo(14, -6);
  } else {
    ctx.moveTo(0, 12); ctx.bezierCurveTo(-23, -2, -12, -19, 0, -7); ctx.bezierCurveTo(12, -19, 23, -2, 0, 12);
  }
  ctx.stroke(); ctx.restore();
}
function drawShop(ctx, world) {
  const s = SHOP_LAYOUT;
  SHOP.forEach((item, index) => {
    const x = s.x + index * (s.width+s.gap), status = shopStatus(world, index);
    const available = status === 'BUY', queued = world.shop.bought.includes(item.id);
    const color = available || queued ? item.color : '#7f8a9f';
    rounded(ctx, x, s.y, s.width, s.height, 12, queued ? '#22263b' : available ? '#151d34' : '#101526', color, available ? 1.5 : 1);
    drawShopIcon(ctx, item.id, x+25, s.y+26, color);
    text(ctx, item.name, x+47, s.y+25, 18, available || queued ? '#fff0ca' : '#9aa6ba', { weight: 800 });
    text(ctx, item.detail, x+12, s.y+57, 17, available || queued ? '#d9e3f2' : '#8290a7', { weight: 600 });
    text(ctx, available ? '[' + (index+4) + '] BUY' : status, x+12, s.y+92, 16, color, { weight: 800 });
    drawCoin(ctx, x+153, s.y+91, 8, !available && !queued);
    text(ctx, String(item.price), x+s.width-12, s.y+92, 18, color, { align: 'right', weight: 800 });
  });
}
function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(5,7,20,.78)'; ctx.fillRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  text(ctx, 'PAUSED', 640, 320, 55, '#fff0ca', { align: 'center', shadow: '#ffd88a', blur: 24 });
  text(ctx, 'P TO RESUME     /     R TO RESTART', 640, 371, 14, '#a9b7d1', { align: 'center' });
}
function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(5,7,20,.78)'; ctx.fillRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  // Fractured afterglow frames the final score, leaving its center quiet.
  for (const x of [210, 1070]) {
    const glow = ctx.createRadialGradient(x, 360, 8, x, 360, 210);
    glow.addColorStop(0, 'rgba(255,183,73,.16)'); glow.addColorStop(1, 'rgba(255,183,73,0)');
    ctx.fillStyle = glow; ctx.fillRect(x-210, 150, 420, 420);
    ctx.save(); ctx.translate(x, 360); ctx.strokeStyle = 'rgba(255,209,132,.27)'; ctx.lineWidth = 2;
    for (let i=0;i<7;i++) {
      const a=i*TAU/7-.3, r=63+(i%3)*17;
      ctx.beginPath(); ctx.moveTo(Math.cos(a)*24, Math.sin(a)*24);
      ctx.lineTo(Math.cos(a-.17)*r, Math.sin(a-.17)*r);
      ctx.lineTo(Math.cos(a+.2)*(r+22), Math.sin(a+.2)*(r+22)); ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
  }
  text(ctx, 'SIGNAL LOST', 640, 218, 43, '#ff8290', { align: 'center', weight: 800, shadow: '#ff506c', blur: 20 });
  text(ctx, 'LAST LIGHT / WAVE ' + String(world.deathWave).padStart(2, '0'), 640, 258, 18, '#d5c9ae', { align: 'center', weight: 800 });
  rounded(ctx, 428, 281, 424, 105, 20, 'rgba(255,216,138,.08)', 'rgba(255,216,138,.48)');
  text(ctx, 'FINAL SCORE', 640, 307, 18, '#f0dab1', { align: 'center', weight: 800 });
  text(ctx, formatScore(world.score), 640, 351, 43, '#fff0ca', { align: 'center', weight: 900, shadow: '#ffd88a', blur: 20 });
  text(ctx, 'CAUSE   /   ' + world.cause, 640, 418, 21, '#ff9ca7', { align: 'center', weight: 800, shadow: '#ff566d' });
  const items = [
    ['WAVES', String(world.stats.waves).padStart(2, '0')], ['MAX CHAIN', '×' + world.stats.maxChain],
    ['KILLS', String(world.stats.kills)], ['BEST RISK', '×' + world.stats.bestMultiplier], ['TITANS', String(world.stats.titans)],
  ];
  const width = 136, gap = 11, start = 640 - (items.length * width + (items.length - 1) * gap) / 2;
  items.forEach(([label, value], i) => {
    const x = start + i * (width + gap); rounded(ctx, x, 454, width, 61, 12, 'rgba(135,153,194,.07)', 'rgba(135,153,194,.24)');
    text(ctx, label, x + width / 2, 473, 16, '#cbd7eb', { align: 'center', weight: 800 });
    text(ctx, value, x + width / 2, 495, 24, i === 1 ? '#ffd88a' : '#fff0ca', { align: 'center', weight: 800 });
  });
  rounded(ctx, 478, 539, 324, 49, 14, 'rgba(255,216,138,.12)', 'rgba(255,216,138,.74)', 1.4);
  text(ctx, 'PRESS R TO RESTART INSTANTLY', 640, 563, 18, '#e9fbff', { align: 'center', weight: 800 });
  text(ctx, 'THE LAST STAR WAITS. IGNITE ANOTHER CHAIN.', 640, 609, 16, '#94a3bf', { align: 'center', weight: 700 });
}
function drawVictory(ctx, world) {
  ctx.fillStyle = 'rgba(5,7,20,.8)'; ctx.fillRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  text(ctx, 'STAGE 2 CLEAR / GOLDEN DEEP', 640, 218, 38, '#fff0ca', { align: 'center', weight: 900, shadow: '#ffd88a', blur: 24 });
  text(ctx, '+10,000 SCORE / +20 COINS / THE PALE THRONE AWAITS', 640, 262, 14, '#aebdd5', { align: 'center', weight: 700 });
  rounded(ctx, 452, 294, 376, 92, 17, 'rgba(255,216,138,.09)', 'rgba(255,216,138,.47)');
  text(ctx, 'RUN SCORE', 640, 319, 10, '#c7b891', { align: 'center', weight: 800 });
  text(ctx, formatScore(world.score), 640, 357, 34, '#fff0ca', { align: 'center', weight: 900 });
  const rows = ['MAX CHAIN ×' + world.stats.maxChain, 'VOID TITANS ' + world.stats.titans + ' / 5', 'BEST RISK ×' + world.stats.bestMultiplier];
  rows.forEach((line, index) => text(ctx, line, 640, 427 + index * 24, 13, index === 0 ? '#ffd88a' : '#d4c7aa', { align: 'center', weight: 800 }));
  rounded(ctx, 456, 529, 368, 48, 13, 'rgba(255,216,138,.1)', 'rgba(255,216,138,.7)');
  text(ctx, 'PRESS ENTER / ENTER STAGE 3', 640, 553, 13, '#ecfcff', { align: 'center', weight: 800 });
  text(ctx, 'FASTER ENEMIES / HARDER TITANS / BIGGER CHAINS', 640, 601, 11, '#a7b5ce', { align: 'center', weight: 700 });
}
function wrappedText(ctx, value, x, y, width, size = 12, color = '#b5c2d8', lineHeight = 20) {
  ctx.save(); ctx.font = `500 ${size}px ${font}`;
  const words = value.split(' '); let line = '', row = 0;
  for (const word of words) {
    const next = line ? line + ' ' + word : word;
    if (ctx.measureText(next).width > width && line) {
      text(ctx, line, x, y + row * lineHeight, size, color, { weight: 500 }); line = word; row++;
    } else line = next;
  }
  if (line) text(ctx, line, x, y + row * lineHeight, size, color, { weight: 500 });
  ctx.restore(); return (row + 1) * lineHeight;
}
function drawFieldGuide(ctx, world) {
  ctx.fillStyle = 'rgba(5,7,20,.96)'; ctx.fillRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  text(ctx, 'LUMEN / FIELD GUIDE', 640, 169, 28, '#fff0ca', { align: 'center', weight: 800, shadow: '#ffd88a', blur: 15 });
  text(ctx, 'PAUSED / H OR ESC TO RETURN', 640, 204, 18, '#95a7c7', { align: 'center', weight: 700 });
  const tabs = ['01  VOID SHARDS', '02  ARSENAL', '03  UPGRADES', '04  CHAINCRAFT'];
  const active = world.guideTab || 0;
  tabs.forEach((label, index) => {
    const x = 162 + index * 244, selected = active === index;
    rounded(ctx, x, 239, 226, 36, 11, selected ? 'rgba(255,216,138,.11)' : 'rgba(106,130,178,.055)', selected ? '#ffd88a' : '#293b5a');
    text(ctx, label, x + 113, 257, 17, selected ? '#c8faff' : '#91a2bd', { align: 'center', weight: 800 });
  });
  if (active === 0) drawEnemyGuide(ctx, world);
  else if (active === 1) drawWeaponGuide(ctx, world);
  else if (active === 2) drawUpgradeGuide(ctx, world);
  else drawChainGuide(ctx, world);
  text(ctx, '1–4 SELECT TAB   /   H RETURN', 640, 610, 18, '#95a7c7', { align: 'center', weight: 700 });
}
function drawEnemyGuide(ctx, world) {
  ENEMY_TYPES.forEach((enemy, index) => {
    const column = index % 4, row = Math.floor(index / 4), x = 162 + column * 244, y = 294 + row * 99;
    rounded(ctx, x, y, 226, 93, 11, 'rgba(106,130,178,.05)', enemy.color + '44');
    ctx.save(); ctx.translate(x + 29, y + 29); ctx.rotate(index === 2 ? world.time * 0.7 : 0);
    drawEnemySilhouette(ctx, index, 17, enemy.color, 2); ctx.restore();
    text(ctx, enemy.name, x + 56, y + 23, 17, enemy.color, { weight: 800 });
    text(ctx, 'WAVE ' + enemy.intro + '   /   ' + enemy.score + ' BASE', x + 56, y + 44, 12, '#8c9dbb', { weight: 800 });
    wrappedText(ctx, enemy.hint, x + 14, y + 61, 198, 14, '#ded4c5', 17);
  });
}
function drawWeaponGuide(ctx, world) {
  WEAPONS.forEach((weapon, index) => {
    const y = 292 + index * 41, unlocked = world.unlocked[index];
    rounded(ctx, 162, y, 956, 38, 10, unlocked ? weapon.color + '09' : 'rgba(106,130,178,.035)', unlocked ? weapon.color + '55' : '#23324d');
    rounded(ctx, 176, y + 5, 28, 28, 8, weapon.color + '16', weapon.color + '77');
    text(ctx, String(index + 1), 192, y + 19, 14, weapon.color, { align: 'center', weight: 800 });
    text(ctx, weapon.name, 224, y + 12, 15, weapon.color, { weight: 800 });
    text(ctx, weapon.description, 224, y + 28, 13, '#a7b7d1', { weight: 500 });
    text(ctx, index === 0 ? 'STARTER' : 'CLEAR WAVE ' + String(weapon.unlock).padStart(2, '0'), 875, y + 18, 14, '#9cadc9', { align: 'right', weight: 800 });
    text(ctx, unlocked ? 'UNLOCKED' : 'LOCKED', 1097, y + 19, 14, unlocked ? '#88ffbc' : '#5e7196', { align: 'right', weight: 800 });
  });
  text(ctx, 'CLEAR WAVES TO UNLOCK WEAPONS. DRAFT UPGRADES TO BUILD YOUR CHAIN.', 640, 584, 17, '#9cadc9', { align: 'center', weight: 700 });
}
function drawUpgradeGuide(ctx, world) {
  UPGRADES.forEach((upgrade, index) => {
    const x = 162 + index % 4 * 244, y = 295 + Math.floor(index / 4) * 70;
    rounded(ctx, x, y, 226, 62, 10, 'rgba(106,130,178,.045)', upgrade.color + '42');
    text(ctx, upgrade.icon, x + 22, y + 22, 20, upgrade.color, { align: 'center', weight: 800 });
    text(ctx, upgrade.name, x + 37, y + 18, 13, upgrade.color, { weight: 800 });
    text(ctx, world.mods[upgrade.id] + '/' + upgrade.max, x + 210, y + 17, 14, '#8ea2c5', { align: 'right', weight: 800 });
    text(ctx, upgrade.description, x + 10, y + 44, 12, '#b5c4da', { weight: 500 });
  });
}
function drawChainGuide(ctx, world) {
  const panels = [
    { x:162, title:'ONE SHARD STARTS THE CHAIN', lines:['Shoot or dash into one shard.', 'Its blast hits nearby shards.', 'Pink links show the chain spreading.'], sub:'BASE SCORE × CHAIN × RISK', end:['Keep kills within 3 seconds.', 'Chain score caps at ×16.', 'A new wave starts a new chain.'] },
    { x:660, title:'FLY CLOSE. SCORE BIGGER.', lines:['Near-miss a shard or bolt to graze.', 'Four grazes raise risk; max ×8.', 'Each threat pays once. Hits reset risk.'], sub:'SHIFT DASH / Q NOVA', end:['Dash through shards to ignite them.', 'Chains charge NOVA. Q clears danger.', 'NOVA kills pay half the score.'] },
  ];
  for (const panel of panels) {
    rounded(ctx, panel.x, 295, 458, 286, 13, 'rgba(255,216,138,.045)', 'rgba(255,216,138,.3)');
    text(ctx, panel.title, panel.x+22, 322, 20, '#ffd88a', { weight:800 });
    panel.lines.forEach((line,i) => text(ctx,line,panel.x+22,358+i*29,19,'#eee1cb',{weight:600}));
    text(ctx, panel.sub, panel.x+22, 458, 21, '#fff0ca', {weight:800});
    panel.end.forEach((line,i) => text(ctx,line,panel.x+22,492+i*29,19,'#e1d2c0',{weight:600}));
  }
}
export function renderGame(canvas, world) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  ctx.save();
  if (world.feel.shake > 0) {
    const magnitude = Math.min(12, world.feel.shake);
    ctx.translate(Math.sin(world.time * 71) * magnitude, Math.cos(world.time * 83) * magnitude * 0.6);
  }
  background(ctx, world); drawEffects(ctx, world); drawCore(ctx, world); drawShots(ctx, world); drawEnemies(ctx, world); drawPlayer(ctx, world); drawCombatLabels(ctx, world);
  if (world.feel.flash > 0) {
    ctx.fillStyle = `rgba(255,226,166,${Math.min(0.09, world.feel.flash * 0.3)})`;
    ctx.fillRect(ARENA.left, ARENA.top, ARENA.right - ARENA.left, ARENA.bottom - ARENA.top);
  }
  ctx.restore(); drawHud(ctx, world); drawMiniChallenge(ctx, world);
  if (world.mode === 'playing') { drawBossBanner(ctx, world); drawChainCallout(ctx, world); drawComboHits(ctx, world); drawNotices(ctx, world); }
  if (world.mode === 'title') drawTitle(ctx, world);
  else if (world.mode === 'guide') drawFieldGuide(ctx, world);
  else if (world.mode === 'draft') drawDraft(ctx, world);
  else if (world.mode === 'paused') drawPaused(ctx);
  else if (world.mode === 'over') drawGameOver(ctx, world);
  else if (world.mode === 'victory') drawVictory(ctx, world);
  else if (world.feel.bannerTime > 0 && !world.boss && world.comboTime <= 0) {
    const alpha = clamp(Math.min(world.feel.bannerTime * 2, (2.5 - world.feel.bannerTime) * 3), 0, 1);
    text(ctx, world.feel.banner, 640, 200, 27, '#fff0ca', { align: 'center', alpha, weight: 800, shadow: '#ffd88a' });
    if (world.feel.sub) text(ctx, world.feel.sub, 640, 233, 19, '#97a7c4', { align: 'center', alpha, weight: 700 });
  }
  if (world.feel.hitFlash > 0) { ctx.fillStyle = `rgba(255,45,85,${world.feel.hitFlash * 0.11})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
}
