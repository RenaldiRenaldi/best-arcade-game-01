// Rendered regressions for the shared life cap and safe feature-footer bounds.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
let pw;try {pw=require('playwright');} catch {pw=require('/home/hatch/.npm/_npx/705bc6b22212b352/node_modules/playwright');}
const browser=await pw.chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8080');await page.waitForFunction(()=>window.lumen);
  const rendered=await page.evaluate(async()=>{
    const {LIFE_CAP,FEATURES}=await import('./config.js');
    const {UPGRADES}=await import('./upgrades.js');
    window.lumen.manual=true;window.lumen.reset(1729);
    const w=window.lumen.world,ctx=document.querySelector('canvas').getContext('2d'),original=ctx.fillText;
    let calls=[];
    ctx.fillText=function(value,x,y,...args){const m=this.measureText(value);calls.push({text:String(value),fontSize:Number(this.font.match(/([0-9.]+)px/)[1]),left:x-m.actualBoundingBoxLeft,right:x+m.actualBoundingBoxRight,top:y-m.actualBoundingBoxAscent,bottom:y+m.actualBoundingBoxDescent});return original.call(this,value,x,y,...args);};
    const result=[];
    const draftBounds=[],shopBounds=[];
    try {
      for(const mode of ['title','playing','draft','over','victory','guide','paused']) {
        w.mode=mode;w.player.lives=mode==='over'?0:3;w.deathWave=8;w.cause='TEST';
        w.draft=UPGRADES.filter(u=>['blessing','twin','dash'].includes(u.id));w.draftAge=1;
        calls=[];window.lumen.render();
        const footer=calls.find(c=>c.text===FEATURES && c.top>680);
        const life=calls.find(c=>c.text===w.player.lives+'/'+LIFE_CAP);
        const shop=calls.find(c=>c.text==='+1 heart / cap '+LIFE_CAP);
        const blessing=calls.find(c=>c.text==='HEAL 1 / HEART CAP '+LIFE_CAP);
        result.push({mode,cap:w.player.maxLives,life:life?.text,footer,shop:shop?.text,blessing:blessing?.text,smallCopy:['playing','draft','over'].includes(mode)?calls.filter(c=>c.fontSize<18):[],placeholder:calls.some(c=>c.text.includes('ENTER TITLE'))});
      }
          w.mode='draft';
      const pool=[...UPGRADES,...UPGRADES.map(u=>({...u,recycled:true,description:'Max rank. Restore 20 NOVA charge.'}))];
      for(let offset=0;offset<pool.length;offset+=3) {
        w.draft=pool.slice(offset,offset+3);calls=[];window.lumen.render();
        for(const c of calls.filter(c=>c.top>242 && c.top<424 && c.left>=88 && c.left<1192)) {
          const index=Math.min(2,Math.max(0,Math.floor((c.left-100)/368))),left=100+index*368;
          draftBounds.push({...c,cardLeft:left,cardRight:left+344});
        }
      }
      w.draft=UPGRADES.slice(0,3);
      for(const funds of [0,10000]) for(const lives of [3,4]) {
        w.coins=funds;w.player.lives=lives;calls=[];window.lumen.render();
        for(const c of calls.filter(c=>c.top>=480 && c.top<596)) {
          const index=Math.min(4,Math.max(0,Math.floor((c.left-88)/224))),left=88+index*224;
          shopBounds.push({...c,cardLeft:left,cardRight:left+208});
        }
      }
    } finally {ctx.fillText=original;}
    return {screens:result,draftBounds,shopBounds};
  });
  for(const s of rendered.screens) {
    assert.equal(s.cap,4);assert.equal(s.life,s.mode==='over'?'0/4':'3/4');assert.equal(s.placeholder,false);assert.deepEqual(s.smallCopy,[]);
    assert.ok(s.footer && s.footer.left>=8 && s.footer.right<=1272 && s.footer.bottom<=709.1,JSON.stringify(s));
    if(s.mode==='draft') {assert.equal(s.shop,'+1 heart / cap 4');assert.equal(s.blessing,'HEAL 1 / HEART CAP 4');}
  }
  for(const c of rendered.draftBounds) assert.ok(c.left>=c.cardLeft+8 && c.right<=c.cardRight-8 && c.bottom<=420,JSON.stringify(c));
  for(const c of rendered.shopBounds) {
    assert.ok(c.left>=c.cardLeft+8 && c.right<=c.cardRight-8 && c.bottom<=592,JSON.stringify(c));
    if(c.text==='NEED COINS') assert.ok(c.right<=c.cardLeft+125,JSON.stringify(c));
  }
  const clicks=[];
  for(const index of [0,1,2]) {
    const target=await page.evaluate(async index=>{
      const {UPGRADES}=await import('./upgrades.js');const {DRAFT_LAYOUT:s}=await import('./config.js');
      window.lumen.reset(1729);const w=window.lumen.world;
      w.mode='draft';w.draftAge=1;w.draft=UPGRADES.slice(0,3);window.lumen.manual=false;
      return {x:s.x+index*(s.width+s.gap)+(index===2?s.width-20:20),y:s.y+174,name:w.draft[index].name};
    },index);
    await page.mouse.click(target.x,target.y);await page.waitForTimeout(90);
    const selected=await page.evaluate(()=>{window.lumen.manual=true;return {mode:window.lumen.world.mode,name:window.lumen.world.history[0]?.upgrade};});
    assert.equal(selected.mode,'playing');assert.equal(selected.name,target.name);clicks.push({index,...selected});
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({ok:true,screens:rendered.screens,draftGlyphChecks:rendered.draftBounds.length,shopGlyphChecks:rendered.shopBounds.length,clicks,errors},null,2));
} finally {await browser.close();}
