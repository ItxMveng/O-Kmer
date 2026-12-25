// Shared terrain-conforming geometry. X/Z metres; Y is relative altitude.
export function cross(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);}
export function clipConvex(subject,clip){
 let out=subject; const sign=Math.sign(cross(clip[0],clip[1],clip[2]))||1;
 for(let k=0;k<clip.length;k++){
  const a=clip[k],b=clip[(k+1)%clip.length],src=out;out=[];if(!src.length)break;
  let p=src.at(-1),dp=sign*cross(a,b,p);
  for(const q of src){const dq=sign*cross(a,b,q);if((dp>=-1e-8)!==(dq>=-1e-8)){const t=dp/(dp-dq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}if(dq>=-1e-8)out.push(q);p=q;dp=dq;}
 }
 return out;
}
export function terrainPieces(triangle,extent,size){
 const step=2*extent/(size-1),lo=v=>Math.max(0,Math.min(size-2,Math.floor((v+extent)/step)));
 const xs=triangle.map(p=>p[0]),zs=triangle.map(p=>p[1]);const out=[];
 for(let j=lo(Math.min(...zs));j<=lo(Math.max(...zs));j++)for(let i=lo(Math.min(...xs));i<=lo(Math.max(...xs));i++){
  const x=-extent+i*step,z=-extent+j*step,a=[x,z],b=[x+step,z],c=[x,z+step],d=[x+step,z+step];
  for(const cell of [[a,c,b],[b,c,d]]){const p=clipConvex(triangle,cell);for(let n=1;n+1<p.length;n++){const t=[p[0],p[n],p[n+1]],area=cross(...t);if(Math.abs(area)>1e-7)out.push(area<0?t:[t[0],t[2],t[1]]);}}
 }
 return out;
}
export function roadStrip(points,width){
 const p=points.filter((v,i)=>!i||Math.hypot(v[0]-points[i-1][0],v[1]-points[i-1][1])>1e-5),left=[],right=[];
 if(p.length<2)return {points:p,left,right,triangles:[]};
 const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [-dz/l,dx/l];};
 for(let i=0;i<p.length;i++){
  const n=normal(p[Math.max(0,i-1)],p[i===0?1:i]),m=normal(p[i===p.length-1?i-1:i],p[Math.min(p.length-1,i+1)]);
  const len=Math.hypot(n[0]+m[0],n[1]+m[1]);let v=len>1e-5?[(n[0]+m[0])/len,(n[1]+m[1])/len]:m;
  const scale=width/2/Math.max(.5,v[0]*m[0]+v[1]*m[1]);
  left.push([p[i][0]+v[0]*scale,p[i][1]+v[1]*scale]);right.push([p[i][0]-v[0]*scale,p[i][1]-v[1]*scale]);
 }
 // Segment rectangles preserve width even on short, acute turns.
 // Round outer joins fill bend gaps; a later planar partition removes overlaps.
 const triangles=[];
 const add=(a,b,c)=>{const t=[a,b,c],v=cross(...t);if(Math.abs(v)>1e-8)triangles.push(v<0?t:[a,c,b]);};
 for(let i=0;i<p.length-1;i++){
  const n=normal(p[i],p[i+1]),h=width/2;
  const a=[p[i][0]+n[0]*h,p[i][1]+n[1]*h],b=[p[i][0]-n[0]*h,p[i][1]-n[1]*h],c=[p[i+1][0]+n[0]*h,p[i+1][1]+n[1]*h],d=[p[i+1][0]-n[0]*h,p[i+1][1]-n[1]*h];add(a,c,b);add(c,d,b);
  if(i===0)continue;
  const n0=normal(p[i-1],p[i]),angle=Math.atan2(n0[0]*n[1]-n0[1]*n[0],n0[0]*n[0]+n0[1]*n[1]);
  if(Math.abs(angle)<1e-4)continue;const side=angle>0?-1:1,phi=Math.atan2(n0[1]*side,n0[0]*side),steps=Math.ceil(Math.abs(angle)/(Math.PI/8));
  let prev=[p[i][0]+Math.cos(phi)*h,p[i][1]+Math.sin(phi)*h];
  for(let k=1;k<=steps;k++){const a=phi+angle*k/steps,q=[p[i][0]+Math.cos(a)*h,p[i][1]+Math.sin(a)*h];add(p[i],prev,q);prev=q;}
 }
 return {points:p,left,right,triangles};
}
export function createSurfaceIndex(entries,cell=40){
 const grid=new Map();
 for(const e of entries){
  const [a,b,c]=e.triangle,edges=[[a[0],a[1],b[0]-a[0],b[1]-a[1]],[b[0],b[1],c[0]-b[0],c[1]-b[1]],[c[0],c[1],a[0]-c[0],a[1]-c[1]]];
  const item={e,edges};
  const endX=Math.floor(Math.max(a[0],b[0],c[0])/cell),endZ=Math.floor(Math.max(a[1],b[1],c[1])/cell);
  for(let i=Math.floor(Math.min(a[0],b[0],c[0])/cell);i<=endX;i++){
   if(!grid.has(i))grid.set(i,new Map());
   const row=grid.get(i);
   for(let j=Math.floor(Math.min(a[1],b[1],c[1])/cell);j<=endZ;j++){
    if(!row.has(j))row.set(j,[]);
    row.get(j).push(item);
   }
  }
 }
 const crossAt=(edge,x,z)=>edge[2]*(z-edge[1])-edge[3]*(x-edge[0]);
 return (x,z)=>{
  let best=null;
  for(const {e,edges} of grid.get(Math.floor(x/cell))?.get(Math.floor(z/cell))||[]){
   if(crossAt(edges[0],x,z)<=1e-6&&crossAt(edges[1],x,z)<=1e-6&&crossAt(edges[2],x,z)<=1e-6&&(!best||e.offset>best.offset))best=e;
  }
  return best;
 };
}
export function foundationForFootprint(min,max){const baseY=max+.08;return {baseY,depth:Math.max(.15,baseY-min+.12)};}

// Convex polygon difference, using half-plane splits. The output consists of
// disjoint convex polygons, which can be safely triangulated by a fan.
const areaOf=p=>Math.abs(p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0))/2;
function splitHalfPlane(poly,a,b,sign){
 const inside=[],outside=[];let p=poly.at(-1),dp=sign*cross(a,b,p);
 for(const q of poly){const dq=sign*cross(a,b,q),ip=dp>=-1e-8,iq=dq>=-1e-8;
  if(ip!==iq){const t=dp/(dp-dq),v=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];inside.push(v);outside.push(v);}
  (iq?inside:outside).push(q);p=q;dp=dq;
 }return [inside,outside];
}
export function subtractConvex(poly,clip){
 if(poly.length<3||areaOf(clipConvex(poly,clip))<1e-7)return [poly];
 const sign=Math.sign(cross(clip[0],clip[1],clip[2]))||1,out=[];let remaining=poly;
 for(let i=0;i<clip.length&&remaining.length>=3;i++){
  const [inside,outside]=splitHalfPlane(remaining,clip[i],clip[(i+1)%clip.length],sign);
  if(outside.length>=3&&areaOf(outside)>1e-7)out.push(outside);remaining=inside;
 }return out;
}
export function partitionSurfaces(...args){
 const it=partitionSteps(...args);
 let step=it.next();while(!step.done)step=it.next();
 return step.value;
}
export function* partitionSteps(entries,blockers=[],cell=24){
 const grid=new Map(),output=[];
 const bounds=triangle=>{
  const [a,b,c]=triangle;
  return {minX:Math.min(a[0],b[0],c[0]),maxX:Math.max(a[0],b[0],c[0]),
   minZ:Math.min(a[1],b[1],c[1]),maxZ:Math.max(a[1],b[1],c[1])};
 };
 const eachCell=(b,fn)=>{
  const endX=Math.floor(b.maxX/cell),endZ=Math.floor(b.maxZ/cell);
  for(let i=Math.floor(b.minX/cell);i<=endX;i++)for(let j=Math.floor(b.minZ/cell);j<=endZ;j++)fn(`${i},${j}`);
 };
 const add=e=>{
  const b={entry:e,...bounds(e.triangle)};
  eachCell(b,k=>{if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b);});
 };
 let batch=0;
 for(const e of blockers){if(++batch%512===0)yield;add(e);}
 for(const e of entries){
  if(++batch%96===0)yield;
  const b=bounds(e.triangle),nearby=new Set();
  eachCell(b,k=>{
   const list=grid.get(k);if(!list)return;
   for(const old of list){
    // Most elements share a coarse grid cell without sharing any surface.
    // Keep an epsilon so numerical boundary contacts reach the same clipper.
    const pad=1e-5;
    if(old.maxX+pad<b.minX||old.minX-pad>b.maxX||old.maxZ+pad<b.minZ||old.minZ-pad>b.maxZ)continue;
    nearby.add(old.entry);
   }
  });
  let pieces=[e.triangle];
  for(const old of nearby){pieces=pieces.flatMap(p=>subtractConvex(p,old.triangle));if(!pieces.length)break;}
  for(const p of pieces)for(let i=1;i+1<p.length;i++){
   const t=[p[0],p[i],p[i+1]],a=cross(...t);if(Math.abs(a)<1e-7)continue;const v={...e,triangle:a<0?t:[t[0],t[2],t[1]]};output.push(v);add(v);
  }
 }
 return output;
}
