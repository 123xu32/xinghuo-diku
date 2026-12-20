'use strict';var cmd=[],backCmd=[],note=0,dirty=false,events={},storeData={},localStorage={getItem:function(k){return storeData[k]},setItem:function(k,v){dirty=true;storeData[k]=v}};
var gfx={fabric:function(c,p){cmd.push('p',c,p.length/2);for(let i=0;i<p.length;i++)cmd.push(p[i])},globalAlpha:1,strokeStyle:'#ffffff',lineWidth:1,fillStyle:'#ffffff',stack:[],
fillRect:function(x,y,w,h){cmd.push('r',this.fillStyle,x,y,w,h)},strokeRect:function(x,y,w,h){cmd.push('o',this.strokeStyle,x,y,w,h)},fillText:function(s,x,y){cmd.push('t',this.fillStyle,x,y,parseFloat(this.font.split(' ')[1]),this.textAlign,s)},
beginPath:function(){this.circle=null},arc:function(x,y,r){this.circle=[x,y,r]},moveTo:function(x,y){this.x=x;this.y=y},lineTo:function(x,y){this.X=x;this.Y=y},fill:function(){let z=this.circle;cmd.push('f',this.fillStyle,z[0],z[1],z[2])},stroke:function(){let z=this.circle;if(z)cmd.push('c',this.strokeStyle,z[0],z[1],z[2]);else cmd.push('l',this.strokeStyle,this.lineWidth,this.x,this.y,this.X,this.Y)},
save:function(){this.stack.push([this.fillStyle,this.strokeStyle,this.lineWidth,this.globalAlpha]);cmd.push('s')},restore:function(){let v=this.stack.pop();this.fillStyle=v[0];this.strokeStyle=v[1];this.lineWidth=v[2];this.globalAlpha=v[3];cmd.push('u')},rotate:function(a){cmd.push('a',a)},translate:function(x,y){cmd.push('m',x,y)},scale:function(x,y){cmd.push('z',x,y)},createLinearGradient:function(){return{addColorStop:function(k,col){if(k<.6)this.c=col},toString:function(){return this.c||'#ffcb79'}}},createRadialGradient:function(){return{addColorStop:function(k,col){if(k===0)this.c=col},toString:function(){return this.c+'44'}}},drawImage:function(img,a,b,c,d,x,y){if(arguments.length===9)cmd.push('d',a,b,c,d,x,y);else cmd.push('b')},setTransform:function(){cmd=[]}};
var nativeFocused=true;var canvas={complete:true,naturalWidth:480,style:{},getContext:function(){return gfx},setPointerCapture:function(){},getBoundingClientRect:function(){return {width:480,height:270,left:0,top:0}}};var document={getElementById:function(){return canvas},createElement:function(){return canvas},hasFocus:function(){return nativeFocused}};function matchMedia(){return {matches:false}}function requestAnimationFrame(){}function addEventListener(k,f){events[k]=f}


'use strict';
const V=document.getElementById('view'),g=V.getContext('2d');
const W=480,H=270,S=3;g.imageSmoothingEnabled=false;
const TAU=Math.PI*2, rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[(Math.random()*a.length)|0];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const colors={muted:'#a8bfd3',bg:'#050b1b',floor:'#101d35',floor2:'#142844',edge:'#25455e',gold:'#ffd46b',cream:'#fff2c8',cyan:'#73f6e9',red:'#ff625d',purple:'#c47bff',orange:'#ff7a32'};
let state='home',room=0,rooms=5,t=0,last=0,keys={},mouse={x:240,y:135,down:false},touches={},bullets=[],enemyBullets=[],enemies=[],sparks=[],bless=[],choice=[],shopChoice=[];
let hero,toast,toastT=0,shake=0,particles=[],audio,muted=false,high=0;try{high=+localStorage.emberHigh8||+localStorage.emberHigh7||+localStorage.emberHigh6||+localStorage.emberHigh5||+localStorage.emberHigh4||+localStorage.emberHigh3||+localStorage.emberHigh||0}catch(err){}
function say(s,n=2){toast=s;toastT=n}
const titles=["地牢锋鸣破夜声 · 摇滚","烽火曲 · 电子 (1)","烽火曲 · 电子"];
let runTrack=0,runNumber=0;
let soundEvents=[],voiceReady=0,weaponSpoken=-1,perfectReady=0;
function sound(id){if(muted||memory.effects===false)return;let name='s'+id;if(soundEvents.indexOf(name)<0)soundEvents.push(name)}
const actors=[{"name": "引灯人", "voice": "Huihui", "rate": 0, "pitch": 0, "texts": ["灯给我，你看好脚下。", "别怕，跟着这点光。", "借我一簇火！", "把黑夜点亮！", "接住了！", "灯还亮着，我就能走。", "天亮了。回家吧。"], "duration": [2.305, 1.976, 1.128, 1.258, 0.749, 2.066, 1.637]}, {"name": "潮汐使", "voice": "Yaoyao", "rate": -1, "pitch": -2, "texts": ["听，石头底下也有海。", "退到我身后。", "潮起，护我同伴！", "听令，归潮！", "随浪回去。", "给我，一口呼吸。", "潮水退了，路也开了。"], "duration": [2.784, 1.797, 2.227, 1.849, 1.503, 2.196, 2.753]}, {"name": "逐影客", "voice": "Yaoyao", "rate": 2, "pitch": -1, "texts": ["数到三？我已经到了。", "嘘，影子会告密。", "猜猜我在哪？", "慢了半步！", "还给你！", "差点，露馅了。", "这回，影子归我了。"], "duration": [1.821, 1.475, 1.034, 0.823, 0.784, 1.389, 1.59]}, {"name": "关羽", "voice": "Kangkang", "rate": -1, "pitch": -3, "texts": ["身可陷阵，义不可折。", "关某在此，谁敢拦路？", "青龙，出海！", "一刀，定乾坤！", "不自量力。", "这点伤，何足挂齿。", "诺已践，该归了。"], "duration": [2.656, 2.645, 1.698, 1.794, 1.095, 2.322, 2.074]}, {"name": "张飞", "voice": "Kangkang", "rate": 1, "pitch": 0, "texts": ["嘿！这扇门，够俺过吗？", "有胆的，都上来！", "燕人张飞在此！", "这一嗓子，听好了！", "挠痒痒呢！", "痛快！再来！", "哈哈！回去吃酒！"], "duration": [2.3, 1.69, 1.431, 1.679, 0.955, 1.462, 1.845]}, {"name": "赵云", "voice": "Kangkang", "rate": 1, "pitch": 2, "texts": ["你们先走，我来断后。", "子龙领命！", "龙影，七闪！", "随我，破围！", "休想越过我！", "还差一步，不能退。", "人都齐了。撤！"], "duration": [1.915, 0.999, 1.298, 1.231, 1.202, 1.732, 1.462]}, {"name": "马超", "voice": "Kangkang", "rate": 2, "pitch": 1, "texts": ["西凉的风，从不等人。", "听！是马蹄声。", "雷随我行！", "踏碎这座城！", "再快些！", "风还没停！", "追上风了。"], "duration": [1.693, 1.326, 0.868, 0.987, 0.739, 0.969, 0.895]}, {"name": "黄忠", "voice": "Kangkang", "rate": -1, "pitch": -1, "texts": ["嫌老夫慢？看那边的箭。", "看准了，就这一回。", "百步之内，必中！", "箭落如雨！", "早看见了。", "老骨头，还撑得住。", "这一箭，没白等。"], "duration": [2.708, 2.122, 1.721, 1.105, 1.156, 2.173, 1.927]}, {"name": "守窟熔像", "voice": "Kangkang", "rate": -2, "pitch": -4, "texts": ["再往前，便是熔炉。", "沉入炉底！", "大地，裂开！", "炉心，重燃！", "我的火，交给你了。", "契约仍在。", "这一下，我来挡。"], "duration": [3.306, 1.747, 2.196, 2.495, 2.869, 1.922, 2.682]}, {"name": "倒影之王", "voice": "Kangkang", "rate": -1, "pitch": -3, "texts": ["你带来了，我的另一张脸。", "看清自己。", "镜中人，起舞。", "我要撕碎这面镜子！", "把你的影子，交出来！", "坠入永夜！", "每一道裂痕，都是我。", "原来，我也会消失。"], "duration": [3.246, 1.634, 2.286, 2.078, 2.8, 1.589, 2.891, 2.789]}, {"name": "星铃", "voice": "Yaoyao", "rate": 1, "pitch": 3, "texts": ["欢迎回到星辉殿！", "出发啦！", "下一波，来了！", "请选择祝福。", "补给站到了。", "护盾已破！", "小心，首领出现！", "契约达成！", "挑战成功！", "再试一次吧。", "声音已开启。", "格挡耗尽。", "新形态，注意躲避！"], "duration": [1.772, 1.032, 1.592, 1.475, 1.24, 1.231, 1.863, 1.249, 1.249, 1.312, 1.484, 1.204, 1.908]}];
let spoken=null,voiceQueue=[],voiceClock=0,actorIndex=3,quoteIndex=0,selectedVoice=0;
const bio=['温和 · 领路','沉静 · 守护','机灵 · 轻快','沉稳 · 重诺','豪爽 · 洪亮','果决 · 护卫','骄傲 · 疾驰','老练 · 从容','熔炉低鸣','双重回声','电子和声'];
const sequence=[3,4,5,6,7,0,1,2,8,9,10];
function toneColor(i){return i<8?roles[i][3]:[orange,'#ff91ed',cyan][i-8]}
function silent(i){return muted||(i===10?memory.guide===false:memory.voices===false)}
function cutSpeech(all=false){
 voiceQueue=[];spoken=null;voiceReady=0;
 soundEvents=soundEvents.filter(v=>v[0]!=='v'&&(!all||v[0]!=='s'));soundEvents.push(all?'stopAll':'stopTalk')
}
function speak(i,j,weight=1,force=false){
 let a=actors[i];if(!a||!a.texts[j])return;
 if(!force&&spoken&&voiceReady>voiceClock&&weight<=spoken.weight&&(!silent(spoken.i)||silent(i)))return;
 let len=a.duration[j];voiceReady=voiceClock+len+.08;spoken={i,j,weight,start:voiceClock,end:voiceClock+max(1.14,len),line:a.texts[j]};
 soundEvents=soundEvents.filter(k=>k[0]!=='v');if(!silent(i))soundEvents.push('v'+i+'_'+j);else soundEvents.push('stopTalk')
}
function soon(i,j,delay,weight,scope=state){voiceQueue.push({i,j,time:voiceClock+delay,weight,scope})}
function voiceStep(dt){
 voiceClock+=dt;
 if(spoken&&spoken.end<=voiceClock)spoken=null;
 let queue=voiceQueue;voiceQueue=[];
 for(let z of queue){if(z.scope!==state)continue;if(z.time>voiceClock)voiceQueue.push(z);else speak(z.i,z.j,z.weight)}
}
function skillShout(){let h=hero;h.calls=(h.calls||0)+1;speak(h.role,h.calls%2?2:3,4)}
function callout(j,level=2){speak(10,j,level)}
function captions(){
 if(!spoken||memory.subtitles===false||['room','prepare','win','dead','shop','bless','pact','armory'].indexOf(state)<0)return;
 let i=spoken.i,who=actors[i].name,text=spoken.line,c=toneColor(i),y=state==='room'?237:state==='prepare'?40:state==='shop'?39:state==='pact'?17:state==='win'||state==='dead'?243:21;
 let w=max(116,23+8.2*who.length+7.6*text.length),x=240-w/2;
 rect(x,y-7,w,14,'#040918ed');rect(x,y-7,2,14,c);txt(who,x+8,y,7.2,c,'left');txt(text,x+16+who.length*8.2,y,7.2,cream,'left')
}
function soundMenu(){
 txt('声音与画面',240,25,15,cream);txt('当前曲目   /   '+titles[trackID()],240,45,8,cyan);
 let labels=['背景音乐','战斗音效','角色与首领语音','星铃系统播报','对白字幕'];
 ['music','effects','voices','guide','subtitles'].forEach((key,i)=>{
  btn(144,58+25*i,192,21,labels[i]+'    '+(memory[key]===false?'关':'开'),()=>{
   memory[key]=memory[key]===false;
   if(i===2||i===3)cutSpeech();
   if(memory[key]&&i<4){muted=false;if(i===2)speak(3,0,2,true);else if(i===3)callout(10);else sound(10)}
   saveProgress()
  })
 });
 btn(144,183,192,21,'首领震屏与命中停顿    '+(memory.soft?'关':'开'),()=>{memory.soft=!memory.soft;saveProgress()});
 btn(144,208,192,21,muted?'解除全部静音':'全部静音   M',audioSwitch);btn(144,234,192,22,'返回',()=>switchTo(audioFrom),true)
}
function trackID(){return runTrack}
function mixMessage(){
 let out=[trackID(),muted?0:1,memory.music!==false?1:0,runTrack?runNumber:0].concat(soundEvents).join(',');soundEvents=[];return out
}
function openStudio(){
 cutSpeech(true);switchTo('studio');actorIndex=3;quoteIndex=0;focusIndex=0;speak(actorIndex,quoteIndex,2,true)
}
function hear(i,j){
 actorIndex=i;quoteIndex=j;cutSpeech();speak(i,j,3,true)
}
function cycleStudio(step,actor){
 let i=actorIndex,j=quoteIndex,n=actors[i].texts.length;
 if(actor){i=sequence[(sequence.indexOf(i)+step+11)%11];j=0;focusIndex=sequence.indexOf(i)}
 else j=(j+n+step)%n;
 hear(i,j)
}
function studio(){
 let i=actorIndex,j=quoteIndex,p=actors[i],c=toneColor(i),x=313,y=91;
 g.drawImage(bg,0,0);rect(0,0,W,H,'#06091de8');glow(x,y,116,c,.17);
 txt('回声阁',18,20,15,cream,'left');txt(navMode?'LB / RB 换人    X / Y 选句    START 看转场':'左右换人    上下选句    空格重播    R 看转场',462,22,7,grey,'right');
 for(let k=0;k<11;k++){let z=sequence[k],X=16+(k%2)*71,Y=44+floor(k/2)*28;
  btn(X,Y,k===10?137:66,23,'',()=>hear(z,0));if(z===i){rect(X+2,Y+2,(k===10?137:66)-4,19,'#20384a');rect(X+2,Y+2,2,19,c)}
  txt(z===10?'星铃   /   系统向导':actors[z].name,X+(k===10?68:33),Y+11,8,toneColor(z))
 }
 rect(163,43,1,164,'#2c445d');
 for(let u=0;u<3;u++)strip(x,y,40,t*.56+u*TAU/3,.83,c+'a0',1.5,18);
 if(i<8){armedAvatar(i,x,y+sin(t*3)*1.7,i>=3?2.35:2.8)}
 else if(i===10){glow(x,y,34,c,.64);glyph(x,y,22,c);for(let u of [-1,1])glyph(x+u*19,y+6*sin(t*4),8,cream)}
 else{g.save();g.translate(x,y+sin(t*4));g.scale(1.34,1.34);if(i===8)tile(68,810,65,43,-32,-21);else tile(240,810,49,45,-24,-22);g.restore()}
 let active=spoken&&spoken.i===i&&spoken.j===j;
 for(let u of [-1,1])for(let z=0;z<14;z++){let h=active?2+abs(sin(t*13+z*8)*cos(t*7-z*.24))*(15-z*.56):1.6;rect(x+u*(56+z*4),y-h,2,2*h,c+'a0')}
 txt(p.name+'    /    '+bio[i],x,144,9,c);txt('「'+p.texts[j]+'」',x,163,9,cream);
 btn(190,182,56,21,'上一句',()=>cycleStudio(-1,false));btn(253,182,120,21,(active?'重播':'播放')+'   '+(j+1)+' / '+p.texts.length,()=>hear(i,j),true);btn(380,182,56,21,'下一句',()=>cycleStudio(1,false));
 if(active)rect(253,205,120*clamp((voiceClock-spoken.start)/p.duration[j],0,1),1.5,c);
 if(silent(i))btn(177,225,114,24,i===10?'开启星铃播报':'开启角色语音',()=>{muted=false;memory[i===10?'guide':'voices']=true;saveProgress();hear(i,j)});
 else txt('共 84 句原创对白',178,237,7.5,grey,'left');
 btn(296,225,163,24,'倒影之王   /   怒吼演出',()=>beginRoar(true),true);
 btn(16,225,137,24,'返回标题',back)
}


function weaponSound(id){sound(id)}
function tone(f){sound(f===730?14:f===135||f===100?12:f===210?17:f===750||f===600?18:f===820?13:15)}function chime(){sound(16)}


let audioFrom='home';function audioPanel(){audioFrom=state;switchTo('audio')}

/*WEB*/function txt(s,x,y,size=8,col=colors.cream,align='center',weight='700'){g.font=weight+' '+size+'px Microsoft YaHei, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)}
function box(x,y,w,h,fill='#0d1b31',edge='#355775'){g.fillStyle='#040913';g.fillRect(x+3,y+3,w-6,h-6);g.fillStyle=edge;g.fillRect(x+2,y,w-4,2);g.fillRect(x+2,y+h-2,w-4,2);g.fillRect(x,y+2,2,h-4);g.fillRect(x+w-2,y+2,2,h-4);g.fillStyle=fill;g.fillRect(x+3,y+3,w-6,h-6)}
function btn(x,y,w,h,label,fn,hot=false){let over=navMode?buttons.length===focusIndex:mouse.x>x&&mouse.x<x+w&&mouse.y>y&&mouse.y<y+h;box(x,y,w,h,hot?(over?'#ffd271':'#ffad42'):(over?'#173b50':'#10243a'),hot?'#ffeab0':over?colors.cyan:'#4d6b87');txt(label,x+w/2,y+h/2,8,hot?'#492013':over?colors.cyan:colors.cream);buttons.push({x,y,w,h,fn})}
function dot(x,y,r,c){g.fillStyle=c;g.fillRect((x-r)|0,(y-r)|0,(r*2+1)|0,(r*2+1)|0)}
function line(x,y,X,Y,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function circle(x,y,r,fill,stroke){g.beginPath();g.arc(x,y,r,0,TAU);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.stroke()}}
function glow(x,y,r,c,a=.5){cmd.push("h",c,x,y,r,a)}
const {cos,sin,hypot,atan2,round,min,max,floor,abs,PI}=Math,{cream,gold,cyan,red,orange,purple,muted:grey}=colors;
const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x),ink='#070b1f';let buttons=[],touch=matchMedia('(pointer:coarse)').matches,joy=null,aim=null;
function rect(x,y,w,h,f){g.fillStyle=f;g.fillRect(floor(x),floor(y),Math.ceil(w),Math.ceil(h))}
const sprites={
hero:['........kkk......','......kkhhykk....','.....khyyooobk...','....khyooorrrbk..','...khyorrroorrbk.','..khyoohyyyyyoork','..kyoyykdddddkork','.kyoykddddddddkrk','.krokdwwdddwwdkbk','.kbrkdwyd ddwydkbk'.replace(' ',''),'..kbkddddddddkbk.','...kkrrrrroookk..','..kyyyyyyhhhyork.','.krokobbbboorkbk.','.kbkkbdbbybbkkbk.','.khkkbbbyyybbkhk.','..kkbrroyyorrkk..','...kkbbbkkbbbkk..','....kddk..kddk...','....kkkk..kkkk...'],
shade:['.k.....kk....k.','.pk..kpppk..kp.','.kkkpuuuupkkk..','..kpuppppupk...','..kuuddddduk...','.kpddwwdwwdpk..','.kpddwwdwwdpk..','kpppddddddpppk.','kpkpuuuuuupkpk.','.k.kppppppk.k..','...kpkkpkpk....','....k..k..k....'],
mite:['...k.....k...','..kyo...oyk..','..kokkkkkok..','..krryoyrrk..','.krooyhyoork.','kroddoyodddrk','krdwwdddwwdrk','.krdddddddrk.','kookrrrrrkook','kk..k...k..kk'],
sentinel:['....kkkkk....','..kkcyyyckk..','.kccaaaaacck.','kccaadddaacck','kcaadyyydaack','kaadyyhyyd aak'.replace(' ',''),'kcaadyyydaack','.kcaadddaack.','..kkcaaackk..','.kaaccccc aak.'.replace(' ',''),'.kccccccccck.','kkkkkkkkkkkkk'],
boss:['k.................k','krk.....kyk.....krk','kork...kyhyk...krok','kforkkkfkykfkkkrofk','kffforffaaaaffroffk','.kfffaadddddaafffk.','..kkaadyyddyydakk..','.kafaaadoooodaaafk.','kaaffaaadddaaaffaak','kffakfayyyyya fkaffk'.replace(' ',''),'kafakfayhhhyafka fak'.replace(' ',''),'kfaakfayyyyya fkaafk'.replace(' ',''),'kook.kfaoooafk.kook','kkk..kffaaaffk..kkk','....kafakkka fak....'.replace(' ',''),'....kkkk...kkkk....']};
const pal={k:ink,h:'#fffabd',y:'#ffca4e',o:'#fb7928',r:'#bd3b2b',b:'#62203a',d:'#142039',w:'#fffde5',p:'#8153cc',u:'#d384ff',a:'#364969',c:'#6bd5d8',f:'#805069'};
function sprite(name,x,y,s=1,face=1,hit=false){let a=sprites[name];g.save();g.translate(round(x),round(y));g.scale(s*face,s);let X=-floor(a[0].length/2),Y=-floor(a.length/2);for(let j=0;j<a.length;j++)for(let i=0;i<a[j].length;i++){let p=a[j][i];if(pal[p])rect(X+i,Y+j,1,1,hit&&p!=='k'?'#ffeedb':pal[p])}g.restore()}
function lamp(x,y,s,face=1,lit=false,i=0){glow(x,y-2*s,15*s,roles[i][3],lit?.65:.24);g.save();g.translate(x,y);g.scale(s*face,s);scoutArt({role:i,face:1,facing:1,run:0,hemX:-6,hemY:0},0);g.restore()}
function fire(x,y,s=1,blue=false){glow(x,y-2*s,16*s,blue?cyan:orange,.5);for(let i=0;i<7;i++){let w=i<2?2:i<5?1:0,u=round(sin(t*9+i+x)*i*.23);rect(x+(u-w)*s,y-i*s,(2*w+1)*s,s,blue?'#22b9cf':orange);if(i<4)rect(x+u*s,y-i*s,s,s,i<2?cream:blue?cyan:gold)}}
function brick(x,y,w,h,n=0){rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,['#142842','#172f47','#14233c','#1d3650'][n%4]);rect(x+1,y+1,w-2,1,'#42627a');rect(x+1,y+2,1,h*.5,'#2c4961');rect(x+2,y+h-3,w-4,1,'#09162a')}
function seed(z){return()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296)}
function backdrop(){let r=seed(13);rect(0,0,W,H,'#061329');glow(353,110,176,'#148f9a',1);glow(350,118,92,'#57dfce',.9);
for(let i=0;i<28;i++){let x=r()*480,h=42+r()*134;rect(x,224-h,r()*32,h,'#0c254478');for(let j=0;j<5;j++)rect(x+r()*22,228-h+r()*50,2,4,'#67dfd945')}
for(let i=0;i<9;i++){let x=327+r()*150,w=3+r()*15;for(let j=0;j<200;j++)rect(x-j*.54,j,w,1,'#94fffb12')}
for(let s of [72,76,84,86])circle(351,110,s,null,'#81ffff77');for(let i=0;i<64;i++){let a=i*TAU/64;line(351+cos(a)*78,110+sin(a)*78,351+cos(a)*(i%4?80:83),110+sin(a)*(i%4?80:83),'#9fffffa6')}
for(let i=0;i<20;i++){let x=r()*480,h=8+r()*80;rect(x,223-h,8+r()*19,h+10,'#0b233e');rect(x,222-h,10,2,'#204462')}
for(let x of [221,253,433,467]){let y=56+r()*67;for(let j=0;j<13;j++)brick(x,y+j*13,18,13,j%4);brick(x-5,y-5,28,8);brick(x-3,y+3,24,5);for(let i=0;i<6;i++)rect(x+4+i%2*6,y+14+i*6,2,3,'#298097')}
for(let x=0;x<480;x+=6){let h=max(0,(abs(x-352)-68)*.84+sin(x/20)*15+r()*19);rect(x,0,8,h,'#071024');for(let j=0;j<3;j++)rect(x+j*2,h-2,2,r()*h*.5,'#071024')}
for(let [x,h] of [[238,68],[277,39],[442,79],[461,47],[212,107]]){for(let y=-2;y<h;y+=6){rect(x-1,y,4,5,ink);rect(x,y+1,2,3,'#283754');rect(x,y+4,2,3,ink)}brick(x-4,h,10,12);rect(x-2,h+2,6,6,'#eb792b');rect(x,h+2,2,6,'#ffe184');glow(x,h+5,22,'#ff9825',.47)}
for(let j=0;j<8;j++){for(let x=270+j*6;x<502;x+=23)brick(x,195+j*13+floor(abs(356-x)/19)*2,23,15,floor(r()*4))}
for(let i=0;i<155;i++){let x=270+r()*216,y=195+floor(abs(356-x)/19)*2;rect(x,y-r()*6,1+r()*3,2+r()*8,['#1c4960','#257379','#114154','#132f4c'][i%4]);rect(x,y,3,1,'#67a79d')}
let z=g.createLinearGradient(0,0,290,0);z.addColorStop(0,'#050b1b');z.addColorStop(.57,'#060d20ed');z.addColorStop(1,'#060d2000');rect(0,0,290,H,z);z=g.createLinearGradient(0,192,0,270);z.addColorStop(0,'#040a1800');z.addColorStop(1,'#030917');rect(0,190,W,80,z)}
let bg=document.createElement('canvas');bg.width=480;bg.height=270;backdrop();backCmd=cmd;cmd=[];
let rocks=[],hazards=[],wave=0,waveWait=0,clock=0,old='home',shop=[],previous=-1;
const perks=[['灯焰分叉','增加一束星火','远程每束 75%，近战 +20%',()=>hero.split++],['守夜之芯','技能冷却缩短 0.9 秒','施放保护延长 0.1 秒',()=>{hero.duration+=2;hero.night++}],['余烬回响','击杀额外获得 1 金币','施放技能期间额外获得 2',()=>hero.echo++],['潮汐步','翻滚冷却缩短 12%','移动速度提升 8%',()=>{hero.cool*=.88;hero.speed*=1.08}],['薄暮护符','护盾上限增加 1','立即回满护盾',()=>hero.shield=++hero.maxS],['炽热星核','攻击伤害提高 28%','对武器和专属技生效',()=>hero.power*=1.28],['星光涌动','普攻速度增加 24%','立即恢复 1 点生命',()=>{hero.delay/=1.24;hero.hp=min(hero.maxHp,hero.hp+1)}],['萤火伴星','召唤一只环绕灯灵','手动攻击时协同攻击',()=>hero.pets++]];
const layouts=[[[130,89],[350,89],[130,187],[350,187]],[[126,126],[354,126],[204,72],[276,72],[240,195]],[[175,92],[305,173],[92,185],[388,80]],[[132,165],[348,165],[241,87],[91,82],[389,82]],[[86,124],[394,124],[166,87],[314,87],[165,185],[315,185]]];
let field={x:20,y:46,X:788,Y:454},cam={x:0,y:0,z:1},traps=[],loot=[],door=null,flow=null,levelTime=0,stock=[],stallMode='',booth=0,guest=null,notice='',noticeTime=0;
const stoneHue=['#53dfbb','#64b9ff','#9d9bed','#d373cc','#e58942','#f97e31','#48dccb','#db63bd'];
function arena(){return room===5||room===7}
function visible(x,y,m=28){return (x-cam.x)*cam.z>-m&&(x-cam.x)*cam.z<480+m&&(y-cam.y)*cam.z>28-m&&(y-cam.y)*cam.z<245+m}
// Keep continuous camera state separate from the 3x render grid.
function pixelGrid(v){return round(v*3)/3}
function panAxis(origin,target,travel,margin,ramp,limit){
 if(!travel)return origin;
 let dir=travel>0?1:-1,over=(target-origin)*dir-margin;
 if(over<=0)return origin;
 // Ramp up by distance travelled outside the quiet zone. Each axis stops
 // immediately when its input stops, including diagonal motion along walls.
 let step=min(abs(travel),over),gap=max(0,ramp-(over-step));
 let pan=step-gap*(1-Math.exp(-step/ramp));
 return clamp(origin+dir*max(0,pan),0,limit)
}
function followCam(travel=false){
 if(arena()){
  if(cam.z===1)cam={x:-30,y:-17,z:8/9};
  return
 }
 let x=hero.x-240,y=hero.y-142,dx=x-cam.lastX,dy=y-cam.lastY;
 // Rebase both axes on room entry and portal jumps, never sweep across the level.
 if(!travel||cam.z!==1||!Number.isFinite(dx)||abs(dx)>128||abs(dy)>128){
  cam={rawX:clamp(x,0,328),rawY:clamp(y,0,223),z:1}
 }else{
  cam.rawX=panAxis(cam.rawX,x,dx,14,7,328);
  cam.rawY=panAxis(cam.rawY,y,dy,9,5,223)
 }
 cam.lastX=x;cam.lastY=y;
 cam.x=pixelGrid(cam.rawX);cam.y=pixelGrid(cam.rawY)
}

function worldMouse(){return {x:cam.x+mouse.x/cam.z,y:cam.y+mouse.y/cam.z}}
function blocked(x,y,r){if(x<field.x+r||x>field.X-r||y<field.y+r||y>field.Y-r)return true;for(let j=0;j<rocks.length;j++){let a=rocks[j];if(abs(a.x-x)<r+a.w&&abs(a.y-y)<r+a.w)return true}return false}
function worldSetup(){
 traps=[];loot=[];levelTime=0;flow=null;stallMode='';door=null;
 field=arena()?{x:-8,y:34,X:488,Y:242}:{x:20,y:46,X:788,Y:454};
 followCam();makeStock();
 if(arena()){
  for(let x of [20,460])for(let y of [116,140,164])rocks.push({x,y,w:12,hp:Infinity});
  return
 }
 rocks=[];door={x:240,y:87};runes=[{x:92,y:222,cd:0},{x:525,y:244,cd:0},{x:704,y:373,cd:0}];
 portals=[{x:50,y:83},{x:748,y:419}];
 function put(x,y,w=1,h=1,type=0){
  for(let a=0;a<w;a++)for(let b=0;b<h;b++){
   let u=x+24*a,v=y+24*b;
   if(u<38||v<61||u>770||v>437||rocks.some(o=>abs(u-o.x)<24&&abs(v-o.y)<24)||[hero,door].concat(portals,runes).some(o=>hypot(o.x-u,o.y-v)<38))continue;
   rocks.push({x:u,y:v,w:12,crystal:type!==0,box:type===1,hp:type===1?16:type===2?25:Infinity})
  }
 }
 let z=room;
 for(let a of [[104,97,2],[104,121,1,2],[310,95,1,2],[362,190,3],[77,286,1,3],[101,334,3],[248,311,1,3],[320,404,3],[470,116,3],[518,140,1,2],[600,282,1,3],[624,330,2],[713,214,2],[484,354,2],[677,96,2]])put(a[0],a[1],a[2],a[3]);
 let designs=[
 [[160,223,3],[384,300,2,2],[476,222,1,3],[645,164,3],[690,380,1,2]],
 [[171,198,1,3],[294,242,3],[401,112,1,3],[450,275,3],[620,87,1,3],[684,259,2],[218,405,1,2]],
 [[75,190,3],[275,204,1,3],[398,86,1,2],[366,277,4],[437,300,1,2],[596,200,3],[644,224,1,2],[536,409,3]],
 [[153,214,4],[340,229,1,4],[421,307,1,3],[442,179,2],[603,150,1,3],[647,186,2],[691,286,1,4],[534,392,1,2]],
 [[116,220,3],[271,225,1,2],[367,270,3],[368,294,1,2],[463,207,1,3],[602,116,1,3],[626,164,2],[622,244,3],[678,385,1,3],[189,361,1,2]],
 [],[[157,226,1,3],[181,274,2],[312,214,1,3],[392,109,2],[389,258,1,4],[414,330,2],[475,189,1,3],[569,216,3],[618,168,1,2],[688,261,1,4],[558,403,3],[177,395,3]]
 ];
 for(let a of designs[z])put(a[0],a[1],a[2],a[3]);
 for(let a of [[161,149],[313,143],[127,310],[241,272],[387,214],[324,380],[566,138],[683,119],[492,308],[646,354],[573,330],[737,237],[520,378],[620,411],[72,386],[457,87]])put(a[0],a[1],1,1,(a[0]+z)%3?1:2);
 if(!rocks.some(o=>o.crystal&&!o.box))put(447,387,1,1,2);
 if(z===6){runes[0]={x:68,y:193,cd:0};runes[2]={x:740,y:315,cd:0}}
 if(z===4||z===6){
  let spots=z===4?[[221,206],[247,206],[340,164],[365,164],[101,263],[128,263],[301,330],[326,330],[541,292],[565,292],[705,159],[705,184],[558,376],[583,376],[204,125]]:
   [[189,185],[215,185],[241,185],[350,137],[350,162],[103,231],[103,257],[280,296],[280,321],[428,244],[453,244],[543,191],[568,191],[641,258],[666,258],[697,372],[722,372],[440,388],[465,388],[200,331],[200,356]];
  for(let a of spots)if(!blocked(a[0],a[1],11))traps.push({x:a[0],y:a[1],offset:(floor(traps.length/2)%4)*.73,cycle:-1,used:new Set()})
 }
}
function flowMap(target){
 let tx=round((target.x-32)/12),ty=round((target.y-58)/12),id=ty*63+tx;
 if(flow&&flow.rocks===rocks&&flow.id===id)return flow;
 let nodes=flow&&flow.rocks===rocks?flow.nodes:[],cost=[],queue=[],origin=-1,near=100000;
 if(!nodes.length)for(let j=0;j<33;j++)for(let i=0;i<63;i++){
  let x=32+i*12,y=58+j*12;nodes.push(blocked(x,y,6)?null:{x,y})
 }
 for(let k=0;k<nodes.length;k++){let p=nodes[k];cost[k]=1e6;if(!p)continue;
  let u=abs(p.x-target.x)+abs(p.y-target.y);if(u<near){origin=k;near=u}}
 if(origin>=0){cost[origin]=0;queue.push(origin)}
 for(let j=0;j<queue.length;j++){
  let k=queue[j];for(let dir=0;dir<4;dir++){let step=dir===0?-63:dir===1?63:dir===2?-1:1;
   let n=k+step;if(!nodes[n]||cost[n]<=cost[k]+1||abs(nodes[n].x-nodes[k].x)>12)continue;
   cost[n]=cost[k]+1;queue.push(n)
  }
 }
 flow={nodes,cost,id,rocks};return flow
}
function nextNode(e,target){
 if(arena())return route(e,target)[0];
 let m=flowMap(target),best=1e6,q=null,tx=round((e.x-32)/12),ty=round((e.y-58)/12);
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
  if(tx+i<0||tx+i>=63)continue;
  let k=tx+i+(ty+j)*63,p=m.nodes[k];if(!p)continue;let n=m.cost[k]*15+d(p,e);
  if(n<best&&lane(e,p,5.98)){best=n;q=p}
 }return q
}
function pathMove(e,a,v,dt){
 let goal=decoy(e);if(!lane(e,goal,6)){
  if(!e.goal||levelTime>=e.routeTime||d(e,e.goal)<2){e.goal=nextNode(e,goal);e.routeTime=levelTime+.26}
  if(e.goal)a=angle(e,e.goal)
 }else e.goal=null;
 move(e,cos(a)*v*dt,sin(a)*v*dt)
}
function coin(x,y,s=1){
 g.save();g.translate(x,y);g.scale(s,s);circle(0,1,5,'#8d4323',ink);circle(0,0,4.6,'#ffbb2d','#fff3ac');rect(-2,-2,4,4,'#a15c21');rect(-1,-1,2,2,'#ffde58');rect(-3,-3,3,1,cream);g.restore()
}
function gain(a,n){
 hero.coins+=n;loot.push({x:a.x,y:a.y,n,life:.66});if(loot.length>14)loot.shift()
}
function spikeTick(dt){
 levelTime+=dt;loot=loot.filter(z=>(z.life-=dt)>0);
 for(let z of traps){
  let q=(levelTime+z.offset)/3.6,cycle=floor(q),v=(q-cycle)*3.6;
  if(cycle!==z.cycle){z.used.clear();z.cycle=cycle}
  z.rise=v>2.93&&v<3.47?clamp(min(v-2.93,3.47-v)*12,0,1):0;z.warn=v>=2.08&&v<=2.93?(v-2.08)/.85:0;
  if(z.rise<.36)continue;
  for(let o of [hero].concat(enemies)){
   if(z.used.has(o)||o.hp<=0||abs(o.x-z.x)>12||abs(o.y-z.y)>11)continue;
   z.used.add(o);if(o===hero){hurt(1,true);if(state!=='room')return}
   else if(o.type!=='boss')damage(o,8,998)
  }
 }
}
function trapArt(z){
 let x=z.x,y=z.y,c=z.rise?red:z.warn?gold:'#74869e';
 rect(x-12,y-10,24,20,ink);rect(x-11,y-9,22,18,z.warn?'#633125':'#302639');rect(x-10,y-8,20,16,'#19172e');
 for(let s of [-1,1]){rect(x-10,y+s*8,21,1,c);for(let n of [-1,1])rect(x+9*n-1,y+s*6,2,2,c)}
 if(z.warn){rect(x-10,y-7,20*z.warn,2,orange);glow(x,y,17,orange,.42);txt('!',x,y-15,10,gold)}
 for(let j=0;j<2;j++)for(let k=-1;k<=1;k++){
  let X=x+k*6,Y=y+j*7-2;rect(X-2,Y-2,5,4,ink);
  let v=3+(z.rise||0)*12;cloth(c,[X-2,Y,X,Y-v,X+2,Y]);if(v>4)cloth(cream,[X-2,Y,X,Y-v,X,Y-3])
 }
}
function fieldArt(){
 let c=stoneHue[room];
 if(arena()){
  g.save();g.translate(-30,-17);g.scale(9/8,9/8);tile(0,room===5?270:monarch&&monarch.phase===2?1410:540,480,270,0,0);g.restore()
 }else{
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   let x=20+i*144,y=46+j*144;if(visible(x+72,y+72,80))tile(room%3*144,3790+floor(room/3)*144,144,144,x,y)
  }
  for(let x=0;x<=792;x+=24){if(visible(x,37))brick(x,25,24,21,floor(x/24)%4);if(visible(x,461))brick(x,454,24,22,floor(x/24)%4)}
  for(let y=24;y<=458;y+=22)for(let x of [0,788])if(visible(x,y))brick(x,y,22,22,1);
  for(let x=54;x<788;x+=98)for(let y of [43,461])if(visible(x,y))fire(x,y,1.3,room<3||room===6);
  for(let z of traps)if(visible(z.x,z.y))trapArt(z);
  if(visible(door.x,door.y,60)){let x=door.x,y=door.y;glow(x,y,37,gold,.26);g.save();g.translate(x,y);g.scale(.8,.8);tile(0,4320,72,72,-36,-56);g.restore();rect(x-27,y+10,54,11,'#291628');txt('金 灯 铺',x,y+15,7.5,gold)}
 }
 floorArt();
 for(let a of rocks)if(visible(a.x,a.y)){tile((room%4*3+(a.box?1:a.crystal?2:0))*32,4230+floor(room/4)*40,32,40,a.x-16,a.y-22);if(a.crystal&&a.hp<15)line(a.x-4,a.y-9,a.x+4,a.y+6,ink,1.7)}
}
function fieldHud(){
 if(state!=='room'||arena())return;
 let X=390,Y=33,w=83,h=43;
 if(hero.x-cam.x>375&&hero.y-cam.y<84)X=7;
 rect(X-2,Y-2,w+4,h+4,'#040919ce');rect(X,Y,w,h,'#14223be1');
 function mark(a,c,r=1){dot(X+1+(a.x-20)/768*(w-3),Y+1+(a.y-46)/408*(h-3),r,c)}
 for(let a of rocks)mark(a,a.crystal?'#806848':'#48556e',1);
 for(let z of traps)mark(z,z.rise?red:'#a76439',.7);
 for(let a of portals)mark(a,purple,1.3);
 for(let a of enemies)if(a.hp>0)mark(a,'#ff746a',1.05);
 mark(door,gold,1.9);mark(hero,cyan,1.8);
 let near=canEnter();if(near){btn(182,185,116,19,navMode?'View  进入金灯铺':'B   进入金灯铺',()=>visit('room'),true)}
 else{rect(X-2,Y+h+2,w+4,11,'#060f21d8');txt((navMode?'View':'B')+'  金灯铺   '+round(d(hero,door)/10)+' 步',X+w/2,Y+h+7,6.5,gold)}
}


function move(e,dx,dy,r=6){if(!blocked(e.x+dx,e.y,r))e.x+=dx;if(!blocked(e.x,e.y+dy,r))e.y+=dy}
function burst(x,y,c,n=5){for(let i=0;i<n;i++)particles.push({x,y,vx:rnd(-50,50),vy:rnd(-50,50),life:rnd(.1,.45),c})}
function obstructed(o,a){if(!rocks.length)return false;let n=Math.ceil(d(o,a)/6);for(let i=1;i<n;i++)if(blocked(o.x+(a.x-o.x)*i/n,o.y+(a.y-o.y)*i/n,1))return true;return false}function nearest(o){let e=null,m=1e5;for(let a of enemies){let r=d(o,a);if(r>=m)continue;if(obstructed(o,a))r+=800;if(r<m){e=a;m=r}}return e}
function roll(){let h=hero;if(action||state!=='room'||h.rollCd)return;let [x,y]=movement();if(!x&&!y)x=h.face;h.rx=x;h.ry=y;h.stroke=null;h.rollCd=h.cool;h.roll=.16;flash('ghost',h.x,h.y,roles[h.role][3],.22,16,atan2(y,x));h.inv=max(.32,h.inv);tone(730,.14,'sine',.055)}
const artNames=['焰火战神','天瀑潮生','次元斩'];
const artText=['化身 8 秒，临时护盾 +5，按住攻击轮发火球和激光','召唤多道水柱从天而降，覆盖附近敌群，护盾多 2 格','双匕出鞘，化影穿行，一击斩开大范围空间'];
function ignite(){
 let h=hero;if(h.role>=3)return unleash();
 if(state!=='room'||h.core||h.cd>0||action||h.roll)return;
 let a=aimAngle(),i=h.role;
 h.guard=false;h.guardId=null;h.guardFx=null;h.stroke=null;h.charge=0;h.fire=0;
 heldShot=false;h.aimLock=.24;turnTo(h,a);hitPause=0;toastT=0;
 h.cd=[20,11,10][i]-.9*h.night;h.inv=max(h.inv,[.34,.52,.76][i]+.1*h.night);
 skillShout();sound(340+i);skillTag=1.1;
 if(i===0){
  h.core=8;h.pyre={armor:5,age:0,count:0,side:0,pose:0,angle:a,beam:null};
  flash('sunburst',h.x,h.y,orange,.55,55,a,1);burst(h.x,h.y,gold,16);return
 }
 let q=action={i:i===1?5:6,c:roles[i][3],origin:{x:h.x,y:h.y},x:h.x,y:h.y,a,age:0,d:i===1?.84:.76,hits:new Set(),centers:[]};
 if(i===1)callTide(q);
 else{
  let len=0;
  for(let j=2;j<=89;j+=2){
   if(blocked(h.x+cos(a)*j,h.y+sin(a)*j,6))break;
   len=j
  }
  q.len=len;q.x+=cos(a)*len*.5;q.y+=sin(a)*len*.5;q.radius=127
 }
}
function callTide(q){
 let h=hero,list=enemies.filter(e=>e.hp>0&&visible(e.x,e.y,0)&&d(h,e)<244).sort((a,b)=>d(h,a)-d(h,b));
 function place(x,y,phase,r,force){
  x=clamp(x,field.x+7,field.X-7);y=clamp(y,field.y+7,field.Y-7);
  if(q.centers.some(v=>hypot(v.x-x,v.y-y)<(force?24:34)))return;
  q.centers.push({x,y,at:.115+phase*.112,r,hit:false})
 }
 for(let e of list.slice(0,7))place(e.x,e.y,.23*(q.centers.length%3),41,true);
 let e=list[0],cx=e?h.x+(e.x-h.x)*.64:h.x+cos(q.a)*40,cy=e?h.y+(e.y-h.y)*.64:h.y+sin(q.a)*40;
 place(cx,cy,0,45,false);
 for(let j=0;j<25&&q.centers.length<13;j++){
  let a=q.a+2.4*j,r=51+floor(j/6)*31;
  place(cx+r*cos(a),cy+r*sin(a)*.81,(j%5)*.24,39,false)
 }
 q.centers.sort((a,b)=>a.y-b.y)
}
function scoutAction(q,h){
 if(q.i===5){
  for(let pt of q.centers){
   if(pt.hit||q.age<pt.at)continue;
   pt.hit=true;
   for(let e of enemies)if(e.hp>0&&d(e,pt)<pt.r+e.r&&!q.hits.has(e)){
    q.hits.add(e);heroicHit(e,151,1);if(e.type!=='boss')e.slow=max(e.slow||0,1.1)
   }
   for(let b of rocks.slice())if(b.crystal&&d(b,pt)<pt.r)chip(b,90);
   if(!q.splash){q.splash=true;shake=memory.soft?0:1.8;sound(343)}
  }
 }else{
  let u=easeCut(q.age,.115,.208);
  h.x=q.origin.x+cos(q.a)*q.len*u;h.y=q.origin.y+sin(q.a)*q.len*u;
  if(q.age>=.296&&!q.cut){
   q.cut=true;sound(344);shake=memory.soft?0:2.3;
   for(let e of enemies)if(e.hp>0&&d(e,q)<q.radius+e.r){
    q.hits.add(e);heroicHit(e,186,2);
    flash('sever',e.x,e.y,'#edacff',.33,37,q.a+(q.hits.size%2?.67:-.84),1)
   }
   for(let b of rocks.slice())if(b.crystal&&d(b,q)<q.radius)chip(b,120)
  }
 }
 if(q.age>=q.d)action=null
}
function godTick(h,dt){
 let z=h.pyre;if(!z)return;
 z.age+=dt;z.pose=max(0,z.pose-dt);
 if(z.age>=8-1e-7){
  h.core=0;h.pyre=null;h.fire=0;h.charge=0;
  burst(h.x,h.y,gold,14);flash('pulse',h.x,h.y,gold,.33,30);return
 }
 if(z.beam){
  z.beam.life-=dt;
  if(z.beam.life<=0)z.beam=null;
  else burnRay(h,z)
 }
}
function godScale(z){return (.41+.59*easeCut(z.age,0,.205)+.13*sin(PI*clamp(z.age/.32,0,1)))*(1-.46*easeCut(z.age,7.83,.17))}
function palm(h,z,n){
 let s=godScale(z),active=z.pose>0&&z.side===n,a=z.angle,phase=1-z.pose/.32;
 let flex=active?1-easeCut(phase,.62,.38):0;
 let idleX=n*(19+sin(t*4+n)),idleY=-2+sin(t*5+n)*1.7;
 if(!active&&z.pose>0&&n*cos(a)>.34){
  let fold=easeCut(z.pose,0,.12);
  idleX-=n*fold*4;idleY+=n*7*fold
 }
 let dist=24-4*sin(PI*clamp(phase*3,0,1));
 let dx=dist*cos(a)-n*7*sin(a),dy=dist*sin(a)+n*7*cos(a);
 let x=h.x+s*(idleX*(1-flex)+dx*flex),y=h.y+s*(idleY*(1-flex)+dy*flex);
 return {x,y,active,flex}
}
function godShoot(h,a){
 let z=h.pyre;turnTo(h,a);h.aimLock=.31;
 z.count++;z.angle=a;z.side=z.count%2?-1:1;z.pose=.32;
 h.fire=max(.245,.332*h.delay/.18);
 let pt=palm(h,z,z.side),force=h.power*(1+h.split*.13);
 if(z.side<0){
  let ball=cast(pt.x,pt.y,a,320,37*force,false,5,'#ff741c');
  ball.kind=3;ball.solar=true;ball.life=1.14;
  if(obstructed(h,pt)||blocked(pt.x,pt.y,1)||enemies.some(e=>e.hp>0&&d(h,e)<25+e.r&&cos(angle(h,e)-a)>.54)){
   ball.x=h.x+cos(a)*7;ball.y=h.y+sin(a)*7;
   detonateSun(ball);ball.life=0
  }else ball.a=atan2(112*sin(a)+h.y-pt.y,112*cos(a)+h.x-pt.x)
  sound(345)
 }else{
  z.beam={life:.224,hit:new Set(),force:34*force,length:0};burnRay(h,z);sound(346)
 }
 if(h.pets&&!h.petTime){h.petTime=.85;for(let j=0;j<h.pets;j++)cast(h.x,h.y,a+.08*j,230,17*h.power,false,3,cyan,1)}
}
function burnRay(h,z){
 let beam=z.beam,pt=palm(h,z,1),a=z.angle,dx=cos(a),dy=sin(a),length=0;
 for(let u=2;u<=239;u+=3){
  if(blocked(pt.x+dx*u,pt.y+dy*u,1))break;length=u
 }
 if(obstructed(h,pt))length=0;
 beam.length=length;
 for(let e of enemies){
  if(e.hp<=0||beam.hit.has(e))continue;
  let x=e.x-pt.x,y=e.y-pt.y,u=x*dx+y*dy,v=abs(x*dy-y*dx);
  if(u>=-24-e.r&&u<=length+e.r&&v<9+e.r&&!obstructed(h,e)){
   beam.hit.add(e);damage(e,beam.force,5);burst(e.x,e.y,orange,4)
  }
 }
 for(let b of rocks.slice())if(b.crystal&&!beam.hit.has(b)&&hypot(pt.x+dx*length-b.x,pt.y+dy*length-b.y)<b.w+6){
  beam.hit.add(b);chip(b,beam.force)
 }
}
function detonateSun(b){
 if(b.detonated)return;b.detonated=true;
 flash('sunburst',b.x,b.y,orange,.38,41,b.a,1);
 burst(b.x,b.y,gold,12);sound(11);
 for(let e of enemies)if(e.hp>0&&d(e,b)<41+e.r&&!obstructed(e,b))damage(e,b.dmg,3)
}

function foamRing(x,y,r,k,c){
 g.save();g.translate(x,y);g.scale(1,.49);
 for(let j of [-1,1]){
  edgeBand(0,0,r,j*PI*.5,2.98,4*k,2,tintCut(c,k),15);
  edgeBand(0,0,r+2,j*PI*.5,2.82,1.1,2,tintCut('#eeffff',k),14)
 }
 g.restore()
}
function cataract(p,index){
 let u=action.age-p.at,hit=clamp(u/.55,0,1),k=(1-easeCut(u,.16,.37))*(memory.soft?.53:1);
 let top=max(110,p.y-cam.y+28),drop=1-easeCut(u,-.115,.115);
 if(u<-.117||u>.56)return;
 let width=(8+sin(index*7)*2.1)*(1+.37*sin(hit*PI)),r=width*k;
 g.save();g.translate(p.x,p.y);
 let bottom=-top*drop,roof=-top*(1-easeCut(u,.105,.245));
 if(roof<bottom-1){
  let h=bottom-roof;
  for(let j=0;j<3;j++){
   let a=[],w=[],z=[1.39,1,.53][j]*r;
   for(let m=0;m<=13;m++){
    let f=m/13,s=sin(f*6+index+u*12);
    a.push(s*z*.24,roof+h*f);
    w.push(z*(.7+.19*s+.38*f*f)*min(1,(1-f)*9+.24))
   }
   silk(a,w,tintCut(['#1266dd','#15bffa','#94ffff'][j],k*[.23,.47,.62][j]))
  }
  for(let j=0;j<4;j++){
   let offset=(j-1.5)*r*.45,phase=(j*.218+u*2+1)%1;
   comet(offset+4,roof,offset-1,bottom,4*sin(j*8+u*11),j%2?1.23:.63,'#f2ffff',k*.93);
   if(!memory.soft)line(offset*2,roof+phase*h,offset*2-1,min(bottom,roof+phase*h+22),tintCut('#c0fffb',k),.72)
  }
  glow(0,bottom,20,'#28d8ff',k*.53)
 }
 g.restore()
}
function crestSpray(p,index){
 let u=action.age-p.at;if(u<0||u>.53)return;
 let hit=clamp(u/.55,0,1),k=(1-easeCut(u,.16,.37))*(memory.soft?.54:1);
 g.save();g.translate(p.x,p.y);
 {
  let spread=1-(1-hit)*(1-hit);
  for(let j=0;j<(memory.soft?4:8);j++){
   let side=j%2?-1:1,X=side*(6+spread*(13+11*sin(j*33.2))),Y=-sin(PI*min(1,hit*1.57))*(17+11*cos(j*19.6+index));
   comet(side*3,0,X,Y,-side*8,2.13,j%3?'#4cdaff':'#effffe',k*.92,8);
   dot(X+side*2,Y-3,1,tintCut('#dcffff',k));
  }
  pointFlash(0,0,12,'#c0ffff',k)
 }
 g.restore()
}
function blackRift(q){
 let p=q.age,k=easeCut(p,.063,.149)*(1-easeCut(p,.42,.297))*(memory.soft?.61:1);
 if(k<.01)return;
 let R=q.radius*(.35+.65*easeCut(p,.062,.24)),bloom=easeCut(p,.249,.095);
 g.save();g.translate(q.x,q.y);g.rotate(q.a);
 circle(0,0,R,tintCut('#050218',k*.56));glow(0,0,R,'#5114ae',k*.27);
 for(let j=0;j<4;j++){
  let a=j*PI*.5+.55+easeCut(p,.063,.46)*1.56;
  edgeBand(0,0,R-4,a,1.54,21,4,tintCut('#09041b',k*.8),16);
  edgeBand(0,0,R-4,a,1.53,4,4,tintCut('#8040eb',k),16);
  edgeBand(0,0,R-3,a,1.42,1.32,4,tintCut('#e4baff',k),15);
 }
 for(let j=0;j<7;j++){
  let delay=.159+.023*j,t0=easeCut(p,delay,.083),life=k*(1-easeCut(p,delay+.16,.263));
  if(t0<=0||life<.01)continue;
  g.save();g.rotate([-.37,.52,-.88,1.34,.06,-.53,.39][j]);
  let y=(j<5?sin(j*11+2)*R*.59:0),L=R*(j<5?.96:1.17),X=-L+2*L*t0;
  g.translate(0,y);let bow=j%2?10:-9;
  let w=(j>=5?13:5)*(1-.47*easeCut(p,.32,.27));
  comet(-L,0,X,0,bow,w*1.45,'#7b25ff',life*.88,24);
  comet(-L,0,X,0,bow,w,'#060312',life,24);
  comet(-L,0,X,0,bow+w*.56,1.72,'#d898ff',life,24);
  comet(-L,0,X,0,bow+w*.58,.78,'#ffffff',life,24);
  pointFlash(X,0,j>=5?17:7,'#e393ff',life);
  g.restore()
 }
 if(!memory.soft)for(let j=0;j<25;j++){
  let r=R*(.51+.56*bloom+.2*cos(j*7)),a=j*2.4+.83*p;
  g.save();g.translate(cos(a)*r,sin(a)*r);g.rotate(a+.61);
  cloth(tintCut(j%3?'#ab5aff':'#fffaff',k),[-7,0,4,-2,9,0,0,2]);
  cloth(tintCut('#100527',k),[-6,0,4,-1.5,6,0]);g.restore()
 }
 pointFlash(0,0,39,'#eeadff',k*bloom);g.restore()
}
function scoutFloor(){
 let q=action;if(!q||q.i<5)return;
 if(q.i===5){
  for(let j=0;j<q.centers.length;j++)cataract(q.centers[j],j);
  for(let p of q.centers){
   let u=clamp((q.age-p.at)/.57,0,1),k=(1-u)*(memory.soft?.7:1);
   if(!k)continue;
   let r=p.r*(.28+.72*(1-(1-u)*(1-u)));
   foamRing(p.x,p.y,r,k,'#3bcfff');
   if(u>.1)foamRing(p.x,p.y,r*.61,k,'#7dfcff')
  }
 }else blackRift(q)
}
function daggers(n,u){
 let open=easeCut(u,0,.086)*(1-easeCut(u,.59,.17));
 let x=n*(3+10*open),y=-2+sin(u*10+n)*4;
 line(n*4,0,x,y,'#0b0626',5);line(n*4,0,x,y,'#9e5aea',2.5);
 g.save();g.translate(x,y);g.scale(n*max(.035,open),1);g.rotate(-1.45+open*1.1+.44*n*cos(u*10));
 glow(7,0,11,'#a352ff',open*.7);
 cloth('#130826',[-4,-1,2,-1,4,-3,19,-4,15,1,4,2,1,1,-4,1]);
 cloth('#974cff',[2,0,6,-2,20,-5,14,-.2,7,1.8]);
 cloth('#fff2ff',[3,1,8,.3,20,-5,13,0,8,1.7]);
 line(2,-3,2,3,'#efc7ff',1.35);rect(-1.7,-1.6,3.5,3.5,'#6733a2');
 pointFlash(17,-4,4,'#dda6ff',open);g.restore()
}
function scoutCast(h,q){
 let u=q.age;
 if(q.i===5){
  for(let j=0;j<q.centers.length;j++)crestSpray(q.centers[j],j);
  g.save();g.translate(h.x,h.y);g.scale(h.face,1);
  scoutArt(h,sin(h.pace)*h.run);
  for(let j of [-1,1]){
   let X=j*9,Y=-10-6*sin(PI*u/q.d);
   line(j*4,0,X,Y,ink,5);line(j*4,0,X,Y,'#58bde4',2.4);
   pointFlash(X,Y,7,'#8bffff',1);glow(X,Y,11,cyan,.57)
  }
  g.restore();
  for(let j=0;j<2;j++)foamRing(h.x,h.y+6,19+j*10,.77,'#65ecff');
  return
 }
 let hidden=u>.115&&u<.39;
 if(u>.095&&u<.57){
  let k=1-easeCut(u,.32,.25);
  for(let j of [-1,1]){
   let v=j*7;
   comet(q.origin.x,q.origin.y+v,h.x,h.y+v,j*9,13,'#07041b',k);
   comet(q.origin.x,q.origin.y+v,h.x,h.y+v,j*12,1.4,'#c684ff',k)
  }
 }
 g.save();g.translate(h.x,h.y);g.scale(h.face,1);
 if(hidden){
  g.rotate(atan2(sin(q.a),h.face*cos(q.a)));
  cloth('#030210',[-46,4,-21,-6,-12,-5,0,-11,8,-5,11,2,2,7,-12,9,-8,4]);
  line(0,-3,7,-4,'#f095ff',1.7)
 }else scoutArt(h,0);
 for(let n of [-1,1])daggers(n,u);
 g.restore()
}

function cinderTongue(x,y,w,H,phase,base,light){
 let bend=w*.67*sin(phase),height=H*(.87+.13*cos(phase*1.43));
 cloth(base,[x-w,y,x-w*1.14,y-height*.43,x+bend-w*.48,y-height*.67,x+bend*1.4,y-height,x+bend+w*.47,y-height*.69,x+w,y-height*.44,x+w*.72,y]);
 cloth(light,[x-w*.57,y,x-w*.74,y-height*.35,x+bend,y-height*.71,x+w*.35,y-height*.45,x+w*.58,y])
}
function solarShot(b){
 g.save();g.translate(b.x,b.y);g.rotate(b.a);
 glow(0,0,25,'#ff6b12',.86);
 for(let j=-1;j<=1;j++){
  let y=j*4;
  comet(-31+abs(j)*8,y*2,3,y,j*3.2,3.6,'#fe4e18',.91);
  comet(-27+abs(j)*9,y,1,y,j*3.2,1.36,'#ffcb31',1)
 }
 circle(0,0,7,'#ff580f','#ffbe39');circle(0,0,5,'#ffc833');circle(1,0,3.3,'#ffffd5');
 for(let j=0;j<2;j++)edgeBand(0,0,9,j*PI+t*18,2.55,2,1,'#fff08c',9);g.restore()
}
function sunbeam(h,z){
 let b=z.beam;if(!b||b.length<1)return;
 let pt=palm(h,z,1),d=b.length,k=clamp(b.life/.092,0,1)*(memory.soft?.6:1),w=5.6*k;
 g.save();g.translate(pt.x,pt.y);g.rotate(z.angle);
 for(let n of [-1,1]){
  comet(0,0,d,0,n*(6+2*sin(t*32)),4.35,'#ff550e',.84*k);
  comet(0,n*3,d,n*3,n*(6+2*sin(t*32)),1.32,'#ffbd27',k)
 }
 for(let j=0;j<4;j++){
  let R=w*[2.37,1.22,.81,.38][j];
  cloth(tintCut(['#f5411e','#ff8119','#ffdf48','#fffee0'][j],k*(j===0?.35:1)),[0,-R,d*.9,-R*.86,d+2,0,d*.9,R*.86,0,R])
 }
 if(!memory.soft)for(let j=0;j<5;j++){
  let u=(t*3+j*.2)%1;g.save();g.translate(d*u,0);g.scale(.26,1);circle(0,0,8+5*u,null,tintCut('#fff9b0',k));g.restore()
 }
 glow(d,0,23,'#ff8722',k*.79);pointFlash(d,0,18,'#fff476',k);g.restore()
}
function sunArm(h,z,n,s){
 let P=palm(h,z,n),x=(P.x-h.x)/s,y=(P.y-h.y)/s;
 let ax=n*12,ay=-10,ex=(ax+x)*.5+n*4,ey=(ay+y)*.5+6;
 line(ax,ay,ex,ey,'#300f22',11);line(ax,ay,ex,ey,'#a8351b',8);
 line(ex,ey,x,y,'#331124',11);line(ex,ey,x,y,'#f47819',8);
 line(ex,ey,x,y,'#ffce4c',4);
 g.save();g.translate(x,y);g.rotate(atan2(y-ey,x-ex));
 cloth('#551732',[-10,-5,-4,-6,2,-4,4,1,0,5,-9,5,-7,0]);
 cloth('#f5a528',[-10,-5,-4,-5,2,-3,4,0,-1,4,-8,4,-5,0]);
 cloth('#a93421',[-7,-3,-3,-3,1,0,-4,3,-7,2,-4,0]);
 rect(-1,-3,5,6,'#f9a334');rect(1,-2,4,4,'#ffec84');
 for(let j=-1;j<2;j++)rect(.3,j*1.7,3.8,.56,'#862b1b');
 g.restore();glow(x,y,9,'#ff6116',.38);
 if(P.active){
  glow(x,y,17,'#ffb71b',.76);pointFlash(x,y,11,'#fff6ad',P.flex)
 }else cinderTongue(x,y-1,3.3,11,t*15+n,'#fb4413','#ffdf4a')
}
function sunLord(h){
 let z=h.pyre,s=godScale(z),phase=t*9,step=h.run*sin(h.pace),warm='#ffb62e',bright='#fff086',deep='#5a1622';
 let sway=h.roll?sin(h.roll/.16*PI):0;
 g.save();g.translate(h.x,h.y);g.scale(s,s);
 glow(0,-9,53,'#ff670d',memory.soft?.19:.37);
 foamRing(0,11,27,.65,'#ff8417');
 g.save();g.translate(0,-15);g.rotate(t*.64);
 circle(0,0,25,null,'#ff9d3166');circle(0,0,27,null,'#ffde6688');
 for(let j=0;j<10;j++){
  g.rotate(TAU/10);
  edgeBand(0,0,26,.03,.54,1.57,0,'#ffd279',6);
  cloth('#ffb832',[-2,27,0,32,2,27,0,24])
 }
 g.restore();
 if(!memory.soft)for(let j=0;j<16;j++){
  let u=(j*.217+t*.72)%1,x=sin(73*j+u)*32,y=11-u*57;
  line(x,y,x+sin(j+phase)*1.4,y-2,tintCut(j%2?gold:'#ff661c',1-u),1.1)
 }
 g.save();g.translate(0,sway*3-abs(step)*.8);
 for(let n of [-1,1]){
  g.save();g.scale(n,1);
  for(let j=0;j<4;j++){
   let x=9+j*4.8,y=6-j*2;
   g.save();g.translate(x,y);g.rotate(.34+.087*j);
   cinderTongue(0,0,6.3-j*.71,39-j*3,t*12+j*2+n,'#dd2714','#ff8013');
   cinderTongue(-.2,-3,3.8-j*.41,26-j*3,t*10+j+n,'#ffb323','#fff395');g.restore()
  }
  let foot=max(0,n*step)*4;
  rect(3+n*step*2,3-foot,8,9,'#341526');rect(4+n*step*2,4-foot,5,6,'#b64417');
  rect(4+n*step*2,10-foot,9,2,warm);
  cloth('#7e1920',[1,-2,9,-3,14,8,7,6,4,10]);line(7,0,12,6,'#f8b22b',1.5);
  g.restore()
 }
 cloth('#260f21',[-12,-13,-6,-16,6,-16,12,-13,9,1,4,6,-5,6,-10,1]);
 for(let j=0;j<3;j++){
  let y=-9+j*4,w=11-j;
  cloth(j%2?'#ad321d':'#742029',[-w,y,0,y+2,w,y,w-1,y+3,0,y+6,1-w,y+3]);
  line(-w,y,0,y+3,warm,1.1);line(w,y,0,y+3,warm,1.1)
 }
 for(let n of [-1,1]){
  g.save();g.scale(n,1);
  cloth('#401426',[5,-12,11,-17,20,-17,18,-13,22,-8,14,-5,10,-7,8,-3]);
  cloth('#f19220',[6,-12,12,-16,20,-17,16,-13,20,-9,13,-7,10,-9,8,-6]);
  cloth('#a92a1a',[10,-12,16,-14,14,-12,17,-10,13,-9]);
  line(8,-12,18,-16,bright,1.4);
  cloth('#ffdb5a',[6,-23,14,-30,10,-19,5,-16]);
  cloth('#e55418',[6,-21,11,-26,9,-20,5,-17]);
  g.restore()
 }
 // The lantern stays visible in the breastplate during the entire transformation.
 cloth('#ffb31c',[0,-13,6,-7,0,1,-6,-7]);cloth('#c13a0d',[0,-11,4,-7,0,-1,-4,-7]);
 rect(-2,-9,4,5,'#fff9ac');rect(-3,-8,6,3,'#ffeb63');glow(0,-7,12,'#ffc33e',.72);
 g.save();g.translate(h.face*.8,sin(phase*.53)*.47);
 for(let j=-1;j<=1;j++)cinderTongue(j*5,-21,4.8,21-abs(j)*5,phase+j,'#ff4b15','#ffd237');
 cloth('#461323',[-8,-22,-5,-27,0,-31,6,-26,8,-21,6,-14,0,-11,-6,-14]);
 cloth('#ffac25',[-8,-23,0,-29,8,-23,6,-15,0,-12,-6,-15]);
 cloth('#311222',[-6,-22,0,-20,6,-22,5,-16,0,-13,-5,-16]);
 for(let n of [-1,1]){
  line(n*5,-20,n*1,-18.4,'#fff799',1.52);line(n*7,-24,n*2,-22,'#fffa95',1.35)
 }
 cloth(bright,[-3,-25,0,-34,3,-25,0,-21]);
 cloth('#fa4217',[-1.3,-25,0,-30,1.3,-25,0,-23]);g.restore();g.restore();
 for(let n of [-1,1])if(n!==z.side)sunArm(h,z,n,s);
 if(z.side)sunArm(h,z,z.side,s);
 g.restore();sunbeam(h,z)
}

// A cut has one clock for wrists, cutting edge, trail and damage.
function edged(id){return id===6||id===9||id===14||id===15}
function edgeMotion(q,f){
 let sweep=easeCut(f,.145,.525),lift=easeCut(f,0,.17),finish=easeCut(f,.656,.344);
 let span=q.ult?3.64:q.fin&&q.id===9?3.54:q.id===9?3.06:2.82;
 let angle=(-.44*lift+sweep)*span*q.dir;
 return {turn:angle*(1-finish),drive:sin(PI*easeCut(f,.1,.79)),sweep,finish,span}
}
function bladeMoment(h,art,fn){
 art.fromRest=h.fromRest;
 art.beforeImpact=fn;
 art.contact=art.dir===1?.421:.362;
}
function strokeTime(h,dt){
 let q=h.stroke;if(!q)return;
 q.age+=dt;
 if(q.beforeImpact&&q.age>=q.d*q.contact){
  let hit=q.beforeImpact;q.beforeImpact=null;hit()
 }
 if(q.age+1e-7>=q.d)h.stroke=null
}
// A tapered ribbon follows a parametric spine. The normals keep its width
// constant through tight bends, including the shoulder of a sword arc.
function silk(points,widths,color){
 let A=[],B=[],n=points.length;
 for(let j=0;j<n;j+=2){
  let i=max(0,j-2),k=min(n-2,j+2),dx=points[k]-points[i],dy=points[k+1]-points[i+1];
  let s=widths[j/2]/(hypot(dx,dy)||1),x=points[j],y=points[j+1];
  A.push(x-dy*s,y+dx*s);B.unshift(x+dy*s,y-dx*s)
 }
 cloth(color,A.concat(B))
}
function comet(x,y,X,Y,bow,w,col,k,n=14){
 let dx=X-x,dy=Y-y,L=hypot(dx,dy)||1,pts=[],ws=[];
 for(let j=0;j<=n;j++){
  let u=j/n,b=sin(PI*u)*bow/L;
  pts.push(x+dx*u-dy*b,y+dy*u+dx*b);ws.push(w*Math.pow(sin(PI*u),.85)*(.4+.96*u))
 }
 silk(pts,ws,tintCut(col,k))
}
function bladeSilk(p,x,y,k,col){
 let q=p.art,f=p.f,m=edgeMotion(q,f),dir=q.dir,rad=hypot(x,y);
 let u=m.sweep,open=easeCut(f,.145,.22),fade=1-easeCut(f,.53,.32);
 let power=open*fade*(memory.soft?.6:1);
 if(power<.006)return;
 let full=q.fin&&q.id===9,steps=memory.soft?18:34;
 let arc=(full?5.81:q.ult?4.26:m.span*1.14)*(.09+.91*u);
 let size=max(9,q.r-rad-(q.id===9?6:11))*(.49+.51*open);
 let w=(q.ult?8.4:q.id===9?6.35:4.15)*(q.fin?1.21:1)*(.52+.48*fade);
 let dark=q.id===9?'#00a478':q.id===15?'#ff5316':q.id===14?'#397bff':'#0faec4';
 let pearl=q.id===15?'#fff8b6':q.id===9?'#dcffda':'#e9ffff';
 let a0=atan2(y,x)+dir*m.finish*m.span*.56;
 function along(v,off){
  let z=1-Math.pow(1-v,1.42),a=a0-dir*arc*z;
  let r=rad+size*(1-Math.exp(-v*17))*(1-.34*v*v)+off;
  return [r*cos(a),r*sin(a)]
 }
 function layer(from,to,off,width,color,alpha,bias){
  let pts=[],ws=[];
  for(let j=0;j<=steps;j++){
   let v=j/steps,U=from+v*(to-from),b=sin(PI*v);
   let P=along(U,off*min(1,U*11)+bias*b);
   pts.push(P[0],P[1]);ws.push(width*Math.pow(max(0,b),.79)*(1.38-1.03*v))
  }
  silk(pts,ws,tintCut(color,power*alpha))
 }
 layer(0,1,-w*.98,w*2.12,dark,.29,-w*.75);
 layer(0,.98,-w*.56,w*1.32,col,.42,-w*.41);
 layer(0,.95,0,w*.89,col,.91,0);
 layer(0,.9,.36,w*.43,pearl,1,w*.22);
 layer(0,.79,1,w*.17,'#ffffff',1,w*.34);
 layer(.025,.89,2.4,.58,pearl,.9,w*.69);
 layer(.065,.72,-w*1.74,.93,col,.74,-w*.68);
 if(!memory.soft){
  for(let j=0;j<(full?16:9);j++){
   let v=(.083*j+.2*f+.05)%1,o=(j%3-1)*w*1.26+sin(j*31+3*f)*4;
   let s=along(v,o),e=along(v+.063,o+1.8);
   if(j%4===0)pointFlash(s[0],s[1],3.6,col,power*(1-v));
   else comet(e[0],e[1],s[0],s[1],dir*.61,.65,j%2?pearl:col,power*(1-v),5)
  }
 }
 glow(x,y,11,col,.44*power)
}
function tigerPose(h,p,aim){
 let q=action;if(!q||q.i>4||h.role!==q.i+3||state!=='room')return;
 let f=clamp(q.age/q.d,0,1),i=q.i;
 if(i===0){
  let u=min(1,f/.71),a={id:9,r:78,dir:1,ult:true,fin:false};
  let m=edgeMotion(a,u);
  p.a=aim+m.turn;p.thrust=m.drive;p.f=u;if(u<1)p.art=a
 }else if(i===1||i===2||i===3){
  let z=i===1?q.age/.22:i===2?q.age/.108:f;
  let pulse=i===3?easeCut(f,0,.19)*(1-easeCut(f,.74,.25)):sin(PI*(z-floor(z)));
  p.thrust=pulse;p.a=aim+(i===1?-.64*(1-pulse):i===2?.16*(1-pulse)*(q.step%2?1:-1):-.14*(1-pulse));
  p.f=i===3?.22+.77*easeCut(f,.7,.3):.98-.9*pulse;
  p.art={id:i+9,r:i===1?63:i===2?58:68,fin:false,dir:1};
 }else{
  let cycle=(q.age+.06)/.27,load=sin((cycle-floor(cycle))*PI);
  p.a=-1.18+.27*load;p.arm=-.75+.38*load;p.thrust=load;
  p.f=1-load;p.art={id:13,charge:load*.5}
 }
}
function bendBlade(h,p,aim,rest){
 let m=edgeMotion(p.art,p.f);
 let end=selectedAim()||h.aimLock>p.art.d*(1-p.f)?aim:rest;
 let start=p.art.fromRest?1-easeCut(p.f,0,.17):0;
 p.a=aim+m.turn+(end-aim)*m.finish+(rest-aim)*start;
 let idle=start+(end===rest?m.finish:0);
 p.arm=p.a*.81*(1-idle)+1.04*idle;p.thrust=m.drive;
}

function reward(){let options=perks.filter((p,i)=>!(i===1&&hero.night>=4));choice=[];while(choice.length<3)choice.push(options.splice(floor(rnd(0,options.length)),1)[0]);switchTo('bless');enemyBullets=[];hazards=[];callout(3,3);chime()}
function makeStock(){
 let h=hero;
 let goods=[
 ['金疮药','恢复 2 格生命',4,'#ff637a',()=>h.hp<h.maxHp,()=>h.hp=min(h.maxHp,h.hp+2)],
 ['月光石','补满所有护盾',3,cyan,()=>h.shield<h.maxS,()=>{h.shield=h.maxS;h.regen=0}],
 ['灵兽铃','伙伴伤害提高 25%',8,'#bbeb87',()=>hasPet()||memory.bond,()=>h.aura+=.25],
 ['风纹靴','移速提高 7%',8,cyan,()=>true,()=>h.speed*=1.07],
 ['铁壁印','护盾上限增加 1',12,'#6fa9ff',()=>h.maxS<9,()=>{h.maxS++;h.shield++}],
 ['赤金刃','普攻及技能增强 12%',13,orange,()=>true,()=>h.power*=1.12],
 ['琥珀心','生命上限加 1 并回 2',12,'#ff9766',()=>h.maxHp<10,()=>{h.maxHp++;h.hp=min(h.maxHp,h.hp+2)}],
 ['时之砂','翻滚冷却缩短 10%',8,purple,()=>true,()=>h.cool*=.9],
 ['续灯盏','破盾时回满护盾一次',9,gold,()=>!h.lamp,()=>h.lamp=1],
 ['熔火刻印','普攻及技能增强 25%',19,orange,()=>true,()=>h.power*=1.25],
 ['生命琥珀','生命上限加 2 并回 3',16,'#ff8069',()=>h.maxHp<=9,()=>{h.maxHp+=2;h.hp=min(h.maxHp,h.hp+3)}]
 ];
 let ids=[[0,1,3,2],[0,1,4,5],[0,1,7,6],[0,1,2,5],[0,1,6,8],[],[0,1,2,9],[]][room];
 stock=ids.map(j=>({id:j,item:goods[j],sold:false}));
 shop=[8,10,9,3].map(j=>({id:j,item:goods[j],sold:false}))
}
function canEnter(){return state==='room'&&door&&d(hero,door)<=40&&!arena()}
function visit(place){
 if(place==='room'&&!canEnter())return;
 stallMode=place;booth=0;guest={role:hero.role,x:100,y:173};setWalk(guest);notice='';noticeTime=0;
 cutSpeech(true);switchTo('shop');callout(4,4)
}
function shelves(){return stallMode==='crossing'?shop:stock}
function buy(j){
 if(state!=='shop')return;
 let s=shelves()[j];if(!s)return;booth=j;let v=s.item;
 if(s.sold)notice='这件商品已经售出';
 else if(!v[4]())notice=s.id===2?'须携带灵兽或解锁熔像':s.id===8?'已有续灯盏':'已满，无需购买';
 else if(hero.coins<v[2])notice='还差 '+(v[2]-hero.coins)+' 金币';
 else{hero.coins-=v[2];s.sold=true;v[5]();notice='购得 '+v[0]+'     −'+v[2]+' 金币';chime()}
 noticeTime=1.65
}
function leaveStore(){
 if(state!=='shop')return;let next=stallMode;stallMode='';cutSpeech(true);
 if(next==='crossing'){startRoom();return}
 switchTo(next);if(next==='room'){hero.inv=max(hero.inv,1.15);say('离店护佑  ·  1 秒',.86)}
}
function choose(i){
 let p=choice[i];p[3]();bless.push(p[0]);room++;if(room===3)visit('crossing');else startRoom()
}
function storeStep(dt){
 noticeTime=max(0,noticeTime-dt);let dest=99+94*booth,delta=dest-guest.x;
 guest.face=delta<0?-1:1;guest.run=min(1,abs(delta)*.2);guest.march=delta<0?PI:0;guest.pace+=dt*guest.run*18;
 guest.x+=clamp(delta,-310*dt,310*dt);wind(guest,dt)
}
function stallArt(){
 let goods=shelves();tile(0,3500,480,270,0,0);rect(0,0,W,28,'#100e21');rect(0,27,W,1,'#bc7541');
 txt('金灯铺',14,14,12,gold,'left');txt('安全房间   ·   战斗已暂停',74,14,7,cyan,'left');
 coin(264,14,.96);txt(hero.coins+' 金币',275,14,8,gold,'left');txt('心 '+hero.hp+'/'+hero.maxHp+'    盾 '+hero.shield+'/'+hero.maxS,463,14,7.5,cream,'right');
 for(let x of [52,139,341,428])glow(x,70,36,gold,.22+.09*sin(x+t*3));
 for(let j=0;j<4;j++){
  let s=goods[j],v=s.item,x=99+94*j,y=140,sel=j===booth,c=s.sold?grey:v[3];
  if(sel){glow(x,138,34,c,.5);platform(x,y+7,c,true)}
  else{rect(x-19,146,38,3,ink);rect(x-16,145,32,2,c)}
  let b=y-8+sin(t*3+j)*1.6,k=s.id;
  if(s.sold)txt('售罄',x,b,9,grey);
  else if(k===0){circle(x,b,8,'#b33454',cream);rect(x-4,b-1,9,3,cream);rect(x-1,b-4,3,9,cream);rect(x-4,b-10,9,4,cream);rect(x-3,b-12,7,3,orange)}
  else if(k===3){rect(x-6,b-7,8,13,'#2677a1');rect(x-5,b+2,13,5,cyan);rect(x-7,b-8,10,3,cream);for(let n=0;n<3;n++)line(x-10,b-4+n*3,x-5,b-4+n*3,cyan,1)}
  else if(k===2){circle(x,b-8,3,null,gold);circle(x,b+6,3,gold,ink);circle(x,b-1,7,'#72ae75',cream);cloth('#9fe788',[x-7,b-2,x-10,b+4,x+10,b+4,x+7,b-2]);rect(x-10,b+4,21,2,gold);glyph(x,b,3,cream);line(x+5,b-6,x+9,b-9,red,2);line(x+9,b-9,x+12,b-5,red,2)}
  else if(k===8){glow(x,b,15,gold,.68);circle(x,b-8,4,null,gold);rect(x-7,b-6,14,13,'#852e35');rect(x-4,b-5,8,10,orange);cloth(cream,[x-3,b+3,x,b-4,x+3,b+3]);for(let a of [-7,6])rect(x-8,b+a,16,2,gold);rect(x-1,b+8,2,3,red)}
  else if(k===7){rect(x-8,b-9,16,2,gold);rect(x-8,b+8,16,2,gold);for(let j of [-1,1]){cloth(purple,[x-6,b+j*7,x+6,b+j*7,x,b]);line(x-6,b+j*7,x,b,cream);line(x+6,b+j*7,x,b,cream)}line(x,b,x,b+6,gold);cloth(gold,[x-5,b+7,x+5,b+7,x,b+3])}
  else if(k===4){cloth('#3766a1',[x-9,b-7,x,b-10,x+9,b-7,x+7,b+4,x,b+10,x-7,b+4]);cloth(cyan,[x,b-9,x-8,b-6,x-6,b+3,x,b+9]);glyph(x,b,4,cream)}
  else if(k===6||k===10){for(let j of [-1,1])circle(x+4*j,b-3,5,c);cloth(c,[x-9,b-2,x+9,b-2,x,b+9]);rect(x-6,b-6,4,2,cream);glyph(x,b+1,k===10?4:2,gold)}
  else if(k===5)model(6,x-6,b+3,1.24,-.74);
  else if(k===9){circle(x,b,10,'#8b2e30',gold);fire(x,b+5,1.2);glyph(x,b+2,4,cream)}
  else{cloth(c,[x,b-11,x+8,b,x,b+10,x-8,b]);cloth(cream,[x,b-11,x-6,b,x,b+3]);glyph(x,b,4,gold)}
  buttons.push({x:x-40,y:112,w:80,h:72,fn:()=>{booth=j;noticeTime=0}});
  let y0=187;box(x-44,y0,88,43,sel?'#382639':'#151528',sel?gold:'#6c4246');
  txt((j+1)+'  '+v[0],x,y0+10,8,c);txt(v[1],x,y0+22,6.7,cream);txt(s.sold?'已售':v[2]+' 金币',x,y0+33,7.1,s.sold?grey:gold);
  buttons.push({x:x-44,y:y0,w:88,h:43,fn:()=>{booth=j;noticeTime=0}})
 }
 figure(guest,1);
 if(noticeTime){rect(152,55,176,16,ink);txt(notice,240,63,8,gold)}
 rect(0,233,480,37,'#110e22');
 txt(navMode?'方向键选货    A 购买    B 离开':'← → 或 1–4 选货    Enter 购买    Esc 离开',13,252,7.4,grey,'left');
 btn(226,239,116,24,goods[booth].sold?'已售出':'买入 · '+goods[booth].item[0],()=>buy(booth),!goods[booth].sold);
 btn(351,239,116,24,stallMode==='bless'?'返回祝福':stallMode==='crossing'?'前往第四层':'返回战场',leaveStore)
}
function shopKey(k){
 if(k==='escape'||k==='b'){leaveStore();return}
 if(k==='enter'||k===' '){buy(booth);return}
 noticeTime=0;if(k==='arrowleft'||k==='a')booth=(booth+3)%4;if(k==='arrowright'||k==='d')booth=(booth+1)%4;
 if(k==='1'||k==='2'||k==='3'||k==='4')booth=+k-1
}


let monarch=null;

// Four cutscenes share a clock that only advances while the game is active.
const acts=[
 ['熔像殿堂','守窟熔像',4.2,8,0,.37],['镜底王座','倒影之王',4.2,9,0,.39],
 ['熔心为契','守窟熔像',5.3,8,4,.86],['镜底重明','倒影之王',5.8,9,7,.42]
];
const sceneY=y=>y+480;
const glassPieces=[[0,6330,3,3,-94.5,-59.5],[5,6330,27,19,-43.5,-56.5],[34,6330,28,19,-17.0,-51.5],[64,6330,12,19,2.0,-63.5],[78,6330,1,1,8.5,-53.5],[81,6330,17,12,44.5,-58.0],[100,6330,5,10,55.5,-61.0],[107,6330,10,11,92.0,-55.5],[119,6330,23,31,-83.5,-42.5],[144,6330,23,16,-66.5,-30.0],[169,6330,18,30,-46.0,-36.0],[189,6330,25,25,-26.5,-37.5],[216,6330,29,25,-0.5,-43.5],[247,6330,26,32,27.0,-38.0],[275,6330,22,35,50.0,-39.5],[299,6330,27,28,72.5,-35.0],[328,6330,17,33,84.5,-34.5],[347,6330,19,28,-75.5,-13.0],[368,6330,27,28,-59.5,-13.0],[397,6330,28,31,-32.0,-12.5],[427,6330,20,35,-14.0,-20.5],[449,6330,25,31,3.5,-16.5],[0,6367,34,30,21.0,-13.0],[36,6367,29,29,49.5,-7.5],[67,6367,21,22,72.5,-11.0],[90,6367,19,28,-56.5,15.0],[111,6367,31,30,-48.5,12.0],[144,6367,29,33,-18.5,12.5],[175,6367,22,30,7.0,13.0],[199,6367,22,26,25.0,11.0],[223,6367,24,29,48.0,13.5],[249,6367,7,8,65.5,3.0],[258,6367,11,12,-52.5,33.0],[271,6367,23,22,-35.5,23.0],[296,6367,20,19,-21.0,34.5],[318,6367,28,29,1.0,33.5],[348,6367,26,26,27.0,34.0],[376,6367,19,13,47.5,31.5],[397,6367,6,11,57.0,34.5],[405,6367,1,1,-58.5,39.5],[408,6367,24,17,-15.0,47.5],[434,6367,15,13,-0.5,56.5],[0,6402,31,20,12.5,48.0]];
let reel=null,program=0,finalRevealAt=-1;
const finalFadeColor='#07091b',finalRevealTime=.30;
function showFinalCurtain(opacity){
 if(opacity<=0)return;
 rect(0,0,W,H,opacity>=1?finalFadeColor:finalFadeColor+round(255*opacity).toString(16).padStart(2,'0'))
}
function finalFadeOut(){
 let fade=easeCut(reel.q,reel.duration-.43,.31);
 return reel.skipAt===undefined?fade:max(fade,easeCut(reel.q,reel.skipAt,.17))
}
function finalReveal(){
 return state==='win'&&finalRevealAt>=0?1-easeCut(t,finalRevealAt,finalRevealTime):0
}
function openTheatre(index=0){
 cutSpeech(true);switchTo('theatre');program=clamp(index,0,3);focusIndex=program
}
function playAct(k,demo=false){
 cutSpeech(true);
 reel={k,q:0,duration:acts[k][2],demo,role:demo?draftRole:hero.role};
 switchTo('film');sound(201+k)
}
function settleBoss(){
 // Bank unlocks on the lethal blow, even when the player closes the game during a scene.
 if(state!=='room'||!arena())return;
 runTrack=2;
 if(room===5){memory.bond=true;memory.won++}else memory.echoes++;
 record();hero.inv=max(hero.inv,1);
 enemyBullets=[];enemies=[];hazards=[];bullets=[];particles=[];nums=[];flashes=[];swings=[];flints=[];packets=[];cinema=[];
 action=null;shake=kickX=kickY=hitPause=tags=skillTag=toastT=0;
 playAct(room===5?2:3)
}
function finishAct(){
 if(!reel||state!=='film')return;
 let k=reel.k,demo=reel.demo;reel=null;cutSpeech(true);
 if(demo){openTheatre(k);return}
 if(k<2){switchTo('room');sound(k===1?64:60);return}
 if(k===2){switchTo('pact');callout(7,4)}
 else{switchTo('win');finalRevealAt=t;speak(hero.role,6,4,true);soon(10,8,3.1,2)}
 chime()
}
function skipAct(){
 if(!reel||reel.q<=.24)return;
 if(reel.k!==3){finishAct();return}
 if(reel.skipAt===undefined&&reel.q<reel.duration-.43)reel.skipAt=reel.q
}
function actTick(dt){
 let before=reel.q,a=acts[reel.k];reel.q+=dt;
 if(before<a[5]&&reel.q>=a[5])speak(a[3],a[4],10,true);
 if(reel.q>=reel.duration||reel.skipAt!==undefined&&reel.q>=reel.skipAt+.24)finishAct()
}
function easeCut(q,start,span){
 let v=clamp((q-start)/span,0,1);return v*v*(3-2*v)
}
function tintCut(c,n){
 return c+('0'+(round(30*clamp(n,0,1))*8).toString(16)).slice(-2)
}
function stamp(sx,sy,w,h,x,y,scale,angle=0){
 if(scale<=.003)return;
 g.save();g.translate(x,y);if(angle)g.rotate(angle);g.scale(scale,scale);tile(sx,sy,w,h,-floor(w/2),-floor(h/2));g.restore()
}
function lettering(id,x,y,size,q,delay,rate){
 for(let i=0;i<4;i++){
  let a=easeCut(q,delay+i*rate,.19);if(!a)continue;
  let push=memory.soft?0:(1-a);
  stamp(i*104,sceneY(5910+104*id),104,104,x+(i-1.5)*size*.91+9*push,y+((i%2)*2-1)*size*.046-6*push,size/104*(.32+.68*a+.46*sin(PI*a)),-.063-.14*push)
 }
}
function flare(x,y,r,c){
 if(r<.25)return;
 line(x-r,y,x+r,y,c,1);line(x,y-r*.49,x,y+r*.49,c,.79);
 cloth(cream,[x-r*.39,y,x-1.4,y-1.3,x,y-r*.29,x+1.4,y-1.3,x+r*.39,y,x+1.4,y+1.3,x,y+r*.29,x-1.4,y+1.3])
}
function motes(q,ice,front=false){
 let count=front?24:51;
 for(let j=0;j<count;j++){
  let a=(j*127.5+q*(ice?15:28)*(1+j%4*.42))%248;
  let x=((j*97+36+(front?59:0))%488)+sin(a*.033+j)*10,y=247-a,c=ice?(j%3?cyan:'#efbeff'):(j%3?'#ff9c33':'#fff2a9');
  if(ice&&j%5===0)flare(x,y,1+3*abs(sin(q*2+j)),c);
  else if(front&&j%3===0)line(x,y,x+(ice?2:-1),y+4+j%4,c,1.4);
  else dot(x,y,front?.93:.42,c)
 }
}
function corona(x,y,r,q,c,mirror){
 if(r<5.1)return;
 g.save();g.translate(x,y);g.rotate(q*.13);
 circle(0,0,r,null,c+'95');circle(0,0,r-5,null,c+'66');
 for(let j=0;j<24;j++){
  let a=j*PI/12,X=cos(a),Y=sin(a);
  if(j%3===0)glyph(X*r,Y*r,mirror?6:4,c);
  else line(X*(r-3),Y*(r-3),X*(r+3+j%2*5),Y*(r+3+j%2*5),c+'ba',1);
  if(mirror&&j%3===0)line(r*X,r*Y,r*cos(a+PI/2),r*sin(a+PI/2),c+'5b',.75)
 }
 g.restore()
}
function ripples(x,y,r,f,c){
 if(f<=0||f>=1)return;
 g.save();g.translate(x,y);g.scale(1,.29);
 circle(0,0,r*f,null,tintCut(c,1-f));circle(0,0,r*f*.84,null,tintCut(cream,1-f));g.restore()
}
function kilnGiant(x,y,z,q,bow,drop,lit){
 g.save();g.translate(x,y);g.scale(z,z);
 let bob=sin(3*q)*1.6*(1-bow),head=bow*12+bob;
 for(let n of [-1,1]){
  g.save();g.scale(n,1);
  let u=43+3*sin(2*q+n)-5*bow,v=-6+3*sin(3*q+n)+drop*20;
  for(let j=0;j<6;j++){
   let h=(14+7*sin(7*q-j))*(1-bow),a=24+j*4;
   if(h>0){line(a,-8,a+4,-12-h,'#ed431c',5);line(a,-8,a+3,-11-h*.65,gold,2)}
  }
  rect(11,15,19,18,'#080818');rect(13,19,13,7,'#663245');rect(10,29,21,4,'#422036');
  line(18,-13,u,v,ink,22);line(18,-13,u,v,'#673342',13);line(19,-14,u,v-2,orange,1.4);
  stamp(136,810,39,41,u,v,1,-.39+.48*drop+.05*cos(q*4));g.restore()
 }
 tile(0,810,65,57,-32,-25);
 if(lit>.05)glow(0,0,24,orange,lit*.83);
 if(lit<.92)cloth(tintCut('#171325',1-lit),[-12,0,0,-12,12,0,0,12]);
 stamp(68,810,65,43,0,-32+head,1);
 for(let side of [-1,1]){
  let cy=-25+head;
  line(side*5,cy+2,side*11,cy-2,bow>.74?'#381728':cream,1.3);
  if(bow<.64)flare(side*9,cy,12*(1-bow),gold)
 }
 g.restore()
}
function glassKing(x,y,z,q,open){
 g.save();g.translate(x,y);g.scale(z,z);
 for(let n of [-1,1]){
  g.save();g.scale(n,1);
  for(let h=1;h>=0;h--){
   g.save();g.translate(13,-13);g.rotate(.85-.99*open+h*.71+.08*sin(q*3+h));let a=h?.68:1;
   g.scale(a,a);tile(292,810,66,78,0,-34);g.restore()
  }
  g.restore()
 }
 tile(180,810,57,68,-28,-23);glow(0,0,17,cyan,.87);
 stamp(240,810,49,45,0,-31+1.6*sin(3*q),1.09);
 for(let n of [-1,1]){flare(n*7,-25+1.6*sin(3*q),10,cyan);glyph(n*(67+5*cos(q*2)),2+10*sin(3*q),6,cyan)}
 g.restore()
}
function glassShard(x,y,h,angle,bright){
 g.save();g.translate(x,y);g.rotate(angle);
 cloth(bright?'#9adfff':'#8a59df',[-h*.31,-h*.44,h*.38,-h,0,h]);
 cloth(bright?'#f7e7ff':'#e598ff',[-h*.31,-h*.44,h*.38,-h,0,-h*.29]);
 line(h*.38,-h,0,h,cream,.65);g.restore()
}
function enterBoss(k,q){
 let ice=k===1,n=ice?-1:1,c=ice?cyan:'#ffac38',a=easeCut(q,.12,.79),pop=easeCut(q,.49,.45);
 let x=240-n*(104*a),y=(ice?152:166)+(ice?4*sin(3*q):0),z=(ice?1.94:2.29)+.09*q+3.35*(1-a);
 tile(0,sceneY(ice?5370:5100),480,270,0,0);rect(0,0,480,270,ice?'#11062866':'#22071b69');
 motes(q,ice);glow(x,y-45,121,ice?'#935bff':'#ff6821',.54);
 corona(x,y-43,95+8*pop,q,c,ice);
 if(ice){
  for(let j=0;j<9;j++){let u=j*TAU/9+q*.61;glassShard(x+cos(u)*125,y-27+sin(u)*83,7+j%5,u+.28,j%2)}
  glassKing(x,y,z,q,pop)
 }else{
  kilnGiant(x,y,z,q,0,easeCut(q,.61,.24),1);
  ripples(x,232,231,(q-.81)*1.52,c)
 }
 // Cut across the scene in opposite directions for the two opponents.
 let sweep=easeCut(q,.46,.48),edge=489-257*sweep;
 g.save();if(ice){g.translate(480,0);g.scale(-1,1)}
 cloth(ice?'#211338ed':'#3b101cea',[edge+36,42,495,22,495,218,edge-15,230]);
 cloth('#09091bfa',[edge+39,49,495,30,495,211,edge-8,218]);
 line(edge+36,44,edge-14,226,c,1.5);
 for(let j=0;j<27;j++){
  let p=(j*47+q*(66+5*j))%246,X=edge+34+p,Y=j%2===0?54+j*.76:207-j*.71;
  line(X,Y,X+11+j%6*8,Y-2,c+(j%4?'51':'ad'),j%4?1:2)
 }
 g.restore();
 let tx=240+n*118;
 if(q>.88){
  let show=easeCut(q,.88,.36);
  line(tx-78*show,94,tx+78*show,94,c+'97',.75);
  txt(ice?'第 八 层    /    镜 底 王 座':'第 六 层    /    熔 像 殿 堂',tx,81,9,c);
  for(let side of [-1,1])glyph(tx+side*84,94,3,c);
  if(q>1.31){txt(ice?'万  镜  归  一':'炉  火  不  息',tx,174,9,ice?'#e4d4ff':'#ffcd8a');flare(tx,190,10,c)}
 }
 lettering(k,tx,130,56,q,.72,.115);
 motes(q,ice,true);
 if(q<.69){
  let h=18+122*easeCut(q,.04,.65);
  rect(0,0,480,135-h,'#060615');rect(0,135+h,480,135-h,'#060615');
  line(0,135-h,480,135-h,c,1.6);line(0,135+h,480,135+h,c,1.6)
 }
 if(!memory.soft&&q>.79&&q<1.02)rect(0,0,480,270,tintCut(cream,.39*(1-easeCut(q,.79,.23))));
 if(q>3.78){
  let f=easeCut(q,3.78,.42);
  for(let j=0;j<9;j++){
   let width=550*f-j*8;
   if(width>0)rect(ice?480-width:0,j*30,width,31,'#060616')
  }
 }
}


function starRain(q,x,y,c,kind){
 if(q<0||q>1.88)return;
 for(let j=0;j<42;j++){
  let a=2.4*j,dx=cos(a)*(64+j%8*29),dy=sin(a)*(72+j%5*28)-57;
  let X=x+dx*q,Y=y+dy*q+125*q*q;
  if(X<0||X>480||Y<18||Y>236)continue;
  if(kind&&j%3===0)glassShard(X,Y,3+j%5,3*q+j,j%2);
  else line(X,Y,X-dx*.039,Y-(dy+250*q)*.039,j%3?c:cream,1.6)
 }
}
function closingSeal(q,delay,k,caption){
 if(q<delay)return;
 let f=easeCut(q,delay,.45),c=k===2?gold:'#ffd4ae';
 rect(0,22,480,68,tintCut('#090818',.34*f));
 for(let side of [-1,1]){
  line(240+side*106,55,240+side*(106+75*f),55,c,1);
  glyph(240+side*(106+75*f),55,4,c)
 }
 lettering(k,240,55,49,q,delay,.081);
 if(q>delay+.54){
  let w=111*easeCut(q,delay+.54,.32);
  rect(240-w,80,2*w,17,'#0a091edc');
  if(w>88)txt(caption,240,88,8.2,cream)
 }
}
function pactAct(q,id){
 let kneel=easeCut(q,.23,.72),end=easeCut(q,2.64,.62),leap=easeCut(q,1.42,1.74);
 let x=141,y=136+22*kneel,hx=359,hy=185;
 tile(0,sceneY(5100),480,270,0,0);rect(0,0,480,270,'#13081e48');
 motes(q,false);glow(x,y,111,'#ff4a0c',.44);
 // The charge drains from the guardian as its gauntlets land.
 kilnGiant(x,y,1.74,q,kneel,easeCut(q,.22,.57),1-easeCut(q,1.42,.5));
 ripples(x,214,181,(q-.79)*1.46,gold);starRain(q-.79,x,209,orange,false);
 if(q<.49)flare(x,y,163*(1-easeCut(q,0,.49)),cream);
 circle(hx,215,5,'#271026');
 glow(hx,hy,50+17*end,gold,.19+.36*end);
 avatar(id,hx,hy+sin(q*3),id>=3?2.42:2.88,-1,end>.96);
 if(q>1.35){
  for(let j=23;j>=0;j--){
   let p=easeCut(q-j*.021,1.42,1.74),u=141+(hx-141)*p,v=158-100*sin(PI*p)+19*p;
   if(j===0){
    let r=(10+4*sin(q*4))*(1-end);
    glow(u,v,40,gold,.7);glyph(u,v,max(1,r+2),orange);glyph(u,v,max(1,r),cream);
    flare(u,v,22+sin(q*8)*9,cream)
   }else if(p>0&&p<1)dot(u,v+sin(q*5+j)*j*.34,2-j*.07,j%3?gold:cream)
  }
 }
 if(leap>.98){ripples(hx,213,140,(q-3.11)*.87,gold);starRain(q-3.14,hx,180,gold,false)}
 if(q>3.1){
  let f=easeCut(q,3.1,.5);
  corona(hx,178,f*52,q,gold,false);
  for(let j=0;j<7;j++){let a=j*TAU/7+q;flare(hx+56*cos(a),178+56*sin(a),3*f,cream)}
 }
 motes(q,false,true);closingSeal(q,3.22,2,'守 窟 熔 像    ·    立 誓 同 行')
}
function breakAct(q,id){
 let burstAt=1.19,age=max(0,q-burstAt),surge=easeCut(q,.09,.94),dawn=easeCut(q,2.01,1.13),fold=easeCut(q,1.21,.73),z=1.15+.19*surge;
 let X=240,Y=132;
 tile(0,sceneY(5370),480,270,0,0);
 // The sunrise travels across the whole horizon from the fracture.
 if(dawn>0){
  let r=round(240*dawn);
  if(r>0)tile(240-r,sceneY(5640),2*r,270,240-r,0);
  if(r<239)for(let n of [-1,1]){
   let x=240+n*r;line(x,24,x,240,'#ffd1d3',1);glow(x,130,64,'#ff9b9b',.67)
  }
 }
 if(q<2.8)corona(240,129,94+age*130,q,'#f569ab',true);
 if(q<2)for(let n of [-1,1]){
  for(let j=0;j<2;j++)stageWing(X+n*(21+j*14+fold*152),133+fold*99,n,(1-fold)*(j?.81:1.25)+.001,j*.61-.13+.11*sin(q*5)+fold*1.6)
 }
 if(q<burstAt){
  demonFace(X,Y-3*z,z,.12+.6*surge);
  glow(X,102,39,rose,.38+surge*.48);
  for(let i=0;i<11;i++){
   let start=.21+i%4*.17,progress=easeCut(q,start,.35),a=i*2.398;
   if(!progress)continue;
   let u=X,v=Y-14;
   for(let j=1;j<=6;j++){
    let b=a+.13*sin(i*8+j*3),r=j*(i%3===0?32:18)*progress,xx=X+r*cos(b),yy=Y-14+r*sin(b);
    line(u,v,xx,yy,'#180f2d',2.5);line(u,v,xx,yy,j%2?cyan:cream,1);
    if(j===3)line(xx,yy,xx+cos(b-.86)*22,yy+sin(b-.86)*22,'#ffd9ff',1);
    u=xx;v=yy
   }
  }
  flare(X,Y-14,17+84*surge,cream)
 }else if(q<3.54){
  // Discrete pieces of the real mask. Individual inertia, spin, and gravity.
  for(let j=0;j<glassPieces.length;j++){
   let p=glassPieces[j],a=atan2(p[5],p[4])+.14*sin(j),v=71+j%9*23;
   let dt=max(0,age-.014*(j%8)),r=dt*v;
   let x=X+p[4]*z+cos(a)*r,y=Y+p[5]*z+sin(a)*r-42*dt+114*dt*dt;
   if(x< -32||x>512||y>276)continue;
   let size=z*(1-easeCut(dt,.49,1.14))*max(.15,abs(cos(dt*(1+j%5))));
   stamp(p[0],sceneY(p[1]),p[2],p[3],x,y,size,sin(4.6*j)*dt*4);
   if(j%3===0)flare(x,y,7*size,cyan)
  }
  starRain(age,240,115,rose,true);
  let pulse=1-easeCut(q,burstAt,.46);
  if(pulse>0){glow(X,Y,125,cream,pulse);if(!memory.soft)rect(0,0,480,270,tintCut('#fbe3ff',.51*pulse))}
 }
 if(q>1.94){
  let a=easeCut(q,1.94,.74);
  for(let j=0;j<22;j++){
   let y=202-(j*61+q*19)%170,x=15+(j*107)%451+sin(q+j)*7,z=(.35+j%7*.09)*a;
   g.save();g.translate(x,y);g.scale(z,z);
   glow(0,0,13,gold,.34);rect(-3,-5,7,10,'#f37634');rect(-2,-4,5,7,'#ffd887');rect(-1,0,3,2,cream);rect(-2,5,5,1,'#842d4b');g.restore()
  }
  avatar(id,240,188,1.42*a,1,true);ripples(240,204,132,(q-2.14)*.63,gold)
 }
 motes(q,q<2.4,true);closingSeal(q,3.11,3,'倒 影 之 王    ·    赤 镜 已 碎')
}
function actArt(){
 let k=reel.k,q=reel.q,a=acts[k],c=k%2?cyan:gold,fade=k===3?finalFadeOut():0;
 if(fade>=1){showFinalCurtain(1);return}
 if(k<2)enterBoss(k,q);else if(k===2)pactAct(q,reel.role);else breakAct(q,reel.role);
 rect(0,0,480,21,'#060817');rect(0,237,480,33,'#060817');
 rect(0,20,480,1,c+'9d');rect(0,237,480,1,c+'9d');
 let label=k<2?'金 灯 迷 城     /     '+(k?'VIII':'VI'):k===3?'第八层    /    镜底王座':'第六层    /    熔像殿堂';
 txt(label,14,10,7.5,c,'left');
 txt(k<2?'首 领 降 临':'首 领 击 破',240,10,7.2,cream);
 txt(navMode?'A   跳过   ››':'空格   跳过   ››',466,10,7,cream,'right');
 let speaking=q>=a[5]&&q<=a[5]+actors[a[3]].duration[a[4]];
 if(speaking&&memory.subtitles!==false)txt('「'+actors[a[3]].texts[a[4]]+'」',240,253,10.8,cream);
 else if(!speaking&&k>=2&&q>3.25)txt(k===2?'熔心契约    ·    战斗中可召唤熔像':'金灯迷城    ·    八层通关',240,253,8.5,c);
 rect(0,268,480*q/reel.duration,2,c);
 if(k===3)showFinalCurtain(fade);else if(q>reel.duration-.28)rect(0,0,480,270,tintCut('#07091b',easeCut(q,reel.duration-.28,.28)));
 buttons.push({x:397,y:0,w:83,h:24,fn:skipAct})
}
function theatreArt(){
 tile(0,sceneY(5370),480,270,0,0);rect(0,0,480,270,'#06081cda');
 txt('首领剧场',22,25,16,cream,'left');txt(navMode?'方向键选择    A 播放    B 返回':'方向键选择    Enter 播放    Esc 返回',457,27,7.4,grey,'right');
 for(let i=0;i<4;i++){
  let x=22+(i%2)*222,y=49+floor(i/2)*82,c=i%2?cyan:gold,focus=program===i;
  let b={x,y,w:214,h:74,fn:()=>playAct(i,true)};
  let lit=navMode?focus:inside(mouse,b)||focus&&!inside(mouse,{x:22,y:49,w:436,h:156});buttons.push(b);
  rect(x-1,y-1,216,76,lit?cream:c+'73');
  tile(0,sceneY(i===3?5712:i===1?5447:5178),214,74,x,y);
  rect(x,y,214,74,lit?'#06091b80':'#06091bb9');
  if(i===3)demonFace(x+51,y+36,.45,.09);
  else if(i===2){glow(x+48,y+37,29,gold,.6);glyph(x+48,y+37,23,orange);glyph(x+48,y+37,17,gold);flare(x+48,y+37,12,cream)}
  else if(i===0)stamp(68,810,65,43,x+48,y+37,1.19);else stamp(240,810,49,45,x+48,y+37,1.26);
  txt((i<2?'登场':'终幕')+'    /    '+(i%2?'第八层':'第六层'),x+101,y+18,7.3,c,'left');
  txt(i<2?acts[i][1]:acts[i][0],x+100,y+38,14,cream,'left');
  txt('▶    '+acts[i][2].toFixed(1)+' 秒',x+102,y+59,7.4,c,'left');
  if(lit)rect(x,y+71,214,3,c)
 }
 txt('回看不会改变存档或解锁进度',23,239,8,grey,'left');
 btn(360,226,98,25,'返回标题',()=>switchTo('home'),true)
}
function theatreKey(k){
 if(k==='escape'||k==='c')switchTo('home');
 else if(k==='enter'||k===' ')playAct(program,true);
 else if(k.indexOf('arrow')===0){
  navMode=true;program^=k==='arrowup'||k==='arrowdown'?2:1;focusIndex=program;tone(430)
 }
}


function lord(e){
 monarch=e;
 Object.assign(e,{x:240,y:118,r:25,stage:'enter',timer:0,span:1.2,age:0,trace:[],skill:'',title:'降临',phase:1,seq:0,loss:0,targets:[],burst:0,aimX:0,aimY:0,vx:0,vy:0,hpBar:1});
playAct(room===7?1:0)
}
function phase(e,name,span,label){e.stage=name;e.timer=0;e.span=span;e.title=label}
function minions(e){
 let points=[[60,100],[420,100],[74,185],[406,185],[196,73],[284,73]];
 let n=0;for(let a of points){let x=a[0],y=a[1];if(blocked(x,y,11)||d(hero,{x,y})<68||d(e,{x,y})<60)continue;spawn(room===7?'mirror':'shade',x,y);burst(x,y,purple,12);if(++n>=2)break}
}
function blastRing(x,y,count,speed,off,c,gap){
 for(let j=0;j<count;j++){let a=off+j*TAU/count;if(gap&&cos(a-gap.a)>cos(gap.r))continue;cast(x,y,a,speed,1,true,j%4?2:3,c)}
}
function prepareStrike(e){
 let v=room===7,rage=e.phase===2,k=e.seq++%4,h=hero;
 let moves=v?['lattice','nova','blink','spiral']:['smash','fan','rush','eruption'];
 let skill=e.skill=moves[k],names=v?['镜狱光栅','碎星轮舞','移形裂界','群星旋涡']:['熔拳崩地','怒焰齐射','裂地冲撞','熔岩连爆'];
 if(e.seq>1&&k%2===1)speak(v?9:8,k===1?1:2,3);phase(e,'warn',(skill==='fan'||skill==='spiral'?.69:1.05)-(rage?.09:0),names[k]);
 e.aimX=h.x;e.aimY=h.y;e.dir=angle(e,h);e.targets=[];e.burst=0;
 if(skill==='smash'||skill==='eruption'){
  let r=skill==='smash'?31:23;e.targets.push({x:h.x,y:h.y,r});
  if(skill==='smash'){let side=h.x>240?-1:1;e.targets.push({x:h.x+side*74,y:clamp(h.y-20,69,209),r});if(rage)e.targets.push({x:h.x-side*74,y:clamp(h.y-20,69,209),r})}
  else for(let j=0;j<(rage?6:4);j++){let a=TAU*j/(rage?6:4)+.3,p={x:h.x+cos(a)*85,y:h.y+sin(a)*71,r:23};if(p.x>-4&&p.x<487&&p.y>35&&p.y<241)e.targets.push(p)}
 }
 if(skill==='rush'||skill==='blink'){
  e.from={x:e.x,y:e.y};e.to={x:skill==='blink'?(h.x>240?186:294):clamp(h.x,177,303),y:skill==='blink'?122:clamp(h.y,106,193)};
  if(skill==='rush'&&d(e,e.to)<48)e.to={x:e.x>240?178:302,y:179};
  if(skill==='blink')e.targets.push({x:h.x,y:h.y,r:10,cross:true})
 }
 if(skill==='lattice'){
  for(let x=h.x%68;x<488;x+=68)if(x>=-8)e.targets.push({x,y:h.y,r:8,wall:true});
  if(rage)e.targets.push({x:h.x,y:h.y,r:7,row:true})
 }
 sound(v?61:62)
}
function vulnerable(e){phase(e,'rest',e.phase===2?.96:1.18,'破绽 · 伤害 +35%')}
function resolveStrike(e){
 let s=e.skill,p=e.phase===2,v=room===7,c=v?purple:orange;
 if(s==='blink'||s==='rush'){
  if(v){flash('seal',e.x,e.y,cyan,.45,52);e.x=e.to.x;e.y=e.to.y;flash('roar',e.x,e.y,purple,.42,61);blastRing(e.x,e.y,p?16:12,76,e.age,cyan)}
  else{phase(e,'dash',.42,'裂地冲撞');sound(63);return}
 }
 if(s==='fan'||s==='nova'||s==='spiral'){phase(e,'volley',s==='spiral'?1.65:1.07,e.title);return}
 for(let pnt of e.targets){
  let x=pnt.x,y=pnt.y,r=pnt.r;
  let hit=pnt.cross?min(abs(hero.x-x),abs(hero.y-y))<r+3:pnt.wall?abs(hero.x-x)<r+3:pnt.row?abs(hero.y-y)<r+3:d(hero,pnt)<r+3;
  if(hit)hurt(2);
  if(pnt.wall||pnt.cross)flash('cut',x,137,cyan,.34,105,PI/2);
  if(pnt.row||pnt.cross)flash('cut',240,y,purple,.34,248,0);
  if(!v){flash('roar',x,y,orange,.34,r*1.32);flash('bolt',x,y,gold,.32,80);burst(x,y,gold,14);if(s==='smash')blastRing(x,y,p?8:6,62,e.age,orange)}
 }
 e.loss=.19;shake=memory.soft?0:v?2.3:4.6;sound(v?64:63);vulnerable(e)
}
function boss(e,dt,a){
 let v=room===7,p=e.phase===2,oldX=e.x,oldY=e.y;
 e.timer+=dt;e.age+=dt;e.loss=max(0,e.loss-dt);e.hpBar=max(e.hp/e.max,e.hpBar-dt*.23);
 if(v&&p){mirrorBoss(e,dt);return}if(!p&&e.hp<=e.max*.5){
  if(v){beginRoar();return}speak(8,3,6,true);e.phase=2;e.seq=0;enemyBullets=[];hazards=[];e.targets=[];e.skill='';phase(e,'rage',1.23,v?'镜界展开':'熔心暴走');sound(v?64:60);minions(e);flash('roar',e.x,e.y,v?cyan:orange,.75,99);shake=3;return
 }
 let f=clamp(e.timer/e.span,0,1),s=e.stage;
 if(s==='enter'||s==='rage'||s==='rest'){
  if(f>=1)phase(e,'move',p?.62:.92,'游弋')
 }else if(s==='move'){
  let X=240+(v?53:62)*sin(e.age*1.27),Y=(v?123:116)+sin(e.age*2.35)*11;
  e.x+=clamp((X-e.x)*3,-96,96)*dt;e.y+=clamp((Y-e.y)*4,-91,91)*dt;
  if(f>=1)prepareStrike(e)
 }else if(s==='warn'){
  if(f>=1)resolveStrike(e)
 }else if(s==='dash'){
  let u=f*f*(3-2*f);e.x=e.from.x+(e.to.x-e.from.x)*u;e.y=e.from.y+(e.to.y-e.from.y)*u;
  if(d(e,hero)<29)hurt(2);
  if(f>=1){blastRing(e.x,e.y,p?16:12,81,e.age,red);flash('roar',e.x,e.y,gold,.35,51);sound(63);shake=4;vulnerable(e)}
 }else if(s==='volley'){
  if(e.skill==='fan'&&e.burst<(p?4:3)&&e.timer>=e.burst*.265){let n=p?4:3;for(let j=-n;j<=n;j++)cast(e.x,e.y,e.dir+j*.209+.077*(e.burst%2),p?124:103,1,true,3,j%2?orange:red);e.burst++;sound(18)}
  if(e.skill==='nova'&&e.burst<3&&e.timer>=e.burst*.329){blastRing(e.x,e.y,p?23:18,74+e.burst*9,e.burst*.52,purple,{a:e.dir+.46*e.burst,r:.42});e.burst++;sound(18)}
  if(e.skill==='spiral'&&e.timer>=e.burst*(p?.133:.17)){blastRing(e.x,e.y,p?5:4,81,e.dir+e.burst*.25,cyan);e.burst++;if(!(e.burst%3))sound(18)}
  if(f>=1)vulnerable(e)
 }
 if(dt>0){e.vx=clamp((e.x-oldX)/dt,-100,100);e.vy=clamp((e.y-oldY)/dt,-90,90)}
}
function warnings(e){
 if(e.stage!=='warn')return;
 let f=min(1,e.timer/e.span),c=room===7?'#e889ff':'#ff6639',light=f>.76?cream:c,alpha=f>.68?'8e':'47';
 for(let p of e.targets){
  let x=p.x,y=p.y,r=p.r;
  if(p.wall||p.cross){rect(x-r,34,2*r,208,c+alpha);rect(x-r,34,1,208,light);rect(x+r,34,1,208,light);rect(x-1,34,2,f*208,cream)}
  if(p.row||p.cross){rect(-8,y-r,496,r*2,c+alpha);rect(-8,y-r,496,1,light);rect(-8,y+r,496,1,light);rect(-8,y-1,f*496,2,cream)}
  if(!p.wall&&!p.row&&!p.cross){
   circle(x,y,r,c+alpha,light);circle(x,y,max(.1,r*(1-f)),null,cream);strip(x,y,r,-PI/2+PI*f,PI*f,gold,2,24);
   for(let i=0;i<4;i++){let a=i*PI/2+t;line(x+cos(a)*r*.74,y+sin(a)*r*.74,x+cos(a)*r*1.13,y+sin(a)*r*1.13,cream,1.5)}
  }
 }
 if(e.skill==='rush'){let a=angle(e,e.to);line(e.x,e.y,e.to.x,e.to.y,c+alpha,52);circle(e.to.x,e.to.y,26,c+'45',light);for(let n of [-1,1]){let u=sin(a)*n*26,w=-cos(a)*n*26;line(e.x+u,e.y+w,e.to.x+u,e.to.y+w,light,1.5);line(e.to.x,e.to.y,e.to.x+cos(a+2.44*n)*12,e.to.y+sin(a+2.44*n)*12,cream,2.3)}}
 if(e.skill==='fan')for(let n of [-.71,0,.71])line(e.x,e.y,e.x+cos(e.dir+n)*147,e.y+sin(e.dir+n)*147,c+'9e',1.3)
 if(e.skill==='nova'||e.skill==='spiral')for(let n=0;n<8;n++){let a=n*TAU/8+t*2;dot(e.x+cos(a)*(75-35*f),e.y+sin(a)*(75-35*f),1,light)}
}
function bossUI(){
 let e=monarch;if(!e||e.hp<=0)return;let v=room===7,c=v?e.phase===2?crimson:'#d892ff':'#ff7436',x=127,y=32;
 rect(x-2,y-2,230,16,'#060718ec');txt((v?e.phase===2?'赤镜真身':'倒影之王':'守窟熔像')+(e.phase===2?' Ⅱ':' Ⅰ'),x+2,y+3,7,c,'left');
 txt(e.title,240,y+3,7,e.stage==='warn'?gold:e.stage==='rest'?cyan:cream);txt(Math.ceil(e.hp/e.max*100)+'%',x+222,y+3,7,cream,'right');
 rect(x,y+9,225,4,'#362743');rect(x,y+9,225*e.hpBar,4,cream);rect(x,y+9,225*e.hp/e.max,4,c);rect(x,y+9,225*e.hp/e.max,1,'#ffffff8c');for(let j=1;j<10;j++)rect(x+22.5*j,y+9,1,4,'#090e2295')
}
const crimson='#ff397b',rose='#ff93bd';
let cutTime=0,showcase=false;
function beginRoar(demo=false){
 showcase=demo;cutTime=0;if(!demo)packets=[];cutSpeech(true);
 if(!demo){
  let e=monarch;e.phase=2;e.seq=0;e.timer=0;e.stage='roar';e.title='镜界崩裂';e.targets=[];e.skill='';e.burst=0;e.hp=e.max/2;e.hpBar=.5;
  bullets=[];enemyBullets=[];hazards=[];particles=[];nums=[];flints=[];flashes=[];swings=[];cinema=[];action=null;tags=chain=hitPause=shake=toastT=kickX=kickY=skillTag=0;
  if(hero.pyre){hero.pyre.beam=null;hero.pyre.pose=0}hero.stroke=null;hero.guard=false;hero.roll=0;hero.fire=0;hero.pose=0;hero.aimLock=0;hero.snap=0;
 }
 switchTo('roar');speak(9,3,10,true)
}
function finishRoar(){
 if(state!=='roar')return;cutSpeech(true);
 if(showcase){switchTo('studio');focusIndex=sequence.indexOf(actorIndex);return}
 let e=monarch;e.x=240;e.y=117;e.vx=e.vy=0;e.hit=0;e.trace=[];phase(e,'awake',1.32,'赤镜真身');switchTo('room');
 hero.inv=max(hero.inv,1.8);hero.stamina=100;hero.lock=0;flash('roar',e.x,e.y,crimson,.78,100);sound(64);callout(12,4)
}
function introTick(dt){
 let prev=cutTime;cutTime+=dt;
 if(prev<1.18&&cutTime>=1.18)sound(65);
 if(prev<1.5&&cutTime>=1.5)sound(66);
 if(cutTime>=4.56)finishRoar()
}
function demonFace(x,y,scale,open){
 g.save();g.translate(x,y);g.scale(scale,scale);
 circle(0,21,23,'#0c0418');rect(-18,16,36,12+open*27,'#0c0418');
 let gap=round(25*open);
 if(open>.05){glow(0,27+gap*.45,22,crimson,open*.88);circle(0,22+gap*.72,4+7*open,'#af1749');circle(0,22+gap*.72,2+5*open,crimson);dot(0,22+gap*.72,2,cream)}
 tile(200,1250,73,45,-36,18+gap);tile(0,1250,193,124,-96,-70);
 glow(0,-21,15,crimson,.3+.46*open);
 for(let j of [-1,1]){glow(j*19,8,13,crimson,.42+.57*open);line(j*15,10,j*27,4,cream,1.35)}
 g.restore()
}
function stageWing(x,y,n,z,tilt){
 g.save();g.translate(x,y);g.scale(n*z,z);g.rotate(tilt);tile(282,1250,185,157,0,-67);g.restore()
}
function roarArt(){
 let q=cutTime,surge=clamp((q-1.19)/.35,0,1),fade=clamp((4.56-q)/.5,0,1),shout=surge*clamp((3.96-q)/.9,0,1),open=clamp(.07+.14*abs(sin(12*q))*(1-surge)+shout*(.9+.09*sin(22*q)),0,1),power=memory.soft?0:shout;
 let zoom=.68+.39*clamp(q/1.25,0,1)+surge*.32+.043*sin(q*4),x=240+power*2*sin(q*59),y=120+sin(q*4)*2+power*1.4*cos(q*76)-surge*10;
 tile(0,980,480,270,0,0);
 g.save();g.translate(x,y);g.rotate(q*.095);for(let n=0;n<16;n++){let a=n*TAU/16;strip(0,0,95+shout*17,a,.135,rose,1.6,9);glyph(cos(a)*124,sin(a)*124,4,cyan)}g.restore();
 for(let n of [-1,1]){
  stageWing(x+n*27,y,n,1.09+surge*.18,-.14-.25*surge+.09*sin(4*q));
  stageWing(x+n*16,y+14,n,.88+surge*.15,.45+.16*sin(3*q))
 }
 if(surge>0)for(let m=0;m<4;m++){let f=((q-1.19)*1.04+m/4)%1;circle(x,y,47+f*241,null,rose+(f<.45?'a9':'55'))}
 demonFace(x,y,zoom,open);
 for(let n of [-1,1]){let X=x+n*zoom*21;line(X,y+7*zoom,X+n*(18+69*surge),y+zoom*5,'#ff25558d',3);line(X,y+7*zoom,X+n*(10+55*surge),y+zoom*5,'#fff4cd',.76)}
 let crack=clamp((q-.38)*1.1,0,1),gone=clamp((q-1.52)*2.33,0,1);
 if(gone<1)for(let j=0;j<12;j++){
  let u=j*TAU/12+.12,A=x+cos(u)*258,B=y+sin(u)*258;
  for(let k=0;k<9;k++){let r=258-(k+1)*(21+4*sin(j))*crack+gone*170,a=u+.073*sin(k*5+j),X=x+r*cos(a),Y=y+r*sin(a);
   line(A,B,X,Y,'#33143b',2.5);line(A,B,X,Y,k%2?cream:cyan,1);if(k%3===2)line(X,Y,X+cos(a-1)*24,Y+sin(a-1)*24,rose,1);A=X;B=Y}
 }
 for(let j=0;j<76;j++){
  let a=j*2.398,r=sin(j*3.87)*40+117+((max(q-1.5,0)*(87+j*3)+j*1.62)%189),X=x+cos(a)*r,Y=y+sin(a)*r*.69;
  if(X<0||X>480||Y<0||Y>270)continue;
  let l=3+j%11;g.save();g.translate(X,Y);g.rotate(a+q*(j%3+1));line(-l,1,l,0,j%3?rose:cyan,2.7);line(-l,1,l/2,2,cream,.9);line(-l,1,1,-3,cream,.72);g.restore()
 }
 if(q<.39)rect(0,0,480,270,q<.12?'#090421e1':'#09042166');
 if(!memory.soft&&q>1.5&&q<1.62)rect(0,0,W,H,'#ffc3eb57');
 rect(0,0,W,19,'#050519f0');rect(0,232,W,38,'#050519f5');
 rect(0,231,W,1,'#ec458b');rect(0,18,W,1,'#713569');
 txt('镜 底 王 座     /     倒 影 之 王',17,10,7.6,rose,'left');
 if(q<2.1){if(memory.subtitles!==false)txt(actors[9].texts[3],240,250,13,cream)}
 else {txt('赤  镜  真  身',240,249,15,cream);txt('第  二  阶  段',139,250,7,rose);txt('P H A S E   II',342,250,7,rose)}
 if(fade<1)rect(0,0,W,H,fade<.28?'#070518e8':fade<.6?'#070518aa':'#07051844');
 txt(showcase?'回声阁   /   预演':'第 八 层',240,10,7,grey);
 txt(navMode?'A   跳过':'跳过   ENTER',463,10,7.2,cream,'right');buttons.push({x:384,y:1,w:94,h:22,fn:finishRoar});rect(0,268,W*q/4.56,2,crimson)
}
function trueForm(e,beat,wind,rest){
 let q=e.age;for(let side of [-1,1]){
  stageWing(12*side,-9,side,.438+wind*.056,-.11+sin(q*3)*.17-.29*wind);
  stageWing(5*side,-9,side,.345,.68+sin(q*3.6)*.14);
  for(let k=0;k<4;k++){let a=k*1.56+q;glyph(side*(78+sin(a)*11),cos(a)*32-7,6+2*sin(a),k%2?rose:cyan)}
 }
 tile(180,810,57,68,-28,-23);glow(0,-22,48,crimson,.42);
 demonFace(clamp((hero.x-e.x)/40,-4,4),-29+rest*4-beat*2,.392,.05+wind*.76+beat*.12);
 glyph(0,0,12,rose);if(wind>0)circle(0,0,22+wind*16,null,crimson)
}


function mirrorWarn(e){
 let i=e.seq++%4;e.skill=['twins','eclipse','footprint','orbit'][i];
 phase(e,'warn',[1.14,1.46,1.66,1.12][i],['两界夹击','蚀月环','追魂残像','碎星缺口'][i]);
 e.burst=0;e.targets=[];e.dir=angle(e,hero);e.origin={x:e.x,y:e.y};
 if(i===0){for(let side of [-1,1]){let pt={x:240+side*150,y:153};pt.a=angle(pt,hero);e.targets.push(pt)}}
 if(i===1){let r=d(hero,e);e.rad=clamp(r,75,120)}
 if(i===2)e.targets.push({x:hero.x,y:hero.y});
 if(i===3)e.dir+=.64;
 if(i!==3)speak(9,i+4,3);sound(61)
}
function moonHit(e){
 if(abs(d(e,hero)-e.rad)<25)hurt(2);
 flash('roar',e.x,e.y,crimson,.43,e.rad+22);flash('pulse',e.x,e.y,cream,.27,e.rad-22);
 shake=memory.soft?0:3.7;sound(66);vulnerable(e)
}
function mirrorBoss(e,dt){
 let stage=e.stage,s=e.skill,f=min(1,e.timer/e.span),oldX=e.x,oldY=e.y;
 if(stage==='rest'||stage==='awake'){if(f>=1)phase(e,'move',.78,'镜面折跃')}
 else if(stage==='move'){
  let X=240+sin((e.seq+1)*2.65)*48,Y=122+12*cos(e.seq*1.72);
  e.x+=clamp(X-e.x,-dt*102,dt*102);e.y+=clamp(Y-e.y,-dt*82,dt*82);
  if(f>=1)mirrorWarn(e)
 }else if(stage==='warn'){
  if(s==='footprint'&&e.targets.length<3&&e.timer>=.39*e.targets.length)e.targets.push({x:hero.x,y:hero.y});
  if(f>=1){if(s==='eclipse')moonHit(e);else phase(e,'release',s==='orbit'?1.54:s==='twins'?.98:1.11,e.title)}
 }else if(stage==='release'){
  let step=e.burst;
  if(s==='twins'&&step<3&&e.timer>=step*.31){
   for(let p of e.targets){for(let n=-2;n<=2;n++)cast(p.x,p.y,p.a+.26*n+.085*(step%2),96+12*step,1,true,2,step===1?cyan:rose);flash('pulse',p.x,p.y,crimson,.22,18)}sound(18);e.burst++
  }
  if(s==='footprint'&&step<3&&e.timer>=.33*step){
   let p=e.targets[step];if(d(hero,p)<33)hurt(2);flash('bolt',p.x,p.y,rose,.45,95);flash('roar',p.x,p.y,crimson,.28,33);burst(p.x,p.y,rose,15);blastRing(p.x,p.y,7,69,e.age,crimson);sound(63);e.burst++
  }
  if(s==='orbit'&&step<4&&e.timer>=step*.37){
   let gap=e.dir+step*.42;blastRing(e.x,e.y,22,91+step*5,gap,step%2?rose:purple,{a:gap,r:.67});flash('arc',e.x,e.y,cyan,.32,43,gap,.65);sound(18);e.burst++
  }
  if(f>=1)vulnerable(e)
 }
 e.vx=(e.x-oldX)/dt;e.vy=(e.y-oldY)/dt
}
function mirrorFloor(e){
 if(e.stage!=='warn'&&e.stage!=='release')return;
 let f=e.stage==='warn'?min(1,e.timer/e.span):1,x=e.x,y=e.y,inkLight=f>.73?cream:rose;
 if(e.skill==='twins'){
  for(let p of e.targets){
   g.save();g.translate(p.x,p.y);glow(0,0,25,crimson,.46);circle(0,0,16,'#190d2b',rose);demonFace(0,-2,.164,.38);g.restore();
   if(e.stage==='warn')for(let n=-2;n<=2;n++)line(p.x,p.y,p.x+cos(p.a+n*.26)*161,p.y+sin(p.a+n*.26)*161,n?'#ff668f85':inkLight,n?1:1.4)
  }
 }
 if(e.skill==='eclipse'){
  let r=e.rad;for(let j=0;j<4;j++)strip(x,y,r,j*PI/2,PI/3,'#ff285683',45,22);
  for(let q of [r-22,r+22])circle(x,y,q,null,inkLight);
  circle(x,y,r-21+42*f,null,cream);circle(x,y,r-29,null,cyan);
  for(let j=0;j<22;j++){let a=j*TAU/22+e.age*.19;line(x+cos(a)*(r-20),y+sin(a)*(r-20),x+cos(a)*(r+20),y+sin(a)*(r+20),rose,1)}
 }
 if(e.skill==='footprint'){
  for(let k=e.burst;k<e.targets.length;k++){
   let p=e.targets[k];circle(p.x,p.y,30,'#ff32604d',inkLight);circle(p.x,p.y,29*(1-f)+.6,null,cream);glyph(p.x,p.y,10,rose);txt(k+1,p.x,p.y-18,8,cream)
  }
 }
 if(e.skill==='orbit'){
  let a=e.dir+min(3,e.burst)*.42;
  for(let n of [-1,1])line(x,y,x+cos(a+n*.63)*103,y+sin(a+n*.63)*103,cyan,1.3);
  strip(x,y,78,a,.63,cyan,3.2);for(let k=-8;k<=8;k++)dot(x+cos(a+PI+k*.28)*65,y+sin(a+PI+k*.28)*65,1,rose)
 }
}
function dangerHint(){
 if(state!=='room'||!monarch||room!==7||monarch.phase!==2)return;
 let e=monarch,hint=({twins:'离开两侧的射线',eclipse:'避开红环，内外都安全',footprint:'持续移动，避开脚印',orbit:'找到青色缺口'})[e.skill];
 if(e.stage==='warn'&&hint){rect(188,30,105,10,'#140d23');txt(hint,240,35,7.5,cream)}
}





function baseEnemy(e,dt){let target=decoy(e),a=angle(e,target),D=d(e,target);e.hit=max(0,e.hit-dt);e.cd-=dt;if(newHp[e.type]){special(e,a,D,dt);return}if(e.type==="boss")boss(e,dt,a);else if(e.type==='mite'){
if(e.dash>0){e.dash-=dt;move(e,cos(e.dir)*dt*246,sin(e.dir)*dt*246)}else if(e.warn>0){e.warn-=dt;if(e.warn<=0)e.dash=.55}else if(e.cd<=0&&D<171&&!obstructed(e,target)){e.warn=.58;e.dir=a;e.cd=2.8}else pathMove(e,a,37,dt)
}else{if(e.type==="shade"&&(D>88||obstructed(e,hero))){let k=a+.35*sin(t*4+e.seed);pathMove(e,k,27,dt)}if(e.cd<=0&&D<186&&!obstructed(e,target)){if(e.type==='shade'){for(let i=-1;i<=1;i++)cast(e.x,e.y,a+.3*i,73,1,true,2,red);e.cd=rnd(2.4,3.3)}else{cast(e.x,e.y,a,110,1,true,2,red);e.cd=++e.seq%3?.21:2.55}}}if(d(e,hero)<e.r+5)hurt(1)}
const atlas=document.getElementById('atlas');
function tile(sx,sy,w,h,x,y){if(atlas.complete&&atlas.naturalWidth)g.drawImage(atlas,sx,sy,w,h,round(x),round(y),w,h)}
function glyph(x,y,r,c){for(let n of [-1,1]){line(x,y-r,x+n*r*.59,y,c,1.3);line(x,y+r,x+n*r*.59,y,c,1.3)}dot(x,y,1,cream)}
function giant(e){
 let x=e.x,y=e.y,f=min(1,e.timer/e.span),v=room===7,rage=e.phase===2,warning=e.stage==='warn'?f:0,stage=e.stage,s=e.skill,stagger=stage==='rest'?sin(f*PI):0,
 col=v?rage?crimson:cyan:orange,light=v?'#d384ff':gold,beat=.5+.5*sin(e.age*(rage?7:4)),lift=stage==='enter'?41*(1-f)*(1-f):0;
 g.save();g.translate(x,y+19);g.scale(1,.32);circle(0,0,50,'#07091996',col+'51');for(let k=0;k<3;k++)strip(0,0,46,t+TAU*k/3,.8,col+'ba',1.9,12);g.restore();
 g.save();g.translate(round(x+(e.hit>0?1:0)),round(y-lift+stagger*3+(beat-.5)*(v?7:4)+e.loss*12));
 if(stage==='enter'){let scale=.58+.42*(1-(1-f)*(1-f));g.scale(scale,scale)}
 glow(0,-7,68,v?purple:orange,.37+beat*.16+warning*.24);
 if(rage||stage==='rage'){let a=stage==='rage'?f:1;circle(0,-4,55*a,null,col+'ac');for(let j=0;j<18;j++){let u=t*.66+j*TAU/18;let r=(49+sin(t*4+j)*4)*a;line(r*cos(u),r*sin(u)-4,(r+8)*cos(u),(r+8)*sin(u)-4,j%3?light:cream,1.35);if(!(j%3))glyph(cos(u)*(r+4),sin(u)*(r+4)-4,5,col)}}
 if(v&&rage)trueForm(e,beat,warning,stagger);else if(v){
  for(let j of [-1,1]){
   g.save();g.scale(j,1);g.translate(15,-13);g.rotate(-.17+sin(e.age*3)*.19-.17*warning+.23*stagger);tile(292,810,66,78,0,-34);if(rage){g.rotate(.64);g.scale(.76,.76);tile(292,810,66,78,3,-28)}g.restore();
   for(let k=0;k<3;k++){let z=e.age*1.65+k*1.7;glyph(j*(61+5*k+sin(z)*12),-8+k*16+cos(z)*14,k===1?8:4,k%2?cyan:purple)}
  }
  tile(180,810,57,68,-28,-23);glow(0,-28,27,purple,.45);
  tile(240,810,49,45,clamp((hero.x-x)/28,-4,4)-24,-54+stagger*3-beat*2)
 }else{
  for(let j of [-1,1]){
   g.save();g.scale(j,1);
   for(let k=0;k<5;k++){let h=13+sin(t*6+k)*6+(rage?17:0)+warning*12;let X=21+k*5,Y=-7+sin(k*1.3)*6;line(X,Y,X+2,Y-h,red+'bb',5);line(X,Y,X+1,Y-h*.66,gold,2)}
   rect(13,16+3*beat,16,15,'#0c0d1c');rect(13,17+3*beat,13,10,'#633142');rect(13,19+3*beat,13,1,orange);rect(11,27+3*beat,21,5,ink);
   let rise=warning*(s==='smash'?28:13),heavy=s==='smash'&&stage==='rest'?max(0,1-3*f):0;
   let X=43+sin(t*3+j)*4+stagger*7,Y=3+7*sin(t*4+j)-rise+heavy*23+stagger*7;
   line(17,-13,X,Y-2,ink,22);line(17,-13,X,Y-2,'#673342',14);line(17,-13,X,Y-2,'#ff7927',1.8);
   g.translate(round(X),round(Y));g.rotate(-.25+.43*warning+.14*sin(t*3+j));tile(136,810,39,41,-19,-19);if(warning)glow(0,0,27,orange,warning*.86);g.restore()
  }
  tile(0,810,65,57,-32,-25);tile(68,810,65,43,clamp((hero.x-x)/37,-4,4)-32,-52+stagger*4-beat*2);
 }
 let weak=stage==='rest';let c=weak?cyan:col;
 glow(0,0,14+(weak?11:6)*beat,c,weak?.68:.47);if(weak){circle(0,0,14+beat*2,null,cyan);circle(0,0,19,null,'#86f7fff0')}
 if(e.hit>0){glow(0,0,36,cream,.77);circle(0,0,22-e.hit*130,null,cream)}
 for(let j=0;j<(rage?22:10);j++){let n=(t*24+j*9.7)%69;dot((j%2?1:-1)*(26+sin(j*1.4+n*.076)*24),19-n,j%3?.4:1,j%2?light:c)}
 g.restore()
}
function addWave(){
 wave++;let list=crews[room],count=[6,7,8,9,10,0,12,0][room]+wave-1;
 for(let j=0;j<count;j++){
  let x=0,y=0,ok=false;
  for(let k=0;k<480;k++){
   x=rnd(36,770);y=rnd(65,436);let pt={x,y},gap=d(hero,pt);if(blocked(x,y,11)||gap<(k<200?102:82)||k<110&&gap>(j<3?193:405)||enemies.some(e=>d(e,pt)<(k<200?34:24))||portals.some(e=>d(e,pt)<22)||d(pt,door)<43||traps.some(z=>d(pt,z)<20))continue;ok=true;break
  }
  if(!ok)continue;
  spawn(list[(j+(wave-1)*3)%list.length],x,y);let m=enemies[enemies.length-1];m.cd=1.2+(j%4)*.36+rnd(0,.45);burst(x,y,purple,6)
 }
}
function viewFoes(){
 if(monarch&&monarch.hp>0){if(room===7&&monarch.phase===2)mirrorFloor(monarch);else warnings(monarch);giant(monarch)}
 drawAlly();
 for(let e of enemies){
  if(e.type==='boss'||!visible(e.x,e.y,76))continue;enemyArt(e);let x=e.x,y=e.y;
  if(e.stun>0)for(let j=0;j<3;j++)dot(x+7*sin(t*6+j*TAU/3),y-14+2*cos(t*6+j*TAU/3),1,gold);
  rect(x-e.r,y+e.r-3,2*e.r,5,'#03061266');
  if(e.slow>0)circle(x,y,e.r+3,null,cyan);
  if(e.warn>0&&e.type!=='wisp'&&kinds.indexOf(e.type)>=4&&Number.isFinite(e.dir))line(x,y,x+cos(e.dir)*136,y+sin(e.dir)*136,'#ff876baa',2);
  beast(e);

 }
}


let memory={role:3,spell:0,bond:false,won:0,echoes:0,muted:false,zodiac:-1,ride:false},saveOK=true;
try{Object.assign(memory,JSON.parse(localStorage.getItem('emberPact8')||localStorage.getItem('emberPact7')||localStorage.getItem('emberPact6')||localStorage.getItem('emberPact5')||localStorage.getItem('emberPact4')||localStorage.getItem('emberPact3')||localStorage.getItem('emberPact2')||'{}'));muted=!!memory.muted}catch(err){saveOK=false}
function saveProgress(){try{memory.muted=muted;localStorage.setItem('emberPact8',JSON.stringify(memory));localStorage.emberHigh8=high;saveOK=true}catch(err){saveOK=false}}
const roles=[['引灯人','均衡型','战神形态持续 8 秒',gold],['潮汐使','守护型','增加 2 格护盾',cyan],['逐影客','敏捷型','翻滚更快，移速 +16%',purple]];
const generals=[
 ['关羽','云长','青龙偃月刀','青龙出海','#45f6ba','#0f815f','大范围横扫，第三击卷起刀光','青龙沿前方奔涌，击退沿途敌人',.54,57,65,8],
 ['张飞','翼德','丈八蛇矛','长坂雷吼','#ff7955','#922f39','长距刺击，第三击震裂地面','三重声浪震晕近敌并清除光球',.42,44,78,9],
 ['赵云','子龙','长枪 · 青釭剑','龙影七闪','#94e3ff','#366cc2','两次快刺后接青釭剑回斩','闪向近敌，七道银白残影连击',.24,23,54,8],
 ['马超','孟起','长枪','西凉奔雷','#cc96ff','#6b40b2','跑动积蓄雷势，满势一击连锁','直线冲锋，雷霆沿途炸裂两次',.35,32,63,7],
 ['黄忠','汉升','弓 · 大刀','百步穿杨','#ffd166','#bb6027','远处放箭，近敌自动切换大刀','锁定敌群，以三轮金色箭雨覆盖',.38,34,48,9]
];
for(let v of generals){roles.push([v[0],v[1],v[2],v[4]])}
let cinema=[],flints=[],nums=[],hitPause=0,impactCD=0,hitSeq=0,action=null,tags=0,chain=0,chainMax=0,kickX=0,kickY=0,lastFX=0,skillTag=0;
function turnTo(h,a){
 if(!Number.isFinite(a))return;h.view=a;h.facing=(round(a*4/PI)+8)%8;
 if(abs(cos(a))>.05)h.face=cos(a)>0?1:-1;
}
function stance(h,a){turnTo(h,a);h.aimLock=.24;h.snap=1;h.swingSide=h.swingSide===1?-1:1}
function selectedAim(){return mouse.down||pendingTap==='mouse'||aim||hypot(rx,ry)>.21||keys.j||pendingTap||padFire&&!waitRelease}
function tracking(h){
 if(action){turnTo(h,action.a);return}
 if(h.roll){turnTo(h,atan2(h.ry,h.rx));return}
 if(selectedAim()){turnTo(h,aimAngle());h.aimLock=.19;return}
 if(!h.aimLock&&h.run>.12)turnTo(h,h.march)
}
function locomotion(h,dx,dy,dt){
 let v=hypot(dx,dy);h.aimLock=max(0,h.aimLock-dt);h.snap=max(0,h.snap-dt*4.8);h.wound=max(0,h.wound-dt*5.5);
 if(v>.0001){h.march=atan2(dy,dx);h.pace+=min(v,4)*.174}
 h.run+=((v>.0001?1:0)-h.run)*min(1,dt*22);
 if(h.run>.5&&v>.01&&h.stepDust<=0&&!h.roll){h.stepDust=.19;particles.push({x:h.x-5*cos(h.march),y:h.y+10,vx:-cos(h.march)*14,vy:-9,life:.17,c:'#b3c9df8b'})}h.stepDust-=dt;
 tracking(h);wind(h,dt)
}
function showBack(h){return h.facing>=5&&h.facing<=7}
function scoutArt(h,step){
  g.save();g.translate(0,h.seated?0:1);g.scale(.924,.996);movingLamp(h,step);g.restore()
 }
 function movingLamp(h,step){
 let i=h.role,col=roles[i][3],deep=['#af372a','#1669a2','#6d33a2'][i],bright=['#ffbb53',cyan,'#e397ff'][i],old=Object.assign({},pal);
 if(i===1)Object.assign(pal,{h:'#e9ffff',y:cyan,o:'#23adde',r:'#3b57ba',b:'#27345e'});if(i===2)Object.assign(pal,{h:'#fff8ff',y:'#f8afff',o:purple,r:'#7d47c7',b:'#34214f'});
 if(!showBack(h))mantle(h,i)
 let rows=sprites.hero;for(let j=0;j<rows.length;j++)for(let k=0;k<rows[j].length;k++){
 let color=pal[rows[j][k]];if(!color)continue;let n=k<8?-1:1,u=j>14?step*n:0;let leg=j>=16;
 if(leg&&h.seated)continue;
 let y=j-10+(leg?1:0)-round(max(0,u)*2);
 rect(k-8+round(u*1.7),y,1,j===15?2:1,color)}
 if(showBack(h)){rect(-6,-5,13,9,deep);rect(-5,-6,9,5,bright);rect(-6,1,13,2,bright);rect(-4,3,9,5,deep);rect(-1,4,3,3,col);rect(-4,-5,4,1,cream);if(h.facing!==6)rect(5,-3,2,3,bright)}
 else if(h.facing===0||h.facing===4){rect(-6,-4,6,6,deep);rect(-5,-4,4,4,bright);rect(-2,-3,4,4,ink);rect(2,-3,2,3,cream);rect(6,-3,1,3,cream)}
 else if(h.facing===2){rect(-5,-4,11,6,ink);rect(-3,-2,2,2,cream);rect(2,-2,2,2,cream)}
 if(showBack(h))mantle(h,i);Object.assign(pal,old)
}
function figure(h,scale=1){
 let side=h.face,b=sin(h.pace)*h.run,lean=h.run*cos(h.march)*.117,knock=h.snap*h.snap*(h.spell<6?-1:1),jolt=h.wound*sin(38*t),up=showBack(h);
 let x=h.x+cos(h.view)*knock*2.35+jolt*1.8,y=h.y+sin(h.view)*knock*2-b*b*.95+sin(t*5)*.30;
 if(!h.seated){let foot=(h.role>=3?(state==='room'?13:12):10)*scale;
 rect(h.x-9*scale,h.y+foot-2*scale,18*scale,4*scale,'#03081f88');rect(h.x-6*scale,h.y+foot,12*scale,2*scale,'#03081f6c');}
 let rotation=h.roll?side*(1-h.roll/.16)*TAU:lean+cos(h.view)*knock*.16-jolt*.13;
 let pose=(state==='room'||state==='prepare')&&!h.roll?wieldPose(h,rotation):null;
 if(pose){pose.ox=pixelGrid(x);pose.oy=pixelGrid(y)}
 g.save();g.translate(pixelGrid(x),pixelGrid(y));g.rotate(rotation);g.scale(scale,scale);
 if(h.role>=3)warlord(h.role-3,0,0,1,side,h.core>0,h,pose);
 else{
  g.scale(side,1);
  if(pose)scoutGrip(h,pose,up?null:b);
  if(!pose||up)scoutArt(h,b)
 }
 g.restore();
 if(h.roll)return;
 let a=h.view,col=roles[h.role][3],ca=cos(a),sa=sin(a);
 if(state==='room'&&!h.stroke&&(h.aimLock||selectedAim()||action||h.guard)){
 let X=h.x+ca*19,Y=h.y+sa*19;for(let n of [-1,1])line(X,Y,X-ca*3+n*sa*2,Y-sa*3-n*ca*2,col,1.4)
 }
}
const gripPixels=[40,38,36,38,39,39,35,36,37,40,41,41,40,45,34,34];
function weaponForm(h){
 if(h.blade&&h.pose>0){
  if(h.role===5)return 14;
  if(h.role===7)return 15
 }
 return h.spell
}
function heldId(h){return h.guard&&h.guardId!=null?h.guardId:weaponForm(h)}
// Weapon dimensions and contact points in the 120 x 72 sprite cells.
const shaftScale=[.317,.347,.358,.323,.334,.33,.31,.385,.34,.323,.336,.341,.341,.37,.3,.33];
const edgeX=[78,74,76,80,82,80,100,64,74,115,119,115,115,68,115,100];
const edgeY=[36,36,35,36,34,36,14,36,36,13,26,36,36,36,36,13];
function weaponStroke(h,id,a,r,fin,charge){
 let span=id<6?.135:id===7?.43:id===9?.486:id===10?.29:id===11?.2:id===12?.245:id===8?.32:.235;
 let art={id,a,r,fin:!!fin,charge:charge||0,age:0,d:min(span,h.fire||span),dir:h.swingSide,seed:h.combo||1};
 if(edged(id))art.dir=h.combo===2?-1:1;
 h.stroke=art;
 return art
}
function wieldPose(h,tilt){
 let hall=state==='prepare',id=hall?(h.role>=3?h.role+6:draftSpell):heldId(h);
 let art=!hall&&h.stroke&&h.stroke.id===id&&!h.guard&&!action?h.stroke:null;
 let active=!hall&&(h.aimLock||selectedAim()||action||h.snap||h.guard||h.charge||art);
 let aim=atan2(sin(h.view-tilt),h.face*cos(h.view-tilt));
 let f=art?clamp(art.age/art.d,0,1):0;
 let rest=id>=9&&id<=12?-.58+.045*sin(t*3+h.pace):-.94;
 let a=active?aim:rest;
 let thrust=action?sin(h.snap*PI):0;
 if(h.guard)a=aim-(id===13?.25:id===7?.8:1.08);
 else if(art){
  let pull=clamp((f-.32)/.68,0,1);
  thrust=(.68+.32*sin(min(1,f/.26)*PI*.5))*(1-pull*pull*(3-2*pull));
  if(id===7){
   let drop=clamp(f/.12,0,1),lift=clamp((f-.49)/.51,0,1);
   let restAngle=selectedAim()?aim:rest;
   a=.48-.68*(1-drop)*(1-drop)-tilt*h.face;
   a+=(restAngle-a)*lift*lift*(3-2*lift)
  }else if(id===6||id===8||id===9||id>=14){
   let sweep=clamp(f/.73,0,1),u=1-(1-sweep)*(1-sweep);
   let returnT=clamp((f-.68)/.32,0,1);
   a+=art.dir*((u-.42)*(id===8?3.45:2.04))*(1-returnT*returnT*(3-2*returnT));
  }else if(id===10||id===11||id===12){
   a+=art.dir*(id===10?.082:.036)*sin(f*PI*2)*(1-f)
  }
 }
 let arm=active?aim*.82:1.04;
 if(id===7&&art)arm=a-.16;
 if(art&&(id===6||id===8||id>=14))arm=a*.81;
 let pose={id,a,arm,thrust,tilt,f,art,dual:id>=9&&id<=12};
 if(art&&edged(id))bendBlade(h,pose,aim,rest);
 if(!hall&&action)tigerPose(h,pose,aim);
 return pose
}
function armedAvatar(role,x,y,s,face=1){
 if(role<3){avatar(role,x,y,s,face);return}
 let h={role,face,facing:2,run:0,pace:0,snap:0};
 let pose={id:role+6,a:(role===7?-.42:-.68)+sin(t*3)*.037,arm:.61,dual:role!==7,thrust:0,zoom:s*.89};
 warlord(role-3,x,y,s,face,false,h,pose)
}
function handleGlove(h,x,y,angle,scale){
 let col=h.role<3?roles[h.role][3]:['#df5d49','#bc7243','#b5d9ff','#ffc576','#d58c53'][h.role-3];
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 rect(-2,-1.85,4,3.8,ink);rect(-1.45,-1.35,2.9,2.72,col);
 rect(-1.18,-1.3,2.2,.67,cream);rect(-1.2,.56,2.5,.65,'#733421');rect(.25,-.55,.36,1,'#39234399');g.restore()
}
function handWeapon(h,p,x,y,s){
 let id=p.id,z=shaftScale[id];
 let tx=(edgeX[id]-gripPixels[id])*z,ty=(edgeY[id]-36)*z;
 g.save();g.translate(x,y);g.rotate(p.a);g.scale(s,s);
 muzzleOrigin(h,p,x,y,s,tx,ty);
 if(p.art)edgeArt(h,p,tx,ty);
 if(p.paintArm){
  g.restore();p.paintArm();
  g.save();g.translate(x,y);g.rotate(p.a);g.scale(s,s)
 }
 if(id<6&&h.charge)glow(tx,ty,7+h.charge*9,arsenal[id][2],.22+.28*h.charge);
 g.save();g.scale(z,z);tile((id%4)*120,2352+floor(id/4)*72,120,72,-gripPixels[id],-36);g.restore();
 if(id===7)stormHead(tx,ty,p);
 if(p.art)edgeGleam(p,tx,ty);
 g.restore();
 if(p.dual){
  handleGlove(h,p.rear.x,p.rear.y,p.a,s);
  handleGlove(h,p.front.x,p.front.y,p.a,s);
 }else handleGlove(h,x,y,p.a,s)
}
// Both wrists lie on the shaft. The rear hand drives the thrust, the lead hand guides it.
function poleGrip(h,p,scale,waist,dx){
 let a=p.a,ca=cos(a),sa=sin(a),u=p.thrust;
 let shift=h.guard?1.5:1.9+u*(p.id===10?5.4:4.4);
 let x=dx*.38+((h.guard?5:2.35)+shift*ca)/scale;
 let y=waist+(.65+shift*sa-(h.guard?1.65:0))/scale;
 function wrist(pixel){
  let dist=(pixel-gripPixels[p.id])*shaftScale[p.id]/scale;
  return {x:x+ca*dist,y:y+sa*dist}
 }
 p.rear=wrist(13+4*u);
 p.front=wrist((p.id===9?55:57)-2*u);
 return {x,y}
}
function poleArm(layer,i,n,X,Y,target){
 let dx=target.x-X,dy=target.y-Y,len=max(.001,hypot(dx,dy)),a=atan2(dy,dx);
 let bend=Math.sqrt(max(3.2,121-min(118,len*len*.25)));
 let sign=-n;
 let ex=X+dx*.5-sin(a)*bend*sign,ey=Y+dy*.5+cos(a)*bend*sign;
 let up=atan2(ey-Y,ex-X)-PI/2,lo=atan2(target.y-ey,target.x-ex)-PI/2;
 let thick=n*(i===1?.99:.86);
 layer(7,X,Y,up,thick,hypot(ex-X,ey-Y)/11);
 layer(12,ex,ey,lo,thick,hypot(target.x-ex,target.y-ey)/11);
 layer(8,X,Y,n*-.1,n*.9,.88)
}

// Local weapon space, +x along the haft, origin at the pivot between the hands.
function pointFlash(x,y,r,col,k){
 if(k<=.015)return;
 let size=r*(.4+.6*k);
 g.save();g.translate(x,y);g.rotate(.21);
 cloth(tintCut(col,k*.86),[-size,0,-1,-1,0,-size*.79,1,-1,size,0,1,1,0,size*.79,-1,1]);
 cloth(tintCut('#ffffff',k),[-size*.52,0,-.7,-.7,0,-size*.55,.7,-.7,size*.52,0,.7,.7,0,size*.55,-.7,.7]);g.restore()
}
function bladeTint(id){
 return ['#ffe477','#99fbff','#daabff','#ff9d41','#aaff9e','#ff9de6','#59ffed','#65cfff','#ffb2f2','#3affb3','#ff572c','#67dcff','#bb72ff','#ffba41','#96ddff','#ffc14f'][id]
}
function edgeGleam(p,x,y){
 let c=bladeTint(p.id),gain=clamp((1-p.f)*1.6,0,1)*(memory.soft?.58:1);
 if(p.id===7){if(p.f<.56)pointFlash(x+3,y-3,9,c,gain);return}
 if(p.id>=6&&p.id!==8&&p.id!==13){
  let tail=p.id===10?4:p.id>=11&&p.id<=12?9:7;
  cloth(tintCut('#ffffff',gain*.91),[x-tail,y*.45,x-.6,y-.76,x+4,y,x-.6,y+.76]);
 }
 pointFlash(x,y,p.id<6?5:p.id===10?11:8,c,gain)
}
// Double-tapered bands. The leading cusp is exactly on the cutting edge.
function edgeBand(x,y,r,start,length,width,bow,c,steps,wrap=false){
 let outer=[],inner=[];
 for(let j=0;j<=steps;j++){
  let u=j/steps,angle=start+length*u,shape=Math.pow(max(0,sin(PI*u)),.75);
  let R=r+bow*(wrap?1-Math.pow(1-sin(PI*u),3):sin(PI*u)),w=width*shape*(1.34-.87*u);
  let ca=cos(angle),sa=sin(angle);
  outer.push(x+R*ca,y+R*sa);inner.unshift(x+(R-w)*ca,y+(R-w)*sa)
 }
 cloth(c,outer.concat(inner))
}
function slashWind(p,x,y,k,col){
 let q=p.art,f=p.f,id=p.id,d=-q.dir,fan=id===8,full=fan||id===9&&q.fin;
 k*=clamp((.8-f)/.25,0,1);
 if(k<.01)return;
 let rad=hypot(x,y),dir=atan2(y,x),base=rad;
 let reach=max(8,q.r-base-(id===9?6:10));
 let len=(full?5.92:id===14||id===15?3.64:2.92)*(.29+.71*min(f*2.37,1));
 let width=(id===9?13:fan?8:9)*(q.fin?1.27:1)*(.52+.48*k);
 let shade=id===9?'#048566':id===15?'#ff6726':id===8?'#ae3efd':'#147ee6';
 let n=full?39:26;
 glow(x,y,19,col,.32*k);
 function band(offset,w,b,c,tail=1,lag=0){edgeBand(0,0,base+offset,dir+d*lag,d*len*tail,w,b,tintCut(c[0],c[1]*k),n,full)}
 band(-2,width*1.84,reach,[shade,.38]);band(-1,width*1.24,reach,[col,.54]);
 band(0,width*.69,reach,[col,.95]);band(0,width*.225,reach,['#fffee6',1]);
 band(-1,.82,reach+3.1,['#ffffff',.92],.89,.12);
 band(-3,1.55,reach*.56,[fan?'#fff4e9':col,.82],.75,.2);
 if(!memory.soft){
  for(let i=0;i<(full?15:9);i++){
   let u=(i+.58)/16,a=dir+d*(u*len+.035*sin(i*44)),R=base+reach*(full?1-Math.pow(1-sin(PI*u),3):sin(PI*u))+3+5*sin(5*i);
   let X=cos(a)*R,Y=sin(a)*R;
   if(fan){
    g.save();g.translate(X,Y);g.rotate(a+f*6);
    cloth(tintCut(i%2?'#ffc7f6':'#fff2be',k),[-1,0,3,-2,7,-1,6,1,4,2]);g.restore()
   }else if(i%4===1)pointFlash(X,Y,3.8,col,k);
   else line(X,Y,X+d*4*sin(a),Y-d*4*cos(a),tintCut(i%2?'#fffce2':col,k*.84),.8)
  }
 }
 if(full)band(-3,1.55,reach*.81,[fan?'#fff4e9':gold,.81],.91,.43);
}
function lanceWind(p,x,y,k,c){
 let q=p.art,f=p.f,id=p.id,redHot=id===10,charged=id===12;
 let L=max(13,q.r-x-(redHot?9:8))*(.76+.24*min(1,f*3.9));
 let w=(redHot?6.3:charged?5.2:3.75)*(q.fin?1.33:1)*(.46+.54*k);
 let shade=redHot?'#b31b31':charged?'#753aff':'#3088ff';
 let light=redHot?'#ffdc65':charged?'#ffe1ff':'#d2feff';
 g.save();g.translate(x,y);
 glow(1,0,redHot?21:14,c,.44*k);
 function shard(color,z,r,o,gain){
  cloth(tintCut(color,gain*k),[-8,-.36,L*.14,-z+o,L*r,o*.3,L*.24,z+o,-5,.6])
 }
 shard(shade,w*1.4,1.04,0,.5);shard(c,w*.78,1,0,.95);
 shard(light,w*.41,.99,0,1);shard('#ffffff',w*.23,1.05,0,1);
 for(let j of [-1,1]){
  let s=j*w;
  cloth(tintCut(c,.69*k),[-12,s*.28,-3,s*1.16,.12*L,s*1.05,.89*L,s*.14,L*.11,s*.73]);
  cloth(tintCut(light,.96*k),[-7,s*1.58,L*.19,s*1.26,L*.64,s*.62,L*.18,s*1.02]);
  if(redHot){
   let a=f*5+j*1.7;
   let b=sin(a)*s;
   cloth(tintCut(j===1?'#ffb73f':'#ff533c',k),[-13,s,-5,b*.4,4,-s*.84,L*.43,-s*.48,L*.74,s*.43,L,0,L*.75,s*.7,L*.43,-s*.2,4,-s*.4,-5,b*.4+1.3])
  }else if(charged&&k>.34)lightning(-6,s*.5,L*.96,0,j===1?'#dfaaff':'#a27bff',j*4+floor(f*6),.53*k);
  else if(id===11)cloth(tintCut('#edffff',k*.87),[-9,s*.72,L*.2,s*1.3,L*.48,s*.85,L*.19,s*1.03]);
 }
 if(!memory.soft){
  for(let i=0;i<8;i++){
   let u=(i*.37+f*.84)%1,X=u*L-4,Y=(i%2?1:-1)*(w*(.98+.7*sin(i*33))+1.8)*(1-u*.52);
   line(X,Y,X-3-i%4,Y*1.18,tintCut(i%2?c:light,k*.8),.72);
  }
  if(redHot&&q.fin){
   g.save();g.translate(L*.69,0);g.scale(.34,1);
   circle(0,0,8+13*f,null,tintCut('#ffbe50',k));circle(0,0,10+15*f,null,tintCut(c,k*.66));g.restore()
  }
 }
 g.restore()
}
function edgeArt(h,p,x,y){
 let id=p.id,f=p.f,q=p.art,k=clamp((1-f)*1.81,0,1)*(memory.soft?.57:1),col=bladeTint(id);
 if(id===7){
  g.save();g.translate(x,y);g.rotate(-p.a-p.tilt*h.face);thunderColumn(q,f,k);g.restore()
 }else if(id>=10&&id<=12)lanceWind(p,x,y,k,col);
 else if(edged(id))bladeSilk(p,x,y,k,col);else if(id===8)slashWind(p,x,y,k,col);
 else{
  glow(x,y,11+q.charge*7,col,.42*k);
  let count=id===1?5:3;
  for(let j=0;j<count;j++){
   g.save();g.translate(x,y);g.rotate((j-(count-1)/2)*(id===1?.16:.34));
   let L=(id===13?17:10+10*q.charge)*(1-f*.62);
   cloth(tintCut(col,.9*k),[-3,0,2,-1.7,L,0,2,1.7]);cloth(tintCut('#ffffff',k),[-1,0,2,-.65,L*.91,0,2,.65]);g.restore()
  }
 }
}

// The hammer head is painted in the original sprite coordinates.
function stormHead(x,y,p){
 let lit=p.art&&p.f<.61;
 g.save();g.translate(x,y);
 for(let n of [-1,1]){
  g.save();g.scale(1,n);
  cloth('#151633',[-4,-3.8,-5.8,-6.3,-4.8,-8.1,4.8,-8.1,5.8,-6.3,4,-3.8]);
  cloth('#617299',[-3.7,-4,-5,-6.5,-4.4,-7.45,4.4,-7.45,5,-6.5,3.7,-4]);
  rect(-4.6,-7.35,9.2,1.2,lit?'#b8fdff':'#ffc34d');
  rect(-3.8,-6.05,7.6,.8,'#243462');
  rect(-3,-5.23,6,.72,lit?'#8bdaff':'#f99836');
  g.restore()
 }
 cloth('#faac32',[-4,-3.7,0,-4.9,4,-3.7,4,3.7,0,4.9,-4,3.7]);
 cloth(lit?'#1558a5':'#27365f',[-3.4,-3.1,0,-4.1,3.4,-3.1,3.4,3.1,0,4.1,-3.4,3.1]);
 cloth(lit?'#e4ffff':'#ffda62',[.4,-3.6,-2.4,.48,-.3,.48,-1.18,3.5,2.54,-.88,.36,-.88,1.91,-3.6]);
 if(lit)glow(0,0,11,'#58cfff',.42);
 g.restore()
}
function forkStroke(pts,w,c,k){
 let hi=[],lo=[],length=pts.length;
 for(let i=0;i<length;i+=2){
  let j=max(0,i-2),n=min(length-2,i+2),a=atan2(pts[n+1]-pts[j+1],pts[n]-pts[j])+PI/2;
  let z=w*(1-i/(length-2))*(.87+.18*cos(i*3.72)),dx=z*cos(a),dy=z*sin(a);
  hi.push(pts[i]+dx,pts[i+1]+dy);lo.unshift(pts[i]-dx,pts[i+1]-dy)
 }
 cloth(tintCut(c,k),hi.concat(lo))
}
function thunderColumn(q,f,k){
 let force=clamp((.69-f)*3.4,0,1)*k;
 if(force<=.015)return;
 let seed=q.seed*2.6+(memory.soft?0:f<.19?0:f<.39?1.8:3.7);
 let width=(q.fin?4.4:3.2)*(.56+.44*force);
 let bolt=[0,0];
 for(let j=1;j<=21;j++){
  let dx=sin(j*3.86+seed)*6.8+sin(j*1.63+seed)*8.5;
  let x=dx*min(1,j*.37)+j*1.32,y=-j*14+sin(j*8)*4;
  bolt.push(x,y);
  if(j<12&&j%2===0&&!memory.soft){
   let s=j%4?-1:1,a=[x,y,x+s*15,y-8,x+s*11,y-10,x+s*21,y-23,x+s*26,y-22,x+s*38,y-43];
   forkStroke(a,2.4,'#2478ff',force*.69);forkStroke(a,1.04,'#bbffff',force);
   forkStroke([x+s*21,y-23,x+s*19,y-31,x+s*25,y-46],.63,'#c3eaff',force)
  }
 }
 glow(0,-31,57,'#237dff',force*.48);glow(0,0,33,'#97ebff',force*.76);
 forkStroke(bolt,width*3.1,'#206bff',force*.26);
 forkStroke(bolt,width*1.64,'#348dff',force*.78);
 forkStroke(bolt,width,'#78eaff',force);
 forkStroke(bolt,width*.53,'#ffffff',force);
 if(!memory.soft)for(let j of [-1,1]){
  let arc=[0,0,j*10,-8,j*15,-6,j*23,-19,j*21,-11,j*32,-14,j*39,-6,j*37,-9,j*43,0];
  forkStroke(arc,2.3,'#3b85ff',force);forkStroke(arc,1.12,'#bcffff',force)
 }
 pointFlash(0,0,17,'#80faff',force)
}
// Fractures stay on the floor when the attacker moves away.
function groundBreak(z){
 let f=clamp(z.age/z.d,0,1),hammer=z.k==='quake',sun=z.k==='sunburst';
 let k=clamp((1-f)*1.64,0,1)*(memory.soft?.54:1),r=z.r;
 let u=1-Math.pow(1-min(1,f*1.78),3),R=r*(.27+.73*u);
 let c=hammer?'#57ccff':sun?'#ffb039':'#ff5225',deep=hammer?'#235bde':sun?'#dd3917':'#bc1d26';
 let n=hammer?12:9;
 g.save();g.translate(z.x,z.y);
 glow(0,0,R*1.32,deep,.38*k);
 circle(0,0,R,tintCut(deep,.15*k),tintCut(c,.94*k));
 for(let j=0;j<n;j++){
  g.save();g.rotate(j*TAU/n+z.a*.22+.13*sin(j*13));
  let L=R*(.88+.115*sin(j*3.48)),v=sin(j*7.26)*6;
  if(!sun){
   let fissure=[2,0,L*.4,v*.7,L*.53,v-4,L*.68,v+1,L*.78,v*.55,L,0];
   forkStroke(fissure,4.5,'#030921',.98*k);
   forkStroke(fissure,2.7,deep,.96*k);
   forkStroke(fissure,1.36,c,k);
   forkStroke(fissure,.58,'#ffffeb',k);
   if(!memory.soft)forkStroke([L*.53,v-4,L*.63,v-8,L*.72,v-7,L*.86,v-12],1.02,c,k*.85);
  }else{
   cloth(tintCut(j%2?'#ff4a29':'#f98e1e',k*.87),[1,0,L*.62,-6,L,0,L*.56,4]);
   cloth(tintCut('#fff684',k),[0,0,L*.55,-2.6,L*.93,0,L*.6,1.7])
  }
  g.restore()
 }
 for(let j=0;j<4;j++){
  let a=j*PI*.5+f*.81,span=1.43;
  edgeBand(0,0,R-2,a,span,(hammer?10:7)*k,2.3,tintCut(c,k*.61),13);
  edgeBand(0,0,R-1,a,span,2.12*k,1.3,tintCut('#efffff',k),13);
  if(!memory.soft)edgeBand(0,0,R*.73,a+.8,1.14,2.2*k,3,tintCut(c,k*.87),11)
 }
 if(hammer||sun)for(let i=0;i<(memory.soft?7:21);i++){
  let a=i*2.4+z.a,D=R*(.51+.38*abs(sin(i*15))),X=D*cos(a),Y=D*sin(a);
  let height=max(0,(.84-f)*f)*(75+110*abs(cos(i*27))),w=k*(1.2+.97*sin(i*2));
  if(i%3===1||sun){line(X,Y-height,X-3*cos(a),Y-height+4,tintCut(i%2?gold:'#ffffff',k),w*.8);continue}
  rect(X-w,Y,2*w,w*.76,tintCut(ink,k*.69));
  g.save();g.translate(X,Y-height);g.rotate(a+f*8);g.scale(w,w);
  cloth('#152341',[-1,-.6,.4,-1,1,.1,.5,1,-.8,.9]);cloth('#5692bb',[-1,-.6,.4,-1,1,.1,-.2,.3]);line(-.78,-.62,.3,-.95,'#bbfbff',.33);g.restore()
 }
 if(hammer&&z.w>1&&!memory.soft&&f>.22&&f<.69){
  for(let j=0;j<3;j++){
   let a=z.a+TAU*j/3,x=R*.82*cos(a),y=R*.82*sin(a);
   let pts=[x,y,x+7,y-16,x+4,y-14,x+11,y-31,x+7,y-35,x+14,y-78];
   forkStroke(pts,2.1,'#417bff',k);forkStroke(pts,.9,'#e7ffff',k);
   pointFlash(x,y,7,c,k)
  }
 }
 g.restore()
}
function fracturePass(){
 for(let z of cinema)if(z.k==='quake'||z.k==='sunburst'||z.k==='rift')groundBreak(z)
}

function muzzleOrigin(h,p,x,y,s,tx,ty){
 let d=p.art;
 if(!d||!(p.id<6||p.id===13))return;
 let vx=h.face*(x/s+tx*cos(p.a)-ty*sin(p.a)),vy=y/s+tx*sin(p.a)+ty*cos(p.a)-(h.seated&&h.role>=3?1.1:0);
 d.mx=hero.x+p.ox+vx*cos(p.tilt)-vy*sin(p.tilt);
 d.my=hero.y+p.oy+vy*cos(p.tilt)+vx*sin(p.tilt)
}
function flyingShot(b){if(b.solar)return solarShot(b);
 let x=b.x,y=b.y,id=b.kind,c=b.col,a=b.a;
 if(b.launch&&Number.isFinite(b.launch.mx)&&b.age<.14){
  let l=b.launch,X=l.mx,Y=l.my,distance=max(0,hypot(x-X,y-Y));
  let u=clamp((b.age-.027)/.109,0,1);
  if((x-X)*cos(a)+(y-Y)*sin(a)<0)distance=0;
  x=(X+cos(a)*distance)*(1-u)+x*u;y=(Y+sin(a)*distance)*(1-u)+y*u
 }
 let len=id===13?17:id===5?14+b.r*1.92:id===3?14:id===0?9:8;
 if(b.launch)len*=clamp(b.age*22,.13,1);
 g.save();g.translate(x,y);g.rotate(a);
 if(id===2){
  g.rotate(t*19);
  for(let i=0;i<3;i++){
   edgeBand(0,0,5,.1,2,2.46,1.45,i%2?'#f6daff':c,9);
   edgeBand(0,0,5.12,.1,2,.68,1.45,'#ffffff',8);g.rotate(TAU/3)
  }
  circle(0,0,2,null,cream)
 }else{
  let w=id===5?b.r*.83:id===1?1.95:id===13?1.3:id===3?3.4:1.53;
  cloth(c+'8c',[-len,0,-2,-w*1.29,1,0,-2,w*1.29]);
  cloth(c,[-len*.87,0,-2,-w,2.5,0,-2,w]);
  cloth('#ffffef',[-len*.67,0,-2,-w*.42,1.7,0,-2,w*.42]);
  if(id===13){
   cloth('#ffde73',[-2,-2.1,4,0,-2,2.1,-1,0]);line(-len,0,1,0,cream,.64)
  }else if(id===4){
   for(let n of [-1,1])cloth('#c5ffa4',[-1,0,-3,n*3.4,-7,n*(3+sin(t*31)),-4,n*1.2])
  }else if(id===3||id===5){
   glow(0,0,10+b.r,c,.47);circle(0,0,b.r,c);circle(0,0,b.r*.64,'#fff8cf');
   if(id===5)for(let n of [-1,1])line(-len*.96,n*b.r*1.2,0,n*b.r*.74,'#fff2fc',.78)
  }else if(id===1)line(0,-2,0,2,'#dcffff',.76);
 }
 g.restore()
}
function hitAccent(z,f){
 let id=z.w,c=bladeTint(id),k=(1-f)*(memory.soft?.62:1),blade=id===6||id===9||id===14||id===15;
 let angle=z.a+(blade?-.95:0),r=z.r*(.42+.58*sin(f*PI*.77));
 g.save();g.translate(z.x,z.y);g.rotate(angle);
 glow(0,0,12+z.r*.31,c,k*.46);
 let n=blade?2:id===7||id===3?8:id===1||id===8?6:5;
 for(let j=0;j<n;j++){
  g.save();g.rotate(j*TAU/n+(blade?0:j*.14*sin(16*j)));
  let len=(blade?1.39:j?.41+.27*sin(j*35):1.13)*r,w=k*(j?1.66:2.2);
  cloth(tintCut(c,k),[0,0,len*.31,-w,len,0,len*.26,w]);
  cloth(tintCut('#fffdeb',k),[0,0,len*.26,-w*.46,len*.96,0,len*.24,w*.46]);
  g.restore()
 }
 if(blade||id===10||id===11||id===12){
  line(-r*.54,-1.8,r*.45,-1.8,tintCut(c,k*.82),.75);
  pointFlash(0,0,10,'#ffffff',k)
 }
 g.restore()
}

function scoutGrip(h,p,step){
 const a=h.guard?p.arm*.54:p.arm;
 let d=p.id<6?5.1-h.snap*1.4:4.2+1.8*p.thrust;
 let x=4.1+cos(a)*d,y=2.3+sin(a)*d;
 let u=4+cos(a+.6)*d*.54,v=2.45+sin(a+.6)*d*.54;
 p.paintArm=function(){
 if(step!==null)scoutArt(h,step);
 line(3,2,u,v,ink,4.5);line(u,v,x,y,ink,4.2);
 line(3,2,u,v,roles[h.role][3],2.65);line(u,v,x,y,'#cf945a',2.35);
 };
 handWeapon(h,p,x,y,1)
}

function cloth(c,pts){
 if(g.fabric){g.fabric(c,pts);return}
 g.beginPath();g.moveTo(pts[0],pts[1]);for(let k=2;k<pts.length;k+=2)g.lineTo(pts[k],pts[k+1]);g.closePath();g.fillStyle=c;g.fill()
}
const silks=[
 ['#742238','#b32f2a','#ef5433','#ffb84e'],['#183466','#166aaa','#24aacc','#a3fff8'],['#361954','#6534a1','#974ccd','#ffb6ff'],
 ['#083f42','#09665c','#0f9974','#67edbd'],['#501b37','#a22732','#eb4731','#ffa157'],['#173778','#145fa1','#389de0','#aef6ff'],
 ['#352263','#713ba4','#a161e2','#f3b3ff'],['#702239','#aa4232','#e47b35','#ffdd74']
];
function wind(h,dt){
 let m=h.run,dx=-cos(h.march)*m,dy=-sin(h.march)*m;
 let x=dx*10-cos(h.view)*(1-.86*m)*6,y=dy*3.1-m*3.6;
 if(h.roll){x*=.46;y*=.47}
 h.windX+=(x-h.windX)*min(1,dt*10);h.windY+=(y-h.windY)*min(1,dt*9);
 h.hemX+=(h.windX-h.hemX)*min(1,dt*11);h.hemY+=(h.windY-h.hemY)*min(1,dt*10)
}
function mantle(h,i){
 let face=h?h.face:1,c=silks[i],m=h?h.run:0,air=h?h.hemX*face:-6.6,fall=h?h.hemY:0,back=h&&showBack(h);
 let u=t*(3+m*3)+i,base=-.8,scale=i<3?.85:1;
 let strips=[-1,-.84,-.46,-.22,.06,.47,.81,1],grids=[];
 for(let j=0;j<=4;j++){
  let q=j*.25,slip=sin(u-q*3.2)*q*(.6+m*1.44),width=(5+q*3.48)*scale;
  let x=air*(.14+.86*q)+slip,y=base+q*scale*(12.8+fall)+.37*sin(u-3*q)*q;
  let r=[];
  for(let k=0;k<strips.length;k++){
   let n=strips[k];r.push([x+width*n,y+(q*q)*(.7*sin(u+n*5.3)-abs(n)*1.1+(k===3||k===5?.92:0))])
  }grids.push(r)
 }
 function band(k,n){let a=[];for(let j=0;j<=4;j++)a.push(grids[j][k][0],grids[j][k][1]);for(let j=4;j>=0;j--)a.push(grids[j][n][0],grids[j][n][1]);return a}
 let p=band(0,7);cloth(ink,p);
 for(let k=0;k<7;k++)cloth(c[[0,1,2,0,1,2,0][k]],band(k,k+1));
 let row=grids[4];for(let k=0;k<7;k++){let a=row[k],b=row[k+1];line(a[0],a[1],b[0],b[1],ink,1.2);line(a[0],a[1]-1,b[0],b[1]-1,c[3],.73)}
 for(let j=0;j<4;j++){let a=grids[j][0],b=grids[j+1][0];line(a[0],a[1],b[0],b[1],ink,1)}
 if(back){let x=grids[2][4][0],y=grids[2][4][1];cloth(c[3],[x,y-2.7,x+2,y,x,y+3,x-2,y]);cloth(c[0],[x,y-1,x+1,y,x,y+1,x-1,y]);line(-4,1,4,1,c[3],.85)}
}
function model(id,x,y,s,a,handle=40){
 let z=shaftScale[id]*s;
 g.save();g.translate(x,y);g.rotate(a);g.scale(z,z*(cos(a)<-.05?-1:1));tile((id%4)*120,2352+floor(id/4)*72,120,72,-handle,-36);g.restore()
}
function relic(i,x,y,size,a,blade=false){model(blade&&i===2?14:blade&&i===4?15:i+9,x,y,size,a)}
function mountView(h){
 if(!riding()||h.roll)return h;
 let a=Object.create(h);a.y=h.y-10.3+abs(sin(h.pace))*h.run;a.x=h.x-h.face*3.6;a.seated=true;return a
}
function dress(h,scale=1){
 let mounted=riding()&&!h.roll,body=mountView(h),behind=showBack(h),walk=h.pace,dd=mounted?1:0;
 if(mounted){animal(memory.zodiac,h.x,h.y+2,.59,h.face,walk,h.run,0,1);g.save();g.translate(h.x,h.y+1);g.scale(h.face,1);rect(-9,-3,13,4,ink);rect(-8,-3,11,2,'#cc3746');rect(-6,-1,9,1,gold);g.restore()}
 if(h.roll&&riding())animal(memory.zodiac,h.x-9*h.face,h.y+3,.44,h.face,h.pace,1);
 if(mounted&&!behind)animal(memory.zodiac,h.x+4.4*h.face,h.y+2,.59,h.face,walk,h.run,pet?pet.act:0,2);
 figure(body,scale);
 if(mounted){
  g.save();g.translate(h.x,h.y);g.scale(h.face,1);rect(-5,-1,5,7,ink);rect(-4,-1,3,4,'#843d33');rect(-5,4,6,1,gold);line(3,-6,10,0,'#c77444',1.3);g.restore();
  if(behind)animal(memory.zodiac,h.x+4.4*h.face,h.y+2,.59,h.face,walk,h.run,pet?pet.act:0,2)
 }
}
function drawFighter(h){
 if(h.pyre)return sunLord(h);
 if(action&&action.i>=5)return scoutCast(h,action);
 g.save();
 let actor=Object.create(h);actor.x=actor.y=0;
 if(h.stroke&&!h.roll&&!action&&!h.guard){turnTo(actor,h.stroke.a);if(edged(h.stroke.id))actor.snap=edgeMotion(h.stroke,h.stroke.age/h.stroke.d).drive}if(action&&action.i===0)actor.snap=edgeMotion({id:9,ult:true,dir:1},min(1,action.age/(action.d*.71))).drive;
 if(arena())g.translate(h.x,h.y);
 else g.translate(cam.x+pixelGrid(h.x-cam.rawX),cam.y+pixelGrid(h.y-cam.rawY));
 if(h.inv>0)circle(0,0,13,'#6df5fd28',cyan);
 dress(actor);g.restore()
}




function prime(){let h=hero;h.pyre=null;h.stroke=null;h.guardFx=null;h.guardId=null;h.guard=false;h.parry=0;perfectReady=0;setWalk(h);monarch=null;cinema=[];flints=[];nums=[];action=null;tags=0;chain=0;hitPause=impactCD=kickX=kickY=skillTag=0;Object.assign(h,{skillWait:0,stride:0,tempo:0,pose:0,poseAngle:0,blade:false});if(h.role>=3)h.spell=h.role+6}
function flash(k,x,y,c,d=.35,r=34,a=0,w=PI){cinema.push({k,x,y,c,d,r,a,w,age:0});if(cinema.length>50)cinema.shift()}
function strike(e,value,kind){let h=hero;if(!h||!Number.isFinite(value)||value<1)return;let id=kind==null?h.spell:kind;if(id<0||id>15)id=0;let strong=value>=45||e.hp<=0,heavy=id===7||id===9||id===10;let col=id>=9?generals[h.role-3]?generals[h.role-3][4]:gold:arsenal[id][2];let a=angle(h,e);
 if(!impactCD){impactCD=.048;hitSeq=(hitSeq+1)%3;sound(100+id*3+hitSeq);hitPause=memory.soft||action||h.pyre?0:edged(id)?.009:heavy&&strong?.046:strong?.032:id>=6?.019:.008;let kick=memory.soft?0:heavy?2.7:strong?2:.58;kickX=-cos(a)*kick;kickY=-sin(a)*kick}
 if(e.type!=='boss'){e.push=strong?8:3;e.pushA=a}tags=.94;chain++;chainMax=max(chainMax,chain);nums.push({x:e.x+rnd(-6,6),y:e.y-e.r-3,v:round(value),age:0,c:strong?gold:cream});if(nums.length>12)nums.shift();
 for(let j=0;j<(strong?10:4);j++){let z=a+rnd(-1.85,1.85),v=rnd(48,180);flints.push({x:e.x,y:e.y,vx:cos(z)*v,vy:sin(z)*v,age:0,c:j%3?col:cream})}if(flints.length>70)flints.splice(0,flints.length-70);
 flash('impact',e.x,e.y,col,strong?.195:.136,strong?18:11,a,id);}
function heroicHit(e,v,id){if(e.hp>0)damage(e,v*hero.power,id)}
function unleash(){let h=hero;if(h.skillWait>0||h.guard||h.roll||action||state!=='room')return;let i=h.role-3,v=generals[i],a=aimAngle(),o=nearest(h);if(i===4&&!o){say('等待箭雨目标',.7);return}if(i===2&&o)a=angle(h,o);h.stroke=null;h.blade=false;h.pose=0;hitPause=0;toastT=0;h.skillWait=max(4.5,v[11]-(h.duration-8)*.45);stance(h,a);h.inv=max(h.inv,[.42,.75,.91,.52,.32][i]+h.night*.1);skillTag=1.1;skillShout();sound(50+i);flash('seal',h.x,h.y,v[4],.48,33,a);let length=[.77,.83,.83,.6,1][i];action={i,centers:[],origin:{x:h.x,y:h.y},x:h.x,y:h.y,a,c:v[4],age:0,step:0,d:length,hits:new Set(),targets:[],aim:o};
 if(i===4){let list=enemies.slice().sort((e,f)=>d(h,e)-d(h,f)).slice(0,5);action.targets=list.map(e=>({x:e.x,y:e.y,e}));}
 action.spiritSide=cos(a)<0?-1:1;
 let reach=o&&d(h,o)<142&&!obstructed(h,o)?min(81,d(h,o)):56;
 action.spiritX=h.x+cos(a)*reach;
 action.spiritY=h.y+sin(a)*reach;
 if(i===0)h.fire=.24}
function act(dt){let q=action;if(!q)return;let h=hero,i=q.i;q.age+=dt;if(i>=5)return scoutAction(q,h);let f=min(1,q.age/q.d),x=h.x,y=h.y,a=q.a,c=q.c;let clear=(pt,r)=>{for(let b of enemyBullets)if(d(b,pt)<r){b.life=0;burst(b.x,b.y,c,2)}};
 if(i===0)dragonSweep(q,h,f,clear);
 if(i===1&&q.step<3&&q.age>=.084+q.step*.22){let r=66+q.step*24;q.centers.push({x,y});if(q.step===2)flash('rift',x,y,c,.34,65,a,1);shake=memory.soft?0:1.7;clear(h,r);for(let e of enemies)if(d(e,h)<r+e.r){heroicHit(e,57,10);if(e.type!=='boss')e.stun=1.4}q.step++}
 if(i===2)silverSteps(q,h);
 if(i===3){if(!q.finished){let start=easeCut(q.age-dt,0,q.d*.72),end=easeCut(q.age,0,q.d*.72),dist=(end-start)*203,steps=max(1,Math.ceil(dist/4));
 for(let j=0;j<steps;j++)move(h,cos(a)*dist/steps,sin(a)*dist/steps);clear(h,28);
 for(let e of enemies)if(d(e,h)<29+e.r&&!q.hits.has(e)){q.hits.add(e);heroicHit(e,105,12)}
 if(f>=.72){q.finished=true;flash("stormEnd",h.x,h.y,c,.36,63,a);for(let e of enemies)if(q.hits.has(e)||d(h,e)<63+e.r){flash("bolt",e.x,e.y,c,.31,63,a);heroicHit(e,91,12)}}}}
 if(i===4)for(let v of q.targets)if(v.e.hp>0){v.x=v.e.x;v.y=v.e.y}
 if(i===4&&q.step<3&&q.age>=.21+q.step*.27){let damaged=new Set();for(let point of q.targets){if(point.e.hp>0){point.x=point.e.x;point.y=point.e.y}flash('fallEnd',point.x,point.y,c,.27,36,a);for(let e of enemies)if(d(e,point)<36+e.r&&!damaged.has(e)){damaged.add(e);heroicHit(e,54,13)}}q.step++}
 if(f>=1)action=null}
function generalAttack(a){let h=hero,i=h.role-3,v=generals[i],col=v[4],id=h.spell;let n=nearest(h);turnTo(h,a);h.combo=h.combo%3+1;h.comboLife=1.15;let fin=h.combo===3;h.fire=h.delay*v[8]/.18;h.pose=h.fire;h.tempo=h.fire;h.poseAngle=a;h.blade=i===2&&fin||i===4&&n&&d(h,n)<54&&!obstructed(h,n);let force=v[9]*(1+h.split*.2)*(fin?1.32:1);let range=v[10];let wide=[1.57,.48,.74,.57,1.67][i];
 if(i===4&&!h.blade){let arrow=cast(h.x,h.y,a,413,force*h.power,false,2,col);arrow.kind=13;arrow.pierce=fin;sound(44);arrow.launch=weaponStroke(h,13,a,19,fin)}else{
 if(h.blade){wide=1.94;force*=1.24;id=i===2?14:15;range=55}if(i===0&&fin){wide=PI;range=78}if(i===1&&fin)wide=1.02;
 let hit=e=>d(h,e)<range+(e.r||4)&&cos(angle(h,e)-a)>=cos(wide);let onTarget=[],art=weaponStroke(h,id,a,range,fin);
 function contact(){for(let e of enemies)if(hit(e)&&!obstructed(h,e)){onTarget.push(e);heroicHit(e,force,id);if(i===1){e.push=13;if(fin&&e.type!=='boss')e.stun=.38}}
 for(let b of rocks.slice())if(b.crystal&&hit(b))chip(b,force);}
 if(edged(id))bladeMoment(h,art,contact);else contact();sound(40+id-9);
 if(i===1&&fin)flash('rift',h.x+cos(a)*range*.77,h.y+sin(a)*range*.77,col,.35,25,a,1);
 if(i===3&&h.stride>=1&&onTarget.length){h.stride=0;sound(18);let pt=onTarget[0];flash('bolt',pt.x,pt.y,col,.28,47);for(let e of enemies)if(d(e,pt)<85){flash('cut',(e.x+pt.x)/2,(e.y+pt.y)/2,col,.15,d(e,pt)*.55,angle(pt,e));heroicHit(e,39,12)}}}
 if(h.pets&&!h.petTime){h.petTime=.85;for(let j=0;j<h.pets;j++)cast(h.x,h.y,a+.08*j,230,17*h.power,false,3,cyan,1)}}
function effectsTick(dt){let h=hero;strokeTime(h,dt);godTick(h,dt);impactCD=max(0,impactCD-dt);tags=max(0,tags-dt);if(!tags)chain=0;h.pose=max(0,h.pose-dt);h.skillWait=max(0,h.skillWait-dt);skillTag=max(0,skillTag-dt);kickX*=Math.exp(-dt*27);kickY*=Math.exp(-dt*27);
 for(let e of enemies){if(e.push>0&&Number.isFinite(e.pushA)&&e.type!=='boss'){let v=e.push*min(1,dt*22);move(e,cos(e.pushA)*v,sin(e.pushA)*v);e.push-=v}if(e.stun>0)e.stun=max(0,e.stun-dt)}
 cinema=cinema.filter(z=>(z.age+=dt)<z.d);nums=nums.filter(z=>(z.age+=dt)<.39);flints=flints.filter(p=>{p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=330*dt;return (p.age+=dt)<.18});act(dt)}


function warlord(i,x,y,s,face=1,lit=false,h=null,pose=null){
 const back=h&&showBack(h),side=h&&(h.facing===0||h.facing===4);
 const moving=h?h.run:0,pace=h?sin(h.pace)*moving:0,hit=h?h.snap:0;
 const breath=sin(t*3+i)*.59,tilt=sin(t*3.7+i)*.046+moving*.19+pace*.12+hit*.18;
 // Common ground line, separate crown height, shoulder span and stride.
 const leg=[30,25,27,28,24][i],body=[25,22,21,21,21][i],span=[11,14,12,10,11][i];
 const seated=h&&h.seated;
 const hip=seated?9:29-leg;
 const waist=hip+round(breath-abs(pace)*1.5);
 const dx=(side?2:0)+(i===4?2:0)+round(hit*2);
 const chest=waist-8,neck=waist-body;
 const crest=[-10,0,-11,-4,-16][i],sway=i===4?.09:0;
 function layer(j,X,Y,r=0,k=1,v=1){
  g.save();g.translate(X,Y);if(r)g.rotate(r);if(k!==1||v!==1)g.scale(k,v);
  tile(j*96,5100+96*i,96,96,-48,-56);g.restore()
 }
 g.save();g.translate(pixelGrid(x),pixelGrid(y));const modelScale=s*(h&&state==='room'?1.46:1.35)/3;
 if(seated)g.translate(0,-1.1*s);
 g.scale(face*modelScale,modelScale);
 if(lit)glow(0,0,49,generals[i][4],.5);
 if(!back)layer(10,0,chest,tilt,1,seated?.69:1);
 if(!seated)for(let n of [-1,1]){
   let spread=[.035,.085,.04,.06,.08][i],lift=max(0,n*pace);
   layer(9,n*(i===1?8:6)+round(4*n*pace),hip-round(lift*4),-n*spread-n*pace*.31,n,leg/30)
 }
 function plume(){
   if(i!==1)layer(3,dx+(i===4?-4:0),neck+crest,tilt*.76,1,i===2?.88:1)
 }
 if(!back)plume();
 let handScale=modelScale/(pose&&pose.zoom||1),two=pose&&pose.dual,grip=two?poleGrip(h,pose,handScale,waist,dx):null,actionAngle=hit*.96+(h&&h.guard?.7:0);
 function arm(n){
   let a=n===1?-.37+pace*.37-actionAngle*.66:.32-pace*.4+hit*.12;
   let X=n*span+dx*.48,Y=chest-7+(n===1?-1:1);
   if(two){poleArm(layer,i,n,X,Y,n===1?pose.front:pose.rear);return}
   let size=i===1?1:.86;
   let lower=n===1?-1.01+pace*.35-actionAngle*.74:-.32-pace*.49-hit*.37;
   let reach=i===1?1:.92;
   if(n===1&&pose){
    let bend=h.guard?.98:1.17-.82*pose.thrust;
    let dir=pose.arm;
    a=dir-PI/2+bend*.57;
    lower=a-bend;
   }
   const ex=X-11*sin(a),ey=Y+11*cos(a);
   layer(7,X,Y,a,n*size,1);
   layer(12,ex,ey,lower,n*size,reach);
   if(n===1&&pose)grip={x:ex-11*reach*sin(lower),y:ey+11*reach*cos(lower)};
   layer(8,X,Y,a*.23,n*.91,.88)
 }
 if(!two||back)arm(1);
 if(two&&back)arm(-1);
 if(grip&&back)handWeapon(h,pose,grip.x,grip.y,1/handScale);
 layer(6,0,waist,pace*.055,.93,seated?.60:.78);
 layer(5,dx*.41,chest,sway+hit*.09,side?.92:1,body/22);
 if(two&&!back)arm(1);
 if(!two||!back)arm(-1);
 if(back)layer(11,0,chest,-pace*.09,1,seated?.68:1);
 layer(back?2:side?1:0,dx,neck,hit*.085);
 if(back)plume();
 else if(i===0||i===1||i===4)layer(4,dx+(side?2:0),neck+7,tilt*.85);
 if(grip&&!back)handWeapon(h,pose,grip.x,grip.y,1/handScale);
 g.restore()
}

function strip(x,y,r,a,w,color,size,n=24){
 for(let k=0;k<n;k++){let m=a-w+2*w*k/n,l=m+2*w/n;line(x+r*cos(m),y+r*sin(m),x+r*cos(l),y+r*sin(l),color,max(.48,size*sin(PI*(k+.5)/n)))}
}

function specialArt(){for(let z of cinema){let f=clamp(z.age/z.d,0,1),col=z.c,x=z.x,y=z.y,a=z.a,r=z.r,p=1-(1-f)*(1-f),q=col+(f>.75?'60':f>.48?'af':'ee');
 if(z.k==='arc'||z.k==='scale'){let rr=r*(.58+.42*p),w=z.k==='scale'?1.65:z.w;strip(x,y,rr,a,w,col+'45',9*(1-f));strip(x,y,rr-1,a,w,q,4.5*(1-f));strip(x,y,rr+1,a,w*.88,cream,1.65*(1-f));strip(x,y,rr*.78,a+.12,w*.86,col+'8d',2*(1-f));if(z.k==='scale'){dot(x,y,2,cream);glow(x,y,27,col,.32)}}
 if(z.k==='impact')hitAccent(z,f);
 if(z.k==='sever'||z.k==='slip'||z.k==='fallEnd'||z.k==='stormEnd')tigerAccent(z,f);
 if(z.k==='spark'){for(let j=0;j<4;j++){let u=a+j*PI/2,v=r*(j%2?.68:1.15);line(x+cos(u)*p*4,y+sin(u)*p*4,x+cos(u)*v*(1-.4*f),y+sin(u)*v*(1-.4*f),j%2?q:cream,2.6*(1-f))}glow(x,y,14,col,.3*(1-f))}
 if(z.k==='pulse'||z.k==='seal'||z.k==='roar'){let rr=r*(.34+.66*p);circle(x,y,rr,null,q);if(z.k!=='pulse'){circle(x,y,rr*.87,null,col+'8d');for(let j=0;j<18;j++){let u=a+j*TAU/18+f*.58;line(x+cos(u)*rr*.77,y+sin(u)*rr*.77,x+cos(u)*rr*1.05,y+sin(u)*rr*1.05,j%2?q:cream,(1-f)*2.7)}}}
 if(z.k==='cut'||z.k==='thrust'){let off=z.k==='cut'?-1:0;for(let j of [-1,0,1]){let u=a+.055*j;line(x+off*r*cos(u),y+off*r*sin(u),x+r*cos(u),y+r*sin(u),j?q:'#fffde1',j?1.8*(1-f):3.3*(1-f))}glow(x+r*cos(a),y+r*sin(a),14,col,.28)}
 if(z.k==='ghost'){for(let k=0;k<6;k++)line(x-14,y-7+k*3,x+13,y-8+k*3,col+'9f',1.4*(1-f));circle(x,y,10,null,q)}
 if(z.k==='mark'){circle(x,y,r,null,q);for(let j=0;j<4;j++){let u=j*PI/2+f;line(x+cos(u)*r*.7,y+sin(u)*r*.7,x+cos(u)*r*1.15,y+sin(u)*r*1.15,cream,1)}}
 if(z.k==='bolt'){let ox=x,oy=y;for(let j=1;j<=7;j++){let nx=x+sin(j*4.2+floor(z.age*37))*9,ny=max(46,y-j*r/7);line(ox,oy,nx,ny,col+'68',5*(1-f));line(ox,oy,nx,ny,cream,1.4*(1-f));ox=nx;oy=ny}glow(x,y,25,col,.48)}
 if(z.k==='rain'){for(let j=-3;j<4;j++){let yy=y-72*(1-min(1,f*2.5))+sin(j*7)*8,xx=x+j*7+(.45-f)*12;line(xx,yy,xx+8,yy-31,col+'55',4*(1-f));line(xx,yy,xx+6,yy-24,q,2.1*(1-f));line(xx,yy,xx-.8,yy-6,cream,1.15);line(xx,yy,xx+4,yy-5,cream,1.15);dot(xx,yy,1,cream)}circle(x,y,r*p,null,q)}
 }
 signature();
 for(let o of flints)line(o.x,o.y,o.x-o.vx*.035,o.y-o.vy*.035,o.c,1.25*(1-o.age/.18)+.4);
 flyingNumbers();
}
function polishHud(){let h=hero;if(chain>=3)txt(chain+' 连击',arena()||hero.x-cam.x>375&&hero.y-cam.y<84?453:378,53,7.5,gold,'right');if(h.role>=3){let v=generals[h.role-3];rect(177,245,104,23,ink);rect(181,265,94,2,'#2b3647');rect(181,265,94*clamp(1-h.skillWait/v[11],0,1),2,v[4]);txt((navMode?'X  ':'Q  ')+v[3]+'  '+(h.skillWait?h.skillWait.toFixed(1):'就绪'),182,257,7,h.skillWait?grey:v[4],'left');if(h.role===6){let sx=(h.x-cam.x)*cam.z,sy=(h.y-cam.y)*cam.z;rect(sx-10,sy+15,20,1,ink);rect(sx-10,sy+15,20*h.stride,1,v[4])}
 if(skillTag>0){let gap=clamp((1.1-skillTag)*10,0,1);rect(20,53,100*gap,21,'#060a1edc');rect(20,53,2,21,v[4]);if(gap>.75)txt(spiritTitles[h.role-3]+' · '+v[3],70,63,9,v[4])}}
}


function lightning(x,y,X,Y,c,seedN,z){
 let len=hypot(X-x,Y-y),n=max(3,min(21,floor(len/7))),ox=x,oy=y,ax=(Y-y)/(len||1),ay=(x-X)/(len||1);
 for(let i=1;i<=n;i++){let f=i/n,dir=i===n?0:sin(i*4.4+seedN)*5.2,px=x+(X-x)*f+ax*dir,py=y+(Y-y)*f+ay*dir;
 line(ox,oy,px,py,c+'4c',z*6);line(ox,oy,px,py,c,z*2.6);line(ox,oy,px,py,'#fffaff',z*1.12);if(i%4===2)line(px,py,px+(ax*11+ay*7)*dir*.29,py+(ay*11-ax*7)*dir*.29,c,z);
 ox=px;oy=py}
}
const spiritTitles=['青龙','玄武','白虎','麒麟','朱雀'];
function spiritArt(q){
 if(!q||q.i>=5)return;
 let i=q.i,h=hero,p=clamp(q.age/q.d,0,1),cx=cam.x,cy=cam.y,z=cam.z;
 let forward=cos(q.a),up=sin(q.a),side=forward<0?-1:1;
 let x=h.x,y=h.y-44,angle=0,scale=1,cycle=p;
 if(i===0){
  x=q.x-forward*32;y=q.y-27-up*24;
  angle=up*.46;cycle=p*1.4;
  scale=1.07;
 }else if(i===1){
  cycle=q.age/.22;scale=.96+.12*cos(TAU*cycle);
  y-=cos(TAU*cycle)*3;side=1;
 }else if(i===2){
  side=q.spiritSide;
  x=q.origin.x+(q.spiritX-q.origin.x)*p+side*(p-.5)*52;
  cycle=q.age/.216;y=q.origin.y+(q.spiritY-q.origin.y)*p-47+5*sin(TAU*cycle);
  angle=.11*sin(TAU*cycle);
 }else if(i===3){
  cycle=p*1.85;x-=forward*17;y-=up*13+7*sin(PI*p);
  angle=.31*up-.2*cos(PI*p);
 }else{
  let v=q.targets[0];side=q.spiritSide;
  x=h.x+(v.x-h.x)*.5;y=h.y+(v.y-h.y)*.5-46;
  cycle=(q.age-.21)/.27+.5;y+=7*cos(cycle*TAU);
  scale=1.13
 }
 let life=easeCut(p,0,.17)*(1-easeCut(p,.75,.25));
 scale*=.045+.955*life;
 if(memory.soft)scale*=.85;
 let dx=72*scale,dy=41*scale;
 if(i!==0){
  x=clamp(x,cx+dx,cx+480/z-dx);
  if(y<cy+30/z+dy)y=cy+30/z+dy;
  y=min(y,cy+234/z-dy)
 }
 if(life<.01)return;let frame=(floor(cycle*12)%12+12)%12;
 g.save();g.translate(x,y);g.scale(side*scale,scale);g.rotate(angle);
 glow(0,0,54,q.c,.21);
 g.scale(.5,.5);
 tile(480+(frame%3)*320,212*(i*4+floor(frame/3)),320,212,-160,-106);
 g.restore()
}

function dragonSweep(q,h,f,clear){
 let u=clamp((f-.205)/.795,0,1);
 let reach=335*u*(1.58-.58*u);
 q.x=q.origin.x+cos(q.a)*reach;q.y=q.origin.y+sin(q.a)*reach;
 if(u<=0)return;
 for(let e of enemies)if(d(e,q)<36+e.r&&!q.hits.has(e)){
  q.hits.add(e);heroicHit(e,184,9);e.push=18;e.pushA=q.a;
  flash('sever',e.x,e.y,'#57ffd7',.29,38,q.a+.92,1)
 }
 for(let b of rocks.slice())if(b.crystal&&d(b,q)<35)chip(b,100);
 clear(q,32)
}
function silverSteps(q,h){
 let index=min(6,floor(q.age/.108)),u=clamp((q.age-index*.108)/.108,0,1);
 if(!q.leap||q.leap.index!==index){
  let list=enemies.filter(e=>e.hp>0&&!obstructed(h,e)&&d(h,e)<142).sort((a,b)=>d(h,a)-d(h,b));
  let e=list[0],a=e?angle(h,e):q.a,L=e?min(81,d(h,e)+(index===6?-12:14)):8;
  q.step=index+1;q.a=a;stance(h,a);
  q.leap={index,e,a,L,from:{x:h.x,y:h.y},done:0,hit:false};
 }
 let z=q.leap,travel=easeCut(u,0,.73),dist=(travel-z.done)*z.L;z.done=travel;
 let steps=max(1,Math.ceil(abs(dist)/3));
 for(let j=0;j<steps;j++)move(h,cos(z.a)*dist/steps,sin(z.a)*dist/steps);
 if(!z.hit&&u>=.63){
  z.hit=true;
  let pt=z.e&&d(z.e,h)<39?z.e:h,rot=z.a+(index%2?1:-1)*.83;
  flash('slip',z.from.x,z.from.y,'#63cbff',.24,d(z.from,h),z.a,index%2?1:-1);
  flash('sever',pt.x,pt.y,'#aeefff',index===6?.41:.23,index===6?61:43,rot,index%2?1:-1);
  for(let e of enemies)if(d(e,pt)<26+e.r)heroicHit(e,32,11)
 }
}
function tigerAccent(z,f){
 let k=(1-f*f)*(memory.soft?.56:1),L=z.r,c=z.c;
 g.save();g.translate(z.x,z.y);g.rotate(z.a);
 if(z.k==='sever'){
  let r=L*(.66+.34*easeCut(f,0,.32)),v=6*z.w*(1-f);
  comet(-r,-v,r,-v,v*1.65,5,c,k*.36);
  comet(-r,-v,r,-v,v*1.65,1.91,c,k);
  comet(-r*.92,-v*.84,r,-v,v*1.55,.81,'#ffffff',k);
  pointFlash(0,0,14,c,k);
 }else if(z.k==='slip'){
  for(let j of [-1,1]){
   comet(0,j*4,L,0,j*5,4,c,k*.36);
   comet(0,j*4,L,0,j*5,1.1,'#e0ffff',k*.84)
  }
 }else{
  let u=1-(1-f)*(1-f);
  for(let j=0;j<3;j++){
   let a=TAU*j/3+f*.56;
   edgeBand(0,0,L*u,a,1.87,7*(1-f),2,tintCut(c,k*.61),12);
   edgeBand(0,0,L*u,a,1.85,1.5*(1-f),2,tintCut(cream,k),12)
  }
  for(let i=0;i<9;i++){
   g.rotate(TAU/9);
   let r=L*u*(.71+.29*sin(i*3.27+2));
   cloth(tintCut(i%2?c:gold,k),[r*.45,0,r-4,-1.6,r+3,0,r-5,1])
  }
 }
 g.restore()
}
function dragonWake(q,p){
 let f=clamp((p-.205)/.795,0,1);if(!f)return;
 let k=easeCut(f,0,.12)*(1-easeCut(f,.78,.22))*(memory.soft?.64:1);
 let L=min(126,d(q.origin,q)),c='#33ffb1';
 g.save();g.translate(q.x,q.y);g.rotate(q.a);
 for(let j of [-1,1]){
  let v=sin(f*8+j)*4;
  comet(-L,v,9,0,j*19,9,c,k*.23);
  comet(-L,v,7,0,j*16,1.7,'#acffdb',k);
  comet(-L*.72,j*13,10,0,j*16,.93,'#ffeea4',k*.83)
 }
 for(let j=0;j<3;j++){
  let r=53-j*7;
  edgeBand(-39-j*4,0,r,-1.42,2.84,13,4,tintCut(c,(.77-j*.22)*k),30);
  edgeBand(-39-j*4,0,r,-1.42,2.84,j?1:3,4,tintCut(j?'#89ffb1':'#fffbd9',k),30)
 }
 glow(6,0,31,c,.44*k);pointFlash(15,0,14,c,k);g.restore()
}
function thunderCry(q){
 for(let n=0;n<3;n++){
  let u=(q.age-.084-.22*n)/.334;if(u<0||u>=1)continue;
  let k=(1-u*u)*(memory.soft?.58:1),r=(66+n*24)*(1-(1-u)*(1-u));
  let origin=q.centers[n];if(!origin)continue;
  g.save();g.translate(origin.x,origin.y);
  for(let j=0;j<6;j++){
   let a=j*PI/3+u*.32+n*.57;
   edgeBand(0,0,r,a,1.04,9*(1-u),3.4,tintCut('#ff331f',k*.62),10);
   edgeBand(0,0,r,a,.98,2.64,3.4,tintCut('#ffdb80',k),10);
   g.save();g.rotate(a);
   comet(r-20,-3,r+5,5,6,1.6,'#ff753b',k);
   if(n===2)pointFlash(r,0,8,gold,k);g.restore()
  }
  g.restore()
 }
}
function skyArrows(q){
 let count=memory.soft?3:5;
 for(let z of q.targets){
  let x=z.x,y=z.y;
  for(let i=0;i<3;i++){
   let u=(q.age-.27*i)/.21;if(u<0||u>1.12)continue;
   let k=clamp(min(u*6,(1.12-u)*7),0,1)*(memory.soft?.58:1);
   g.save();g.translate(x,y);g.scale(1,.57);
   for(let j=0;j<3;j++)edgeBand(0,0,34,j*2.094+u,1.74,3,0,tintCut(gold,k),11);
   g.restore();
   for(let j=0;j<count;j++){
    let s=j-(count-1)*.5,a=s*9,b=(1-clamp(u*u,0,1))*157;
    g.save();g.translate(x+a+b*.21,y-b+sin(j*5)*5);g.rotate(.21);
    cloth(tintCut('#ff752a',k*.72),[-1,2,-4,-13,0,-56,3,-14,1,1]);
    cloth(tintCut('#fff3ac',k),[0,5,-3,-4,-.8,-3,0,-44,1,-3,3,-4]);
    g.restore()
   }
  }
 }
}
function signature(){
 let q=action;if(!q||q.i>4)return;let c=q.c,h=hero,x=h.x,y=h.y,a=q.a,p=q.age/q.d;
 if(q.i===0)dragonWake(q,p);
 if(q.i===1)thunderCry(q);
 if(q.i===2&&q.leap){
  let z=q.leap;
  comet(z.from.x,z.from.y,x,y,q.step%2?6:-6,3,'#b8faff',.8)
 }
 if(q.i===3){
  let L=min(186,d(h,q.origin)),k=(1-easeCut(p,.77,.23))*(memory.soft?.53:1);
  g.save();g.translate(x,y);g.rotate(a);
  for(let side of [-1,1]){
   comet(-L,side*4,9,side*3,side*13,6,'#8a4fff',.49*k);
   comet(-L,side*4,11,side*3,side*14,1.3,'#e5dcff',k);
   if(k>.29)lightning(-L,side*12,6,side*7,c,side+q.age*20,.58*k);
  }
  g.restore();
  if(p>.62&&k>.15)lightning(x,y,x+18,y-137,c,floor(t*22),1.46*k)
 }
 if(q.i===4)skyArrows(q)
}

function flyingNumbers(){
 let seen=[];for(let j=nums.length-1;j>=0;j--){let n=nums[j];if(!visible(n.x,n.y,10))continue;let f=n.age/.39,x=clamp(n.x,cam.x+14,cam.x+466/cam.z),y=clamp(n.y-19*f,cam.y+40,cam.y+225/cam.z);let cnt=0;
 while(seen.some(a=>abs(x-a.x)<18&&abs(y-a.y)<9)&&cnt++<6){if(y>52)y-=10;else x+=x<240?20:-20}
 seen.push({x,y});let s=7+round(max(0,1-f*6)*3);txt(n.v,x+1,y+1,s,ink);txt(n.v,x,y,s,n.c)}
}


let draftRole=memory.role||0,draftSpell=memory.spell||0,ally=null,flashes=[],heldShot=false,lastAim=0,focusIndex=0,navMode=false,waitRelease=false;
function avatar(i,x,y,s,face=1,lit=false){if(i>=3){warlord(i-3,x,y,s,face,lit);return}let keep=Object.assign({},pal);if(i===1)Object.assign(pal,{h:'#e9ffff',y:cyan,o:'#23adde',r:'#3b57ba',b:'#27345e'});if(i===2)Object.assign(pal,{h:'#fff8ff',y:'#f8afff',o:purple,r:'#7d47c7',b:'#34214f'});lamp(x,y,s,face,lit,i);Object.assign(pal,keep)}
function switchTo(s){if(state==='win'&&s!=='win')finalRevealAt=-1;if(s==='home'||s==='prepare')runTrack=0;if(s==='home')cutSpeech(true);guardMouse=guardTap=false;guardFinger=-1;keys={};mouse.down=false;joy=aim=null;buttons=[];focusIndex=0;heldShot=false;waitRelease=!!padFire;pendingTap=false;if(hero)hero.charge=0;state=s}
function reset(){runTrack=1;runNumber++;memory.role=draftRole;memory.spell=draftSpell;saveProgress();let r=draftRole;
hero={role:r,x:240,y:160,hp:6,maxHp:6,shield:3,maxS:r===1?5:3,speed:r===2?104:90,cool:r===2?1:1.35,duration:8,power:1,delay:.18,night:0,guard:false,split:0,echo:0,pets:0,petTime:0,inv:0,roll:0,rollCd:0,core:0,cd:0,fire:0,coins:0,aura:1,kills:0,face:1,spell:draftSpell,regen:0,lamp:0,charge:0,rescue:true,boost:0};chainMax=0;if(r>=3){hero.speed=[88,84,107,106,91][r-3];hero.maxHp=hero.hp=[7,8,6,6,6][r-3]}room=clock=0;ally=null;bless=[];startRoom();chime()}
const zones=['青苔回廊','浮灯密室','月影石庭','寂静祭坛','余火深井','熔像殿堂','地窟倒影','镜底王座'];
function startRoom(){if(room===0&&!runTrack){runTrack=1;runNumber++}else if(room>5)runTrack=2;else if(!runTrack){runTrack=1;runNumber++}switchTo('room');bullets=[];enemyBullets=[];enemies=[];particles=[];hazards=[];flashes=[];wave=waveWait=0;let h=hero,bossRoom=room===5||room===7;h.x=240;h.y=bossRoom?196:142;h.inv=1.2;h.shield=h.maxS;h.roll=h.rollCd=h.regen=h.core=h.cd=h.fire=h.charge=0;if(ally){ally.x=h.x-25;ally.y=h.y;ally.cd=0;ally.pulse=0}mapRoom();worldSetup();prime();resetCrew();cutSpeech();if(room===0){callout(1);soon(h.role,1,1.17,2)}if(bossRoom){spawn('boss',240,118);lord(enemies[0])}else spawnWave();if(bossRoom){toastT=0;return}say(room===4||room===6?'地刺亮起金光后升起，敌我均会受伤':room===0?(h.role>=3?roles[h.role][0]+'   ·   J 攻击   K 格挡   Q 专属技':h.spell>=6?'近战 · K / 右键 / LT 格挡':'按住左键 / J / RT 开火'):zones[room]+(bossRoom?' · 留意地面预警':'  ·  第 '+(room+1)+' 层'),2.1)}
let swings=[],guardPad=false,guardFinger=-1,guardMouse=false,guardTap=false,portals=[],runes=[],trail=[],focusThreat=null;
const relief=[['#152c36','#173239','#142937'],['#182339','#1c2a43','#1a263c'],['#1b243d','#252644','#1f2845'],['#2b213a','#30243d','#312540'],['#301f2c','#341f2d','#381e2b'],['#361c2d','#37212c','#281e2a'],['#0b383e','#153643','#123141'],['#241d42','#242346','#1c2141']];
const plans=[
[[112,95,2,1],[368,95,2,1],[118,184],[362,184],[193,148,1,1,1],[287,148,1,1,1],[240,81]],
[[92,145,1,3],[388,145,1,3],[181,85,3,1],[299,191,3,1],[300,91,1,1,1],[180,189,1,1,1],[237,85,1,1,1],[243,191,1,1,1]],
[[132,137,1,3],[348,137,1,3],[187,137,1,1,1],[293,137,1,1,1],[240,82,2,1],[240,194,2,1],[74,87],[406,187]],
[[112,84,3,1],[112,191,3,1],[368,84,3,1],[368,191,3,1],[163,138,2,1,1],[317,138,2,1,1],[225,93],[255,182]],
[[92,133,2,1],[388,133,2,1],[181,99,1,3],[299,177,1,3],[181,178,1,2,1],[299,98,1,2,1],[245,70],[235,204]],
[[92,116,1,2,1],[388,116,1,2,1],[144,182,1,1,1],[336,182,1,1,1]],
[[113,86,2,1],[367,86,2,1],[113,192,2,1],[367,192,2,1],[160,139,1,3,1],[320,139,1,3,1],[240,90,3,1],[240,188,3,1]],
[[86,80,2,1,1],[394,80,2,1,1],[100,196],[380,196],[137,137,1,2,1],[343,137,1,2,1]]];
function mapRoom(){rocks=[];runes=[];portals=[];swings=[];trail=[];let flip=Math.random()<.5;for(let plan of plans[room]){let [cx,cy,n=1,m=1,crystal=0]=plan;for(let i=0;i<n;i++)for(let j=0;j<m;j++){let x=cx+(i-(n-1)/2)*24,y=cy+(j-(m-1)/2)*24;rocks.push({x:flip?480-x:x,y,w:12,crystal,hp:crystal?25:Infinity})}}
if([1,3,5,6,7].indexOf(room)>=0)portals=[{x:48,y:70},{x:432,y:207}];if(room===2||room===4)portals=[{x:50,y:203},{x:430,y:70}];
for(let v of (room===4?[[109,76],[371,198]]:[[54,145],[426,145]])){if(!blocked(v[0],v[1],11))runes.push({x:v[0],y:v[1],cd:0})}
Object.assign(hero,{warp:0,boost:0,guard:false,stamina:100,hold:0,lock:0,parry:0,combo:0,comboLife:0});weaponSpoken=-1;focusThreat=null}
function chip(a,power){if(!a.crystal||a.hp<=0)return;a.hp-=power;if(a.hp<=0){burst(a.x,a.y,a.box?gold:cyan,16);sound(18);gain(a,a.box?2:1);rocks=rocks.filter(b=>b!==a)}else burst(a.x,a.y,purple,3)}
function terrain(dt){let h=hero;h.warp=max(0,h.warp-dt);h.boost=max(0,h.boost-dt);for(let r of runes){r.cd=max(0,r.cd-dt);if(!r.cd&&d(h,r)<12){r.cd=6;h.boost=2;burst(h.x,h.y,gold,12);sound(13)}}
if(portals.length){let i=portals.findIndex(a=>d(h,a)<11);if(i<0)h.inGate=false;if(i>=0&&!h.warp&&!h.inGate){h.inGate=true;let v=portals[1-i];h.x=v.x;h.y=v.y;h.inv=max(h.inv,.55);h.warp=1.5;burst(h.x,h.y,cyan,18);sound(2)}}}
function floorArt(){for(let a of portals){glow(a.x,a.y,21,purple,.3);circle(a.x,a.y,11,'#211b45',hero.warp?grey:purple);for(let j=0;j<4;j++){let u=t*2+j*PI/2;dot(a.x+cos(u)*8,a.y+sin(u)*8,1,cream)}circle(a.x,a.y,5,null,purple)}for(let r of runes){let c=r.cd?'#6c6770':gold;circle(r.x,r.y,10,'#332637',c);for(let n=-3;n<=3;n+=6){line(r.x-4,r.y+n+2,r.x,r.y+n-2,c,1.7);line(r.x,r.y+n-2,r.x+4,r.y+n+2,c,1.7)}}}
function crystalArt(a){let x=a.x,y=a.y;brick(x-12,y+4,24,9);glow(x,y-2,16,cyan,.32);for(let i=-12;i<=10;i++){let b=round(11-abs(i+1)*.86);rect(x-b,y+i,b*2+1,1,'#3069a0');rect(x-b,y+i,b,1,'#3bc9c9');rect(x-b,y+i,2,1,'#b4fff5')}if(a.hp<25){line(x,y-9,x-3,y-1,ink,2);line(x-3,y-1,x+4,y+3,ink,2);line(x+4,y+3,x,y+9,ink,2)}}
const guardColors=['#63ffe3','#ffae39','#ff96ee','#25f5ab','#ff623e','#99eaff','#c58aff','#ffce53','#58aaff','#ff8d44'];
function shieldArt(id,x,y,a,phase,k,opening){
 let c=guardColors[id-6],edge=opening?'#fff2a3':'#f3ffff',accent=opening?'#ffbd3f':c;
 g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
 function arc(r,m,w,col,size){strip(0,0,r,m,w,col,size,14)}
 function spine(points,color,size){
  for(let n=2;n<points.length;n+=2)line(points[n-2],points[n-1],points[n],points[n+1],color,size)
 }
 function tip(X,Y,A,l,w){
  g.save();g.translate(X,Y);g.rotate(A);
  cloth(c,[-l,0,0,-w,l,0,0,w]);cloth(edge,[-l*.45,0,0,-w*.72,l*.9,0]);g.restore()
 }
 let beat=sin(phase*7),r=20+beat*.65;
 if(id===6){
  for(let n=0;n<3;n++){
   let R=r+n*3,m=sin(phase*3+n)*.33;
   arc(R,m,1.26-.24*n,c+'4d',5);arc(R,m,1.24-.24*n,n===0?edge:c,2.2-n*.45)
  }
  for(let n of [-1,1])tip(11,18*n,n*1.15,5,1.6)
 }else if(id===7){
  let hex=[-6,-19,13,-19,22,-10,22,10,13,19,-6,19];
  spine(hex,c+'53',5);spine(hex,accent,1.7);
  spine([16,-15,10,1,18,-3,12,15],edge,2.3);
  for(let n of [-1,1]){line(2,n*16,12,n*16,c,2);tip(21,n*10,n*.76,4,2)}
 }else if(id===8){
  for(let n=-4;n<=4;n++){
   let u=n*.32,p=cos(u),q=sin(u);
   let R=24+1.8*cos(n*2+phase*5);
   cloth(c+'27',[8,0,(R-3)*cos(u-.21),(R-3)*sin(u-.21),R*p,R*q,(R-3)*cos(u+.21),(R-3)*sin(u+.21)]);
   line(10,0,R*p,R*q,c+'b5',1);
   tip(R*p,R*q,u,3.2,2.1)
  }
  arc(18,0,1.39,edge,1.3)
 }else if(id===9){
  arc(20,0,1.47,c+'50',7);arc(23,0,1.52,edge,2);
  for(let n=0;n<9;n++){
   let u=-1.35+(n+(phase*3%1))*.30;
   arc(19,u,.14,c,3);tip(21*cos(u),21*sin(u),u+.65,3,1.55)
  }
  tip(3,-23,.47,7,2.6);tip(3,23,-.47,7,2.6)
 }else if(id===10){
  for(let j of [-1,1]){
   let px=0,py=20*j;
   for(let n=1;n<=10;n++){
    let X=n*2.4,Y=j*(20-2*n)+sin(n*1.43+phase*8)*3;
    line(px,py,X,Y,c+'69',4);line(px,py,X,Y,n%2?accent:edge,1.5);px=X;py=Y
   }
   tip(px,py,j*.41,5,1.7)
  }
 }else if(id===11){
  for(let n=-3;n<=3;n++){
   let u=n*.45,R=20+sin(phase*6-n)*1.4;
   tip(R*cos(u),R*sin(u),u,n===0?9:6,2.6);
   arc(17,u,.21,c,1.5)
  }
 }else if(id===12){
  for(let n=-2;n<=2;n++){
   let u=n*.61+beat*.07;
   g.save();g.rotate(u);
   let bolt=[13,-5,22,-2,18,0,26,3,16,4];
   spine(bolt,c+'66',4.5);spine(bolt,n%2?edge:c,1.4);g.restore()
  }
 }else if(id===13){
  arc(22,0,1.25,c+'65',5);arc(22,0,1.25,c,2.6);
  for(let n of [-1,1])line(7,21*n,12+beat*2,0,edge,1);
  for(let n=-1;n<=1;n++){
   let X=25-abs(n)*4;
   line(11,n*6,X,n*7,c,1.5);tip(X,n*7,n*.1,4,2)
  }
 }else if(id===14){
  for(let n of [-1,1]){
   g.save();g.translate(17,0);g.rotate(n*1.15);tip(0,0,0,21,2.6);line(-16,-4,-16,4,accent,2);g.restore()
  }
  tip(17,0,0,5,4)
 }else{
  for(let n=-2;n<=2;n++){
   g.save();g.rotate(.51*n);
   cloth(c+'ac',[16,-5,23,-3,26+sin(phase*9+n)*3,1,19,0,15,5]);
   spine([17,-5,21,-2,16,4],edge,1.55);g.restore()
  }
  arc(15,0,1.36,accent,2.2)
 }
 if(opening){arc(28,0,1.43,gold+'a2',1.6);tip(29,0,0,4,1.6)}
 g.restore()
}
function guardStrike(h,b,perfect,a){
 let id=heldId(h),c=guardColors[id-6];
 h.guardFx={id,x:b.x,y:b.y,age:0,perfect,a,incoming:angle(h,b)};
 burst(b.x,b.y,perfect?gold:c,perfect?11:5);
 if(perfect){
  if(t>=perfectReady){sound(310+id-6);perfectReady=t+.105}
 }else sound(9)
}
function guardView(h){
 let z=h.guardFx;
 if(h.guard)shieldArt(heldId(h),h.x,h.y,h.view,h.hold,.87+.13*min(1,h.hold*12),h.hold<=.15);
 if(!z)return;
 let p=z.age/(z.perfect?.51:.23),fade=1-p,travel=1-fade*fade,c=guardColors[z.id-6];
 if(p>=1)return;
 let X=z.x,Y=z.y;
 if(p<.53)glow(X,Y,19,c,.55*(1-p*1.88));
 let count=z.perfect?14:6;
 for(let j=0;j<count;j++){
  let a=z.incoming+TAU*j/count+.12*sin(j*7),len=travel*((z.perfect?28:13)+6*sin(12*j));
  let x=X+len*cos(a),y=Y+len*sin(a);
  line(x,y,x-fade*9*cos(a),y-fade*9*sin(a),j%2?cream:c,max(.45,fade*2.1))
 }
 if(!z.perfect)return;
 let size=memory.soft?.73:1;
 g.save();g.translate(X,Y);g.rotate(z.a);g.scale(size,size);
 const warm='#ffb839',white='#fffee5',r=8+32*travel;
 for(let n=0;n<8;n++){
  let u=n*PI/4+travel*.84;
  strip(0,0,r,u,.34,warm+'96',4*fade,8);strip(0,0,r-1,u,.29,white,1.8*fade,7);
  g.save();g.rotate(u);let l=fade*(n%2?10:17);
  cloth(n%2?c:gold,[r-l,0,r,-2*fade,r+l,0,r,2*fade]);g.restore()
 }
 if(p<.72){
  let width=1-p/.72;
  glow(0,0,26,gold,.65*width);
  cloth(warm+'88',[-26*width,0,3,-6*width,62*travel,0,3,6*width]);
  cloth(white,[-33*width,0,0,-2*width,66*travel,0,0,2*width]);
  cloth(white,[0,-26*width,-2*width,0,0,26*width,2*width,0])
 }
 g.restore()
}

function blockUpdate(dt){let h=hero;
 if(h.guardFx&&(h.guardFx.age+=dt)>.52)h.guardFx=null;h.lock=max(0,h.lock-dt);h.parry=max(0,h.parry-dt);h.comboLife=max(0,h.comboLife-dt);if(!h.comboLife)h.combo=0;swings=swings.filter(z=>(z.life-=dt)>0);
let active=h.spell>=6&&!h.pyre&&!action&&!h.roll&&!h.lock&&(guardPad||guardMouse||keys.k||guardFinger>=0||guardTap);guardTap=false;if(active){h.stroke=null;if(!h.guard){h.guardId=weaponForm(h);h.hold=0;h.stamina=max(0,h.stamina-5)}h.hold+=dt;h.stamina-=dt*(h.spell===8?22:30);if(h.stamina<=0){h.stamina=0;h.lock=1.1;active=false;callout(11);say('格挡耗尽，稍作恢复',.85)}}else h.stamina=min(100,h.stamina+dt*35);h.guard=!!active}
function blockOrb(b){let h=hero;if(!h.guard||h.spell<6||h.stamina<=0||d(h,b)>b.r+16)return false;let perfect=h.hold<=.15;b.life=0;
 if(perfect){
  let target=nearest(b),a=target?angle(b,target):b.a+PI;
  guardStrike(h,b,true,a);
  cast(b.x,b.y,a,320,36*h.power,false,3,cyan,.45);
  h.stamina=min(100,h.stamina+10);h.parry=.38
 }else{
  guardStrike(h,b,false,b.a+PI);
h.stamina=max(0,h.stamina-(h.spell===8?8:13));if(h.stamina<=0){h.lock=1.1;h.guard=false;callout(11);say('格挡耗尽，稍作恢复',.85)}}return true}
function sweep(a){let h=hero,id=h.spell,w=arsenal[id],wide=id===6?1.57:PI,r=w[5];h.combo=(h.combo%3)+1;h.comboLife=.95;let fin=h.combo===3;h.fire=h.delay*w[3]/.18;turnTo(h,a);let force=w[4]*h.power*(1+h.split*.2)*(h.core?1.5:1)*(fin?1.4:1);let hit=e=>d(h,e)<r+(e.r||6)&&cos(angle(h,e)-a)>=cos(wide);let art=weaponStroke(h,id,a,r,fin);function contact(){for(let e of enemies)if(hit(e)&&!obstructed(h,e)){damage(e,force);burst(e.x,e.y,w[2],8);if(id===7&&e.type!=='boss'){e.slow=1.25;e.cd=max(.75,e.cd)}}for(let b of rocks.slice())if(b.crystal&&hit(b))chip(b,force);}if(id===6)bladeMoment(h,art,contact);else contact();if(id===8)for(let b of enemyBullets)if(d(h,b)<r*.7)b.life=0;
if(h.pets&&!h.petTime){h.petTime=.85;for(let i=0;i<h.pets;i++)cast(h.x,h.y,a+.08*i,230,17*h.power,false,3,cyan,1)}
 if(id===7){flash('quake',h.x,h.y,'#61cfff',.53,r,a,fin?2:1);if(!memory.soft)shake=fin?3.5:2.5;sound(330)}else weaponSound(id)
}
function swingArt(){let h=hero;
if(h.spell<6||h.pyre||action&&action.i>=5)return;
rect(h.x-11,h.y+12,22,3,ink);rect(h.x-10,h.y+13,20*h.stamina/100,1,h.lock?red:cyan);guardView(h)}
Object.assign(sprites,{
 moth:['..p.........p..','.pupk..y..kpup.','puuupkkykkpuuup','pupupkyyykpupup','.ppuukdwdkuupp.','..kppkyyykppk..','.pkupkkykkpukp.','puupk..y..kpuup','ppk....k....kpp'],
 shell:['....kkkkkk.....','...kaaaaack....','..kacccccack...','.kacaaaycaack..','.kacayyyycaak..','kfacayoycaafk..','kffcaaycaaffkyk','.kffcccaffkoyyk','..krrrrrrrdwwdk','kkkyyooyyrrrkk.'],
 mirror:['......u......','.....upu.....','....upwpu....','...upkkkpu...','..upkowokpu..','.upkoyyyokpu.','..upkowokpu..','...upkkkpu...','....upwpu....','.....upu.....','......u......'],
 seed:['..c..y..c..','.cac.y.cac.','kccakykacck','.kaayay aak.'.replace(' ',''),'..kyyhyyk..','.kaayay aak.'.replace(' ',''),'kccakykacck','.cac.y.cac.','..c..y..c..'],
 wisp:['....o....','..oyhyo..','.oryyyro.','orrrrrrro','orkww wkro'.replace(' ',''),'orkddddro','.okrrrko.','..oyyyo..','..r.o.r..']});
const newHp={goblin:34,orc:76,vampire:59,slime:30,moth:36,shell:80,mirror:52,seed:55,wisp:31};
const kinds=['goblin','orc','vampire','slime','shade','mite','sentinel','moth','shell','mirror','seed','wisp'];
const ranks=['哥布林','兽人','吸血鬼','史莱姆','暮影术士','赤甲虫','机巧哨兵','紫翼蛾','重甲卫士','窥镜灵','花灵','焰魂'];
const tips=['绕近突刺，挥空后会后撤。','举斧蓄力，向前方扇区猛劈。','化成蝙蝠突进，血弹命中可回血。','跳扑落地，溅出三滴黏液。','从暗处发出三枚扇形魔弹。','触须亮起后沿直线冲刺。','瞄准后连续射出三支短矢。','扇翅发射两枚追踪弹。','撞上石墙后会短暂失去护甲。','模仿主角当前的弹幕。','为附近受伤的同伴恢复生命。','接近后向八方散射火星。'];
const crews=[
 ['goblin','slime','shade','mite','moth','sentinel'],
 ['orc','goblin','sentinel','slime','shell','moth','shade'],
 ['vampire','goblin','slime','mirror','orc','mite','sentinel','shell'],
 ['seed','orc','slime','vampire','moth','goblin','shade','mirror','mite'],
 ['orc','wisp','vampire','goblin','seed','slime','shell','mirror','sentinel','moth'],[],
 ['vampire','orc','slime','goblin','shell','mirror','wisp','moth','seed','sentinel','mite','shade']];
let sourceKind='',book=0;
function folk(e,a,D,dt){
 let k=e.type,h=hero,target=decoy(e);e.relax=max(0,(e.relax||0)-dt);
 if(e.warn>0){
  e.warn-=dt;
  if(e.warn<=0){e.warn=0;e.relax=.23;
   if(k==='goblin'){e.dash=.17;e.cd=1.86}
   if(k==='orc'){flash('arc',e.x,e.y,orange,.3,43,e.dir,1.18);flash('roar',e.x+cos(e.dir)*28,e.y+sin(e.dir)*28,orange,.22,18);if(d(h,e)<50&&cos(angle(e,h)-e.dir)>.35&&lane(e,h))hurt(2);e.cd=2.4}
   if(k==='vampire'){if(++e.seq%3===0){e.dash=.36}else for(let j of [-.17,0,.17]){let s=cast(e.x,e.y,e.dir+j,95,1,true,2.6,'#fb3459',.16);s.sire=e}e.cd=2.65}
   if(k==='slime'){e.dash=.39;e.cd=2.34}
  }return
 }
 if(e.dash>0){
  e.dash=max(0,e.dash-dt);let v=k==='slime'?e.hop/.39:k==='vampire'?260:225;
  move(e,cos(e.dir)*v*dt,sin(e.dir)*v*dt);
  if(k==='slime'){if(!e.dash){
    flash('pulse',e.x,e.y,'#bafa62',.29,21);if(d(e,h)<23)hurt(1);
    for(let n of [-1,0,1])cast(e.x,e.y,e.dir+n*.6,70,1,true,2.4,'#9aff69').life=1.15}
  }else if(d(h,e)<15)hurt(1);
  if(!e.dash)e.relax=.37;return
 }
 if(e.relax>0){if(k==='goblin')move(e,-cos(a)*dt*59,-sin(a)*dt*59);return}
 let reach=k==='goblin'?41:k==='orc'?40:k==='vampire'?146:93;
 if(D<reach&&e.cd<=0&&lane(e,target)){
  e.dir=a;e.span=e.warn=k==='orc'?.78:k==='vampire'?.57:k==='slime'?.52:.35;e.hop=min(D,79);return
 }
 if(!lane(e,target,6)||D>reach*.75){
  let v=k==='goblin'?68:k==='orc'?38:k==='vampire'?49:34;
  pathMove(e,a+(k==='goblin'?.4*sin(t*4+e.seed):0),v,dt)
 }else if(k==='vampire'||k==='goblin')move(e,cos(a+1.93)*dt*29,sin(a+1.93)*dt*29)
}
function enemyStep(e,dt){
 sourceKind=e.type;let x=e.x,y=e.y;
 e.flip=max(0,(e.flip||0)-dt);
 if(e.type!=='boss'&&kinds.indexOf(e.type)>=0&&kinds.indexOf(e.type)<4){
  let o=decoy(e);e.cd-=dt;e.hit=max(0,e.hit-dt);folk(e,angle(e,o),d(e,o),dt)
 }else if((e.type==='sentinel'||e.type==='mirror'||e.type==='seed')&&(!lane(e,hero,2)||d(e,hero)>165)&&!e.warn){
  e.hit=max(0,e.hit-dt);pathMove(e,angle(e,hero),39,dt);e.cd=max(.31,e.cd-dt)
 }else baseEnemy(e,dt);
 sourceKind='';
 let len=hypot(e.x-x,e.y-y);e.walk=(e.walk||0)+len*.165;e.moving=len>.01;
 if(len>.01&&e.type!=='boss'&&!e.dash&&!e.warn)for(let q of enemies)if(e!==q&&q.type!=='boss'&&d(e,q)<14){
  let a=angle(q,e);move(e,cos(a)*dt*18,sin(a)*dt*18)
 }
}
function monster(k,x,y,s,face,frame){
 let id=kinds.indexOf(k);if(id<0)return;
 g.save();g.translate(x,y);g.scale(s*face,s);tile(56*frame,2820+56*id,56,56,-28,-28);g.restore()
}
function beast(e){
 let k=e.type,x=e.x,y=e.y,warn=e.warn>0,f=warn?1-e.warn/(e.span||1):0,i=kinds.indexOf(k),u=e.moving?(e.walk||0):t*3+e.seed;
 let size=[.44,.554,.487,.463,.411,.39,.405,.391,.489,.404,.417,.392][i],bob=sin(t*4+e.seed)*.9,frame=floor(u+4)%4;
 if(warn&&i<4){
  let ca=cos(e.dir),sa=sin(e.dir);
  if(i===1){strip(x,y,42,e.dir,1.18,'#ee52285c',22,20);strip(x,y,44,e.dir,1.18,orange,1.4,18);strip(x,y,41,e.dir,1.18*f,cream,2,20)}
  else if(i===3){circle(x+ca*e.hop,y+sa*e.hop,20,'#95ff495a','#caff6d');circle(x+ca*e.hop,y+sa*e.hop,20*(1-f),null,cream)}
  else{let r=i===0?46:94;line(x,y,x+r*ca,y+r*sa,'#ff516274',4);line(x,y,x+r*ca*f,y+r*sa*f,cream,1)}
 }
 if(k==='slime'&&e.dash)bob-=sin(PI*e.dash/.39)*16;
 if(k==='vampire'&&e.dash){
  for(let j=0;j<4;j++){let X=x-cos(e.dir)*j*6,Y=y-sin(e.dir)*j*6+sin(30*t+j)*4;
   for(let q of [-1,1])cloth('#c83771',[X,Y,X+q*8,Y+5*cos(25*t+j),X+q*5,Y+3,X+q*2,Y+2,X,Y+5]);dot(X,Y,1,ink)}return
 }
 if(warn)frame=4;else if(e.relax||e.dash)frame=5;
 monster(k,x,y+bob,size,hero.x<x?-1:1,frame);
 if(e.hit>0){glow(x,y,14,cream,.63);line(x-7,y+6,x+7,y-6,cream,1.6)}
 if(e.hp<e.max){rect(x-9,y-16,18,2,ink);rect(x-9,y-16,max(0,18*e.hp/e.max),1.5,red)}
}
function missile(b){
 if(!visible(b.x,b.y))return;let x=b.x,y=b.y,a=b.a,idx=b.skin,s=b.r*.17;
 let tails=b.trail||[],ca=cos(a),sa=sin(a);
 if(tails.length>1)for(let j=1;j<tails.length;j++){
  let p=tails[j-1],q=tails[j];line(p.x,p.y,q.x,q.y,b.col+(j<2?'52':'a5'),.35+j*.42)
 }
 if(idx===5||idx===7){let f=sin(24*t+x);dot(x-ca*9-sa*f*2,y-sa*9+ca*f*2,.59,gold)}
 if(idx!==0)glow(x,y,8,b.col,.36);
 g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);tile(80+idx*32,4330,32,22,-21,-10);g.restore()
}
function openBook(){switchTo('bestiary');book=0;cutSpeech();sound(15)}
function leaf(n){book=(book+n+12)%12;sound(15)}
function codex(){
 rect(0,0,480,270,ink);tile(0,0,480,270,0,0);rect(0,0,480,270,'#060b1cf4');
 txt('地窟异闻录',16,20,13,cream,'left');txt(navMode?'方向键翻看    B 返回':'方向键或鼠标翻看    Esc 返回',462,20,7.5,grey,'right');
 for(let i=0;i<12;i++){
  let x=15+i%4*61,y=40+floor(i/4)*64;
  box(x,y,57,59,i===book?'#342743':'#101c31',i===book?gold:'#384660');monster(kinds[i],x+28,y+23,.83,1,floor(t*4)%4);txt(ranks[i],x+28,y+49,7.4,i===book?gold:cream);buttons.push({x,y,w:57,h:59,fn:()=>{book=i;sound(15)}})
 }
 box(269,40,196,186,'#0f1930','#384660');let c=book<4?gold:cyan;glow(366,119,69,c,.26);
 txt(ranks[book],366,59,12,c);platform(366,162,c,true);monster(kinds[book],366,119+sin(4*t)*2,1.78,1,floor(t*4)%6);
 txt(tips[book],366,187,7.4,cream);txt('基础生命   '+({shade:42,mite:32,sentinel:56}[kinds[book]]||newHp[kinds[book]]),366,207,7.2,grey);
 btn(269,235,55,22,'上一只',()=>leaf(-1));btn(330,235,74,22,'返回',back,true);btn(410,235,55,22,'下一只',()=>leaf(1))
}


function spawnWave(){addWave()}


function special(e,a,D,dt){let k=e.type;if(k==='moth'){if(D>90||obstructed(e,hero))pathMove(e,a+sin(t*3+e.seed)*.68,42,dt);else move(e,cos(a+PI/2)*dt*33,sin(a+PI/2)*dt*33);if(e.cd<=0&&D<186&&!obstructed(e,hero)){for(let j of [-.22,.22])cast(e.x,e.y,a+j,84,1,true,2,purple,.56);e.cd=2.65}}
if(k==='shell'){if(e.dash>0){e.dash-=dt;let x=e.x,y=e.y;move(e,cos(e.dir)*dt*186,sin(e.dir)*dt*186);if(hypot(x-e.x,y-e.y)<dt*135){e.dash=0;e.cracked=1.9;burst(x,y,gold,8)}}else if(e.warn>0){e.warn-=dt;if(e.warn<=0)e.dash=.82}else if(e.cracked>0)e.cracked-=dt;else if(e.cd<=0&&D<168&&!obstructed(e,hero)){e.warn=.75;e.dir=a;e.cd=3.1}else pathMove(e,a,25,dt)}
if(k==='mirror'){if(e.cd<=0&&!e.warn){e.dir=a;e.warn=.69}if(e.warn>0){e.warn-=dt;if(e.warn<=0){e.warn=0;let n=hero.spell===1?5:hero.spell>=6?8:3;for(let i=0;i<n;i++)cast(e.x,e.y,e.dir+(n===8?i*TAU/8:(i-(n-1)/2)*.13),hero.spell===0?122:84,1,true,2,purple);e.cd=2.7}}}
if(k==='seed'&&e.cd<=0){let f=enemies.filter(x=>x!==e&&x.hp>0&&x.hp<x.max&&d(x,e)<105).sort((a,b)=>a.hp-b.hp)[0];if(f){f.hp=min(f.max,f.hp+18);e.link=f;e.linkTime=.55;burst(f.x,f.y,cyan,8)}else for(let j=0;j<6;j++)cast(e.x,e.y,a+j*TAU/6,62,1,true,2,orange);e.cd=3.1}if(e.linkTime)e.linkTime=max(0,e.linkTime-dt);
if(k==='wisp'){if(e.warn>0){e.warn-=dt;if(e.warn<=0){e.warn=0;for(let j=0;j<8;j++)cast(e.x,e.y,a+j*TAU/8,97,1,true,2,orange);e.cd=2.6}}else if(D<64&&e.cd<=0){e.warn=.65;e.dir=a}else if(D>42)pathMove(e,a,55,dt)}if(d(e,hero)<e.r+5)hurt(1)}
function enemyArt(e){if(e.type==='shell'&&!(e.cracked>0))circle(e.x,e.y,9,null,'#ffb66699');if(e.type==='wisp'&&e.warn)circle(e.x,e.y,18*e.warn+7,null,orange);if(e.linkTime&&e.link)line(e.x,e.y,e.link.x,e.link.y,cyan,1.5)}

function spawn(type,x,y){let hp=type==='boss'?(room===7?4050:2980):(({shade:42,mite:32,sentinel:56}[type]||newHp[type])+room*6);enemies.push({x,y,hp,max:hp,type,r:type==='boss'?19:7,cd:rnd(1.15,2.4),hit:0,phase:1,seq:0,warn:0,dash:0,slow:0,seed:rnd(0,6)})}
function summon(){if(!memory.bond){say('击败守窟熔像后方可召唤',1.6);return}if(ally){burst(ally.x,ally.y,gold,16);ally=null;packets=packets.filter(z=>z.i!==12);say('熔像已休息',1.2);return}speak(8,5,3);ally=newFriend(12,safeSpot(hero,-1));burst(ally.x,ally.y,cyan,24);say('熔像应召 · 守护已生效',1.7);chime()}
function decoy(e){return ally&&e.type!=='boss'&&(ally.pulse>0||hero.charge>.12)&&d(e,ally)<160?ally:hero}
const zodiac=[
 ['子鼠','拾金','飞钱连射','连掷两枚会追踪的铜钱。','#ffc964',119,1.32],
 ['丑牛','镇岳','踏地震波','跺地震击身边的一圈敌人。','#ffb065',43,1.85],
 ['寅虎','啸山','交错爪痕','贴近敌人，左右各挥一爪。','#ff9b38',35,1.56],
 ['卯兔','望舒','月团抛射','抛出月团，在落点小范围爆开。','#ffaed8',112,1.63],
 ['辰龙','青霄','引雷','召来雷光，再传向一名近敌。','#69ffdf',106,1.87],
 ['巳蛇','碧绡','青毒','吐出毒液，命中后持续侵蚀。','#b5f45b',91,1.71],
 ['午马','赤骥','奔焰','火焰沿直线穿过至多三个目标。','#ff804c',102,1.72],
 ['未羊','绒云','回音铃','铃音化成两道扩散的光环。','#ffe0a9',61,2.04],
 ['申猴','小圣','飞桃','投出仙桃，弹到另一个目标。','#ff9c89',117,1.48],
 ['酉鸡','丹霞','金羽','三根金羽呈扇形散开。','#ffdd54',112,1.75],
 ['戌狗','守岁','追咬','追到近身，跃起咬住目标。','#ffbe73',29,1.28],
 ['亥猪','满福','泡泡陷阱','在敌人脚下留下延时气泡。','#ff8fae',90,1.84],
 ['熔像','熔心','熔火弹','巡守与拦截。','#69ecff',114,1.48]
];
let pet=null,packets=[],selection=0,habitat=null;
function canRide(i){return i===1||i===2||i===4||i===6}
function riding(){return canRide(memory.zodiac)&&memory.ride===true}
function hasPet(){return Number.isInteger(memory.zodiac)&&memory.zodiac>=0&&memory.zodiac<12}
function newFriend(i,p){return {i,x:p.x,y:p.y,pace:0,run:0,face:1,act:0,ready:i===12?.26:.43,cd:0,pulse:0,path:[],plan:0,think:0,target:null}}
function safeSpot(h,side){
 for(let k of [24,16,9])for(let j of [0,.8,-.8,1.57,-1.57,2.6,-2.6,3.14]){
  let x=h.x+side*k*cos(j),y=h.y+5+k*sin(j);if(!blocked(x,y,5)&&lane(h,{x,y},4))return {x,y}
 }return {x:h.x,y:h.y}
}
function resetCrew(){
 habitat=null;packets=[];pet=hasPet()?newFriend(memory.zodiac,riding()?hero:safeSpot(hero,1)):null;
 if(ally)ally=newFriend(12,safeSpot(hero,-1))
}
function toggleRide(){
 if(!canRide(memory.zodiac)||state!=='room'&&state!=='prepare')return;
 memory.ride=!memory.ride;let h=state==='room'?hero:host;
 if(state==='room'){if(pet){Object.assign(pet,riding()?{x:h.x,y:h.y}:safeSpot(h,1));pet.path=[];pet.target=null;pet.think=pet.plan=0}burst(h.x,h.y,gold,9);say(zodiac[memory.zodiac][1]+(riding()?'  ·  骑乘    移速 +18%':'  ·  随行'),1.05)}
 sound(15);saveProgress()
}
function lane(a,b,r=1){let x=b.x-a.x,y=b.y-a.y,ax=abs(x*.5),ay=abs(y*.5),length=abs(x)+abs(y);for(let j=0;j<rocks.length;j++){let z=rocks[j],m=z.w+r,dx=z.x-a.x,dy=z.y-a.y;
  if(abs(dx-x*.5)>m+ax||abs(dy-y*.5)>m+ay)continue;
  if(abs(dx*y-dy*x)<m*length)return false
 }return true
}
function roads(){
 let list=[];function add(x,y){if(!blocked(x,y,4)&&!list.some(p=>abs(p.x-x)+abs(p.y-y)<2))list.push({x,y,links:[]})}
 for(let s of rocks)for(let u of [-1,1])for(let v of [-1,1])add(s.x+u*(s.w+5),s.y+v*(s.w+5));
 for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){let a=list[i],b=list[j];if(lane(a,b,4)){a.links.push(j);b.links.push(i)}}
 habitat={rocks,list}
}
function route(p,end){
 if(lane(p,end,4))return [end];if(!habitat||habitat.rocks!==rocks)roads();
 let nodes=habitat.list,n=nodes.length,dist=[],prev=[],seen=[],goal=-1,best=1e6;
 for(let i=0;i<n;i++){dist[i]=lane(p,nodes[i],4)?d(p,nodes[i]):1e6;prev[i]=-1}
 for(let k=0;k<n;k++){
  let u=-1,cost=best;for(let j=0;j<n;j++)if(!seen[j]&&dist[j]<cost){u=j;cost=dist[j]}
  if(u===-1)break;seen[u]=true;let a=nodes[u];
  if(lane(a,end,4)&&cost+d(a,end)<best){best=cost+d(a,end);goal=u}
  for(let j of a.links)if(!seen[j]&&dist[j]>cost+d(a,nodes[j])){dist[j]=cost+d(a,nodes[j]);prev[j]=u}
 }
 let out=[end];for(let i=goal;i!==-1;i=prev[i])out.unshift(nodes[i]);return out
}
function stepFriend(a,to,speed,dt){
 let x=a.x,y=a.y;
 if(to&&d(a,to)>2){
  let direct=lane(a,to,4);if(!direct&&(!a.path.length||a.plan<=0)){a.path=route(a,to);a.plan=.29}
  if(direct)a.path=[];while(a.path.length&&d(a,a.path[0])<1)a.path.shift();
  let p=a.path[0]||to,z=angle(a,p),m=min(d(a,p),speed*dt);
  move(a,cos(z)*m,sin(z)*m,4)
 }else a.path=[];
 let v=hypot(a.x-x,a.y-y);a.run+=((v>.002?1:0)-a.run)*min(1,dt*19);a.pace+=v*.22;if(abs(a.x-x)>.04)a.face=a.x>x?1:-1;
 if(!v&&a.target)a.face=a.target.x>a.x?1:-1
}
function closestBuddy(p,limit,avoid){
 let e=null,m=limit;
 for(let z of enemies){if(z.hp<=0||z===avoid)continue;let s=d(p,z);if(s<m&&lane(p,z)){m=s;e=z}}
 return e
}
function mind(a,dt){
 let spec=zodiac[a.i],h=hero,on=a===pet&&riding(),radius=spec[5],gap=d(h,a);
 a.think-=dt;a.plan-=dt;a.ready-=dt;a.act=max(0,a.act-dt);a.jump=max(0,(a.jump||0)-dt);
 if(on){a.x=h.x;a.y=h.y;a.face=h.face;a.run=h.run;a.pace=h.pace}
 if(a.think<=0||a.target&&a.target.hp<=0){
  let cost=1e6,target=null;
  for(let z of enemies){
   if(z.hp<=0||d(h,z)>172)continue;
   let v=d(a,z)+.35*d(h,z)+(lane(a,z)?0:74)-(z===a.target?13:0);
   if(v<cost){target=z;cost=v}
  }
  if(a.target!==target){a.path=[];a.plan=0}a.target=target;a.think=.17
 }
 let e=a.target,guard=a===ally&&h.charge>.12;
 if(!on){
  let side=a===ally?-1:1,follow=guard?{x:h.x+cos(lastAim)*22,y:h.y+sin(lastAim)*22}:{x:h.x+side*22,y:h.y+11};
  if(blocked(follow.x,follow.y,4)||!lane(h,follow,4))follow=safeSpot(h,side);
  let at=gap>147||guard||!e?follow:d(a,e)>radius*.8+e.r*.6||!lane(a,e)?e:gap<15?follow:null;
  if(gap>250&&h.warp>0){Object.assign(a,safeSpot(h,side));a.path=[]}
  stepFriend(a,at,gap>107?191:a===ally?104:126,dt);
  if(a===ally&&pet&&!riding()&&d(a,pet)<16){let z=angle(pet,a);move(a,cos(z)*dt*36,sin(z)*dt*36,4)}
 }
 if(a.ready<=0&&e&&e.hp>0&&d(a,e)<=radius+e.r&&lane(a,e)&&(!on||!h.roll)){
  a.ready=spec[6];a.act=.28;if(!on)a.face=e.x>=a.x?1:-1;
  launch(a,e)
 }
}
function escort(dt){
 if(ally){
  let a=ally,h=hero;a.cd=max(0,a.cd-dt);a.pulse=max(0,a.pulse-dt);let guarding=h.charge>.12;mind(a,dt);
  if(!h.guard&&!a.cd&&enemyBullets.some(b=>d(b,h)<34)){a.pulse=.7;a.cd=5.5;tone(290,.2,'sine',.09)}
  if(!h.guard&&(a.pulse||guarding))enemyBullets=enemyBullets.filter(b=>{if((a.pulse&&d(h,b)<39)||d(a,b)<14){burst(b.x,b.y,cyan,4);return false}return true})
 }
 if(pet)mind(pet,dt);for(let z of packets.slice())packetStep(z,dt);packets=packets.filter(z=>!z.done)
}
function hitFriend(e,v,i){if(e.hp>0)damage(e,v*hero.aura,1000+i)}
function buddyFX(e,v,i){
 let c=zodiac[i][4];nums.push({x:e.x+rnd(-6,6),y:e.y-e.r-1,v:round(v),age:0,c});if(nums.length>12)nums.shift();flash('spark',e.x,e.y,c,.15,8);burst(e.x,e.y,c,3)
}
function launch(a,e){
 let i=a.i,c=zodiac[i][4],dir=angle(a,e);
 function send(k,v,delay,len,rad=0,off=0){
 let az=dir+off;packets.push({i,k,c,v,age:-delay,len,x:a.x,y:a.y,src:{x:a.x,y:a.y},point:{x:e.x,y:e.y},e,rad,az,hits:new Set(),done:false})
 }
 if(i===0){send('coin',2,0,.28);send('coin',2,.14,.28)}
 if(i===1)send('quake',6,0,.29,53);
 if(i===2){send('claw',3,0,.13);send('claw',3,.17,.14,1)}
 if(i===3)send('moon',5,0,.5,25);
 if(i===4)send('bolt',6,0,.18);
 if(i===5){send('venom',2,0,.27);send('poison',2,.28,.4);send('poison',2,.68,.4)}
 if(i===6)send('fire',5,0,.49,145);
 if(i===7){send('bell',2,0,.48,69);send('bell',2,.27,.48,69)}
 if(i===8)send('peach',4,0,.4);
 if(i===9)for(let n of [-1,0,1])send('plume',2,0,.45,142,n*.22);
 if(i===10){a.jump=.32;send('bite',5,0,.19)}
 if(i===11)send('bubble',6,0,.62,32);
 if(i===12)send('ember',6,0,.32)
}
function packetStep(z,dt){
 z.age+=dt;if(z.age<0)return;let f=clamp(z.age/z.len,0,1),a=z.src,b=z.e,k=z.k,
 hit=(o,v=z.v)=>{if(z.hits.has(o)||o.hp<=0)return;z.hits.add(o);hitFriend(o,v,z.i)};
 if(k==='fire'||k==='plume'){
  z.x=a.x+cos(z.az)*z.rad*f;z.y=a.y+sin(z.az)*z.rad*f;
  if(blocked(z.x,z.y,1)){z.done=true;return}
  for(let o of enemies)if(o.hp>0&&d(z,o)<o.r+(k==='fire'?6:3)){hit(o);if(z.hits.size>=(k==='fire'?3:1)){z.done=true;return}}
 }else if(k==='quake'||k==='bell'){
  for(let o of enemies)if(z.hits.size<4&&o.hp>0&&abs(d(a,o)-z.rad*f)<o.r+4&&lane(a,o))hit(o);
 }else if(k==='bubble'||k==='moon'){
  z.x=a.x+(z.point.x-a.x)*f;z.y=a.y+(z.point.y-a.y)*f;
  if(f>=1){for(let o of enemies)if(z.hits.size<4&&o.hp>0&&d(z,o)<z.rad+o.r&&lane(z,o))hit(o);flash('pulse',z.x,z.y,z.c,.33,z.rad);burst(z.x,z.y,z.c,8)}
 }else{
  z.x=a.x+(b.x-a.x)*f;z.y=a.y+(b.y-a.y)*f;
  if(f>=1&&b.hp>0&&(k==='poison'||lane(a,b)&&d(a,b)<zodiac[z.i][5]+b.r+39)){
   hit(b);if(k==='peach'||k==='bolt'){
    let q=closestBuddy(b,72,b);if(q){z.src={x:b.x,y:b.y};z.e=q;z.v=k==='peach'?3:2;z.age=0;z.len=.21;z.k=k==='peach'?'bounce':'arcBolt';return}
   }
  }
 }
 z.done=f>=1
}
function packetArt(){
 for(let z of packets){
  if(z.age<0)continue;
  let p=z.src,b=z.e,f=z.age/z.len,k=z.k,x=z.x,y=z.y,c=z.c,a=z.az;
  if(k==='bell'||k==='quake'){circle(x,y,z.rad*f,null,c);for(let j=0;j<8;j++){let q=TAU*j/8+f*.5;dot(x+cos(q)*z.rad*f,y+sin(q)*z.rad*f,k==='bell'?1:2,k==='bell'?cream:c)}}
  else if(k==='claw'||k==='bite'){for(let j=-1;j<2;j++){let s=k==='bite'?1-f:f,r=z.rad?-1:1;line(b.x-8+3*j,b.y-8*r,b.x-8+3*j+16*s,b.y-8*r+16*s*r,j?c:cream,1.4)}}
  else if(k==='bolt'||k==='arcBolt'){let sx=k==='bolt'?b.x:p.x,sy=k==='bolt'?b.y-35:p.y;for(let j=1;j<=5;j++){let X=sx+(b.x-sx)*j/5,Y=sy+(b.y-sy)*j/5;line(sx+(b.x-sx)*(j-1)/5+(j>1?(j%2?3:-3):0),sy+(b.y-sy)*(j-1)/5,X+(j===5?0:j%2?-3:3),Y,c,1.7)}}
  else if(k==='poison'){circle(b.x+sin(12*f)*4,b.y-f*13,1.8,null,c)}
  else if(k==='bubble'){circle(z.point.x,z.point.y,5+f*11,'#ff83ba35',c);dot(z.point.x-3,z.point.y-f*9,1,cream)}
  else if(k==='plume'){line(x,y,x-cos(a)*8,y-sin(a)*8,c,2);dot(x,y,1,cream)}
  else if(k==='fire'){for(let j=0;j<6;j++)dot(x-cos(a)*j*3,y-sin(a)*j*3+sin(j*5+t*14)*2,3-j*.4,j?c:gold)}
  else{let arc=k==='moon'?23:k==='peach'||k==='bounce'?14:3;y-=arc*sin(f*PI);glow(x,y,9,c,.4);circle(x,y,k==='moon'?4:2.9,c,cream);if(k==='coin')rect(x-1,y-1,2,2,ink);else if(k==='peach'||k==='bounce')line(x,y-2,x+4,y-5,'#9fff93',2);else dot(x-1,y-1,1,cream)}
 }
}



function hurt(n,trap=false){if(arena()&&monarch&&monarch.hp<=0)return;let h=hero;if(h.inv>0||state!=='room')return;let v=n,s=h.shield;if(h.pyre&&h.pyre.armor>0){let absorb=min(v,h.pyre.armor);h.pyre.armor-=absorb;v-=absorb;}h.hp=max(0,h.hp-max(0,v-s));h.shield=max(0,s-v);if(h.lamp&&s>0&&!h.shield&&h.hp>0){h.lamp=0;h.shield=h.maxS;say('续灯盏 · 护盾重燃',1.2);chime()}if(s>0&&!h.shield&&h.hp>0)callout(5,3);if(h.hp<=2&&h.hp>0&&!h.lowVoice){h.lowVoice=true;soon(h.role,5,1.42,2)}h.wound=1;h.inv=.86;h.regen=4;shake=3;burst(h.x,h.y,s?cyan:red);tone(135,.2,'sawtooth',.05);if(!h.hp){if(ally&&h.rescue){speak(8,6,6,true);h.rescue=false;h.hp=2;h.inv=2;enemyBullets=[];say('熔像替你挡下致命一击',2);chime()}else end(false)}}
function record(){high=max(high,hero.kills);saveProgress()}
function end(win){record();switchTo(win?'win':'dead');cutSpeech();if(win){if(room===7){speak(9,7,6,true);soon(hero.role,6,2.96,4);soon(10,8,6,2)}else{speak(hero.role,6,4,true);soon(10,8,3.05,2)}chime()}else{callout(9,6);tone(100,.65,'sawtooth')}}

function venture(){if(!ally)summon();room=6;hero.hp=hero.maxHp;startRoom()}



const arsenal=[['星火灯','快速连发，适合远距离',gold,.15,9,355],['寒星扇','五道冰晶，减速敌人',cyan,.48,10,270],['月轮','回旋穿透，可命中两次',purple,.52,21,305],['落日珠','命中时炸开一圈余焰',orange,.68,39,242],['萤光铃','追踪并弹向附近敌人','#9bef94',.33,16,226],['熄焰印','按住蓄力，松开贯穿','#ffa1d7',.3,18,430]];
arsenal.push(['弦月刃','扇形连斩，第三下强化','#6bffdf',.26,26,47],['雷鸣槌','环形重击，震慑减速','#ffb43d',.65,66,51],['镜花扇','回身清弹，格挡省力','#f7a3ff',.4,32,55]);for(let v of generals)arsenal.push([v[2],v[6],v[4],v[8],v[9],v[10]]);function equip(i){if(hero.pyre)return;if(hero.role>=3){say('专属兵器 · '+roles[hero.role][2],1);return}hero.stroke=null;hero.guard=false;weaponSpoken=-1;hero.spell=(i+9)%9;hero.charge=0;heldShot=false;pendingTap=false;let w=arsenal[hero.spell];say(w[0]+' · '+w[1],1.7);tone(460+hero.spell*60,.12,'sine')}
function cast(x,y,a,s,dmg,enemy=false,r=2,col=gold,homing=0){let b={x,y,a,s,dmg,r,col,homing,life:5,age:0,hits:new Set()};if(enemy){let k=sourceKind;b.skin=k==='sentinel'?0:k==='vampire'?1:k==='slime'?3:k==='moth'?4:k==='mirror'?2:k==='shade'?7:k==='seed'?8:k==='wisp'?5:room===7?6:5;b.trail=[]} (enemy?enemyBullets:bullets).push(b);return b}
function aimAngle(){let h=hero;if(mouse.down||pendingTap==='mouse')return angle(h,worldMouse());if(aim&&hypot(aim.dx,aim.dy)>5)return atan2(aim.dy,aim.dx);if(hypot(rx,ry)>.21)return atan2(ry,rx);let e=nearest(h);if(!e)return h.run>.12?h.march:h.view;if(!h.pyre&&e.type==='boss'&&(h.spell<6||h.role===7&&d(h,e)>=54)){let eta=min(.33,d(h,e)/(h.role===7?413:arsenal[h.spell][5]));return angle(h,{x:e.x+(e.vx||0)*eta,y:e.y+(e.vy||0)*eta})}return angle(h,e)}
function shoot(a,p=0){if(hero.pyre)return godShoot(hero,a);hero.fromRest=!hero.aimLock&&!hero.snap;stance(hero,a);if(hero.role>=3)return generalAttack(a);if(hero.spell>=6){sweep(a);return}let h=hero,id=h.spell,w=arsenal[id],n=(id===1?5:1)+h.split;h.fire=h.delay*w[3]/.18;turnTo(h,a);let launch=weaponStroke(h,id,a,16+9*p,false,p);for(let i=0;i<n;i++){let offset=(i===0?0:Math.ceil(i/2)*(i%2?-1:1))*(id===1?.108:.053);let b=cast(h.x,h.y,a+offset,w[5],w[4]*h.power*(h.split?.75:1)*(h.core?1.5:1)*(id===5?1+4*p:1),false,id===5?2+5*p:id===3?4:id===2?3:2,w[2],id===4?1.2:0);b.launch=launch;b.kind=id;b.jumps=2;b.back=false;b.life=id===2?1.65:2.4}
if(h.pets&&!h.petTime){h.petTime=.85;for(let i=0;i<h.pets;i++)cast(h.x,h.y,a+.08*i,230,17*h.power,false,3,cyan,1)}weaponSound(id)}
function firing(dt){let h=hero,down=!!(mouse.down||keys.j||aim||padFire&&!waitRelease),tap=!!pendingTap;if(h.guard||h.roll||action){h.charge=0;heldShot=false;pendingTap=false;return}if(down||tap)lastAim=aimAngle();if(h.pyre){if((down||tap)&&!h.fire)godShoot(h,lastAim);pendingTap=false;heldShot=false;return}if(h.spell===5){if(down&&!h.fire){let prev=h.charge;h.charge=min(1,h.charge+dt/.82);if(prev<1&&h.charge===1)tone(990,.14,'sine',.075)}if(!down&&(heldShot||tap)&&!h.fire){shoot(lastAim,h.charge);h.charge=0}}else if((down||tap)&&!h.fire)shoot(lastAim);heldShot=down;pendingTap=false}
function damage(e,v,kind){if(state==='film')return;if(e.type==="shell"&&!(e.cracked>0))v*=.63;if(e.hp<=0)return;if(e.type==='boss'&&e.stage==='rest')v*=1.35;if(e.type==='boss'&&room===7){if(state==='roar')return;if(e.phase===1)v=min(v,max(0,e.hp-e.max/2));if(!v)return}e.hp-=v;if(kind===998){nums.push({x:e.x,y:e.y-9,v:round(v),age:0,c:orange});burst(e.x,e.y,orange,6)}else if(kind>=1000)buddyFX(e,v,kind-1000);else strike(e,v,kind);e.hit=.07;if(e.hp<=0){hero.kills++;gain(e,(e.type==='boss'?8:e.type==='orc'||e.type==='vampire'?3:2)+hero.echo*((hero.core||action)?2:1));burst(e.x,e.y,purple,15);tone(820,.13,'sine',.05)}}
function explode(b){sound(11);flash('sunburst',b.x,b.y,orange,.39,40,b.a,1);burst(b.x,b.y,orange,15);for(let e of enemies)if(d(e,b)<40+e.r&&!obstructed(e,b))damage(e,b.dmg*.78,3)}
function advance(b,hostile,dt){if(b.life<=0)return;b.age+=dt;if(hostile&&b.trail&&b.age>=(b.sample||0)){b.trail.push({x:b.x,y:b.y});if(b.trail.length>5)b.trail.shift();b.sample=b.age+.024}if(b.kind===2){if(!b.back&&b.age>=.48){b.back=true;b.hits.clear()}if(b.back){b.a=angle(b,hero);b.s=355;if(d(b,hero)<9)b.life=0}}
if(b.homing>0){let to=hostile?hero:enemies.filter(e=>e.hp>0&&!b.hits.has(e)).sort((a,c)=>d(a,b)-d(c,b))[0];if(to)b.a+=clamp(atan2(sin(angle(b,to)-b.a),cos(angle(b,to)-b.a)),-dt*(hostile?2:6),dt*(hostile?2:6));b.homing-=dt}
let x=b.x+cos(b.a)*b.s*dt,y=b.y+sin(b.a)*b.s*dt;b.life-=dt;if(blocked(x,y,1)){if(!hostile){let wall=rocks.find(o=>abs(o.x-x)<o.w+1&&abs(o.y-y)<o.w+1);if(wall)chip(wall,b.dmg)}if(b.solar)detonateSun(b);else if(b.kind===3)explode(b);if(b.kind===2&&!b.back){b.back=true;b.hits.clear();return}b.life=0;burst(b.x,b.y,b.col,2);return}b.x=x;b.y=y;if(hostile){if(blockOrb(b))return;if(d(hero,b)<b.r+4){let took=hero.inv<=0;hurt(b.dmg);if(took&&b.sire&&b.sire.hp>0){let o=b.sire;o.hp=min(o.max,o.hp+5);flash('pulse',o.x,o.y,red,.27,15)}b.life=0}return}
for(let f of enemies){if(f.hp<=0||b.hits.has(f)||d(f,b)>=b.r+f.r)continue;if(b.solar){detonateSun(b);b.life=0;break}b.hits.add(f);burst(b.x,b.y,b.col,3);damage(f,b.dmg,b.kind);if(b.kind===1)f.slow=1.5;if(b.kind===2||b.kind===5||b.pierce)continue;if(b.kind===3)explode(b);if(b.kind===4&&b.jumps--){let next=enemies.filter(e=>e.hp>0&&!b.hits.has(e)&&!obstructed(b,e)&&d(e,b)<135).sort((a,c)=>d(a,b)-d(c,b))[0];if(next){b.a=angle(b,next);b.homing=.4;b.life=1;break}}b.life=0;break}}
function movement(){let x=+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft),y=+!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup);if(!x&&!y){x=lx;y=ly}if(joy){x=joy.dx;y=joy.dy;if(hypot(x,y)<3)x=y=0}let q=hypot(x,y)||1;return [x/q,y/q]}
function update(dt){t+=dt;voiceStep(dt);if(state==='film'){actTick(dt);return}if(state==='room'&&arena()&&monarch&&monarch.hp<=0){settleBoss();return}if(state==='shop'){storeStep(dt);return}if(state==='roar'){introTick(dt);return}if(state==='room'&&room===7&&monarch&&monarch.phase===1&&monarch.hp<=monarch.max*.5){beginRoar();return}if(state==='prepare'){hallTick(dt);return}if(state==='room')tracking(hero);if(state!=='room')return;if(hitPause>0&&!memory.soft&&!guardTap&&!keys.k&&!guardPad&&!guardMouse&&enemies.length&&enemies.every(e=>e.hp>0)){hitPause=max(0,hitPause-dt);if(hitPause)return}else hitPause=0;effectsTick(dt);clock+=dt;let h=hero;toastT-=dt;shake=max(0,shake-18*dt);for(let f of ['fire','inv','core','cd','roll','rollCd','regen','petTime'])h[f]=max(0,h[f]-dt);if(!h.regen&&h.shield<h.maxS){h.shield=min(h.maxS,h.shield+1);h.regen=.85}
terrain(dt);blockUpdate(dt);let [x,y]=movement(),s=h.speed*dt*(riding()?1.18:1)*(h.guard?.62:1)*(h.boost?1.46:1)*(h.core?1.15:1);let oldX=h.x,oldY=h.y;if(action&&(action.i===2||action.i===3||action.i===6))s=0;if(h.roll){move(h,h.rx*dt*350,h.ry*dt*350);burst(h.x,h.y,cyan,1)}else move(h,x*s,y*s);if(h.role===6)h.stride=min(1,h.stride+hypot(h.x-oldX,h.y-oldY)/105);locomotion(h,h.x-oldX,h.y-oldY,dt);followCam(true);firing(dt);escort(dt);spikeTick(dt);if(state!=='room')return;if(room===7&&monarch&&monarch.phase===1&&monarch.hp<=monarch.max*.5){beginRoar();return}
for(let f of enemies){if(state!=='room')break;if(f.hp<=0)continue;if(f.stun>0){f.hit=max(0,f.hit-dt);continue}f.slow=max(0,f.slow-dt);enemyStep(f,f.slow&&f.type!=='boss'?dt*.55:dt)}if(state!=='room')return;
for(let z of hazards){z.life-=dt;if(z.life<=0){if(z.cross?min(abs(h.x-z.x),abs(h.y-z.y))<8:d(h,z)<z.r+3)hurt(2);burst(z.x,z.y,orange,30);shake=3;tone(95,.25,'sawtooth')}}hazards=hazards.filter(z=>z.life>0);if(state!=='room')return;
for(let b of bullets)advance(b,false,dt);if(room===7&&monarch&&monarch.phase===1&&monarch.hp<=monarch.max*.5){beginRoar();return}for(let b of enemyBullets)if(b.life>0)advance(b,true,dt);flashes=flashes.filter(z=>(z.life-=dt)>0);particles=particles.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;return(p.life-=dt)>0});bullets=bullets.filter(b=>b.life>0);enemyBullets=enemyBullets.filter(b=>b.life>0);enemies=enemies.filter(f=>f.hp>0);if(state!=='room')return;
if(room===7&&monarch&&monarch.phase===1&&monarch.hp<=monarch.max*.5){beginRoar();return}if((room===5||room===7)&&!enemies.some(f=>f.type==='boss')){settleBoss()}else if(!enemies.length){if(wave<2){if(!waveWait){waveWait=1.1;enemyBullets=[];callout(2,2);say('下一波即将到来',1)}else if((waveWait-=dt)<=0){waveWait=0;spawnWave()}}else reward()}}


function hud(){let h=hero;rect(0,0,W,28,'#070d1d');rect(0,27,W,1,'#36516b');for(let j=0;j<2;j++){let base=j?h.maxS:h.maxHp,n=base+(j&&h.pyre?5:0),step=min(10,100/n),w=step-1.5;
txt(j?'盾':'心',13,9+j*10,6.6,j?cyan:red);
for(let i=0;i<n;i++){let temp=i>=base,v=temp?h.pyre.armor-(i-base):(j?h.shield:h.hp)-i,px=22+i*step,Y=6+j*10;
rect(px,Y,w,6,temp?'#653424':'#233047');
if(v>0){rect(px,Y,w*min(1,v),6,temp?'#ffa024':j?'#33d3db':'#fa4754');rect(px,Y,w*min(1,v),1,temp?'#fff194':j?cyan:'#ff9490')}}}
if(h.role<3&&skillTag>.23){let c=roles[h.role][3];rect(13,38,65,16,'#080d1bcc');rect(13,38,2,16,c);txt(artNames[h.role],45,46,8,c)}
coin(131,14,.86);txt(h.coins,143,14,7.7,gold);for(let i=0;i<(room>5?8:6);i++){let x=160+i*11;if(i<(room>5?7:5))rect(x,13,11,2,i<room?cyan:'#354558');g.save();g.translate(x,14);g.rotate(PI/4);rect(-3,-3,6,6,i===room?gold:i<room?cyan:'#374761');g.restore()}txt(zones[room]+(room===5||room===7?'':'  ·  '+wave+' / 2 波'),307,14,7.5,cream);txt(floor(clock/60)+':'+('0'+floor(clock%60)).slice(-2),398,14,8,grey);btn(433,4,36,20,'Ⅱ',pause);
rect(0,245,W,25,ink);let w=arsenal[h.spell],u=navMode;txt(h.pyre?'火球 / 激光':(h.role>=3?'':(u?'RB':'E')+'   ')+w[0],14,257,8,h.pyre?gold:w[2],'left');txt((u?'A':'空格')+'  翻滚  '+(h.rollCd?h.rollCd.toFixed(1)+'s':'就绪'),92,257,7,h.rollCd?grey:cyan,'left');if(h.role<3)txt((u?'X':'Q')+'  '+artNames[h.role]+'  '+(h.core?h.core.toFixed(1)+'s':h.cd?h.cd.toFixed(1)+'s':'就绪'),184,257,7,h.core?orange:h.cd?grey:gold,'left');txt(h.pyre?(u?'按住 RT 连发':'按住 J / 左键连发'):memory.bond?(u?'Y':'F')+(ally?'  召回  '+(h.rescue?'◆':'◇'):'  召唤熔像'):(u?'RT 攻击':'左键 / J 攻击'),284,257,7,ally?cyan:cream,'left');txt('击杀 '+h.kills+(h.lamp?' ✦':''),466,257,7,grey,'right');if(!h.pyre&&h.spell>=6){txt((u?'LT':'K')+' 格挡 '+round(h.stamina),463,234,7,cyan,'right');rect(10,243,70,2,ink);rect(10,243,.7*h.stamina,2,cyan)}if(h.boost)txt('疾速',31,235,7,gold);if(h.charge){rect(10,243,70,2,ink);rect(10,243,h.charge*70,2,w[2])}}
function animal(i,x,y,size,face,pace,run,attack=0,layer=0){
 let v=sin(pace)*run,bob=sin(t*3+i)*.77-abs(v)*1.8,hit=sin(PI*attack/.28),frame=run>.12?floor(pace*2/PI)%4:(i===5||i===6||i===2?floor(t*3)%4:0),blink=sin(t*1.9+i*13)>.996;
 if(i===4)bob+=sin(t*4)*1.65;if(i===3||i===9)bob-=abs(v)*2;
 g.save();g.translate(x,y);g.scale(size*face,size);
 if(layer!==2){rect(-19,19,39,4,'#07071d83');tile(frame*64,1680+56*i,64,56,-32,-28+bob)}
 if(layer!==1){g.translate(2*hit,1.4*sin(t*3+i)+bob-2*hit);g.rotate(.035*v+.11*hit);tile(blink?320:256,1680+56*i,64,56,-32,-28)}
 g.restore()
}
function forge(a,small=false){
 let u=sin(a.pace)*a.run,s=small?.88:1,x=a.x,y=a.y,arm=sin(PI*a.act/.28);
 g.save();g.translate(x,y);g.scale(a.face*s,s);rect(-11,8,21,4,'#0409128a');
 for(let j of [-1,1]){let dx=j*(4+2*u),dy=4-max(0,j*u)*3;
 rect(dx-3,dy,6,7,ink);rect(dx-2,dy,4,5,'#8d4c4e');rect(dx-2,dy+2,5,1,orange);rect(dx-2,dy+5,6,1,'#9d6652')}
 g.translate(0,sin(t*4)*.52-abs(u)*1.24);g.scale(.285,.285);
 tile(0,810,65,57,-32,-23);tile(68,810,65,43,-29,-45);tile(136,810,39,41,-49,-5-u*6);tile(136,810,39,41,13+arm*14,-8+u*6-arm*12);
 glow(0,3,20,cyan,.64);glyph(0,3,9,cyan);if(arm>.1)glow(47,0,21,orange,arm*.72);
 g.restore()
}
function drawAlly(){
 if(ally){let a=ally;forge(a);if(a.pulse)circle(hero.x,hero.y,38,'#61ffff25',cyan);if(hero.charge>.12)circle(a.x,a.y,14,'#5dcede26',cyan);rect(a.x-8,a.y+13,16,1,ink);rect(a.x-8,a.y+13,16*(1-a.cd/5.5),1,cyan)}
 if(pet&&!riding()){
  let a=pet,jump=a.jump?sin(a.jump/.32*PI):0;
  animal(a.i,a.x+6*jump*a.face,a.y-6*jump,canRide(a.i)?.45:.355,a.face,a.pace,a.run,a.act)
 }
}
function openDen(){
 selection=hasPet()?memory.zodiac:4;switchTo('den');focusIndex=selection;walkTo=null;cutSpeech();sound(15)
}
function choosePet(i,m=false){
 memory.zodiac=i;memory.ride=canRide(i)&&m;saveProgress();switchTo('prepare');glint=.52;chime()
}
function pickPet(k){
 selection=(selection+k+12)%12;focusIndex=selection;sound(15)
}
function menagerie(){
 rect(0,0,480,270,ink);tile(0,0,480,270,0,0);rect(0,0,480,270,'#040a1bf0');let s=zodiac[selection],c=s[4],ride=canRide(selection);
 rect(15,12,3,13,gold);txt('灵兽苑',24,19,13,cream,'left');txt('十 二 生 肖',83,20,7,gold,'left');
 txt(navMode?'方向键选择    A 随行    Y 骑乘    X 休息    B 返回':'方向键选择    Enter 随行    G 骑乘    0 休息    Esc 返回',463,19,7,grey,'right');
 for(let j=0;j<12;j++){
  let u=17+(j%4)*63,v=41+floor(j/4)*61,sel=j===selection,p=zodiac[j],on=memory.zodiac===j;
  let b={x:u,y:v,w:59,h:56,fn:()=>{selection=focusIndex=j;sound(15)}};buttons.push(b);
  box(u,v,59,56,sel?'#273649':'#101c32',sel?c:!navMode&&inside(mouse,b)?cream:'#2b4160');
  if(sel)glow(u+29,v+23,27,c,.2);
  animal(j,u+29,v+24,.694,1,t*6,sel?.67:0);
  txt(p[0],u+29,v+47,7.7,sel?cream:'#c2d0e9');if(on)txt('◆',u+8,v+8,6.2,gold);if(canRide(j))txt('骑',u+50,v+8,6.5,gold)
 }
 let x=369;box(277,41,186,179,'#0c182d','#375471');glow(x,109,72,c,.27);
 txt(s[0]+'    /    '+s[1],x,56,12,cream);txt(ride?'可骑乘   ·   移速 +18%':'小型灵兽   ·   自动随行',x,72,7,ride?gold:grey);
 for(let j=0;j<2;j++)strip(x,118,40+j*7,t*.7+j*PI,1.37,c+'6f',1.3,18);
 for(let j=0;j<9;j++){let a=t*.65+j*.7;dot(x+cos(a)*61,120+sin(a)*31,.8,c)}
 animal(selection,x,121,1.39,1,t*7,.62);rect(299,165,142,1,'#30425a');
 txt(s[2],x,179,10,c);txt(s[3],x,194,7.6,cream);txt('每 '+s[6].toFixed(2)+' 秒发动一次',x,208,6.7,grey);
 btn(17,231,65,23,'返回',back);btn(89,231,88,23,'收回灵兽',()=>choosePet(-1));txt(hasPet()?'已选  '+zodiac[memory.zodiac][1]+(riding()?' · 骑':''):'未携带灵兽',225,242,7,gold);
 btn(277,231,ride?89:186,23,'确认随行',()=>choosePet(selection),!ride);
 if(ride)btn(373,231,90,23,'确认骑乘',()=>choosePet(selection,true),true)
}
function petStatus(){
 if(!hasPet()||state!=='room')return;
 let a=memory.zodiac,c=zodiac[a][4];rect(354,247,61,20,'#111d31');
 if(canRide(a)){txt((navMode?'LS':'G')+(riding()?'  下骑':'  骑乘'),385,257,7,c);buttons.push({x:354,y:245,w:61,h:25,fn:toggleRide})}
 else txt(zodiac[a][1]+'  ◆',385,257,7,c);
 if(pet){rect(357,265,55,1,'#465169');rect(357,265,55*(1-clamp(pet.ready/zodiac[a][6],0,1)),1,c)}
}
function hallCrew(){
 let h=host,x=h.x,y=h.y;if(hasPet()&&!riding())animal(memory.zodiac,x+30*h.face,y+7,.46,h.face,h.pace,h.run);
 if(memory.bond)forge({x:x-31*h.face,y:y+6,act:0,pace:h.pace,run:h.run,face:h.face},true);
 dress(host,1.18);btn(96,31,80,17,navMode?'R3  异闻录':'N   异闻录',openBook);btn(96,8,80,19,navMode?'View   兵器谱':'I   兵器谱',openMuseum);
 btn(306,8,106,19,(navMode?'Y':'T')+'  灵兽苑'+(hasPet()?' · '+zodiac[memory.zodiac][1]:''),openDen,true);
 if(canRide(memory.zodiac))btn(306,31,106,16,(navMode?'LS':'G')+(riding()?'   下骑':'   骑乘'),toggleRide)
}


let museumIndex=9;
const specimens=['星火灯','寒星扇','月轮','落日珠','萤光铃','熄焰印','弦月刃','雷鸣槌','镜花扇','青龙偃月刀','丈八蛇矛','龙胆亮银枪','西凉长枪','落日弓','青釭剑','赤金大刀'];
function openMuseum(){
 switchTo('museum');museumIndex=focusIndex=draftRole<3?draftSpell:draftRole+6;cutSpeech();sound(15)
}
function study(k){museumIndex=focusIndex=(museumIndex+k+16)%16;sound(15)}
function museum(){
 let j=museumIndex,v=j<9?null:generals[j===14?2:j===15?4:j-9],c=v?v[4]:arsenal[j][2];
 rect(0,0,480,270,ink);tile(0,0,480,270,0,0);rect(0,0,480,270,'#060c1af5');
 rect(15,13,3,13,c);txt('兵器谱',25,20,13,cream,'left');txt('拾 陆 式',86,21,7,c,'left');txt(navMode?'方向键选择    LB / RB 翻看    B 返回':'方向键或鼠标选择    Esc 返回',463,20,7.4,grey,'right');
 for(let k=0;k<16;k++){
  let x=16+k%4*55,y=41+floor(k/4)*53,b={x,y,w:51,h:49,fn:()=>study(k-j)},active=k===j;
  buttons.push(b);box(x,y,51,49,active?'#233851':'#0f1e33',active?c:!navMode&&inside(mouse,b)?grey:'#304262');
  model(k,x+(k<9?19:21),y+23,k<9?1.24:1.11,-.53);txt(specimens[k],x+25.5,y+40,6.4,active?cream:grey)
 }
 box(245,41,219,175,'#0b172b','#314761');glow(355,114,97,c,.26);for(let k=0;k<3;k++)strip(355,112,51+6*k,.24*t+TAU*k/3,.88,c+'6b',.93,26);
 for(let k=0;k<6;k++){let a=t*.2+k*PI/3;dot(355+73*cos(a),112+48*sin(a),.75,c)}
 let sz=[7.4,4.6,5.5,6.5,6.2,6.3,5.7,5.4,4.6,4.42,4.55,4.7,4.6,4.12,4.9,5.2][j];
 let center=[12,16,13,14,14,14,23,12,16,19,20,19,19,4,26,22][j],ang=-.38+.04*sin(t*2);
 model(j,355-center*sz*.31*cos(ang),111-center*sz*.31*sin(ang),sz,ang);
 rect(259,166,191,1,'#283e57');txt(specimens[j],354,181,11.5,c);txt(v?v[0]+'   /   '+(j===14?'第三击回斩':j===15?'近身切换':j===13?'远处发箭':v[6]):'探窟者   /   '+arsenal[j][1],354,201,7.5,cream);
 btn(245,226,58,23,'上一件',()=>study(-1));btn(309,226,90,23,'返回星辉殿',back,true);btn(405,226,59,23,'下一件',()=>study(1))
}



function renderRoom(){let h=hero;rect(0,0,W,H,ink);g.save();if(arena()&&!memory.soft)g.translate(kickX,kickY);if(arena()&&!memory.soft&&shake)g.translate(round(rnd(-shake,shake)),round(rnd(-shake,shake)));g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);fieldArt();fracturePass();scoutFloor();spiritArt(action);



for(let z of hazards){if(z.cross){rect(z.x-8,34,16,208,'#ff424464');rect(-8,z.y-8,496,16,'#ff424464');rect(z.x-1,34,2,208,red);rect(-8,z.y-1,496,2,red)}else{circle(z.x,z.y,z.r,'#ff333357',red);circle(z.x,z.y,z.r*z.life,null,cream);for(let i=0;i<6;i++)line(z.x,z.y,z.x+cos(i*TAU/6)*24,z.y+sin(i*TAU/6)*24,red)}}
viewFoes();
for(let i=0;i<h.pets;i++)fire(h.x+cos(t*3+i*TAU/h.pets)*20,h.y+sin(t*3+i*TAU/h.pets)*14,1,true);
drawFighter(h);packetArt();

swingArt();specialArt();if(h.charge>0){glow(h.x,h.y,14+15*h.charge,'#ffacf4',.43);circle(h.x,h.y,10+h.charge*10,null,arsenal[5][2])}
if(state==='room'&&(mouse.down||hypot(rx,ry)>.21||aim)){let a=aimAngle(),x=mouse.down?worldMouse().x:h.x+cos(a)*49,y=mouse.down?worldMouse().y:h.y+sin(a)*49;circle(x,y,5,null,cream);line(h.x,h.y,x,y,'#fff5b74d')}
for(let f of flashes){circle(f.x,f.y,(1-f.life*4)*40,'#ff8b372e',orange);glow(f.x,f.y,38,orange,f.life*2)}
for(let b of bullets)flyingShot(b);
for(let p of particles)dot(p.x,p.y,0,p.c);for(let s of loot){let y=s.y-10-(.66-s.life)*30;coin(s.x,y,.72);txt('+'+s.n,s.x+10,y,7,gold)}for(let b of enemyBullets)missile(b);g.restore();hud();fieldHud();polishHud();petStatus();bossUI();dangerHint();if(toastT>0&&state==='room'){box(155,211,170,18,'#071122cc','#43536a');txt(toast,240,220,7,gold)}if(touch&&state==='room'){let x=joy?joy.x:60,y=joy?joy.y:194;circle(x,y,24,'#1c344c55','#a0dad477');circle(x+(joy?clamp(joy.dx,-20,20):0),y+(joy?clamp(joy.dy,-20,20):0),9,'#b4fff171');for(let [x,y,s,col] of [[435,196,'滚',h.rollCd?grey:cyan],[391,210,'技',h.cd||h.skillWait?grey:gold],[437,154,h.pyre?'滚':h.spell>=6?'挡':'换',cyan]]){circle(x,y,17,'#070916a6',col);txt(s,x,y,10,col)}}}
function title(a,b){txt(a,240,54,18,cream);txt(b,240,76,8,grey)}
function finalResultBackdrop(){
 rect(0,0,W,H,finalFadeColor);
 tile(0,sceneY(5640),W,H,0,0)
}
function overlay(){rect(0,0,W,H,'#030719e6');let h=hero;


if(state==='bless'){title('选择祝福','第 '+(room+1)+' 层已清空   ·   效果可叠加，持续至本局结束');choice.forEach((p,i)=>{let x=39+i*137,col=[gold,cyan,purple][i];box(x,92,128,125,'#102038',col);let n=perks.indexOf(p);glow(x+64,115,23,col,.24);sprite(['mite','sentinel','hero','shade'][n%4],x+64,115,1);txt(p[0],x+64,138,10,col);let spec=h.role>=3?{0:['专属兵器强化','普攻伤害增加 20%'],1:['专属技冷却减少 0.9 秒','技能无敌延长 0.1 秒'],2:['击杀额外获得 1 金币','施展专属技期间改为 2']}[n]:null;txt(spec?spec[0]:p[1],x+64,156,7,cream);txt(spec?spec[1]:p[2],x+64,169,7,grey);btn(x+17,184,94,23,'[ '+(i+1)+' ]   选择',()=>choose(i),i===0)});btn(365,227,92,22,navMode?'View  金灯铺':'B   金灯铺',()=>visit('bless'));txt('金币  '+h.coins+'     /     生命  '+h.hp+'     /     击杀  '+h.kills,240,239,7,gold)}


if(state==='audio')soundMenu();if(state==='help'){title('探窟手册','靠近金灯铺按 B 或 View 进店，清场后也能购物。第五、七层小心地刺。');let a=['WASD 移动，左键指向开火，J 辅助瞄准开火。探窟者 E 或 1–9 换武器。','空格翻滚，Q 释放角色专属技。焰火战神按住攻击，双手轮发火球和激光。','手柄左摇杆移动，右摇杆瞄准，RT 开火，A 翻滚，X 技能，LB / RB 换武器。','击败守窟熔像后，按 F 或 Y 召唤与召回。每局可抵消一次致命伤。','五虎与近战按住 K / 右键 / LT 格挡光球，前 0.15 秒弹反。地面预警要闪避。','大厅 T / Y 选灵兽，G / 按左摇杆切换骑乘。P 暂停，M 静音，F11 全屏。'];a.forEach((s,i)=>txt(s,240,100+18*i,7.4,i===2?gold:cream));btn(175,213,130,23,'返回',()=>switchTo(old),true)}
if(state==='pause'){title('探窟暂停',bless.join('  ·  ')||'尚未获得祝福');txt('♫  '+titles[trackID()],240,241,7,cyan);btn(170,95,140,26,'继续探索',pause,true);btn(170,126,140,22,'查看武器',()=>switchTo('gear'));btn(170,153,140,22,'玩法说明',help);btn(170,180,140,22,'声音与画面',audioPanel);btn(170,207,140,22,'结束本局并返回星辉殿',()=>{record();prep()})}
if(state==='pact'){sprite('boss',240,43,2);glow(240,45,38,orange,.35);txt('熔心契约',240,83,19,gold);txt('守窟熔像向你俯首。新的随从已解锁。',240,107,9,cream);txt('它会跟随作战，拦截弹幕，每局还能替你挡下一次致命伤。',240,126,7.5,grey);btn(145,149,190,27,'召唤熔像  ·  进入地窟倒影',venture,true);btn(161,187,158,22,'带着契约返回地面',()=>end(true));txt(saveOK?'已保存随从解锁进度':'存档不可用，本次游戏内仍可召唤',240,231,7,cyan)}
if(state==='dead'||state==='win'){let w=state==='win';avatar(h.role,240,54,2);txt(w?(room===7?'镜底重明':'熔心已净化'):'灯火熄灭',240,98,20,w?gold:red);txt('第 '+(room+1)+' 层    /    击杀 '+h.kills+'    /    用时 '+floor(clock)+' 秒    /    最高连击 '+chainMax+'    /    最佳击杀 '+high,240,126,8,cream);txt(memory.bond?'熔像已解锁，下局按 F 或手柄 Y 召唤。':'翻滚能穿过弹幕。躲到石柱后，等待护盾恢复。',240,146,7,grey);btn(175,170,130,26,'再来一局',reset,true);btn(175,204,130,21,'返回星辉殿',prep)}}
function preview(i,x,y,s){let c=roles[i][3];glow(x,y,49,c,.27);for(let j=0;j<3;j++)strip(x,y,40+j*3,t*.35+j*TAU/3,.74,c+'68',1.3,18);for(let j=0;j<18;j++){let a=j*TAU/18+t*.35;dot(x+cos(a)*45,y+sin(a)*45,j%3?.35:1,c)}
 armedAvatar(i,x,y+sin(t*3),i>2?s:2.55)}
const order=[3,4,5,6,7,0,1,2];
const stands=[[61,100],[146,100],[334,100],[419,100],[61,166],[146,166],[334,166],[419,166]];
let host=null,walkTo=null,hallAge=0,glint=0;
function setWalk(h){
 Object.assign(h,{windX:0,windY:0,hemX:0,hemY:0,view:PI/2,face:1,facing:2,aimLock:0,snap:0,wound:0,pace:0,run:0,march:PI/2,stepDust:0,swingSide:1})
}
function prep(){
 switchTo('prepare');cutSpeech();callout(0);walkTo=null;hallAge=0;glint=0;navMode=!!connected;
 host={role:draftRole,x:240,y:142};setWalk(host)
}
function chooseRole(i){
 if(!host)prep();draftRole=i;host.role=i;host.x=240;host.y=142;setWalk(host);focusIndex=0;glint=.5;walkTo=null;sound(15);cutSpeech();speak(i,0,4,true);
 memory.role=i;saveProgress()
}
function cycle(n){let index=order.indexOf(draftRole);chooseRole(order[(8+index+n)%8])}
function nearSlot(){
 let best=34,k=-1;for(let i=0;i<stands.length;i++){let v=stands[i];let D=hypot(host.x-v[0],host.y-v[1]);if(D<best){k=i;best=D}}return k
}
function useHall(){
 let k=nearSlot();if(k>=0&&order[k]!==draftRole)chooseRole(order[k]);else if(host.y<92&&abs(host.x-240)<41)reset();else if(k>=0)chooseRole(draftRole);else if(draftRole<3)openArmory();else chooseRole(draftRole)
}
function openArmory(){if(draftRole<3){switchTo('armory');focusIndex=draftSpell}}
function takeSpell(j){draftSpell=j;memory.spell=j;saveProgress();sound(j);switchTo('prepare');walkTo=null}
function hallTick(dt){
 if(!host)prep();hallAge+=dt;glint=max(0,glint-dt);
 let dx=+!!keys.d-!!keys.a,dy=+!!keys.s-!!keys.w;
 if(!dx&&!dy){dx=lx;dy=ly}
 if(dx||dy)walkTo=null;else if(walkTo){dx=walkTo.x-host.x;dy=walkTo.y-host.y;if(hypot(dx,dy)<2){walkTo=null;dx=dy=0}}
 let dist=hypot(dx,dy);if(dist){turnTo(host,atan2(dy,dx));host.march=host.view;host.x=clamp(host.x+dx/dist*dt*113*(riding()?1.18:1),36,444);host.y=clamp(host.y+dy/dist*dt*113*(riding()?1.18:1),74,194);host.pace+=dt*17}
 host.run+=((dist?1:0)-host.run)*min(1,dt*17);wind(host,dt)
}
function platform(x,y,c,on){
 g.save();g.translate(x,y);g.scale(1,.33);circle(0,4,23,'#070d1c','#0f1524');circle(0,0,22,'#15243b',on?c:'#5b5160');circle(0,0,18,null,c+'90');if(on){strip(0,0,24,t*3,1.22,cream,2.5,12);strip(0,0,24,PI+t*3,1.22,cream,2.5,12)}g.restore()
}
function hall(){
 if(!host)prep();rect(0,0,W,H,'#081424');tile(0,0,480,270,0,0);let near=nearSlot(),gate=host.y<92&&abs(host.x-240)<41;
 for(let n=0;n<32;n++){let u=t*(6+n%5)+n*12.36,x=(68*n+u*.41+9*cos(u*.081))%480,y=u%199;rect(x,y,1+(n%3),1,n%4===0?cream:n%3===0?'#fb9848':'#ce433b')}
 for(let j of [-1,1]){let px=240+176*j;glow(px,64,20,orange,.36);fire(px,65,1.4)}
 for(let q=0;q<2;q++){let u=t*.62+PI*q;strip(240,37,32,u,.78,cyan,1.35,18);dot(240+cos(u)*32,37+sin(u)*32,1,cream)}
 glow(240,58,38,cyan,.24+sin(t*2)*.08);rect(208,50,64,14,'#081428ea');txt(gate?(navMode?'A   出发':'E   出发'):'地  窟  入  口',240,57,7.2,gate?gold:cyan);
 buttons.push({x:210,y:8,w:60,h:61,fn:reset});
 let k=order.indexOf(draftRole),c=roles[draftRole][3];
 for(let j=0;j<8;j++){
 let id=order[j],z=stands[j],x=z[0],y=z[1],col=roles[id][3],sel=k===j,boxA={x:x-35,y:y-28,w:70,h:60,fn:()=>chooseRole(id)},hot=near===j||!navMode&&inside(mouse,boxA);
 buttons.push(boxA);platform(x,y+14,col,hot||sel);glow(x,y,26,col,sel||hot?.39:.14);
 let s=id>=3?1.31:1.55,u=y+sin(t*3+j)*1.14,face=x>240?-1:1;
 if(!sel){armedAvatar(id,x,u,s,face);if(id<3)model(draftSpell,x+10*face,u+3,1.12,face<0?-2.12:-1.02)}
 else{for(let p=0;p<4;p++){let a=PI/4+PI*.5*p,b=a+PI*.5;line(x+cos(a)*10,u+sin(a)*10,x+cos(b)*10,u+sin(b)*10,col,1.3)}if(id>=3)relic(id-3,x,u+4,.93,-1.06);else model(draftSpell,x-5,u+4,1.1,-.97);dot(x,u-13,1,gold)}
 rect(x-29,y+18,58,13,hot?'#392836':'#080f23f2');rect(x-28,y+30,56,1,hot?gold:sel?col:'#534659');
 txt((hot&&near===j&&!sel?(navMode?'A':'E'):j+1)+'  '+roles[id][0]+(sel?' ◆':''),x,y+24,7.4,hot?gold:sel?col:cream)
 }
 let x=host.x,y=host.y;platform(x,y+13,c,true);glow(x,y,28,c,.29);if(glint)circle(x,y,36-50*glint,null,c);
hallCrew()
 let hY=y-24+sin(t*5)*1.4;for(let p of [-1,1])line(x+p*4,hY-4,x,hY,gold,2);

 rect(9,8,78,20,'#090f21e6');rect(10,9,2,18,gold);txt('星 辉 殿',48,18,10,cream);
 btn(420,8,51,19,navMode?'B 返回':'返回',back);
 let h=host.role,g=generals[h-3],r=roles[h],w=arsenal[draftSpell];
 rect(0,207,480,63,'#080e20');rect(0,207,480,1,'#df9d56');rect(12,217,2,28,c);
 txt(r[0],22,222,12,c,'left');txt(g?g[2]:w[0],77,222,8.5,cream,'left');txt(g?spiritTitles[h-3]+' · '+g[3]+'   /   '+g[7]:artNames[h]+'   /   '+artText[h],22,239,7.3,grey,'left');
 if(!g)btn(258,215,84,25,navMode?'X  武器库':'V  武器库',openArmory);
 else txt(g[6],337,222,7.3,c,'right');
 btn(353,215,114,29,navMode?'START   出发':'出发    ENTER',reset,true);
 let tip=near>=0&&order[near]!==draftRole?(navMode?'A':'E')+'  换成 '+roles[order[near]][0]:gate?(navMode?'A':'E')+'  进入地窟':navMode?'左摇杆移动    /    A 换人    /    LB、RB 快选':'WASD 行走    /    靠近按 E 换人    /    点选角色或按 1 - 8 快选';
 txt(tip,240,258,7.4,near>=0||gate?gold:'#bac7e0')
}
function armory(){rect(0,0,480,270,ink);tile(0,0,480,270,0,0);rect(0,0,W,H,'#050a19df');title('武器库',roles[draftRole][0]+'    /    选择初始武器，战斗中可随时更换');
 arsenal.slice(0,9).forEach((w,i)=>{let x=58+i%3*123,y=88+floor(i/3)*44;btn(x,y,117,40,'',()=>takeSpell(i),false);model(i,x+15,y+22,1.02,-.7);txt((i+1)+'   '+w[0]+(i===draftSpell?'  ◆':''),x+68,y+13,8,w[2]);txt(w[1],x+68,y+28,6.6,cream)});
 btn(176,226,128,23,'返回星辉殿',back,true)}





function gallery(){let prep=false,i=hero.role,r=roles[i],c=r[3],v=generals[i-3],w=hero.spell;
 g.drawImage(bg,0,0);rect(0,0,W,H,'#050c1af2');glow(85,144,128,c,.12);rect(19,13,3,12,c);txt(prep?'选择角色':'本局装备',28,19,12,cream,'left');txt(prep?(navMode?'LB / RB 切换角色     ·     A 确认     ·     START 出发':'数字 1 到 8 选人    ·    左右切换    ·    回车出发'):'暂停中   /   装备与招式',460,20,7,grey,'right');

 btn(prep?259:337,230,prep?70:125,25,'返回',()=>switchTo(prep?'home':'pause'),!prep);

 {txt(v?'五虎上将   /   专属兵器':'探窟者   /   九种武器',20,61,13,c,'left');txt(v?'专属兵器随武将出战':'选择下方武器即可装备',457,61,8,grey,'right')}
 let x=18,y=94;box(x,y,147,126,'#0d1b30','#2e465c');preview(i,91,146,i>2?2.65:3);txt(r[0]+'  ·  '+r[1],91,205,10,c);
 if(v){box(172,94,290,126,'#0d1b30','#2e465c');rect(186,106,2,39,c);txt('兵器',196,112,7.5,grey,'left');txt(v[2],226,112,11,cream,'left');txt(v[6],196,134,8,c,'left');rect(186,155,260,1,'#2b435c');txt(navMode?'X  技':'Q  技',196,173,7.5,grey,'left');txt(v[3],226,173,11,c,'left');txt((prep?v[11]:max(4.5,v[11]-(hero.duration-8)*.45))+' 秒冷却',446,173,7,grey,'right');txt(v[7],196,196,8,cream,'left');relic(i-3,410,119,1.57,-.56);if(i===5||i===7)relic(i-3,420,139,1.26,-.5,true);txt(navMode?'RT 攻击    /    LT 格挡    /    X 专属技':'J 攻击    /    K 格挡    /    Q 专属技',19,243,7.4,c,'left')}
 else{arsenal.slice(0,9).forEach((z,j)=>{let x=172+j%3*98,y=94+floor(j/3)*43,k=w===j,col=z[2];btn(x,y,94,40,'',()=>{if(prep){draftSpell=j;sound(j);focusIndex=0}else{equip(j);switchTo('pause')}});if(k){rect(x+3,y+3,88,34,'#213848');rect(x+3,y+3,2,34,col)}model(j,x+13,y+12,.74,-.58);txt((j+1)+'  '+z[0],x+53,y+12,8.5,col);txt(z[1],x+47,y+27,6.5,cream);if(k)dot(x+84,y+10,1,col)});txt((navMode?'X  ':'Q  ')+artNames[i]+'   /   '+artText[i],19,243,7.4,c,'left')}
}
function renderHome(){g.drawImage(bg,0,0);let id=draftRole>=3?draftRole:3,v=generals[id-3],c=v[4];
 for(let k=0;k<5;k++){let x=282+k*35;let cc=generals[k][4];rect(x-8,0,16,39+(k%2)*8,'#0a1321');rect(x-7,0,14,38+(k%2)*8,cc+'44');rect(x-4,35+(k%2)*8,8,2,cc);txt(generals[k][0][0],x,24+(k%2)*8,10,cc)}
 for(let i=0;i<53;i++){let x=221+(i*113%259)+9*sin(t+i),y=202-((i*71+t*(i%9+4))%205);dot(x,y,i%6?.4:1,i%3?gold:c)}
 glow(354,123,103,c,.35);strip(352,112,81,t*.41,1.06,c,2.2,36);strip(352,112,82,PI+t*.41,.87,cream,1.4,36);armedAvatar(id,342,142+sin(t*3)*1.5,4.85);fire(427,181,2);fire(284,162,1,true);
 txt('E M B E R    V A U L T      /      0 8',39,42,7.5,cyan,'left');for(let i=5;i>=0;i--){let z=g.createLinearGradient(0,64,0,103);z.addColorStop(0,'#fffce0');z.addColorStop(.55,'#ffdf87');z.addColorStop(.56,'#ffca65');z.addColorStop(1,'#ff8b38');txt('星火地窟',34,81+i,46,i>2?'#842636':i?'#ce4c20':z,'left',1000)}
 rect(39,123,25,1,c);txt('金 灯 迷 城',116,123,13,cream);rect(167,123,26,1,c);btn(38,146,155,28,'进入星辉殿    ▶',prep,true);btn(38,182,62,22,'回声阁',openStudio);btn(105,182,43,22,'玩法',help);btn(153,182,40,22,'设置',audioPanel);btn(270,21,164,21,'首领剧场    /    C',()=>openTheatre());txt('最佳击杀  '+high+'    ·    契约  '+memory.won+'    ·    倒影  '+memory.echoes,39,223,7,cream,'left');txt(!saveOK?'存档暂不可用':connected?'手柄已连接    A 确认  /  B 返回':'按手柄任意键连接    /    ENTER 开始',39,242,7,connected?cyan:grey,'left');txt(v[0]+'   /   '+v[2],352,218,9,c);txt('E M B E R    V A U L T     /     8 . 0 . 1 0',352,244,6.5,grey)}







function render(){buttons=[];g.setTransform();if(state==='film')actArt();else if(state==='theatre')theatreArt();else if(state==='shop')stallArt();else if(state==='bestiary')codex();else if(state==='museum')museum();else if(state==='den')menagerie();else if(state==='studio')studio();else if(state==='roar')roarArt();else if(state==='prepare')hall();else if(state==='armory')armory();else if(state==='gear')gallery();else{if(state==='home'||state==='help'&&old==='home'||state==='audio'&&audioFrom==='home')renderHome();else if(state==='win'&&room===7)finalResultBackdrop();else renderRoom();if(state!=='room'&&state!=='home'){buttons=[];overlay()}}captions();if(state!=='film'&&state!=='theatre'&&state!=='shop'&&state!=='bestiary'&&state!=='museum'&&state!=='den'&&state!=='roar'&&state!=='prepare'&&navMode&&buttons[focusIndex]&&state!=='room'){let b=buttons[focusIndex];g.strokeStyle=cyan;g.lineWidth=1;g.strokeRect(b.x-2,b.y-2,b.w+4,b.h+4);g.lineWidth=1}showFinalCurtain(finalReveal());V.style.cursor=navMode?'none':buttons.some(b=>inside(mouse,b))?'pointer':state==='room'?'crosshair':'default'}


let lx=0,ly=0,rx=0,ry=0,connected=false,padFire=false,pendingTap=false,prevPad=[],nativePad=null,navDir=0,padId=null,padNeedsRelease=false,padFocused=true;
function audioSwitch(){muted=!muted;cutSpeech(true);saveProgress();tone()}
function help(){old=state;switchTo('help')}
function pause(){if(state==='room')switchTo('pause');else if(state==='pause')switchTo('room')}
function back(){if(state==='theatre'){switchTo('home');return}if(state==='film'){skipAct();return}if(state==='roar'){finishRoar();return}if(state==='studio'){cutSpeech(true);switchTo('home');return}if(state==='bestiary'||state==='den'||state==='museum'||state==='armory'){switchTo('prepare');walkTo=null;return}if(state==='audio'){switchTo(audioFrom);return}if(state==='help')switchTo(old);else if(state==='prepare'){cutSpeech();switchTo('home')}else if(state==='gear')switchTo('pause');else if(state==='room'||state==='pause')pause();else if(state==='shop')leaveStore();else if(state==='dead'||state==='win')switchTo('home')}
function pos(e){let r=V.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
function inside(p,b){return p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h}
function nav(n){if(!buttons.length)return;focusIndex=(focusIndex+n+buttons.length)%buttons.length;tone(430,.04,'sine')}
V.onpointerdown=e=>{e.preventDefault();if(finalReveal()>0)return;navMode=false;V.setPointerCapture(e.pointerId);void 0;let p=pos(e);Object.assign(mouse,p);let b=buttons.find(b=>inside(p,b));if(b){b.fn();return}if(state==='prepare'){walkTo={x:clamp(p.x,36,444),y:clamp(p.y,74,194)};return}if(state!=='room')return;if(p.y>244&&p.x>=177&&p.x<=278){ignite();return}if(p.y>244&&p.x<100){equip(hero.spell+1);return}if(p.y>244&&p.x>274&&p.x<370&&memory.bond){summon();return}if(e.pointerType==='mouse'){if(e.button===2){if(hero.spell>=6&&!hero.pyre)guardMouse=guardTap=true;else roll()}else if(!e.button){mouse.down=true;pendingTap='mouse'}return}touch=true;let z={x:p.x,y:p.y,id:e.pointerId,dx:0,dy:0};if(p.x<W/2)joy=z;else if(d(p,{x:437,y:154})<21){if(hero.pyre)roll();else if(hero.spell>=6){guardFinger=e.pointerId;guardTap=true}else equip(hero.spell+1)}else if(d(p,{x:435,y:196})<21)roll();else if(d(p,{x:391,y:210})<21)ignite();else{aim=z;pendingTap=true}};
V.onpointermove=e=>{let p=pos(e);if(d(p,mouse)>1)navMode=false;Object.assign(mouse,p);for(let z of [joy,aim])if(z&&z.id===e.pointerId){z.dx=p.x-z.x;z.dy=p.y-z.y}};V.onpointerup=V.onpointercancel=e=>{if(guardFinger===e.pointerId)guardFinger=-1;if(e.button===2)guardMouse=false;if((joy&&joy.id)===e.pointerId)joy=null;if((aim&&aim.id)===e.pointerId)aim=null;if(e.pointerType==='mouse'&&e.button===0)mouse.down=false};V.oncontextmenu=e=>e.preventDefault();V.onwheel=e=>{if(state==='room')equip(hero.spell+Math.sign(e.deltaY))};
addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();if(e.repeat||finalReveal()>0)return;keys[k]=true;void 0;if(state==='home'&&k==='c'){openTheatre();return}if(state==='theatre'&&k!=='m'){theatreKey(k);return}if(state==='film'&&k!=='m'){if([' ','enter','escape'].indexOf(k)>=0)skipAct();return}if(state==='shop'&&k!=='m'){shopKey(k);return}if(state==='prepare'&&k==='n'){openBook();return}if(state==='bestiary'&&k!=='m'){if(k==='escape'||k==='n')back();else if(k==='arrowright'||k==='arrowleft')leaf(k==='arrowleft'?-1:1);else if(k==='arrowdown'||k==='arrowup')leaf(k==='arrowup'?-4:4);return}if(k==='b'&&(state==='room'||state==='bless')){if(state==='bless'||canEnter())visit(state);else if(door)say('靠近小地图的金色店门再按 B',1.2);return}if(state==='prepare'&&k==='i'){openMuseum();return}if(state==='museum'&&k!=='m'){navMode=false;if(k==='escape'||k==='i')back();else if(k==='arrowleft'||k==='arrowright')study(k==='arrowleft'?-1:1);else if(k==='arrowup'||k==='arrowdown')study(k==='arrowup'?-4:4);return}if(state==='prepare'&&k==='t'){navMode=false;openDen();return}if((state==='prepare'||state==='room')&&k==='g'){toggleRide();return}if(state==='den'&&k!=='m'){navMode=false;if(k==='escape'||k==='t')back();else if(k==='enter'||k===' ')choosePet(selection);else if(k==='g'&&canRide(selection))choosePet(selection,true);else if(k==='0')choosePet(-1);else if(k==='arrowleft'||k==='arrowright')pickPet(k==='arrowleft'?-1:1);else if(k==='arrowup'||k==='arrowdown')pickPet(k==='arrowup'?-4:4);return}if(k==='m'){audioSwitch();return}if(state==='roar'){if(['enter','escape',' '].indexOf(k)>=0)finishRoar();return}if(state==='home'&&k==='r'){openStudio();return}if(state==='studio'){if(k==='escape')back();if(k==='r')beginRoar(true);if(k==='arrowleft'||k==='arrowright')cycleStudio(k==='arrowleft'?-1:1,true);if(k==='arrowup'||k==='arrowdown')cycleStudio(k==='arrowup'?-1:1,false);if(k===' '||k==='enter')hear(actorIndex,quoteIndex);return}if(k==='escape')back();else if(k==='p')pause();else if(k==='enter'){if(state==='home')prep();else if(state==='prepare'||state==='dead'||state==='win')reset();else if(state==='pause')pause();else if(state!=='room')(buttons[focusIndex]&&buttons[focusIndex].fn())}else if(state==='room'){navMode=false;if(k===' ')roll();if(k==='q')ignite();if(k==='f')summon();if(k==='e')equip(hero.spell+1);if(k==='j')pendingTap=true;if(k==='k')guardTap=true;if(/^[1-9]$/.test(k))equip(+k-1)}else if(state==='armory'){if(/^[1-9]$/.test(k))takeSpell(+k-1)}else if(state==='prepare'){navMode=false;if(k==='v')openArmory();if(k==='e')useHall();if(k==='arrowleft'||k==='arrowright')cycle(k==='arrowleft'?-1:1);if(/^[1-8]$/.test(k))chooseRole(order[+k-1])}else if(state==='bless'&&['1','2','3'].includes(k))choose(+k-1);});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{padFocused=false;if(state==='film'&&!reel.demo&&reel.k<2){finishAct();pause()}else if(state==='roar'&&!showcase){finishRoar();pause()}else if(state==='room')pause();keys={};walkTo=null});

function pollPad(){guardPad=false;let p=nativePad;let focused=document.hasFocus();if(!focused){padFocused=false;lx=ly=rx=ry=0;padFire=false;return}let regained=!padFocused;padFocused=true;if(!p){if(connected&&state==='roar'&&!showcase)finishRoar();if(connected&&state==='film'&&!reel.demo&&reel.k<2)finishAct();if(connected&&state==='room')pause();if(connected)padNeedsRelease=true;connected=false;padId=null;prevPad=[];navDir=0;lx=ly=rx=ry=0;padFire=false;return}let id=p.id||'native';if(regained||(padId!==null&&padId!==id)||padNeedsRelease){padNeedsRelease=true}padId=id;connected=true;
let a=p.axes,b=p.buttons.map(q=>typeof q==='number'?q>.22:q.pressed||q.value>.22),edge=i=>b[i]&&!prevPad[i];lx=a[0]||0;ly=a[1]||0;rx=a[2]||0;ry=a[3]||0;if(hypot(lx,ly)<.22)lx=ly=0;if(hypot(rx,ry)<.22)rx=ry=0;let dir=ly>.66||lx>.66?1:ly<-.66||lx<-.66?-1:0;guardPad=!!b[6];padFire=!!b[7];if(!padFire)waitRelease=false;
if(padNeedsRelease){padNeedsRelease=!!(lx||ly||rx||ry||b.some(Boolean));prevPad=b;navDir=dir;lx=ly=rx=ry=0;guardPad=padFire=false;return}if(lx||ly||rx||ry||b.some(Boolean)){navMode=true;void 0}
if(finalReveal()>0){prevPad=b;navDir=dir;return}if(state==='film'){if(edge(0)||edge(1)||edge(9))skipAct()}else if(state==='theatre'){if(edge(1))theatreKey('escape');else if(edge(0)||edge(9))theatreKey('enter');else if(edge(12)||edge(13)||abs(ly)>.66&&dir!==navDir)theatreKey('arrowup');else if(edge(14)||edge(15)||abs(lx)>.66&&dir!==navDir)theatreKey('arrowright')}else if(state==='shop'){if(edge(1)||edge(8))leaveStore();else if(edge(0))buy(booth);else if(edge(14)||edge(12)||dir===-1&&dir!==navDir)shopKey('a');else if(edge(15)||edge(13)||dir===1&&dir!==navDir)shopKey('d')}else if(state==='bestiary'){if(edge(1)||edge(11))back();else if(edge(12)||edge(13))leaf(edge(12)?-4:4);else if(edge(14)||edge(15))leaf(edge(14)?-1:1);else if(dir&&dir!==navDir)leaf(dir)}else if(state==='bless'&&edge(8))visit('bless');else if(state==='museum'){if(edge(1)||edge(8))back();else if(edge(12)||edge(13))study(edge(12)?-4:4);else if(edge(14)||edge(15)||edge(4)||edge(5))study(edge(14)||edge(4)?-1:1);else if(dir&&dir!==navDir)study(dir*(abs(lx)>abs(ly)?1:4))}else if(state==='den'){if(edge(1))back();else if(edge(0))choosePet(selection);else if(edge(3)&&canRide(selection))choosePet(selection,true);else if(edge(2))choosePet(-1);else if(edge(12)||edge(13))pickPet(edge(12)?-4:4);else if(edge(14)||edge(15))pickPet(edge(14)?-1:1);else if(dir&&dir!==navDir)pickPet(dir*(abs(lx)>abs(ly)?1:4))}else if(state==='roar'){if(edge(9)||edge(0)||edge(1))finishRoar()}else if(state==='studio'&&(edge(4)||edge(5)||edge(2)||edge(3)||edge(9))){if(edge(9))beginRoar(true);else cycleStudio(edge(4)||edge(2)?-1:1,edge(4)||edge(5))}else if(state==='room'){if(edge(9))pause();else if(edge(8)&&canEnter())visit('room');else{if(edge(0)||edge(1))roll();if(edge(2))ignite();if(edge(3))summon();if(edge(10))toggleRide();if(edge(4)||edge(5))equip(hero.spell+(edge(5)?1:-1));if(!lx&&!ly){lx=+!!b[15]-!!b[14];ly=+!!b[13]-!!b[12]}}}else if(edge(1))back();else if(state==='prepare'){if(edge(9))reset();else if(edge(0))useHall();else if(edge(2))openArmory();else if(edge(3))openDen();else if(edge(8))openMuseum();else if(edge(11))openBook();else if(edge(10))toggleRide();else if(edge(4)||edge(5)||edge(14)||edge(15))cycle(edge(5)||edge(15)?1:-1)}else if(state==='pause'&&edge(9))pause();else if(edge(0))(buttons[focusIndex]&&buttons[focusIndex].fn());else if(edge(12)||edge(14)||dir<0&&dir!==navDir)nav(-1);else if(edge(13)||edge(15)||dir>0&&dir!==navDir)nav(1);prevPad=b;navDir=dir}
function frame(now){pollPad();let dt=min(.05,(now-last)/1000||.016);last=now;while(dt>0){let s=min(dt,1/90);update(s);dt-=s}render();/*PLAY*/requestAnimationFrame(frame)}requestAnimationFrame(frame);

function nativeFrame(data){let packet=JSON.parse(data);nativePad=packet.pad;nativeFocused=packet.focused!==false;for(let e of packet.events){e.preventDefault=function(){};if(e.key)events[e.type](e);else if(e.type==='blur')events.blur();else canvas['on'+e.type](e)}frame(packet.ms);let save='';if(dirty){save=JSON.stringify([memory,high]);dirty=false}let result=[mixMessage(),save,V.style.cursor,state].join('|')+'|'+cmd.join('|');note=0;return result}
function nativeLoad(s){if(s){let p=JSON.parse(s);Object.assign(memory,p[0]);high=p[1];muted=memory.muted;draftRole=memory.role;draftSpell=memory.spell}return backCmd.join('|')}

