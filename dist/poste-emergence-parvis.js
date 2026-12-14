import * as T from 'three';
import {pilotRoadside} from './poste-pilot.js';

const HOTEL='192838868', MINISTRY='198990014';
const AREAS=[
 // East terrace of the ministry, between the existing footprints and Rue 1.031.
 // Approximate surface edges traced on World Imagery, not a survey of height.
 ['verge',[[166,-48],[172,-47],[179,-37],[187,-23],[201,0],[212,18],[207,23],[197,24],[184,7],[176,-18],[167,-31]]],
 ['paving',[[143,-34],[156,-38],[175,-39],[192,-12],[204,6],[209,21],[196,25],[181,19],[168,9],[151,-5],[136,-17]]],
 ['planted',[[143,-33],[151,-35],[157,-23],[149,-13],[143,-16],[151,-24]]],
 ['planted',[[154,-5],[161,-8],[168,-3],[165,1],[158,1]]],
 ['planted',[[169,12],[176,4],[178,5],[172,14]]],
 ['planted',[[169,17],[180,22],[189,29],[176,27],[165,22]]],
 ['planted',[[149,-40],[157,-43],[170,-47],[173,-40],[164,-39],[153,-37]]],
];

const mid=([ax,az],[bx,bz])=>[(ax+bx)/2,(az+bz)/2];
function subdivide(points,triangles,ok){
 const [a,b,c]=points, ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
 if(Math.max(...[[a,b],[b,c],[c,a]].map(([p,q])=>Math.hypot(p[0]-q[0],p[1]-q[1])))>2.7){
  for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])subdivide(t,triangles,ok);
 }else{
  const center=mid(mid(a,b),c);
  if([a,b,c,ab,bc,ca,center].every(ok))triangles.push(points);
 }
}

export function planEmergenceParvis(world){
 const plan={verge:[],paving:[],planted:[]};
 if(![HOTEL,MINISTRY].every(id=>world.buildings.some(b=>String(b.id)===id)))return plan;
 const safe=([x,z])=>!world.surfaceAt(x,z)&&!world.roadSurfaceAt(x,z)&&
  !world.blocked(x,z,.85)&&world.surfaceY(x,z)-world.groundY(x,z)<.02;
 for(const [kind,poly] of AREAS){
  const indices=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const tri of indices)subdivide(tri.map(i=>poly[i]),plan[kind],safe);
 }
 return plan;
}

// The light mineral surface in World Imagery, between the wing and the tower.
// No assumed stair profile: the visual finish follows the existing terrain.
const TERRACE=[[134.77,-22.57],[144.3,-30.61],[153.53,-34.48],
 [164.56,-42.82],[167.54,-33.89],[169.03,-25.54],[163.66,-19.88],
 [158,-14.52],[152.64,-7.07],[147.28,-2.01],[140.43,-7.07],[129.4,-17.2]];
const inside=([x,z],p)=>p.reduce((hit,[ax,az],i)=>{
 const [bx,bz]=p[(i+1)%p.length];
 return ((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)?!hit:hit;
},false);

export function planEmergenceTerrace(world){
 if(![MINISTRY,'192839551'].every(id=>world.buildings.some(b=>String(b.id)===id)))return [];
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&
  !world.blocked(x,z,.4)&&Math.abs(world.surfaceY(x,z)-world.groundY(x,z))<.02&&
  !AREAS.some(([kind,p])=>kind==='planted'&&inside([x,z],p));
 const result=[];
 const indices=T.ShapeUtils.triangulateShape(TERRACE.map(([x,z])=>new T.Vector2(x,z)),[]);
 for(const tri of indices)subdivide(tri.map(i=>TERRACE[i]),result,safe);
 return result;
}

export function emergenceTerraceCamera(world){
 if(!world.buildings.some(b=>String(b.id)===MINISTRY))return null;
 const p=pilotRoadside(world,[194,-25],{roadId:'816266272',maxDistance:23});
 return p?{x:p.x,z:p.z,eye:16,targetX:144,targetZ:-19,rise:.8,fov:42}:null;
}

// Ground-level motif only: reference tiles are light mineral with scattered
// warm insets, not uniformly tan. No copied photo texture or restaurant logo.
export function emergenceTerraceTile(col,row){
 const index=(col*13+row*23+(col*row)%13)%7;
 const base=['#b9b9ae','#c5c6b7','#c1c2b9','#c9c7bc','#bfc1b6','#c4c5bb','#b6baae'];
 const inset=(col===2&&row===1)||(col===5&&row===4)||(col===0&&row===6)||(col===6&&row===7);
 return inset?(row%2?'#a38c75':'#ad9b80'):base[index];
}

export function addEmergenceTerrace(scene,world,enabled=true,refined=true){
 if(!enabled)return [];
 const plan=planEmergenceTerrace(world);
 if(!plan.length)return plan;
 const geometry=world.drapedGeometry(plan,.043,12);
 if(!geometry)return plan;
 const map=parvisTexture(true,true,refined);
 map.rotation=-.48;
 const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96});
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Émergence – dallage de la terrasse entre l’aile et la tour';
 mesh.receiveShadow=true;
 scene.add(mesh);
 return plan;
}

function parvisTexture(tiled,terrace=false,refined=false){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=256;
 const g=canvas.getContext('2d');
 const tones=terrace?['#b4a083','#b8a683','#b2a288','#b4a589','#bbaa8c','#ad9d81','#b2a589']:['#918674','#9b8e79','#9a8b76','#938775','#9a8e7a','#9a8f7e','#958773'];
 g.fillStyle=terrace?(refined?'#a8a99c':'#a6987e'):tiled?'#867b69':'#857969';g.fillRect(0,0,256,256);
 if(tiled)for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  g.fillStyle=refined?emergenceTerraceTile(i,j):tones[(i*13+j*23+(i*j)%13)%tones.length];
  g.fillRect(i*32+.6,j*32+.6,30.8,30.8);
 }
 const pixels=g.getImageData(0,0,256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const n=((Math.imul(x+971,Math.imul(y+223,0x31097))>>>7)&127)/127-.5;
  const wash=Math.cos(x*Math.PI/64)*Math.sin(y*Math.PI/128)*3;
  const off=(x+y*256)*4;
  for(let c=0;c<3;c++)pixels.data[off+c]+=n*(tiled?12:24)+wash;
 }
 g.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return map;
}

export function addEmergenceParvis(scene,world,enabled=true){
 const plan=planEmergenceParvis(world);
 if(!enabled)return plan;
 const root=new T.Group();
 root.name='Émergence – transition de sol vers la rue 1.031';
 const tones=['#68715b','#6f7558','#737a5e'];
 for(const [kind,triangles] of Object.entries(plan)){
  if(!triangles.length)continue;
  const isPaving=kind==='paving';
  const geometry=world.drapedGeometry(triangles,{verge:.018,paving:.025,planted:.032}[kind],kind==='verge'?5:10);
  if(!geometry)continue;
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.94});
  if(kind!=='planted'){
   material.map=parvisTexture(isPaving);
   if(isPaving)material.map.rotation=-.48;
  }
  else{
   // Adjacent triangles share the same vertex colors: no mosaic-shaped patches.
   const v=geometry.attributes.position,colors=[];
   const palette=tones.map(s=>new T.Color(s));
   for(let i=0;i<v.count;i++){
    const t=(Math.sin(v.getX(i)*.56)+Math.cos(v.getZ(i)*.6)+2)*.5;
    const lo=Math.min(1,Math.floor(t));
    const c=palette[lo].clone().lerp(palette[lo+1],t-lo);
    colors.push(c.r,c.g,c.b);
   }
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));material.vertexColors=true;
  }
  const mesh=new T.Mesh(geometry,material);
  mesh.receiveShadow=true;root.add(mesh);
 }
 if(root.children.length)scene.add(root);
 return plan;
}
