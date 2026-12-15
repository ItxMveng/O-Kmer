import {shopOpen} from './urban-routines.js';

const calls={
 breakfast:['Beignets, haricots, bouillie !','Les beignets sont chauds, hein !'],
 plantain:['Plantain braisé ! Qui prend ?','Le plantain est prêt, oh !'],
 grill:['Le soya est chaud !','Asso, tu prends combien de brochettes ?'],
 mobile:['Crédit, dépôt, retrait !','Asso, tu veux le crédit ?'],
 fruit:['Ananas bien frais !','La pastèque est sucrée, oh !'],
 drinks:['Eau glacée ! Jus bien frais !','De l’eau bien fraîche, oh !']
};
const vendors={'Fruits frais':'fruit',Beignets:'breakfast',Recharge:'mobile',Boissons:'drinks'};

export function streetSources(places,buildings,sites,stands){
 const sources=[];
 function venue(tags,x,z){
  if(!['bar','pub','nightclub'].includes(tags?.amenity)||!Number.isFinite(x+z))return;
  sources.push({type:tags.amenity,x,z,music:true});
 }
 for(const p of places||[])if(p.point)venue(p.tags,...p.point);
 for(const b of buildings||[])if(b.entry)venue(b.tags,b.entry.x,b.entry.z);
 for(const p of [...(sites||[]),...(stands||[])]){
  const type=p.type||vendors[p.name];
  if(calls[type])sources.push({x:p.x,z:p.z,type,calls:calls[type]});
 }
 return sources;
}

// Right vector of the view projected onto the horizontal plane.
export function streetMix(pos,yaw,minute,sources,agents=[],people=[]){
 const rx=Math.cos(yaw),rz=-Math.sin(yaw);
 const mix={crowd:0};
 function nearest(key,point,limit,source){
  const x=point.x-pos.x,z=point.z-pos.z,d=Math.hypot(x,z);
  if(d>=limit||d>=(mix[key]?.distance??Infinity))return;
  mix[key]={source,distance:d,pan:.88*(x*rx+z*rz)/Math.max(2,d),level:(1-d/limit)**1.4};
 }
 for(const site of sources){
  if(site.music){
   const start=site.type==='nightclub'?18:11;
   if(minute>=start*60||minute<120)nearest('bar',site,42,site);
  }else if(shopOpen(site.type,minute)){
   nearest('vendor',site,13,site);
   if(['grill','plantain'].includes(site.type))nearest('grill',site,12,site);
  }
 }
 for(const a of agents){
  if(a.speed<=.1)continue;
  const bike=a.g.userData.bike;
  nearest(bike?'bike':'car',a.g.position,bike?30:52,a);
 }
 for(const p of people){
  if(!p.g.visible||p.inTaxi)continue;
  const point=p.g.position;
  if(Math.hypot(point.x-pos.x,point.z-pos.z)<22)mix.crowd++;
 }
 if(mix.car)mix.car.pitch=passPitch(mix.car,pos);
 if(mix.bike)mix.bike.pitch=passPitch(mix.bike,pos);
 return mix;
}

// Original four-bar loop. Render once, so a dropped video frame cannot delay
// the offbeats. Bass, interlocking plucks, hand percussion and shaker.
export function barLoop(rate=22050){
 const step=60/108/4,length=Math.round(rate*step*64),samples=new Float32Array(length);
 const tau=Math.PI*2;
 let seed=105;
 function note(at,hz,level,decay,kind){
  const start=Math.round(at*step*rate);
  for(let i=0;i<rate*decay*5;i++){
   const t=i/rate,p=tau*hz*t;
   let wave;
   if(kind==='shaker'){
    seed=(1664525*seed+1013904223)>>>0;
    wave=seed/2147483648-1;
   }else if(kind==='kick')wave=Math.sin(p+6*(1-Math.exp(-45*t)));
   else wave=Math.sin(p)+.34*Math.sin(2*p)+.14*Math.sin(3*p);
   samples[(start+i)%length]+=wave*level*Math.min(1,t*480)*Math.exp(-t/decay);
  }
 }
 for(let i=0;i<64;i++){
  const n=i%16,bar=i>>4,root=[98,73.42,82.41,65.41][bar];
  if([0,6,10,14].includes(n))note(i,root*(n===10?1.5:1),.26,.105);
  if(n%4===0)note(i,54,.24,.065,'kick');
  if(n%2===0||n===15)note(i,n,.052+(n%4?.032:0),.023,'shaker');
  if([3,7,9,12,15].includes(n))note(i+.025,185,.115,.039);
  if([2,5,8,11,14].includes(n)){
   const third=bar===2?1.189:1.26;
   note(i,root*4*(n===5?1.5:third),.13,.089);
   note(i+.09,root*(n===11?8:6),.072,.075);
  }
 }
 return samples;
}

// Approach velocity projected onto the line of sight. A crossing vehicle
// should return to its base pitch at the instant it passes the listener.
export function passPitch(hit,listener){
 if(!hit)return 1;
 const {g,speed}=hit.source;
 const angle=g.rotation?.y??0;
 const toward=((listener.x-g.position.x)*Math.cos(angle)-(listener.z-g.position.z)*Math.sin(angle))*speed/Math.max(1,hit.distance);
 return 343/(343-Math.max(-30,Math.min(30,toward)));
}
