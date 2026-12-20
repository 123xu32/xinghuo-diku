const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require('../../../2026-12-16/new-chat-2/work/node_modules/playwright-core');
(async()=>{
 const file=path.resolve(process.argv[2]||'work/gamepad.html');
 const html=fs.readFileSync(file,'utf8');
 assert(!/D:[\\/]download|\"bg[0-9]+\":/i.test(html),'No unpackaged path or old music bank');
 const stats=JSON.parse(fs.readFileSync(path.join(__dirname,'music-stats.json')));
 for(let j=0;j<3;j++)assert(Buffer.from(html.match(new RegExp('id="music'+j+'">([^<]+)'))[1],'base64').equals(fs.readFileSync(path.join(__dirname,'music'+j+'.bin'))));
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-gpu']});
 try{
  const context=await b.newContext({offline:true}),p=await context.newPage(),errors=[],requests=[];
  await context.route(/^https?:\/\//,r=>{requests.push(r.request().url());return r.abort()});
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await p.goto(pathToFileURL(file).href);
  await p.evaluate(async()=>{await atlas.decode();render();playWeb();if(audio||theme)throw Error('Started before interaction')});
  await p.keyboard.press('Shift');
  await p.waitForFunction(()=>audio&&audio.state==='running',null,{polling:20});
  await p.evaluate(()=>playWeb());
  await p.waitForFunction(()=>musicReady[0],null,{polling:20});
  await p.evaluate(()=>{playWeb();window.hallMusic=theme.src});
  await p.waitForFunction(()=>musicReady[1],null,{polling:20});
  await p.evaluate(()=>{
   function check(c,label){if(!c)throw Error(label)}
   window.check=check;muted=false;
   check(webTrack===0&&audio.currentTime>=theme.start,'title start');
   check(theme.src.buffer.numberOfChannels===2,'stereo');
   prep();render();playWeb();
   check(theme.src===hallMusic&&webThemeStarts===1,'hall retains title source');
   back();render();playWeb();check(theme.src===hallMusic,'back to cover');
   prep();
  });
  await p.keyboard.press('Enter');
  await p.evaluate(()=>{
   render();playWeb();check(webTrack===1&&room===0&&state==='room'&&retiringTheme.src===hallMusic,'dungeon & crossfade');
   window.dungeonMusic=theme.src;
   hero.inv=100;
   for(let e of enemies)damage(e,99999);
   update(.02);playWeb();check(theme.src===dungeonMusic,'first wave defeated');
   for(let i=0;i<120;i++)update(.01);
   for(let e of enemies)damage(e,99999);
   update(.02);playWeb();check(state==='bless'&&theme.src===dungeonMusic,'ordinary clear before first boss');
   choose(0);
   for(let i=1;i<5;i++){
    hero.inv=100;
    for(let e of enemies)damage(e,99999);
    update(.02);for(let j=0;j<120;j++)update(.01);
    for(let e of enemies)damage(e,99999);
    update(.02);check(state==='bless','room cleared '+i);choose(0);
    if(state==='shop')leaveStore();
   }
   check(room===5&&state==='film'&&reel.k===0,'first boss intro');
   playWeb();check(theme.src===dungeonMusic,'first boss intro soundtrack');
   finishAct();playWeb();check(theme.src===dungeonMusic,'first boss fight soundtrack');
   pause();playWeb();pause();playWeb();check(theme.src===dungeonMusic,'pause and continue');
  });
  await p.waitForFunction(()=>musicReady[2],null,{polling:20});
  const final=await p.evaluate(()=>{
   damage(monarch,99999);update(.01);playWeb();
   check(state==='film'&&reel.k===2&&webTrack===2&&theme.src!==dungeonMusic,'lethal first boss hit switches immediately');
   const last=theme.src;const same=label=>{playWeb();check(theme.src===last&&webTrack===2,label)};
   finishAct();same('pact');venture();same('next floor');
   hero.inv=100;
   for(let e of enemies)damage(e,99999);
   update(.02);for(let j=0;j<120;j++)update(.01);
   for(let e of enemies)damage(e,99999);
   update(.02);check(state==='bless','later blessing');same('blessing');
   visit('bless');check(state==='shop','later shop');same('shop');
   leaveStore();same('return to blessing');
   choose(0);same('final intro');finishAct();same('final fight');
   damage(monarch,99999);update(.01);check(state==='roar','phase cutscene');same('phase cutscene');
   finishRoar();damage(monarch,99999);update(.01);same('ending');
   reel.q=2.40;render();window.lastTheme=last;
   return musicReady.map(x=>[x.duration,x.numberOfChannels]);
  });
  await p.locator('canvas').first().screenshot({path:path.join(__dirname,'Check/finale-web.png')});
  await p.evaluate(()=>{
   const last=lastTheme;skipAct();update(.25);update(.35);render();playWeb();
   check(state==='win'&&theme.src===last,'final results after skip');
   memory.music=false;playWeb();memory.music=true;playWeb();check(theme.src===last,'music toggle preserves source');
   buttons.find(x=>x.x<=240&&x.x+x.w>=240&&x.y<=214&&x.y+x.h>=214).fn();
   render();playWeb();check(state==='prepare'&&webTrack===0&&theme.src!==hallMusic,'return to hall');
   const h=theme.src;back();openTheatre();playAct(3,true);reel.q=1;skipAct();update(.25);playWeb();check(state==='theatre'&&theme.src===h,'theatre replay does not alter menu track');
   back();prep();reset();playWeb();check(webTrack===1&&theme.src!==dungeonMusic,'second run');
   const second=theme.src;hero.inv=0;hurt(99);playWeb();check(state==='dead'&&theme.src===second,'defeat');
   reset();playWeb();check(webTrack===1&&theme.src!==second,'defeat restart');
  });
  for(let i=0;i<3;i++){assert(Math.abs(final[i][0]-stats[i].seconds)<.001);assert.equal(final[i][1],2);}
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('Offline media decoded:',final,' title / hall / dungeon / first boss / pact / blessings / shop / ending / results / replay / restart');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});