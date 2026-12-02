// Behavioral checks for the risk/reward rules, swept hits and endless progression.
import assert from 'node:assert/strict';
import { visibleCombatLabels } from '../game/render.js';
import { LIFE_CAP } from '../game/config.js';
import { createWorld, startRun, stepWorld, dash, nova, continueLoop } from '../game/world.js';
import { spawnEnemy, ENEMY_TYPES } from '../game/enemies.js';
import { playerShot, enemyShot } from '../game/shots.js';
import { fireWeapon, WEAPONS } from '../game/weapons.js';
import { UPGRADES, draftUpgrades, chooseUpgrade } from '../game/upgrades.js';
import { spawnTitan, updateTitan, TITANS } from '../game/bosses.js';
import { randomStream } from '../game/random.js';
import { floatText, updateParticles } from '../game/particles.js';
import { stageFor, stageType } from '../game/stages.js';
import { SHOP, buyItem, applyShop, shopStatus, dropCoins } from '../game/shop.js';
const sound = { effect() {}, unlock() {} };
function arena(seed = 1729) {
  const w = createWorld(sound, seed); w.mode = 'playing'; w.player.invulnerable = 0;
  w.spawnQueue = [{ at: 100000, type: 0, x: 100, y: 100 }];
  return w;
}
function advance(w, frames, controls = {}) { for (let i = 0; i < frames; i++) stepWorld(w, 1 / 60, controls); }
const checks = [];
function check(name, fn) { fn(); checks.push(name); }
check('Seeded simulation repeats independently of visual randomness', () => {
  function run() {
    const w = createWorld(sound, 9191); startRun(w);
    for (let i = 0; i < 720; i++) { stepWorld(w, 1 / 60, { x: Math.sin(i * 0.03), y: Math.cos(i * 0.02), fire: true, aim: { x: 250, y: 280 }, dash: i === 100 }); }
    return JSON.stringify({ score: w.score, kills: w.stats.kills, lives: w.player.lives, enemies: w.enemies.map(e => [e.id, e.type, e.x, e.y, e.hp]), rng: w.rng.state });
  }
  assert.equal(run(), run());
  const a = randomStream(42), b = randomStream(42); for (let i = 0; i < 100; i++) assert.equal(a.next(), b.next());
});
check('The first real shot demonstrates a connected seven-shard opening chain', () => {
  for (const seed of [1729, 42, 0x1a6e2026]) {
    const w = createWorld(sound, seed); startRun(w);
    const opening = w.spawnQueue.slice(0, 7);
    assert.equal(new Set(opening.map(e => e.at)).size, 1);
    for (const e of opening) assert.ok(opening.some(other => e !== other && Math.hypot(e.x-other.x,e.y-other.y) < 75));
    advance(w, 100); assert.equal(w.enemies.length, 7);
    assert.ok(w.enemies.every(e => e.warning <= 0));
    const target = w.enemies.reduce((best,e) => Math.hypot(e.x-w.player.x,e.y-w.player.y) < Math.hypot(best.x-w.player.x,best.y-w.player.y) ? e : best);
    stepWorld(w, 1/60, { fire:true, aim:{x:target.x,y:target.y} });
    let linksSeen = 0;
    for (let i=0;i<60;i++) { stepWorld(w,1/60,{}); linksSeen = Math.max(linksSeen,w.links.length); }
    assert.equal(w.stats.shots, 1); assert.equal(w.stats.kills, 7);
    assert.equal(w.chainHits, 7); assert.ok(linksSeen >= 1); assert.equal(w.player.lives, 3);
  }
});
check('One detonation propagates to thirteen clustered enemies', () => {
  const w = arena(); w.player.x = 70; w.player.y = 600;
  const first = spawnEnemy(w, 0, 270, 300, { instant: true, speed: 0 });
  for (let i = 1; i < 13; i++) spawnEnemy(w, 0, 270 + i * 53, 300, { instant: true, speed: 0 });
  w.damageEnemy(first, 1, 'shot'); advance(w, 180);
  assert.equal(w.stats.maxHits, 13); assert.equal(w.chainHits, 13); assert.equal(w.stats.kills, 13); assert.equal(w.stats.maxChain, 13); assert.ok(w.stats.scoreFromChains > 7000);
  for (let i = 0; i < 8; i++) {
    const e = spawnEnemy(w, 0, 1100, 180, { instant: true, speed: 0 }); w.damageEnemy(e, 1);
  }
  assert.equal(w.chainHits, 21); assert.equal(w.combo, 16); assert.equal(w.stats.maxHits, 21);
  advance(w, 181); assert.equal(w.chainHits, 0); assert.equal(w.combo, 0);
});
check('Dash detonates a crossed shard and prevents contact damage', () => {
  const w = arena(); spawnEnemy(w, 0, 705, 475, { instant: true, speed: 0 });
  dash(w, { x: 1, y: 0 }); advance(w, 6, { x: 1 });
  assert.equal(w.stats.dashKills, 1); assert.equal(w.player.lives, 3); assert.equal(w.player.dashes, 0);
});
check('A grazed bullet pays once; four distinct grazes raise risk', () => {
  const w = arena();
  for (let i = 0; i < 4; i++) {
    enemyShot(w, { x: w.player.x + 34, y: w.player.y }, 0, 0, 5);
    advance(w, 1); advance(w, 2); w.hostile = [];
  }
  assert.equal(w.stats.grazes, 4); assert.equal(w.multiplier, 2); assert.equal(w.player.lives, 3);
  for (let i = 0; i < 40; i++) { w.hostile = []; enemyShot(w, { x: w.player.x + 34, y: w.player.y }, 0, 0, 5); advance(w, 1); }
  assert.equal(w.multiplier, 8);
});
check('A hit resets risk and grants a real cooldown; fatal hit names its cause', () => {
  const w = arena(); w.multiplier = 6;
  w.hit('SNIPER BOLT', { x: 300, y: 200 }); w.hit('SECOND BOLT', {});
  assert.equal(w.player.lives, 2); assert.equal(w.multiplier, 1);
  w.player.invulnerable = 0; w.hit('ORBITER ORB', {});
  w.labels.push({ text: 'old award' }); w.feel.chainTime = 1; w.feel.chainDepth = 16;
  w.player.invulnerable = 0; w.hit('HOLLOW STAR BURST', {});
  assert.equal(w.labels.length, 0); assert.equal(w.feel.chainTime, 0); assert.equal(w.feel.chainDepth, 0);
  assert.equal(w.mode, 'over'); assert.equal(w.player.lives, 0); assert.equal(w.cause, 'HOLLOW STAR BURST'); assert.equal(w.chainHits, 0);
});
check('NOVA pays half score, removes bullets and damages a Titan', () => {
  const w = arena(); spawnEnemy(w, 0, 200, 250, { instant: true, speed: 0 });
  w.nova = 100; enemyShot(w, { x: 100, y: 100 }, 0, 100);
  assert.equal(nova(w), true); assert.equal(w.score, 50); assert.equal(w.hostile.length, 0); assert.equal(w.stats.novaKills, 1);
  w.wave = 5; spawnTitan(w); w.boss.warning = 0; const hp = w.boss.hp; w.nova = 100; nova(w);
  assert.equal(w.boss.hp, hp - 30); assert.ok(w.player.invulnerable >= 1);
});
check('Swept projectile collision catches a shard crossed in one step', () => {
  const w = arena(); w.player.x = 100; w.player.y = 300;
  spawnEnemy(w, 0, 210, 300, { instant: true, speed: 0 });
  playerShot(w, 0, { speed: 18000 }); advance(w, 1);
  assert.equal(w.stats.kills, 1);
});
check('All seven weapons produce their distinct attacks', () => {
  for (let weapon = 0; weapon < 7; weapon++) {
    const w = arena(); w.player.weapon = weapon; w.aim = { x: 1000, y: 475 };
    fireWeapon(w, 1 / 60, true);
    assert.equal(w.shots.length, weapon === 1 || weapon===5 ? 3 : 1);
    if (weapon === 2 || weapon === 4) assert.equal(w.shots[0].pierce, weapon === 2 ? 12 : 8);
    if (weapon === 3) assert.ok(w.particles.some(p => p.color === '#88ffbc'));
  }
});
check('Drafts offer three unique upgrades, respect max ranks and continue', () => {
  const w = arena();
  for (let i = 0; i < 30; i++) floatText(w, 640, 300, '+1,000', '#fff', 24);
  assert.ok(w.labels.length > 0 && w.labels.length < 30);
  for (let frame = 0; frame < 55; frame++) {
    for (const a of w.labels) for (const b of w.labels) if (a !== b) assert.ok(Math.abs(a.x-b.x) >= (a.width+b.width)/2 || Math.abs(a.y-b.y) >= (a.size+b.size)/2+12);
    updateParticles(w, 1/60);
    if (frame % 4 === 0) floatText(w, 340, 185, '+8,400', '#fff', 24);
  }
  w.feel.chainTime = 1; w.feel.chainDepth = 16;
  draftUpgrades(w);
  assert.equal(w.labels.length, 0); assert.equal(w.feel.chainTime, 0); assert.equal(w.feel.chainDepth, 0);
  assert.equal(new Set(w.draft.map(c => c.id)).size, 3);
  assert.equal(chooseUpgrade(w, 0), false);
  w.draftAge = 1; const id = w.draft[0].id; assert.equal(chooseUpgrade(w, 0), true);
  assert.equal(w.wave, 2); assert.equal(w.mods[id], 1);
  for (const u of UPGRADES) w.mods[u.id] = u.max;
  draftUpgrades(w); w.draftAge = 1; w.nova = 0; const capped = { ...w.mods };
  assert.ok(w.draft.every(c => c.recycled)); chooseUpgrade(w, 0);
  assert.deepEqual(w.mods, capped); assert.equal(w.nova, 20);
});
check('All five Titans rotate through waves 5–25 and repeat at 30 with live patterns', () => {
  for (const [wave, name] of [[5, 'HOLLOW STAR'], [10, 'THE MAW'], [15, 'VOID KING'], [20, 'CINDER WHEEL'], [25,'ECLIPSE CHOIR'], [30,'HOLLOW STAR']]) {
    const w = arena(); w.wave = wave; spawnTitan(w); w.boss.warning = 0;
    assert.equal(w.boss.name, name); const hp = w.boss.hp;
    for (let i = 0; i < 180; i++) { w.time += 1 / 60; updateTitan(w, 1 / 60); }
    assert.ok(w.hostile.length > 0); w.damageEnemy(w.boss, hp + 1, 'shot'); assert.equal(w.stats.titans, 1);
  }
});
check('A loop victory continues through the ordinary upgrade draft', () => {
  const w = arena(); w.wave = 10; w.mode = 'victory'; continueLoop(w);
  assert.equal(w.mode, 'draft'); w.draftAge = 1; chooseUpgrade(w, 0);
  assert.equal(w.wave, 11); assert.equal(w.mode, 'playing'); assert.equal(w.combo, 0);
  assert.equal(w.comboTime, 0); assert.ok(w.spawnQueue.length > 0);
});
check('Coins use capped chain depth; pickups pay two separately from score', () => {
  const w = arena();
  for (let i = 0; i < 16; i++) w.damageEnemy(spawnEnemy(w, 0, 100, 180, { instant: true, speed: 0 }), 1);
  assert.equal(w.coins, 44); assert.equal(w.stats.coinsEarned, 44);
  w.pickups = [{ x: w.player.x, y: w.player.y, vx: 0, vy: 0, life: 1 }];
  const score = w.score; advance(w, 1);
  assert.equal(w.coins, 46); assert.equal(w.score, score + 25);
});
check('A cleared wave pays five coins once, including time spent in its draft', () => {
  const w = arena(); w.spawnQueue = []; w.waveClearTime = 0; advance(w, 80);
  assert.equal(w.mode, 'draft'); assert.equal(w.coins, 5);
  advance(w, 120); assert.equal(w.coins, 5); assert.equal(w.stats.coinsEarned, 5);
});
check('Shop rejects insufficient funds and duplicates; spending preserves score', () => {
  const w = arena(); draftUpgrades(w); w.draftAge = 1; w.coins = 9; w.score = 1234;
  assert.equal(buyItem(w, 0), false); assert.equal(w.coins, 9);
  w.coins = 15; assert.equal(buyItem(w, 0), true); assert.equal(w.coins, 0);
  w.coins = 100; assert.equal(buyItem(w, 0), false); assert.equal(w.coins, 100);
  assert.equal(w.score, 1234); assert.equal(w.stats.coinsSpent, 15);
  assert.equal(buyItem(w, -1), false); assert.equal(buyItem(w, 10), false);
  assert.deepEqual(SHOP.map(item => item.price), [15, 15, 40, 75, 150]);
});
check('Extra life applies now, is bought only once and is blocked at four hearts', () => {
  const w = arena(); draftUpgrades(w); w.draftAge = 1; w.coins = 300;
  assert.equal(buyItem(w, 4), true); assert.equal(w.player.lives, 4); assert.equal(w.player.maxLives, 4);
  assert.equal(w.coins, 150); assert.equal(shopStatus(w, 4), 'MAX LIFE');
  assert.equal(buyItem(w, 4), false); assert.equal(w.coins, 150);
  w.player.lives = 3; assert.equal(buyItem(w, 4), false);
});
check('Purchased shield survives wave boundaries until one hit consumes it', () => {
  const w = arena(); draftUpgrades(w); w.draftAge = 1; w.coins = 15; buyItem(w, 1);
  assert.equal(w.player.shield, 0); chooseUpgrade(w, w.draft.findIndex(card => card.id !== 'shield'));
  assert.equal(w.player.shield, 1); w.beginWave(); assert.equal(w.player.shield, 1);
  w.player.invulnerable = 0; const lives = w.player.lives; w.hit('TEST', {});
  assert.equal(w.player.shield, 0); assert.equal(w.player.lives, lives);
});
check('Bomb arms for first arrivals, detonates once and removes hostile bullets', () => {
  const w = arena(); w.shop.pending = ['bomb']; applyShop(w); advance(w, 1);
  assert.equal(w.shop.bombArmed, true);
  const a = spawnEnemy(w, 0, 150, 180, { instant: true, speed: 0 });
  const b = spawnEnemy(w, 5, 1100, 180, { instant: true, speed: 0, child: true });
  enemyShot(w, { x: 100, y: 200 }, 0, 100); advance(w, 1);
  assert.ok(a.dead && b.dead); assert.equal(w.shop.bombArmed, false); assert.equal(w.hostile.length, 0);
  assert.equal(w.shop.pending.length, 0);
  const c = spawnEnemy(w, 0, 1000, 560, { instant: true, speed: 0 }); advance(w, 1); assert.equal(c.dead, false);
});
check('Slow-time halves enemy and hostile motion for five seconds, never player motion', () => {
  const a = arena(), b = arena(); a.shop.pending = ['slow']; applyShop(a);
  const ea = spawnEnemy(a, 0, 100, 300, { instant: true }), eb = spawnEnemy(b, 0, 100, 300, { instant: true });
  enemyShot(a, { x: 120, y: 200 }, 0, 120); enemyShot(b, { x: 120, y: 200 }, 0, 120);
  advance(a, 1, {x:1}); advance(b, 1, {x:1});
  assert.ok(Math.abs((ea.x-100)*2-(eb.x-100)) < 1e-8);
  assert.ok(Math.abs((a.hostile[0].x-120)*2-(b.hostile[0].x-120)) < 1e-8);
  assert.equal(a.player.x, b.player.x);
  a.enemies = []; a.hostile = []; advance(a, 300); assert.equal(a.shop.slowTime, 0);
});
check('Shop magnet attracts distant pickups and expires at the next wave', () => {
  const a = arena(), b = arena();
  for (const w of [a,b]) w.pickups = [{ x: 100, y: 180, vx: 0, vy: 0, life: 14 }];
  a.shop.pending = ['magnet']; applyShop(a); advance(a, 60); advance(b, 60);
  assert.ok(a.pickups[0].x > b.pickups[0].x + 100);
  a.wave++; a.beginWave(); assert.equal(a.shop.magnetWave, 0);
});
check('Stage boundaries, banners and baseline enemy attributes stay authoritative', () => {
  for (const [wave,number,name,count,speed] of [[1,1,'EMBER WAKE',1,1],[6,2,'GOLDEN DEEP',1.25,1.1],[11,3,'PALE THRONE',1.5,1.2]]) {
    const stage=stageFor(wave); assert.equal(stage.number,number); assert.equal(stage.name,name);
    assert.equal(stage.count,count); assert.equal(stage.speed,speed);
    const w=arena(); w.wave=wave; w.beginWave();
    assert.match(w.feel.banner,new RegExp('STAGE '+number));
    const e=spawnEnemy(w,0,100,200,{instant:true}); assert.equal(e.hp,1); assert.equal(e.r,18); assert.equal(e.stageSpeed,speed);
    assert.equal(w.spawnQueue.length,Math.ceil(((wave===1?14:20+((wave-1)%10)*3)+Math.floor((wave-1)/10)*4)*count));
  }
});
check('Stage clear awards a single explicit score bonus and twenty extra coins', () => {
  for(const wave of [5,10,15,20]) {
    const w=arena(); w.wave=wave; w.spawnQueue=[]; w.waveClearTime=0; advance(w,80);
    const stage=stageFor(wave); assert.equal(w.coins,25); assert.equal(w.stats.coinsEarned,25);
    assert.equal(w.score,1000*wave+5000*stage.number); assert.equal(w.stageClear.name,stage.name);
    advance(w,120); assert.equal(w.coins,25);
  }
});
check('Endless stages compound count and speed and cycle ambient palettes', () => {
  for(let number=4;number<=9;number++) {
    const stage=stageFor((number-1)*5+1), prior=stageFor((number-2)*5+1);
    assert.equal(stage.name,'ENDLESS'); assert.ok(Math.abs(stage.count/prior.count-1.1)<1e-10);
    assert.ok(Math.abs(stage.speed/prior.speed-1.05)<1e-10);
    assert.equal(stage.center,stageFor((number-4)*5+1).center);
  }
});
check('Stage composition grows tougher and formations tighten without moving the opening', () => {
  const means=[];
  for(const wave of [5,6,11]) {
    const stage=stageFor(wave), rng=randomStream(1729); let total=0;
    for(let i=0;i<10000;i++) total+=stageType(rng,stage,7);
    means.push(total/10000);
  }
  assert.ok(means[0]<means[1] && means[1]<means[2]);
  assert.ok(stageFor(1).tightness>stageFor(6).tightness && stageFor(6).tightness>stageFor(11).tightness);
  const w=arena();w.wave=5;draftUpgrades(w);w.draftAge=1;chooseUpgrade(w,0);
  assert.match(w.feel.banner,/STAGE 2/);assert.equal(w.stageClear,null);
});
check('Advertised content counts match the actual playable systems',()=>{
  assert.equal(ENEMY_TYPES.length,12);assert.equal(WEAPONS.length,7);assert.equal(UPGRADES.length,16);assert.equal(TITANS.length,5);
  for(const wave of [1,6,11,20,25]) {const w=arena();w.wave=wave;w.beginWave();assert.equal(w.spawnQueue.filter(e=>e.bounty).length,1);}
});
check('Stalker reveals nearby, Bulwark front armor resists direct fire, Swarmers arrive in sixes',()=>{
  const w=arena(),s=spawnEnemy(w,8,100,180,{instant:true});advance(w,1);assert.equal(s.visibility,.3);
  s.x=w.player.x+100;s.y=w.player.y;advance(w,1);assert.equal(s.visibility,1);
  const b=spawnEnemy(w,9,700,475,{instant:true,speed:0});b.facing=Math.PI;w.damageEnemy(b,1);assert.ok(Math.abs(b.hp-2.8)<1e-8);
  b.facing=0;w.damageEnemy(b,1);assert.ok(Math.abs(b.hp-1.8)<1e-8);w.damageEnemy(b,3.5,'chain');assert.equal(b.dead,true);
  const pack=arena();spawnEnemy(pack,10,500,300);assert.equal(pack.enemies.length,6);assert.ok(pack.enemies.every(e=>e.type===10));
});
check('Mirror splits on direct kills but not chain kills; its children never split again',()=>{
  for(const source of ['shot','chain']) {
    const w=arena(),e=spawnEnemy(w,11,400,300,{instant:true});w.damageEnemy(e,2,source);
    assert.equal(w.enemies.filter(e=>!e.dead).length,source==='shot'?2:0);
    for(const child of w.enemies.filter(e=>!e.dead)) {child.warning=0;w.damageEnemy(child,10,'shot');}
    assert.equal(w.enemies.filter(e=>!e.dead).length,0);
  }
});
check('Frost really slows targets and Vortex pulls nearby shards without moving bosses',()=>{
  const w=arena();w.player.weapon=5;w.aim={x:1000,y:475};
  const e=spawnEnemy(w,4,720,475,{instant:true,speed:0});fireWeapon(w,1/60,true);advance(w,8);
  assert.ok(e.chilledUntil>w.time);assert.ok(e.hp<3);
  const v=arena(),n=spawnEnemy(v,0,720,520,{instant:true,speed:0});v.wave=5;spawnTitan(v);const bx=v.boss.x;
  playerShot(v,0,{kind:'vortex',speed:1,damage:0});const before=n.y;advance(v,1);assert.ok(n.y<before);assert.equal(v.boss.x,bx);
});
check('Lightning jumps one extra distant target and Greed pays exact fractional kill income',()=>{
  const w=arena();w.mods.lightning=1;const first=spawnEnemy(w,0,200,300,{instant:true,speed:0});
  const far=spawnEnemy(w,0,390,300,{instant:true,speed:0});w.damageEnemy(first,1);advance(w,60);assert.equal(far.dead,true);
  const g=arena();g.mods.greed=1;
  for(let i=0;i<2;i++) {g.comboTime=0;g.damageEnemy(spawnEnemy(g,0,200+i*500,200,{instant:true,speed:0}),1);}
  assert.equal(g.coins,3);assert.equal(g.coinFraction,0);
});
check('Second Wind revives only once; Overdrive doubles NOVA gain only at one life',()=>{
  const w=arena();w.mods.wind=1;w.player.lives=1;w.hit('TEST',{});assert.equal(w.player.lives,1);assert.equal(w.windUsed,true);assert.equal(w.mode,'playing');
  w.player.invulnerable=0;w.hit('FINAL',{});assert.equal(w.mode,'over');
  const a=arena(),b=arena();b.mods.overdrive=1;b.player.lives=1;
  for(const x of [a,b]) x.damageEnemy(spawnEnemy(x,0,200,200,{instant:true}),1);
  assert.ok(Math.abs(b.nova-2*a.nova)<1e-9);
});
check('Risk notices never display a stale multiplier, including decay and damage',()=>{
  const w=arena();for(let i=0;i<12;i++) w.graze({x:200,y:200});
  assert.equal(w.multiplier,4);assert.equal(w.feel.notices.filter(n=>n.text.startsWith('RISK')).length,1);
  assert.ok(w.feel.notices.find(n=>n.text==='RISK MULTIPLIER ×4'));
  w.grazeDecay=0;advance(w,1);assert.equal(w.feel.notices.filter(n=>n.text.startsWith('RISK')).length,0);
});
check('Named bounty reward pays once, independently of chain points and wave clear',()=>{
  const w=arena();const e=spawnEnemy(w,0,200,200,{instant:true,bounty:{name:'ASH CROWN'}});
  assert.equal(e.hp,2);w.damageEnemy(e,2);assert.equal(w.stats.bounties,1);assert.equal(w.coins,11);assert.equal(w.score,2100);assert.equal(w.bounty.complete,true);assert.ok(!w.feel.notices.some(n=>n.text.startsWith('HUNT /')));
  w.damageEnemy(e,10);assert.equal(w.score,2100);
});
check('Orbit blades damage the same Maw tail hitbox as projectiles, once per cooldown',()=>{
  const w=arena();w.wave=10;w.time=1;spawnTitan(w);w.boss.warning=0;w.player.weapon=3;w.player.invulnerable=10;
  const a=w.time*4.2,p=w.player,tail={x:p.x+Math.cos(a)*67,y:p.y+Math.sin(a)*67};
  w.boss.segments=Array.from({length:35},()=>({...tail}));const hp=w.boss.hp;
  updateTitan(w,1/60);assert.equal(w.boss.hp,hp-2);updateTitan(w,1/60);assert.equal(w.boss.hp,hp-2);
});
check('Coin drops preserve waves one and two, then tighten with exact fractional carry',()=>{
  for(const [wave,expected] of [[1,100],[2,100],[3,20],[5,20],[6,10],[20,10]]) {
    const w=arena();w.wave=wave;for(let i=0;i<100;i++) dropCoins(w,1);
    assert.equal(w.coins,expected);assert.equal(w.stats.coinsEarned,expected);assert.ok(Math.abs(w.coinFraction)<1e-7);
  }
});
check('The Maw crosses both arena halves; escorts and curtains cover every edge',()=>{
  const w=arena();w.wave=10;spawnTitan(w);w.boss.warning=0;w.player.invulnerable=100;
  let left=1280,right=0;const sides=new Set(),directions=new Set();
  for(let i=0;i<1600;i++) {
    w.time+=1/60;updateTitan(w,1/60);left=Math.min(left,w.boss.x);right=Math.max(right,w.boss.x);
    for(const e of w.enemies.filter(e=>!e.boss)) { if(e.x<100)sides.add('L');if(e.x>1180)sides.add('R');if(e.y<180)sides.add('T');if(e.y>580)sides.add('B'); }
    for(const b of w.hostile.filter(b=>b.cause.endsWith('CURTAIN'))) directions.add(Math.abs(b.vx)>1?(b.vx>0?'R':'L'):(b.vy>0?'D':'U'));
  }
  assert.ok(left<180 && right>1100);assert.equal(sides.size,4);assert.equal(directions.size,4);
});
check('All screens share a fixed four-heart cap; healing never exceeds it', () => {
  assert.equal(LIFE_CAP,4);
  for(const mode of ['title','playing','draft','over','victory','guide']) {
    const w=arena();w.mode=mode;assert.equal(w.player.maxLives,LIFE_CAP);assert.equal(w.player.lives,3);
  }
  const blessing=UPGRADES.find(u=>u.id==='blessing');
  assert.ok(blessing.description.includes('cap '+LIFE_CAP));assert.ok(SHOP[4].detail.endsWith('cap '+LIFE_CAP));
  const w=arena();w.mode='draft';w.draftAge=1;w.draft=[blessing];w.player.lives=LIFE_CAP;
  chooseUpgrade(w,0);assert.equal(w.player.lives,LIFE_CAP);assert.equal(w.player.maxLives,LIFE_CAP);
});
check('Draw-only award cap preserves every score and coin payout and all label state', () => {
  const a=arena(),b=arena();
  for(let i=0;i<16;i++) {
    for(const w of [a,b]) w.damageEnemy(spawnEnemy(w,0,100+(i%4)*280,350+Math.floor(i/4)*65,{instant:true,speed:0}),1);
    const before=JSON.stringify(a);const shown=visibleCombatLabels(a);
    assert.ok(shown.length<=5);assert.equal(JSON.stringify(a),before);
  }
  assert.ok(a.labels.length>5);assert.equal(a.score,b.score);assert.equal(a.coins,b.coins);
  assert.equal(a.coins,44);assert.equal(a.stats.kills,16);assert.ok(a.score>0);
  assert.deepEqual(a.stats,b.stats);assert.deepEqual(a.labels,b.labels);
  for(const mode of ['draft','over','title']) {a.mode=mode;assert.deepEqual(visibleCombatLabels(a),[]);}
});
console.log(JSON.stringify({ ok: true, checks: checks.length, passed: checks }, null, 2));
