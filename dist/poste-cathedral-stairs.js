import * as T from 'three';
import {cathedralPlan} from './poste-cathedral.js';

export const POSTE_CATHEDRAL_STAIR_WAY='188702648';
export function planCathedralStairs(building,way,ground,free,{forecourt=false}={}){
 const p=cathedralPlan(building),top=building?.baseY;
 if(!p||!Number.isFinite(top)||String(way?.id)!==POSTE_CATHEDRAL_STAIR_WAY||way.tags?.highway!=='steps'||way.points?.length!==2)return null;
 const [[u,a],[v,b]]=way.points.map(p.toLocal),landing=Math.min(a,b),foot=Math.max(a,b);
 if(Math.max(Math.abs(u),Math.abs(v))>3||landing<2.5||landing>4.5||foot<15||foot>22)return null;
 const u0=-9.44,u1=12.78,entry=.08,apron=foot+3.55;
 const corners=(a,b,c=u0,d=u1)=>[[c,a],[d,a],[d,b],[c,b]].map(([u,v])=>p.toWorld(u,v));
 const row=(v)=>[u0,u0+5,0,u1-4,u1].map(u=>p.toWorld(u,v));
 const low=Math.max(...row(foot).map(q=>ground(...q)))+.10,rise=top-low;
 if(rise<2.1||rise>8.5)return null;
 const count=Math.ceil(rise/.22),tread=(foot-landing)/count;
 if(tread<.30||tread>.66)return null;
 // The aerial view shows a short upper flight and a broad pause before
 // the main stair. The heights still come from the playable model, not a survey.
 const upper=3,upperEnd=landing+1.32,terraceEnd=upperEnd+4.0;
 const useTerrace=forecourt&&count>upper&&(foot-terraceEnd)/(count-upper)>=.30;
 const levels=[{a:entry,b:landing,top}];
 for(let i=0,v=landing;i<count;i++){
  const edge=useTerrace?(i<upper?landing+(i+1)*.44:terraceEnd+(i-upper+1)*(foot-terraceEnd)/(count-upper)):landing+(i+1)*tread;
  const h=top-rise*(i+1)/count;
  levels.push({a:v,b:edge,top:h});
  v=edge;
  if(useTerrace&&i===upper-1){
   levels.push({a:v,b:terraceEnd,top:h,forecourt:true});
   v=terraceEnd;
  }
 }
 const steps=[];
 for(const [i,s] of levels.entries()){
  const points=corners(s.a,s.b);
  const samples=[...points,...row((s.a+s.b)/2)];
  if(samples.some(q=>!free(...q)||ground(...q)>s.top+.025))return useTerrace?planCathedralStairs(building,way,ground,free):null;
  steps.push({...s,points,shade:i%5,previous:i===0?s.top:levels[i-1].top});
 }
 const apronHeights=(u,v)=>{
  const y=ground(...p.toWorld(u,v))+.034;
  return y+(low-y)*Math.max(0,Math.min(1,(apron-v)/(apron-foot)));
 };
 const apronFaces=[];
 const width=u1-u0,columns=16,rows=9;
 for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
  const a=u0+width*i/columns,b=u0+width*(i+1)/columns,c=foot+(apron-foot)*j/rows,d=foot+(apron-foot)*(j+1)/rows;
  const polygon=[[a,c],[b,c],[b,d],[a,d]].map(([u,v])=>({q:p.toWorld(u,v),y:apronHeights(u,v)}));
  if(![...polygon.map(v=>v.q),p.toWorld((a+b)/2,(c+d)/2)].every(q=>free(...q)))return null;
  apronFaces.push([polygon[0],polygon[2],polygon[1]],[polygon[0],polygon[3],polygon[2]]);
 }
 return {steps,apronFaces,foot,apron,top,low,u0,u1,p,corners,count,forecourt:useTerrace};
}

export function buildCathedralStairs(plan,ground,add,addSupport,{tiles=false,masonry=false}={}){
 const {steps,apronFaces,p,corners,u0,u1,foot,apron}=plan;
 const tones=['#706259','#756960','#766b5f','#726357','#75665c'].map(color=>new T.MeshStandardMaterial({color,roughness:.98,side:T.DoubleSide}));
 const stone=new T.MeshStandardMaterial({color:'#827a70',roughness:.97,side:T.DoubleSide});
 const vertical=new T.MeshStandardMaterial({color:'#53493f',roughness:.95,side:T.DoubleSide});
 const tileTones=['#b39a69','#af9466','#baa171','#b39c73','#aa9168'].map(color=>new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide}));
 const terraceStone=new T.MeshStandardMaterial({color:'#726458',roughness:.97,side:T.DoubleSide});
 const centralPavers=new T.MeshStandardMaterial({color:'#99846b',roughness:.97,side:T.DoubleSide});
 // Street photograph (January 2026): small warm blocks flanking a
 // smoother, darker central run. This is a finish, not a second stair mesh
 // for locomotion; the exact masonry module is a visual approximation.
 const masonryTones=['#86705d','#766052','#927965','#766658','#9a826a','#816856'].map(color=>new T.MeshStandardMaterial({color,roughness:.98,side:T.DoubleSide}));
 const centralRun=new T.MeshStandardMaterial({color:'#59453e',roughness:.96,side:T.DoubleSide});
 const centralRiser=new T.MeshStandardMaterial({color:'#43342e',roughness:.99,side:T.DoubleSide});
 const axis=.34,halfLane=1.64;
 const faces=new Map();
 function append(verts,mat){
  if(!faces.has(mat))faces.set(mat,[]);
  faces.get(mat).push(...verts.flat());
 }
 const vert=([x,z],y)=>[x,y,z];
 const quad=(a,b,c,d,mat)=>append([a,b,c,a,c,d],mat);
 const supports=(verts)=>addSupport(verts.map(o=>o.q),verts.map(o=>o.y));
 for(const [index,s] of steps.entries()){
  const [a,b,c,d]=s.points,h=s.top;
  quad(vert(a,h),vert(b,h),vert(c,h),vert(d,h),s.forecourt?terraceStone:tones[s.shade]);
  supports([a,c,b].map(q=>({q,y:h})));supports([a,d,c].map(q=>({q,y:h})));
  if(tiles&&index===0){
   const columns=60,rows=9,left=u0+.12,right=u1-.12,near=s.a+.05,far=s.b-.065;
   const cw=(right-left)/columns,rd=(far-near)/rows;
   // Small muted tiles on the upper landing only; do not extend the warm
   // color to the unmeasured steps or the lower forecourt.
   for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const u=left+cw*i,v=near+rd*j;
    const points=corners(v+.009,v+rd-.009,u+.009,u+cw-.009);
    quad(...points.map(q=>vert(q,h+.016)),tileTones[(i*13+j*3+(i*j)%7)%5]);
   }
  }
  if(s.forecourt){
   // A narrow straight strip seen from above in 2020; stop at the two stair breaks.
   const rows=12,columns=7,du=3.10/columns,dv=(s.b-s.a)/rows;
   for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const u=-1.55+i*du,v=s.a+j*dv;
    quad(...corners(v+.014,v+dv-.014,u+.012,u+du-.012).map(q=>vert(q,h+.013)),centralPavers);
   }
  }
  const next=steps[index+1]?.top??h;
  if(h>next)quad(vert(d,h),vert(c,h),vert(c,next),vert(d,next),vertical);
  if(masonry&&index>0&&!s.forecourt&&(!plan.forecourt||index>4)){
   const innerLeft=axis-halfLane,innerRight=axis+halfLane;
   quad(...corners(s.a+.004,s.b-.004,innerLeft,innerRight).map(q=>vert(q,h+.012)),centralRun);
   if(h-next>.07){
    const face=(left,right,lo,hi,material)=>{
     const l=p.toWorld(left,s.b+.003),r=p.toWorld(right,s.b+.003);
     quad(vert(l,lo),vert(r,lo),vert(r,hi),vert(l,hi),material);
    };
    face(innerLeft,innerRight,next+.016,h-.014,centralRiser);
    for(const [left,right] of [[u0+.24,innerLeft],[innerRight,u1-.24]]){
     const n=Math.ceil((right-left)/.29),w=(right-left)/n;
     for(let j=-1;j<n;j++){
      const l=Math.max(left,left+(j+(index%2)*.5)*w+.010),r=Math.min(right,left+(j+1+(index%2)*.5)*w-.010);
      if(r-l<.035)continue;
      face(l,r,next+.027,h-.023,masonryTones[(j+7+index*11+Math.abs(j*index)%5)%masonryTones.length]);
     }
    }
   }
  }
  for(const [l,r] of [[a,d],[c,b]])quad(vert(l,h),vert(r,h),vert(r,ground(...r)-.13),vert(l,ground(...l)-.13),vertical);
  // Fine nosing, no permanent red carpet: absent in the January 2026 view.
  if(index&&!s.forecourt){
   const line=corners(s.b-.046,s.b-.014,u0+.13,u1-.13);
   if(masonry&&(!plan.forecourt||index>4)){
    for(const [l,r] of [[u0+.13,axis-halfLane],[axis+halfLane,u1-.13]])
     quad(...corners(s.b-.046,s.b-.014,l,r).map(q=>vert(q,h+.009)),stone);
   }else quad(...line.map(q=>vert(q,h+.009)),stone);
  }
  for(const u of [u0,u1-.24]){
   const edge=corners(s.a,s.b,u,u+.24);
   quad(...edge.map(q=>vert(q,h+.095)),stone);
   const [q0,q1,q2,q3]=edge;
   quad(vert(q3,h+.095),vert(q2,h+.095),vert(q2,next),vert(q3,next),stone);
   quad(vert(q0,h+.095),vert(q1,h+.095),vert(q1,h),vert(q0,h),stone);
  }
 }
 for(const tri of apronFaces){append(tri.map(o=>vert(o.q,o.y)),stone);supports(tri);}
 for(const [mat,positions] of faces){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:positions.length/3},(_,i)=>[positions[i*3]*.27,positions[i*3+2]*.27]).flat(),2));
  g.computeVertexNormals();add(g,mat,...p.front);
 }
 return [corners(.10,foot,u0-.02,u0+.21),corners(.10,foot,u1-.21,u1+.02)];
}

export function stairTriangleHeight(triangle,heights,x,z){
 const [a,b,c]=triangle,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
 const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/den;
 const v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/den;
 return u*heights[0]+v*heights[1]+(1-u-v)*heights[2];
}
