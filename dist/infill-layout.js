// Scenic infill is kept separate from surveyed OSM footprints and named places.
export function distanceToSegment(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
export function inPolygon(x,z,p){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
export function planInfill(data,roads,landscape,fronts=null){
 const grid=new Map(),cell=24,buildings=[],parcels=[];
 const bounds=p=>({minX:Math.min(...p.map(v=>v[0])),maxX:Math.max(...p.map(v=>v[0])),minZ:Math.min(...p.map(v=>v[1])),maxZ:Math.max(...p.map(v=>v[1]))});
 const cells=b=>{const out=[];for(let x=Math.floor(b.minX/cell);x<=Math.floor(b.maxX/cell);x++)for(let z=Math.floor(b.minZ/cell);z<=Math.floor(b.maxZ/cell);z++)out.push(x+','+z);return out;};
 const insert=b=>{for(const k of cells(b)){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b);}};
 data.buildings.forEach(b=>insert(bounds(b.points)));
 const waters=landscape.waterways.flatMap(w=>w.points.slice(1).map((b,i)=>({a:w.points[i],b,width:w.tags.waterway==='river'?12:5})));
 // The largest generated parcel radius is hypot(5,4.5) < 7 m.
 // Index only the conservative broad phase; retain the exact distance predicate.
 const segmentIndex=(segments,clearance)=>{
  const bins=new Map();
  for(const segment of segments){
   const {a,b,width}=segment,pad=width/2+7+clearance;
   for(const k of cells({minX:Math.min(a[0],b[0])-pad,maxX:Math.max(a[0],b[0])+pad,minZ:Math.min(a[1],b[1])-pad,maxZ:Math.max(a[1],b[1])+pad})){
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(segment);
   }
  }
  return (x,z,r)=>(bins.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]).some(s=>distanceToSegment(x,z,s.a,s.b)<s.width/2+r+clearance);
 };
 const roadBlocked=segmentIndex(roads,2),waterBlocked=segmentIndex(waters,4);
 const blocked=(x,z,r)=>roadBlocked(x,z,r)||waterBlocked(x,z,r)||landscape.areas.some(a=>inPolygon(x,z,a.points)||a.points.slice(1).some((b,i)=>distanceToSegment(x,z,a.points[i],b)<r+1));
 let id=8000000000;
 for(let row=0;row<2;row++)for(const road of fronts||roads){
  if(road.width<4)continue;const dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],len=Math.hypot(dx,dz);if(len<(road.crossOnly?14:22))continue;
  const ux=dx/len,uz=dz/len,nx=-uz,nz=ux,angle=-Math.atan2(dz,dx);
  // The left shoulder of a divided street can be the central reservation.
  const sides=road.crossOnly&&road.tags.oneway==='yes'?[1]:[-1,1];
  for(let d=road.crossOnly?8:11;d<len-(road.crossOnly?5:8);d+=road.crossOnly?17:23)for(const side of sides){
   if(side===road.gardenSide)continue;
   const seed=Math.abs(Math.round(road.a[0]*13+road.a[1]*7+d*19+row*11)),w=7+seed%4,depth=7+seed%3,h=seed%5===0?6.2:3.1+(seed%3)*.25;
   const offset=road.width/2+(fronts?14:9)+row*19,cx=road.a[0]+ux*d+nx*offset*side,cz=road.a[1]+uz*d+nz*offset*side,r=Math.hypot(w/2,depth/2);
   if(Math.abs(cx)>620||Math.abs(cz)>620||blocked(cx,cz,r)||landscape.trees.some(p=>{const x=p[0]-cx,z=p[1]-cz;return Math.abs(x*ux+z*uz)<w/2+1&&Math.abs(x*nx+z*nz)<depth/2+1;}))continue;
   const points=[[-w/2,-depth/2],[w/2,-depth/2],[w/2,depth/2],[-w/2,depth/2],[-w/2,-depth/2]].map(([x,z])=>[cx+ux*x+nx*z,cz+uz*x+nz*z]);
   const box=bounds(points),pad={minX:box.minX-3,maxX:box.maxX+3,minZ:box.minZ-3,maxZ:box.maxZ+3};
   if(cells(pad).some(k=>(grid.get(k)||[]).some(b=>pad.minX<b.maxX&&pad.maxX>b.minX&&pad.minZ<b.maxZ&&pad.maxZ>b.minZ)))continue;
   insert(box);buildings.push({id:String(id++),points,tags:{building:'yes',height:String(h)},reconstructed:true});
   parcels.push({cx,cz,w,depth,h,angle,side,seed,roadWidth:road.width});
  }
 }
 return{buildings,parcels};
}
