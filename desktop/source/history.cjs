const fs=require('fs'),path=require('path'),rl=require('readline');
(async()=>{
for(const [day,id] of [['16','01a27cfa'],['16','01a27efb'],['17','01a28276'],['18','01a28744']]){
 const dir=path.join(process.env.USERPROFILE,'.codex','sessions','2026','12',day);
 const name=fs.readdirSync(dir).find(f=>f.includes(id));
 console.log(day,id);
 let n=0;
 for await(const line of rl.createInterface({input:fs.createReadStream(path.join(dir,name)),crlfDelay:Infinity})){
 if(!line.includes('"event_msg"'))continue;
 const ev=JSON.parse(line),p=ev.payload;
 if(p.type==='user_message')console.log('U'+(++n),p.message.slice(0,1400));
 if(p.type==='agent_message'&&p.phase==='final_answer')console.log('A'+n,p.message.replace(/<?[A-Za-z]:[\\/][^)>]*/g,'…').slice(0,520));
 }
}
})();
