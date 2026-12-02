// Coins buy one of each consumable per draft; spending never touches score.
import { LIFE_CAP } from './config.js';
import { announce, impact, notice } from './feel.js';
export const SHOP_LAYOUT = { x: 88, y: 480, width: 208, height: 116, gap: 16 };
export const SHOP = [
  { id: 'bomb', name: 'BOMB', price: 15, detail: 'First foes explode', color: '#ffad69' },
  { id: 'shield', name: 'SHIELD', price: 15, detail: 'Next hit blocked', color: '#88ffbc' },
  { id: 'slow', name: 'SLOW-TIME', price: 40, detail: 'Foes + shots / 5s', color: '#bfa5ff' },
  { id: 'magnet', name: 'MAGNET', price: 75, detail: 'Pull gold all wave', color: '#e5c394' },
  { id: 'life', name: 'EXTRA LIFE', price: 150, detail: '+1 heart / cap ' + LIFE_CAP, color: '#ffd88a' },
];
// Early drops are unchanged; later coins use exact fractional carry, never random loss.
export function dropCoins(world,amount) {
  const rate=world.wave<=2?1:world.wave<=5?.2:.1;
  world.coinFraction+=amount*rate;
  const paid=Math.floor(world.coinFraction+1e-9);world.coinFraction-=paid;
  world.coins+=paid;world.stats.coinsEarned+=paid;return paid;
}
export function createShop() {
  return { bought: [], pending: [], history: [], bombArmed: false, slowTime: 0, magnetWave: 0 };
}
export function shopStatus(world, index) {
  const item = SHOP[index];
  if (!item) return 'UNAVAILABLE';
  if (item.id === 'life' && world.player.lives >= LIFE_CAP) return 'MAX LIFE';
  if (world.shop.bought.includes(item.id)) return item.id === 'life' ? 'HEALED' : 'QUEUED';
  if (world.coins < item.price) return 'NEED COINS';
  return 'BUY';
}
export function buyItem(world, index) {
  if (world.mode !== 'draft' || world.draftAge < 0.25 || shopStatus(world, index) !== 'BUY') return false;
  const item = SHOP[index];
  world.coins -= item.price; world.stats.coinsSpent += item.price;
  world.shop.bought.push(item.id);
  if (item.id === 'life') {
    world.player.lives = Math.min(LIFE_CAP, world.player.lives + 1);
  } else world.shop.pending.push(item.id);
  world.shop.history.push({ wave: world.wave, item: item.id, price: item.price, balance: world.coins });
  world.audio.effect('draft'); return true;
}
export function applyShop(world) {
  const pending = world.shop.pending;
  world.shop.bombArmed = pending.includes('bomb');
  world.shop.slowTime = pending.includes('slow') ? 5 : 0;
  world.shop.magnetWave = pending.includes('magnet') ? world.wave : 0;
  if (pending.includes('shield')) world.player.shield = Math.max(1, world.player.shield);
  world.shop.pending = [];
  if (pending.length) notice(world, 'SHOP GEAR ACTIVE', '#ffd88a');
}
export function updateShop(world, dt) {
  world.shop.slowTime = Math.max(0, world.shop.slowTime - dt);
  // Prime at wave start; wait for the first live arrivals instead of bombing an empty arena.
  if (world.shop.bombArmed && world.enemies.some(e => !e.dead && e.warning <= 0)) {
    world.shop.bombArmed = false;
    const victims = world.enemies.filter(e => !e.dead && e.warning <= 0);
    for (const enemy of victims) world.damageEnemy(enemy, enemy.hp + 1, 'bomb');
    world.hostile = []; impact(world, 12); world.audio.effect('nova');
    if (!world.feel.banner.startsWith('STAGE ') || world.feel.bannerTime <= 0) announce(world, 'BOMB', 'FIRST ARRIVALS DETONATED', 1.1);
  }
}
