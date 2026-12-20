const fs = require('node:fs'), path = require('node:path');
const old = path.resolve('../../2026-12-17/8-0');
const patchFinale = require('./finale.cjs');
const patchSceneAtlas = require('./scene-atlas.cjs');
const music=require('./music.cjs');
require('node:child_process').execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File','work/atlas.ps1'],{stdio:'inherit'});
const from = name => fs.readFileSync(path.join(old,'work',name),'utf8');
function edit(s,a,b){if(s.split(a).length!==2)throw Error('expected one match: '+a.slice(0,150));return s.replace(a,()=>b);}
function game(s,native){
 s=edit(s,'prevPad=[],nativePad=null,navDir=0','prevPad=[],nativePad=null,navDir=0,padId=null,padNeedsRelease=false,padFocused=true');
 const finder = native ? "let p;try{p=Array.from([]||[]).find(z=>z&&z.connected&&z.mapping==='standard')}catch(err){}p=p||nativePad;" :
 "let p;try{let all=Array.from(navigator.getGamepads?.()||[]);p=all.find(z=>z?.connected&&z.mapping==='standard'&&'web:'+z.index===padId)||all.find(z=>z?.connected&&z.mapping==='standard')}catch{}p=p||nativePad;";
 const previous=native?finder:"let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(z=>z?.connected&&z.mapping==='standard')}catch{}p=p||nativePad;";
 s=edit(s,"guardPad=false;"+previous,"guardPad=false;"+(native?'let p=nativePad;':finder)+"let focused=document.hasFocus();if(!focused){padFocused=false;lx=ly=rx=ry=0;padFire=false;return}let regained=!padFocused;padFocused=true;");
 s=edit(s,'connected=false;prevPad=[];lx=ly=rx=ry=0;padFire=false;return}connected=true;',
 'if(connected)padNeedsRelease=true;connected=false;padId=null;prevPad=[];navDir=0;lx=ly=rx=ry=0;padFire=false;return}let id='+(native?"p.id||'native'":"(typeof p.index==='number'?'web:'+p.index:p.id)||'native'")+';if(regained||(padId!==null&&padId!==id)||padNeedsRelease){padNeedsRelease=true}padId=id;connected=true;');
 s=edit(s,native?'if(!document.hasFocus()){prevPad=b;return}if(dir||rx||ry||b.some(Boolean)){navMode=true;void 0}':'if(!document.hasFocus()){prevPad=b;return}if(dir||rx||ry||b.some(Boolean)){navMode=true;audio?.resume()}',
 'if(padNeedsRelease){padNeedsRelease=!!(lx||ly||rx||ry||b.some(Boolean));prevPad=b;navDir=dir;lx=ly=rx=ry=0;guardPad=padFire=false;return}if(lx||ly||rx||ry||b.some(Boolean)){navMode=true;'+(native?'void 0':'audio?.resume()')+'}');
 if(native){
  s=edit(s,'hasFocus:function(){return true}', 'hasFocus:function(){return nativeFocused}');
  s=edit(s,'var canvas={','var nativeFocused=true;var canvas={');
  s=edit(s,'nativePad=packet.pad;','nativePad=packet.pad;nativeFocused=packet.focused!==false;');
 }
 s=edit(s,"addEventListener('blur',()=>{","addEventListener('blur',()=>{padFocused=false;");
 s=music.patch(patchSceneAtlas(patchFinale(s,edit),edit),edit,native);
 new Function(s);return s;
}
fs.writeFileSync('work/flow.js',game(from('flow.js'),true));
const base='星火地窟-金灯迷城-8.0.10';
const html=fs.readFileSync(path.join('work','8.0.10-before-controller',base+'.html'),'utf8');
const start=html.indexOf('<script>')+8,end=html.indexOf('</script>',start);
fs.writeFileSync('work/gamepad.html',music.embed((html.slice(0,start)+game(html.slice(start,end),false)+html.slice(end)).replace(/id="atlas" src="data:image\/png;base64,[^"]+"/,()=> 'id="atlas" src="data:image/png;base64,'+fs.readFileSync('work/release-atlas.png').toString('base64')+'"')));
let cs=from('Flow.cs');
cs=edit(cs,'[assembly:AssemblyVersion("8.0.10.0")]','[assembly:AssemblyVersion("8.0.10.3")]\n[assembly:AssemblyFileVersion("8.0.10.3")]');
const first=cs.indexOf(' [StructLayout(LayoutKind.Sequential)]struct PadState'),last=cs.indexOf(' Vault(){',first);
if(first<0||last<0)throw Error('native patch location');
cs=cs.slice(0,first)+' readonly Controllers controllers=new Controllers();\n object ReadPad(){return controllers.Read();}\n'+cs.slice(last);
cs=edit(cs,'ms=ms,pad=pad,events=events','ms=ms,pad=pad,focused=test||active&&WindowState!=FormWindowState.Minimized,events=events');
cs=edit(cs,'+WeaponChecks()+FlowChecks();File.WriteAllText','+WeaponChecks()+FlowChecks()+ControllerChecks();File.WriteAllText');
cs=edit(cs,' string MoreTests(){',fs.readFileSync('work/ControllerChecks.txt','utf8')+'\n string MoreTests(){');
cs=edit(cs,' Step(n+=16,null);js.Eval("for(let i=0;i<585;i++)update(.01);if(state!==\'win\'||memory.echoes!==echoBefore+1)throw Error(\'win\');");',
 " js.Eval(\"reel.q=5.66\");Step(n+=16,null);\n if(state!=\"film\"||buf.GetPixel(0,0).ToArgb()!=unchecked((int)0xff07091b)||buf.GetPixel(720,405).ToArgb()!=unchecked((int)0xff07091b))throw new Exception(\"Finale did not fade to solid color\");\n js.Eval(\"for(let i=0;i<22;i++)update(.01);if(state!=='win'||memory.echoes!==echoBefore+1||reel!==null||finalReveal()<=0)throw Error('win');\");\n events.Add(new {type=\"keydown\",key=\"Escape\"});Step(n+=16,null);if(state!=\"win\")throw new Exception(\"Input reached the hall through the victory fade\");\n js.Eval(\"for(let i=0;i<34;i++)update(.01);if(finalReveal()!==0)throw Error('reveal');\");Step(n+=16,null);\n events.Add(new {type=\"pointerdown\",pointerId=1,pointerType=\"mouse\",button=0,clientX=240,clientY=214});Step(n+=16,null);if(state!=\"prepare\")throw new Exception(\"Victory return did not open the hall\");");
cs=edit(cs,' js.Eval("reel.q=5.66");Step(n+=16,null);',` js.Eval("reel.q=2.40");Step(n+=16,null);
 buf.Save(Path.Combine(local,"finale-fixed.png"));
 js.Eval("reel.q=5.66");Step(n+=16,null);`);
cs=edit(cs,'bus.Push(active?a[0]:"-1,0,1");','bus.Push(a[0]);');
cs=edit(cs,' string MoreTests(){',fs.readFileSync('work/MusicFlowChecks.txt','utf8')+'\n string MoreTests(){');
cs=edit(cs,'+ControllerChecks();File.WriteAllText','+ControllerChecks()+MusicFlowChecks();File.WriteAllText');
cs=edit(cs,'if(smoke&&clock.ElapsedMilliseconds>900){File.WriteAllText(Path.Combine(local,"window.txt"),Text+" "+state+" loaded="+js.Eval("memory.bond")+" "+bus.Status());Close();return;}',`if(smoke&&clock.ElapsedMilliseconds>400&&state=="home"){events.Add(new {type="keydown",key="Enter"});}
    else if(smoke&&clock.ElapsedMilliseconds>650&&state=="prepare"){events.Add(new {type="keydown",key="Enter"});}
    if(smoke&&clock.ElapsedMilliseconds>1300){
     string audioStatus=bus.Status();
     if(state!="room"||!audioStatus.StartsWith("waveOut=True music=1 frames=")||audioStatus.EndsWith("frames=0"))throw new Exception("Desktop audio smoke "+state+" "+audioStatus);
     File.WriteAllText(Path.Combine(local,"window.txt"),Text+" "+state+" loaded="+js.Eval("memory.bond")+" "+audioStatus);Close();return;
    }`);
fs.writeFileSync('work/Flow.cs',cs);
