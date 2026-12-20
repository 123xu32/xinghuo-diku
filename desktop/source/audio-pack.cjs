const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('../../../2026-12-16/new-chat-2/work/node_modules/playwright-core');
const {step,indexDelta}=require('./music-codec.cjs');
const names=['《地牢锋鸣破夜声》只想睡觉-摇滚.mp3','《烽火曲》只想睡觉-电子 (1).mp3','《烽火曲》只想睡觉-电子.mp3'];
const rate=22050;
function encode(raw){
 const n=raw.length/4, out=Buffer.alloc(n), power=[];
 let peak=0;
 for(let i=0,sum=0;i<n;i++){
  for(let c=0;c<2;c++){const v=raw.readInt16LE(i*4+c*2);sum+=v*v;peak=Math.max(peak,Math.abs(v));}
  if(i%8820===8819){power.push(sum/(8820*2));sum=0;}
 }
 const active=power.filter(v=>v>Math.max(...power)*.02);
 const rms=Math.sqrt(active.reduce((a,b)=>a+b,0)/active.length);
 if(!rms||!peak)throw Error('Silent music');
 const gain=Math.min(.132*32768/rms,.92*32767/peak);
 let pred=[0,0],ix=[0,0],err2=0;
 for(let i=0;i<n;i++)for(let c=0;c<2;c++){
  // Taper the loop boundary by 35 ms so the end cannot click.
  const v=raw.readInt16LE(i*4+c*2)*gain*Math.min(1,i/772,(n-1-i)/772);
  let d=v-pred[c],s=step[ix[c]],code=d<0?8:0,delta=s>>3;
  d=Math.abs(d);
  for(let bit=4;bit>0;bit>>=1,s>>=1)if(d>=s){code|=bit;d-=s;delta+=s;}
  pred[c]=Math.max(-32768,Math.min(32767,pred[c]+(code&8?-delta:delta)));
  ix[c]=Math.max(0,Math.min(88,ix[c]+indexDelta[code&7]));
  out[i]|=code<<(c*4);err2+=(pred[c]-v)**2;
 }
 return {out, stats:{seconds:n/rate, rmsDb:20*Math.log10(rms*gain/32768),peakDb:20*Math.log10(peak*gain/32768),codecErrorDb:10*Math.log10(err2/(2*n*32768**2)),frames:n}};
}
(async()=>{
 const folder=process.argv[2]||'D:/download';
 // Only existing effects and voices are copied from the previous shared sound bank.
 const prev=path.resolve('../../2026-12-17/8-0/work');
 const legacy=fs.readFileSync(path.join(prev,'flow.bin')),ranges=JSON.parse(fs.readFileSync(path.join(prev,'flow.json'),'utf8'));
 const index={},parts=[];
 let offset=0;
 for(const [key,[start,len]] of Object.entries(ranges)){
  if(key.startsWith('bg'))continue;
  index[key]=[offset,len];offset+=len;parts.push(legacy.subarray(2*start,2*(start+len)));
 }
 fs.writeFileSync('work/effects.bin',Buffer.concat(parts));fs.writeFileSync('work/effects.json',JSON.stringify(index));
 const edge=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--disable-gpu']});
 try{
  const page=await edge.newPage(), stats=[];
  for(let j=0;j<names.length;j++){
   const src=fs.readFileSync(path.join(folder,names[j])).toString('base64');
   const pcm=await page.evaluate(async ({src,rate})=>{
    const input=Uint8Array.from(atob(src),c=>c.charCodeAt(0));
    const ctx=new OfflineAudioContext(2,1,rate),b=await ctx.decodeAudioData(input.buffer);
    const a=b.getChannelData(0),r=b.getChannelData(Math.min(1,b.numberOfChannels-1)),pcm=new Int16Array(2*b.length);
    for(let i=0;i<b.length;i++){pcm[2*i]=Math.max(-32768,Math.min(32767,Math.round(a[i]*32768)));pcm[2*i+1]=Math.max(-32768,Math.min(32767,Math.round(r[i]*32768)));}
    const view=new Uint8Array(pcm.buffer), parts=[];
    for(let i=0;i<view.length;i+=16384)parts.push(String.fromCharCode(...view.subarray(i,i+16384)));
    return btoa(parts.join(''));
   },{src,rate});
   const {out,stats:row}=encode(Buffer.from(pcm,'base64'));
   fs.writeFileSync('work/music'+j+'.bin',out);
   stats.push({file:names[j],...row});
  }
  fs.writeFileSync('work/music-stats.json',JSON.stringify(stats,null,2));
  console.log(stats);
 }finally{await edge.close();}
})().catch(e=>{console.error(e);process.exitCode=1});