const fs=require('fs'),path=require('path'),base=path.resolve(__dirname,'../outputs/星火地窟-手机版-8.1.');
let s=fs.readFileSync(base+'0.html','utf8');
function rep(a,b){if(s.split(a).length!==2)throw Error('版本不符 '+a);s=s.replace(a,()=>b)}
for(let [k,t] of [['pause','暂停'],['interact','交互']])rep('<button class="mobile-action" data-action="'+k+'" aria-label="'+t+'">'+t+'</button>','');
rep("btn(433,4,36,20,'Ⅱ',pause);","");
rep("(navMode?'View':'B')+'  金灯铺   '","'金灯铺  '");
rep('左侧移动，右侧按住瞄准/开火，右侧按钮完成翻滚、技能、格挡、交互。','左移右攻 · 盾挡 » 滚 ⚡技 · 靠近点小地图进店 · 双击时间暂停');
rep('8.1.0-mobile','8.1.1-mobile');
rep(';clearInput()};','};');
rep("if(action==='guard'){guardMouse=true}else invoke(action)","if(action==='guard'){gid=e.pointerId;guardMouse=guardTap=true}else invoke(action)");
rep("if(action==='guard')guardMouse=false;","if(action==='guard'&&gid===e.pointerId){gid=-1;guardMouse=false;}");
rep("if(action==='roll')return typeof roll==='function'&&roll();","if(action==='roll'){if(joy||!lastDir||performance.now()-lastDir.time>180)return roll();joy=lastDir;try{return roll()}finally{joy=lastDir=null}}");
rep('function switchTo(s){','function switchTo(s){if(state!==s)window.reset811?.();');
rep('</head>',`<style>
#mobile-hud{padding:0 var(--safe-right,0px) var(--safe-bottom,0px) var(--safe-left,0px)}
#mobile-hud .mobile-actions{inset:auto 0 calc(var(--safe-bottom,0px) + 6px);display:flex;justify-content:center;gap:5px;pointer-events:none}
#mobile-hud .mobile-action{min-width:0;min-height:0;width:44px;height:44px;padding:0;font-size:11px;border-radius:50%;pointer-events:auto;border:2px solid #bce3ff96;background:#081e329e;color:#d3efff}
#mobile-hud .mobile-action:is(:disabled,[hidden]){display:none}
#mobile-hud .disc{position:fixed;inset:auto;clip-path:circle(50%);pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent}
#mobile-hud .mobile-ring{background:#16334d55;border:4px solid #b8e3ff69}
#mobile-hud .mobile-ring:after{content:'';position:absolute;box-sizing:border-box;top:32%;left:32%;width:36%;height:36%;border-radius:50%;background:#deebffac;border:2px solid #dbffff6b;transform:translate(var(--u,0px),var(--v,0px))}
#mobile-hud #aim811:after{background:radial-gradient(circle,#e6ffff 13%,transparent 16%);border:3px solid #d1edffad;width:48%;height:48%;top:26%;left:26%}
#aim811:before{content:'';position:absolute;inset:18%;background:linear-gradient(#eaffffab,#eaffffab) center/100% 2px no-repeat,linear-gradient(#eaffffab,#eaffffab) center/2px 100% no-repeat}
#mobile-hud [data-action=skill]{color:#ffdc66;border-color:#ffcb62;background:#49251bac}
#mobile-hud [data-action=guard]{color:#7effea;border-color:#68e3ce9c}
.disc svg{width:57%;height:57%;vertical-align:middle;pointer-events:none}
#mobile-hud .disc:active{background-color:#288290aa}
#mobile-hud .cool{opacity:.55}
#mobile-global.active{top:13vh;left:calc(var(--safe-left,0px) + 6px)}
#mobile-guide.active{bottom:auto;top:20%;max-width:60vw;white-space:normal;pointer-events:none}
#mobile-tip-close{pointer-events:auto}
</style></head>`);
function install(){
 let gid=-1,lastDir=null,tap=-1000;
 const sticks=new Map(),L=document.getElementById('mobile-joy-ring'),R=document.createElement('div');
 R.className='mobile-ring';R.id='aim811';hud.append(R);
 const nodes={move:L,aim:R};
 for(const [k,p] of Object.entries({skill:'M13 1H21L14 10H21L5 24L10 14H3Z',guard:'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6Z M12 7V16 M8 11H16',roll:'M4 5L11 12L4 19 M12 5L19 12L12 19'})){
  let el=nodes[k]=hud.querySelector('[data-action='+k+']');
  el.innerHTML='<svg viewBox="0 0 24 24" fill="'+(k==='skill'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2"><path d="'+p+'"/></svg>';
 }
 for(const el of Object.values(nodes))el.classList.add('disc');
 function place(){
  const c=getComputedStyle(hud),l=parseFloat(c.paddingLeft)||0,r=parseFloat(c.paddingRight)||0,b=parseFloat(c.paddingBottom)||0;
  const w=innerWidth-l-r,h=innerHeight-b,s=Math.min(1.26,Math.max(.85,Math.min(h/390,w/780)));
  const d=Math.round(51*s),k=Math.round(32*s),q=Math.round(28*s),gap=Math.round(15*s);
  const x=l+Math.min(w*.16,130*s),a=innerWidth-r-Math.min(w*.133,112*s),y=h-Math.max(d+16,Math.min(h*.205,95*s));
  const centers={move:[x,y,d],aim:[a,y,d],guard:[x,y-d-q-gap,q],roll:[x+d+q+gap,y,q],skill:[a-d-k-gap,y+11*s,k]};
  for(const [key,[i,j,z]] of Object.entries(centers))Object.assign(nodes[key].style,{left:i-z+'px',top:j-z+'px',width:2*z+'px',height:2*z+'px'});
 }
 function drag(e){
  let v=sticks.get(e.pointerId);if(!v)return;
  let x=e.clientX-v.x,y=e.clientY-v.y,f=Math.min(1,v.r/(Math.hypot(x,y)||1));
  v.dx=x*f*.65;v.dy=y*f*.65;v.el.style.setProperty('--u',x*f+'px');v.el.style.setProperty('--v',y*f+'px');
 }
 function up(e){
  let v=sticks.get(e.pointerId);if(!v)return;
  sticks.delete(v.id);v.el.style.removeProperty('--u');v.el.style.removeProperty('--v');
  if(v===joy){lastDir=e.type==='pointerup'&&Math.hypot(v.dx,v.dy)>3?{dx:v.dx,dy:v.dy,time:performance.now()}:null;joy=null}
  if(v===aim){aim=null;if(e.type!=='pointerup')pendingTap=false}
 }
 window.reset811=()=>{for(let id of sticks.keys())up({pointerId:id});gid=-1;guardMouse=guardTap=false;lastDir=null;tap=-1000};
 function down(e){
  if(!roomActive()||!hud.classList.contains('active'))return;
  const el=e.currentTarget,p=pos(e);
  if(el===V){
   if(p.y<27&&Math.abs(p.x-398)<26){e.stopImmediatePropagation();let now=performance.now();if(now-tap<340)pause();tap=now;return}
   if(canEnter()&&p.x>370&&p.y>27&&p.y<108){e.stopImmediatePropagation();visit('room');return}
   if(e.pointerType==='mouse'||buttons.some(b=>inside(p,b)))return;
  }
  e.stopImmediatePropagation();e.preventDefault();
  let left=el===L||el===V&&p.x<240;if(left?joy:aim)return;
  let ring=left?L:R,box=ring.getBoundingClientRect(),v={id:e.pointerId,el:ring,r:box.width*.285,x:el===V?e.clientX:box.left+box.width/2,y:el===V?e.clientY:box.top+box.height/2};
  touch=true;navMode=false;if(left){joy=v;lastDir=null}else{aim=v;pendingTap=true}
  sticks.set(v.id,v);try{el.setPointerCapture(v.id)}catch{}drag(e);
 }
 for(let el of [L,R,V]){el.addEventListener('pointerdown',down,true);el.addEventListener('lostpointercapture',up)}
 addEventListener('pointermove',e=>{if(sticks.has(e.pointerId)){drag(e);e.stopImmediatePropagation()}},true);
 for(let k of ['pointerup','pointercancel'])addEventListener(k,up,true);
 for(let k of ['resize','orientationchange','blur','pagehide'])addEventListener(k,()=>{window.reset811();place()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)window.reset811()});
 place();
 const bottom811=window.mobileTouchBottom;
 window.mobileTouchBottom=()=>{
  bottom811();if(canEnter())txt('点小地图进店',255,233,8,gold);
  nodes.skill.classList.toggle('cool',!!(hero.cd||hero.skillWait));nodes.roll.classList.toggle('cool',!!hero.rollCd);
 };
}
rep('window.mobileDiagnostics={',install.toString().slice(install.toString().indexOf('{')+1,-1)+'\nwindow.mobileDiagnostics={');
for(const [,js] of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(js);
fs.writeFileSync(base+'1.html',s,{flag:'wx'});
console.log('已生成',base+'1.html');