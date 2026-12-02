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
  const screens=await page.evaluate(async()=>{
    const {LIFE_CAP,FEATURES}=await import('./config.js');
    const {UPGRADES}=await import('./upgrades.js');
    window.lumen.manual=true;window.lumen.reset(1729);
    const w=window.lumen.world,ctx=document.querySelector('canvas').getContext('2d'),original=ctx.fillText;
    let calls=[];
    ctx.fillText=function(value,x,y,...args){const m=this.measureText(value);calls.push({text:String(value),left:x-m.actualBoundingBoxLeft,right:x+m.actualBoundingBoxRight,top:y-m.actualBoundingBoxAscent,bottom:y+m.actualBoundingBoxDescent});return original.call(this,value,x,y,...args);};
    const result=[];
    try {
      for(const mode of ['title','playing','draft','over','victory','guide','paused']) {
        w.mode=mode;w.player.lives=mode==='over'?0:3;w.deathWave=8;w.cause='TEST';
        w.draft=UPGRADES.filter(u=>['blessing','twin','dash'].includes(u.id));w.draftAge=1;
        calls=[];window.lumen.render();
        const footer=calls.find(c=>c.text===FEATURES && c.top>680);
        const life=calls.find(c=>c.text===w.player.lives+'/'+LIFE_CAP);
        const shop=calls.find(c=>c.text==='+1 heart / cap '+LIFE_CAP);
        const blessing=calls.find(c=>c.text==='HEAL 1 / HEART CAP '+LIFE_CAP);
        result.push({mode,cap:w.player.maxLives,life:life?.text,footer,shop:shop?.text,blessing:blessing?.text,placeholder:calls.some(c=>c.text.includes('ENTER TITLE'))});
      }
    } finally {ctx.fillText=original;}
    return result;
  });
  for(const s of screens) {
    assert.equal(s.cap,4);assert.equal(s.life,s.mode==='over'?'0/4':'3/4');assert.equal(s.placeholder,false);
    assert.ok(s.footer && s.footer.left>=8 && s.footer.right<=1272 && s.footer.bottom<=712,JSON.stringify(s));
    if(s.mode==='draft') {assert.equal(s.shop,'+1 heart / cap 4');assert.equal(s.blessing,'HEAL 1 / HEART CAP 4');}
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({ok:true,screens,errors},null,2));
} finally {await browser.close();}
