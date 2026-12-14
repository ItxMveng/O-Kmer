import * as T from 'three';
import {pilotRoadside} from './poste-pilot.js';

export const POSTE_CATHEDRAL='188702599';
const EAVES=5.1,RIDGE=24.6;
const material=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
export function cathedralPlan(b){
 if(String(b?.id)!==POSTE_CATHEDRAL||b.points?.length!==14)return null;
 const p=b.points.slice(0,-1),[right,left]=[p[7],p[8]];
 const W=Math.hypot(right[0]-left[0],right[1]-left[1]);
 if(W<32||W>39)return null;
 const front=[(left[0]+right[0])/2,(left[1]+right[1])/2];
 const tx=(right[0]-left[0])/W,tz=(right[1]-left[1])/W;
 const toLocal=([x,z])=>[(x-front[0])*tx+(z-front[1])*tz,-(x-front[0])*tz+(z-front[1])*tx];
 const toWorld=(u,v)=>[front[0]+tx*u-tz*v,front[1]+tz*u+tx*v];
 const outline=p.map(toLocal);
 if(outline.some(q=>q[1]>.03)||Math.min(...outline.map(q=>q[1]))> -65)return null;
 const roofY=u=>Math.max(EAVES,RIDGE-(RIDGE-EAVES)*Math.abs(u)/(W/2));
 return {front,W,outline,toWorld,toLocal,roofY,ridge:RIDGE,pylons:[[28.4,-241.8],[54.3,-234.7]]};
}

function splitAtRidge(a,b){
 return a[0]*b[0]< -1e-7?[a,[0,a[1]+(b[1]-a[1])*(-a[0]/(b[0]-a[0]))],b]:[a,b];
}
function half(outline,side){
 const pts=[];
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length];
  if(a[0]*side>=0)pts.push(a);
  const c=splitAtRidge(a,b);
  if(c.length===3)pts.push(c[1]);
 }
 return pts;
}

// Observed from above in 2020 and from the avenue in 2026.
export function cathedralPorchPlan(){
 const edge=Array.from({length:13},(_,i)=>{
  const u=(i-6)*1.25;
  return [u,3.33-.96*(u/7.5)**2];
 });
 const columns=[-6.6,-2.2,2.2,6.6];
 return {edge,columns,y:4.55,depth:.34};
}

// The two mapped projections support the transverse tiled roofs and the
// clerestory at their ends. Heights are visual estimates, not survey data.
export function cathedralTransepts(p){
 if(!p?.outline||p.outline.length!==13)return [];
 return [-1,1].flatMap(sign=>{
  const wing=p.outline.filter(([u])=>sign*u>20);
  if(wing.length!==2)return [];
  const [rear,front]=wing.map(q=>q[1]).sort((a,b)=>a-b);
  if(front-rear<17||front-rear>22)return [];
  const end=sign*Math.min(...wing.map(q=>sign*q[0]));
  const mid=(rear+front)/2,eave=8.05,ridge=13.7;
  return [{end,sign,rear,front,mid,eave,ridge,inner:sign*7.7}];
 });
}

export function buildPosteCathedral(p,baseY,groundY,clear,add,{porch=false,transept=false,clearOverSteps=clear,status={}}={}){
 const m={stone:material('#dcd6c7'),brick:material('#6a3933'),dark:material('#2f2625'),roof:material('#765043'),metal:material('#353738'),glass:material('#344650',.44),porchRoof:material('#a49279'),porchEdge:material('#8e8477')};
 const W=p.W,local=(a)=>{const [x,z]=p.toWorld(a[0],a[2]);return [x,baseY+a[1],z];};
 const surface=(verts,mat)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(local),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(verts.flatMap(([u,y,v])=>[u*.24,(v+y)*.24]),2));g.computeVertexNormals();
  add(g,mat,...p.front);
 };
 const quad=(a,b,c,d,mat)=>surface([a,b,c,a,c,d],mat);
 const angle=Math.atan2(-(p.toWorld(1,0)[1]-p.front[1]),p.toWorld(1,0)[0]-p.front[0]);
 const box=(u,y,v,w,h,d,m0)=>{
  const g=new T.BoxGeometry(w,h,d);g.rotateY(angle);g.translate(...local([u,y,v]));add(g,m0,...p.front);
 };
 const beam=(a,b,r,mat,sides=8)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A);
  if(D.length()<.05)return;
  const g=new T.CylinderGeometry(r,r,D.length(),sides);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.normalize()));
  g.translate(...A.clone().lerp(B,.5).toArray());add(g,mat,...p.front);
 };
 const localBeam=(a,b,r,mat)=>beam(local(a),local(b),r,mat);
 for(let i=0;i<p.outline.length;i++){
  const a=p.outline[i],b=p.outline[(i+1)%p.outline.length];
  const points=splitAtRidge(a,b);
  for(let j=1;j<points.length;j++){
   const [u,v]=points[j-1],[x,z]=points[j],front=Math.abs(v)+Math.abs(z)<.08;
   quad([u,0,v],[x,0,z],[x,p.roofY(x),z],[u,p.roofY(u),v],front?m.brick:m.stone);
  }
 }
 for(const s of [-1,1]){
  const face=half(p.outline,s);
  const tris=T.ShapeUtils.triangulateShape(face.map(a=>new T.Vector2(...a)),[]);
  surface(tris.flatMap(t=>t.map(i=>[face[i][0],p.roofY(face[i][0]),face[i][1]])),m.roof);
  const u=s*(W/2+.24);
  quad([0,RIDGE-.45,.26],[u,EAVES-.58,.26],[u,EAVES+.19,.26],[0,RIDGE+.42,.26],m.stone);
  quad([0,RIDGE+.42,.26],[u,EAVES+.19,.26],[u,EAVES+.19,-2.05],[0,RIDGE+.42,-2.05],m.roof);
 }
 const wings=transept?cathedralTransepts(p):[];
 status.transepts=wings.length;
 for(const {end,sign,rear,front,mid,eave,ridge,inner} of wings){
  const over=end+sign*.44,f=front+.4,r=rear-.4;
  quad([inner,ridge,mid],[over,ridge,mid],[over,eave,f],[inner,eave,f],m.roof);
  quad([inner,eave,r],[over,eave,r],[over,ridge,mid],[inner,ridge,mid],m.roof);
  quad([end,EAVES-.02,rear],[end,EAVES-.02,front],[end,eave,front],[end,eave,rear],m.stone);
  surface([[end,eave,rear],[end,eave,front],[end,ridge,mid]],m.stone);
  // Upper strip of narrow openings under the tiled gable, not on the
  // documentary-poor ground-level flanks.
  const u=end+sign*.019;
  for(let i=0;i<19;i++){
   const v=rear+(i+.85)*(front-rear)/20;
   const h=Math.min(3.35,.20+2*(ridge-eave)*Math.min(v-rear,front-v)/(front-rear));
   if(h<.5)continue;
   const y=eave-.8;
   quad([u,y,v],[u,y,v+.56],[u,y+h,v+.56],[u,y+h,v],m.glass);
  }
  for(const v of [rear,front]){
   const join=sign*(p.W/2-.16);
   quad([join,EAVES-.06,v],[end,EAVES-.06,v],[end,eave,v],[join,eave,v],m.stone);
  }
 }
 const bay=(u,h,w)=>{
  const y0=5.1,y1=h-1.6,v=.105;
  const verts=[[u-w/2,y0,v],[u+w/2,y0,v],[u+w/2,y1,v],[u+w*.30,h-.50,v],[u,h,v],[u-w*.30,h-.50,v],[u-w/2,y1,v]];
  surface(T.ShapeUtils.triangulateShape(verts.map(([x,y])=>new T.Vector2(x,y)),[]).flatMap(t=>t.map(i=>verts[i])),m.glass);
  verts.forEach((a,i)=>localBeam(a,verts[(i+1)%verts.length],.095,m.stone));
  for(let x=-.3;x<=.35;x+=.15)box(u+x*w,(y0+y1)/2,.136,.045,y1-y0,.022,m.stone);
  for(let y=y0+.38;y<y1;y+=.56)box(u,y,.137,w,.043,.030,m.stone);
 };
 bay(0,20.2,2.52);bay(-4.1,15.9,2.2);bay(4.1,15.9,2.2);
 for(const a of [-.87,-.59,-.34,-.12,.12,.34,.59,.87]){
  const u=a*W/2;
  localBeam([u,.12,.48],[u,p.roofY(u)-.32,.48],a*a<.2?.37:.32,m.stone);
  localBeam([u,.03,.49],[u,1.05,.49],.38,m.brick);
 }
 for(const u of [-4.3,0,4.3])box(u,1.45,.12,3.2,2.9,.12,m.dark);
 if([-7,0,7].every(u=>clear(...p.toWorld(u,2.8),.30))){
  const {edge,columns,y,depth}=cathedralPorchPlan();
  if(porch&&edge.every(([u,v])=>clearOverSteps(...p.toWorld(u,v),.15))){
   status.roundedPorch=true;
   for(let i=1;i<edge.length;i++){
    const [a,v]=edge[i-1],[b,q]=edge[i],back=-.045;
    quad([a,y+.012,v],[b,y+.012,q],[b,y+.012,back],[a,y+.012,back],m.porchRoof);
    quad([a,y-depth,v],[b,y-depth,q],[b,y-depth,back],[a,y-depth,back],m.stone);
    quad([a,y-depth,v],[b,y-depth,q],[b,y+.012,q],[a,y+.012,v],m.stone);
    quad([a,y-.31,v+.01],[b,y-.31,q+.01],[b,y-.23,q+.01],[a,y-.23,v+.01],m.porchEdge);
   }
   for(const [u,v] of [edge[0],edge.at(-1)])
    quad([u,y-depth,-.045],[u,y-depth,v],[u,y+.012,v],[u,y+.012,-.045],m.stone);
   for(const u of columns){
    localBeam([u,.06,2.49],[u,y-depth+.02,2.49],.29,m.stone);
    localBeam([u,.06,2.49],[u,.93,2.49],.297,m.brick);
   }
  }else{
   box(0,4.55,1.38,15.0,.38,3.0,m.stone);
   for(const u of columns)localBeam([u,.06,2.49],[u,4.49,2.49],.29,m.stone);
  }
 }
 const towers=[];
 for(const [x,z] of p.pylons){
  const dx=x<p.front[0]?1:-1;
  if(!clear(x,z,1.32)||!clear(x+dx*1.95,z,.30))continue;
  const y=groundY(x,z);
  beam([x,y,z],[x,y+29.7,z],.41,m.stone,12);
  beam([x+dx*1.95,y,z],[x+dx*1.95,y+27.1,z],.13,m.metal);
  for(let k=0;k<8;k++){
   const a=y+1.6+k*3.21;
   beam([x+dx*.22,a,z],[x+dx*1.92,a+2.17,z],.083,m.metal);
   beam([x+dx*.22,a+2.17,z],[x+dx*1.92,a+2.17,z],.067,m.metal);
   if(k%2===0)beam([x,a+1,z],[x,a+1.16,z],.98,m.stone,14);
  }
  beam([x,y+29.1,z],[x,y+31.0,z],.046,m.metal);
  beam([x-.83,y+30.36,z],[x+.83,y+30.36,z],.043,m.metal);
  towers.push({x,z,r:.65,secondX:x+dx*1.95});
 }
 return towers;
}

export function cathedralCamera(world,porch=false,forecourt=false){
 if(!world.buildings.some(b=>String(b.id)===POSTE_CATHEDRAL))return null;
 const p=pilotRoadside(world,[30,-194],{maxDistance:24})??pilotRoadside(world,[58,-199],{maxDistance:30});
 return p?(forecourt?
  {x:p.x,z:p.z,eye:19.2,targetX:42,targetZ:-235.5,rise:3.0,fov:36}:porch?
  {x:p.x,z:p.z,eye:18.3,targetX:42.3,targetZ:-243.5,rise:7.4,fov:27}:
  {x:p.x,z:p.z,eye:1.75,targetX:42,targetZ:-249,rise:12.1,fov:47}):null;
}

// Front of the western retaining wall, read from the aerial edge and the
// street views of 2014 and 2026. Coordinates and height are estimates.
export function cathedralWestWallPlan(building,ground,free){
 const p=cathedralPlan(building);
 if(!p)return null;
 const a=[4.7,-252.25],b=[24.5,-244.80],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length;
 const point=(u,d)=>[a[0]+u*ux-d*uz,a[1]+u*uz+d*ux];
 const points=[point(0,-.43),point(length,-.43),point(length,.19),point(0,.19),point(0,-.43)];
 const samples=Array.from({length:43},(_,i)=>length*i/42);
 if(!samples.every(u=>[-.49,0,.24].every(d=>{
  const q=point(u,d),[x,v]=p.toLocal(q);
  return x< -13&&v<12&&free(...q);
 })))return null;
 const heights=samples.map(u=>ground(...point(u,0)));
 if(heights.some(y=>!Number.isFinite(y))||Math.max(...heights)-Math.min(...heights)>4.1)return null;
 return {length,point,points,angle:-Math.atan2(uz,ux),bottom:Math.min(...heights)-.25,top:Math.max(...heights)+2.4};
}

export function buildCathedralWestWall(plan,add){
 const blue=material('#5095ac'),pillar=material('#8eb4b6'),cap=material('#b9b8a5');
 const {length,top,bottom,point,angle}=plan;
 const box=(u,d,y,w,h,depth,m)=>{
  const [x,z]=point(u,d),g=new T.BoxGeometry(w,h,depth);
  g.rotateY(angle);g.translate(x,y,z);add(g,m,x,z);
 };
 box(length/2,-.105,(bottom+top)/2,length,top-bottom,.42,blue);
 box(length/2,-.105,top+.055,length,.11,.58,cap);
 for(let i=0;i<5;i++){
  const u=(i+.45)*length/5;
  box(u,.116,top-1.11,.16,2.13,.052,pillar);
 }
}

export function cathedralWestWallCamera(world){
 if(!world.buildings.some(b=>String(b.id)===POSTE_CATHEDRAL))return null;
 const p=pilotRoadside(world,[-5,-217],{roadId:'614502824',maxDistance:23});
 return p?{x:p.x,z:p.z,eye:3.0,targetX:22,targetZ:-249,rise:3.1,fov:48}:null;
}

export function cathedralTranseptCamera(world){
 if(!world.buildings.some(b=>String(b.id)===POSTE_CATHEDRAL))return null;
 const p=pilotRoadside(world,[121,-305],{roadId:'682805745',maxDistance:23});
 return p?{x:p.x,z:p.z,eye:17,targetX:74,targetZ:-292,rise:11,fov:43}:null;
}
