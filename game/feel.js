// Combat feedback is transient and cannot affect collision or scoring.
export function createFeel() {
  return { shake: 0, flash: 0, hitFlash: 0, slow: 0, banner: '', sub: '', bannerTime: 0,
    chainTime: 0, chainDepth: 0, lastChainX: 0, lastChainY: 0, notices: [] };
}
export function announce(world, title, subtitle = '', duration = 2.5) {
  Object.assign(world.feel, { banner: title, sub: subtitle, bannerTime: duration });
}
export function clearCombatText(world) {
  world.labels.length = 0;
  Object.assign(world.feel, { chainTime: 0, chainDepth: 0, banner: '', sub: '', bannerTime: 0, notices: [] });
}
export function impact(world, strength = 4, hit = false) {
  world.feel.shake = Math.max(world.feel.shake, strength);
  world.feel.flash = Math.max(world.feel.flash, strength * 0.012);
  if (hit) world.feel.hitFlash = 0.65;
}
export function notice(world, text, color = '#ffd88a') {
  world.feel.notices.unshift({ text, color, life: 2.8 });
  world.feel.notices.length = Math.min(3, world.feel.notices.length);
}
export function updateFeel(world, dt) {
  const f = world.feel;
  for (const key of ['flash', 'hitFlash', 'slow', 'bannerTime', 'chainTime']) f[key] = Math.max(0, f[key] - dt);
  f.shake = Math.max(0, f.shake - dt * 32);
  for (const n of f.notices) n.life -= dt;
  f.notices = f.notices.filter(n => n.life > 0);
}
