import {taperEdges} from './taper.js';
import {createChunkVisibilityUpdate} from './chunk-visibility.js';
import {matchSouth,matchEast,matchWest,matchNortheast,matchNorthwest,matchSoutheast,matchSouthwest} from './south.js';
import {station} from './bonne-fontaine.js';
import {bataFronts,bataFacade} from './bata.js';
import {FacadeBuffer,packFacadeBuffers} from './facade-buffer.js';
import {landmarkHeight,buildLandmark} from './diagonal-landmarks.js';
import {melenCanopy,melenShop} from './west-road.js';
import {avenuePlan,avenueFace,avenueFinish} from './adenauer.js';
import {wardaPlan,wardaFinish,wardaFace,pavilionRoof} from './warda.js';
import {centralTower,towerFinish,towerFace} from './central-towers.js';
import {grandstandPlan,buildTribune,buildPavilion,isMayWay,paradeSurface} from './boulevard-mai.js';
import {camtelPorchPlan} from './poste-camtel-porch.js';
import {caaCanopyPlan,caaFrontFascia} from './poste-caa-canopy.js';
import {CAMTEL_APPROACH_WAY} from './poste-camtel-apron.js';
import {OFFICE_SIDEWALK_WAYS,rightSideOfWay} from './poste-office-apron.js';
import {residencePlan,residenceFields,residencePortalPlan,residencePortalProfile} from './poste-residences.js';
import {merinaPlan,merinaFront,merinaStreetProjection} from './poste-merina.js';
import {isSniCarriageway} from './poste-sni-street.js';
import {sniPlan,sniPanelPlan,sniTowerFinish} from './poste-sni.js';
import {planCathedralStairs,buildCathedralStairs,stairTriangleHeight,POSTE_CATHEDRAL_STAIR_WAY} from './poste-cathedral-stairs.js';
import {cathedralPlan,buildPosteCathedral,cathedralWestWallPlan,buildCathedralWestWall} from './poste-cathedral.js';
import {emergenceVolumes,bronzeBands,emergencePodiumPlan,emergenceWingFramePlan,emergenceLowVolumeDatum,emergenceColonnadePlan} from './poste-emergence.js';
import {officeFrontPlan,addOfficeFront,officePerronRails,buildOfficePerronRails,POSTE_OFFICE_HEIGHT} from './poste-office.js';
import {posteHorizonHeight} from './poste-details.js';
import {posteFacade,facadeModules} from './poste-facades.js';
import {landmarkStyle} from './landmark-style.js';
import {fitLandmark} from './asset-pack.js';
import * as T from 'three';
import {terrainPieces,roadStrip,createSurfaceIndex,foundationForFootprint,partitionSurfaces,partitionSteps} from './surface-geometry.js';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import {
 DEFAULT_ROAD_WIDTHS,
 createBuildingCollider,
 createRoadIndex,
 insidePolygon,
 roadWidth,
 segmentDistance,
 isPavedRoad,
 terrainFootprint,
 estimateBuildingEntrance,
 createRoadSurfaceIndex,
 validateElectricNetwork,
 validatePolePlacement,
 smoothRoadProfile,
 getBuildingFoundation,
 roadUVs
} from './world-math.js';

export {
 DEFAULT_ROAD_WIDTHS,
 createBuildingCollider,
 createRoadIndex,
 insidePolygon,
 roadWidth,
 segmentDistance,
 isPavedRoad,
 terrainFootprint,
 estimateBuildingEntrance,
 createRoadSurfaceIndex,
 validateElectricNetwork,
 validatePolePlacement,
 smoothRoadProfile,
 getBuildingFoundation,
 roadUVs
};

export function buildWorld(...args){
 const it=buildWorldSteps(...args);
 let step=it.next();while(!step.done)step=it.next();
 return step.value;
}
export function* buildWorldSteps(scene,data,materials,onProgress,options={}){
 let batch=0;
 const chunks=new Map(),colliders=new Map(),size=options.cellSize??160;
 const groundY=typeof options.elevationAt==='function'?options.elevationAt:()=>0;
 const roadWidths=options.roadWidths||DEFAULT_ROAD_WIDTHS;
 const extent=options.extent||650,gridSize=options.gridSize||25;
 const buildingRecords=[],buildingFootprints=[],stepEntries=[];
 const south=matchSouth(options.southPoints),east=matchEast(options.eastPoints),west=matchWest(options.westPoints),ne=matchNortheast(options.nePoints),nw=matchNorthwest(options.nwPoints),se=matchSoutheast(options.sePoints),so=matchSouthwest(options.soPoints);
 // The approaches share OCAM. Decorate each mapped segment only once.
 const frontage=(a,b,tags)=>south(a,b,tags)??east(a,b,tags)??west(a,b,tags)??ne(a,b,tags)??nw(a,b,tags)??se(a,b,tags)??so(a,b,tags)??options.cross?.match(a,b,tags);
 const mappedRoads=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,width:roadWidth(r.tags,roadWidths),id:r.id,frontage:frontage(r.points[i],b,r.tags)})));
 const roadNearEntrance=createRoadIndex(mappedRoads,80);
 const streetFront=data.origin?bataFronts(mappedRoads,data.origin,data.places):()=>null;
 // A surface is clipped to the actual terrain triangles before applying height.
 function drapedGeometry(triangles,offset,scale=3){
  const positions=[],uv=[];
  for(const triangle of triangles)for(const piece of terrainPieces(triangle,extent,gridSize))for(const [x,z] of piece){positions.push(x,groundY(x,z)+offset,z);uv.push(x/scale,z/scale);}
  if(!positions.length)return null;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
 }
 function footprintTriangles(points){const p=points.slice();if(p.length>1&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();return T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).map(t=>t.map(i=>p[i]));}


 function chunkFor(x,z){
  const key=`${Math.floor(x/size)},${Math.floor(z/size)}`;
  if(!chunks.has(key)){const group=new T.Group();scene.add(group);chunks.set(key,{group,x:(Math.floor(x/size)+.5)*size,z:(Math.floor(z/size)+.5)*size,buckets:new Map()});}
  return chunks.get(key);
 }
 function bucketAt(material,x,z){
  const bucket=chunkFor(x,z).buckets;
  if(!bucket.has(material))bucket.set(material,[]);
  return bucket.get(material);
 }
 function add(geo,material,x,z){
  const flat=geo.index?geo.toNonIndexed():geo;bucketAt(material,x,z).push(flat);if(flat!==geo)geo.dispose();
 }
 function facadeAt(material,x,z,count){
  const list=bucketAt(material,x,z);
  let buffer=list.at(-1);
  if(!(buffer instanceof FacadeBuffer)||buffer.count+count>1536){buffer=new FacadeBuffer();list.push(buffer);}
  return buffer;
 }
 function flatPlane(w,h,x,y,z,angle,material,chunkX=x,chunkZ=z,u=1,v=1){
  facadeAt(material,chunkX,chunkZ,6).push(w,h,x,y,z,angle,u,v);
 }
 function wall(a,b,yBase,h,material){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.1)return;
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  flatPlane(len,h,x,yBase+h/2,z,-Math.atan2(dz,dx),material,x,z,len/3,h/3);
 }
 function rect(w,h,d,x,y,z,material,angle=0){
 // Architectural protrusions must not extend into a mapped carriageway.
 if(y-groundY(x,z)<4.5){const samples=[[-1,-1],[-1,1],[1,-1],[1,1],[0,0],[-1,0],[1,0],[0,-1],[0,1]];if(samples.some(([u,v])=>{const px=x+u*w*.5*Math.cos(angle)+v*d*.5*Math.sin(angle),pz=z-u*w*.5*Math.sin(angle)+v*d*.5*Math.cos(angle),road=roadNearEntrance(px,pz);return road&&segmentDistance(px,pz,road.a,road.b)<road.width/2+.05;}))return;}
 facadeAt(material,x,z,36).box(w,h,d,x,y,z,angle);}
 function panel(w,h,x,y,z,material,angle,nx,nz,out,d){
  flatPlane(w,h,x+nx*out*d,y,z+nz*out*d,angle+(out<0?Math.PI:0),material,x,z);
 }

 for(const [index,b] of data.buildings.entries()){
  if(++batch%6===0)yield;
  const p=b.points,xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs),cx=(minX+maxX)/2,cz=(minZ+maxZ)/2;
  if(maxX< -extent||minX>extent||maxZ< -extent||minZ>extent)continue;
  function registerSolid(o){
   for(let ix=Math.floor(o.minX/size);ix<=Math.floor(o.maxX/size);ix++)for(let iz=Math.floor(o.minZ/size);iz<=Math.floor(o.maxZ/size);iz++){
    const key=`${ix},${iz}`;if(!colliders.has(key))colliders.set(key,[]);colliders.get(key).push(o);
   }
  }
  if(b.id==='218222040'&&maxZ-minZ>20){
   station(p,{groundY,rect,add,flatPlane,registerSolid});
   buildingRecords.push({...b,minX,maxX,minZ,maxZ,h:5.7,baseY:groundY(cx,cz),visualStatus:'emana-forecourt'});
   continue;
  }
  const canopy=options.posteCaaCanopy?caaCanopyPlan(b,groundY):null;
  if(canopy){
   const {points,posts,underside,thickness}=canopy;
   const fascia=options.posteCaaFascia?caaFrontFascia(canopy,groundY):[];
   buildingRecords.push({...b,minX,maxX,minZ,maxZ,h:3.87,baseY:groundY(cx,cz),visualStatus:'poste-caa-open-canopy',fasciaCount:fascia.length});
   const skin=(vertices,material)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(([x,y,z])=>[x*.22,(z+y)*.22]),2));
    g.computeVertexNormals();add(g,material,cx,cz);
   };
   const vertex=(p,up=0)=>[p[0],underside(...p)+up,p[1]];
   for(const t of footprintTriangles(b.points)){
    skin(t.map(p=>vertex(p,thickness)),materials.caaStone);
    skin(t.map(p=>vertex(p)).reverse(),materials.caaGround);
   }
   for(let i=0;i<points.length;i++){
    const a=points[i],e=points[(i+1)%points.length];
    const A=vertex(a),B=vertex(e),C=vertex(e,thickness),D=vertex(a,thickness);
    skin([A,B,C,A,C,D],materials.caaStone);
   }
   for(const f of fascia){
    skin(f.faces,materials.caaStone);skin(f.reveals,materials.caaGround);skin(f.joins,materials.caaGround);
   }
   for(const post of posts){
    const {x,z,bottom,top,angle,corners}=post;
    rect(.32,top-bottom,.32,x,(bottom+top)/2,z,materials.caaStone,angle);
    const [a,e,f,g]=corners;
    buildingFootprints.push({triangle:[a,e,f]},{triangle:[a,f,g]});
    registerSolid({points:corners,minX:Math.min(...corners.map(p=>p[0])),maxX:Math.max(...corners.map(p=>p[0])),
     minZ:Math.min(...corners.map(p=>p[1])),maxZ:Math.max(...corners.map(p=>p[1]))});
   }
   continue;
  }
  let terrain=terrainFootprint(groundY,p);
  // Include all clipped footprint vertices: extrema of the actual planar terrain.
  const triangles=footprintTriangles(p);for(const triangle of triangles)buildingFootprints.push({triangle});
  const samples=triangles.flatMap(t=>terrainPieces(t,extent,gridSize)).flat().map(([x,z])=>groundY(x,z));
  const values=samples.length?samples:terrain.values;
  terrain={min:Math.min(...values),max:Math.max(...values),average:values.reduce((a,b)=>a+b,0)/values.length,values};terrain.slope=terrain.max-terrain.min;
  const office=options.posteOffice?officeFrontPlan(b):null;
  // Preserve the raised public threshold independently of DEM relief.
  const floor=office?Math.max(terrain.max,groundY(office.x,office.z)+.68):terrain.max;
  const foundation=foundationForFootprint(terrain.min,floor);
  const baseY=foundation.baseY;
  b.terrain=terrain;b.baseY=baseY;
  const design=posteFacade(b.id,options.posteFacades===true,options.posteContext===true,options.posteRight===true,options.posteMoulin===true);
  const horizon=options.posteHorizon?posteHorizonHeight(b,cx,cz):null;
  const cathedral=options.posteCathedral?cathedralPlan(b):null;
  const bronze=options.posteEmergence?emergenceVolumes(b):null;
  const sni=options.posteSni?sniPlan(b,{refined:options.posteSniRefined!==false}):null;
  const merina=options.posteMerina?merinaPlan(b,{street:options.posteMerinaStreet!==false}):null;
  const residence=options.posteResidences?residencePlan(b):null;
  const avenue=avenuePlan(b),local=wardaPlan(b),tower=avenue||local||centralTower(b);
  const finish=avenue?avenueFinish(avenue):local?wardaFinish(local):tower&&towerFinish(tower);
  // Estimated hotel massing, defer to mapped heights where available.
  const hotelHeight=b.id==='192696124'&&!b.tags.height&&!b.tags['building:levels']?12.6:null;
  const shopHeight=b.id==='527204580'&&!b.tags.height&&!b.tags['building:levels']?8.6:null;
  const h=tower?.height??landmarkHeight(b.id)??shopHeight??hotelHeight??(cathedral?cathedral.ridge:residence?residence.height:merina?merina.height:sni?sni.height:bronze?Math.max(...bronze.map(p=>p.height)):office?POSTE_OFFICE_HEIGHT:design?.height??horizon??Math.min(28,Math.max(2.8,parseFloat(b.tags.height)||parseFloat(b.tags['building:levels'])*3.1||3.2+(b.tags.shop||b.tags.amenity||Number(b.id)%3===0?3.1:0))));
  const building={...b,minX,maxX,minZ,maxZ,h,baseY,terrain,foundation};buildingRecords.push(building);
  const entry=estimateBuildingEntrance(p,groundY,roadNearEntrance(cx,cz));
  let doorSide=-1,best=Infinity;
  for(let i=0;i<p.length-1;i++){const a=p[i],q=p[i+1],len=Math.hypot(q[0]-a[0],q[1]-a[1]);if(len<2||len>90)continue;const d=entry?Math.hypot((a[0]+q[0])/2-entry.x,(a[1]+q[1])/2-entry.z):-len;if(d<best){best=d;doorSide=i;}}

  // Correct rotation: shape (x,-z), -PI/2 maps to (x,+z). Extrusion rises from below ground.
  function addFoundation(points,top,bottom){
   const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
   const platform=new T.ExtrudeGeometry(shape,{depth:Math.max(.15,top-bottom),bevelEnabled:false});
   platform.rotateX(-Math.PI/2);platform.translate(0,bottom,0);
   add(platform,materials.concrete,cx,cz);
  }
  const splitEmergence=options.posteEmergenceGrounded&&bronze?.length===3;
  const foundationBottom=baseY-foundation.depth;
  if(String(b.id)==='410517515'&&p.length===7&&b.tags.building==='roof'){
   // Opposing corners of the canopy, dropping two collinear service-road nodes.
   melenCanopy({...building,points:[p[2],p[3],p[5],p[0],p[2]]},groundY,add,registerSolid,16.65);
   continue;
  }
  if(String(b.id)==='387109217'&&p.length===5&&b.tags.building==='roof'){
   // Biteng: the first edge runs across the forecourt, the long one along it.
   melenCanopy(building,groundY,add,registerSolid,Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]));continue;
  }
  if(String(b.id)==='410258797'&&p.length===5&&b.tags.building==='roof'){
   melenCanopy(building,groundY,add,registerSolid);continue;
  }
  if(!splitEmergence)addFoundation(p,baseY,foundationBottom);
  registerSolid(building);
  if(landmarkHeight(b.id)){buildLandmark(building,{add,wall,rect,flatPlane,registerSolid,groundY});continue;}
  if(String(b.id)==='609952992'&&p.length===5){melenShop(building,add);continue;}
  if(options.boulevardMai&&String(b.id)==='192838372'&&p.length===14){buildPavilion(building,add);continue;}
  const stand=options.boulevardMai&&grandstandPlan(b);
  if(stand){buildTribune(building,stand,add);continue;}
  if(cathedral){
   building.visualStatus='poste-cathedrale';
   const clear=(x,z,r)=>[[-r,-r],[-r,r],[r,r],[r,-r],[0,0]].every(([u,v])=>{
    const px=x+u,pz=z+v,nearest=roadNearEntrance(px,pz);
    return !nearest||segmentDistance(px,pz,nearest.a,nearest.b)>nearest.width/2+.08;
   });
   const carriagewayNear=createRoadIndex(mappedRoads.filter(r=>String(r.id)!==POSTE_CATHEDRAL_STAIR_WAY),80);
   const clearOverSteps=(x,z,r)=>[[-r,-r],[-r,r],[r,r],[r,-r],[0,0]].every(([u,v])=>{
    const px=x+u,pz=z+v,nearest=carriagewayNear(px,pz);
    return !nearest||segmentDistance(px,pz,nearest.a,nearest.b)>nearest.width/2+.08;
   });
   const status={};
   const pylons=buildPosteCathedral(cathedral,baseY,groundY,clear,add,{porch:options.posteCathedralPorch,transept:options.posteCathedralTransept,clearOverSteps,status});
   building.cathedralTransepts=status.transepts??0;
   building.cathedralPorch=!!status.roundedPorch;
   for(const {x,z,r,secondX} of pylons)
    for(const [px,q] of [[x,r],[secondX,.20]])registerSolid({minX:px-q,maxX:px+q,minZ:z-q,maxZ:z+q,
     points:[[px-q,z-q],[px+q,z-q],[px+q,z+q],[px-q,z+q],[px-q,z-q]]});
   const westWall=options.posteCathedralWestWall&&cathedralWestWallPlan(building,groundY,(x,z)=>{
    const road=roadNearEntrance(x,z);
    return (!road||segmentDistance(x,z,road.a,road.b)>road.width/2+.18)
     &&!data.buildings.some(o=>o.points?.length>3&&insidePolygon(x,z,o.points));
   });
   if(westWall){
    buildCathedralWestWall(westWall,add);
    const points=westWall.points,xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
    registerSolid({points,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)});
    building.cathedralWestWall=true;
   }
   building.cathedralPylons=pylons.length;
   continue;
  }
  if(residence){
   building.visualStatus='poste-residences';
   const q=residence.points,m=materials.residences;
   const roof=new T.ShapeGeometry(new T.Shape(q.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))));
   roof.rotateX(-Math.PI/2);roof.translate(0,baseY+h,0);add(roof,m.parapet,cx,cz);
   // Distinct crown shared by both blocks, inset within the mapped outline.
   const angle=-Math.atan2(q[2][1]-q[1][1],q[2][0]-q[1][0]);
   rect(13.6,2.4,12.9,cx,baseY+h+1.18,cz,m.trim,angle);
   rect(8.7,.3,13.2,cx,baseY+h+2.42,cz,m.parapet,angle);
   for(let i=0;i<q.length-1;i++){
    const a=q[i],e=q[i+1],dx=e[0]-a[0],dz=e[1]-a[1],len=Math.hypot(dx,dz);
    const angle=-Math.atan2(dz,dx),nx=Math.sin(angle),nz=Math.cos(angle);
    const mx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2,out=insidePolygon(mx+nx*.2,mz+nz*.2,q)?-1:1;
    const pos=u=>[a[0]+dx*u/len,a[1]+dz*u/len];
    const flat=(w,hh,u,y,mat,depth)=>{const [x,z]=pos(u);panel(w,hh,x,baseY+y,z,mat,angle,nx,nz,out,depth);};
    const box=(w,hh,d,u,y,depth,mat)=>{const [x,z]=pos(u);rect(w,hh,d,x+nx*out*depth,baseY+y,z+nz*out*depth,mat,angle);};
    wall(a,e,baseY,h,m.stone);
    flat(len-.016,3.8,len/2,1.9,m.plinth,.035);
    flat(len-.016,.65,len/2,4.0,m.parapet,.064);
    flat(len-.016,.55,len/2,h-.31,m.trim,.17);
    const {windows,columns}=residenceFields(len,i===residence.front);
    const portal=options.posteResidencePortal!==false?residencePortalPlan(len,i===residence.front):null;
    const grade=u=>{const [x,z]=pos(u);return groundY(x+nx*out*.33,z+nz*out*.33)-baseY;};
    const offset=portal?Math.min(0,grade(portal.center))+.02:0;
    for(const u of columns){
     const y0=portal&&Math.abs(u-portal.center)<portal.width/2+.38?Math.max(4,portal.top+offset):4.0;
     box(len>28?.77:.54,h-y0-.10,.29,u,(h+y0)/2,.05,m.trim);
    }
    if(portal){
     const {center:u,width:w,opening,spring,rise,top}=portal;
     // Clothe the exposed foundation where the existing ground slopes below the
     // building base. This does not change grade, support surfaces or collision.
     const apron=[],apronUV=[];
     for(let j=0;j<20;j++){
      const lo=len*j/20,hi=len*(j+1)/20,g0=Math.min(.09,grade(lo)-.04),g1=Math.min(.09,grade(hi)-.04);
      for(const [t,h] of [[lo,g0],[hi,g1],[hi,.11],[lo,g0],[hi,.11],[lo,.11]]){
       const [x,z]=pos(t);apron.push(x+nx*out*.038,baseY+h,z+nz*out*.038);apronUV.push(t/3,h/3);
      }
     }
     const apronGeo=new T.BufferGeometry();
     apronGeo.setAttribute('position',new T.Float32BufferAttribute(apron,3));
     apronGeo.setAttribute('uv',new T.Float32BufferAttribute(apronUV,2));apronGeo.computeVertexNormals();
     add(apronGeo,m.plinth,mx,mz);
     const portalBox=(w,h,d,x,y,z,mat)=>box(w,h,d,x,y+offset,z,mat);
     const portalFlat=(w,h,x,y,mat,z)=>flat(w,h,x,y+offset,mat,z);
     const arch=(w,s,y,base,depth,mat)=>{
      const vertices=residencePortalProfile(w,base,s,y).map(([v,h])=>new T.Vector2(v,h));
      const geometry=new T.ShapeGeometry(new T.Shape(vertices));const [x,z]=pos(u);
      geometry.rotateY(angle);
      geometry.translate(x+nx*out*depth,baseY+offset,z+nz*out*depth);
      add(geometry,mat,x,z);
     };
     portalBox(w,top-.12,.21,u,(top-.12)/2,.16,m.portalStone);
     portalBox(w+.42,.21,.23,u,top+.035,.18,m.portalTrim);
     portalBox(w+.20,.13,.22,u,top-.19,.18,m.portalTrim);
     for(const side of [-1,1]){
      const pier=u+side*(w/2-.47);
      portalBox(.48,top-.55,.16,pier,(top-.55)/2,.245,m.portalTrim);
      portalBox(.66,.27,.15,pier,top-.52,.25,m.portalTrim);
      portalBox(.63,.32,.16,pier,.16,.245,m.portalTrim);
     }
     arch(opening+.43,spring,rise+.24,.06,.277,m.portalTrim);
     arch(opening+.05,spring,rise+.045,.10,.291,m.portalJoint);
     arch(opening-.12,spring,rise-.045,.13,.303,m.glass);
     portalFlat(opening-.15,.063,u,spring,m.portalJoint,.313);
     portalFlat(opening-.15,.086,u,2.52,m.portalJoint,.313);
     for(const f of [-.26,0,.26]){
      const xx=f*opening,y=spring+(rise-.045)*Math.sqrt(1-(xx/((opening-.12)/2))**2)-.08;
      portalFlat(.063,y-.23,u+xx,(y+.23)/2,m.portalJoint,.313);
     }
     for(const d of [-.34,.34])portalFlat(.13,.027,u+d,1.19,m.portalTrim,.319);
    }
    for(const f of windows){
     if(portal&&f.y-f.h/2<portal.top+offset&&Math.abs(f.u-portal.center)<(portal.width+f.w)/2+.14)continue;
     flat(f.w+.16,f.h+.17,f.u,f.y,m.breaks,.065);
     flat(f.w,f.h,f.u,f.y,m.glass,.075);
     if(f.balcony)box(f.w+.25,.32,.54,f.u,f.y-.78,.20,m.breaks);
    }
   }
   continue;
  }
  if(merina){
   building.visualStatus='poste-merina';
   const m=materials.merina,q=merina.points;
   const roof=new T.ShapeGeometry(new T.Shape(q.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))));
   roof.rotateX(-Math.PI/2);roof.translate(0,baseY+h,0);add(roof,m.roof,cx,cz);
   for(let i=0;i<q.length-1;i++){
    const a=q[i],e=q[i+1],dx=e[0]-a[0],dz=e[1]-a[1],len=Math.hypot(dx,dz);
    const corner=merina.street&&options.posteMerinaWrap&&(i===4||i===5);
    wall(a,e,baseY,h,corner?m.side:m.shell);
   }
   {
    const a=merina.a,e=merina.end,dx=e[0]-a[0],dz=e[1]-a[1],len=merina.length;
    const angle=-Math.atan2(dz,dx),nx=Math.sin(angle),nz=Math.cos(angle);
    const mx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2,out=insidePolygon(mx+nx*.2,mz+nz*.2,q)?-1:1;
    for(const f of merinaFront(len,h)){
     const u=merina.street?len-f.x:f.x,lo=u-f.w/2,hi=u+f.w/2;
     const cuts=merina.street&&f.mat!=='sign'?[lo,...[17.78,23.25].filter(v=>v>lo&&v<hi),hi]:[lo,hi];
     for(let j=1;j<cuts.length;j++){
      const left=cuts[j-1],right=cuts[j],mid=(left+right)/2,t=mid/len;
      const d=merina.street?(f.mat==='sign'?1.25:merinaStreetProjection(mid)+.065):0;
      const geo=new T.PlaneGeometry(right-left,f.h);
      const uv=geo.attributes.uv;
      if(cuts.length>2)for(let k=0;k<uv.count;k++){
       const q=uv.getX(k),offset=out===1?left-lo:hi-right;
       uv.setX(k,(offset+q*(right-left))/f.w);
      }
      geo.rotateY(angle+(out<0?Math.PI:0));
      geo.translate(a[0]+dx*t+nx*out*(f.depth+d),baseY+f.y,a[1]+dz*t+nz*out*(f.depth+d));
      add(geo,m[f.mat],mx,mz);
     }
    }
   }
   continue;
  }
  if(sni){
   building.visualStatus='poste-sni';
   for(const [q,y,H,isPodium] of [[sni.base,baseY,sni.podium,true],[sni.tower,baseY+sni.podium,sni.height-sni.podium,false]]){
    const roof=new T.ShapeGeometry(new T.Shape(q.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))));
    roof.rotateX(-Math.PI/2);roof.translate(0,y+H,0);add(roof,materials.sniRoof,cx,cz);
    for(let i=0;i<q.length-1;i++){
     const a=q[i],e=q[i+1],dx=e[0]-a[0],dz=e[1]-a[1],len=Math.hypot(dx,dz);
     wall(a,e,y,H,isPodium?materials.sniPlinth:materials.sniSolid);
     const f=sniPanelPlan(len,H,isPodium);if(!f)continue;
     const angle=-Math.atan2(dz,dx),nx=Math.sin(angle),nz=Math.cos(angle);
     const mx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2,out=insidePolygon(mx+nx*.2,mz+nz*.2,q)?-1:1;
     const finish=sniTowerFinish(isPodium,options.posteSniDarkGlass!==false);
     const low=f.bottom,high=f.top-(isPodium ? .26 : .17);
     panel(len-.16,high-low,mx,y+(high+low)/2,mz,materials.sniGlass(f,nx*out<-.15||nz*out>.2,finish.darkGlass),angle,nx,nz,out,.105);
     // Continuous painted fins are volumes, not bands baked into the windows.
     const bottom=isPodium ? .47 : -.12,top=H+(isPodium?-.18:sni.crest);
     for(let j=0;j<=f.n;j++){
      if(j===0&&isPodium)continue; // do not stack two plinth fins at a shared corner.
      const along=Math.max(.16,Math.min(len-.16,f.margin+j*f.step)),t=along/len;
      rect(finish.width,top-bottom,finish.depth,a[0]+t*dx+nx*out*finish.standOff,y+(top+bottom)/2,a[1]+t*dz+nz*out*finish.standOff,materials.sniFin,angle);
     }
    }
   }
   const [a,e,f,g]=sni.tower,tx=(a[0]+e[0]+f[0]+g[0])/4,tz=(a[1]+e[1]+f[1]+g[1])/4;
   rect(5.3,1.3,4.0,tx,baseY+sni.height+.65,tz,materials.sniRoof);
   continue;
  }
  if(bronze){
   building.visualStatus='poste-emergence';
   for(const v of bronze){
    const q=v.points;
    let visualBase=baseY;
    if(splitEmergence){
     if(v===bronze[0]){
      const samples=footprintTriangles(q).flatMap(t=>terrainPieces(t,extent,gridSize)).flat();
      visualBase=emergenceLowVolumeDatum(b.id,v.height,baseY,Math.max(...(samples.length?samples:q).map(p=>groundY(...p))));
     }
     if(!(options.posteEmergenceColonnade&&options.posteEmergencePodium&&v===bronze[0]))addFoundation(q,visualBase,foundationBottom);
    }
    const roof=new T.ShapeGeometry(new T.Shape(q.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))));
    roof.rotateX(-Math.PI/2);roof.translate(0,visualBase+v.height,0);add(roof,materials.emergenceCrown,cx,cz);
    for(let i=0;i<q.length-1;i++){
     const a=q[i],e=q[i+1],dx=e[0]-a[0],dz=e[1]-a[1],len=Math.hypot(dx,dz);
     const replacePlinth=options.posteEmergenceColonnade&&options.posteEmergencePodium&&splitEmergence&&v===bronze[0];
     const colonnade=replacePlinth?emergenceColonnadePlan(b.id,v.height,a,e,visualBase,groundY):null;
     const wallBase=colonnade?colonnade.ceiling:replacePlinth?foundationBottom:visualBase;
     wall(a,e,wallBase,visualBase+v.height-wallBase,materials.emergenceConcrete);
     if(len<2.1)continue;
     const angle=-Math.atan2(dz,dx),nx=Math.sin(angle),nz=Math.cos(angle);
     const mx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2,out=insidePolygon(mx+nx*.2,mz+nz*.2,q)?-1:1;
     const place=(w,h,u,y,mat,depth)=>panel(w,h,a[0]+dx*u/len,visualBase+y,a[1]+dz*u/len,mat,angle,nx,nz,out,depth);
     const sunSide=nx*out<-.25;
     const arcade=options.posteEmergencePodium?emergencePodiumPlan(b.id,v.height,a,e):null;
     if(colonnade){
      const m=materials,deck=colonnade.ceiling,depth=colonnade.depth;
      const pos=(u,o=0)=>[a[0]+dx*u/len+nx*out*o,a[1]+dz*u/len+nz*out*o];
      const box=(w,h,d,u,y,o,mat)=>{const [x,z]=pos(u,o);rect(w,h,d,x,y,z,mat,angle);};
      const rearA=pos(0,-depth),rearB=pos(len,-depth);
      const under=Math.min(foundationBottom,groundY(...rearA)-.08,groundY(...rearB)-.08);
      wall(rearA,rearB,under,deck-under,m.emergenceConcrete);
      box(len,.43,depth,len/2,deck+.215,-depth/2,m.emergencePodiumBeam);
      box(len,.47,.42,len/2,deck+.095,.11,m.emergencePodiumBeam);
      for(const {u,bottom,width} of colonnade.posts){
       box(width,deck-bottom,.46,u,(bottom+deck)*.5,-.05,m.emergencePodiumPier);
       box(width+.11,.13,.55,u,deck-.09,-.05,m.emergencePodiumBeam);
      }
      building.emergenceOpenFaces=(building.emergenceOpenFaces??0)+1;
     }else if(arcade){
      // A recessed-looking arcade; the rear skin and mapped building collision stay intact.
      const m=materials, beamY=4.47;
      const box=(w,h,depth,u,y,offset,mat)=>rect(w,h,depth,a[0]+dx*u/len+nx*out*offset,visualBase+y,a[1]+dz*u/len+nz*out*offset,mat,angle);
      box(len-.1,.57,.45,len/2,beamY,.2,m.emergencePodiumBeam);
      for(const {u,width} of arcade.bays){
       const h=arcade.top-arcade.bottom, y=arcade.bottom+h/2;
       place(width,h,u,y,m.emergencePodiumShadow,.05);
       for(const side of [-1,1])box(.095,h,.31,u+side*width/2,y,.19,m.emergencePodiumPier);
       box(width,.10,.41,u,arcade.bottom,.17,m.emergencePodiumBeam);
      }
      for(let j=1;j<arcade.bays.length;j++){
       const l=arcade.bays[j-1],r=arcade.bays[j],start=l.u+l.width/2,end=r.u-r.width/2;
       box(end-start-.10,arcade.top,.46,(start+end)/2,arcade.top/2,.21,m.emergencePodiumPier);
      }
     }
     const wingFrame=options.posteEmergenceWingFrame?emergenceWingFramePlan(b.id,v.height,a,e):null;
     if(wingFrame){
      for(const {u,y,w,h,offset,depth} of wingFrame.frame)
       rect(w,h,depth,a[0]+dx*u/len+nx*out*offset,visualBase+y,a[1]+dz*u/len+nz*out*offset,materials.emergenceWingSurround,angle);
      for(const {u,y,w,h} of wingFrame.joints)place(w,h,u,y,materials.emergenceWingJoint,.108);
      const {u,y,w,h}=wingFrame.hood;
      place(w,h,u,y,materials.emergenceWingJoint,.291);
     }
     for(const g of bronzeBands(len,v.height,v.tower)){
      const plinth=!v.tower&&g.y<3;
      if(plinth&&arcade)continue;
      place(g.w+.40,g.h+.36,g.x,g.y,materials.emergenceCrown,.10);
      place(g.w,g.h,g.x,g.y,materials.emergenceWindow(g,sunSide,plinth,v.tower),.26);
      if(options.posteEmergenceFrames&&v.tower){
       const rim=.33;
       for(const y of [g.y-g.h/2-rim/2,g.y+g.h/2+rim/2])place(g.w+rim*2,rim,g.x,y,materials.emergenceFrame,.39);
       for(const u of [g.x-g.w/2-rim/2,g.x+g.w/2+rim/2])place(rim,g.h,u,g.y,materials.emergenceFrame,.39);
      }
     }
     place(len-.025,v.tower?1.24:.55,len/2,v.height-(v.tower ? .70 : .33),materials.emergenceCrown,.155);
     for(const u of [.42,len-.42])if(len>5)place(.28,v.height-.28,u,v.height/2,materials.emergenceCrown,.103);
    }
   }
   continue;
  }
  const custom=options.landmarks?.find(e=>String(e.osmId)===String(b.id));
  if(custom){const model=fitLandmark(custom,building);if(model){chunkFor(cx,cz).group.add(model);continue;}}
  const landmark=landmarkStyle(b.tags);building.visualStatus=landmark?'procedural-typology':'procedural';
  const palette=b.tags.shop||b.tags.amenity?[0,2,5,11,12,13,15,17]:[0,1,2,3,4,6,7,8,9,10,14,16];
  if(design)building.visualStatus='poste-'+design.kind+'-facade';
  else if(horizon)building.visualStatus='poste-horizon-estimate';
  if(office)building.visualStatus='poste-historical-front';
  const wallMat=office?materials.posteTile.wall:design?materials[design.wall]:landmark?materials.walls[landmark.wall%materials.walls.length]:(materials.weatheredWall&& !b.tags.shop&&!b.tags.amenity&&Math.abs(Number(b.id)||index)%9===0)?materials.weatheredWall:materials.walls[palette[Math.abs(Number(b.id)||index)%palette.length]%materials.walls.length];
  const roofMat=office?materials.posteTile.roof:design?materials[design.roof]:materials.roofs?.[(landmark?.roof??Math.abs(Number(b.id)||index))%materials.roofs.length]||materials.roof;
  const visual=options.posteCamtelPorch&&design?.kind==='camtel'?(camtelPorchPlan(building)?.core??p):p;
  const bata=!tower&&!office&&!design?streetFront(b):null;
  for(let i=0;i<visual.length-1;i++){
   if(tower){
    building.visualStatus=tower.name;
    (avenue?avenueFace:local?wardaFace:towerFace)(building,i,finish,{wall,panel,rect,add,groundY});continue;
   }
   const a=visual[i],end=visual[i+1];wall(a,end,baseY,h,wallMat);
   if(office)continue;
   const len=Math.hypot(end[0]-a[0],end[1]-a[1]);if(len<2||len>90||(len<3.3&&i!==doorSide))continue;
   const angle=-Math.atan2(end[1]-a[1],end[0]-a[0]),nx0=Math.sin(angle),nz0=Math.cos(angle);
   const out=insidePolygon((a[0]+end[0])/2+nx0*.2,(a[1]+end[1])/2+nz0*.2,visual)?-1:1;
   if(bata?.face===i){
    bataFacade(building,bata,{rect,panel,materials,angle,out,len,add,groundY});continue;
   }
   if(design){
    for(const m of facadeModules(design.kind,len,h,{caaStreet:options.posteCaaFront})){
     const t=m.along/len;
     panel(m.w,m.h,a[0]+(end[0]-a[0])*t,baseY+m.y,a[1]+(end[1]-a[1])*t,materials[m.material],angle,nx0,nz0,out,m.depth);
    }
    if(i===doorSide)building.entry={x:(a[0]+end[0])/2,z:(a[1]+end[1])/2,nx:nx0*out,nz:nz0*out,angle};
    continue;
   }
   if(options.camtelFacadeId&&b.id===options.camtelFacadeId&&len>=3){
    building.visualStatus='photo-inspired-typology';
    const mx=(a[0]+end[0])/2,mz=(a[1]+end[1])/2;
    panel(len-.12,h-.15,mx,baseY+h/2,mz,materials.camtelBrick,angle,nx0,nz0,out,.075);
    const cols=Math.max(2,Math.round(len/2.5)),floors=Math.max(2,Math.round(h/3.2));
    for(let f=1;f<floors;f++){
     const y=baseY+h*f/floors;
     panel(len-.12,.12,mx,y,mz,materials.camtelGrid,angle,nx0,nz0,out,.098);
     for(let c=0;c<cols;c++){
      const t=(c+.5)/cols;
      panel(len/cols*.77,h/floors*.63,a[0]+(end[0]-a[0])*t,y+h/floors*.44,a[1]+(end[1]-a[1])*t,materials.camtelGlass,angle,nx0,nz0,out,.095);
     }
    }
    for(let c=0;c<=cols;c++){
     const t=c/cols;
     panel(c===0||c===cols?.28:.095,h-.15,a[0]+(end[0]-a[0])*t,baseY+h/2,a[1]+(end[1]-a[1])*t,materials.camtelGrid,angle,nx0,nz0,out,.108);
    }
    rect(len,.24,.14,mx,baseY+h+.04,mz,roofMat,angle);
    continue;
   }
   const style=Math.abs(Number(b.id)||index)%7;
   const count=Math.max(1,Math.floor(len/(landmark?.spacing??(style===1?4.3:style===2?2.8:3.3))));
   for(let n=0;n<count;n++){
    const t=(n+.5)/count,x=a[0]+(end[0]-a[0])*t,z=a[1]+(end[1]-a[1])*t;
    for(let floor=0;floor<Math.max(1,Math.floor(h/3));floor++){
     const door=!bata&&floor===0&&i===doorSide&&n===Math.floor(count/2),wh=door?2.3:Math.min(h-.3,landmark?.windowHeight??[1.15,1.3,.85,1.05,1.4,1.15,.95][style]),ww=door?1.2:Math.min(len-.3,landmark?.windowWidth??[1.3,1.05,1.55,1.15,1.5,1.35,.9][style]),wy=baseY+(door?1.15:1.85+floor*3);
     // The back faces of embedded window boxes were invisible but consumed most vertices.
     // Render outward-facing frame/glass panels and keep the physical sill.
     panel(ww+.18,wh+.18,x,wy,z,materials.frame,angle,nx0,nz0,out,.035);
     panel(ww,wh,x,wy,z,door?materials.shutter:materials.window,angle,nx0,nz0,out,.045);
     if(!door){
      panel(.06,wh,x,wy,z,materials.frame,angle,nx0,nz0,out,.057);panel(ww,.06,x,wy,z,materials.frame,angle,nx0,nz0,out,.057);
      if(Number(b.id)%3===0)for(let k=0;k<4;k++)panel(.025,wh,x+Math.cos(angle)*(k-1.5)*.28,wy,z-Math.sin(angle)*(k-1.5)*.28,materials.window,angle,nx0,nz0,out,.068);
      rect(ww+.3,.09,.35,x+nx0*out*.13,wy-wh/2-.08,z+nz0*out*.13,materials.concrete,angle);
     }
     if(door){let nx=Math.sin(angle),nz=Math.cos(angle);if(insidePolygon(x+nx*.3,z+nz*.3,p)){nx=-nx;nz=-nz;}building.entry={x,z,nx,nz,angle};}
    }
   }
   if(h>6&&len>5&&len<18&&i===doorSide&&Number(b.id)%3===0){
    const mx=(a[0]+end[0])/2,mz=(a[1]+end[1])/2,nx=Math.sin(angle),nz=Math.cos(angle),w=Math.min(len-1,7);
    const outSide=insidePolygon(mx+nx*.2,mz+nz*.2,p)?-1:1;
    // Dalle de balcon en saillie extérieure + garde-corps uniquement du côté extérieur (évite le doublon dans le mur).
    rect(w,.16,1.1,mx+nx*.55*outSide,baseY+3.12,mz+nz*.55*outSide,materials.concrete,angle);
    rect(w,.055,.055,mx+nx*1.05*outSide,baseY+4.12,mz+nz*1.05*outSide,materials.window,angle);
    const steps=Math.max(2,Math.floor(w/.4));
    for(let k=0;k<=steps;k++){
     const offset=-w/2+k*w/steps;
     rect(.035,.95,.035,mx+Math.cos(angle)*offset+nx*1.05*outSide,baseY+3.64,mz-Math.sin(angle)*offset+nz*1.05*outSide,materials.window,angle);
    }
   }
   rect(len,.15,.16,(a[0]+end[0])/2,baseY+h+.04,(a[1]+end[1])/2,roofMat,angle);
   rect(len,.25,.12,(a[0]+end[0])/2,baseY+.12,(a[1]+end[1])/2,materials.concrete,angle);
  }
  if(local?.name==='anastasie'){pavilionRoof(building,finish,add);building.h+=3.65;continue;}
  const shape=new T.Shape(visual.map(([x,z])=>new T.Vector2(x,-z))),roof=new T.ShapeGeometry(shape);
  roof.rotateX(-Math.PI/2);roof.translate(0,baseY+h+.1,0);
  const uv=roof.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);
  add(roof,finish?.stone??roofMat,cx,cz);
  if(tower)continue;
  if(office){
   const doubleEntry=options.posteOfficeDoubleEntry!==false;
   addOfficeFront(chunkFor(cx,cz).group,building,office,{doubleEntry,tiledCanopy:options.posteOfficeTiledCanopy!==false,westGallery:options.posteOfficeWestGallery!==false,roofWings:options.posteOfficeRoofWings!==false,skyline:options.posteOfficeSkyline!==false,eastFixtures:options.posteOfficeEastFixtures!==false});
   building.officeBays=doubleEntry?2:3;
   building.entry={x:office.x,z:office.z,nx:office.nx,nz:office.nz,width:10.8};
  }else if(design?.kind==='caa'&&!options.posteCaaFront){
   // The rounded tower at the junction of the wings is present in the mapped footprint.
   const cap=p.slice(0,8),capHeight=5.1;
   const tower=new T.Shape(cap.map(([x,z])=>new T.Vector2(x,-z)));
   const top=new T.ShapeGeometry(tower);
   top.rotateX(-Math.PI/2);top.translate(0,baseY+h+capHeight,0);add(top,roofMat,cx,cz);
   for(let j=0;j<cap.length;j++){
    const a=cap[j],b=cap[(j+1)%cap.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    wall(a,b,baseY+h,capHeight,materials.caaStone);
    if(len<2)continue;
    const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]),nx=Math.sin(angle),nz=Math.cos(angle);
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,out=insidePolygon(x+nx*.2,z+nz*.2,cap)?-1:1;
    panel(len*.73,2.5,x,baseY+h+2.7,z,materials.caaGlass,angle,nx,nz,out,.10);
   }
  }else if(design?.kind==='rose-tower'){
   const y=baseY+h,x=cx,z=cz;
   if(insidePolygon(x,z,p)){
    rect(9,2.1,7,x,y+1.05,z,materials.towerRose);
    rect(7.7,.32,5.7,x,y+2.18,z,materials.towerIvory);
   }
  }else if(design?.kind==='camtel'&&!options.posteCamtelRoof){
   const [x,z]=p[0],y=baseY+h;
   rect(2.4,.58,2.1,x-3,y+.30,z,materials.camtelGrid);
   rect(.19,5.1,.19,x-3,y+3.1,z,materials.camtelGrid);
   rect(2.05,.12,.12,x-3,y+4.4,z,materials.camtelGrid);
   rect(.68,.77,.23,x-3.45,y+4.03,z,materials.camtelGrid);
  }
  // Hipped/pitched roof approximation only on near-rectangular low buildings.
  const corners=p.slice(0,-1),style=Math.abs(Number(b.id)||index)%5;
  if(!landmark?.flat&&!b.reconstructed&&corners.length===4&&h<5&&style!==0){
   const [a,b0,c,d]=corners,edge=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]),l=edge(a,b0),w=edge(b0,c),dot=(b0[0]-a[0])*(c[0]-b0[0])+(b0[1]-a[1])*(c[1]-b0[1]);
   if(l>2&&w>2&&Math.abs(dot)/(l*w)<.18&&Math.abs(edge(c,d)-l)<l*.18&&Math.abs(edge(d,a)-w)<w*.18){
    const q=l>=w?[a,b0,c,d]:[b0,c,d,a],y=baseY+h+.13,up=Math.min(1.6,Math.min(l,w)*.24),mid=(u,v)=>[(u[0]+v[0])/2,y+up,(u[1]+v[1])/2],A=q.map(v=>[v[0],y,v[1]]),r0=mid(q[0],q[3]),r1=mid(q[1],q[2]);
    const verts=[A[0],A[1],r1,A[0],r1,r0,A[2],A[3],r0,A[2],r0,r1,A[3],A[0],r0,A[1],A[2],r1];
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(verts.flatMap(v=>[v[0]/3,v[2]/3]),2));g.computeVertexNormals();add(g,roofMat,cx,cz);
   }
  }
  if(index%400===0)onProgress?.(index/data.buildings.length);
 }

 const roadSegments=[],roadCandidates=[],sidewalkCandidates=[],shoulderCandidates=[],junctions=new Map();
 for(const road of data.roads){
  if(++batch%5===0)yield;
  const width=roadWidth(road.tags,roadWidths),paved=isPavedRoad(road.tags),unpaved=!paved;
  const strip=roadStrip(road.points,width),p=strip.points,offset=paved?.075:.035;
  if(p.length<2)continue;
  for(const [q,adjacent] of [[p[0],p[1]],[p.at(-1),p.at(-2)]]){const k=q.map(v=>v.toFixed(2)).join(',');if(!junctions.has(k))junctions.set(k,[]);junctions.get(k).push({point:q,adjacent,width,id:road.id,paved,unpaved,offset});}
  for(let i=0;i<p.length-1;i++){
   const a=p[i],b=p[i+1];
   if(Math.min(a[0],b[0])>extent||Math.max(a[0],b[0])< -extent||Math.min(a[1],b[1])>extent||Math.max(a[1],b[1])< -extent)continue;
   roadSegments.push({a,b,width,frontage:frontage(a,b,road.tags),unpaved,paved,name:road.tags.name||'Rue du quartier',id:road.id,tags:road.tags});
  }
  for(const triangle of strip.triangles)roadCandidates.push({triangle,offset,paved,unpaved,width,id:road.id});
  const trafficSide=(options.nePoints||options.nwPoints||options.sePoints||options.soPoints||options.cross?.links.length)&&road.tags.oneway==='yes'&&p.some((b,i)=>i>0&&(ne(p[i-1],b,road.tags)||nw(p[i-1],b,road.tags)||se(p[i-1],b,road.tags)||so(p[i-1],b,road.tags)||options.cross?.match(p[i-1],b,road.tags)));
  const tag=road.tags.sidewalk??(['727372454','682805764','682805763','35811021'].includes(road.id)?'both':undefined);
  if(paved){
   // Offset rings are derived from the exact same stroke geometry as the road.
   // Avoid the former inconsistent miter/round-strip boundary at acute bends.
   const blockers=strip.triangles.map(triangle=>({triangle}));
   const sideAt=triangle=>{const x=triangle.reduce((s,p)=>s+p[0],0)/3,z=triangle.reduce((s,p)=>s+p[1],0)/3;let best=Infinity,side='left';for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=segmentDistance(x,z,a,b);if(d<best){best=d;const right=rightSideOfWay(a,b,x,z),confirmed=trafficSide||(options.boulevardMai&&isMayWay(road.id))||(options.posteOfficeApron&&OFFICE_SIDEWALK_WAYS.has(String(road.id)))||(options.posteCamtelApron&&String(road.id)===CAMTEL_APPROACH_WAY);side=(confirmed?right:!right)?'right':'left';}}return side;};
   const hasSide=side=>tag==='yes'||tag==='both'||tag===side;
   if(['yes','both','left','right'].includes(tag)){
    const outer=roadStrip(p,width+2.7),ring=partitionSurfaces(outer.triangles.map(triangle=>({triangle,offset:.13,sidewalk:true,id:road.id})),blockers);
    for(const e of ring)if(hasSide(sideAt(e.triangle)))sidewalkCandidates.push(e);
   }
   const outer=roadStrip(p,width+1.1),ring=partitionSurfaces(outer.triangles.map(triangle=>({triangle,offset:.018,shoulder:true,id:road.id})),blockers);
   for(const e of ring)if(!hasSide(sideAt(e.triangle)))shoulderCandidates.push(e);
  }
 }
 // Join OSM ways sharing an endpoint without inventing a long new connection.
 for(const group of junctions.values())if(group.length>1){
  roadCandidates.push(...taperEdges(group));
  const source=group.find(r=>r.paved)||group[0],radius=Math.min(...group.map(r=>r.width))/2,center=source.point;
  for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;roadCandidates.push({...source,triangle:[center,[center[0]+Math.cos(a)*radius,center[1]+Math.sin(a)*radius],[center[0]+Math.cos(b)*radius,center[1]+Math.sin(b)*radius]]});}
 }
 if(options.boulevardMai)roadCandidates.push(...paradeSurface(roadSegments));
 // Exact planar partition: no pavement faces compete for the same area.
 const roadsUnion=yield* partitionSteps(roadCandidates.sort((a,b)=>b.offset-a.offset));
 // Keep mapped buildings and their actual footprints; never render a carriageway
 // through solid walls. A real centreline conflict remains a data-quality issue.
 const roadsFinal=yield* partitionSteps(roadsUnion,buildingFootprints);
 const area=t=>Math.abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0]))/2;
 const overlapArea=Math.max(0,roadsUnion.reduce((s,e)=>s+area(e.triangle),0)-roadsFinal.reduce((s,e)=>s+area(e.triangle),0));
 const roadLookup=createSurfaceIndex(roadsFinal);
 const sidewalksFinal=yield* partitionSteps(sidewalkCandidates,[...roadsFinal,...buildingFootprints]);
 const shouldersFinal=yield* partitionSteps(shoulderCandidates,[...roadsFinal,...sidewalksFinal,...buildingFootprints]);
 const surfaceEntries=[...roadsFinal,...sidewalksFinal,...shouldersFinal];
 for(const e of surfaceEntries){
  if(++batch%100===0)yield;
  const t=e.triangle,g=drapedGeometry([t],e.offset,e.sidewalk?1.5:e.paved?4.5:2.5);if(!g)continue;
  const x=t.reduce((s,p)=>s+p[0],0)/3,z=t.reduce((s,p)=>s+p[1],0)/3;
  const mat=e.sidewalk?((isSniCarriageway(e.id)&&materials.sniSidewalk)||materials.sidewalk||materials.concrete):e.shoulder?(materials.shoulder||materials.dirt):e.paved?materials.asphalt:(materials.unpaved||materials.dirt);
  add(g,mat,x,z);
 }
 // Approximate worn lane paint only for mapped multi-lane main roads. Decorative,
 // not a claim that the actual street markings have been surveyed.
 if(materials.roadMark)for(const r of roadSegments){
  if(!r.paved||Number(r.tags?.lanes)<2||!['trunk','primary','secondary','tertiary'].includes(r.tags?.highway)||r.width<5.5)continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);if(len<19)continue;
  const ux=dx/len,uz=dz/len,nx=-uz,nz=ux;
  for(let d=7;d<len-7;d+=8){const x=r.a[0]+ux*d,z=r.a[1]+uz*d,cs=[[-1.4,-.055],[1.4,-.055],[1.4,.055],[-1.4,.055]].map(([u,v])=>[x+ux*u+nx*v,z+uz*u+nz*v]);if(cs.some(p=>roadLookup(...p)?.id!==r.id))continue;
   const g=drapedGeometry([[cs[0],cs[1],cs[2]],[cs[0],cs[2],cs[3]]],.080,2);if(g)add(g,materials.roadMark,x,z);
  }
 }
 const nearestRoad=createRoadIndex(roadSegments,80);
 // The steps start at the actual rendered doorway, face outward and are
 // also registered as walkable surfaces. No fictitious steps across traffic.
 const buildingBlocked=createBuildingCollider(colliders,size,650);
 const stepCorners=(x,z,nx,nz,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x-nz*u*w/2+nx*v*d/2,z+nx*u*w/2+nz*v*d/2]);
 for(const building of buildingRecords){
  if(++batch%32===0)yield;
  const entry=building.entry;if(!entry)continue;const {nx,nz}=entry,w=entry.width??1.10;
  if(Math.abs(entry.x)>645||Math.abs(entry.z)>645)continue;
  const threshold=entry.threshold??building.baseY;
  const near=groundY(entry.x+nx*.7,entry.z+nz*.7),rise=threshold-near;
  if(rise<.18||rise>2.8)continue;
  let spec=null;
  for(let n=1;n<=16;n++){
   const end=.65+n*.30,lastD=.65+(n-.5)*.30,lastX=entry.x+nx*lastD,lastZ=entry.z+nz*lastD;
   const bottom=Math.max(groundY(entry.x+nx*(end+.20),entry.z+nz*(end+.20)),...stepCorners(lastX,lastZ,nx,nz,w,.30).map(([x,z])=>groundY(x,z)))+.025,delta=threshold-bottom;
   if(delta<=.1||delta/n>.21||delta/n<.09)continue;
   const steps=[{d:.35,depth:.60,top:threshold},...Array.from({length:n},(_,i)=>({d:.65+(i+.5)*.30,depth:.30,top:threshold-delta*(i+1)/n}))];
   let ok=true;for(const st of steps){const x=entry.x+nx*st.d,z=entry.z+nz*st.d,cs=stepCorners(x,z,nx,nz,w,st.depth);if(cs.some(([x,z])=>roadLookup(x,z)||buildingBlocked(x,z,.015)||groundY(x,z)>st.top+.035)){ok=false;break;}}
   if(ok){spec=steps;break;}
  }
  if(!spec)continue;
  for(const st of spec){
   const x=entry.x+nx*st.d,z=entry.z+nz*st.d,cs=stepCorners(x,z,nx,nz,w,st.depth),bottom=Math.min(...cs.map(([x,z])=>groundY(x,z)))-.04;
   const treadMat=entry.width?materials.posteTile.steps:materials.concrete,angle=Math.atan2(nx,nz);
   rect(w,Math.max(.06,st.top-bottom),st.depth-(entry.width ? .002 : 0),x,(st.top+Math.min(bottom,st.top-.06))/2,z,treadMat,angle);
   if(entry.width){const face=st.depth/2-.022;rect(w-.035,.021,.047,x+nx*face,st.top+.012,z+nz*face,materials.posteTile.nosing,angle);}
   for(const triangle of [[cs[0],cs[1],cs[2]],[cs[0],cs[2],cs[3]]]){const a=triangle[0],b=triangle[1],c=triangle[2];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)triangle.reverse();stepEntries.push({triangle,offset:st.top,height:st.top});}
  }
 }
 const postOffice=options.posteOfficeRails&&buildingRecords.find(b=>b.visualStatus==='poste-historical-front');
 if(postOffice){
  const verge=createSurfaceIndex(surfaceEntries);
  const runs=officePerronRails(officeFrontPlan(postOffice),groundY,(x,z,r)=>
   [[-r,-r],[-r,r],[r,-r],[r,r],[0,0]].every(([u,v])=>{
    const a=x+u,b=z+v;
    return !roadLookup(a,b)&&!verge(a,b)?.sidewalk&&!buildingBlocked(a,b,.02);
   }));
  buildOfficePerronRails(runs,add);
  for(const run of runs)for(let i=1;i<run.length;i++){
   const [ax,,az]=run[i-1],[bx,,bz]=run[i],len=Math.hypot(bx-ax,bz-az),u=(az-bz)*.055/len,v=(bx-ax)*.055/len;
   const points=[[ax+u,az+v],[bx+u,bz+v],[bx-u,bz-v],[ax-u,az-v],[ax+u,az+v]];
   const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]),o={points,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};
   for(let ix=Math.floor(o.minX/size);ix<=Math.floor(o.maxX/size);ix++)for(let iz=Math.floor(o.minZ/size);iz<=Math.floor(o.maxZ/size);iz++){
    const key=`${ix},${iz}`;if(!colliders.has(key))colliders.set(key,[]);colliders.get(key).push(o);
   }
  }
  postOffice.perronRails=runs.length;
 }
 const cathedralBuilding=options.posteCathedralSteps&&buildingRecords.find(b=>b.visualStatus==='poste-cathedrale');
 if(cathedralBuilding){
  const path=data.roads.find(r=>String(r.id)===POSTE_CATHEDRAL_STAIR_WAY&&r.tags?.highway==='steps');
  const plan=planCathedralStairs(cathedralBuilding,path,groundY,(x,z)=>{
   const road=roadLookup(x,z);
   return (!road||String(road.id)===POSTE_CATHEDRAL_STAIR_WAY)&&!buildingBlocked(x,z,.025);
  },{forecourt:options.posteCathedralForecourt,wide:options.posteCathedralWide});
  if(plan){
   const addSupport=(triangle,heights)=>{
    const [a,b,c]=triangle;
    if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0){triangle.reverse();heights.reverse();}
    stepEntries.push({triangle,offset:Math.max(...heights),heights});
   };
   const edges=buildCathedralStairs(plan,groundY,add,addSupport,{tiles:options.posteCathedralPorch,masonry:options.posteCathedralMasonry});
   for(const points of edges) {
    points.push(points[0]);
    const xs=points.map(q=>q[0]),zs=points.map(q=>q[1]);
    const edge={points,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};
    for(let ix=Math.floor(edge.minX/size);ix<=Math.floor(edge.maxX/size);ix++)for(let iz=Math.floor(edge.minZ/size);iz<=Math.floor(edge.maxZ/size);iz++){
     const key=`${ix},${iz}`;if(!colliders.has(key))colliders.set(key,[]);colliders.get(key).push(edge);
    }
   }
   cathedralBuilding.cathedralSteps=plan.count;
   cathedralBuilding.cathedralForecourt=plan.forecourt;
   cathedralBuilding.cathedralApproach={center:plan.p.front,width:plan.footRight-plan.footLeft,top:plan.top,low:plan.low,apron:plan.apron};
  }
 }
 const stepLookup=createSurfaceIndex(stepEntries);
 const surfaceLookup=createSurfaceIndex(surfaceEntries);
 for(const chunk of chunks.values()){
  yield;
  for(const [material,parts]of chunk.buckets){
   let merged;
   if(parts.every(part=>part instanceof FacadeBuffer))merged=packFacadeBuffers(parts);
   else{
    const geos=parts.map(part=>part instanceof FacadeBuffer?part.geometry():part);
    merged=mergeGeometries(geos);geos.forEach(g=>g.dispose());
   }
   if(merged){const mesh=new T.Mesh(merged,material);mesh.castShadow=!material.userData.noFacadeShadow&&material!==materials.asphalt&&material!==materials.dirt&&material!==materials.shoulder&&material!==materials.unpaved&&material!==materials.sidewalk&&material!==materials.roadMark&&material!==materials.posteTile?.steps&&material!==materials.posteTile?.nosing;mesh.receiveShadow=material!==materials.sniFin&&!material.userData.noFacadeShadow;chunk.group.add(mesh);}
  }
  chunk.buckets.clear();
 }

 const blocked=createBuildingCollider(colliders,size,650);
 const roadSurfaceAt=(x,z)=>{const r=roadLookup(x,z);return r?{...r,roadY:groundY(x,z)+r.offset}:null;};
 const surfaceY=(x,z)=>{const entry=stepLookup(x,z);
  const step=entry?.heights?stairTriangleHeight(entry.triangle,entry.heights,x,z):entry?.height;
  return Math.max(groundY(x,z)+(surfaceLookup(x,z)?.offset||0),step??-Infinity);};
 return{buildings:buildingRecords,chunks,roadSegments,groundY,surfaceY,surfaceAt:(x,z)=>surfaceLookup(x,z),drapedGeometry,blocked,roadSurfaceAt,diagnostics:{roadTriangles:roadsFinal.length,sidewalkTriangles:sidewalksFinal.length,shoulderTriangles:shouldersFinal.length,stairTreads:stepEntries.length/2,roadBuildingOverlapRemovedM2:Math.round(overlapArea)},update:createChunkVisibilityUpdate(chunks,size),nearestRoad};
}
