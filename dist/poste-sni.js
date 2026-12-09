import * as T from 'three';
import {pilotRoadside} from './poste-pilot.js';

export const SNI_ID='192839074';
export const SNI_HEIGHT=53.2;
export const SNI_PODIUM=7.7;
export const SNI_CREST=2.15;

// The map gives the base, not a separately surveyed upper-floor outline.
// Keep the shaft inside it; dimensions and the small rooftop volume are estimates.
export function sniPlan(b,{refined=true}={}){
 if(!b||String(b.id)!==SNI_ID||b.points?.length!==19)return null;
 const tower=refined?[[128.72,-109.55],[129.15,-124.05],[158.53,-123.17],[158.10,-108.67],[128.72,-109.55]]:[[128.70,-106.20],[129.57,-135.45],[148.42,-134.88],[147.55,-105.63],[128.70,-106.20]];
 return {base:b.points,tower,height:SNI_HEIGHT,podium:SNI_PODIUM,crest:SNI_CREST};
}

export function sniPanelPlan(length,h,podium=false){
 if(length<2)return null;
 const n=podium?Math.max(1,Math.round(length/2.1)):Math.max(4,Math.round(length/1.82));
 return {n,step:(length-.16)/n,margin:.08,bottom:podium ? .52 : 0,top:podium?h-.34:h,rows:podium?2:15};
}

export function sniCamera(world){
 if(!world.buildings.some(b=>String(b.id)===SNI_ID))return null;
 for(const target of [[32,-76],[31,-105],[47,-68],[47,-104],[75,-51]]){
  const p=pilotRoadside(world,target,{maxDistance:23});
  if(p)return {x:p.x,z:p.z,eye:1.75,targetX:138,targetZ:-120,rise:26,fov:39};
 }
 return null;
}

// Tune only the upper façade. The plinth keeps its own rendering, and
// the older finish can be compared from the same camera.
export function sniTowerFinish(podium,enabled){
 if(podium)return {width:.27,depth:.46,standOff:.198,darkGlass:false};
 if(!enabled)return {width:.22,depth:.64,standOff:.37,darkGlass:false};
 return {width:.17,depth:.45,standOff:.276,darkGlass:true};
}

export function sniMaterials(){
 const cache=new Map();
 function sniGlass({n,rows},blue,dark=false){
  const key=[n,rows,+blue,+dark].join(':');
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const g=c.getContext('2d'),cw=512/n,rh=512/rows;
  g.fillStyle=dark?'#141c24':blue?'#25313b':'#1a2631';g.fillRect(0,0,512,512);
  for(let f=0;f<rows;f++){
   for(let j=0;j<n;j++){
    const seed=(j*31+f*17)%47, x=j*cw, y=f*rh;
    g.fillStyle=blue?'#334553':'#26333c';
    if(seed<5)g.fillStyle=blue?'#564d43':'#4c453e';
    else if(seed>35)g.fillStyle=blue?'#43515a':'#303a43';
    if(dark)g.fillStyle=seed<3?'#3b3732':seed>38?'#263645':blue?'#1a2531':'#17222c';
    g.fillRect(x+1.9,y+3,cw-3.8,rh*.70);
    g.fillStyle=dark?'#1e2a35':blue?'#293440':'#202b32';g.fillRect(x+1.9,y+rh*.78,cw-3.8,rh*.20);
   }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const m=dark?new T.MeshPhysicalMaterial({map,metalness:.02,roughness:.70,specularIntensity:.18}):
   new T.MeshStandardMaterial({map,metalness:.10,roughness:.43});
  m.userData.noFacadeShadow=true;cache.set(key,m);return m;
 }
 const make=(color,side=T.FrontSide)=>new T.MeshStandardMaterial({color,roughness:.80,side});
 return {sniSolid:make('#35404a',T.DoubleSide),sniFin:make('#d4d7cf'),sniPlinth:make('#33343a',T.DoubleSide),sniRoof:make('#6f746f'),sniGlass};
}
