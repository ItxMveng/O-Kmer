import * as T from 'three';

// OSM node anchors the memorial; the apparent stair axis is corroborated by
// the aerial image, not by the imprecise camera metadata of archived photos.
export const LECLERC_NODE='node-2292701978';
const bearing=.12,c=Math.cos(bearing),s=Math.sin(bearing);
const pedestal=1.46;
export function leclercPlan(world,places){
 const place=places.find(p=>p.id===LECLERC_NODE);
 if(!place?.point)return null;
 const [x,z]=place.point;
 const point=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
 const local=(px,pz)=>[(px-x)*c+(pz-z)*s,-(px-x)*s+(pz-z)*c];
 const footprint=[0,-pedestal,pedestal].flatMap(u=>[-pedestal,0,pedestal].map(v=>point(u,v)));
 if(footprint.some(([x,z])=>world.roadSurfaceAt(x,z)||world.blocked(x,z,.12)))return null;
 const heights=footprint.map(([x,z])=>world.surfaceY(x,z));
 if(!heights.every(Number.isFinite)||Math.max(...heights)-Math.min(...heights)>.8)return null;
 const y=Math.max(...heights)+.035;
 const blocked=(px,pz,r=.35)=>{
  const [u,v]=local(px,pz);
  return Math.hypot(Math.max(0,Math.abs(u)-pedestal),Math.max(0,Math.abs(v)-pedestal))<r;
 };
 return {x,z,y,point,local,blocked};
}

export function leclercCamera(world,plan,wide=false){
 if(!plan)return null;
 for(const [u,v] of wide?[[21,14],[18,10],[16,8]]:[[11.6,0],[12,.6],[10.4,-.5]]){
  const [x,z]=plan.point(u,v);
  if(world.roadSurfaceAt(x,z)||world.blocked(x,z,.42))continue;
  return {x,z,eye:wide?2.45:1.75,targetX:plan.x,targetZ:plan.z,rise:wide?3.3:3.85,fov:wide?58:47,minAspect:4/3};
 }
 return null;
}

export function addLeclerc(scene,world,places,enabled=true){
 const p=leclercPlan(world,places);
 if(!p||!enabled)return p;
 const g=new T.Group();g.name='Monument Leclerc–Éboué (obélisque)';g.position.set(p.x,p.y,p.z);g.rotation.y=-bearing;
 const m=color=>new T.MeshStandardMaterial({color,roughness:.9,side:T.DoubleSide});
 const light=m('#d9d4c7'),step=m('#a4a8a6'),ochre=m('#d7ba78'),groove=m('#c0a266'),dark=m('#303530'),metal=m('#707974');
 function box(d,h,w,u,y,v,mat){
  const o=new T.Mesh(new T.BoxGeometry(d,h,w),mat);
  o.position.set(u,y,v);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
 }
 // Only the two risers of the grey pedestal. The larger garden stair and
 // boundary are unchanged while their present-day access is unverified.
 box(2.92,.17,2.92,0,.065,0,light);
 box(2.25,.25,2.25,0,.255,0,step);
 box(1.02,4.52,1.14,0,2.63,0,ochre);
 for(const side of [-1,1]){
  box(.89,3.98,.27,0,2.34,side*.63,ochre);
  box(.74,3.26,.19,0,1.99,side*.81,ochre);
  box(.026,3.54,.043,.47,2.15,side*.63,groove);
  box(.026,2.88,.038,.39,1.82,side*.80,groove);
 }
 box(.71,.95,.77,0,5.34,0,ochre);
 box(.48,.78,.49,0,6.18,0,ochre);
 box(.055,.44,.69,.542,4.64,0,dark);
 box(.046,.46,.046,.388,5.27,0,dark);
 box(.046,.046,.221,.393,5.41,0,dark);
 box(.046,.046,.302,.395,5.26,0,dark);
 for(const v of [-.35,.35]){
  const pole=new T.Mesh(new T.CylinderGeometry(.013,.016,2.26,8),metal);
  pole.position.set(-.23,7.27,v);g.add(pole);
 }
 box(.023,.026,.87,-.23,8.39,0,metal);
 scene.add(g);
 return p;
}
