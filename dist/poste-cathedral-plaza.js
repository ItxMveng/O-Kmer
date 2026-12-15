import * as T from 'three';
import {cathedralPlan} from './poste-cathedral.js';
import {pilotRoadside} from './poste-pilot.js';

const mid=([x,z],[a,b])=>[(x+a)/2,(z+b)/2];
const probes=([a,b,c])=>[a,b,c,mid(a,b),mid(b,c),mid(c,a),
 [(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]];

export function planCathedralLowerPlaza(world){
 const b=world.buildings.find(o=>o.visualStatus==='poste-cathedrale'),p=cathedralPlan(b),s=b?.cathedralApproach;
 if(!p||!s||!Number.isFinite(s.apron)||s.width<29||s.width>32)return [];
 // Approximate mineral core visible on the uncluttered DW street angle and
 // between the stair foot and curved forecourt edge in World Imagery.
 // Stop inside the rim: the gate, sidewalk edge and street are separate.
 const v=s.apron,outline=[[-14.45,v-.03],[15.4,v-.03],[13.2,v+3.6],
  [9.6,v+7.25],[5.2,v+9.5],[1.0,v+9.8],[-3.9,v+8.8],[-9.8,v+6.05],[-13.65,v+3.1]].map(([u,w])=>p.toWorld(u,w));
 const clear=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&
  !world.blocked(x,z,.27)&&world.surfaceY(x,z)-world.groundY(x,z)<.06;
 const output=[];
 function sample(points){
  const [a,b,c]=points,ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
  if(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]))>1.3){
   for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])sample(t);
  }else if(probes(points).every(clear))output.push(points);
 }
 for(const i of T.ShapeUtils.triangulateShape(outline.map(([x,z])=>new T.Vector2(x,z)),[]))sample(i.map(j=>outline[j]));
 return output;
}

export function addCathedralLowerPlaza(scene,world,enabled=true){
 if(!enabled)return [];
 const plan=planCathedralLowerPlaza(world);
 if(!plan.length)return plan;
 const g=world.drapedGeometry(plan,.048,1.8);
 if(!g)return [];
 const positions=g.getAttribute('position'),colors=[],base=new T.Color('#8a7f6d');
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i);
  const a=1+.040*Math.sin(.63*x+.56*z)+.025*Math.cos(1.13*x-.81*z)+.019*Math.sin(x*3.1+z*.91);
  colors.push(base.r*a,base.g*a,base.b*a);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mat=new T.MeshStandardMaterial({roughness:.99,side:T.DoubleSide,vertexColors:true});
 const mesh=new T.Mesh(g,mat);
 mesh.name='Cathédrale — plateau minéral au pied des marches';
 mesh.receiveShadow=true;scene.add(mesh);
 return plan;
}

export function cathedralLowerPlazaCamera(world){
 const b=world.buildings.find(o=>o.visualStatus==='poste-cathedrale'),p=cathedralPlan(b);
 if(!p)return null;
 const view=pilotRoadside(world,[30,-194],{maxDistance:24});
 if(!view)return null;
 const [targetX,targetZ]=p.toWorld(0,20);
 return {x:view.x,z:view.z,eye:5.4,targetX,targetZ,rise:1.75,fov:57};
}
