// Sixteen stackable upgrades. The three-card draft uses a separate seeded stream.
import { clamp } from './config.js';
import { announce, clearCombatText } from './feel.js';
export const UPGRADES = [
  { id: 'rapid', name: 'RAPID FIRE', tag: 'OFFENSE', icon: '»', color: '#ffd88a', description: 'Fire 25% faster.', detail: 'More first strikes.', max: 4 },
  { id: 'twin', name: 'TWIN SHOT', tag: 'OFFENSE', icon: 'Ⅱ', color: '#f4c2a0', description: '+1 projectile per volley.', detail: 'Start more chains.', max: 3 },
  { id: 'dash', name: 'DASH CHARGE', tag: 'MOBILITY', icon: '↗', color: '#ffd88a', description: '+1 dash. Recharge 15% faster.', detail: 'Escape into attack.', max: 2 },
  { id: 'magnet', name: 'MAGNET', tag: 'UTILITY', icon: '∩', color: '#dfb988', description: 'Gold pull range +220px.', detail: 'Gold feeds your NOVA.', max: 2 },
  { id: 'shield', name: 'SHIELD', tag: 'DEFENSE', icon: '◇', color: '#88ffbc', description: 'Absorb one hit each wave.', detail: 'Renew each wave.', max: 1 },
  { id: 'radius', name: 'CHAIN RADIUS', tag: 'CHAINCRAFT', icon: '◎', color: '#ffd88a', description: '+40% detonation reach.', detail: 'Reach the next shard.', max: 3 },
  { id: 'graze', name: 'GRAZE WINDOW', tag: 'RISK / REWARD', icon: '≈', color: '#f4c2a0', description: 'Build risk 50% faster.', detail: 'Near-misses pay.', max: 3 },
  { id: 'nova', name: 'NOVA CHARGE', tag: 'UTILITY', icon: '✳', color: '#dfb988', description: 'NOVA charges 35% faster.', detail: 'A clear sky costs score.', max: 3 },
  { id: 'swift', name: 'SWIFT', tag: 'MOBILITY', icon: '↠', color: '#88ffbc', description: '+15% movement speed.', detail: 'Thread the gap.', max: 3 },
  { id: 'piercing', name: 'PIERCING', tag: 'OFFENSE', icon: '→', color: '#ffd88a', description: 'Shots pass through +1 enemy.', detail: 'Pierce the swarm.', max: 3 },
  { id: 'echo', name: 'CHAIN ECHO', tag: 'CHAINCRAFT', icon: '∞', color: '#f4c2a0', description: 'Every blast echoes after 0.4s.', detail: 'Catch the survivors.', max: 1 },
  { id: 'blessing', name: 'CORE BLESSING', tag: 'DEFENSE', icon: '+', color: '#ffd88a', description: 'Capacity +1 (cap 4). Heal 1.', detail: 'At cap: heal one instead.', max: 2 },
  { id:'lightning', name:'CHAIN LIGHTNING', tag:'CHAINCRAFT', icon:'↯', color:'#ffd88a', description:'Blast jumps to one far shard.', detail:'One extra target per blast.', max:1 },
  { id:'wind', name:'SECOND WIND', tag:'DEFENSE', icon:'↺', color:'#88ffbc', description:'Revive once with 1 heart.', detail:'One return per run.', max:1 },
  { id:'greed', name:'GREED', tag:'UTILITY', icon:'$', color:'#ffd88a', description:'Earn 50% more kill coins.', detail:'Fractional coins carry over.', max:1 },
  { id:'overdrive', name:'OVERDRIVE', tag:'RISK / REWARD', icon:'!', color:'#ffa05c', description:'Double NOVA gain at 1 life.', detail:'Danger feeds the light.', max:1 },
];
export function draftUpgrades(world) {
  clearCombatText(world);
  world.shop.bought = [];
  let pool = UPGRADES.filter(upgrade => world.mods[upgrade.id] < upgrade.max);
  if (pool.length < 3) {
    const recycled = UPGRADES.filter(upgrade => !pool.some(item => item.id === upgrade.id)).map(upgrade => ({
      ...upgrade, recycled: true, description: 'Max rank. Restore 20 NOVA charge.', detail: 'Light for the next wave.',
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
  if ((world.wave - 1) % 5 !== 0) announce(world, 'WAVE ' + String(world.wave).padStart(2, '0'), upgrade.name + ' INSTALLED', 1.9);
  return true;
}
