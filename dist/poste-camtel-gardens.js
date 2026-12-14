import * as T from 'three';
import {insidePolygon} from './world-math.js';
import {onCamtelCourt} from './poste-camtel-court.js';

const beds=[
 [[-144.76,-103.99],[-139.30,-111.63],[-135.62,-109.15],[-132.55,-108.75],[-132.45,-104.68],[-135.33,-100.11],[-138.40,-98.33],[-141.68,-99.22],[-142.77,-102.00]],
 [[-116.86,-100.41],[-114.18,-98.92],[-108.91,-94.75],[-111.40,-92.96],[-113.98,-92.86],[-115.37,-94.45]],
 [[-96.9,-85.12],[-94.02,-83.13],[-89.55,-79.96],[-90.74,-77.28],[-92.93,-75.59],[-97.1,-76.78],[-96.7,-79.36]]
];
const runs=[
 [[-143.90,-103.92],[-139.80,-99.55],[-137.24,-99.65]],
 [[-114.50,-95.31],[-112.98,-94.06],[-110.66,-94.32]],
 [[-96.01,-79.36],[-95.77,-77.65],[-93.22,-76.35],[-91.63,-77.62]]
];
export function camtelGardenPlan(world,porch){
 if(!porch)return null;
 const clear=([x,z])=>!onCamtelCourt(x,z)&&!world.roadSurfaceAt(x,z)&&
  !world.surfaceAt(x,z)?.sidewalk&&!world.blocked(x,z,.12);
 const mid=([x,z],[a,b])=>[(x+a)/2,(z+b)/2];
 const span=([x,z],[a,b])=>Math.max(Math.abs(x-a),Math.abs(z-b));
 const ground=[],hedges=[];
 function split(a,b,c){
  const A=mid(a,b),B=mid(b,c),C=mid(c,a);
  if(Math.max(span(a,b),span(b,c),span(c,a))>1.0){
   for(const t of [[a,A,C],[A,b,B],[C,B,c],[A,B,C]])split(...t);
  }else if([a,b,c,A,B,C,mid(A,c)].every(clear))ground.push([a,b,c]);
 }
 for(const p of beds){
  const v=p.map(([x,z])=>new T.Vector2(x,z));
  for(const ids of T.ShapeUtils.triangulateShape(v,[]))split(...ids.map(i=>p[i]));
 }
 const half=.30;
 for(let r=0;r<runs.length;r++)for(let j=1;j<runs[r].length;j++){
  const a=runs[r][j-1],b=runs[r][j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=Math.ceil(l/.52);
  const nx=-dz/l,nz=dx/l,loop=[...beds[r],beds[r][0]];
  for(let k=0;k<n;k++){
   const x=a[0]+dx*k/n,z=a[1]+dz*k/n;
   const X=a[0]+dx*(k+1)/n,Z=a[1]+dz*(k+1)/n;
   const A=[x+nx*half,z+nz*half],B=[X+nx*half,Z+nz*half],C=[X-nx*half,Z-nz*half],D=[x-nx*half,z-nz*half];
   if([A,B,C,D,mid(A,C)].every(p=>clear(p)&&insidePolygon(...p,loop)))
    hedges.push({corners:[A,B,C,D],run:r,h:.48+.075*Math.sin(k*1.83+j)});
  }
 }
 return {ground,hedges};
}
export function addCamtelGardens(scene,world,porch){
 const p=camtelGardenPlan(world,porch);
 if(!p?.ground.length)return p;
 const g=world.drapedGeometry(p.ground,.051,3);
 const bed=new T.Mesh(g,new T.MeshStandardMaterial({color:'#4c623b',roughness:.97,side:T.DoubleSide}));
 bed.receiveShadow=true;bed.name='Camtel — bandes plantées';scene.add(bed);
 const xyz=[],rgb=[],dark=new T.Color('#354a29'),bright=new T.Color('#708643');
 const tri=(ps,t)=>{
  const c=dark.clone().lerp(bright,t);
  for(const v of ps){xyz.push(...v);rgb.push(c.r,c.g,c.b);}
 };
 for(let i=0;i<p.hedges.length;i++){
  const {corners,h}=p.hedges[i],cx=corners.reduce((s,v)=>s+v[0],0)/4,cz=corners.reduce((s,v)=>s+v[1],0)/4;
  const base=corners.map(([x,z])=>[x,world.groundY(x,z)+.02,z]);
  const top=corners.map(([x,z],k)=>{
   const a=x*.965+cx*.035,b=z*.965+cz*.035;
   return [a,world.groundY(a,b)+h+.037*Math.sin(k*4.15+i),b];
  });
  const C=[cx,world.groundY(cx,cz)+h+.045,cz];
  for(let k=0;k<4;k++){
   const n=(k+1)%4,v=.22+.14*Math.sin(i*3.13+k);
   tri([base[k],base[n],top[n]],v);
   tri([base[k],top[n],top[k]],v+.12);
   tri([top[k],top[n],C],v+.44);
  }
  // Small folded leaves soften the clipped top and the outer faces.
  // Stable offsets preserve the same arrangement between sessions.
  for(let k=0;k<32;k++){
   const rand=n=>((Math.sin(i*54.17+k*77.63+n*31.1)*7919.4103)%1+1)%1;
   const a=rand(1),b=rand(2),angle=rand(3)*Math.PI*2;
   const u=Math.cos(angle),v=Math.sin(angle),length=.09+rand(4)*.11,width=.035+rand(5)*.045;
   const x=(corners[0][0]*(1-a)+corners[1][0]*a)*(1-b)+(corners[3][0]*(1-a)+corners[2][0]*a)*b;
   const z=(corners[0][1]*(1-a)+corners[1][1]*a)*(1-b)+(corners[3][1]*(1-a)+corners[2][1]*a)*b;
   const y=world.groundY(x,z)+h+(rand(6)-.48)*.18;
   const L=[x-v*width,y+.019,z+u*width],R=[x+v*width,y+.019,z-u*width];
   const P=[x-u*length*.46,y-.016,z-v*length*.46],Q=[x+u*length,y+.039,z+v*length];
   const M=[x,y+.054,z];
   tri([P,L,M],.42+rand(7)*.30);tri([M,L,Q],.60+rand(8)*.26);
   tri([P,M,R],.28+rand(9)*.31);tri([M,Q,R],.40+rand(10)*.33);
  }
 }
 if(xyz.length){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide}));
  mesh.name='Camtel — haies basses';mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
 }
 return p;
}
