module.exports = function patchFinale(s,edit){
 const e=(a,b)=>{s=edit(s,a,b)};
 e('let reel=null,program=0;',`let reel=null,program=0,finalRevealAt=-1;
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
}`);
 e("else{switchTo('win');speak(hero.role,6,4,true);soon(10,8,3.1,2)}",
   "else{switchTo('win');finalRevealAt=t;speak(hero.role,6,4,true);soon(10,8,3.1,2)}");
 e('function skipAct(){if(reel&&reel.q>.24)finishAct()}',
   `function skipAct(){
 if(!reel||reel.q<=.24)return;
 if(reel.k!==3){finishAct();return}
 if(reel.skipAt===undefined&&reel.q<reel.duration-.43)reel.skipAt=reel.q
}`);
 e('if(reel.q>=reel.duration)finishAct()', 'if(reel.q>=reel.duration||reel.skipAt!==undefined&&reel.q>=reel.skipAt+.24)finishAct()');
 e(" let k=reel.k,q=reel.q,a=acts[k],c=k%2?cyan:gold;", ` let k=reel.k,q=reel.q,a=acts[k],c=k%2?cyan:gold,fade=k===3?finalFadeOut():0;
 if(fade>=1){showFinalCurtain(1);return}`);
 e(" if(q>reel.duration-.28)rect(0,0,480,270,tintCut('#07091b',easeCut(q,reel.duration-.28,.28)));",
   " if(k===3)showFinalCurtain(fade);else if(q>reel.duration-.28)rect(0,0,480,270,tintCut('#07091b',easeCut(q,reel.duration-.28,.28)));");
 e("function switchTo(s){if(s==='home')", "function switchTo(s){if(state==='win'&&s!=='win')finalRevealAt=-1;if(s==='home')");
 e(" if(!host)prep();tile(0,0,480,270,0,0);", " if(!host)prep();rect(0,0,W,H,'#081424');tile(0,0,480,270,0,0);");
 e("else renderRoom();if(state!=='room'&&state!=='home')", "else if(state==='win'&&room===7)finalResultBackdrop();else renderRoom();if(state!=='room'&&state!=='home')");
 e("function overlay(){",`function finalResultBackdrop(){
 rect(0,0,W,H,finalFadeColor);
 tile(0,5640,W,H,0,0)
}
function overlay(){`);
 e("V.style.cursor=navMode?'none':buttons.some", "showFinalCurtain(finalReveal());V.style.cursor=navMode?'none':buttons.some");
 e("e.preventDefault();navMode=false;V.setPointerCapture(e.pointerId);",
   "e.preventDefault();if(finalReveal()>0)return;navMode=false;V.setPointerCapture(e.pointerId);");
 e("if(e.repeat)return;keys[k]=true;", "if(e.repeat||finalReveal()>0)return;keys[k]=true;");
 e("if(state==='film'){if(edge(0)||edge(1)||edge(9))skipAct()}",
   "if(finalReveal()>0){prevPad=b;navDir=dir;return}if(state==='film'){if(edge(0)||edge(1)||edge(9))skipAct()}");
 return s;
};
