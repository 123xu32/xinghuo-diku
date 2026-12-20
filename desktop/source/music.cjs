const fs=require('node:fs');
const {step,indexDelta}=require('./music-codec.cjs');
const effects=JSON.parse(fs.readFileSync('work/effects.json','utf8'));
const tracks=['地牢锋鸣破夜声 · 摇滚','烽火曲 · 电子 (1)','烽火曲 · 电子'];
const stats=JSON.parse(fs.readFileSync('work/music-stats.json','utf8'));
function patch(s,edit,native){
 const e=(a,b)=>s=edit(s,a,b);
 const a=s.indexOf('const titles='),b=s.indexOf('\n',a);
 e(s.slice(a,b),'const titles='+JSON.stringify(tracks)+';\nlet runTrack=0,runNumber=0;');
 e("titles[audioFrom==='home'?8:trackID()]","titles[trackID()]");
 const m=s.indexOf('function trackID()'),n=s.indexOf('function openStudio()',m);
 e(s.slice(m,n),
 "function trackID(){return runTrack}\nfunction mixMessage(){\n"+
 " let out=[trackID(),muted?0:1,memory.music!==false?1:0,runTrack?runNumber:0].concat(soundEvents).join(',');soundEvents=[];return out\n}\n");
 e("if(s==='home')cutSpeech(true);","if(s==='home'||s==='prepare')runTrack=0;if(s==='home')cutSpeech(true);");
 e("function reset(){memory.role","function reset(){runTrack=1;runNumber++;memory.role");
 e("function startRoom(){switchTo('room');","function startRoom(){if(room===0&&!runTrack){runTrack=1;runNumber++}else if(room>5)runTrack=2;else if(!runTrack){runTrack=1;runNumber++}switchTo('room');");
 e("if(state!=='room'||!arena())return;","if(state!=='room'||!arena())return;\n runTrack=2;");
 if(!native){
  const x=s.indexOf('let tails=new Set();const ranges='),y=s.indexOf("addEventListener('pointerdown',unlock,true);",x);
  if(x<0||y<0)throw Error('Missing browser audio');
  e(s.slice(x,y),"const ranges="+JSON.stringify(effects)+";\nconst musicFrames="+JSON.stringify(stats.map(t=>t.frames))+";\n"+
   "const adpcmStep="+JSON.stringify(step)+",adpcmIndex="+JSON.stringify(indexDelta)+";\n"+fs.readFileSync('work/music-web.js','utf8')+"\n");
  e("navMode=true;audio?.resume()}","navMode=true;if(!audio)unlock();else if(audio.state==='suspended')audio.resume()}");
 }
 return s;
}
function embed(html){
 const marker=/<script type="application\/octet-stream" id="mixBank">[^<]+<\/script>/;
 if(!marker.test(html))throw Error('Missing web bank');
 let tag=(id,f)=>'<script type="application/octet-stream" id="'+id+'">'+fs.readFileSync(f).toString('base64')+'</script>';
 return html.replace(marker,()=>tag('mixBank','work/effects.bin')+stats.map((t,i)=>tag('music'+i,'work/music'+i+'.bin')).join(''));
}
module.exports={patch,embed};