const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(path.resolve('..','..','2026-12-16','new-chat-2','work','node_modules','playwright-core'));
const root=path.join(__dirname,'pwa');
const mime={'.html':'text/html; charset=utf-8','.webmanifest':'application/manifest+json','.js':'text/javascript','.png':'image/png'};
const server=http.createServer((req,res)=>{let f=path.normalize(path.join(root,decodeURIComponent(req.url.split('?')[0])));if(f===root||!f.startsWith(root)||fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(root,'index.html');if(!fs.existsSync(f))return res.writeHead(404).end();res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'});fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-gpu']});try{
 const context=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${port}/index.html`);await page.waitForSelector('#view');await page.waitForTimeout(800);
 const manifest=await page.evaluate(async()=>{const r=await fetch('./manifest.webmanifest');return r.json()});assert.equal(manifest.orientation,'landscape');assert.equal(manifest.icons.length,3);
 const sw=await page.evaluate(()=>navigator.serviceWorker.ready.then(r=>({scope:r.scope,active:!!r.active})));assert.equal(sw.active,true);
 await page.locator('#view').dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',clientX:100,clientY:300,buttons:1});
 await page.screenshot({path:path.join(__dirname,'outputs','mobile-home-landscape.png')});
 await context.setOffline(true);await page.reload();await page.waitForSelector('#view');await page.waitForTimeout(400);assert.equal(await page.locator('#view').count(),1);assert.deepEqual(errors,[]);
 await page.screenshot({path:path.join(__dirname,'outputs','mobile-offline-landscape.png')});
 await context.close();console.log(`PWA localhost:${port}: manifest, service worker, offline reload ok`);
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
