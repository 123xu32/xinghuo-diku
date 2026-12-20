const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(path.resolve('..','..','2026-12-16','new-chat-2','work','node_modules','playwright-core'));

const output = fs.readdirSync(path.join(__dirname, 'outputs')).find(x => x.endsWith('.html') && x.includes('手机版-8.1.0'));
const file = path.join(__dirname, 'outputs', output || 'mobile.html');
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const viewports = [
  {width:844,height:390,name:'844x390'},
  {width:915,height:412,name:'915x412'},
  {width:740,height:360,name:'740x360'},
  {width:1280,height:720,name:'1280x720'},
  {width:390,height:844,name:'390x844'}
];

(async()=>{
  const browser = await chromium.launch({executablePath:edge,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']});
  const results=[];
  try {
    for (const vp of viewports) {
      const context = await browser.newContext({viewport:{width:vp.width,height:vp.height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
      const page = await context.newPage();
      const errors=[]; page.on('pageerror', e=>errors.push(e.message));
      await page.goto(pathToFileURL(file).href); await page.waitForSelector('#view');
      const portrait = vp.height > vp.width;
      assert.equal(await page.locator('#mobile-hud').evaluate(el=>el.classList.contains('active')), false, `${vp.name}: HUD hidden before touch`);
      await page.locator('#view').dispatchEvent('pointerdown',{pointerId:101,pointerType:'touch',clientX:100,clientY:300,buttons:1});
      await page.waitForTimeout(100);
      assert.equal(await page.locator('#mobile-hud').evaluate(el=>el.classList.contains('active')), false, `${vp.name}: HUD hidden outside room`);
      assert.equal(await page.locator('#mobile-orientation').evaluate(el=>getComputedStyle(el).display!=='none'), portrait, `${vp.name}: orientation state`);
      assert.equal(await page.evaluate(()=>window.__mobileCanvasTouchDisabled), true, `${vp.name}: legacy canvas touch disabled`);
      assert.equal(await page.evaluate(()=>!document.documentElement.innerHTML.includes('else if(d(p,{x:437,y:154})<21)')), true, `${vp.name}: legacy canvas hit branch guarded`);
      assert.deepEqual(errors,[],`${vp.name}: no page errors`);
      results.push(`${vp.name}: non-room HUD hidden, orientation and legacy-touch checks ok`);
      await context.close();
    }

    const context = await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});
    const page = await context.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(file).href); await page.waitForSelector('#view');
    await page.evaluate(()=>{ localStorage.removeItem('emberMobileGuideSeen81'); draftRole=0; draftSpell=0; reset(); mobileDiagnostics.showHud(); mobileDiagnostics.sync(); });
    await page.waitForTimeout(120);
    assert.equal(await page.locator('#mobile-hud').evaluate(el=>el.classList.contains('active')), true, 'room HUD visible');
    await page.evaluate(()=>{hero.roll=0;guardFinger=-1;const r=view.getBoundingClientRect();view.dispatchEvent(new PointerEvent('pointerdown',{pointerId:77,pointerType:'touch',clientX:r.left+r.width*437/480,clientY:r.top+r.height*154/270,buttons:1}));});
    assert.equal(await page.evaluate(()=>guardFinger===-1&&hero.roll===0),true,'legacy canvas action hit disabled');
    assert.equal(await page.locator('[data-action="guard"]').isHidden(), true, 'remote guard hidden');
    assert.equal(await page.locator('[data-action="weapon"]').isDisabled(), false, 'standard weapon switch enabled');
    assert.equal(await page.locator('[data-action="summon"]').isDisabled(), true, 'summon locked state disabled');
    await page.evaluate(()=>{draftRole=3; draftSpell=6; reset(); mobileDiagnostics.sync();});
    assert.equal(await page.locator('[data-action="guard"]').isHidden(), false, 'melee guard visible');
    assert.equal(await page.locator('[data-action="weapon"]').isDisabled(), true, 'exclusive weapon switch disabled');
    await page.evaluate(()=>{memory.zodiac=1; mobileDiagnostics.sync();});
    assert.equal(await page.locator('[data-action="ride"]').isHidden(), false, 'ride button visible with rideable pet');
    await page.locator('[data-action="guard"]').dispatchEvent('pointerdown',{pointerId:12,pointerType:'touch',clientX:780,clientY:340,buttons:1});
    assert.equal(await page.evaluate(()=>guardMouse===true),true,'guard press held');
    await page.locator('[data-action="guard"]').dispatchEvent('pointercancel',{pointerId:12,pointerType:'touch',clientX:780,clientY:340,buttons:0});
    assert.equal(await page.evaluate(()=>guardMouse===false&&guardFinger===-1&&mouse.down===false),true,'pointercancel releases guard');
    await page.evaluate(()=>{joy={id:99,dx:12,dy:3};aim={id:100,dx:8,dy:2};mouse.down=true;guardMouse=true;pendingTap=true;mobileDiagnostics.release()});
    assert.equal(await page.evaluate(()=>!joy&&!aim&&!mouse.down&&!guardMouse&&!pendingTap),true,'release clears touch state');
    await page.evaluate(()=>{state='pause'; mobileDiagnostics.sync()}); await page.waitForTimeout(90);
    assert.equal(await page.locator('#mobile-hud').evaluate(el=>el.classList.contains('active')),false,'pause hides HUD');
    await page.evaluate(()=>{state='room'; mobileDiagnostics.showHud(); joy={id:1};aim={id:2};mouse.down=true;guardMouse=true;});
    await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(160);
    assert.equal(await page.evaluate(()=>state), 'pause', 'portrait pauses room');
    assert.equal(await page.evaluate(()=>!joy&&!aim&&!mouse.down&&!guardMouse),true,'portrait clears inputs');
    await page.setViewportSize({width:844,height:390}); await page.waitForTimeout(120);
    assert.equal(await page.locator('#mobile-hud').evaluate(el=>el.classList.contains('active')),false,'return landscape remains paused');
    assert.deepEqual(errors,[],'touch state checks page errors');
    results.push('room HUD, role adaptation, ride, cancellation, pause and portrait recovery: ok');
    await context.close();
    console.log(results.join('\n'));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
