// Twelve stackable upgrades. The three-card draft uses a separate seeded stream.
import { clamp } from './config.js';
import { announce, clearCombatText } from './feel.js';
export const UPGRADES = [
  { id: 'rapid', name: 'RAPID FIRE', tag: 'OFFENSE', icon: '»', color: '#65edff', description: 'Fire 25% faster.', detail: 'More sparks. More first strikes.', max: 4 },
  { id: 'twin', name: 'TWIN SHOT', tag: 'OFFENSE', icon: 'Ⅱ', color: '#ff91ce', description: '+1 projectile per volley.', detail: 'A second chance to start a chain.', max: 3 },
  { id: 'dash', name: 'DASH CHARGE', tag: 'MOBILITY', icon: '↗', color: '#65edff', description: '+1 dash. Recharge 15% faster.', detail: 'Turn a narrow escape into an attack.', max: 2 },
  { id: 'magnet', name: 'MAGNET', tag: 'UTILITY', icon: '∩', color: '#b58aff', description: 'Pull stardust from 220px away.', detail: 'Stardust adds score and NOVA charge.', max: 2 },
  { id: 'shield', name: 'SHIELD', tag: 'DEFENSE', icon: '◇', color: '#88ffbc', description: 'Absorb one hit each wave.', detail: 'A little courage, renewed every wave.', max: 1 },
  { id: 'radius', name: 'CHAIN RADIUS', tag: 'CHAINCRAFT', icon: '◎', color: '#ffd88a', description: '+40% detonation reach.', detail: 'A wider blast. A longer chain.', max: 3 },
  { id: 'graze', name: 'GRAZE WINDOW', tag: 'RISK / REWARD', icon: '≈', color: '#ff91ce', description: 'Grazes build multiplier 50% faster.', detail: 'Fly close. Every near-miss pays.', max: 3 },
  { id: 'nova', name: 'NOVA CHARGE', tag: 'UTILITY', icon: '✳', color: '#b58aff', description: 'Chains charge NOVA 35% faster.', detail: 'Trade half the score for a clear sky.', max: 3 },
  { id: 'swift', name: 'SWIFT', tag: 'MOBILITY', icon: '↠', color: '#88ffbc', description: '+15% movement speed.', detail: 'Thread the gap before it closes.', max: 3 },
  { id: 'piercing', name: 'PIERCING', tag: 'OFFENSE', icon: '→', color: '#ffd88a', description: 'Shots pass through +1 enemy.', detail: 'Find a line through the swarm.', max: 3 },
  { id: 'echo', name: 'CHAIN ECHO', tag: 'CHAINCRAFT', icon: '∞', color: '#ff91ce', description: 'Every blast echoes after 0.4s.', detail: 'Catch the shards the first blast missed.', max: 1 },
  { id: 'blessing', name: 'CORE BLESSING', tag: 'DEFENSE', icon: '+', color: '#ffd88a', description: 'Add a heart (cap 4). Heal one.', detail: 'The last star gives a little back.', max: 2 },
];
export function draftUpgrades(world) {
  clearCombatText(world);
  world.shop.bought = [];
  let pool = UPGRADES.filter(upgrade => world.mods[upgrade.id] < upgrade.max);
  if (pool.length < 3) {
    const recycled = UPGRADES.filter(upgrade => !pool.some(item => item.id === upgrade.id)).map(upgrade => ({
      ...upgrade, recycled: true, description: 'Max rank. Restore 20 NOVA charge.', detail: 'A little light for the next wave.',
    }));
    pool = pool.concat(recycled);
  }
  const cards = [];
  for (let i = 0; i < 3; i++) { const index = world.draftRng.int(0, pool.length - 1); cards.push(pool.splice(index, 1)[0]); }
  world.draft = cards; world.draftAge = 0; world.mode = 'draft'; world.audio.effect('draft');
}
export function chooseUpgrade(world, index) {
  if (world.mode !== 'draft' || world.draftAge < 0.25 || !world.draft[index]) return false;
  const upgrade = world.draft[index];
  if (upgrade.recycled) world.nova = Math.min(100, world.nova + 20);
  else {
    world.mods[upgrade.id]++;
    if (upgrade.id === 'blessing') { world.player.maxLives = clamp(world.player.maxLives + 1, 3, 4); world.player.lives = Math.min(world.player.maxLives, world.player.lives + 1); }
    if (upgrade.id === 'dash') world.player.dashes = 1 + world.mods.dash;
    if (upgrade.id === 'shield') world.player.shield = 1;
  }
  world.history.push({ wave: world.wave, upgrade: upgrade.name + (upgrade.recycled ? ' / RECYCLED' : '') });
  world.mode = 'playing'; world.wave++;
  world.beginWave();
  announce(world, 'WAVE ' + String(world.wave).padStart(2, '0'), upgrade.name + ' INSTALLED', 1.9);
  return true;
}
