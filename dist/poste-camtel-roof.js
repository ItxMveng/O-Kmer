import * as T from 'three';
import {insidePolygon} from './world-math.js';
import {POSTE_BUILDINGS} from './poste-facades.js';

export function camtelRoofPlan(buildings){
 const b=buildings.find(b=>String(b.id)===POSTE_BUILDINGS.camtel);
 if(!b?.points?.length||!Number.isFinite(b.baseY)||!(b.h>35))return null;
 const x=-145,z=-113.8,w=1.44;
 if(![-w,w].every(u=>[-w,w].every(v=>insidePolygon(x+u,z+v,b.points))))return null;
 const levels=[.34,2.18,4.12,6.04,7.91,9.42];
 return {x,z,y:b.baseY+b.h,levels,radii:[1.32,1.22,1.11,1.02,.92,.91],top:10.46};
}

export function addCamtelRoof(scene,plan){
 if(!plan)return null;
 const root=new T.Group();root.name='Camtel – silhouette du mât en toiture';
 root.position.set(plan.x,plan.y,plan.z);scene.add(root);
 const dark=new T.MeshStandardMaterial({color:'#695f57',roughness:.89});
 const light=new T.MeshStandardMaterial({color:'#c6c1af',roughness:.85});
 const warm=new T.MeshStandardMaterial({color:'#8e5d50',roughness:.9});
 const box=new T.BoxGeometry(1,1,1), bar=new T.CylinderGeometry(1,1,1,5);
 const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0);
 const boxAt=(x,y,z,a,b,c,m)=>{
  const o=new T.Mesh(box,m);o.scale.set(a,b,c);o.position.set(x,y,z);root.add(o);
 };
 function rod(a,b,d,m){
  const u=new T.Mesh(bar,m),dir=b.clone().sub(a);
  u.scale.set(d,dir.length(),d);u.position.copy(a).lerp(b,.5);
  u.quaternion.setFromUnitVectors(up,dir.normalize());root.add(u);
 }
 const rings=plan.levels.map((y,i)=>{
  const w=plan.radii[i];return [[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,z])=>v(x,y,z));
 });
 boxAt(0,.15,0,2.88,.30,2.88,dark);
 for(let i=0;i<rings.length;i++)for(let j=0;j<4;j++){
  const k=(j+1)%4,a=rings[i][j],b=rings[i][k];
  rod(a,b,.083,i%2?light:warm);
  if(i===rings.length-1)continue;
  const c=rings[i+1][j],d=rings[i+1][k];
  rod(a,c,.105,i%2?warm:light);rod(i%2?a:b,i%2?d:c,.057,dark);
 }
 for(const [x,z] of [[-.94,.20],[.94,.18],[-.43,-.97]]){
  boxAt(x,8.85,z,.26,1.43,.34,light);
 }
 boxAt(.35,plan.top-.67,.22,.11,1.34,.10,warm);
 return {levels:rings.length,height:plan.top};
}
