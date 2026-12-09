import * as T from 'three';
import {annexXZ} from './poste-residence-annex.js';
import {residenceEastFinish} from './poste-residence-east.js';

const plots={
 lane:[[-11.8,-3],[-7.05,-3],[-7.05,12],[-5.7,14.4],[-7.1,16.3],[-11.8,15.2]],
 paving:[[-7.05,-3],[-5.16,-3],[-5.16,10.7],[5.3,10.7],[5.9,14.5],[3.3,16.5],[-5.7,14.4],[-7.05,12]],
};
const lights=[[-6.3,1.8],[-6.3,7.0],[.8,13.3]];
const mean=(a,b)=>a.map((x,i)=>(x+b[i])/2);
function split([a,b,c],safe,out){
 const ab=mean(a,b),bc=mean(b,c),ca=mean(c,a);
 const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 if(Math.max(length(a,b),length(b,c),length(c,a))>.96){
  for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])split(t,safe,out);
 }else if([a,b,c,ab,bc,ca].every(safe))out.push([a,b,c]);
}
export function residenceThresholdPlan(world,annex){
 const plan={lane:[],paving:[],lights:[]};
 if(!annex)return plan;
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&!world.blocked(x,z,.025)&&!annex.blocked(x,z,.025);
 for(const [type,local] of Object.entries(plots)){
  const poly=local.map(p=>annexXZ(...p));
  const indices=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const ids of indices)split(ids.map(i=>poly[i]),safe,plan[type]);
 }
 for(const p of lights){
  const [x,z]=annexXZ(...p);
  if(safe([x,z]))plan.lights.push([x,z]);
 }
 return plan;
}

export function addResidenceThreshold(scene,world,annex,enabled=true){
 const plan=residenceThresholdPlan(world,annex);
 if(!annex||!enabled)return plan;
 const root=new T.Group();root.name='Résidences – abords du bâtiment bas';
 for(const key of ['lane','paving']){
  const pos=[],uv=[],c=Math.cos(-.329),s=Math.sin(-.329);
  for(const t of plan[key])for(const [x,z] of t){
   pos.push(x,world.surfaceY(x,z)+(key==='lane'?.103:.115),z);
   uv.push((x*c+z*s)/4.3,(z*c-x*s)/4.3);
  }
  if(!pos.length)continue;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const mesh=new T.Mesh(g,residenceEastFinish(key));mesh.receiveShadow=true;root.add(mesh);
 }
 const black=new T.MeshStandardMaterial({color:'#3e423c',roughness:.89});
 const light=new T.MeshStandardMaterial({color:'#d7d4be',roughness:.7});
 const postGeo=new T.CylinderGeometry(.028,.049,2.42,8), headGeo=new T.BoxGeometry(.23,.092,.13);
 for(const [x,z] of plan.lights){
  const y=world.surfaceY(x,z)+.11;
  const post=new T.Mesh(postGeo,black);post.position.set(x,y+1.21,z);root.add(post);
  const head=new T.Mesh(headGeo,light);head.position.set(x-.068,y+2.42,z);root.add(head);
 }
 if(root.children.length)scene.add(root);
 return plan;
}

export function residenceThresholdCamera(world,wide){
 const s=wide?[308,72,16]:[294,55,1.75];
 if(world.roadSurfaceAt(s[0],s[1])||world.blocked(s[0],s[1],.45))return null;
 return {x:s[0],z:s[1],eye:s[2],targetX:299,targetZ:38,rise:wide?2.7:2.1,fov:66,minAspect:4/3};
}
