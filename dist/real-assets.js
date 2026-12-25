import {vehiclePaint} from './crowd-space.js';
import {gaitPose,cycleLength,gaitProfile,footPath,solveLeg} from './gait.js';
import {sniJacketPixel} from './poste-sni-wardrobe.js';
import {canonicalBoneName} from './avatar-rig.js';
import {loadExpansion,selectAsset} from './asset-pack.js';
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {preloadDistanceLods,registerDistanceLod} from './distance-lod.js';
import {clone} from './vendor/utils/SkeletonUtils.js';
let library,previewPromise,personPromise;
function basePerson(loader){return personPromise||=loader.loadAsync('assets/person-animated.glb').catch(error=>{personPromise=null;throw error;});}
export function loadPreviewAssets(){return previewPromise||=(async()=>{
 const [person,expansion]=await Promise.all([basePerson(new GLTFLoader()),loadExpansion({charactersOnly:true})]);
 // A preview finishing late must not replace the complete in-game library.
 return library||={person,hero:person,textures:{},expansion};
})().catch(error=>{previewPromise=null;throw error;});}
export async function loadRealAssets({sector=null,highResolutionHero=true,light=false}={}){
 const loader=new GLTFLoader(),person=basePerson(loader),browser=typeof Image!=='undefined',textures={};
 if(browser)void preloadDistanceLods();
 const hero=browser&&highResolutionHero?loader.loadAsync('assets/person-hero.glb').catch(()=>person):person;
 const variants=browser?Promise.all(['person-blue','person-green','person-red','person-cream','person-grey','person-violet','sedan-silver','sedan-white','sedan-blue','sedan-red'].map(async name=>{
  try{const tex=await new T.TextureLoader().loadAsync(`assets/variants/${name}.webp`);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;textures[name]=tex;}
  catch(e){console.warn('Variante texture indisponible',name,e);}
 })):Promise.resolve();
 const [core,displayHero,expansion]=await Promise.all([
  Promise.all([person,...['taxi-sedan','motorcycle','tree-lod','shrub-lod'].map(n=>loader.loadAsync(`assets/${n}.glb`).then(a=>registerDistanceLod(n,a)))]),
  hero,loadExpansion({sector,light}),variants
 ]);
 const [body,car,bike,tree,shrub]=core;
 return library={person:body,hero:displayHero,car,bike,tree,shrub,textures,expansion};
}
export function realAssets(){return library;}
function normalize(model,height,axis='y',rotation=0){const root=new T.Group();root.add(model);model.rotation.y+=rotation;root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),s=height/Math.max(.001,size[axis]);model.scale.multiplyScalar(s);root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),c=b.getCenter(new T.Vector3());model.position.sub(new T.Vector3(c.x,b.min.y,c.z));root.updateMatrixWorld(true);return root;}
function tint(model,color,map=null){const mats=new Map();model.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const convert=m=>{if(!mats.has(m)){const n=m.clone();if(color)n.color.multiply(new T.Color(color));if(map)n.map=map;mats.set(m,n);}return mats.get(m);};o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);});}
// Conservative masks for the original 1024px Rocketbox body atlases.
// Only interior clothing pixels are recolored; skin, hands, shoes and accessories remain intact.
const clothingCache=new WeakMap();
const bodyMasks={
 f007_body:sniJacketPixel,
 m007_body:(x,y,r,g,b)=>y<.79&&b>r*1.04&&g>r*.96,
 cm012_body:(x,y,r,g,b)=>((x>.33&&x<.67&&y>.05&&y<.82)||((x<.29||x>.71)&&y>.43&&y<.56))&&r>g*1.35&&g>b*1.12&&r>85,
 m102_body:(x,y,r,g,b)=>y<.80&&b>r*1.6&&b>g*1.13&&b>45,
 m016_body:(x,y,r,g,b)=>y<.78&&Math.max(r,g,b)<105&&Math.max(r,g,b)-Math.min(r,g,b)<18&&Math.max(r,g,b)>18
};
function clothingTexture(map,name,style,crowd=false){
 const key=(crowd?"street-":"")+style;
 const mask=bodyMasks[name],color={blue:[80,125,185],cream:[186,170,135],green:[77,123,82],red:[155,65,57],violet:[120,85,155],grey:[92,98,105],ochre:[209,157,48]}[style];
 if(!mask||!color||!map?.image||typeof document==='undefined')return null;
 let cached=clothingCache.get(map);if(!cached){cached=new Map();clothingCache.set(map,cached);}if(cached.has(key))return cached.get(key);
 try{const img=map.image,scale=crowd?Math.min(1,512/Math.max(img.width,img.height)):1,w=Math.round(img.width*scale),h=Math.round(img.height*scale),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2];if(!mask(x/w,y/h,r,g,b))continue;const luminance=(.2126*r+.7152*g+.0722*b)/100,l=name==='f007_body'?Math.min(1.08,.46+luminance*1.22):luminance;for(let k=0;k<3;k++)d[i+k]=Math.min(255,Math.round(.22*d[i+k]+.78*color[k]*l));}
 ctx.putImageData(pixels,0,0);const tex=map.clone();tex.source=new T.Source(canvas);tex.needsUpdate=true;cached.set(key,tex);return tex;}catch{return null;}
}
// Rocketbox assets have Bip01/Bip02 bones but no embedded clips.
export function playableModels(){return (library?.expansion||[]).filter(e=>e.asset&&(e.proceduralWalk===true||(!e.stationaryOnly&&['man','woman','child'].includes(e.role)&&['Idle','Walk'].every(n=>e.asset.animations.some(a=>a.name===n)))));}
// Pose in avatar space: relax arms using actual shoulder-to-elbow vectors,
 // then add a small reciprocal gait. Never assume a particular bone's local axis.
export function rocketboxWalk(model,seed=0){
 const bones=new Map();model.traverse(b=>{if(b.isBone)bones.set(canonicalBoneName(b.name),b);});
 const required=['L Thigh','R Thigh','L Calf','R Calf','L UpperArm','R UpperArm','L Forearm','R Forearm'];
 if(!required.every(n=>bones.has(n)))return null;
 const rest=new Map([...bones.values()].map(b=>[b,b.quaternion.clone()]));
 const parentQ=new T.Quaternion(),rootQ=new T.Quaternion(),delta=new T.Quaternion(),localAxis=new T.Vector3();
 const xAxis=new T.Vector3(1,0,0),yAxis=new T.Vector3(0,1,0),zAxis=new T.Vector3(0,0,1);
 const frameX=new T.Vector3(),frameY=new T.Vector3(),frameZ=new T.Vector3();
 let previousParent=null;
 function rotate(name,axis,angle){
  const b=bones.get(name);if(!b||angle===0)return;
  // Consecutive siblings, or rotations of the same bone, leave their parent unchanged.
  if(b.parent!==previousParent){b.parent.getWorldQuaternion(parentQ).invert();previousParent=b.parent;}
  localAxis.copy(axis===xAxis?frameX:axis===yAxis?frameY:frameZ).applyQuaternion(parentQ);
  b.quaternion.premultiply(delta.setFromAxisAngle(localAxis,angle));
 }
 // Derive the hanging-arm pose from geometry in the model coordinate system.
 model.updateWorldMatrix(true,true);
 for(const side of ['L','R']){
  const upper=bones.get(side+' UpperArm'),elbow=bones.get(side+' Forearm');
  const p=upper.getWorldPosition(new T.Vector3()),e=elbow.getWorldPosition(new T.Vector3());
  model.getWorldQuaternion(rootQ);
  const direction=e.sub(p).normalize().applyQuaternion(rootQ.clone().invert());
  const desired=new T.Vector3(Math.sign(direction.x||1)*.135,-.98,-.105).normalize();
  const adjust=new T.Quaternion().setFromUnitVectors(direction,desired);
  upper.parent.getWorldQuaternion(parentQ);
  const relative=parentQ.clone().invert().multiply(rootQ);
  upper.quaternion.premultiply(relative.clone().multiply(adjust).multiply(relative.invert()));
  upper.updateMatrixWorld(true);rest.set(upper,upper.quaternion.clone());
 }
 const legs=['L','R'].map((side,i)=>{
  const at=name=>bones.get(side+' '+name)?.getWorldPosition(new T.Vector3());
  const h=at('Thigh'),k=at('Calf'),f=at('Foot');
  if(!f)return null;
  const a=Math.hypot(k.z-h.z,h.y-k.y),b=Math.hypot(f.z-k.z,k.y-f.y);
  return {a,b,upper:Math.atan2(h.z-k.z,h.y-k.y),lower:Math.atan2(k.z-f.z,k.y-f.y),
    height:h.y-f.y,width:Math.abs(h.x),sign:i?-1:1,side,path:{}};
 });
 const length=legs[0]?legs[0].a+legs[0].b:.81;
 const profile=gaitProfile(seed,length),baseX=model.position.x;
 let previousHeading=null,bank=0;
 let blend=0,gesture=0,last=null,phase=0,running=0,velocity=1.48;

 const baseY=model.position.y,pose=[],point=new T.Vector3(),worldScale=new T.Vector3();
 const contacts=['L Foot','R Foot','L Toe0','R Toe0'].map(n=>bones.get(n)).filter(Boolean)
  .map(b=>({bone:b,rest:b.getWorldPosition(point).y-model.getWorldPosition(new T.Vector3()).y}));
 const animate=(time,moving,activity='walk',speed=1.48)=>{
  const dt=last===null?0:Math.min(.1,Math.max(0,time-last));last=time;
  // Read the actor heading (the preview rotates independently). Lead turns
  // with the eyes and shoulders, while both feet remain on the support plane.
  const heading=model.parent?.parent?.rotation.y??0;
  const change=heading-(previousHeading??heading);
  previousHeading=heading;
  const rate=dt>0&&moving?Math.atan2(Math.sin(change),Math.cos(change))/dt:0;
  bank+=(Math.max(-1,Math.min(1,rate/3))-bank)*(1-Math.exp(-dt*9));
  const pace=moving?Math.max(.05,Math.min(7,speed)):0;
  const walkEase=1-Math.exp(-dt*12);
  blend+=(Math.min(1,pace/.86)-blend)*walkEase;
  running+=(Math.min(1,Math.max(0,(pace-1.9)/1.4))-running)*(1-Math.exp(-dt*8));
  if(moving)velocity+=(pace-velocity)*walkEase;
  const span=cycleLength(velocity,profile);
  phase=(phase+dt*pace/span)%1;
  animate.stepLength=span/2;
  const cycle=phase*2*Math.PI;
  for(const [bone,pose] of rest)bone.quaternion.copy(pose);
  model.position.y=baseY;
  const sway=Math.sin(cycle-.18);
  model.position.x=baseX+profile.scale*profile.sway*sway*blend*(1-.5*running);
  const twist=Math.cos(cycle+profile.offset)*blend;
  const roll=.036*sway*blend;
  let drop=length*(.028+.028*Math.cos(2*cycle-.55));
  for(const leg of legs)if(leg){
   const path=footPath(phase+(leg.sign<0?.5:0),span,profile.scale,leg.path);
   path.forward-=leg.sign*leg.width*.065*twist;
   path.down=leg.height+leg.sign*leg.width*roll-path.up;
   const limit=Math.sqrt(Math.max(0,(leg.a+leg.b)**2-path.forward**2));
   drop=Math.max(drop,path.down-limit+.003);
  }
  // Unlike the bones, the actor root doesn't rotate during a pose calculation.
  model.getWorldQuaternion(rootQ);
  frameX.copy(xAxis).applyQuaternion(rootQ);frameY.copy(yAxis).applyQuaternion(rootQ);frameZ.copy(zAxis).applyQuaternion(rootQ);
  previousParent=null;
  rotate('Pelvis',yAxis,-.065*twist);
  rotate('Pelvis',zAxis,roll);
  rotate('Spine',zAxis,-.067*Math.sin(cycle)*blend);
  rotate('Spine',xAxis,(.045+.15*running)*blend);
  rotate('Spine1',yAxis,(.15+.09*running)*twist);
  rotate('Neck',yAxis,-.082*twist+.23*bank);
  rotate('Spine',zAxis,-bank*(.048+.065*running)*blend);
  rotate('Spine1',yAxis,.09*bank);
  rotate('Head',xAxis,-(.037+.115*running)*blend+.012*Math.sin(2*cycle)*blend);
  rotate('Spine',xAxis,.011*Math.sin(time*1.94+seed)*(1-blend));
  const idle=1-blend;rotate('Head',yAxis,.075*Math.sin(time*.7)*idle);rotate('Neck',zAxis,.018*Math.sin(time*.93)*idle);
  gesture+=(Number(activity==='talk'||activity==='vendor')-gesture)*(1-Math.exp(-dt*6));
  if(gesture>.002){const amount=idle*gesture;rotate('R UpperArm',xAxis,-.15*amount);rotate('R Forearm',xAxis,-(.30+.10*Math.sin(time*2.7))*amount);rotate('Head',xAxis,.035*Math.sin(time*2)*amount);}
  for(const side of ['L','R']){
   const leg=legs[side==='L'?0:1],t=phase+(side==='L'?0:.5);
   let [hip,knee,sole]=gaitPose(t,running,pose);
   const [,,,arm,elbow]=gaitPose(t-profile.lag,running,pose);
   if(leg){
    const p=leg.path;
    solveLeg(leg,p.forward,p.down-drop,p);
    hip=p.hip+(hip-p.hip)*running;
    knee=p.knee+(knee-p.knee)*running;
    sole=p.pitch+(sole-p.pitch)*running;
    rotate(side+' Thigh',zAxis,-roll);
    rotate(side+' Thigh',yAxis,.065*twist);
   }
   rotate(side+' Thigh',xAxis,hip*blend);
   rotate(side+' Calf',xAxis,knee*blend);
   rotate(side+' Foot',xAxis,(sole-hip-knee)*blend);
   const sweep=2*Math.PI*(t-profile.lag);
   const swing=arm*profile.arms+.055+.12*running;
   rotate(side+' Clavicle',yAxis,(side==='L'?1:-1)*.045*Math.cos(sweep)*blend);
   rotate(side+' UpperArm',xAxis,swing*blend+.014*Math.sin(time*1.7+(side==='L'?1:-1)));
   rotate(side+' UpperArm',zAxis,(side==='L'?1:-1)*(.034+.028*Math.sin(sweep))*blend);
   rotate(side+' Forearm',xAxis,elbow*blend-.155*(1-blend));
   rotate(side+' Hand',xAxis,.064*Math.sin(t*2*Math.PI-.58)*blend);
  }
  // Ground the lowest ankle/toe after posing. Account for the GLB parent's scale.
  if(contacts.length&&model.parent){
   const y=model.getWorldPosition(point).y;
   let lift=Infinity;
   for(const c of contacts)lift=Math.min(lift,c.bone.getWorldPosition(point).y-y-c.rest);
   const scale=model.parent.getWorldScale(worldScale).y;
   model.position.y=baseY-Math.max(-.13,Math.min(.16,lift/scale))
    +.038*running*Math.max(0,-Math.cos(2*cycle));
  }
 };
 return animate;
}
export function realPerson(seed,options={},asset=library?.person){
 if(options.hero)asset=library?.hero||asset;
 const entries=library?.expansion||[],role=options.role||(['man','woman','child'][Math.abs(seed)%3]);
 const index=Math.abs(Math.trunc(seed));let extra=null;
 if(!options.baseOnly){
  if(options.modelId)extra=playableModels().find(e=>e.id===options.modelId);
  if(!extra){
   const candidates=entries.filter(e=>e.role===role&&!e.reviewOnly&&(!e.stationaryOnly||options.stationary===true||e.proceduralWalk));
   if(candidates.length)extra=candidates[index%candidates.length];
   else if(!options.stationary){const fallback=playableModels().filter(e=>e.role==='man');extra=fallback[index%fallback.length];}
  }
 }
 if(extra?.asset)asset=extra.asset;if(!asset)throw Error('Personnage GLB non chargé');
 const model=clone(asset.scene),names=['blue','green','red','cream','grey','violet'],style=options.style||names[Math.abs(seed)%names.length];
 tint(model,null,extra?null:library?.textures['person-'+(style==='ochre'?'cream':style)]);
 // Preserve skin, face and baked details. Only separately identified garment materials can be tinted.
 let garmentCount=0;const palette={blue:'#739bd5',cream:'#e9d8b7',green:'#80a87a',red:'#ca7777',violet:'#a68abf',grey:'#858990'};
 if(extra){const seen=new Set();model.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(seen.has(m))continue;seen.add(m);if(bodyMasks[m.name]){garmentCount++;if(options.style){const tex=clothingTexture(m.map,m.name,style,options.crowd);if(tex)m.map=tex;}continue;}if(!/(shirt|trouser|pants|jacket|clothing|garment|uniform|dress|skirt|vest|jeans)/i.test(m.name||''))continue;if(/skin|face|head|body|atlas/i.test(m.name||''))continue;garmentCount++;if(options.style&&palette[style])m.color.multiply(new T.Color(palette[style]));}});}

 const g=normalize(model,extra?.height||options.height||1.65+(Math.abs(seed)%7)*.025,'y',extra?.yaw||0);
 g.userData.avatarHeight=extra?.height||options.height||1.65+(Math.abs(seed)%7)*.025;
 const procedural=extra?.proceduralWalk?rocketboxWalk(model,seed):null;
 const mixer=procedural?null:new T.AnimationMixer(model),action=n=>{const clip=mixer&&asset.animations.find(a=>a.name===n);return clip?mixer.clipAction(clip):null;},idle=action('Idle'),walk=action('Walk');let current=idle||walk,last=null;current?.play();
 return {g,get stepLength(){return procedural?.stepLength;},modelId:extra?.id||'original',customizable:!extra||garmentCount>0,animate(time,moving,activity='walk',speed=1.48){if(procedural){procedural(time,moving,activity,speed);return;}const next=moving?walk||idle:idle||walk;if(next&&next!==current){next.reset().play();current?.crossFadeTo(next,.2,false);current=next;}if(walk)walk.timeScale=Math.max(.55,Math.min(2.2,speed/1.48));mixer.update(last===null?0:Math.min(.1,Math.max(0,time-last)));last=time;}};
}
export function realVehicle(seed,bike=false,asset=bike?library?.bike:library?.car,options={}){const extra=(bike||seed%3!==0)?selectAsset((library?.expansion||[]).filter(e=>(!e.parkedOnly||options.parked)&&(!options.traffic||e.id!=='2008_toyota_corolla_photoscan')),bike?'utility-bike':'car',bike?Math.abs(seed):Math.max(0,Math.abs(seed)-Math.floor(Math.abs(seed)/3)-1)):null;if(extra?.asset)asset=extra.asset;const custom=asset===extra?.asset;if(!asset)throw Error('Véhicule GLB non chargé');const model=asset.scene.clone(true);const color=['taxi','silver','white','blue','red'][seed%5];tint(model,null,bike||custom?null:library?.textures['sedan-'+color]);
 if(custom)model.traverse(o=>{
  if(!o.isMesh)return;
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   const paint=vehiclePaint(extra.id,mat.name,seed);
   if(paint)mat.color.set(paint);
  }
 });
 const b=new T.Box3().setFromObject(model),s=b.getSize(new T.Vector3());const axis=bike?'z':'x';const rotate=(axis==='x'&&s.z>s.x)||(axis==='z'&&s.x>s.z)?Math.PI/2:0;const root=normalize(model,custom&&extra.length?extra.length:bike?2.05:4.25+(seed%3)*.10,axis,rotate+(custom?(extra.yaw||0):0));if(custom){root.userData.assetId=extra.id;root.userData.parkedOnly=!!extra.parkedOnly;}return root;}
