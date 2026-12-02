// Decorative places only: no collision, gameplay RNG or simulated state changes.
import { ARENA, TAU } from './config.js';
export function drawScenery(ctx, world, stage) {
  const place=(stage.number-1)%3, t=world.time;
  ctx.save();
  ctx.beginPath(); ctx.rect(ARENA.left,ARENA.top,ARENA.right-ARENA.left,ARENA.bottom-ARENA.top); ctx.clip();
  if(place===1) {
    // Broad gold nebula ribbons leave the central threat silhouettes dark.
    for(let i=0;i<5;i++) {
      const y=175+i*94, sway=Math.sin(t*.08+i)*14;
      ctx.save();ctx.translate(240+i*205,y+sway);ctx.rotate(-.35+Math.sin(i)*.2);ctx.scale(2.3,.65);
      const cloud=ctx.createRadialGradient(0,0,0,0,0,180);
      cloud.addColorStop(0,'#e6ad4421');cloud.addColorStop(.45,'#b9863020');cloud.addColorStop(1,'#d9a23d00');
      ctx.fillStyle=cloud;ctx.fillRect(-180,-180,360,360);ctx.restore();
      ctx.strokeStyle='#d5a85821'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(45,y+sway); ctx.bezierCurveTo(390,y-110,790,y+130,1235,y-35); ctx.stroke();
    }
    for(let i=0;i<16;i++) {
      const side=i%2, x=side?1155-(i%3)*33:100+(i%3)*34, y=170+Math.floor(i/2)*58;
      ctx.save(); ctx.translate(x+Math.sin(t*.2+i)*7,y+Math.cos(t*.15+i)*9); ctx.rotate(i*.71+t*.025);
      const r=13+i%3*7;
      ctx.fillStyle='#9c75332a'; ctx.strokeStyle='#e3bb6966'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(0,-r); ctx.lineTo(r*.5,0); ctx.lineTo(0,r*1.5); ctx.lineTo(-r*.4,0); ctx.closePath(); ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(0,r*1.5);ctx.stroke();ctx.restore();
    }
  } else if(place===2) {
    // Crystal buttresses rise from the perimeter; their facets are never hitboxes.
    for(let i=0;i<14;i++) {
      const x=80+i*86, bottom=i%2===0, y=bottom?628:126, h=45+i%4*18;
      ctx.save();ctx.translate(x,y);ctx.scale(1,bottom?-1:1);
      const facet=ctx.createLinearGradient(-20,0,22,h);
      facet.addColorStop(0,'#695e923d');facet.addColorStop(1,'#dfd5ff3d');
      ctx.fillStyle=facet;ctx.strokeStyle='#d4c7ff70';ctx.lineWidth=1.4;
      ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(-20,h*.6);ctx.lineTo(0,h);ctx.lineTo(22,h*.56);ctx.lineTo(29,0);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,h);ctx.moveTo(-20,h*.6);ctx.lineTo(0,h*.42);ctx.lineTo(22,h*.56);ctx.stroke();ctx.restore();
    }
    ctx.strokeStyle='#bfa9f220';ctx.lineWidth=1;
    for(let i=0;i<4;i++) {
      ctx.beginPath();ctx.moveTo(60,220+i*90);ctx.lineTo(330,170+i*100);ctx.lineTo(640,220+i*90);ctx.lineTo(950,170+i*100);ctx.lineTo(1220,220+i*90);ctx.stroke();
    }
  }
  const count=place===0?22:place===1?76:55;
  for(let i=0;i<count;i++) {
    const x=60+(i*193.71+t*(place===2?4:1.8))%1160;
    const y=132+((i*97.31+t*(place===2?13:-3))%488+488)%488;
    ctx.globalAlpha=.16+(i%5)*.045;ctx.fillStyle=place===2?'#e8dfff':'#ffd17b';
    if(place===2) {ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillRect(-1.3,-1.3,2.6,2.6);ctx.restore();}
    else {ctx.beginPath();ctx.arc(x,y,i%4===0?1.8:1,0,TAU);ctx.fill();}
  }
  ctx.restore();
  if(place===0) return;
  ctx.save();ctx.strokeStyle=stage.rim;ctx.lineWidth=1.6;ctx.globalAlpha=.65;
  if(place===1) {
    // Paired curling filigree and diamond inlays frame the golden chamber.
    for(const y of [122,632]) {
      ctx.beginPath();ctx.moveTo(65,y);ctx.lineTo(1215,y);ctx.stroke();
      for(let i=0;i<12;i++) {const x=90+i*99;ctx.beginPath();ctx.moveTo(x-30,y);ctx.bezierCurveTo(x-19,y-11,x-8,y+11,x,y);ctx.bezierCurveTo(x+8,y-11,x+19,y+11,x+30,y);ctx.stroke();}
    }
    for(const x of [41,1239]) {ctx.beginPath();ctx.moveTo(x,143);ctx.bezierCurveTo(x+12,260,x-12,490,x,610);ctx.stroke();}
  } else {
    ctx.lineWidth=2.1;
    for(const y of [121,633]) {ctx.beginPath();ctx.moveTo(64,y);for(let i=0;i<24;i++) ctx.lineTo(64+i*50,y+(i%2?5:-5));ctx.stroke();}
    for(const x of [40,1240]) {ctx.beginPath();ctx.moveTo(x,141);for(let i=0;i<11;i++) ctx.lineTo(x+(i%2?5:-5),141+i*45);ctx.stroke();}
  }
  ctx.restore();
}
