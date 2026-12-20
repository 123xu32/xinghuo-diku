module.exports=function patchSceneAtlas(s,edit){
 const e=(a,b)=>s=edit(s,a,b);
 // The boss scenes use the legacy atlas coordinates. Those sprites now live in the appended strip.
 e('const glassPieces=[','const sceneY=y=>y+480;\nconst glassPieces=[');
 e('stamp(p[0],p[1],p[2],p[3],x,y,size,','stamp(p[0],sceneY(p[1]),p[2],p[3],x,y,size,');
 for(const [a,b] of [
  ['5910+104*id','sceneY(5910+104*id)'],
  ['ice?5370:5100','sceneY(ice?5370:5100)'],
  ['tile(0,5100,480,270','tile(0,sceneY(5100),480,270'],
  ['tile(240-r,5640,2*r','tile(240-r,sceneY(5640),2*r'],
  ['tile(0,5640,W,H','tile(0,sceneY(5640),W,H'],
  ['i===3?5712:i===1?5447:5178','sceneY(i===3?5712:i===1?5447:5178)']
 ])e(a,b);
 const backdrop='tile(0,5370,480,270';
 if(s.split(backdrop).length!==3)throw Error('Expected two mirror scenery uses');
 return s.replaceAll(backdrop,'tile(0,sceneY(5370),480,270');
};