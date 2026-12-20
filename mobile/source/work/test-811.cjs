const {chromium}=require('../../../2026-12-16/new-chat-2/work/node_modules/playwright-core'),P=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-gpu']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,offline:true});
 const err=[];p.on('pageerror',e=>err.push(e.message));
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;localStorage.setItem('emberMobileGuideSeen81','1')});
 await p.goto(require('url').pathToFileURL(P.resolve(__dirname,'../outputs/星火地窟-手机版-8.1.1.html')).href);
 await p.evaluate(async()=>{await atlas.decode();draftRole=0;draftSpell=6;reset();hero.inv=100;mobileDiagnostics.showHud();render()});
 const c=await p.context().newCDPSession(p),pts=[];
 const send=type=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 for(const [width,height] of [[568,320],[932,430],[844,390]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(220);
 const a=await p.evaluate(()=>[...document.querySelectorAll('#mobile-hud .disc')].map(e=>{let r=e.getBoundingClientRect();return [e.dataset.action||e.id,Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),r.width/2]}));
 console.log(width,JSON.stringify(a));await p.screenshot({path:P.join(__dirname,'phone'+width+'.png')})
 }
 const press=async(sel,id)=>{const r=await p.locator(sel).boundingBox();if(!r||!r.width)throw Error('未找到 '+sel);pts.push({x:r.x+r.width/2,y:r.y+r.height/2,id});await send('touchStart')};
 const release=async id=>{pts.splice(pts.findIndex(x=>x.id===id),1);await send('touchEnd')};
 await press('#mobile-joy-ring',1);await press('#aim811',2);pts[0].y-=29;pts[1].x+=28;await send('touchMove');await p.waitForTimeout(60);
 console.log('双指',await p.evaluate(()=>{update(.03);render();return [joy?.dy,aim?.dx,hero.fire]}));
 await release(1);await press('[data-action=roll]',3);await release(3);
 console.log('翻滚方向和瞄准',await p.evaluate(()=>[hero.ry,!!aim]));
 await press('[data-action=guard]',4);console.log('格挡',await p.evaluate(()=>guardMouse));await release(4);
 console.log('松开格挡后',await p.evaluate(()=>[guardMouse,!!aim]));await release(2);
 await p.evaluate(()=>{for(let i=0;i<40;i++)update(.01)});
 await press('[data-action=skill]',5);await release(5);
 console.log('技能冷却',await p.evaluate(()=>[hero.cd,hero.skillWait,hero.core]),'页面报错',err);
 }finally{await b.close()}
})().catch(e=>console.error(e.message));