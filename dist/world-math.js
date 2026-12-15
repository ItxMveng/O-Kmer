export const DEFAULT_ROAD_WIDTHS={
 trunk:14,
 trunk_link:9,
 primary:12,
 primary_link:8,
 secondary:10,
 secondary_link:7,
 tertiary:8,
 tertiary_link:6,
 residential:5,
 unclassified:5,
 living_street:4.5,
 service:3,
 footway:1.7,
 path:1.5,
 steps:1.5
};

export function insidePolygon(x,z,points){
 let inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const a=points[i],b=points[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}

export function segmentDistance(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;
 const t=l?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}

// A cheap conservative reject for chains of static walls/hedges. Keep the
// original distance calculation for nearby points (including end caps).
export function segmentBlocker(segments,padding){
 const boxes=segments.map(({a,b})=>({a,b,minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),minZ:Math.min(a[1],b[1]),maxZ:Math.max(a[1],b[1])}));
 const minX=Math.min(...boxes.map(b=>b.minX)),maxX=Math.max(...boxes.map(b=>b.maxX));
 const minZ=Math.min(...boxes.map(b=>b.minZ)),maxZ=Math.max(...boxes.map(b=>b.maxZ));
 return (x,z,r=.35)=>{
  const reach=r+padding;
  // A tiny guard keeps bounding checks conservative at floating-point ties.
  if(!(reach>0)||!boxes.length)return false;
  const pad=reach+1e-9;
  if(x<minX-pad||x>maxX+pad||z<minZ-pad||z>maxZ+pad)return false;
  for(const b of boxes){
   if(x<b.minX-pad||x>b.maxX+pad||z<b.minZ-pad||z>b.maxZ+pad)continue;
   if(segmentDistance(x,z,b.a,b.b)<reach)return true;
  }
  return false;
 };
}

// Adjacent tessellated faces repeatedly ask the same static support question.
export function memoizeGroundTest(test){
 const rows=new Map();
 return ([x,z])=>{
  let row=rows.get(x);if(!row){row=new Map();rows.set(x,row);}
  let safe=row.get(z);if(safe===undefined){safe=!!test([x,z]);row.set(z,safe);}
  return safe;
 };
}

export function roadWidth(tags,widths=DEFAULT_ROAD_WIDTHS){
 const raw=String(tags?.width??'').trim();
 const explicit=/^\d+(?:\.\d+)?(?:\s*m)?$/i.test(raw)?parseFloat(raw):NaN;
 // Reject impossible measurements rather than converting each to an 18 m road.
 // The source includes widths 96–1581 with no documented unit.
 if(Number.isFinite(explicit)&&explicit>=1&&explicit<=18)return Math.max(2,explicit);
 const lanes=Number(tags?.lanes),type=tags?.highway;
 if(Number.isInteger(lanes)&&lanes>=1&&lanes<=6)return Math.min(18,lanes*3.1+.4);
 if(['yes','1','-1'].includes(String(tags?.oneway))){
  const oneWay={trunk:6.8,primary:6.8,secondary:4,tertiary:3.6,trunk_link:4.2,primary_link:4,secondary_link:3.6,tertiary_link:3.4};
  if(oneWay[type])return oneWay[type];
 }
 return Math.max(2,Math.min(18,widths[type]||4));
}

export function isPavedRoad(tags){
 const surface=String(tags?.surface||'').toLowerCase();
 if(['ground','dirt','earth','unpaved','gravel','sand'].includes(surface))return false;
 if(['footway','path','track','steps'].includes(tags?.highway))return false;
 return ['asphalt','concrete','paving_stones','paved'].includes(surface)||['trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','living_street','service','unclassified'].includes(tags?.highway);
}

export function terrainFootprint(groundY,points){
 const samples=[[...points[0]],...points.slice(0,-1)];
 if(points.length>3){
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
  samples.push([minX,minZ],[maxX,minZ],[minX,maxZ],[maxX,maxZ],[(minX+maxX)/2,(minZ+maxZ)/2]);
 }
 const values=samples.map(([x,z])=>groundY(x,z)).filter(Number.isFinite);
 const min=Math.min(...values),max=Math.max(...values),average=values.reduce((sum,v)=>sum+v,0)/values.length;
 return {min,max,average,slope:max-min,values};
}

export function estimateBuildingEntrance(points,groundY,nearestRoad){
 if(!nearestRoad||points.length<4)return null;
 const cx=(Math.min(...points.map(p=>p[0]))+Math.max(...points.map(p=>p[0])))/2;
 const cz=(Math.min(...points.map(p=>p[1]))+Math.max(...points.map(p=>p[1])))/2;
 const candidates=[];
 for(let i=0;i<points.length-1;i++){
  const a=points[i],b=points[i+1],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
  const nx=-dz/len,nz=dx/len;
  candidates.push({x:mx,z:mz,distance:segmentDistance(mx,mz,[nearestRoad.a[0],nearestRoad.a[1]],[nearestRoad.b[0],nearestRoad.b[1]]),nx,nz,len});
 }
 candidates.sort((a,b)=>a.distance-b.distance);
 const entrance=candidates[0];
 if(!entrance)return null;
 return {...entrance,groundY:groundY(entrance.x,entrance.z),facingRoad:entrance.distance<nearestRoad.width/2+8};
}

// ─── Référentiel spatial unifié ────────────────────────────────────────────
// Toutes les fonctions de hauteur passent par ce module pour éviter les
// calculs indépendants incompatibles entre modules.

/**
 * Lisse une série de hauteurs le long d'un polyline routier.
 * Évite les déformations dues au terrain brut sous la chaussée.
 */
export function smoothRoadProfile(points,groundY,unpaved){
 const raw=points.map(([x,z])=>groundY(x,z));
 const n=raw.length;
 if(n<3)return raw.map((y,i)=>y+(unpaved?.012:.024));
 // Passe de lissage gaussien simple (kernel 1-2-1)
 const smoothed=raw.slice();
 for(let i=1;i<n-1;i++)smoothed[i]=(raw[i-1]+2*raw[i]+raw[i+1])/4;
 // Deuxième passe pour les longues routes
 if(n>6)for(let i=1;i<n-1;i++)smoothed[i]=(smoothed[i-1]+2*smoothed[i]+smoothed[i+1])/4;
 return smoothed.map(y=>y+(unpaved?.012:.024));
}

/**
 * Calcule la hauteur de placement d'un objet sur le terrain.
 * Prend en compte la surface de route si disponible.
 */
export function getPlacementY(x,z,groundY,roadSurfaceAt=null){
 if(roadSurfaceAt){
  const road=roadSurfaceAt(x,z);
  if(road)return groundY(x,z)+(road.unpaved?.012:.024);
 }
 return groundY(x,z);
}

/**
 * Calcule la hauteur de fondation d'un bâtiment sur terrain pentu.
 * Stratégie : utilise le point le plus bas de l'empreinte + marge,
 * puis génère une plateforme de terrassement si nécessaire.
 */
export function getBuildingFoundation(terrain){
 // Sur terrain plat ou légèrement pentu : moyenne
 if(terrain.slope<=0.6)return{baseY:terrain.average,needsPlatform:false,platformDepth:0};
 // Sur pente modérée : légèrement au-dessus du minimum
 if(terrain.slope<=2.0){
  const baseY=terrain.min+terrain.slope*.15;
  return{baseY,needsPlatform:true,platformDepth:Math.min(terrain.slope*.25,.8)};
 }
 // Sur forte pente : au minimum + fondations visibles
 const baseY=terrain.min+.1;
 return{baseY,needsPlatform:true,platformDepth:Math.min(terrain.slope*.3,1.8)};
}

/**
 * Calcule les UV d'une route proportionnellement à la distance réelle.
 * Évite l'étirement des textures sur les longs segments.
 */
export function roadUVs(points,width,textureScale=6){
 const uvs=[];
 let cumDist=0;
 for(let i=0;i<points.length;i++){
  if(i>0)cumDist+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
  uvs.push(0,cumDist/textureScale,1,cumDist/textureScale);
 }
 return uvs;
}

export function createRoadSurfaceIndex(roadSegments,groundY,cellSize=40){
 const grid=new Map();
 for(const road of roadSegments){
  const pad=road.width/2+3;
  const minX=Math.min(road.a[0],road.b[0])-pad,maxX=Math.max(road.a[0],road.b[0])+pad;
  const minZ=Math.min(road.a[1],road.b[1])-pad,maxZ=Math.max(road.a[1],road.b[1])+pad;
  for(let ix=Math.floor(minX/cellSize);ix<=Math.floor(maxX/cellSize);ix++)for(let iz=Math.floor(minZ/cellSize);iz<=Math.floor(maxZ/cellSize);iz++){
   const key=`${ix},${iz}`;
   if(!grid.has(key))grid.set(key,[]);
   grid.get(key).push(road);
  }
 }
 return function roadSurfaceAt(x,z){
  const cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize);
  let best=null,bestDistance=Infinity;
  for(let ix=cx-1;ix<=cx+1;ix++)for(let iz=cz-1;iz<=cz+1;iz++){
   for(const road of grid.get(`${ix},${iz}`)||[]){
    const distance=segmentDistance(x,z,[road.a[0],road.a[1]],[road.b[0],road.b[1]]);
    if(distance<road.width/2&&distance<bestDistance){bestDistance=distance;best=road;}
   }
  }
  if(!best)return null;
  return {...best,distance:bestDistance,roadY:groundY(x,z)};
 };
}

export function validateElectricNetwork(nodes,edges){
 const ids=new Set(nodes.map(node=>node.id));
 const duplicatePairs=new Set();
 let invalidConnections=0;
 for(const edge of edges){
  if(!ids.has(edge.a?.id)||!ids.has(edge.b?.id))invalidConnections++;
  const key=[edge.a?.id,edge.b?.id].sort().join('|');
  if(duplicatePairs.has(key))invalidConnections++;
  duplicatePairs.add(key);
 }
 const connected=new Set();
 for(const edge of edges){connected.add(edge.a.id);connected.add(edge.b.id);}
 const isolated=nodes.filter(node=>!connected.has(node.id)).map(node=>node.id);
 return {valid:invalidConnections===0&&isolated.length===0,invalidConnections,isolated};
}

export function validatePolePlacement(pole,roadSurfaceAt,buildingBlocked){
 if(!pole)return {valid:false,reason:'missing-pole'};
 if(roadSurfaceAt(pole.x,pole.z))return {valid:false,reason:'roadway'};
 if(buildingBlocked(pole.x,pole.z,.55))return {valid:false,reason:'building'};
 return {valid:true,reason:null};
}

export function createBuildingCollider(colliders,size=160,bounds=650){
 return function blocked(x,z,r=.35){
  if(Math.abs(x)>bounds||Math.abs(z)>bounds)return true;
  const minIx=Math.floor((x-r)/size),maxIx=Math.floor((x+r)/size);
  const minIz=Math.floor((z-r)/size),maxIz=Math.floor((z+r)/size);
  const seen=new Set();
  for(let ix=minIx;ix<=maxIx;ix++)for(let iz=minIz;iz<=maxIz;iz++){
   const entries=colliders.get(`${ix},${iz}`);
   if(!entries)continue;
   for(const b of entries){
    if(seen.has(b))continue;seen.add(b);
    if(x<b.minX-r||x>b.maxX+r||z<b.minZ-r||z>b.maxZ+r)continue;
    if(insidePolygon(x,z,b.points))return true;
    if(b.points.some((a,i)=>i&&segmentDistance(x,z,b.points[i-1],a)<r))return true;
   }
  }
  return false;
 };
}

export function createRoadIndex(roadSegments,cellSize=80){
 const grid=new Map(),length=roadSegments.length;
 const ax=new Float64Array(length),az=new Float64Array(length),dx=new Float64Array(length),dz=new Float64Array(length),norm=new Float64Array(length);
 const visits=new Uint32Array(length);
 for(let i=0;i<length;i++){
  const r=roadSegments[i];ax[i]=r.a[0];az[i]=r.a[1];dx[i]=r.b[0]-ax[i];dz[i]=r.b[1]-az[i];
  norm[i]=dx[i]*dx[i]+dz[i]*dz[i];
  const minIx=Math.floor(Math.min(ax[i],r.b[0])/cellSize),maxIx=Math.floor(Math.max(ax[i],r.b[0])/cellSize);
  const minIz=Math.floor(Math.min(az[i],r.b[1])/cellSize),maxIz=Math.floor(Math.max(az[i],r.b[1])/cellSize);
  for(let ix=minIx;ix<=maxIx;ix++){
   let column=grid.get(ix);if(!column)grid.set(ix,column=new Map());
   for(let iz=minIz;iz<=maxIz;iz++){
    let list=column.get(iz);if(!list)column.set(iz,list=[]);
    list.push(i);
   }
  }
 }
 let serial=0;
 const squaredDistance=(x,z,i)=>{
  const u=x-ax[i],v=z-az[i],n=norm[i],t=n?Math.max(0,Math.min(1,(u*dx[i]+v*dz[i])/n)):0;
  const ex=u-t*dx[i],ez=v-t*dz[i];return ex*ex+ez*ez;
 };
 return function nearestRoad(x,z){
  if(!length||!Number.isFinite(x)||!Number.isFinite(z))return null;
  if(serial===0xffffffff){visits.fill(0);serial=0;}serial++;
  const cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize);
  let best=-1,bestDist=Infinity;
  for(let ring=0;ring<=4;ring++){
   for(let ix=cx-ring;ix<=cx+ring;ix++){
    const column=grid.get(ix);if(!column)continue;
    for(let iz=cz-ring;iz<=cz+ring;iz++){
     if(ring>0&&Math.abs(ix-cx)<ring&&Math.abs(iz-cz)<ring)continue;
     const list=column.get(iz);if(!list)continue;
     for(const i of list){
      if(visits[i]===serial)continue;visits[i]=serial;
      const d=squaredDistance(x,z,i), tolerance=bestDist*1e-14;
      // Preserve the original ordering of tied or numerically adjacent edges.
      if(best<0||d<bestDist-tolerance||(Math.abs(d-bestDist)<=tolerance&&
       segmentDistance(x,z,roadSegments[i].a,roadSegments[i].b)<segmentDistance(x,z,roadSegments[best].a,roadSegments[best].b))){
       bestDist=d;best=i;
      }
     }
    }
   }
   const edge=Math.min(x-(cx-ring)*cellSize,(cx+ring+1)*cellSize-x,z-(cz-ring)*cellSize,(cz+ring+1)*cellSize-z);
   // No segment limited to an unvisited cell can be nearer than this boundary.
   if(best>=0&&bestDist<edge*edge*(1-1e-14))return roadSegments[best];
  }
  if(best>=0)return roadSegments[best];
  // Retain the proven sparse-map fallback and its input order.
  for(let i=0;i<length;i++){
   const r=roadSegments[i],d=segmentDistance(x,z,r.a,r.b);
   if(d<bestDist){bestDist=d;best=i;}
  }
  return best<0?null:roadSegments[best];
 };
}
