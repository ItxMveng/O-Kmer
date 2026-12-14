import * as T from 'three';
import {segmentDistance} from './world-math.js';

// Two short runs on the garden edge visible from the 2017 viewpoint.
// The gap is intentional: no claim about the gate's present configuration.
const runs=[[[16.8,-10.0],[18.1,-7.2],[18.4,-3.65]],[[18.4,3.65],[17.7,7.9]]];

export function planLeclercRail(world,monument){
 if(!monument)return null;
 const panels=[];
 for(const run of runs)for(let i=1;i<run.length;i++){
  const a=monument.point(...run[i-1]),b=monument.point(...run[i]);
  const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.0);
  const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const safe=(p)=>[[-.22,0],[.22,0],[0,0],[0,.22],[0,-.22]].every(([dx,dz])=>!world.roadSurfaceAt(p[0]+dx,p[1]+dz))&&!world.blocked(...p,.19);
  for(let j=0;j<count;j++){
   const start=at(j/count),end=at((j+1)/count);
   if([start,end,at((j+.25)/count),at((j+.5)/count),at((j+.75)/count)].every(safe))
    panels.push({start,end});
  }
 }
 return {panels,blocked:(x,z,r=.35)=>panels.some(({start,end})=>segmentDistance(x,z,start,end)<r+.13)};
}

export function leclercOutlookCamera(world,monument){
 if(!monument)return null;
 const [targetX,targetZ]=monument.point(46,-1.7);
 for(const uv of [[10,-1.7],[9.1,-1.3],[8,-1.9]]){
  const [x,z]=monument.point(...uv);
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.35))return {x,z,eye:1.75,targetX,targetZ,rise:1.10,fov:57,minAspect:4/3};
 }
 return null;
}

export function addLeclercRail(scene,world,monument){
 const p=planLeclercRail(world,monument);
 if(!p?.panels.length)return p;
 const unit=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4(),o=new T.Object3D();
 const metal=[],stone=[],details=[];
 const ground=(x,z)=>world.surfaceY(x,z);
 const box=(list,x,y,z,w,h,d,yaw=0)=>{o.position.set(x,y,z);o.rotation.set(0,yaw,0);o.scale.set(w,h,d);o.updateMatrix();list.push(o.matrix.clone());};
 const bar=(list,a,b,width)=>{
  const v=new T.Vector3(...b).sub(new T.Vector3(...a));o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());o.scale.set(width,v.length(),width);o.updateMatrix();list.push(o.matrix.clone());
 };
 const posts=new Map();
 for(const {start:a,end:b} of p.panels){
  const len=Math.hypot(a[0]-b[0],a[1]-b[1]),angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
  const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const chain=(t,h)=>{const [x,z]=at(t);return [x,ground(x,z)+h,z];};
  for(let j=0;j<4;j++){
   const [x,z]=at((j+.5)/4);
   box(stone,x,ground(x,z)+.065,z,len/4+.016,.24,.25,angle);
  }
  for(const height of [.33,1.32,1.52])bar(metal,chain(0,height),chain(1,height),.035);
  const count=Math.max(2,Math.round(len/.17));
  for(let j=1;j<count;j++){
   const [x,z]=at(j/count),y=ground(x,z);
   box(metal,x,y+.94,z,.027,1.48,.027,angle);
   if(j%2===0){
    o.position.set(x,y+1.40,z);o.rotation.set(0,angle,0);o.scale.set(1,1,1);o.updateMatrix();details.push(o.matrix.clone());
   }
  }
  for(const point of [a,b])posts.set(point.map(x=>x.toFixed(3)).join(','),point);
 }
 for(const [x,z] of posts.values())box(metal,x,ground(x,z)+.84,z,.073,1.59,.073);
 const group=new T.Group();group.name='Leclerc–Éboué : grilles du jardin';
 for(const [g,color,list] of [[unit,'#303a32',metal],[unit,'#c7af78',stone],[new T.TorusGeometry(.051,.008,4,8),'#303a32',details]]){
  const mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({color,roughness:.89}),list.length);
  for(let i=0;i<list.length;i++){matrix.copy(list[i]);mesh.setMatrixAt(i,matrix);}
  mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;group.add(mesh);
 }
 scene.add(group);return p;
}
