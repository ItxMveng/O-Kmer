import * as T from 'three';
export function createInterior(kind,furnished=false){const scene=new T.Scene();scene.background=new T.Color('#d7d2c2');scene.add(new T.HemisphereLight('#fff8e6','#8d7860',2.2));const light=new T.DirectionalLight('#fff4d5',2);light.position.set(-4,8,2);scene.add(light);const obstacles=[],stations=[];let showMatchResult;const mats=new Map();const geometry=new T.BoxGeometry(1,1,1);function box(x,y,z,w,h,d,color,solid=false){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.85}));const o=new T.Mesh(geometry,mats.get(color));o.position.set(x,y,z);o.scale.set(w,h,d);scene.add(o);if(solid)obstacles.push({x,z,w,d});return o;}
const station=(id,name,x,z)=>{stations.push({id,name,x,z});const o=new T.Mesh(new T.TorusGeometry(.24,.035,8,24),new T.MeshBasicMaterial({color:'#3c9b68'}));o.rotation.x=-Math.PI/2;o.position.set(x,.035,z);scene.add(o);};
box(0,-.1,0,12,.2,10,'#b7a18a');box(0,1.5,-5,12,3,.18,'#e1c9a1');box(-6,1.5,0,.18,3,10,'#d7c6a8');box(6,1.5,0,.18,3,10,'#d7c6a8');box(-3.5,1.5,5,5,3,.18,'#e1c9a1');box(3.5,1.5,5,5,3,.18,'#e1c9a1');box(0,1,4.95,1.4,2,.1,'#75533c');station('exit','Sortir',0,4);
for(const x of [-3,3]){box(x,1.8,-4.88,2,1.2,.06,'#91b6bf');box(x,1.8,-4.82,.06,1.2,.05,'#eee6d4');box(x,1.8,-4.82,2,.06,.05,'#eee6d4');}
if(kind==='prediction-agency'){
 scene.background.set('#4d4640');
 box(0,.5,-2.8,5.4,1,.75,'#794830',true);
 box(0,2.1,-4.76,3.8,1.3,.14,'#142d27');
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=192;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#153830';ctx.fillRect(0,0,512,192);
 ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillStyle='#f9df97';ctx.fillText('MATCH FICTIF · DIRECT 75′',256,65);
 ctx.font='bold 58px sans-serif';ctx.fillText('1 : 1',256,140);
 const screenTexture=new T.CanvasTexture(canvas);
 showMatchResult=()=>{
  ctx.fillStyle='#153830';ctx.fillRect(0,0,512,192);
  ctx.fillStyle='#f9df97';ctx.font='bold 34px sans-serif';ctx.fillText('MATCH FICTIF · TERMINÉ',256,65);
  ctx.font='bold 58px sans-serif';ctx.fillText('2 : 1',256,140);screenTexture.needsUpdate=true;
 };
 const board=new T.Mesh(new T.PlaneGeometry(3.64,1.14),new T.MeshBasicMaterial({map:screenTexture}));
 board.position.set(0,2.1,-4.67);scene.add(board);
 for(const x of [-3.6,3.6])box(x,.45,1.3,.76,.9,1.4,'#485d46',true);
 station('record','Guichet · voir les choix',0,-1.7);
}else if(kind==='recording-studio'||kind==='recording-yard'){
 const studio=kind==='recording-studio';
 scene.background.set(studio?'#2d2934':'#d7c19a');
 box(-4,1.5,-4.7,2.4,1.6,.15,studio?'#53435d':'#77604b');
 box(4,1.5,-4.7,2.4,1.6,.15,studio?'#53435d':'#77604b');
 box(0,.52,-3.3,studio?3.2:1.55,1.04,.8,studio?'#312735':'#806344',true);
 for(const x of [-2.4,2.4]){
  box(x,1.13,-3.7,.54,.75,.49,'#29282c',true);
  box(x,1.16,-3.43,.31,.31,.04,'#545359');
 }
 for(const x of [-3.6,3.6])for(const z of [-1,1.7]){
  box(x,.49,z,.64,.12,.58,studio?'#574b60':'#3e8156',true);
  box(x,.88,z-.22,.61,.66,.1,studio?'#574b60':'#3e8156');
 }
 box(0,.64,-2.55,.055,1.28,.055,'#282630');
 box(0,1.31,-2.55,.19,.16,.13,'#504c50');
 station('record','Micro · lancer la prise',0,-1.7);
}else if(kind==='home'){
 box(-4,.27,-3.3,1.8,.54,2.4,'#80543b',true);box(-4,.63,-3.3,1.7,.18,2.3,'#e2ddcc');box(-4,.78,-4.12,1.25,.18,.45,'#f1e7d0');station('sleep','Lit · dormir',-2.65,-3.2);station('rest','Se reposer',-2.65,-2.5);
 box(4,.48,-3.8,2.2,.96,.8,'#7b6958',true);box(4,1,-3.8,2.3,.09,.9,'#a4aaa2');box(4,1.06,-3.8,.55,.09,.5,'#546661');station('wash','Bassine · se laver',4,-2.9);
 box(4,.95,1.3,1.6,1.9,.65,'#84623f',true);station('uniform','Armoire · tenue scolaire',4,2.1);
 box(-3,.7,1.5,2,.13,1.1,'#765139',true);for(const x of [-3.8,-2.2])for(const z of [1.1,1.9])box(x,.32,z,.1,.64,.1,'#765139');station('meal','Table · prendre un repas',-3,2.6);station('homework','Table · devoirs',-3,.4);station('chores','Balayer et ranger',0,-2);
 box(1.7,.3,-3.7,1.8,.6,.8,furnished?'#426f57':'#9d876c',true);box(1.7,.75,-4.05,1.8,.7,.25,furnished?'#426f57':'#9d876c');if(furnished){box(1.7,.25,-2.5,1.2,.5,.65,'#73533b',true);box(0,.015,-.5,2.8,.02,1.8,'#8e6246');}station('housing','Épargne et aménagement',1.8,-2);
}else{box(0,1.75,-4.82,5,1.3,.12,'#24453c');box(0,.48,-3.2,2,.96,.75,'#9b7954',true);for(const x of [-3,0,3])for(const z of [-1,1.2,3]){box(x,.72,z,1.6,.12,.65,'#a2835c',true);box(x,.32,z+.55,1.6,.12,.35,'#9e7b54',true);}station('lesson','Participer au cours',0,-2.2);}
return {scene,kind,stations,showMatchResult,obstacles,position:new T.Vector3(kind==='home'?0:1.5,0,3.8),blocked(x,z,r=.22){return Math.abs(x)>5.65-r||Math.abs(z)>4.65-r||obstacles.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);},nearest(){return stations.map(s=>({...s,d:Math.hypot(s.x-this.position.x,s.z-this.position.z)})).filter(s=>s.d<1.35).sort((a,b)=>a.d-b.d)[0];},dispose(){scene.traverse(o=>{if(o.isMesh&&o.geometry!==geometry)o.geometry.dispose();if(o.isMesh&&o.material.isMeshBasicMaterial){o.material.map?.dispose();o.material.dispose();}});geometry.dispose();mats.forEach(m=>m.dispose());}};}
