import * as T from 'three';
import {segmentDistance} from './world.js';
import {RESIDENCE_IDS} from './poste-residences.js';

// Southern line only. The 2022 panorama does not document the gates or returns.
const start=[207,110.5],end=[296,80.3],height=1.72;
const lerp=(a,b,t)=>a+(b-a)*t;
const at=t=>start.map((n,i)=>lerp(n,end[i],t));
const contains=w=>RESIDENCE_IDS.every(id=>w.buildings.some(b=>String(b.id)===id));
export function southGardenLimit(x){
 return lerp(start[1],end[1],(x-start[0])/(end[0]-start[0]));
}
export function residenceBoundaryPlan(world){
 const panels=[];
 if(contains(world)){
  const length=Math.hypot(end[0]-start[0],end[1]-start[1]);
  const count=Math.ceil(length/1.53);
  const clear=([x,z])=>[-.27,0,.27].every(offset=>
   !world.roadSurfaceAt(x,z+offset)&&!world.surfaceAt(x,z+offset)&&!world.blocked(x,z+offset,.45));
  for(let i=0;i<count;i++){
   const a=at(i/count),b=at((i+1)/count);
   if(![a,at((i+.5)/count),b].every(clear))continue;
   panels.push({i,a,b,ya:world.surfaceY(...a),yb:world.surfaceY(...b)});
  }
 }
 return {panels,blocked:(x,z,r=.35)=>panels.some(({a,b})=>segmentDistance(x,z,a,b)<r+.08)};
}

export function addResidenceBoundary(scene,world,enabled=true){
 const plan=residenceBoundaryPlan(world);
 if(!enabled||!plan.panels.length)return plan;
 const root=new T.Group();root.name='Résidences – clôture sud (référence 2022)';
 const points=[],colors=[];
 const palette=['#a6b3b7','#abbabe','#b2bfc1','#a7b5b9','#b0bec3'].map(c=>new T.Color(c));
 for(const {a,b,ya,yb,i} of plan.panels){
  const tone=palette[(i*i+3*i)%palette.length];
  const [x,z]=a,[X,Z]=b;
  for(const p of [[x,ya-.01,z],[X,yb-.01,Z],[x,ya+height,z],[X,yb-.01,Z],[X,yb+height,Z],[x,ya+height,z]]){
   points.push(...p);colors.push(tone.r,tone.g,tone.b);
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
 const sheets=new T.Mesh(geom,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.83}));
 sheets.receiveShadow=true;root.add(sheets);
 const ends=new Map();
 for(const {i,a,b,ya,yb} of plan.panels){ends.set(i,[a,ya]);ends.set(i+1,[b,yb]);}
 const steel=new T.MeshStandardMaterial({color:'#66727a',roughness:.79});
 const post=new T.InstancedMesh(new T.BoxGeometry(.061,height+.10,.115),steel,ends.size);
 const rail=new T.InstancedMesh(new T.BoxGeometry(1,.045,.086),steel,plan.panels.length*2);
 const axis=new T.Vector3(1,0,0),dummy=new T.Object3D();
 let j=0;
 for(const [[x,z],y] of ends.values()){
  dummy.position.set(x,y+height/2,z);dummy.updateMatrix();post.setMatrixAt(j++,dummy.matrix);
 }
 j=0;
 for(const {a,b,ya,yb} of plan.panels){
  const d=new T.Vector3(b[0]-a[0],yb-ya,b[1]-a[1]);
  dummy.scale.set(d.length(),1,1);dummy.quaternion.setFromUnitVectors(axis,d.normalize());
  for(const h of [.20,height-.025]){
   dummy.position.set((a[0]+b[0])/2,(ya+yb)/2+h,(a[1]+b[1])/2);
   dummy.updateMatrix();rail.setMatrixAt(j++,dummy.matrix);
  }
 }
 root.add(post,rail);scene.add(root);return plan;
}

export function residenceBoundaryCamera(world){
 if(!contains(world))return null;
 for(const [x,z] of [[256,115],[257,113],[250,116]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))
   return {x,z,eye:2.12,targetX:269,targetZ:83,rise:3.1,fov:66,minAspect:4/3};
 }
 return null;
}
