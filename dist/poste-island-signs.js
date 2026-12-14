import * as T from 'three';
import {inMappedGarden} from './poste-garden.js';

const islandId='221836650',anchor=[32.9,-76.3],yaw=.77;
export const POSTE_SIGN_PLATES=Object.freeze([
 Object.freeze({label:'AMBASSADE DE FRANCE',direction:-1,y:3.72,w:1.75,fade:true}),
 Object.freeze({label:'P. T. T.',direction:-1,y:3.36,w:1.73}),
 Object.freeze({label:'CENTRE COMMERCIAL',direction:1,y:2.79,w:1.89})
]);

// The 27 Nov 2026 close view shows the Mairie plate almost edge-on;
// the oblique view reads both green plates on the same post.
export const POSTE_GREEN_PLATES=Object.freeze([
 Object.freeze({label:'MAIRIE',y:3.065,w:1.75,turn:-1.17,point:true}),
 Object.freeze({label:'MINISTERE',y:2.46,w:1.63,turn:-.53,point:false})
]);

export function posteIslandSignPlan(world,areas,occupied=[]){
 const island=(areas||[]).filter(a=>String(a.id)===islandId);
 if(!island.length)return null;
 const right=[Math.cos(yaw),-Math.sin(yaw)];
 const clear=(x,z)=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk&&
  !world.blocked(x,z,.25)&&!occupied.some(o=>Math.hypot(o.x-x,o.z-z)<2);
 // The photos locate the group by the island tip, not to the metre.
 // Limit the fallback to that tip; never place it on an adjacent island.
 for(const [a,b] of [[0,0],[.5,-.4],[-.5,-.4],[0,-1.2],[1,-.8],[-1,-1.4],[.6,-2.1],[-.6,-2.1],[0,-2.8]]){
  const x=anchor[0]+a,z=anchor[1]+b,dx=x-.77*right[0],dz=z-.77*right[1];
  if([[x,z],[dx,dz]].every(([px,pz])=>[[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]]
   .every(([u,v])=>inMappedGarden(px+u,pz+v,island)&&clear(px+u,pz+v)))&&
   [-1.23,-.6,0,.6,1.23].every(t=>!world.roadSurfaceAt(x+t*right[0],z+t*right[1])))
   return {x,z,dx,dz,yaw};
 }
 return null;
}

export function posteIslandSignCamera(world,p){
 if(!p)return null;
 for(const [x,z] of [[53,-60],[49,-53],[63,-71],[64,-83],[66,-90],[42,-50],[64,-50]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))
   return {x,z,eye:1.78,targetX:p.x,targetZ:p.z,rise:2.75,fov:33};
 }
 return null;
}

function photoTexture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture;
}
export function addPosteIslandSigns(scene,world,plan,{green=true}={}){
 if(!plan)return;
 const root=new T.Group();root.name='Poste Centrale : plaques directionnelles de l’îlot';scene.add(root);
 const support=new T.MeshStandardMaterial({color:'#827f76',roughness:.89});
 const light=new T.MeshStandardMaterial({color:'#d2cfc0',roughness:.92});
 const back=new T.MeshStandardMaterial({color:'#72746e',roughness:.91});
 const rod=(g,y,h,r,mat)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,10),mat);m.position.y=y;g.add(m);};
 const at=(x,z)=>{const g=new T.Group();g.rotation.y=plan.yaw;g.position.set(x,world.groundY(x,z)+.11,z);root.add(g);return g;};
 const way=at(plan.x,plan.z),direction=at(plan.dx,plan.dz);
 const plinth=new T.Mesh(new T.BoxGeometry(.83,.23,.69),light);plinth.position.y=.115;way.add(plinth);
 rod(way,2,4,.055,light);rod(direction,1.22,2.44,.035,support);
 for(const {label,direction:dir,y,w,fade} of POSTE_SIGN_PLATES){
  const h=.247,end=dir>0?[[0,0],[238,0],[256,32],[238,64],[0,64]]:[[18,0],[256,0],[256,64],[18,64],[0,32]];
  const map=photoTexture(768,192,c=>{
   c.scale(3,3);c.beginPath();end.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
   c.fillStyle=fade?'#c4bcb0':'#dedbd0';c.fill();c.lineWidth=8;c.strokeStyle='#4e4e48';c.stroke();
   c.font='bold 24px sans-serif';c.textBaseline='middle';c.textAlign=dir<0?'right':'left';c.fillStyle=fade?'#57534e':'#262829';
   c.fillText(label,dir<0?235:16,34,213);
  });
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,alphaTest:.45,roughness:.92}));
  o.position.set(dir*.23,y,.066);way.add(o);
  const shape=new T.Shape(end.map(([x,y])=>new T.Vector2(w*(x/256-.5),h*(.5-y/64))));
  const plate=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false}),back);
  plate.position.set(dir*.23,y,.019);way.add(plate);
 }
 if(green)for(const {label,y,w,turn,point} of POSTE_GREEN_PLATES){
  const h=.242;
  const outline=point?[[0,0],[234,0],[256,32],[234,64],[0,64]]:[[0,5],[251,5],[256,13],[256,51],[251,59],[0,59]];
  const mount=new T.Group();mount.rotation.y=turn;mount.position.y=y;way.add(mount);
  const mark=photoTexture(768,192,c=>{
   c.scale(3,3);c.beginPath();outline.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
   c.fillStyle='#135458';c.fill();c.strokeStyle='#c1c2a9';c.lineWidth=7;c.stroke();
   c.textAlign='left';c.textBaseline='middle';c.font='bold 27px sans-serif';c.fillStyle='#e2e4d4';c.fillText(label,19,33,204);
  });
  const mat=new T.MeshStandardMaterial({map:mark,alphaTest:.47,roughness:.89});
  const body=new T.Shape(outline.map(([x,y])=>new T.Vector2(w*(x/256-.5),h*(.5-y/64))));
  const plate=new T.Mesh(new T.ExtrudeGeometry(body,{depth:.085,bevelEnabled:false}),light);
  plate.position.set(.13,0,-.045);mount.add(plate);
  const o=new T.Mesh(new T.PlaneGeometry(w,h),mat);o.position.set(.13,0,.043);mount.add(o);
 }
 const circle=new T.Mesh(new T.CylinderGeometry(.31,.31,.043,28),back);circle.rotation.x=Math.PI/2;circle.position.y=2.42;direction.add(circle);
 const map=photoTexture(256,256,c=>{
  c.beginPath();c.arc(128,128,127,0,Math.PI*2);c.fillStyle='#dededc';c.fill();
  c.beginPath();c.arc(128,128,115,0,Math.PI*2);c.fillStyle='#184a9d';c.fill();
  c.beginPath();c.moveTo(52,115);c.lineTo(159,115);c.lineTo(124,79);c.lineTo(145,66);c.lineTo(211,128);c.lineTo(145,190);c.lineTo(124,177);c.lineTo(159,141);c.lineTo(52,141);c.closePath();c.fillStyle='#f9f8f2';c.fill();
 });
 const arrow=new T.Mesh(new T.PlaneGeometry(.61,.61),new T.MeshStandardMaterial({map,alphaTest:.45,roughness:.85}));
 arrow.position.set(0,2.42,.024);direction.add(arrow);
 return root;
}
