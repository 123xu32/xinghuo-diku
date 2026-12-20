const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const baseline = path.join(root, 'source', 'gamepad.html');
const outputs = path.join(root, 'outputs');
const pwa = path.join(root, 'pwa');
fs.mkdirSync(outputs, { recursive: true });
fs.mkdirSync(path.join(pwa, 'icons'), { recursive: true });

const base = fs.readFileSync(baseline, 'utf8');
const outName = '\u661f\u706b\u5730\u7a9f-\u624b\u673a\u7248-8.1.0.html';
const head = `
<meta name="theme-color" content="#050b1b">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="\u661f\u706b\u5730\u7a9f">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-192.png">
`;
const css = `
/* 8.1.0 mobile shell. The game canvas and simulation remain 480x270. */
:root{--safe-top:env(safe-area-inset-top,0px);--safe-right:env(safe-area-inset-right,0px);--safe-bottom:env(safe-area-inset-bottom,0px);--safe-left:env(safe-area-inset-left,0px);--app-vh:100dvh}
html,body{min-height:100%;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}
body{padding:var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left)}
canvas{width:min(calc(100vw - var(--safe-left) - var(--safe-right)),calc(var(--app-vh) * 1.7777778));max-height:calc(var(--app-vh) - var(--safe-top) - var(--safe-bottom))}
#mobile-orientation{display:none;position:fixed;inset:0;z-index:30;background:radial-gradient(circle at 50% 35%,#15334d,#020611 72%);color:#fff2c8;align-items:center;justify-content:center;text-align:center;padding:28px;font:700 17px/1.6 Microsoft YaHei,sans-serif}
#mobile-orientation .orientation-card{max-width:330px;border:1px solid #73f6e9aa;background:#071326ee;box-shadow:0 0 40px #27d9cb33;padding:25px 22px;border-radius:16px}
#mobile-orientation .orientation-icon{font-size:42px;display:block;margin-bottom:8px}
#mobile-hud{display:none;position:fixed;inset:0;z-index:12;pointer-events:none;font-family:Microsoft YaHei,sans-serif}
#mobile-hud.active{display:block}
.mobile-ring{position:absolute;border:2px solid #b9f8ee88;background:#03132244;box-shadow:0 0 16px #40d9cd22 inset;border-radius:50%;width:78px;height:78px}
#mobile-joy-ring{left:calc(var(--safe-left) + 18px);bottom:calc(var(--safe-bottom) + 43px)}
#mobile-joy-ring:after{content:"";position:absolute;left:20px;top:20px;width:34px;height:34px;border-radius:50%;background:#73f6e988;border:2px solid #d7fff7aa}
.mobile-actions{position:absolute;right:calc(var(--safe-right) + 8px);top:calc(50% - 78px);display:grid;grid-template-columns:repeat(3,48px);gap:7px;pointer-events:auto}
.mobile-action{min-width:48px;min-height:48px;border:1px solid #73f6e9aa;border-radius:14px;background:#071b2ddd;color:#fff2c8;font:700 11px Microsoft YaHei,sans-serif;box-shadow:0 4px 15px #0008;touch-action:none;padding:0 2px}
.mobile-action:active{transform:scale(.94);background:#1e6b73;color:#fff}
.mobile-action:disabled{opacity:.34;filter:saturate(.35)}
#mobile-global{display:none;position:fixed;z-index:14;left:calc(var(--safe-left) + 8px);top:calc(50% - 24px);gap:6px;pointer-events:auto}
#mobile-global.active{display:flex}
.mobile-top-action{min-width:44px;min-height:40px;border:1px solid #73f6e9aa;border-radius:11px;background:#071b2ddd;color:#fff2c8;font:700 10px Microsoft YaHei,sans-serif;box-shadow:0 4px 15px #0008;touch-action:none;padding:0 7px}
.mobile-top-action:active{transform:scale(.94);background:#1e6b73;color:#fff}
#mobile-guide{display:none;position:fixed;z-index:16;left:50%;bottom:calc(var(--safe-bottom) + 10px);transform:translateX(-50%);color:#b9d9e5;background:#04101ddd;border:1px solid #73f6e955;padding:6px 30px 6px 9px;border-radius:9px;font-size:10px;white-space:nowrap;pointer-events:auto}
#mobile-guide.active{display:block}
#mobile-tip-close{position:absolute;right:6px;top:3px;border:0;background:none;color:#fff2c8;font-size:16px;line-height:20px;padding:0 3px}
@media (orientation:portrait) and (max-width:1100px){#mobile-orientation{display:flex}#mobile-hud{display:none}}
@media (min-width:1101px) and (pointer:fine){#mobile-hud{display:none!important}}
@media (max-width:740px) and (orientation:landscape){.mobile-actions{grid-template-columns:repeat(3,44px);gap:5px;right:calc(var(--safe-right) + 5px);top:calc(50% - 72px)}.mobile-action{min-width:44px;min-height:44px}.mobile-ring{width:72px;height:72px}.mobile-ring:after{left:18px;top:18px;width:30px;height:30px}}
`;
const body = `
<div id="mobile-orientation" aria-live="polite"><div class="orientation-card"><span class="orientation-icon">&#8596;</span><div>\u8bf7\u6a2a\u5c4f\u6e38\u73a9</div><small>\u65cb\u8f6c\u624b\u673a\u540e\u4f1a\u6062\u590d\u5f53\u524d\u8fdb\u5ea6\uff0c\u8bf7\u70b9\u7ee7\u7eed</small></div></div>
<div id="mobile-global"><button class="mobile-top-action" data-action="fullscreen" aria-label="\u5207\u6362\u5168\u5c4f">\u5168\u5c4f</button><button class="mobile-top-action" data-action="guide" aria-label="\u64cd\u4f5c\u6559\u5b66">\u64cd\u4f5c</button></div>
<div id="mobile-guide" role="status">\u5de6\u4fa7\u79fb\u52a8\uff0c\u53f3\u4fa7\u6309\u4f4f\u7784\u51c6/\u5f00\u706b\uff0c\u53f3\u4fa7\u6309\u94ae\u5b8c\u6210\u7ffb\u6eda\u3001\u6280\u80fd\u3001\u683c\u6321\u3001\u4ea4\u4e92\u3002<button id="mobile-tip-close" aria-label="\u5173\u95ed">&times;</button></div>
<div id="mobile-hud" aria-label="\u6218\u6597\u89e6\u5c4f\u64cd\u4f5c"><div id="mobile-joy-ring" class="mobile-ring" aria-hidden="true"></div><div class="mobile-actions"><button class="mobile-action" data-action="roll" aria-label="\u7ffb\u6eda">\u7ffb\u6eda</button><button class="mobile-action" data-action="skill" aria-label="\u4e13\u5c5e\u6280">\u4e13\u5c5e\u6280</button><button class="mobile-action" data-action="guard" aria-label="\u683c\u6321">\u683c\u6321</button><button class="mobile-action" data-action="weapon" aria-label="\u6362\u6b66\u5668">\u6362\u6b66\u5668</button><button class="mobile-action" data-action="summon" aria-label="\u968f\u4ece">\u968f\u4ece</button><button class="mobile-action" data-action="ride" aria-label="\u9a91\u4e58">\u9a91\u4e58</button><button class="mobile-action" data-action="interact" aria-label="\u4ea4\u4e92">\u4ea4\u4e92</button><button class="mobile-action" data-action="pause" aria-label="\u6682\u505c">\u6682\u505c</button></div></div>
`;
const script = `
<script>
(function(){
  'use strict';
  window.__mobileTouchMode=true;
  window.__mobileCanvasTouchDisabled=true;
  const hud=document.getElementById('mobile-hud'),globalBar=document.getElementById('mobile-global'),guide=document.getElementById('mobile-guide'),guideButton=document.querySelector('[data-action="guide"]');
  const guardButton=document.querySelector('[data-action="guard"]'),summonButton=document.querySelector('[data-action="summon"]'),rideButton=document.querySelector('[data-action="ride"]'),weaponButton=document.querySelector('[data-action="weapon"]');
  let mobileActive=false,tipVisible=false,guideSeen=false,portraitWas=false;
  try{guideSeen=localStorage.getItem('emberMobileGuideSeen81')==='1'}catch{}
  function currentState(){try{return state}catch{return ''}}
  function isPortrait(){return innerWidth<innerHeight&&innerWidth<1100}
  function roomActive(){return currentState()==='room'&&!isPortrait()}
  function setViewport(){const vv=window.visualViewport;document.documentElement.style.setProperty('--app-vh',(vv?vv.height:innerHeight)+'px');sync()}
  function showGuide(force=false){if(!force&&guideSeen)return;tipVisible=true;guide.classList.add('active');if(!force){guideSeen=true;try{localStorage.setItem('emberMobileGuideSeen81','1')}catch{}}}
  function hideGuide(){tipVisible=false;guide.classList.remove('active')}
  function clearInput(){try{joy=null;aim=null;mouse.down=false;pendingTap=false;guardFinger=-1;guardMouse=false;guardTap=false;keys={}}catch{}}
  function pauseForMobile(){clearInput();if(currentState()==='room'&&typeof pause==='function')pause();try{audio?.suspend()}catch{}}
  function sync(){
    const active=mobileActive&&roomActive();hud.classList.toggle('active',active);globalBar.classList.toggle('active',mobileActive);if(guideButton)guideButton.hidden=!roomActive();if(!roomActive())hideGuide();
    let h;try{h=hero}catch{h=null}
    const guard=!!(h&&h.spell>=6&&!h.pyre);guardButton.hidden=!guard;guardButton.disabled=!guard;
    let bond=false;try{bond=!!memory.bond}catch{}
    summonButton.disabled=!bond;summonButton.textContent=bond?'\u968f\u4ece':'\u672a\u89e3\u9501';
    let canRideNow=false;try{canRideNow=!!(h&&typeof hasPet==='function'&&hasPet()&&typeof canRide==='function'&&canRide(memory.zodiac))}catch{}
    rideButton.hidden=!canRideNow;try{rideButton.textContent=riding()?'\u4e0b\u9a6c':'\u9a91\u4e58'}catch{rideButton.textContent='\u9a91\u4e58'}
    weaponButton.disabled=!!(h&&h.role>=3);weaponButton.textContent=h&&h.role>=3?'\u4e13\u5c5e\u6b66\u5668':'\u6362\u6b66\u5668';
    if(active&&!guideSeen&&!tipVisible)showGuide(false);
  }
  function invoke(action){
    try{audio?.resume()}catch{}
    if(action==='fullscreen')return toggleFullscreen();
    if(action==='guide')return showGuide(true);
    if(action==='pause')return typeof pause==='function'&&pause();
    if(currentState()!=='room')return;
    if(action==='roll')return typeof roll==='function'&&roll();
    if(action==='skill')return typeof ignite==='function'&&ignite();
    if(action==='weapon'){if(typeof hero!=='undefined'&&hero&&hero.role<3)return equip(hero.spell+1);return}
    if(action==='summon'){if(typeof memory!=='undefined'&&memory.bond&&typeof summon==='function')return summon();return}
    if(action==='ride'){if(typeof toggleRide==='function')return toggleRide();return}
    if(action==='interact'&&typeof canEnter==='function'&&canEnter()&&typeof visit==='function')return visit('room');
  }
  function toggleFullscreen(){const el=document.documentElement;if(!document.fullscreenElement){(el.requestFullscreen?.()||el.webkitRequestFullscreen?.())?.catch?.(()=>{})}else{(document.exitFullscreen?.()||document.webkitExitFullscreen?.())?.catch?.(()=>{})}setTimeout(setViewport,80)}
  window.mobileTouchBottom=function(){if(typeof hero==='undefined'||!hero)return;rect(0,245,W,25,'#020611ff');let w=arsenal[hero.spell];txt(hero.pyre?'火球 / 激光':w[0],14,257,8,hero.pyre?gold:w[2],'left');txt('击杀 '+hero.kills+(hero.lamp?' ✦':''),466,257,7,colors.muted,'right')};
  window.mobileDiagnostics={version:'8.1.0-mobile',get active(){return mobileActive&&roomActive()},showHud(){mobileActive=true;sync()},release:clearInput,toggleMobileFullscreen:toggleFullscreen,sync,isBattleHudVisible:()=>hud.classList.contains('active')};
  document.querySelectorAll('[data-action]').forEach(btn=>{
    const action=btn.dataset.action;
    btn.addEventListener('pointerdown',e=>{if(btn.disabled||btn.hidden)return;e.preventDefault();e.stopPropagation();mobileActive=true;sync();try{btn.setPointerCapture?.(e.pointerId)}catch{}if(action==='guard'){guardMouse=true}else invoke(action)},{passive:false});
    const end=e=>{e.preventDefault();e.stopPropagation();if(action==='guard')guardMouse=false;try{if(e.currentTarget.hasPointerCapture?.(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)}catch{};clearInput()};
    btn.addEventListener('pointerup',end,{passive:false});btn.addEventListener('pointercancel',end,{passive:false});btn.addEventListener('lostpointercapture',end,{passive:false});
  });
  document.getElementById('mobile-tip-close').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hideGuide();try{localStorage.setItem('emberMobileGuideSeen81','1')}catch{}});
  addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){mobileActive=true;sync();if(roomActive()&&!guideSeen)showGuide(false)}},{passive:true,capture:true});
  addEventListener('resize',setViewport,{passive:true});addEventListener('orientationchange',()=>{if(isPortrait()&&currentState()==='room')pauseForMobile();setTimeout(setViewport,120)},{passive:true});
  addEventListener('visibilitychange',()=>{if(document.hidden){pauseForMobile()}else sync()},{passive:true});addEventListener('pagehide',pauseForMobile,{passive:true});addEventListener('blur',pauseForMobile,{passive:true});document.addEventListener('fullscreenchange',setViewport,{passive:true});
  setInterval(()=>{if(isPortrait()&&!portraitWas&&currentState()==='room')pauseForMobile();portraitWas=isPortrait();sync()},80);setViewport();
  if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
</script>
`;

let html = base.replace('V.setPointerCapture(e.pointerId);', 'try{V.setPointerCapture(e.pointerId)}catch{};');
html = html.replace("if(touch&&state==='room'){", "if(touch&&state==='room'&&window.__mobileCanvasTouchDisabled!==true){");
html = html.replace("if(p.y>244&&p.x>=177&&p.x<=278){ignite();return}if(p.y>244&&p.x<100){equip(hero.spell+1);return}if(p.y>244&&p.x>274&&p.x<370&&memory.bond){summon();return}", "if(!window.__mobileCanvasTouchDisabled&&p.y>244&&p.x>=177&&p.x<=278){ignite();return}if(!window.__mobileCanvasTouchDisabled&&p.y>244&&p.x<100){equip(hero.spell+1);return}if(!window.__mobileCanvasTouchDisabled&&p.y>244&&p.x>274&&p.x<370&&memory.bond){summon();return}");
html = html.replace("else if(d(p,{x:437,y:154})<21){if(hero.pyre)roll();else if(hero.spell>=6){guardFinger=e.pointerId;guardTap=true}else equip(hero.spell+1)}else if(d(p,{x:435,y:196})<21)roll();else if(d(p,{x:391,y:210})<21)ignite();else{aim=z;pendingTap=true}", "else if(!window.__mobileCanvasTouchDisabled&&d(p,{x:437,y:154})<21){if(hero.pyre)roll();else if(hero.spell>=6){guardFinger=e.pointerId;guardTap=true}else equip(hero.spell+1)}else if(!window.__mobileCanvasTouchDisabled&&d(p,{x:435,y:196})<21)roll();else if(!window.__mobileCanvasTouchDisabled&&d(p,{x:391,y:210})<21)ignite();else{aim=z;pendingTap=true}");
html = html.replace("dangerHint();if(toastT>0&&state==='room')", "dangerHint();if(window.__mobileTouchMode&&state==='room')window.mobileTouchBottom();if(!window.__mobileTouchMode&&toastT>0&&state==='room')");
html = html.replace('<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">', '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">' + head);
html = html.replace('</style>', css + '</style>');
html = html.replace('<canvas id="view" width="1440" height="810" tabindex="0"></canvas><div id="tip"></div>', '<canvas id="view" width="1440" height="810" tabindex="0"></canvas><div id="tip"></div>' + body);
html = html.replace('</body>', script + '</body>');
const single = path.join(outputs, outName);
fs.writeFileSync(single, html);
fs.copyFileSync(single, path.join(pwa, 'index.html'));
fs.writeFileSync(path.join(pwa, 'manifest.webmanifest'), JSON.stringify({name:'\u661f\u706b\u5730\u7a9f \u624b\u673a\u7248',short_name:'\u661f\u706b\u5730\u7a9f',lang:'zh-CN',start_url:'./index.html',display:'fullscreen',orientation:'landscape',theme_color:'#050b1b',background_color:'#020611',icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icons/icon-512-maskable.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2));
fs.writeFileSync(path.join(pwa, 'sw.js'), `const CACHE='ember-v8.1.0-mobile';const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-512-maskable.png'];self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{const copy=x.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return x}).catch(()=>caches.match('./index.html'))))});`);
console.log(JSON.stringify({single,pwa,bytes:fs.statSync(single).size},null,2));
