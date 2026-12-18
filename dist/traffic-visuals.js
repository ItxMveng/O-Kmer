import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2;
const splits=new WeakMap();
const wheelName=/^corolla-wheel/;

// UV windows from the original yellow sedan atlas. The margins keep the
// photographed roof trim and pillars on the opaque, shadow-casting shell.
const windows=[
 [.012,.171,.281,.511], [.655,.860,.102,.203],
 [.078,.433,.215,.297], [.712,.816,.566,.924]
];
function isWindow(u,v,y){
 if(y<.080||y>.333)return false;
 return windows.some(([a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d);
}
const taxiWheels=[[-.323,-.175,-.573],[.323,-.175,-.573],[-.323,-.175,.577],[.323,-.175,.577]];
const motoWheels=[[0,-.293,-.657],[0,-.281,.656]];
function split(geometry){
 if(splits.has(geometry))return splits.get(geometry);
 const p=geometry.getAttribute('position'),uv=geometry.getAttribute('uv'),ix=geometry.index;
 const centers=taxiWheels;
 const grouped=centers.map(()=>[]),body=[],glass=[];
 if(!ix||!uv)return null;
 for(let i=0;i<ix.count;i+=3){
  const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2),tri=[a,b,c];
  const wheel=centers.findIndex(([x,y,z])=>tri.every(j=>{
   const dx=Math.abs(p.getX(j)-x),dy=p.getY(j)-y,dz=p.getZ(j)-z;
   return dx<=.0575&&dy*dy+dz*dz<=.162*.162;
  }));
  if(wheel>=0)grouped[wheel].push(a,b,c);
  else if(tri.some(j=>isWindow(uv.getX(j),uv.getY(j),p.getY(j))))glass.push(a,b,c);
  else body.push(a,b,c);
 }
 const sub=(ids)=>{
  // Share the original GPU vertex buffers; upload only new triangle indices.
  const g=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(geometry.attributes))g.setAttribute(name,attr);
  g.setIndex(ids);
  g.boundingBox=geometry.boundingBox?.clone()??null;
  g.boundingSphere=geometry.boundingSphere?.clone()??null;
  return g;
 };
 if(grouped.some(a=>a.length<30))return null;
 const result={body:sub(body),wheels:grouped.map(sub),centers,glass:glass.length?sub(glass):null};
 splits.set(geometry,result);
 return result;
}
const panes=new WeakMap();
function glassMaterial(original){
 if(panes.has(original))return panes.get(original);
 const pane=original.clone();
 pane.transparent=true;
 pane.depthWrite=false;
 pane.onBeforeCompile=shader=>{
  // The lens blends across the actual atlas tint, not on triangle boundaries.
  // Keep the frame opaque even though candidate triangles overlap the trim.
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec3 c = diffuseColor.rgb;
  float dark = 1.0 - smoothstep(.16, .225, max(c.r, max(c.g, c.b)));
  float neutral = 1.0 - smoothstep(.027, .067, abs(c.r - c.b));
  diffuseColor.a *= mix(1.0, .34, dark * neutral);
  `);
 };
 pane.customProgramCacheKey=()=> 'okmer-taxi-glass-v1';
 panes.set(original,pane);
 return pane;
}
const interiorMat=new T.MeshStandardMaterial({color:'#30302d',roughness:.96});
const skin=new T.MeshStandardMaterial({color:'#815642',roughness:.89});
const hair=new T.MeshStandardMaterial({color:'#29201b',roughness:.94});
const fabrics=['#80604f','#65765c','#58748b','#909080'].map(color=>new T.MeshStandardMaterial({color,roughness:.9}));
const ball=new T.SphereGeometry(1,10,7);
const cube=new T.BoxGeometry(1,1,1);
const cap=new T.SphereGeometry(1,16,10,0,TAU,0,Math.PI*.61);
const helmetColors=['#30353a','#5b2523','#29475a','#4e5143'].map(color=>new T.MeshStandardMaterial({color,roughness:.48}));
const tireRadii={taxi:.156,moto:.285};

function mesh(group,g,m,x,y,z,sx,sy,sz){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);group.add(o);return o;
}
const cabinPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.90});
const seatGeometries=new Map();
let cabinGeometry=null;
function coloredParts(root){
 const parts=[];
 for(const node of root.children){
  node.updateMatrix();
  const g=node.geometry.clone().applyMatrix4(node.matrix);
  const a=new Float32Array(g.attributes.position.count*3),c=node.material.color;
  for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g);
 }
 const result=mergeGeometries(parts);
 for(const p of parts)p.dispose();
 return result;
}
function carSeat(group,seed,x,z,ke80){
 const torso=ke80?.77:.87;
 const person=new T.Group();person.position.set(x,0,z);group.add(person);
 const style=Math.abs(seed)%fabrics.length,key=[style,Number(ke80),Number(x>-.35)].join(':');
 let geometry=seatGeometries.get(key);
 if(!geometry){
  const fabric=fabrics[style],parts=new T.Group();
  // Occupants remain below the roof; nothing is stuck onto the window surface.
  mesh(parts,ball,fabric,-.04,torso,0,.14,.245,.173).rotation.z=-.12;
  mesh(parts,ball,skin,.034,torso+.231,0,.091,.119,.088);
  mesh(parts,cap,hair,.015,torso+.28,0,.094,.084,.093);
  if(x>-.35){
   for(const side of [-1,1])mesh(parts,ball,fabric,.11,torso+.04,side*.132,.195,.057,.045).rotation.z=-.06;
   for(const side of [-1,1])mesh(parts,ball,skin,.267,torso+.066,side*.133,.043,.039,.037);
  }
  geometry=coloredParts(parts);seatGeometries.set(key,geometry);
 }
 person.add(new T.Mesh(geometry,cabinPaint));return person;
}
function carCabin(){
 if(cabinGeometry)return cabinGeometry;
 const parts=new T.Group();
 mesh(parts,cube,interiorMat,-.16,.54,0,2.13,.14,1.42);
 mesh(parts,cube,interiorMat,.53,.78,0,.24,.14,1.18);
 for(const x of [.02,-.68])for(const z of [-.30,.30])mesh(parts,ball,interiorMat,x-.13,.79,z,.14,.31,.215);
 return cabinGeometry=coloredParts(parts);
}

// Imported motorcycle models are oriented along +Z; traffic follows +X.
export function orientTrafficBike(g){
 const body=new T.Group();
 body.add(...g.children.slice());
 body.rotation.y=Math.PI/2;g.add(body);
}
const alloy=new T.MeshStandardMaterial({color:'#52595e',metalness:.62,roughness:.43});
const bikeRim=sideWidth=>{
 const parts=[];
 for(const sign of [-1,1]){
  const x=sign*sideWidth;
  parts.push(new T.TorusGeometry(.191,.012,6,24).rotateY(Math.PI/2).translate(x,0,0));
  const hub=new T.CylinderGeometry(.047,.047,.013,10,1).rotateZ(Math.PI/2).translate(x,0,0);
  parts.push(hub);
  for(let n=0;n<6;n++){
   const a=n*TAU/6;
   parts.push(new T.BoxGeometry(.012,.139,.026).translate(x,.113,0).rotateX(a));
  }
 }
 const rim=mergeGeometries(parts);
 for(const part of parts)part.dispose();
 return rim;
};
// The stock bike is a single welded surface. Leave its photographic rubber
// and forks intact, and animate the light alloy rims on the measured axles.
const motoRims=[bikeRim(.092),bikeRim(.072)];
export function attachTrafficWheels(g,bike,isBase){
 const wheels=[];
 const axleFor=o=>new T.Vector3(0,0,1).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()).invert());
 if(!isBase){
  g.traverse(o=>{if(wheelName.test(o.name))wheels.push({pivot:o,radius:.291,rest:o.quaternion.clone(),axis:axleFor(o)});});
  return wheels;
 }
 let shell=null;
 g.traverse(o=>{if(o.isMesh&&!shell)shell=o;});
 if(!shell)return wheels;
 if(bike){
  for(const [i,center] of motoWheels.entries()){
   const pivot=new T.Group();pivot.position.set(...center);shell.add(pivot);
   const rim=new T.Mesh(motoRims[i],alloy);rim.name='Jante mobile';pivot.add(rim);
   wheels.push({pivot,radius:tireRadii.moto*shell.getWorldScale(new T.Vector3()).x,rest:pivot.quaternion.clone(),axis:axleFor(pivot)});
  }
  return wheels;
 }
 const sections=split(shell.geometry);
 if(!sections)return wheels;
 shell.geometry=sections.body;
 if(sections.glass){
  const glass=new T.Mesh(sections.glass,glassMaterial(shell.material));glass.name='Vitrages mobiles';glass.renderOrder=1;shell.add(glass);
 }
 for(let i=0;i<sections.wheels.length;i++){
  const center=sections.centers[i],pivot=new T.Group();
  pivot.position.set(...center);shell.add(pivot);
  const tire=new T.Mesh(sections.wheels[i],shell.material);
  tire.position.copy(pivot.position).negate();
  // Shadows are already cast by the body; don't re-draw the tires per light.
  tire.receiveShadow=true;pivot.add(tire);
  const scale=shell.getWorldScale(new T.Vector3()).x;
  wheels.push({pivot,radius:tireRadii.taxi*scale,rest:pivot.quaternion.clone(),axis:axleFor(pivot)});
 }
 return wheels;
}
const turn=new T.Quaternion();
export function setWheelDistance(wheels,distance){
 for(const w of wheels)w.pivot.quaternion.copy(w.rest).multiply(turn.setFromAxisAngle(w.axis,(-distance/w.radius)%TAU));
}

export function addCarOccupants(car,seed,isBase){
 const ke80=car.userData.assetId==='toyota_corolla_ke80';
 if(!isBase&&!ke80)return null;
 const root=new T.Group();root.name='Occupants assis';car.add(root);
 if(isBase)root.add(new T.Mesh(carCabin(),cabinPaint));
 carSeat(root,seed,.11,-.31,ke80);
 const rear=carSeat(root,seed+1,-.60,.31,ke80);
 const second=seed%5===1&&!car.userData.taxi?carSeat(root,seed+2,.11,.31,ke80):null;
 let visible=false;
 root.visible=false;rear.visible=false;
 return {
  update(distanceSq,hasPassenger){
   // Opaque car interiors and the people add no draw calls at street distance.
   const show=distanceSq<46*46;
   if(visible!==show){root.visible=visible=show;}
   rear.visible=show&&hasPassenger;
   if(second)second.visible=show;
  }
 };
}

const vec=(x,y,z)=>new T.Vector3(x,y,z);
function aim(bone,child,goal){
 const from=bone.getWorldPosition(vec()), now=child.getWorldPosition(vec()).sub(from).normalize();
 const desired=goal.clone().sub(from).normalize();
 const delta=new T.Quaternion().setFromUnitVectors(now,desired);
 const parent=bone.parent.getWorldQuaternion(new T.Quaternion());
 bone.quaternion.premultiply(parent.clone().invert().multiply(delta).multiply(parent));
 bone.updateWorldMatrix(true,true);
}
// Return a two-bone solution with a deliberate bend pole for knees/elbows.
// Edges remain inside the actual rig lengths instead of scaling limbs.
export function bentLimb(origin,goal,pole,upper,lower){
 const direction=goal.clone().sub(origin),distance=direction.length();
 direction.divideScalar(distance||1);
 const length=Math.max(Math.abs(upper-lower)+.0001,Math.min(distance,upper+lower-.0001));
 const reach=(upper*upper-lower*lower+length*length)/(2*length);
 const bend=pole.clone().addScaledVector(direction,-pole.dot(direction)).normalize();
 return {joint:origin.clone().addScaledVector(direction,reach).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-reach*reach))),end:origin.clone().addScaledVector(direction,length)};
}
function limb(a,b,c,goal,pole){
 const origin=a.getWorldPosition(vec()),middle=b.getWorldPosition(vec()),end=c.getWorldPosition(vec());
 const fit=bentLimb(origin,goal,pole,origin.distanceTo(middle),middle.distanceTo(end));
 aim(a,b,fit.joint);aim(b,c,fit.end);
}
export function seatMotorcyclist(rig,seed=0){
 const bones={};
 rig.traverse(o=>{if(o.isBone)bones[o.name]=o;});
 if(!['hips','head','neck','thighL','thighR','shinL','shinR','footL','footR','toeL','toeR','handL','handR','fingerL','fingerR','upperArmL','upperArmR','forearmL','forearmR'].every(n=>bones[n]))return null;
 // Solve once while detached. The entire pose then shares the chassis tilt.
 rig.rotation.order='YXZ';rig.rotation.set(.44,Math.PI/2,0);
 rig.updateWorldMatrix(true,true);
 rig.position.copy(vec(-.20,.96,0).sub(bones.hips.getWorldPosition(vec())));
 rig.updateWorldMatrix(true,true);
 for(const side of ['L','R']){
  const z=side==='L'?-1:1;
  limb(bones['thigh'+side],bones['shin'+side],bones['foot'+side],vec(-.24,.46,z*.207),vec(1,-.02,z*.30));
  aim(bones['foot'+side],bones['toe'+side],bones['foot'+side].getWorldPosition(vec()).add(vec(.13,-.022,z*.018)));
  limb(bones['upperArm'+side],bones['forearm'+side],bones['hand'+side],vec(.35,1.20,z*.34),vec(-.1,-1,z*.18));
  aim(bones['hand'+side],bones['finger'+side],bones['hand'+side].getWorldPosition(vec()).add(vec(.055,-.05,-z*.018)));
 }
 // Lift the gaze while keeping the shoulders inclined toward the bars.
 aim(bones.neck,bones.head,bones.neck.getWorldPosition(vec()).add(vec(.025,1,0)));
 const head=bones.head.getWorldPosition(vec());
 const helmet=mesh(rig,cap,helmetColors[Math.abs(seed)%helmetColors.length],0,0,0,.124,.130,.128);
 helmet.rotation.x=-.30;
 helmet.position.copy(rig.worldToLocal(head.add(vec(-.075,.046,0))));
 return bones;
}
