import {addMillPaving} from './poste-paving.js';
import {addMillRightEdge} from './poste-moulin-edge.js';
import * as T from 'three';
import {addMoulinFront, moulinFacadePlan, MOULIN_GREEN} from './poste-moulin.js';
import {RIGHT_WING} from './poste-facades.js';

export const POSTE_SHOPS=Object.freeze({
 [RIGHT_WING.bakery]:{label:'LE MOULIN DE FRANCE',trim:'#873e30',awning:'#b46946',type:'breakfast'},
 [RIGHT_WING.pharmacy]:{label:'PHARMACIE DU 20 MAI',trim:'#285b50',awning:'#4b7764',type:'pharmacy'}
});

export function shopApron(entry,world,{span=4,siteOffset=0}={}){
 const {x,z,nx,nz}=entry;
 const at=(u,d)=>({x:x+nz*u+nx*d,z:z-nx*u+nz*d});
 const clear=(q,r=.32)=>!world.blocked(q.x,q.z,r)&&!world.roadSurfaceAt(q.x,q.z);
 const n=Math.ceil(span/.8),across=Array.from({length:2*n+1},(_,i)=>(i-n)*span/n);
 const depths=[.75,1.15,1.65,2.25,2.9];
 const cells=[];
 for(let j=1;j<depths.length;j++)for(let i=1;i<across.length;i++){
  const xs=[across[i-1],across[i]],ds=[depths[j-1],depths[j]];
  const quad=[at(xs[0],ds[0]),at(xs[1],ds[0]),at(xs[1],ds[1]),at(xs[0],ds[1])];
  if([...quad,at((xs[0]+xs[1])/2,(ds[0]+ds[1])/2)].every(p=>clear(p,.10)))cells.push({quad,outer:j===depths.length-1});
 }
 const site=[2.5,2.05,3,1.55].map(d=>at(siteOffset,d)).find(p=>clear(p,.42))??null;
 return {cells,site};
}
export function frontageCamera(world,entry){
 const {x,z,nx,nz}=entry;
 for(const d of [23,19,15,12])for(const l of [-6,6,-3,3,0]){
  const a=x+nx*d+nz*l,b=z+nz*d-nx*l;
  if(!world.blocked(a,b,.55)&&!world.roadSurfaceAt(a,b))return {x:a,z:b,eye:1.75,targetX:x,targetZ:z,rise:3.0,fov:56};
 }
 return null;
}
export function moulinPhotoCamera(world,entry){
 const {x,z,nx,nz}=entry;
 // Angle oblique depuis la gauche, comme sur le cliché Ayila’a.
 for(const d of [5.4,6.6,8.0,9.5])for(const u of [-8.7,-9.6,-7.7,-10.7]){
  const a=x+nx*d+nz*u,b=z+nz*d-nx*u;
  if(!world.blocked(a,b,.38)&&!world.roadSurfaceAt(a,b))
   return {x:a,z:b,eye:1.68,targetX:x-2.1*nz,targetZ:z+2.1*nx,rise:2.44,fov:57};
 }
 return null;
}
export function addPosteShopfronts(scene,world,enabled=true,moulin=true,paving=true,millDetails=true,plantDetail=true,rightEdge=true){
 const root=new T.Group();scene.add(root);
 const unit=new T.BoxGeometry(1,1,1),mats=new Map(),sites=[];
 let count=0,cells=0,frame=null,closeFrame=null,mill=null,pavement=null,edge=null;
 const mat=(color)=>{if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.83,side:T.DoubleSide}));return mats.get(color);};
 function box(parent,x,y,z,w,h,d,m){
  const o=new T.Mesh(unit,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o;
 }
 function sign(g,name,color){
  const art=document.createElement('canvas');art.width=640;art.height=96;
  const c=art.getContext('2d');c.fillStyle=color;c.fillRect(0,0,640,96);
  c.strokeStyle='#e6d3ad';c.lineWidth=3;c.strokeRect(12,10,616,76);
  c.fillStyle='#ffedcd';c.textAlign='center';c.textBaseline='middle';c.font='bold 43px sans-serif';c.fillText(name,320,48,598);
  const texture=new T.CanvasTexture(art);texture.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(7.5,.74),new T.MeshStandardMaterial({map:texture,roughness:.8}));
  face.position.set(0,3.55,.235);g.add(face);
 }
 for(const [id,style] of Object.entries(POSTE_SHOPS)){
  const b=world.buildings.find(o=>String(o.id)===id),e=b?.entry;
  if(!e)continue;
  if(id===RIGHT_WING.bakery){frame=frontageCamera(world,e);closeFrame=moulinPhotoCamera(world,e);}
  if(!enabled)continue;
  const g=new T.Group(),base=Math.min(b.baseY,world.surfaceY(e.x,e.z)+.42);
  g.position.set(e.x,base,e.z);g.rotation.y=Math.atan2(e.nx,e.nz);root.add(g);count++;
  const exact=id===RIGHT_WING.bakery&&moulin;
  const plan=exact?moulinFacadePlan():null;
  const q=shopApron(e,world,exact?{span:plan.width/2,siteOffset:plan.door.x}:{});
  if(exact){
   mill=addMoulinFront(g,box,mat,world,e,q,plan,millDetails,plantDetail,rightEdge);
   if(rightEdge)edge=addMillRightEdge(root,g,world,e,q.site,box,mat,mat(MOULIN_GREEN),mat('#383332'),paving);
  }
  else{
  box(g,0,1.85,.13,8.0,3.7,.16,mat('#b9a688'));
  box(g,0,1.35,.235,1.43,2.69,.06,mat('#253a3a'));
  box(g,.16,1.35,.278,.05,2.62,.025,mat('#b3aa92'));
  box(g,.53,1.20,.289,.055,.34,.038,mat('#beab7d'));
  for(const a of [-2.57,2.57]){
   box(g,a,1.62,.235,3.06,2.17,.06,mat(style.trim));
   box(g,a,1.63,.285,2.88,1.93,.035,mat('#426464'));
   const show=new T.MeshStandardMaterial({color: style.type==='breakfast'?'#ab8661':'#729e89',emissive:'#5c4321',emissiveIntensity:.13,roughness:.72});
   box(g,a,1.37,.308,2.73,1.21,.016,show);
   for(const shelf of [1.01,1.51,1.99])box(g,a,shelf,.319,2.72,.035,.01,mat('#655c49'));
   for(let j=0;j<7;j++){
    const u=a-1.10+j*.36;
    box(g,u,1.14+(j%2)*.10,.346,.17,.23,.016,mat(style.type==='breakfast'?['#c2915f','#c6a37a','#e3c696'][j%3]:['#c8d0ae','#d0bfa5','#dce0be'][j%3]));
   }
   for(const k of [-.61,.61])box(g,a+k,1.62,.355,.043,1.92,.025,mat('#9f9e84'));
  }
  for(const u of [-4.02,-.82,.82,4.02])box(g,u,1.65,.23,.15,3.30,.15,mat(style.trim));
  for(let i=0;i<14;i++){
   const cover=box(g,(i-6.5)*.568,3.15,.88,.57,.082,1.45,mat(i%2?style.awning:'#e0d0a6'));
   cover.rotation.x=.18;
  }
  box(g,0,3.01,1.59,8,.13,.09,mat(style.trim));
  sign(g,style.label,style.trim);
  }
  if(exact&&paving)pavement=addMillPaving(root,world,e);
  const vertices=[[],[]];
  if(!pavement||!exact)for(const {quad,outer} of q.cells)for(const k of [0,2,1,0,3,2]){
   const p=quad[k];vertices[+outer].push(p.x,world.surfaceY(p.x,p.z)+.029,p.z);
  }
  for(const [i,v] of vertices.entries())if(v.length){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,mat(exact?(i?'#97816c':'#ad8e71'):(i?'#9e7e63':'#b5a48d')));mesh.receiveShadow=true;root.add(mesh);
  }
  cells+=q.cells.length;
  if(q.site&&style.type==='breakfast')sites.push({...q.site,id:'poste-boulangerie',kind:'shop',type:style.type,name:'Le Moulin de France · commerce simulé'});
 }
 return {count,cells,sites,frame,closeFrame,mill,pavement,edge,blocked:(x,z,r=.35)=>(mill?.planting.some(p=>Math.hypot(x-p.x,z-p.z)<r+.36)??false)||!!(edge?.umbrella&&Math.hypot(x-edge.umbrella.x,z-edge.umbrella.z)<r+.22)};
}
