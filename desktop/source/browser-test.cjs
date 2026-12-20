const assert=require('node:assert/strict'), path=require('node:path'), {pathToFileURL}=require('node:url');
const {chromium}=require('../../../2026-12-16/new-chat-2/work/node_modules/playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   window.testPad=null;window.testFocused=true;
   Object.defineProperty(navigator,'getGamepads',{value:()=>window.testPad?[window.testPad]:[]});
   Object.defineProperty(document,'hasFocus',{value:()=>window.testFocused});
  });
  await page.goto(pathToFileURL(path.join(__dirname,'gamepad.html')).href);
  const results=await page.evaluate(async()=>{
   await atlas.decode();draftRole=0;draftSpell=0;render();
   const verify=(result,name)=>{if(!result)throw Error(name);return name};
   const checks=[];
   function tick(keys=[],axes=[0,0,0,0],idx=0){
    window.testPad=idx<0?null:{index:idx,connected:true,mapping:'standard',axes,buttons:Array.from({length:16},(_,i)=>({pressed:keys.includes(i),value:+keys.includes(i)}))};
    pollPad();update(.025);render();
   }
   tick([0]);checks.push(verify(state==='prepare','A opens hall'));tick();tick([9]);checks.push(verify(state==='room','Menu enters dungeon'));
   rocks=[];enemies=[];const x=hero.x;tick([],[.85,0,0,-.85]);checks.push(verify(hero.x>x&&bullets.length===0,'move and aim'));
   tick([7],[0,0,0,-.85]);checks.push(verify(bullets.length===1&&Math.abs(bullets[0].a+Math.PI/2)<.03,'fire'));
   tick([],undefined,-1);checks.push(verify(state==='pause'&&!connected,'unplug pauses'));
   tick([9],undefined,1);checks.push(verify(connected&&state==='pause','held reconnect does not act'));
   tick([],undefined,1);tick([9],undefined,1);checks.push(verify(state==='room','reconnect and resume'));
   window.testFocused=false;tick([7],[1,0,0,0],1);checks.push(verify(!padFire&&lx===0,'no background input'));
   window.testFocused=true;tick([7],[1,0,0,0],1);checks.push(verify(!padFire&&lx===0,'held focus return does not act'));
   tick([],undefined,1);tick([7],[1,0,0,0],1);checks.push(verify(padFire&&lx===1,'input after release'));
   return checks;
  });
  assert.deepEqual(errors,[]);console.log('Edge:',results.join(', '));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
