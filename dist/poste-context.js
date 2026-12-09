import * as T from 'three';
import {growPosteFoliage} from './poste-foliage.js';
import {POSTE_PILOT} from './poste-pilot.js';

export const BLUE_BILLBOARD=Object.freeze({
 x:-72,z:-105,w:27,h:6,y:6.1,name:'UN POINT',line:'C’EST BLUE',color:'#20518b',ink:'#f6efdb',angle:1.75
});
const kiosks=[[-62,-111],[-69,-127],[-30,-152]];
const hills=[[-218,-23],[-245,15],[-272,44],[-305,78],[-335,49],[-358,84]];

const gap=(x,z,p)=>Math.hypot(x-p.x,z-p.z);
export function planPosteContext(world,protectedSites=[]){
 const pointClear=(x,z,r)=>!world.blocked(x,z,r)&&!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk;
 const result={kiosks:[],trees:[]};
 function select(anchor,clear){
  const [tx,tz]=anchor;
  const choices=[[tx,tz],...[3,6,9,13,18].flatMap(d=>Array.from({length:10},(_,i)=>[tx+d*Math.cos(i*Math.PI/5),tz+d*Math.sin(i*Math.PI/5)]))];
  return choices.find(([x,z])=>clear(x,z)&&!protectedSites.some(p=>gap(x,z,p)<4));
 }
 for(const [i,p] of kiosks.entries()){
  const w=i===0?5.3:3.75,d=i===0?2.45:2.0;
  const q=select(p,(x,z)=>!result.kiosks.some(p=>gap(x,z,p)<6)&&
   [-w/2,0,w/2].every(dx=>[-d/2,0,d/2].every(dz=>pointClear(x+dx,z+dz,.42))));
  if(q)result.kiosks.push({x:q[0],z:q[1],w,d,i});
 }
 for(const [i,p] of hills.entries()){
  const q=select(p,(x,z)=>pointClear(x,z,.85)&&!result.trees.some(p=>gap(x,z,p)<8));
  if(q)result.trees.push({x:q[0],z:q[1],size:5.9+(i%3)*1.3});
 }
 return result;
}
export function addPosteContext(scene,world,protectedSites=[]){
 const plan=planPosteContext(world,protectedSites);
 const root=new T.Group();scene.add(root);
 const materials=new Map(),unit=new T.BoxGeometry(1,1,1);
 function mat(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.89}));return materials.get(color);}
 function box(parent,x,y,z,w,h,d,color){
  const q=new T.Mesh(unit,mat(color));q.position.set(x,y,z);q.scale.set(w,h,d);parent.add(q);return q;
 }
 for(const p of plan.kiosks){
  const g=new T.Group();g.position.set(p.x,world.surfaceY(p.x,p.z),p.z);root.add(g);
  const x=p.w/2,z=p.d/2;
  box(g,0,1.15,0,p.w,2.3,p.d,['#b6a387','#b5ada2','#a08f6a'][p.i]);
  const roof=box(g,0,2.39,0,p.w+.53,.14,p.d+.57,'#585f55');roof.rotation.z=-.036;
  for(let i=0;i<9;i++)box(g,0,2.48,-z+i*p.d/8,p.w+.46,.037,.053,'#717a70');
  box(g,x+.016,1.45,-z*.24,.046,.83,p.d*.59,'#343c37');
  box(g,x+.04,1.45,-z*.24,.069,.80,.058,'#c6af8a');
  box(g,x+.085,1.00,-z*.24,.32,.13,p.d*.68,'#856344');
  box(g,x-.06,2.04,-z*.24,.16,.18,p.d*.78,p.i%2?'#777144':'#3e5b54');
  if(p.i===0)box(g,-x+.55,2.57,z*.61,.42,.28,.40,'#8a867c');
 }
 growPosteFoliage(root,world,{shrubs:[],tufts:[],trees:plan.trees});

 // Small worn lane dashes let the player see the road grade. Sample the
 // actual draped driving surface, not a separate flat overlay.
 const verts=[];
 for(const [i,r] of world.roadSegments.entries()){
  if(String(r.id)!==POSTE_PILOT.roundabout||i%2!==0)continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],length=Math.hypot(dx,dz);
  if(length<4||r.width<5)continue;
  const tx=dx/length,tz=dz/length,mx=(r.a[0]+r.b[0])/2,mz=(r.a[1]+r.b[1])/2;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[mx+tx*u*1.1-tz*v*.059,mz+tz*u*1.1+tx*v*.059]);
  if(!corners.every(([x,z])=>world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.15)))continue;
  for(const k of [0,2,1,0,3,2]){
   const [x,z]=corners[k];verts.push(x,world.surfaceY(x,z)+.034,z);
  }
 }
 if(verts.length){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.computeVertexNormals();
  const paint=new T.Mesh(geom,new T.MeshStandardMaterial({color:'#c3b9a2',roughness:1,side:T.DoubleSide}));
  paint.receiveShadow=true;root.add(paint);
 }
 return {...plan,dashes:verts.length/18,
  blocked(x,z,r=.35){
   return plan.kiosks.some(p=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r)||
      plan.trees.some(p=>gap(x,z,p)<r+.29);
  }
 };
}
