import {insidePolygon,segmentDistance} from './world-math.js';

export const CAA_CANOPY_ID='886697878';

export function caaCanopyPlan(b,groundY){
 if(String(b.id)!==CAA_CANOPY_ID||b.tags?.building!=='roof'||!b.points||b.points.length<5)return null;
 const points=b.points.slice(0,-1);
 // The long straight street edge is the outer chord on the mapped roof.
 const origin=points[2],end=points[3];
 if(!origin||!end)return null;
 const dx=end[0]-origin[0],dz=end[1]-origin[1],length=Math.hypot(dx,dz);
 if(length<40||length>80)return null;
 const ux=dx/length,uz=dz/length;
 const y0=groundY(...origin)+3.6,y1=groundY(...end)+3.6;
 const underside=(x,z)=>{
  const t=Math.max(0,Math.min(1,((x-origin[0])*ux+(z-origin[1])*uz)/length));
  const grade=groundY(x,z);
  return Math.max(grade+2.80,Math.min(grade+4.40,y0+(y1-y0)*t));
 };
 const posts=[];
 const bays=Math.round(length/5.6),half=.16;
 for(let i=0;i<=bays;i++){
  const s=.85+(length-1.7)*i/bays,x=origin[0]+s*ux-uz*.49,z=origin[1]+s*uz+ux*.49;
  if(!insidePolygon(x,z,b.points)||b.points.some((p,i)=>i&&segmentDistance(x,z,b.points[i-1],p)<.23))continue;
  const corners=[[-half,-half],[half,-half],[half,half],[-half,half]].map(([u,v])=>[x+ux*u-uz*v,z+uz*u+ux*v]);
  const bottom=Math.min(...corners.map(p=>groundY(...p)))-.04;
  posts.push({x,z,bottom,top:underside(x,z)+.02,angle:-Math.atan2(uz,ux),corners:[...corners,corners[0]]});
 }
 return {points,posts,underside,thickness:.27};
}
