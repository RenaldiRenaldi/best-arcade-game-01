// Arena geometry and immutable balance. All gameplay uses 1280 × 720 world units.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const LIFE_CAP = 4;
export const DRAFT_LAYOUT = { x:100, y:234, width:344, height:190, gap:24 };
export const ARENA = { left: 46, right: 1234, top: 126, bottom: 628 };
export const CORE = { x: 640, y: 377 };
export const COLORS = {
  void: '#070a1e', panel: '#10162e', gold: '#ffd88a', cream: '#fff0ca',
  cyan: '#65edff', pink: '#ff64b4', orange: '#ffa05c', green: '#88ffbc',
  purple: '#b58aff', red: '#ff6a7d', muted: '#8b9bbd', ink: '#0d132b',
};
export const FEATURES = '12 ENEMIES · 7 WEAPONS · 16 UPGRADES · 5 TITANS · BOUNTIES · ×16 CHAINS';
export const RULE = 'SHOOT ONE SHARD — ITS BLAST CHAINS TO THE NEXT';
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const TAU = Math.PI * 2;
export const formatScore = value => Math.max(0, Math.floor(value)).toLocaleString('en-US');
export function segmentDistance(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
