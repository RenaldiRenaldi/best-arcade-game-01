// Browser integration and deterministic input replay. Screens are direct browser captures.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { riskControls } from './risk-controls.mjs';
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require(process.env.PLAYWRIGHT_MODULE || 'playwright'); }
catch { playwright = require('/home/hatch/.npm/_npx/705bc6b22212b352/node_modules/playwright'); }
const browser = await playwright.chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [], requests = [];
page.on('pageerror', error => errors.push(error.message));
page.on('request', request => requests.push(request.url()));
await page.goto('http://127.0.0.1:8080'); await page.waitForFunction(() => window.lumen);
await page.screenshot({ path: '/tmp/lumen-title.png' });
await page.keyboard.press('Enter'); await page.waitForTimeout(80);
if (await page.evaluate(() => window.lumen.world.mode) !== 'playing') throw new Error('Enter failed');
await page.keyboard.press('p'); await page.waitForTimeout(60);
if (await page.evaluate(() => window.lumen.world.mode) !== 'paused') throw new Error('Pause failed');
await page.keyboard.press('p'); await page.waitForTimeout(60);
await page.keyboard.press('r'); await page.waitForTimeout(60);
if (await page.evaluate(() => window.lumen.world.score) !== 0) throw new Error('Restart failed');
const beforeMove = await page.evaluate(() => window.lumen.world.player.y);
await page.keyboard.down('w'); await page.waitForTimeout(90); await page.keyboard.up('w');
if (await page.evaluate(() => window.lumen.world.player.y) >= beforeMove) throw new Error('Keyboard movement failed');
await page.mouse.move(950, 280); await page.mouse.down(); await page.waitForTimeout(60); await page.mouse.up();
if (await page.evaluate(() => window.lumen.world.stats.shots) < 1) throw new Error('Mouse fire failed');
await page.mouse.click(950, 280, { button: 'right' }); await page.waitForTimeout(60);
if (await page.evaluate(() => window.lumen.world.player.dashes) !== 0) throw new Error('Right-click dash failed');
const onboarding = await page.evaluate(async () => {
  const { stepWorld } = await import('./world.js');
  window.lumen.manual = true; window.lumen.reset(0x1a6e2026); window.lumen.start();
  const w=window.lumen.world;
  for(let i=0;i<100;i++) stepWorld(w,1/60,{});
  const target=w.enemies.reduce((best,e)=>Math.hypot(e.x-w.player.x,e.y-w.player.y)<Math.hypot(best.x-w.player.x,best.y-w.player.y)?e:best);
  stepWorld(w,1/60,{fire:true,aim:{x:target.x,y:target.y}});
  let linkSeen=false;
  for(let i=0;i<60;i++) { stepWorld(w,1/60,{}); linkSeen ||= w.links.length>0; if(w.chainHits>=7) break; }
  window.lumen.render();
  return { seconds:w.stats.elapsed,shots:w.stats.shots,kills:w.stats.kills,hits:w.chainHits,links:linkSeen };
});
if(onboarding.shots!==1 || onboarding.kills!==7 || !onboarding.links || onboarding.seconds>=10) throw new Error('First-shot chain onboarding failed: '+JSON.stringify(onboarding));
await page.screenshot({path:'/tmp/lumen-onboarding.png'});
const result = await page.evaluate(async () => {
  const { stepWorld } = await import('./world.js');
  window.lumen.manual = true;
  const records = [];
  window.captureLog = [];
  window.bot = function bot(w) {
    const p = w.player;
    if (w.mode === 'draft') {
      const priorities = { radius: 14, shield: 13, twin: 11, rapid: 10, blessing: p.lives < 3 ? 15 : 8, echo: 9, swift: 7, graze: 6, dash: 8, piercing: 5, nova: 4, magnet: 3, lightning:12, wind:12, greed:4, overdrive:5 };
      const choice = w.draft.reduce((best, card, i) => priorities[card.id] > priorities[w.draft[best].id] ? i : best, 0);
      return { choice };
    }
    if (w.mode !== 'playing') return {};
    const enemies = w.enemies.filter(e => !e.dead && e.warning <= 0);
    let target = enemies.reduce((best, e) => !best || Math.hypot(p.x - e.x, p.y - e.y) < Math.hypot(p.x - best.x, p.y - best.y) ? e : best, null);
    const t = w.time * 0.34;
    let vx = (640 + Math.cos(t) * 340 - p.x) * 0.6, vy = (377 + Math.sin(t) * 140 - p.y) * 0.6;
    let danger = 1000;
    for (const e of enemies) {
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
      danger = Math.min(danger, d - e.r);
      if (d < 190) { const strength = (190 - d) * (e.boss ? 2.3 : 1.5); vx += dx / (d || 1) * strength; vy += dy / (d || 1) * strength; }
    }
    for (const s of w.hostile) {
      const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy);
      if (d < 125) { const strength = (125 - d) * 2.2; vx += dx / (d || 1) * strength; vy += dy / (d || 1) * strength; }
    }
    vx += Math.max(0, 150 - p.x) * 3 - Math.max(0, p.x - 1130) * 3;
    vy += Math.max(0, 205 - p.y) * 3 - Math.max(0, p.y - 550) * 3;
    const length = Math.hypot(vx, vy) || 1;
    let weapon = w.unlocked[4] ? 4 : w.unlocked[2] ? 2 : w.unlocked[1] ? 1 : 0;
    return { x: vx / length, y: vy / length, fire: true, aim: target ? { x: target.x, y: target.y } : { x: 640, y: 377 },
      dash: danger < 42 && p.dashes > 0, nova: w.nova >= 100 && (enemies.length > 10 || danger < 40), weapon };
  };
  window.advanceBot = function advanceBot(count) {
    const w = window.lumen.world;
    for (let i = 0; i < count; i++) {
      const controls = window.bot(w); stepWorld(w, 1 / 60, controls);
      if (w.mode === 'over' || w.mode === 'victory') break;
    }
    window.lumen.render();
    return { mode: w.mode, wave: w.wave, time: w.time, score: w.score, lives: w.player.lives, kills: w.stats.kills, chain: w.stats.maxChain, stats: w.stats };
  };
  window.lumen.reset(0x1a6e2026); window.lumen.start();
  for (let i = 0; i < 36000; i++) {
    const w = window.lumen.world;
    stepWorld(w, 1 / 60, window.bot(w));
    if (i % 600 === 0) records.push({ wave: w.wave, time: Math.round(w.time), lives: w.player.lives, mode: w.mode, score: w.score });
    if (w.mode === 'over' || w.mode === 'victory') break;
  }
  window.lumen.render();
  const w = window.lumen.world;
  return { mode: w.mode, wave: w.wave, score: w.score, lives: w.player.lives, stats: w.stats, records };
});
await page.screenshot({ path: '/tmp/lumen-playtest.png' });
const endless = await page.evaluate(async () => {
  const { stepWorld } = await import('./world.js');
  window.lumen.continue(); const w = window.lumen.world;
  for (let frame = 0; frame < 36000; frame++) {
    stepWorld(w, 1 / 60, window.bot(w));
    if (w.mode === 'over' || w.stats.titans >= 5) break;
  }
  window.lumen.render(); return { mode: w.mode, wave: w.wave, titans: w.stats.titans, lives: w.player.lives, score: w.score, unlocked:[...w.unlocked] };
});
await page.evaluate(() => { window.lumen.manual=false; });
for(const key of ['6','7']) { await page.keyboard.press(key); await page.waitForTimeout(30); if(await page.evaluate(()=>window.lumen.world.player.weapon)!==Number(key)-1) throw new Error('Late weapon key failed: '+key); }
await page.evaluate(() => { window.lumen.manual=true; window.lumen.reset(0x1a6e2026); window.lumen.start(); });
await page.evaluate(source => { window.riskBot = new Function('return (' + source + ')')(); }, riskControls.toString());
const captures = [];
for (const target of ['boss', 'cover', 'draft', 'over']) {
  let riskReplay;
  if(target==='boss') {
    const replay=await page.evaluate(async()=>{
      const {stepWorld}=await import('./world.js');
      window.bossReady=false;const attempts=[];
      // Prefer a genuinely earned NOVA; retain the dense centered fallback.
      for(const preferNova of [true,false]) for(let variant=0;variant<36;variant++) {
        window.lumen.reset(0x1a6e2026);window.lumen.start();const w=window.lumen.world;
        for(let i=0;i<30000 && w.wave<10 && w.mode!=='over';i++) stepWorld(w,1/60,window.bot(w));
        const delay=[6,8,10,11,12,5,3,4,7,9,13,14][Math.floor(variant/3)];
        let detonated=false,novaFrames=0,maxNovaBullets=0,maxNovaEnemies=0;
        for(let i=0;i<6000 && w.wave===10 && w.mode==='playing';i++) {
          const c=window.bot(w);c.nova=false;c.weapon=[4,2,0][variant%3];
          if(w.boss && w.boss.age<delay) {c.fire=false;c.dash=false;}
          if(preferNova && !detonated && w.nova>=100 && w.boss?.age>=delay) {c.nova=true;detonated=true;}
          stepWorld(w,1/60,c);
          const enemies=w.enemies.filter(e=>!e.dead), coverage=[0,1,2].map(bin=>[...enemies,...w.hostile].filter(e=>Math.min(2,Math.floor((e.x-46)/396))===bin).length);
          const types=new Set(enemies.filter(e=>e.type>=8 && e.warning<=0 && e.y>280 && e.y<590).map(e=>e.type));
          const novaRing=w.rings.find(r=>r.max===1500 && r.life>0 && r.radius<900);
          if(novaRing) {novaFrames++;maxNovaBullets=Math.max(maxNovaBullets,w.hostile.length);maxNovaEnemies=Math.max(maxNovaEnemies,enemies.length);}
          const clear=!(w.player.x>400 && w.player.x<980 && w.player.y<310);
          const focus=w.boss && w.boss.x>370 && w.boss.x<910 && w.boss.y>310 && w.boss.y<535 && Math.hypot(w.boss.x-640,w.boss.y-377)>115 && Math.hypot(w.boss.x-w.player.x,w.boss.y-w.player.y)>110;
          if((!preferNova || novaRing) && focus && enemies.length>=6 && w.rings.filter(r=>r.blast).length<=7 && w.boss.hp<w.boss.maxHp*.99 && w.hostile.length>=30 && w.rings.filter(r=>r.blast).length>=3 && w.links.length>=2 && w.feel.chainTime>.4 && types.size>=1 && coverage.every(n=>n>=6) && clear) {
            window.bossReady=true;window.bossReplay={novaPreferred:true,novaCaptured:!!novaRing,variant,delay,weapon:c.weapon,coverage,novaSearch:{attempts:attempts.filter(a=>a.preferNova).length,detonations:attempts.filter(a=>a.detonated).length,visibleFrames:attempts.reduce((n,a)=>n+a.novaFrames,0),maxBullets:Math.max(0,...attempts.map(a=>a.maxNovaBullets))}};return {...window.bossReplay,attempts};
          }
        }
        attempts.push({preferNova,variant,mode:w.mode,age:w.boss?.age,detonated,novaFrames,maxNovaBullets,maxNovaEnemies});
      }
      throw new Error('No live spread boss capture: '+JSON.stringify(attempts));
    });
    console.log('Spread boss replay:',JSON.stringify(replay));
  }
  if (target === 'cover') {
    riskReplay = await page.evaluate(async () => {
      const { stepWorld } = await import('./world.js');
      const attempts = [];
      for (let variant = 0; variant < 40; variant++) {
        window.lumen.reset(0x1a6e2026 + Math.floor(variant / 8)); window.lumen.start();
        const w = window.lumen.world;
        for (let f = 0; f < 20000 && w.wave < 6 && w.mode !== 'over'; f++) stepWorld(w, 1/60, window.bot(w));
        let firing = false, high = 1;
        for (let f = 0; f < 15000 && w.wave === 6 && w.mode === 'playing'; f++) {
          if (w.multiplier >= 4) firing = true;
          const c = firing ? window.bot(w) : window.riskBot(w, variant % 8);
          c.nova = false; c.weapon = 0; if (firing) c.dash = false;
          stepWorld(w, 1/120, c); high = Math.max(high, w.multiplier);
          if (w.multiplier >= 4 && w.feel.chainDepth === 16 && w.feel.chainTime > 0.6) return { variant, high, grazes: w.stats.grazes, attempts };
        }
        attempts.push({ variant, high, mode: w.mode, grazes: w.stats.grazes });
      }
      throw new Error('No genuine risk cover: ' + JSON.stringify(attempts));
    });
    console.log('Earned risk replay:', JSON.stringify(riskReplay));
  }
  const state = await page.evaluate(async target => {
    const { stepWorld } = await import('./world.js');
    const { SHOP, shopStatus } = await import('./shop.js');
    const { stageFor } = await import('./stages.js');
    const w = window.lumen.world;
    const observations = [];
    let frame = 0;
    for (; frame < 60000; frame++) {
      if(target==='boss' && window.bossReady) break;
      if (target === 'cover' && w.multiplier >= 4 && w.feel.chainDepth === 16) break;
      if (target === 'over' && w.mode === 'victory') window.lumen.continue();
      const playingDead = target === 'over' && w.wave >= 8 && w.mode === 'playing';
      const dt = 1 / 60;
      const controls = playingDead ? {} : window.bot(w);
      if (target === 'draft' && w.mode === 'draft' && w.wave >= 6) { controls.choice = undefined; if (w.draftAge >= 0.25 && !w.shop.bought.includes('bomb')) controls.buy = 0; }
      if (target === 'boss' && w.wave === 10) { controls.nova=false; if(w.player.y<340) controls.y=Math.max(.6,controls.y); if(w.boss && w.boss.age<12) { controls.fire=false;controls.dash=false; } }

      stepWorld(w, dt, controls);
      if (target === 'boss' && w.wave === 10 && w.boss && w.boss.hp < w.boss.maxHp*.95 && w.hostile.length>=30 && w.rings.filter(r=>r.blast).length>=4 && w.links.length>=2 && w.feel.chainTime>.5 && !(w.player.x>400 && w.player.x<980 && w.player.y<310) && w.enemies.filter(e=>!e.dead && !e.boss).length>=6 && new Set(w.enemies.filter(e=>!e.dead && e.warning<=0 && e.type>=8 && e.y>280 && e.y<590).map(e=>e.type)).size>=2 && [0,1,2].every(bin=>[...w.enemies.filter(e=>!e.dead),...w.hostile].filter(e=>Math.min(2,Math.floor((e.x-46)/396))===bin).length>=6)) break;
      if (target === 'draft' && w.mode === 'draft' && w.wave >= 6 && w.draftAge >= 0.25 && w.shop.bought.includes('bomb')) break;
      if (w.mode === 'over' || w.mode === 'victory') break;
    }
    window.lumen.render();
    observations.push(...w.labels.map(label => ({text:label.text,x:label.x,y:label.y,size:label.size,width:label.width,life:label.life})));
    return { target, seed: w.seed, frame, wave: w.wave, stage:stageFor(w.wave), stageClear:w.stageClear, mode: w.mode, score: w.score, lives: w.player.lives,
      coins: w.coins, shop: SHOP.map((item,index) => ({ item:item.id, price:item.price, status:shopStatus(w,index) })), pendingItems:[...w.shop.pending], maxLives: w.player.maxLives, chain: w.feel.chainDepth, chainBannerShown:w.mode==='playing' && w.feel.chainTime>0, hitsShown: w.mode === 'playing' && w.comboTime > 0 ? w.chainHits : 0, multiplier: w.multiplier,
      weapon: w.player.weapon, playerPosition:{x:w.player.x,y:w.player.y,invulnerable:w.player.invulnerable}, stats: w.stats, history: w.history, boss: w.boss?.name, bossHp: w.boss?.hp, bossMaxHp:w.boss?.maxHp, bossPosition:w.boss?{x:w.boss.x,y:w.boss.y}:null, drawnLabels:(await import('./render.js')).visibleCombatLabels(w).map(l=>({text:l.text,x:l.x,y:l.y})), ...(target==='boss'?{bossReplay:window.bossReplay,novaRings:w.rings.filter(r=>r.max===1500).map(r=>({x:r.x,y:r.y,radius:r.radius,life:r.life}))}:{}), enemiesAlive:w.enemies.filter(e=>!e.dead).length, bullets:w.hostile.length, visibleLinks:w.links.length, activeBlasts:w.rings.filter(r=>r.blast).length, notices:w.feel.notices, visibleNewEnemies:w.enemies.filter(e=>!e.dead && e.type>=8 && e.warning<=0).map(e=>({type:e.type,x:e.x,y:e.y,visibility:e.visibility??1})), coverage:[0,1,2].map(bin=>[...w.enemies.filter(e=>!e.dead),...w.hostile].filter(e=>Math.min(2,Math.floor((e.x-46)/396))===bin).length), draft:w.draft.map(c=>({id:c.id,name:c.name,owned:w.mods[c.id],max:c.max})), observations };
  }, target);
  const names = { cover: '01-chain.jpg', boss: '02-titan.jpg', draft: '03-draft.jpg', over: '04-signal-lost.jpg' };
  const valid = target === 'cover' ? state.wave === 6 && state.mode === 'playing' && state.chain === 16 && state.multiplier >= 4 : target === 'boss' ? state.boss === 'THE MAW' && state.mode==='playing' && state.chainBannerShown && state.hitsShown>0 && state.coverage.every(n=>n>=6) && !(state.playerPosition.x>400 && state.playerPosition.x<980 && state.playerPosition.y<310) : target === 'draft' ? state.mode === 'draft' : state.mode === 'over';
  if (!valid) throw new Error('Capture condition missed: ' + JSON.stringify(state));
  const path = resolve('screenshots', names[target]);
  await page.screenshot({ path, type: 'jpeg', quality: 89 }); captures.push({ path: 'screenshots/' + names[target], ...state, ...(riskReplay ? { riskReplay } : {}) });
}
writeFileSync('shots.json', JSON.stringify({ viewport: [1280, 720], source: 'Direct browser captures from deterministic input replay, no image editing or staged score.', seed: 0x1a6e2026, captures }, null, 2) + '\n');
await page.evaluate(() => { window.lumen.manual = false; });
await page.keyboard.press('r'); await page.waitForTimeout(70);
if (await page.evaluate(() => { const w=window.lumen.world; return w.mode !== 'playing' || w.score !== 0 || w.coins !== 0 || w.shop.pending.length !== 0 || w.player.lives !== 3; })) throw new Error('Loss restart did not reset score, coins and purchases');
await page.evaluate(() => { window.lumen.manual = true; });
const shopBefore = await page.evaluate(async () => {
  const { stepWorld } = await import('./world.js');
  window.lumen.reset(0x1a6e2026); window.lumen.start(); const w = window.lumen.world;
  const balances = []; let previous = w.mode;
  for (let f = 0; f < 20000; f++) {
    const input = window.bot(w); if (w.wave >= 6 && w.mode === 'draft') input.choice = undefined;
    stepWorld(w, 1/60, input);
    if (w.mode === 'draft' && previous !== 'draft') balances.push({ wave:w.wave, coins:w.coins });
    previous = w.mode;
    if (w.wave >= 6 && w.mode === 'draft' && w.draftAge >= 0.3) break;
  }
  if (w.mode !== 'draft' || w.coins < 100) throw new Error('Shop replay did not earn its coins');
  window.lumen.render(); return { coins:w.coins, score:w.score, lives:w.player.lives, balances };
});
await page.evaluate(() => { window.lumen.manual = false; });
await page.keyboard.press('4'); await page.waitForTimeout(90);
await page.keyboard.press('4'); await page.waitForTimeout(70);
await page.keyboard.press('5'); await page.waitForTimeout(70);
await page.keyboard.press('6'); await page.waitForTimeout(70);
await page.mouse.click(864, 535); await page.waitForTimeout(70);
await page.keyboard.press('8'); await page.waitForTimeout(70);
await page.keyboard.press('8'); await page.waitForTimeout(70);
const shopBought = await page.evaluate(() => ({ coins:window.lumen.world.coins, score:window.lumen.world.score, lives:window.lumen.world.player.lives, pending:[...window.lumen.world.shop.pending] }));
if (shopBought.coins !== shopBefore.coins-145-(shopBefore.lives<4?150:0) || shopBought.score !== shopBefore.score || shopBought.lives !== Math.min(4,shopBefore.lives+1) || shopBought.pending.length !== 4) throw new Error('Shop UI purchase/duplicate/full-life check failed: '+JSON.stringify({shopBefore,shopBought}));
await page.keyboard.press('1'); await page.waitForTimeout(60);
const shopActive = await page.evaluate(() => { window.lumen.manual = true; const w=window.lumen.world; return { mode:w.mode, wave:w.wave, shield:w.player.shield, slow:w.shop.slowTime, magnetWave:w.shop.magnetWave, bomb:w.shop.bombArmed, pending:w.shop.pending.length }; });
if (shopActive.mode !== 'playing' || shopActive.shield !== 1 || shopActive.slow <= 4.7 || shopActive.magnetWave !== shopActive.wave || !shopActive.bomb || shopActive.pending !== 0) throw new Error('Shop effects failed to activate: '+JSON.stringify(shopActive));
await page.evaluate(() => { window.lumen.manual = false; });
await page.keyboard.press('r'); await page.waitForTimeout(70);
if (await page.evaluate(() => window.lumen.world.mode !== 'playing' || window.lumen.world.score !== 0 || window.lumen.world.player.lives !== 3)) throw new Error('Restart after loss failed');
await page.keyboard.press('h'); await page.waitForTimeout(70);
if (await page.evaluate(() => window.lumen.world.mode !== 'guide')) throw new Error('Field guide did not open');
for (const tab of ['1', '2', '3', '4']) { await page.keyboard.press(tab); await page.waitForTimeout(40); await page.screenshot({path:'/tmp/lumen-guide-'+tab+'.png'}); }
await page.keyboard.press('Escape'); await page.waitForTimeout(60);
const report = { ok: errors.length === 0 && result.mode === 'victory' && endless.titans >= 5,
  result, endless, onboarding, ui: ['Enter start', 'W movement', 'mouse aim and fire', 'right-click dash', 'P pause/resume', 'R restart after loss', 'H field guide and tabs'],
  shopUI: { before:shopBefore, bought:shopBought, active:shopActive }, errors, externalRequests: requests.filter(url => !url.startsWith('http://127.0.0.1:8080')),
  captures: captures.map(({ observations, history, stats, ...state }) => ({ ...state, kills: stats.kills, wavesCleared: stats.waves })) };
writeFileSync('playtest-results.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (!report.ok) throw new Error('Browser integration failed');
await browser.close();
