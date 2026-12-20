let tails=new Set(),bufCache={},samples,group,playGain,voiceNode,duckUntil=0;
let theme=null,retiringTheme=null,musicReady=[],musicWork=[],webTrack=-1,webRun=-1,webThemeStarts=0;
const fadeSeconds=.42;
function unlock(){
 try{
  if(!audio){
   audio=new AudioContext();
   group=audio.createGain();
   let limiter=audio.createDynamicsCompressor();
   limiter.threshold.value=-5;limiter.ratio.value=12;group.connect(limiter);limiter.connect(audio.destination);
   playGain=audio.createGain();playGain.gain.value=.32;playGain.connect(group);
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch(e){}
}
function binaryBank(id){
 let bits=atob(document.getElementById(id).textContent.trim()),out=new Uint8Array(bits.length);
 for(let i=0;i<bits.length;i++)out[i]=bits.charCodeAt(i);
 return out;
}
function buffer(id){
 if(!samples)samples=new Int16Array(binaryBank('mixBank').buffer);
 if(!bufCache[id]){
  let [k,n]=ranges[id],b=audio.createBuffer(1,n,22050),z=b.getChannelData(0);
  for(let i=0;i<n;i++)z[i]=samples[k+i]/32768;
  bufCache[id]=b;
 }
 return bufCache[id];
}
function prepareMusic(i){
 if(musicReady[i]||musicWork[i])return;
 musicWork[i]=true;
 setTimeout(()=>{
  let bytes=binaryBank('music'+i),n=musicFrames[i],pos=0,p=[0,0],ix=[0,0];
  if(bytes.length!==n)throw Error('Incomplete soundtrack '+i);
  let b=audio.createBuffer(2,n,22050),channels=[b.getChannelData(0),b.getChannelData(1)];
  function block(){
   let end=Math.min(n,pos+110250);
   for(;pos<end;pos++){
    let codes=bytes[pos];
    for(let c=0;c<2;c++){
     let code=c?codes>>4:codes&15,s=adpcmStep[ix[c]],d=(s>>3)+((code&4)?s:0)+((code&2)?s>>1:0)+((code&1)?s>>2:0);
     p[c]=Math.max(-32768,Math.min(32767,p[c]+((code&8)?-d:d)));
     ix[c]=Math.max(0,Math.min(88,ix[c]+adpcmIndex[code&7]));
     channels[c][pos]=p[c]/32768;
    }
   }
   if(pos<n)setTimeout(block,0);
   else{musicReady[i]=b;musicWork[i]=false}
  }
  block();
 },0);
}
function selectWebMusic(i,run,now){
 if(!musicReady[i]||theme&&i===webTrack&&run===webRun)return;
 if(retiringTheme){retiringTheme.src.disconnect();retiringTheme.gain.disconnect();retiringTheme=null}
 if(theme){
  const prior=theme;retiringTheme=prior;
  const p=prior.gain.gain;
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);
  else{p.cancelScheduledValues(now);p.setValueAtTime(Math.min(1,(now-prior.start)/fadeSeconds),now)}
  p.linearRampToValueAtTime(0,now+fadeSeconds);
  prior.src.stop(now+fadeSeconds);
  prior.src.onended=()=>{prior.src.disconnect();prior.gain.disconnect();if(retiringTheme===prior)retiringTheme=null};
 }
 let src=audio.createBufferSource(),gain=audio.createGain();
 src.buffer=musicReady[i];src.loop=true;gain.gain.value=0;
 src.connect(gain);gain.connect(playGain);src.start(now);
 gain.gain.setValueAtTime(0,now);
 gain.gain.linearRampToValueAtTime(1,now+(theme?fadeSeconds:.10));
 theme={src,gain,start:now};webTrack=i;webRun=run;webThemeStarts++;
}
function playWeb(){
 let [bg,on,music,run,...m]=mixMessage().split(',');
 if(!audio||audio.state!=='running')return;
 let i=+bg,now=audio.currentTime;
 group.gain.setTargetAtTime(+on,now,.018);
 prepareMusic(i);
 if(musicReady[i]){
  selectWebMusic(i,+run,now);
  if(i<2)prepareMusic(i+1);
 }
 // Muting and voice ducking change gain while the track keeps its playback position.
 for(let id of m){
  if(id==='stopTalk'||id==='stopAll'){
   if(voiceNode){voiceNode.stop();voiceNode=null}
   duckUntil=0;
   if(id==='stopAll'){for(let sound of tails)sound.stop();tails.clear()}
   continue;
  }
  if(!ranges[id])continue;
  let src=audio.createBufferSource(),gain=audio.createGain(),voice=id[0]==='v';src.buffer=buffer(id);
  gain.gain.value=voice?.88:id==='s65'?.64:id==='s13'?.19:id.length===4?.53:id==='s44'?.72:id.length===3&&id[1]==='4'?.57:.42;
  src.connect(gain);gain.connect(group);
  if(voice){if(voiceNode)voiceNode.stop();voiceNode=src;duckUntil=now+src.buffer.duration}
  else{tails.add(src);src.onended=()=>tails.delete(src)}
  src.start();
 }
 playGain.gain.setTargetAtTime(+music?(now<duckUntil?.12:.32):0,now,.04);
}