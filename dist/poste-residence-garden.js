import * as T from 'three';
import {RESIDENCE_IDS} from './poste-residences.js';
import {southGardenLimit} from './poste-residence-boundary.js';
import {poolXZ} from './poste-residence-pool.js';
import {fountainXZ} from './poste-residence-fountain.js';

const lawns=[
 [[205,105],[217,100],[224,103],[242,97],[250,91],[257,92],[259,97],[220,110],[208,114]],
 [[266,85],[273,79],[280,77],[289,77],[296,73],[300,76],[294,81],[268,91]],
];
const paving=[
 [[249,80],[250,74],[258,70],[263,68],[269,85],[256,90],[253,92]],
 // Follow the pool's actual coping and stop short of the water.
 [poolXZ(14.98,-3.0),[251,79],[256,78],[258,84],poolXZ(14.98,3.8)],
 // Meet the west end of the fountain walk over its full width.
 [[258,73],fountainXZ(-18,-1.92),fountainXZ(-18,1.92),[264,80],[260,82]],
];
const contains=w=>RESIDENCE_IDS.every(id=>w.buildings.some(b=>String(b.id)===id));
const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function subdivide([a,b,c],safe,triangles){
 const span=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);
 if(Math.max(span(a,b),span(b,c),span(c,a))>1.55){
  for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])subdivide(t,safe,triangles);
 }else if([a,b,c,ab,bc,ca,[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]].every(safe))triangles.push([a,b,c]);
}
export function planResidenceGarden(world){
 const result={lawn:[],paving:[]};
 if(!contains(world))return result;
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&!world.blocked(x,z,.35);
 for(const [key,plots] of [['lawn',lawns],['paving',paving]]){
  for(const plot of plots){
   const loop=plot.map(([x,z])=>new T.Vector2(x,z));
   for(const t of T.ShapeUtils.triangulateShape(loop,[]))subdivide(t.map(i=>plot[i]),p=>safe(p)&&(key!=='lawn'||p[1]<=southGardenLimit(p[0])-.08),result[key]);
  }
 }
 return result;
}

function material(type){
 const dim=128,canvas=document.createElement('canvas');
 canvas.width=canvas.height=dim;
 const g=canvas.getContext('2d');
 if(type==='paving'){
  g.fillStyle='#b0a78f';g.fillRect(0,0,dim,dim);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   g.fillStyle=['#ccc3ac','#d3c9b3','#c5bca3','#cfc4aa'][(i*i+3*j)%4];
   g.fillRect(i*16+.35,j*16+.35,15.3,15.3);
  }
 }else{
  g.fillStyle='#56663b';g.fillRect(0,0,dim,dim);
  for(let i=0;i<680;i++){
   const x=(i*167+i*i*33)%dim,y=(i*211+i*i*11)%dim;
   g.fillStyle=['#60734a','#52643c','#707d48','#777b4c'][Math.floor(i/11)%4];
   g.fillRect(x,y,2+i%3,1+i%4);
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96});
}

export function addResidenceGarden(scene,world,enabled=true){
 const plan=planResidenceGarden(world);
 if(!enabled)return plan;
 const root=new T.Group();root.name='Résidences – esplanade et pelouses';
 for(const [type,triangles] of Object.entries(plan)){
  if(!triangles.length)continue;
  const vertices=[],uvs=[],c=Math.cos(-.329),s=Math.sin(-.329);
  for(const tri of triangles)for(const [x,z] of tri){
   // Drape onto the already playable slope, including the pool approach.
   vertices.push(x,world.surfaceY(x,z)+(type==='lawn'?.061:.082),z);
   uvs.push((x*c+z*s)/4.3,(z*c-x*s)/4.3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material(type));mesh.receiveShadow=true;root.add(mesh);
 }
 if(root.children.length)scene.add(root);
 return plan;
}

export function residenceGardenCamera(world){
 if(!contains(world))return null;
 for(const [x,z] of [[250,89],[250,87],[254,93]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))
   return {x,z,eye:1.75,targetX:274,targetZ:72,rise:1.7,fov:66,minAspect:4/3};
 }
 return null;
}
