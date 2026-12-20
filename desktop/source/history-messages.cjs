const fs=require('fs'),path=require('path'),rl=require('readline');
(async()=>{
for(const [day,id] of [['16','01a27cfa'],['16','01a27efb'],['17','01a28276'],['18','01a28744']]){
 const dir=path.join(process.env.USERPROFILE,'.codex','sessions','2026','12',day);
 const name=fs.readdirSync(dir).find(f=>f.includes(id));
 console.log(day,id);
 let n=0;
 for await(const line of rl.createInterface({input:fs.createReadStream(path.join(dir,name)),crlfDelay:Infinity})){
 const ev=JSON.parse(line),p=ev.payload;
 if(!p)continue;
 if(ev.type==='response_item'&&p.type==='message'&&p.role==='user'){
 const message=p.content.filter(z=>z.type==='input_text').map(z=>z.text).join('\n');
 if(!message.startsWith('<environment_context>')&&!message.startsWith('# AGENTS.md')&&!message.startsWith('<turn_aborted>'))console.log('U'+(++n),message.slice(0,1250));
 }
 if(process.argv[2]&&p.type==='task_complete'&&p.last_agent_message)console.log('A'+n,p.last_agent_message.replace(/<?[A-Za-z]:[\\/][^)>]*/g,'…').slice(0,450));
 }
}
})();
