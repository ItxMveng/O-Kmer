import {pedestrianMotion,pedestrianObstacle} from './pedestrian-motion.js';
import {nextSlice} from './sector-stream.js';
import {alongWest} from './west-road.js';
import {officeWalks,officeGroups} from './poste-street.js';
import {officeFrontPlan} from './poste-office.js';
import {sniOutfit} from './poste-sni-wardrobe.js';
import {isSniCarriageway,sniWalkStarts} from './poste-sni-street.js';
import {socialStep,facePartner,agentProfile,agentActivity} from './social-agents.js';
import {addNeighborhoodAnimals} from './neighborhood-animals.js';
import {loadRealAssets,realAssets,realPerson,realVehicle} from './real-assets.js';
import {makeWalkGraph,chooseWalkNext,shopOpen,residentActivity,routeToActivity} from './urban-routines.js';
import {addTraffic} from './urban-traffic.js';
import {spatialOrder} from './sector-distribution.js';
import * as T from 'three';
import {clone} from './vendor/utils/SkeletonUtils.js';
// Imported detailed meshes replace all primitive placeholder people and cars.
import {wardrobe} from './crowd-space.js';
import {skipHiddenPose} from './stage-budget.js';
export async function addResidents(scene,world,hubs,spawn,streetLife,destinations=[],trafficFocus=null){
 const namesByRole={woman:['Estelle','Nadine','Sandrine','Mireille','Aïcha','Carine','Grâce','Linda'],man:['Alain','Junior','Fabrice','Brice','Patrick','Serge','Emmanuel','Yannick'],child:['Camille','Alex','Dominique','Sacha']};
 const residentName=(role,i)=>namesByRole[role][Math.abs(i)%namesByRole[role].length];
 const people=[],cars=[],motorcycles=[];
 const assets=realAssets()||await loadRealAssets();const {person:personAsset}=assets;
 const prepare=o=>o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(m.material){m.material.envMapIntensity=.3;}}});
 function normalizeContact(group){group.updateMatrixWorld(true);const box=new T.Box3().setFromObject(group),center=box.getCenter(new T.Vector3());for(const child of group.children){child.position.x-=center.x;child.position.z-=center.z;child.position.y-=box.min.y;}group.updateMatrixWorld(true);}
 const roadCandidates=world.roadSegments.flatMap(r=>{const n=Math.max(1,Math.ceil(Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1])/40));return Array.from({length:n},(_,i)=>({...r,a:r.a.map((v,k)=>v+(r.b[k]-v)*i/n),b:r.a.map((v,k)=>v+(r.b[k]-v)*(i+1)/n)}));}).filter(r=>r.width>=4&&Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1])>18).filter(r=>Math.abs((r.a[0]+r.b[0])/2)<620&&Math.abs((r.a[1]+r.b[1])/2)<620);
 const midpoint=r=>[(r.a[0]+r.b[0])/2,(r.a[1]+r.b[1])/2];
 const marketBays=world.westRoute&&({so:[8,9,10],se:[5,6]})[world.westRoute.axis]?.includes(Math.round(world.westRoute.stop.m/820));
 const routeRoads=alongWest(roadCandidates,world.westRoute,midpoint,24);
 const roads=[...new Set([...routeRoads,...spatialOrder(roadCandidates,midpoint,{cell:200})])];
 const utilityTemplates=Array.from({length:6},(_,i)=>realVehicle(i,true,assets.bike));
 const compactTemplates=Array.from({length:15},(_,i)=>realVehicle(i,false,assets.car,{parked:true}));
 for(const t of [...utilityTemplates,...compactTemplates])normalizeContact(t);
 const sizes=new Map([...utilityTemplates,...compactTemplates].map(t=>[t,new T.Box3().setFromObject(t).getSize(new T.Vector3())]));
 const occupied=[];
 // Rotate the templates independently of the parking pass. Avoid a run
 // of the same model in one row even when most bays are taxi stands.
 const lastParked=new Map();
 function parkingModel(list,taxi,x,z){
  const key=Math.floor(x/65)+','+Math.floor(z/65)+(list===utilityTemplates?'b':'c');
  const previous=lastParked.get(key);
  let index=Math.abs(Math.round(x*13+z*37))%list.length;
  if(taxi)index=0;
  if(previous!==undefined){
   for(let j=0;j<list.length;j++){
    if(list[index].userData.assetId!==list[previous].userData.assetId||
       (!list[index].userData.assetId&&index%5!==previous%5))break;
    index=(index+1)%list.length;
   }
  }
  lastParked.set(key,index);
  return list[index];
 }
 const clear=(x,z,r)=>!world.blocked(x,z,r)&&!streetLife?.blocked(x,z,r)&&![spawn,...hubs,...(world.shopAccess||[])].some(p=>Math.hypot(x-p.x,z-p.z)<r+2)&&!occupied.some(p=>Math.hypot(x-p.x,z-p.z)<r+p.r+.8);
 // Several passes cover the road network before adding extra parked vehicles locally.
 const parking=world.boulevardParking||[];
 const sampleBays=(list,max)=>list.filter((_,i,a)=>Math.floor((i+1)*max/a.length)>Math.floor(i*max/a.length));
 const bays=sampleBays(parking.filter(p=>p.plaza),23);
 bays.push(...sampleBays(parking.filter(p=>!p.plaza),32-bays.length));
 bays.push(...(world.avenueParking||[]),...(world.wardaParking||[]),...(world.stationParking||[]),...(world.marketParking||[]));
 for(let pass=0;pass<3;pass++)for(let i=pass?0:-bays.length;i<roads.length;i++){
  if(world.streamingBuild&&i%128===0)await nextSlice();
  const bay=i<0?bays[-i-1]:null;
  const r=roads[i],dx=bay?bay.dx:r.b[0]-r.a[0],dz=bay?bay.dz:r.b[1]-r.a[1],len=Math.hypot(dx,dz),side=(i+pass)%2?1:-1,t=[.32,.68,.5][pass],isBike=!bay&&(i+pass)%3!==0;
  if((isBike?motorcycles.length>=110:cars.length>=85)||(!bay&&!isBike&&r.width<5.5))continue;
  const offset=bay?0:r.width/2+(isBike?2.1:2.6),x=bay?bay.x:r.a[0]+dx*t+dz/len*offset*side,z=bay?bay.z:r.a[1]+dz*t-dx/len*offset*side,radius=isBike?1.05:2.4;
  if(!clear(x,z,radius)||world.roadSurfaceAt(x,z)||world.surfaceAt?.(x,z)?.sidewalk)continue;
  // Hauteur : surface de route lissée, pas terrain brut
  const groundHeight=world.surfaceY(x,z);
  const template=parkingModel(isBike?utilityTemplates:compactTemplates,!isBike&&(bay?.taxi||marketBays&&routeRoads.includes(r)&&pass===0),x,z);
  const g=template.clone(true);
  g.position.set(x,groundHeight,z);
  const yaw=isBike?Math.atan2(dx,dz)+side*.45:-Math.atan2(dz,dx)+(side<0?Math.PI:0);
  // Estimate the plane of the support under the wheels, not just its centre.
  g.rotation.y=yaw;
  g.updateMatrixWorld(true);
  const localSize=sizes.get(template);
  const hx=Math.max(.15,localSize.x*.40),hz=Math.max(.15,localSize.z*.40);
  const transform=(lx,lz)=>[x+lx*Math.cos(yaw)+lz*Math.sin(yaw),z-lx*Math.sin(yaw)+lz*Math.cos(yaw)];
  if([-1,-.5,0,.5,1].some(a=>[-1,0,1].some(b=>{const p=transform(a*localSize.x*.49,b*localSize.z*.49);return world.roadSurfaceAt(...p)||world.surfaceAt?.(...p)?.sidewalk||world.blocked(...p,.12)||streetLife?.blocked(...p,.12);})))continue;
  const sample=(lx,lz)=>world.surfaceY(...transform(lx,lz));
  const slopeX=(sample(hx,0)-sample(-hx,0))/(2*hx),slopeZ=(sample(0,hz)-sample(0,-hz))/(2*hz);
  const localUp=new T.Vector3(-slopeX,1,-slopeZ).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),localUp);
  g.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),yaw).multiply(q);
  // Conservative support at four contact estimates; avoids penetration across surface changes.
  const lift=Math.max(...[-1,1].flatMap(a=>[-1,1].map(b=>sample(a*hx,b*hz)-groundHeight-a*hx*slopeX-b*hz*slopeZ)));
  if(lift>.16)continue;g.position.y=groundHeight+Math.max(0,lift)+.015;
  g.userData.radius=radius;g.userData.bike=isBike;scene.add(g);(isBike?motorcycles:cars).push(g);occupied.push({x,z,r:radius});
 }
 // Small cast while broader locally appropriate character assets are still being prepared.
 // Personnages : pivot corrigé au niveau des pieds, hauteur sur surface marchable
 const sniWalkable=(x,z)=>{const surface=world.surfaceAt?.(x,z);return !!surface?.sidewalk&&isSniCarriageway(surface.id)&&!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.38)&&!streetLife?.blocked(x,z,.38);};
 const nextStyle=wardrobe();
 function walker(a,b,i,sniLocal=false){
  const outfit=sniLocal&&trafficFocus.sniWardrobe?sniOutfit(i):null;
  const role=outfit?.role??(sniLocal?['woman','man']:['man','woman','child'])[i%(sniLocal?2:3)];
  const seed=Math.abs(Math.round(a[0]*7+b[1]*13)+17*i);
  const casual={style:nextStyle(a[0],a[1],role,seed),crowd:true};
  const procedural=realPerson(sniLocal?322+i:seed,{role,...(outfit||casual)},personAsset);
  if(!sniLocal){
   const h=.955+(seed%13)*.007,width=.95+((seed>>4)%11)*.01;
   procedural.g.scale.set(width,h,width);
  }
  const model=procedural.g;prepare(model);
  const g=new T.Group();g.add(model);normalizeContact(g);scene.add(g);
  g.position.set(a[0],world.surfaceY(...a),a[1]);
  if(sniLocal)g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  const mixer=procedural?null:new T.AnimationMixer(model),walk=mixer?.clipAction(personAsset.animations.find(a=>a.name==='Walk')),idle=mixer?.clipAction(personAsset.animations.find(a=>a.name==='Idle'));
  walk?.play();mixer?.setTime(i*.63);
  people.push({id:(sniLocal?'sni-walker-':'resident-')+i,name:residentName(role,Math.floor(i/3)),role,g,mixer,walk,idle,procedural,phase:i*.63,mode:'walk',a,b,len:Math.hypot(b[0]-a[0],b[1]-a[1]),travel:0,dir:1,pause:sniLocal?i*.45:0,sniLocal});
 }
 if(trafficFocus?.office){
  const front=officeFrontPlan(world.buildings.find(b=>String(b.id)==='192838410'));
  const walks=officeWalks(front,world,clear);
  officeGroups(front,world,clear,walks).forEach((pair,i)=>pair.forEach(({x,z},j)=>{
   const other=pair[1-j],seed=720+i*2+j,role=seed%5<2?'woman':'man';
   const procedural=realPerson(seed,{role,stationary:true,
    modelId:role==='woman'?'Female_Adult_07':seed%3?'Male_Adult_12':'Business_Male_05',
    style:['cream','red','green','blue','ochre','violet','grey'][seed%7]},personAsset);
   const g=new T.Group();g.add(procedural.g);normalizeContact(g);
   g.position.set(x,world.surfaceY(x,z),z);
   g.rotation.y=Math.atan2(other.x-x,other.z-z);
   scene.add(g);
   people.push({id:'poste-visitor-'+seed,name:residentName(role,seed),role,g,procedural,
    stationary:true,officeVisitor:true,phase:i*1.3+j*3,mode:'idle'});
  }));
  walks.forEach(({a,b},i)=>{
   walker(a,b,500+i);
   const p=people.at(-1);p.officeLocal=true;p.pause=i*.35;
   p.travel=p.len*((i*.37+.14)%1);
   p.g.position.set(...[a[0]+(b[0]-a[0])*p.travel/p.len,0,a[1]+(b[1]-a[1])*p.travel/p.len]);
   p.g.position.y=world.surfaceY(p.g.position.x,p.g.position.z);
   p.g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  });
 }
 const paths=[...(world.avenueWalks||[]),...(world.wardaWalks||[]),...(world.boulevardWalks||[])];
 // Follow both pavement edges of the west corridor. Avoid crossing junctions
 // or occupied frontage, even on a segment shared by consecutive sectors.
 for(const r of routeRoads){
  const [x,z]=r.a,dx=r.b[0]-x,dz=r.b[1]-z,len=Math.hypot(dx,dz);
  for(const side of [-1,1]){
   const offset=side*(r.width*.5+1.15)/len;
   const at=t=>[x+dx*t-dz*offset,z+dz*t+dx*offset];
   paths.push([at(.09),at(.91)]);
  }
 }
 if(world.stationParking){
  const {x,z}=world.stationParking[0];
  paths.unshift(...[2,5,8,14].map(d=>[[x+d,z-2],[x+d,z+12]]));
 }
 for(const [i,pair] of paths.entries()){
  if(world.streamingBuild&&i%4===0)await nextSlice();
  const [a,b]=i%2?pair:[pair[1],pair[0]];
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
  let free=true;
  for(let j=0;j<=n;j++){
   const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
   if(world.roadSurfaceAt(x,z)||!clear(x,z,.42)){free=false;break;}
  }
  if(free){
   walker(a,b,1300+i);
   const person=people.at(-1),t=(.158+i*.381966)%1;
   person.travel=person.len*t;
   const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   person.g.position.set(x,world.surfaceY(x,z),z);
   people.at(-1).g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  }
 }
 if(trafficFocus?.sniWalk)sniWalkStarts(world.roadSegments,(x,z)=>sniWalkable(x,z)&&clear(x,z,.4)).forEach(({a,b},i)=>walker(a,b,i,true));
 for(let i=0;i<roads.length&&people.length<100;i++){  if(world.streamingBuild&&i%12===0)await nextSlice();
const r=roads[i],dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len,offset=(r.width/2+.4)*(i%2?1:-1),a=[r.a[0]+dx*.2+nx*offset,r.a[1]+dz*.2+nz*offset],b=[r.a[0]+dx*.8+nx*offset,r.a[1]+dz*.8+nz*offset];if(Array.from({length:9},(_,k)=>[a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8]).some(p=>!clear(...p,.4)||world.roadSurfaceAt(...p)))continue; walker(a,b,i);}
 // Staff remain at their commercial activity rather than pacing in front of it.
 for(const [i,site] of (streetLife?.sites||[]).entries()){
  if(world.streamingBuild&&i%8===0)await nextSlice();
  const x=site.x-Math.sin(site.angle)*1.15,z=site.z-Math.cos(site.angle)*1.15;
  if(world.blocked(x,z,.3)||world.roadSurfaceAt(x,z))continue;
  const procedural=realPerson(i+200,{style:nextStyle(x,z,i%2?'woman':'man',i),crowd:true,role:i%2?'woman':'man',stationary:true},personAsset),g=new T.Group();g.add(procedural.g);normalizeContact(g);g.position.set(x,world.surfaceY(x,z),z);g.rotation.y=site.angle;scene.add(g);people.push({id:'vendor-'+i,name:residentName(i%2?'woman':'man',Math.floor(i/2)),role:i%2?'woman':'man',g,procedural,phase:i*.5,stationary:true,shopType:site.type,mode:'idle'});
 }
 const parked=[...cars,...motorcycles];
 const walkers=people.filter(p=>!p.stationary);
 const walkGraph=makeWalkGraph(walkers,(x,z,i,j)=>{
  // Keep the new actors on the mapped paving rather than following an
  // ordinary resident's off-sidewalk path at the next graph node.
  if(walkers[i>>1].officeLocal||walkers[j>>1].officeLocal)return false;
  if(walkers[i>>1].sniLocal!==walkers[j>>1].sniLocal)return false;
  return walkers[i>>1].sniLocal?sniWalkable(x,z):!world.blocked(x,z,.35)&&!world.roadSurfaceAt(x,z)&&!streetLife?.blocked(x,z,.35);
 });
 walkers.forEach((p,i)=>{p.node=i*2;p.next=i*2+1;p.previous=-1;p.seed=i;p.agent=agentProfile(i);p.homeNode=i*2;p.routine=null;p.route=[];});
 const traffic=addTraffic(scene,world,streetLife,parked,spawn,assets,trafficFocus);
 const fauna=addNeighborhoodAnimals(scene,world,assets.expansion||[],streetLife?.sites||[],[spawn,...hubs,...occupied]);
 for(const actor of [...people,...traffic.agents])skipHiddenPose(actor.g);
 scene.userData.trafficCount=traffic.agents.length;
 scene.userData.population={cars:cars.length,motorcycles:motorcycles.length,pedestrians:people.length};
 document.querySelector('#fps')?.setAttribute('data-population',JSON.stringify(scene.userData.population));
 let budgetTime=1,previousView=null;
 return {people,cars,motorcycles,traffic,fauna,
 detachCar(car){for(const list of [car.userData.bike?motorcycles:cars,parked]){const i=list.indexOf(car);if(i>=0)list.splice(i,1);}car.removeFromParent();},
 attachCar(car){(car.userData.bike?motorcycles:cars).push(car);parked.push(car);scene.add(car);},
 blocked(x,z){return traffic.blocked(x,z)||motorcycles.some(c=>Math.hypot(x-c.position.x,z-c.position.z)<1.05)||cars.some(c=>{const dx=x-c.position.x,dz=z-c.position.z,a=c.rotation.y;return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<2.35&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<1.17;});},update(dt,pos,range,paused,minute=720,view=pos){
 fauna.update(pos,range,dt,paused);traffic.update(dt,pos,range,paused,minute,people.filter(p=>p.g.visible),(p,at)=>{
  let node=-1,dist=5;for(let i=0;i<walkGraph.nodes.length;i++){const n=walkGraph.nodes[i],d=Math.hypot(n[0]-at.x,n[1]-at.z);if(d<dist&&!walkers[i>>1].officeLocal&&!walkers[i>>1].sniLocal&&walkGraph.edges[i].length&&!world.blocked(...n,.35)&&!world.roadSurfaceAt(...n)){node=i;dist=d;}}
  if(node<0)return false;const next=walkGraph.edges[node][0].to;p.node=node;p.next=next;p.a=walkGraph.nodes[node];p.b=walkGraph.nodes[next];p.len=Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1]);p.travel=0;p.dir=1;p.pause=1;p.route=[];p.arrived=false;p.inTaxi=false;p.taxiWaiting=0;p.taxiCooldown=90;p.g.position.set(p.a[0],world.surfaceY(...p.a),p.a[1]);return true;
 },view);
 budgetTime+=dt;if(budgetTime>.5||view!==previousView){budgetTime=0;previousView=view;const limit=range<=240?18:40;people.sort((a,b)=>a.g.position.distanceToSquared(view)-b.g.position.distanceToSquared(view));
 let active=0,visitors=0;
 for(const p of people){
  const present=!p.officeVisitor||(minute>=390&&minute<1140&&visitors++<limit*.35);
  p.active=present&&active++<limit;
 }}
 if(!paused)socialStep(people,dt,minute);
 for(const p of people){p.activity=p.officeVisitor?(minute>=390&&minute<1140?'talk':'closed'):p.stationary?(shopOpen(p.shopType,minute)?'vendor':'closed'):agentActivity(p.agent,minute);p.g.visible=!p.inTaxi&&p.active&&p.g.position.distanceTo(view)<Math.min(range,155)&&p.activity!=='closed'&&!(p.activity==='home'&&p.atHome);if(paused||!p.g.visible)continue;p.phase=(p.phase||0)+dt;if(p.stationary){p.procedural.animate(p.phase,false,p.officeVisitor?(p.phase%6<3?'talk':'idle'):'vendor');continue;}if(!p.stationary){p.taxiCooldown=Math.max(0,(p.taxiCooldown||0)-dt);if(!p.taxiReserved)p.taxiWaiting=Math.max(0,(p.taxiWaiting||0)-dt);if(!p.officeLocal&&!p.sniLocal&&!p.taxiWaiting&&!p.taxiCooldown&&!p.social&&p.seed%7===0&&['work','shopping','homeward'].includes(p.activity)){p.taxiWaiting=12;p.taxiCooldown=65;}if(p.taxiWaiting||p.taxiReserved){p.procedural.animate(p.phase,false);continue;}}if(p.social){facePartner(p,dt);p.procedural.animate(p.phase,false,'talk');p.mode='idle';continue;}if(p.routine!==p.activity){p.routine=p.activity;p.route=[];p.atHome=false;p.arrived=false;}p.pause=Math.max(0,p.pause-dt);if(p.arrived){if(p.procedural)p.procedural.animate(p.phase,false);else if(p.mode!=='idle'){p.idle.reset().play();p.walk.crossFadeTo(p.idle,.3,false);p.mode='idle';}p.mixer?.update(dt);continue;}const heading=Math.atan2((p.b[0]-p.a[0])*p.dir,(p.b[1]-p.a[1])*p.dir);
 const turn=Math.atan2(Math.sin(heading-p.g.rotation.y),Math.cos(heading-p.g.rotation.y));
 if(!p.pause)p.g.rotation.y+=turn*(1-Math.exp(-dt*8));
 const motion=pedestrianMotion({pause:p.pause,turn,speed:p.speed||0,pace:p.agent.pace,dt});
 p.speed=motion.speed;
 const next=p.travel+(motion.canAdvance?dt*p.speed*p.dir:0),t=Math.max(0,Math.min(1,next/Math.max(.001,p.len))),x=p.a[0]+(p.b[0]-p.a[0])*t,z=p.a[1]+(p.b[1]-p.a[1])*t;
 let moving=false;
 if(motion.canAdvance){
  const staticBlocked=(p.sniLocal&&!sniWalkable(x,z))||world.blocked(x,z,.35)||streetLife?.blocked(x,z,.35)||parked.some(c=>Math.hypot(x-c.position.x,z-c.position.z)<c.userData.radius+.35);
  const transientBlocked=traffic.blocked(x,z)||Math.hypot(x-pos.x,z-pos.z)<=1.2;
  const action=pedestrianObstacle({staticBlocked,transientBlocked});
  if(action==='advance'){moving=Math.hypot(x-p.g.position.x,z-p.g.position.z)>.002;p.travel=next;p.g.position.set(x,world.surfaceY(x,z),z);}
  else if(action==='wait'){p.pause=.6;p.speed=0;}
  else{p.dir*=-1;p.route=[];p.arrived=false;p.pause=1;p.speed=0;}
 }
 if(p.travel>=p.len||p.travel<0){const arrived=p.travel>=p.len?p.next:p.node;const prev=arrived===p.next?p.node:p.next;if(!p.route.length&&!p.arrived){const targets=p.activity==='home'||p.activity==='homeward'?[{x:walkGraph.nodes[p.homeNode][0],z:walkGraph.nodes[p.homeNode][1],name:'Point de retour'}]:p.activity==='school'?destinations.filter(s=>s.kind==='school'||s.kind==='institute'):p.activity==='meal'?(streetLife?.sites||[]).filter(s=>['food','breakfast','grill','plantain'].includes(s.type)&&shopOpen(s.type,minute)):['work','shopping'].includes(p.activity)?(streetLife?.sites||[]).filter(s=>shopOpen(s.type,minute)):[];const plan=routeToActivity(walkGraph,arrived,targets,p.activity==='home'||p.activity==='homeward'?.01:35);if(plan){p.route=plan.nodes;p.arrived=plan.goal===arrived;p.destination=plan.target;}}
 const next=p.route.length?p.route.shift():p.arrived?null:chooseWalkNext(walkGraph,arrived,prev,p.seed,minute);if(next!==null){p.node=arrived;p.next=next;p.a=walkGraph.nodes[arrived];p.b=walkGraph.nodes[next];p.len=Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1]);p.travel=0;p.dir=1;}else if(p.arrived){p.atHome=p.activity==='home';p.pause=5;p.travel=Math.max(0,Math.min(p.len,p.travel));}else{p.travel=Math.max(0,Math.min(p.len,p.travel));p.dir*=-1;}if(next===null){p.pause=p.activity==='meal'?3:.35;moving=false;}}
 const mode=moving?'walk':'idle';if(p.procedural){p.procedural.animate(p.phase,moving,'walk',p.speed);p.mode=mode;}else{if(p.mode!==mode){const from=p[p.mode],to=p[mode];to.reset().play();from.crossFadeTo(to,.3,false);p.mode=mode;}p.mixer.update(dt);}}
 for(const c of parked)c.visible=c.position.distanceTo(view)<Math.min(range,180);}};
}
