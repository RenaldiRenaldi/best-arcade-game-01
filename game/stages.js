// Five-wave chapters share one difficulty and palette definition.
const CHAPTERS = [
  { name:'EMBER WAKE', flavor:'ONE LAST STAR AGAINST THE DARK', center:'#241a29', middle:'#111026', edge:'#050719', glow:'#ffb54430', rim:'#b58a65' },
  { name:'GOLDEN DEEP', flavor:'THE DEEP GROWS HUNGRIER', center:'#352b32', middle:'#11142e', edge:'#06091c', glow:'#ffc34f45', rim:'#dbb565' },
  { name:'PALE THRONE', flavor:'THE THRONE DEMANDS YOUR LIGHT', center:'#302843', middle:'#19172f', edge:'#09091d', glow:'#c6acff30', rim:'#b8a1dc' },
];
export function stageFor(wave) {
  const number = Math.floor((Math.max(1,wave)-1)/5)+1, extra = Math.max(0,number-3);
  const palette = CHAPTERS[(number-1)%3];
  return { ...palette, number, name:number>3?'ENDLESS':palette.name,
    count:number===1?1:number===2?1.25:1.5*1.1**extra,
    speed:number===1?1:number===2?1.1:1.2*1.05**extra,
    tightness:number===1?1:number===2?0.8:Math.max(0.55,0.65*0.97**extra) };
}
export function stageType(rng, stage, maxType) {
  const weights = stage.number===1?[8,6,5,5,3,2,2,1,0,0,0,0]:stage.number===2?[3,4,5,5,6,6,5,4,5,4,3,3]:[1,2,3,3,6,8,8,8,8,8,6,8];
  let roll=rng.next()*weights.slice(0,maxType+1).reduce((a,b)=>a+b,0);
  for(let type=0;type<=maxType;type++) { roll-=weights[type]; if(roll<0) return type; }
  return maxType;
}
