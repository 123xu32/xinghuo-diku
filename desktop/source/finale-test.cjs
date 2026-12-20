const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const {chromium}=require('../../../2026-12-16/new-chat-2/work/node_modules/playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-gpu']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0});
  await page.goto(pathToFileURL(path.join(__dirname,'gamepad.html')).href);
  const results=await page.evaluate(async()=>{
   await atlas.decode();
   const ok=(test,name)=>{if(!test)throw Error(name);return name},out=[];
   const pixels=()=>{const p=g.getImageData(0,0,V.width,V.height).data;for(let i=0;i<p.length;i+=4){if(p[i]!==7||p[i+1]!==9||p[i+2]!==27||p[i+3]!==255)return false}return true};
   const advance=(secs)=>{while(secs>.0001){const dt=Math.min(secs,1/120);update(dt);render();secs-=dt}};
   const key=(k)=>{dispatchEvent(new KeyboardEvent('keydown',{key:k}));dispatchEvent(new KeyboardEvent('keyup',{key:k}))};
   const click=(x,y)=>{const r=V.getBoundingClientRect();V.onpointerdown({preventDefault(){},clientX:r.left+r.width*x/W,clientY:r.top+r.height*y/H,pointerId:0,pointerType:'mouse',button:0})};
   V.setPointerCapture=()=>{};
   draftRole=6;reset();room=7;startRoom();finishAct();
   const reward=memory.echoes;damage(monarch,99999);update(.01);finishRoar();damage(monarch,99999);update(.01);
   out.push(ok(state==='film'&&reel.k===3&&memory.echoes===reward+1,'boss enters ending and saves reward'));
   reel.q=5.7;render();out.push(ok(pixels()&&state==='film','last film frame is solid'));
   advance(.105);out.push(ok(state==='win'&&reel===null&&finalReveal()>0,'ending reaches victory screen'));
   click(240,214);key('Escape');out.push(ok(state==='win','no interaction through fade'));
   advance(.35);out.push(ok(state==='win'&&!pixels()&&memory.echoes===reward+1,'visible victory, reward once'));
   click(240,214);render();out.push(ok(state==='prepare'&&reel===null&&finalReveal()===0,'explicit return opens the hall'));
   memory.soft=true;room=7;playAct(3);reel.q=1;key(' ');advance(.18);out.push(ok(state==='film'&&pixels(),'skipping also fades fully'));
   advance(.40);out.push(ok(state==='win'&&finalReveal()===0,'skip reaches victory screen'));
   openTheatre();playAct(3,true);reel.q=5.7;render();advance(.11);out.push(ok(state==='theatre'&&program===3&&memory.echoes===reward+1,'replay returns to theatre without rewards'));
   return out;
  });
  assert.deepEqual(errors,[]);console.log(results.join(', '));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
