import * as T from 'three';
import {canonicalBoneName} from './avatar-rig.js';

function handset(){
 const g=new T.Group();
 const slab=(w,h,depth,tint,z)=>{
  const s=new T.Shape(),x=w/2,y=h/2,r=.008;
  s.moveTo(-x+r,-y);
  s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
  s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
  s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);
  s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  const mesh=new T.Mesh(new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:4}),new T.MeshStandardMaterial({color:tint,roughness:.43}));
  mesh.position.z=z;g.add(mesh);return mesh;
 };
 slab(.078,.158,.011,0x151d27,-.005);
 const screen=slab(.071,.147,.001,0x38b594,-.006);
 screen.material.emissive.set(0x085748);
 slab(.026,.029,.003,0x405465,.006).position.set(.019,.056,.006);
 return g;
}

// Analytic two-link reach in world metres. Read original joint positions
// each frame after the idle animation. No bone lengths or scales are changed.
export function phonePose(root){
 const joints=new Map();
 root.traverse(b=>{if(b.isBone)joints.set(canonicalBoneName(b.name),b);});
 const shoulder=joints.get('R UpperArm'),elbow=joints.get('R Forearm'),hand=joints.get('R Hand'),head=joints.get('Head');
 if(!shoulder||!elbow||!hand||!head)return null;
 const phone=handset();
 phone.name='Téléphone';phone.visible=false;root.add(phone);
 const world=b=>b.getWorldPosition(new T.Vector3());
 function aim(b,next,target,weight){
  const origin=world(b),dir=world(next).sub(origin).normalize();
  const turn=new T.Quaternion().setFromUnitVectors(dir,target.clone().sub(origin).normalize());
  const parent=b.parent.getWorldQuaternion(new T.Quaternion());
  const desired=parent.clone().invert().multiply(turn).multiply(parent).multiply(b.quaternion);
  b.quaternion.slerp(desired,weight);
 }
 let lift=0,ear=0;
 function step(stage,dt){
  const smooth=1-Math.exp(-Math.min(.1,dt)*8);
  lift+=((stage?1:0)-lift)*smooth;
  ear+=((stage==='talk'?1:0)-ear)*smooth;
  phone.visible=lift>.09;
  if(lift<.002)return;
  const start=world(shoulder),mid=world(elbow),end=world(hand),face=world(head);
  const a=start.distanceTo(mid),b=mid.distanceTo(end);
  if(a<.01||b<.01){phone.visible=false;return;}
  const heading=root.getWorldQuaternion(new T.Quaternion());
  const forward=new T.Vector3(0,0,1).applyQuaternion(heading);
  const side=new T.Vector3(1,0,0).applyQuaternion(heading);
  side.multiplyScalar(start.clone().sub(face).dot(side)<0?-1:1);
  const target=face.clone().addScaledVector(side,.075+.066*ear).addScaledVector(forward,.33-.29*ear);
  target.y+=-.17+.19*ear;
  const ray=target.clone().sub(start),d=T.MathUtils.clamp(ray.length(),Math.abs(a-b)+.002,a+b-.002);
  ray.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  const bend=side.clone().multiplyScalar(.32).addScaledVector(forward,.48);
  bend.y=-1;bend.addScaledVector(ray,-bend.dot(ray)).normalize();
  const joint=start.clone().addScaledVector(ray,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
  aim(shoulder,elbow,joint,lift);
  aim(elbow,hand,target,lift);
  phone.position.copy(root.worldToLocal(world(hand).addScaledVector(side,-.025)));
  phone.position.y+=.05;
  phone.rotation.set(-.42*(1-ear),ear*(side.dot(new T.Vector3(1,0,0).applyQuaternion(heading)))*Math.PI/2,.08);
  head.rotateX(lift*(1-ear)*.21);
  head.rotateZ(ear*.08);
 }
 return {step,phone,dispose(){phone.removeFromParent();for(const mesh of phone.children){mesh.geometry.dispose();mesh.material.dispose();}}};
}
