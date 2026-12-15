import * as T from 'three';
import {insidePolygon,segmentDistance,segmentBlocker} from './world-math.js';
import {pilotRoadside} from './poste-pilot.js';
import {growPosteFoliage,growSniCanopy} from './poste-foliage.js';

export const SNI_ACCESS=Object.freeze({
 ways:Object.freeze(['221789070','221791142','221791090','1546904658']),
 gap:Object.freeze([177.6,185.1]),
});
const HEDGES=[
 [[101.14,-138.73],[82.56,-120.94],[81.71,-120.13],[81.49,-119.26],[81.49,-118],[81.89,-115.95],[93.44,-92.4],[94.71,-91.18],[96.12,-90.19],[98.55,-89.03],[126.57,-83.79]],
 [[126.57,-83.79],[140.96,-81.09],[143.04,-80.70],[162.12,-76.81]],
 [[194.05,-75.77],[197.93,-76.04],[200.10,-76.62]],
];
// Solid sides of the opening as seen in the street photo; their dimensions are
// estimated and the access is left open where the service way goes through.
const WALLS=[
 {a:[162.1,-77.7],b:[172.1,-76.06],low:1.75,high:2.08},
 {a:[187.35,-76.25],b:[194.25,-77.08],low:2.47,high:2.11,sign:true},
];
const REFINED_WALLS=[
 {a:[165.94,-77.25],b:[176.95,-75.99],low:1.9,high:2.13},
 {a:[185.89,-76.25],b:[194.25,-77.08],low:2.58,high:2.19,sign:true},
];
const BACK_HEDGE=[[158.2,-138.8],[160.64,-144.11],[194.67,-143.01],[202.74,-141.96]];
const PARK_COURT=[[151,-102],[158,-126],[160,-141],[200,-140.6],[202,-102],[195,-86],[184,-85],[171,-88],[153,-92]];
const PARK_ROWS=[
 {x:168.0,z:-99.6,n:9},
 {x:195.1,z:-95.5,n:12},
];
const PARK_PLANTS=[[158,-134.9],[164,-141.2],[179,-137.8],[196.1,-140.7],[200,-132.9],[199,-108.2],[160.1,-91.5],[156.2,-88.9],[183.8,-132.3],[199.4,-88.6]];
// Position and size are interpretations of the photo silhouette, not surveyed trees.
const SNI_CANOPY=[
 {kind:'upright',size:15.8,spots:[[158.8,-86.8],[160.3,-89.2],[160.1,-91.5]]},
 {kind:'palm',size:10.1,spots:[[184.0,-113.8],[183.8,-132.3],[199,-108.2]]},
 {kind:'palm',size:8.4,spots:[[191.6,-112.2],[188.6,-116.1],[196.1,-140.7]]},
 {kind:'canopy',size:12.9,spots:[[199.4,-88.6],[200.5,-95.2],[199,-108.2]]},
];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const quad=(a,b)=>{const d=dist(a,b);return d>.001?[(b[1]-a[1])/d,(a[0]-b[0])/d]:[0,0];};
const off=(p,n,d)=>[p[0]+n[0]*d,p[1]+n[1]*d];
const toLot=p=>{const x=144-p[0],z=-111-p[1],d=Math.hypot(x,z)||1;return[x/d,z/d];};

export function planSniEntry(world,protectedSites=[],{refined=true,canopy=true}={}){
 const hedge=[],walls=[],paving=[],court=[],parked=[],plants=[],canopies=[];
 const gap=refined?SNI_ACCESS.gap:[172.5,184.8];
 const safe=p=>!world.roadSurfaceAt(p[0],p[1])&&!world.blocked(p[0],p[1],.10)&&!protectedSites.some(s=>Math.hypot(s.x-p[0],s.z-p[1])<2.8);
 const inAccess=([x,z])=>z>-90&&x>gap[0]&&x<gap[1];
 function band(a,b,half){
  const n=quad(a,b);
  return [off(a,n,half),off(b,n,half),off(b,n,-half),off(a,n,-half)];
 }
 function safeBand(a,b,half,denyAccess=true){
  return [a,lerp(a,b,.5),b,...band(a,b,half)].every(p=>safe(p)&&(!denyAccess||!inAccess(p)));
 }
 const hedgePaths=refined?[HEDGES[0],[...HEDGES[1].slice(0,-1),[165.73,-77.29]],HEDGES[2],BACK_HEDGE]:HEDGES;
 for(const [pathId,path] of hedgePaths.entries()){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],l=dist(a,b),count=Math.max(1,Math.ceil(l/1.36));
   for(let j=0;j<count;j++){
    const u=lerp(a,b,j/count),v=lerp(a,b,(j+1)/count);
    const shift=[0,.38,.76,1.14].find(d=>safeBand(off(u,toLot(u),d),off(v,toLot(v),d),.63));
    if(shift===undefined)continue;
    const A=off(u,toLot(u),shift),B=off(v,toLot(v),shift),m=lerp(A,B,.5);
    const back=pathId===3;
    hedge.push({a:A,b:B,band:band(A,B,.55),back,h:(refined?(back?1.72:1.42):1.17)+(refined ? .07 : .12)*Math.sin(m[0]*.43+m[1]*.19)});
    if(back)continue;
    // Front paving is modeled only where a clear strip remains between hedge and road.
    const n=quad(A,B),sign=((144-m[0])*n[0]+(-111-m[1])*n[1])>0?-1:1;
    const P=off(A,n,1.28*sign),Q=off(B,n,1.28*sign);
    if(safeBand(P,Q,.54))paving.push(band(P,Q,.54));
   }
  }
 }
 for(const w of (refined?REFINED_WALLS:WALLS)){
  const found=[0,.38,.76,1.14,1.52].find(d=>safeBand(off(w.a,[0,-1],d),off(w.b,[0,-1],d),.33));
  if(found!==undefined){const a=off(w.a,[0,-1],found),b=off(w.b,[0,-1],found);walls.push({...w,a,b,band:band(a,b,.25)});}
 }
 if(refined){
  const innerSafe=p=>safe(p)&&insidePolygon(p[0],p[1],PARK_COURT)&&
    !hedge.some(q=>segmentDistance(p[0],p[1],q.a,q.b)<.73)&&
    !walls.some(q=>segmentDistance(p[0],p[1],q.a,q.b)<.44);
  for(let x=150;x<202;x+=1.8)for(let z=-140;z< -85;z+=1.8){
   const q=[[x,z],[x+1.8,z],[x+1.8,z+1.8],[x,z+1.8]],m=[x+.9,z+.9];
   if([...q,m].every(innerSafe))court.push(q);
  }
  for(const [row,g] of PARK_ROWS.entries()){
   for(let i=0;i<g.n;i++){
    const x=g.x+(i%2 ? .13 : -.11),z=g.z-i*3.48;
    const footprint=[-2.23,-1.1,0,1.1,2.23].flatMap(a=>[-1.03,0,1.03].map(b=>[x+a,z+b]));
    if(footprint.every(innerSafe))parked.push({x,z,seed:[12,6,18,12,6][(i+row*2)%5],yaw:row?Math.PI:0});
   }
  }
  for(const [x,z] of PARK_PLANTS){
   if([[x,z],[x-.45,z],[x+.45,z],[x,z+.45],[x,z-.45]].every(safe)&&!parked.some(p=>Math.hypot(p.x-x,p.z-z)<3.15))
    plants.push({x,z});
  }
  if(canopy)for(const {kind,size,spots} of SNI_CANOPY){
   const spot=spots.find(([x,z])=>
    [[x,z],[x-.58,z],[x+.58,z],[x,z+.58],[x,z-.58]].every(p=>safe(p)&&!inAccess(p)&&!world.surfaceAt?.(...p)?.sidewalk)&&
    world.roadSegments.every(r=>segmentDistance(x,z,r.a,r.b)>r.width/2+1.12)&&
    !parked.some(p=>Math.hypot(p.x-x,p.z-z)<3.05)&&
    !hedge.some(q=>segmentDistance(x,z,q.a,q.b)<1.02)&&
    !walls.some(q=>segmentDistance(x,z,q.a,q.b)<1.02)&&
    !canopies.some(p=>Math.hypot(p.x-x,p.z-z)<4.0));
   if(!spot)continue;
   const [x,z]=spot;
   canopies.push({x,z,kind,size});
  }

 }
 return {hedge,walls,paving,court,parked,plants,canopies,gap};
}
export function sniEntryCamera(world){
 for(const target of [[162,-51],[158,-49],[152,-48],[169,-49],[145,-57]]){
  const p=pilotRoadside(world,target,{maxDistance:15});
  if(p)return {x:p.x,z:p.z,eye:1.74,targetX:171,targetZ:-84,rise:2.4,fov:56};
 }
 return null;
}
// Reference-photo framing, separate from the existing entrance detail view.
// Fit from the tower crest/podium and parking sign visible in the 4:3 photo.
// This determines a plausible camera, not the photographer's GPS or the street grade.
export function sniReferenceCamera(world){
 const anchors=[[198,-50.5],[198.6,-51.1],[197.5,-50.5]];
 const clear=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.65);
 const point=anchors.find(clear);
 if(!point)return null;
 const [x,z]=point,eye=1.66,heading=-.583,pitch=.263,distance=48;
 const targetX=x+Math.sin(heading)*distance,targetZ=z-Math.cos(heading)*distance;
 const rise=world.surfaceY(x,z)+eye+distance*Math.tan(pitch)-world.groundY(targetX,targetZ);
 return {x,z,eye,targetX,targetZ,rise,fov:42,minAspect:4/3};
}

export function posteFrameFov(frame,aspect){
 if(!frame.minAspect||aspect>=frame.minAspect)return frame.fov;
 // On narrow screens retain both lateral landmarks rather than cropping the sign.
 return 2*Math.atan(Math.tan(frame.fov*Math.PI/360)*frame.minAspect/Math.max(.35,aspect))*180/Math.PI;
}

function texture(w,h,draw,repeat=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=6;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 return t;
}
const frac=x=>x-Math.floor(x);
const noise=n=>frac(Math.sin(n*12.9898+78.233)*43758.5453);
function hedgeMap(){
 return texture(256,256,g=>{
  g.fillStyle='#28331b';g.fillRect(0,0,256,256);
  const a=['#324523','#40552b','#536635','#617645','#68794a','#465831','#70804b','#394c2a'];
  for(let i=0;i<2590;i++){
   const x=noise(i*4+1)*256,y=noise(i*4+2)*256,k=1.5+noise(i*4+3)*3.25;
   g.fillStyle=a[i%a.length];
   for(const dx of [-256,0,256])for(const dy of [-256,0,256]){
    if(x+dx+k<0||x+dx-k>256||y+dy+k<0||y+dy-k>256)continue;
    g.beginPath();g.ellipse(x+dx,y+dy,k,k*.37,noise(i*1.5)*Math.PI*2,0,Math.PI*2);g.fill();
   }
  }
 },true);
}
function wallMap(){
 return texture(128,128,g=>{
  g.fillStyle='#574843';g.fillRect(0,0,128,128);
  for(let i=0;i<1500;i++){g.fillStyle=i%2?'#ffffff0d':'#14090018';g.fillRect(noise(i*2)*128,noise(i*2+1)*128,.65+i%3,.7+i%2);}
 },true);
}
function signMap(){
 return texture(384,224,g=>{
  g.fillStyle='#deded3';g.fillRect(0,0,384,224);
  g.textBaseline='alphabetic';g.font='800 152px Arial';
  for(const [letter,x,color] of [['s',37,'#45651d'],['n',133,'#6a5142'],['ı',242,'#476b25']]){
   g.fillStyle=color;g.fillText(letter,x,151);
  }
  g.beginPath();g.fillStyle='#98382d';g.arc(269,41,12,0,Math.PI*2);g.fill();
  g.fillStyle='#352e27';g.font='bold 14px Arial';g.fillText('SOCIÉTÉ NATIONALE D’INVESTISSEMENT',34,177);
 });
}
// A single double-arm lamp is visible left of the frontage in the street
// photo. Candidate points are placed on a verge, not surveyed lamp positions.
export function planSniLamp(world,plan,protectedSites=[],furnitureBlocked=()=>false){
 if(!world.roadSegments.some(r=>String(r.id)==='48801969'))return null;
 const candidates=[[162.8,-75.7],[163.7,-76.05],[161.2,-75.9],[160.3,-76.42],[157.5,-77.1]];
 for(const [x,z] of candidates){
  if(protectedSites.some(p=>Math.hypot(x-p.x,z-p.z)<2.8)||furnitureBlocked(x,z,.65))continue;
  const samples=[[0,0],[.40,0],[-.40,0],[0,.40],[0,-.40]];
  if(samples.some(([dx,dz])=>world.roadSurfaceAt(x+dx,z+dz)||world.surfaceAt?.(x+dx,z+dz)?.sidewalk||world.blocked(x+dx,z+dz,.22)))continue;
  if([...plan.hedge,...plan.walls].some(w=>segmentDistance(x,z,w.a,w.b)<1.02))continue;
  if(plan.plants.some(p=>Math.hypot(x-p.x,z-p.z)<.75)||plan.canopies.some(p=>Math.hypot(x-p.x,z-p.z)<.86))continue;
  return {x,z,height:10.15,radius:.24};
 }
 return null;
}

function addSniLamp(root,world,p){
 const group=new T.Group();group.name='Lampadaire double – entrée SNI';group.position.set(p.x,world.surfaceY(p.x,p.z),p.z);
 root.add(group);
 const body=new T.MeshStandardMaterial({color:'#91999a',roughness:.71,metalness:.18});
 const head=new T.MeshStandardMaterial({color:'#39464a',roughness:.74});
 const lens=new T.MeshStandardMaterial({color:'#b2b9b8',roughness:.36});
 function mesh(geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;group.add(o);return o;}
 mesh(new T.CylinderGeometry(.065,.115,7.8,12),body,0,3.9,0);
 mesh(new T.CylinderGeometry(.127,.22,.33,12),body,0,.165,0);
 for(const side of [-1,1]){
  const curve=new T.CubicBezierCurve3(new T.Vector3(0,7.72,0),new T.Vector3(.08*side,9.25,0),new T.Vector3(.54*side,9.42,.09*side),new T.Vector3(1.62*side,p.height-.08,.25*side));
  mesh(new T.TubeGeometry(curve,24,.048,8,false),body,0,0,0);
  const a=mesh(new T.BoxGeometry(.61,.118,.218),head,1.79*side,p.height+.01,.26*side);
  a.rotation.z=side*.19;
  const q=mesh(new T.BoxGeometry(.48,.025,.165),lens,1.8*side,p.height-.05,.26*side);q.rotation.z=a.rotation.z;
 }
}

export function addSniEntry(scene,world,protectedSites=[],{refined=true,canopy=true,makeCar=null,lamp=true,furnitureBlocked}={}){
 const plan=planSniEntry(world,protectedSites,{refined,canopy});
 const root=new T.Group();root.name='Abords SNI — façade rue Many Ewondo';scene.add(root);
 const lampPoint=lamp?planSniLamp(world,plan,protectedSites,furnitureBlocked):null;
 if(lampPoint)addSniLamp(root,world,lampPoint);
 const geo=()=>({p:[],uv:[]}),shrub=geo(),base=geo(),brick=geo(),leaves=[];
 function face(bucket,a,b,c,d,uv){
  for(const i of [0,1,2,0,2,3]){bucket.p.push(...[a,b,c,d][i]);bucket.uv.push(...uv[i]);}
 }
 const at=(p,h)=>[p[0],world.surfaceY(p[0],p[1])+h,p[1]];
 function skin(bucket,q,h0,h1,foot=.02){
  const corners=q.map((p,i)=>at(p,i===0||i===3?h0:h1)),l=q.map(p=>at(p,foot));
  for(let j=0;j<4;j++){
   const k=(j+1)%4,d=dist(q[j],q[k]);
   face(bucket,l[j],l[k],corners[k],corners[j],[[0,0],[d,0],[d,1],[0,1]]);
  }
  const w=dist(q[0],q[1]);face(bucket,corners[3],corners[2],corners[1],corners[0],[[0,0],[w,0],[w,1],[0,1]]);
 }
 for(const {a,b,band,h,back} of plan.hedge){
  const plinth=back ? .17 : .31;
  skin(base,band,plinth,plinth,.015);skin(shrub,band,h,h+.035,plinth);
  const ab=dist(a,b),n=quad(a,b);
  for(let k=0;k<Math.ceil(ab*14);k++){
   const s=noise(19*k+31*a[0]+17*b[1]),d=(noise(k*5+a[0])-.5)*1.02,p=off(lerp(a,b,s),n,d);
   leaves.push({p,h:h+(noise(k*7+b[1])-.35)*.135,k:k+ab});
  }
 }
 for(const w of plan.walls){
  skin(brick,w.band,w.low,w.high);
  // Raised wall cap, inset enough to leave the brown faces clean at a grazing angle.
  if(refined){
   const q=w.band.map((p,i)=>lerp(p,w.band[3-i],.06));
   const u=q.map((p,i)=>at(p,(i===0||i===3?w.low:w.high)+.022));
   face(brick,u[3],u[2],u[1],u[0],[[0,0],[1,0],[1,1],[0,1]]);
  }
  if(w.sign){
   const mp=lerp(w.a,w.b,.54),n=quad(w.a,w.b);if(n[1]<0){n[0]*=-1;n[1]*=-1;}
   const q=new T.Mesh(new T.PlaneGeometry(3.55,2.06),new T.MeshStandardMaterial({map:signMap(),roughness:.80}));
   q.rotation.y=Math.atan2(n[0],n[1]);q.position.set(...at(off(mp,n,.27),1.25));root.add(q);
  }
 }
 function mesh(bucket,color,map){
  if(!bucket.p.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(bucket.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(bucket.uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,map,roughness:.91,side:T.DoubleSide}));o.receiveShadow=true;root.add(o);
 }
 mesh(base,'#63544d',wallMap());mesh(shrub,'#a8b490',hedgeMap());mesh(brick,'#988279',wallMap());
 if(leaves.length){
  const geo=new T.IcosahedronGeometry(1,0),m=new T.MeshStandardMaterial({color:'#fff',roughness:.88}),q=new T.InstancedMesh(geo,m,leaves.length),o=new T.Object3D();
  const tones=['#465c2c','#576b36','#5c7139','#687e49','#3b4e29','#607542'].map(h=>new T.Color(h));
  leaves.forEach(({p,h,k},i)=>{const d=.037+noise(i+k)*.048;o.position.set(...at(p,h));o.scale.set(d*1.66,d*.56,d);o.rotation.set(noise(i)*.45,noise(i*3)*6.28,noise(i*7)*.8);o.updateMatrix();q.setMatrixAt(i,o.matrix);q.setColorAt(i,tones[i%tones.length]);});
  q.instanceMatrix.needsUpdate=true;root.add(q);
 }
 if(plan.paving.length){
  const t=texture(128,128,g=>{
   g.fillStyle='#bba98f';g.fillRect(0,0,128,128);
   for(let row=0;row<8;row++)for(let j=-1;j<8;j++){
    g.fillStyle=['#a89a87','#a38b7b','#ad9e89','#b1997e'][Math.floor(noise(row*98+j)*4)];
    g.fillRect(j*16+(row%2)*8+.55,row*16+.51,15,14.95);
   }
  },true);
  const triangles=plan.paving.flatMap(p=>[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]),g=world.drapedGeometry(triangles,.184,2.8);
  if(g){const o=new T.Mesh(g,new T.MeshStandardMaterial({map:t,color:'#b7ab98',roughness:.89,side:T.DoubleSide}));o.receiveShadow=true;root.add(o);}
 }
 const pavementOffset=.144;
 if(plan.court.length){
  const g=world.drapedGeometry(plan.court.flatMap(p=>[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]),pavementOffset,2.65);
  if(g){
   const map=texture(256,256,ctx=>{
    ctx.fillStyle='#8c887c';ctx.fillRect(0,0,256,256);
    for(let i=0;i<5800;i++){const a=noise(i*3),b=noise(i*3+1),c=noise(i*3+2);ctx.fillStyle=c>.53?'#fff5df1b':'#231f1926';ctx.fillRect(a*256,b*256,.45+c*2.7,.45+c*1.6);}
   },true);
   const p=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.96,side:T.DoubleSide}));
   p.receiveShadow=true;root.add(p);
  }
 }
 const parked=[];
 if(makeCar)for(const p of plan.parked){
  const car=makeCar(p.seed);if(!car)continue;
  const {x,z,yaw}=p;
  const y=(a,b)=>Math.max(world.surfaceY(a,b),world.groundY(a,b)+pavementOffset);
  const ax=(y(x+1.65,z)-y(x-1.65,z))/3.3,az=(y(x,z+.69)-y(x,z-.69))/1.38;
  const pitch=T.MathUtils.clamp(ax,-.23,.23),roll=T.MathUtils.clamp(az,-.20,.20),base=y(x,z);
  const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-pitch,1,-roll).normalize());
  const orientation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
  car.quaternion.copy(rot.multiply(orientation));
  const lift=Math.max(...[-1,1].flatMap(a=>[-1,1].map(b=>y(x+a*1.65,z+b*.69)-base-a*1.65*pitch-b*.69*roll)));
  if(lift>.30)continue;
  car.position.set(x,base+Math.max(0,lift)+.035,z);
  car.name='Voiture garée – fond SNI';root.add(car);parked.push(p);
 }
 const smallPlants=plan.plants.filter(p=>!plan.canopies.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<2.1));
 if(smallPlants.length)growPosteFoliage(root,world,{
  shrubs:[],tufts:[],trees:smallPlants.map((p,i)=>({...p,size:[8.0,6.6,7.2,9.0,7.6,7.8,6.4,6.1,7.5,6.6][i]}))
 });
 if(plan.canopies.length)growSniCanopy(root,world,plan.canopies);
 const hedgeBlocked=segmentBlocker(plan.hedge,.54),wallBlocked=segmentBlocker(plan.walls,.25);
 return {lamp:lampPoint,canopies:plan.canopies.map(p=>p.kind),hedge:plan.hedge.length,paving:plan.paving.length,walls:plan.walls.length,sign:plan.walls.some(w=>w.sign),court:plan.court.length,parked:parked.length,plants:smallPlants.length,
  blocked:(x,z,r=.35)=>(!!lampPoint&&Math.hypot(x-lampPoint.x,z-lampPoint.z)<r+lampPoint.radius)||hedgeBlocked(x,z,r)||wallBlocked(x,z,r)||
   parked.some(q=>Math.abs(x-q.x)<2.18+r&&Math.abs(z-q.z)<1.02+r)||smallPlants.some(q=>Math.hypot(x-q.x,z-q.z)<r+.23)||plan.canopies.some(q=>Math.hypot(x-q.x,z-q.z)<r+(q.kind==='canopy'?.43:.28))};
}
