// Build script for 《星火地窟》手机版 8.1.2 性能优化版.
// Usage (from mobile/work): node make-812.cjs
const fs = require('node:fs');
const path = require('node:path');
const outDir = path.resolve(__dirname, '..', 'outputs');
const src = process.argv[2] || path.join(outDir, '星火地窟-手机版-8.1.1.html');
const dst = process.argv[3] || path.join(outDir, '星火地窟-手机版-8.1.2.html');
let s = fs.readFileSync(src, 'utf8');
function rep(a, b) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('Expected exactly one match (' + n + '): ' + a.slice(0, 100));
  s = s.replace(a, () => b);
}

// A) Let the sprite cache temporarily redirect the drawing helpers to an offscreen canvas.
rep("const V=document.getElementById('view'),g=V.getContext('2d');",
    "const V=document.getElementById('view'),__xhG=V.getContext('2d');let g=__xhG;");

// B) Render the 480x270 logical scene into a 960x540 buffer instead of 1440x810.
// The phone compositor upscales it to the physical display, saving ~55% of canvas pixels.
rep('<canvas id="view" width="1440" height="810" tabindex="0">',
    '<canvas id="view" width="960" height="540" tabindex="0">');
rep('const W=480,H=270,S=3;', 'const W=480,H=270,S=2;');
rep("window.mobileDiagnostics={version:'8.1.1-mobile'", "window.mobileDiagnostics={version:'8.1.2-mobile'");

// C) Cache the seven non-selected roster characters in the star hall. The selected
// character and the walking host keep their normal per-frame animation.
const cacheScript = `<script>
(function(){
 const CACHE=new Map();
 const BOX={w:200,h:210,ax:100,ay:160};
 window.__xhActorSprite=function(id,face,spell){
  const key=id+'|'+face+'|'+(id<3?spell:'');
  let sp=CACHE.get(key); if(sp)return sp;
  const cv=document.createElement('canvas'); cv.width=Math.round(BOX.w*S); cv.height=Math.round(BOX.h*S);
  const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
  const prev=g; g=c;
  try{
   g.setTransform(S,0,0,S,0,0);
   const sc=id>=3?1.31:1.55;
   armedAvatar(id,BOX.ax,BOX.ay,sc,face);
   if(id<3)model(spell,BOX.ax+10*face,BOX.ay+3,1.12,face<0?-2.12:-1.02);
  } finally { g=prev; }
  sp={cv:cv,w:BOX.w,h:BOX.h,ax:BOX.ax,ay:BOX.ay}; CACHE.set(key,sp); return sp;
 };
 window.__xhDrawActor=function(sp,x,u){ g.drawImage(sp.cv,x-sp.ax,u-sp.ay,sp.w,sp.h); };
})();
</script>`;
// D) Cache the static combat floor/walls per room on an offscreen canvas.
// Torches, traps, door, rocks and animated floor effects stay live.
const bgScript = `<script>
(function(){
 const WW=900,WH=660;
 let bgCacheKey='',bgCache=null;
 function fieldCache(){
  const key=room+'';
  if(bgCacheKey===key&&bgCache)return bgCache;
  const cv=document.createElement('canvas'); cv.width=Math.round(WW*S); cv.height=Math.round(WH*S);
  const c=cv.getContext('2d'); c.imageSmoothingEnabled=false;
  const prev=g; g=c;
  try{
   g.setTransform(S,0,0,S,0,0);
   for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    let x=20+i*144,y=46+j*144;
    tile(room%3*144,3790+floor(room/3)*144,144,144,x,y);
   }
   for(let x=0;x<=792;x+=24){brick(x,25,24,21,floor(x/24)%4);brick(x,454,24,22,floor(x/24)%4);}
   for(let y=24;y<=458;y+=22)for(let x of [0,788])brick(x,y,22,22,1);
  } finally { g=prev; }
  bgCacheKey=key; bgCache=cv; return cv;
 }
 fieldArt=function(){
  if(arena()){
   g.save();g.translate(-30,-17);g.scale(9/8,9/8);tile(0,room===5?270:monarch&&monarch.phase===2?1410:540,480,270,0,0);g.restore();
  }else{
   g.drawImage(fieldCache(),0,0,WW,WH);
   for(let x=54;x<788;x+=98)for(let y of [43,461])if(visible(x,y))fire(x,y,1.3,room<3||room===6);
   for(let z of traps)if(visible(z.x,z.y))trapArt(z);
   if(visible(door.x,door.y,60)){let x=door.x,y=door.y;glow(x,y,37,gold,.26);g.save();g.translate(x,y);g.scale(.8,.8);tile(0,4320,72,72,-36,-56);g.restore();rect(x-27,y+10,54,11,'#291628');txt('金 灯 铺',x,y+15,7.5,gold);}
  }
  floorArt();
  for(let a of rocks)if(visible(a.x,a.y)){tile((room%4*3+(a.box?1:a.crystal?2:0))*32,4230+floor(room/4)*40,32,40,a.x-16,a.y-22);if(a.crystal&&a.hp<15)line(a.x-4,a.y-9,a.x+4,a.y+6,ink,1.7);}
 };
})();
</script>`;
rep('<script type="application/octet-stream" id="mixBank">',
    cacheScript + '\n' + bgScript + '\n<script type="application/octet-stream" id="mixBank">');
rep("if(!sel){armedAvatar(id,x,u,s,face);if(id<3)model(draftSpell,x+10*face,u+3,1.12,face<0?-2.12:-1.02)}",
    "if(!sel){const sp=window.__xhActorSprite(id,face,draftSpell);window.__xhDrawActor(sp,x,u)}");

fs.writeFileSync(dst, s);
console.log('written', dst, s.length);
