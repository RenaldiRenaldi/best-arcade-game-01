// Capture input controller: approach actual ungrazed threats, never alter game state.
export function riskControls(w, variant = 0) {
  const p = w.player, speed = 260 * (1 + w.mods.swift * 0.15);
  const threats = [...w.enemies.filter(e => !e.dead && e.warning <= 0), ...w.hostile];
  const candidates = threats.filter(e => !e.grazed && !e.boss);
  const target = candidates.reduce((best,e) => !best || Math.hypot(e.x-p.x,e.y-p.y) < Math.hypot(best.x-p.x,best.y-p.y) ? e : best, null);
  if (p.invulnerable > 0) {
    let x = (640 + Math.cos(w.time * 0.34) * 340 - p.x) * 0.6;
    let y = (377 + Math.sin(w.time * 0.34) * 140 - p.y) * 0.6;
    for (const e of threats) {
      const dx = p.x-e.x, dy = p.y-e.y, d = Math.hypot(dx,dy) || 1;
      if (d < 170) { x += dx/d*(170-d)*2; y += dy/d*(170-d)*2; }
    }
    const length = Math.hypot(x,y) || 1;
    return { x:x/length, y:y/length, fire:false, dash:false };
  }
  if (!target) return { x: Math.cos(w.time), y: Math.sin(w.time), fire: false };
  let best, cost = Infinity;
  for (let i = 0; i < 33; i++) {
    const a = i / 32 * Math.PI * 2, x = i === 32 ? 0 : Math.cos(a), y = i === 32 ? 0 : Math.sin(a);
    const horizon = 0.07 + variant * 0.012;
    const nx = p.x+x*speed*horizon, ny = p.y+y*speed*horizon;
    let c = Math.hypot(nx-target.x,ny-target.y);
    if (nx < 70 || nx > 1210 || ny < 150 || ny > 600) c += 1000;
    for (const e of threats) {
      const vx = e.vx ?? (e.x-e.px)*60, vy = e.vy ?? (e.y-e.py)*60;
      for (const t of [horizon, horizon*2]) {
        const d = Math.hypot(p.x+x*speed*t-e.x-vx*t,p.y+y*speed*t-e.y-vy*t)-p.r-e.r;
        c += Math.pow(Math.max(0, 7 + variant * 0.8 - d),2)*25;
      }
    }
    if (c < cost) { cost=c; best={x,y,fire:false,dash:false,nova:false}; }
  }
  return best;
}
