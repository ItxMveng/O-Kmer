import {loadExpansion,selectAsset} from './asset-pack.js';
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {clone} from './vendor/utils/SkeletonUtils.js';
let library,previewPromise;
export function loadPreviewAssets(){return previewPromise||=(async()=>{const loader=new GLTFLoader();const [person,expansion]=await Promise.all([loader.loadAsync('assets/person-animated.glb'),loadExpansion({charactersOnly:true})]);return library={person,hero:person,textures:{},expansion};})();}
export async function loadRealAssets(){const loader=new GLTFLoader();const [person,car,bike,tree,shrub]=await Promise.all(['person-animated','taxi-sedan','motorcycle','tree-lod','shrub-lod'].map(n=>loader.loadAsync(`assets/${n}.glb`)));const hero=typeof Image!=='undefined'?await loader.loadAsync('assets/person-hero.glb').catch(()=>person):person;const textures={};if(typeof Image!=='undefined'){const tl=new T.TextureLoader();await Promise.all(['person-blue','person-green','person-red','person-cream','person-grey','person-violet','sedan-silver','sedan-white','sedan-blue','sedan-red'].map(async name=>{try{const tex=await tl.loadAsync(`assets/variants/${name}.webp`);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;textures[name]=tex;}catch(e){console.warn('Variante texture indisponible',name,e);}}));}return library={person,hero,car,bike,tree,shrub,textures,expansion:await loadExpansion()};}
export function realAssets(){return library;}
function normalize(model,height,axis='y',rotation=0){const root=new T.Group();root.add(model);model.rotation.y+=rotation;root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),s=height/Math.max(.001,size[axis]);model.scale.multiplyScalar(s);root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),c=b.getCenter(new T.Vector3());model.position.sub(new T.Vector3(c.x,b.min.y,c.z));root.updateMatrixWorld(true);return root;}
function tint(model,color,map=null){const mats=new Map();model.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;const convert=m=>{if(!mats.has(m)){const n=m.clone();if(color)n.color.multiply(new T.Color(color));if(map)n.map=map;mats.set(m,n);}return mats.get(m);};o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);});}
// Conservative masks for the original 1024px Rocketbox body atlases.
// Only interior clothing pixels are recolored; skin, hands, shoes and accessories remain intact.
const clothingCache=new WeakMap();
const bodyMasks={
 m007_body:(x,y,r,g,b)=>y<.79&&b>r*1.04&&g>r*.96,
 cm012_body:(x,y,r,g,b)=>((x>.33&&x<.67&&y>.05&&y<.82)||((x<.29||x>.71)&&y>.43&&y<.56))&&r>g*1.35&&g>b*1.12&&r>85,
 m102_body:(x,y,r,g,b)=>y<.80&&b>r*1.6&&b>g*1.13&&b>45,
 m016_body:(x,y,r,g,b)=>y<.78&&Math.max(r,g,b)<105&&Math.max(r,g,b)-Math.min(r,g,b)<18&&Math.max(r,g,b)>18
};
function clothingTexture(map,name,style){
 const mask=bodyMasks[name],color={blue:[80,125,185],cream:[186,170,135],green:[77,123,82],red:[155,65,57],violet:[120,85,155],grey:[92,98,105]}[style];
 if(!mask||!color||!map?.image||typeof document==='undefined')return null;
 let cached=clothingCache.get(map);if(!cached){cached=new Map();clothingCache.set(map,cached);}if(cached.has(style))return cached.get(style);
 try{const img=map.image,w=img.width,h=img.height,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2];if(!mask(x/w,y/h,r,g,b))continue;const l=(.2126*r+.7152*g+.0722*b)/100;for(let k=0;k<3;k++)d[i+k]=Math.min(255,Math.round(.22*d[i+k]+.78*color[k]*l));}
 ctx.putImageData(pixels,0,0);const tex=map.clone();tex.image=canvas;tex.needsUpdate=true;cached.set(style,tex);return tex;}catch{return null;}
}
// Rocketbox assets have Bip01/Bip02 bones but no embedded clips.
export function playableModels(){return (library?.expansion||[]).filter(e=>e.asset&&e.proceduralWalk===true);}
function rocketboxWalk(model){
 const bones=new Map();model.traverse(b=>{if(b.isBone)bones.set(b.name.replace(/^Bip0[12][ _]*/,'').replace(/_/g,' '),b);});
 const required=['L Thigh','R Thigh','L Calf','R Calf','L UpperArm','R UpperArm'];
 if(!required.every(n=>bones.has(n)))return null;
 const rest=new Map([...bones.values()].map(b=>[b,b.quaternion.clone()]));
 const axis=new T.Vector3(1,0,0),q=new T.Quaternion(),parent=new T.Quaternion(),localAxis=new T.Vector3(),worldAxis=new T.Vector3(),facing=new T.Quaternion();
 const rotate=(name,angle)=>{const b=bones.get(name);if(!b)return;b.parent.getWorldQuaternion(parent);model.getWorldQuaternion(facing);worldAxis.copy(axis).applyQuaternion(facing);localAxis.copy(worldAxis).applyQuaternion(parent.invert());b.quaternion.copy(rest.get(b)).premultiply(q.setFromAxisAngle(localAxis,angle));b.updateMatrixWorld(true);};
 let blend=0,last=null;
 return (time,moving)=>{const dt=last===null?0:Math.min(.1,Math.max(0,time-last));last=time;blend+=(Number(moving)-blend)*Math.min(1,dt*9);const phase=time*8;for(const [side,sign] of [['L',1],['R',-1]]){const swing=Math.sin(phase)*sign;rotate(side+' Thigh',.25*swing*blend);rotate(side+' Calf',.30*Math.max(0,-swing)*blend);rotate(side+' UpperArm',-.15*swing*blend);rotate(side+' Forearm',.07*Math.sin(phase+sign)*blend);}};
}
export function realPerson(seed,options={},asset=library?.person){
 if(options.hero)asset=library?.hero||asset;
 const entries=library?.expansion||[],role=options.role||(['man','woman','child'][Math.abs(seed)%3]);
 const explicit=playableModels().find(e=>e.id===options.modelId);
 const candidates=entries.filter(e=>e.role===role&&!e.reviewOnly&&(!e.stationaryOnly||options.stationary===true||e.proceduralWalk));
 const extra=options.baseOnly?null:explicit||candidates[Math.abs(Math.trunc(seed))%candidates.length]||(!options.stationary?playableModels().filter(e=>e.role==='man')[Math.abs(Math.trunc(seed))%playableModels().filter(e=>e.role==='man').length]:null);
 if(extra?.asset)asset=extra.asset;if(!asset)throw Error('Personnage GLB non chargé');
 const model=clone(asset.scene),names=['blue','green','red','cream','grey','violet'],style=options.style||names[Math.abs(seed)%names.length];
 tint(model,null,extra?null:library?.textures['person-'+style]);
 // Preserve skin, face and baked details. Only separately identified garment materials can be tinted.
 let garmentCount=0;const palette={blue:'#739bd5',cream:'#e9d8b7',green:'#80a87a',red:'#ca7777',violet:'#a68abf',grey:'#858990'};
 if(extra){const seen=new Set();model.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(seen.has(m))continue;seen.add(m);if(bodyMasks[m.name]){garmentCount++;if(options.style){const tex=clothingTexture(m.map,m.name,style);if(tex)m.map=tex;}continue;}if(!/(shirt|trouser|pants|jacket|clothing|garment|uniform|dress|skirt|vest|jeans)/i.test(m.name||''))continue;if(/skin|face|head|body|atlas/i.test(m.name||''))continue;garmentCount++;if(options.style&&palette[style])m.color.multiply(new T.Color(palette[style]));}});}

 const g=normalize(model,extra?.height||options.height||1.65+(Math.abs(seed)%7)*.025,'y',extra?.yaw||0);
 g.userData.avatarHeight=extra?.height||options.height||1.65+(Math.abs(seed)%7)*.025;
 const procedural=extra?.proceduralWalk?rocketboxWalk(model):null;
 const mixer=new T.AnimationMixer(model),action=n=>{const clip=asset.animations.find(a=>a.name===n);return clip?mixer.clipAction(clip):null;},idle=action('Idle'),walk=action('Walk');let current=idle||walk,last=null;current?.play();
 return {g,modelId:extra?.id||'original',customizable:!extra||garmentCount>0,animate(time,moving){if(procedural){procedural(time,moving);return;}const next=moving?walk||idle:idle||walk;if(next&&next!==current){next.reset().play();current?.crossFadeTo(next,.2,false);current=next;}mixer.update(last===null?0:Math.min(.1,Math.max(0,time-last)));last=time;}};
}
export function realVehicle(seed,bike=false,asset=bike?library?.bike:library?.car,options={}){const extra=(bike||seed%3!==0)?selectAsset((library?.expansion||[]).filter(e=>!e.parkedOnly||options.parked),bike?'utility-bike':'car',bike?Math.abs(seed):Math.max(0,Math.abs(seed)-Math.floor(Math.abs(seed)/3)-1)):null;if(extra?.asset)asset=extra.asset;const custom=asset===extra?.asset;if(!asset)throw Error('Véhicule GLB non chargé');const model=asset.scene.clone(true);const color=['taxi','silver','white','blue','red'][seed%5];tint(model,null,bike||custom?null:library?.textures['sedan-'+color]);const b=new T.Box3().setFromObject(model),s=b.getSize(new T.Vector3());const axis=bike?'z':'x';const rotate=(axis==='x'&&s.z>s.x)||(axis==='z'&&s.x>s.z)?Math.PI/2:0;const root=normalize(model,custom&&extra.length?extra.length:bike?2.05:4.25+(seed%3)*.10,axis,rotate+(custom?(extra.yaw||0):0));if(custom){root.userData.assetId=extra.id;root.userData.parkedOnly=!!extra.parkedOnly;}return root;}
