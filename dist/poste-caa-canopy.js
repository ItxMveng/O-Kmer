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

// A light band above the pointed openings, only on the documented boulevard
// edge. The profile is visual: no new doorway, steps, supports or floor levels.
export function caaFrontFascia(canopy,groundY){
 if(!canopy?.posts||canopy.posts.length<2)return [];
 const [, , origin,end]=canopy.points;
 const dx=end[0]-origin[0],dz=end[1]-origin[1],length=Math.hypot(dx,dz);
 const ux=dx/length,uz=dz/length;
 const along=p=>(p.x-origin[0])*ux+(p.z-origin[1])*uz;
 const p=(s,d,drop)=>{
  const x=origin[0]+s*ux-uz*d,z=origin[1]+s*uz+ux*d;
  return [x,Math.max(groundY(x,z)+2.22,canopy.underside(x,z)-drop),z];
 };
 const result=[];
 for(let i=1;i<canopy.posts.length;i++){
  const first=along(canopy.posts[i-1]),last=along(canopy.posts[i]),span=last-first;
  if(span<4.2||span>6.25)continue;
  const profile=[[0,1.05],[.16,1.05],[.16,.85],[.50,.085],[.84,.85],[.84,1.05],[1,1.05]];
  const faces=[],reveals=[],joins=[];
  const quad=(list,a,b,c,d)=>list.push(a,b,c,a,c,d);
  for(let j=1;j<profile.length;j++){
   const [u,h]=profile[j-1],[v,k]=profile[j],s=first+u*span,t=first+v*span;
   const a=p(s,.045,h),b=p(t,.045,k),c=p(s,.32,h),d=p(t,.32,k);
   if(v>u){
    quad(faces,p(s,.045,-.013),p(t,.045,-.013),b,a);
    quad(reveals,a,b,d,c);
   }else if(h!==k){
    quad(reveals,a,b,d,c);
   }
  }
  for(const s of [first+.08,first+span*.245,first+span*.755]){
   const w=.021;
   const bottom=s<first+.10?1.02:.60;
   quad(joins,p(s,-.002,-.018),p(s+w,-.002,-.018),p(s+w,-.002,bottom),p(s,-.002,bottom));
  }
  result.push({faces,reveals,joins});
 }
 return result;
}
