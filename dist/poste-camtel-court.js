import * as T from 'three';
import {insidePolygon,memoizeGroundTest} from './world-math.js';

// Only the paved center visible in the overhead image, stopping short of
// the uncertain street edge and preserving the planted recesses.
const edge=[[-131.85,-111.53],[-124.80,-105.77],[-118.74,-99.42],[-115.17,-92.86],[-111.49,-91.97],[-107.23,-93.56],[-102.06,-89.79],[-97.69,-85.02],[-97.49,-78.17],[-100.87,-77.28],[-105.24,-79.46],[-110.30,-81.84],[-117.15,-84.42],[-123.01,-88.20],[-130.26,-89.49],[-135.62,-92.67],[-137.71,-96.64],[-135.52,-99.32],[-133.04,-101.30],[-131.75,-104.68],[-131.85,-111.53]];
export const onCamtelCourt=(x,z)=>insidePolygon(x,z,edge);
const panels=[[-125.69,-96.84,4.2],[-108.81,-85.12,4.6]];
const contour=edge.slice(0,-1).map(([x,z])=>new T.Vector2(x,z));
const faces=T.ShapeUtils.triangulateShape(contour,[]).map(ids=>ids.map(i=>edge[i]));
export function planCamtelCourt(world,porch){
 if(!porch)return null;
 const safe=memoizeGroundTest(([x,z])=>!world.roadSurfaceAt(x,z)&&
  !world.surfaceAt(x,z)?.sidewalk&&!world.blocked(x,z,.075)&&
  Math.abs(world.surfaceY(x,z)-world.groundY(x,z))<.14);
 const stone=[],trim=[];
 const mid=([x,z],[a,b])=>[(x+a)/2,(z+b)/2];
 const span=([x,z],[a,b])=>Math.max(Math.abs(x-a),Math.abs(z-b));
 function tessellate(a,b,c,output,requiresInterior=false){
  const A=mid(a,b),B=mid(b,c),C=mid(c,a);
  if(Math.max(span(a,b),span(b,c),span(c,a))>.73){
   for(const t of [[a,A,C],[A,b,B],[C,B,c],[A,B,C]])tessellate(...t,output,requiresInterior);
   return;
  }
  const center=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  if([a,b,c,A,B,C,center].every(p=>safe(p)&&(!requiresInterior||insidePolygon(...p,edge))))
   output.push([a,b,c]);
 }
 for(const f of faces)tessellate(...f,stone);
 for(const [x,z,r] of panels)for(const d of [r,r-.9]){
  const w=.19,q=[[-d,-d],[d,-d],[d,d],[-d,d]].map(([u,v])=>[x+u,z+v]);
  const i=[[-d+w,-d+w],[d-w,-d+w],[d-w,d-w],[-d+w,d-w]].map(([u,v])=>[x+u,z+v]);
  for(let k=0;k<4;k++){
   const j=(k+1)%4;
   tessellate(q[k],q[j],i[j],trim,true);
   tessellate(q[k],i[j],i[k],trim,true);
  }
 }
 return {stone,trim};
}
export function addCamtelCourt(scene,world,porch,texture){
 const plan=planCamtelCourt(world,porch);
 if(!plan)return null;
 for(const [tris,tone,y] of [[plan.stone,'#c7b499',.049],[plan.trim,'#9b8a73',.061]]){
  if(!tris.length)continue;
  const g=world.drapedGeometry(tris,y,2.1);
  if(!g)continue;
  const m=new T.Mesh(g,new T.MeshStandardMaterial({map:texture,color:tone,side:T.DoubleSide,roughness:.96}));
  m.receiveShadow=true;m.name='Camtel — dalles du parvis de la tour';scene.add(m);
 }
 return plan;
}

export function camtelCourtCamera(world,porch){
 if(!porch)return null;
 for(const [x,z] of [[-98,-78],[-103,-75],[-104,-83],[-109,-77],[-110,-93]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.56))return {x,z,eye:9.1,targetX:-121,targetZ:-96,rise:1.55,fov:57};
 }
 return null;
}
