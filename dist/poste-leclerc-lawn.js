import * as T from 'three';
import {insidePolygon} from './world-math.js';

// Separate beds preserve the existing paved centre and the street shoulders.
// Dimensions are interpreted from the aerial view; no fence or new access.
const beds=[
 [[-7,3.54],[-5,7.8],[-1.4,11.8],[5.6,13.3],[14.5,12.25],[19.1,8.1],[16.4,5.6],[10.4,4.44],[2.5,3.55]],
 [[-6.2,-3.6],[-4.5,-8.7],[.3,-10.9],[8.2,-10.3],[14.4,-7.1],[12.4,-5.7],[9.4,-4.55],[2.6,-3.48]]
];
const midpoint=(a,b)=>a.map((v,i)=>(v+b[i])/2);
const l=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function planLeclercLawn(world,monument){
 if(!monument)return null;
 const safe=p=>{
  const [x,z]=monument.point(...p);
  return !world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.075);
 };
 const triangles=[];
 function split([a,b,c],side){
  const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);
  if(Math.max(l(a,b),l(b,c),l(c,a))>.89){
   for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])split(t,side);
   return;
  }
  if([a,b,c,ab,bc,ca,midpoint(ab,c)].every(safe))triangles.push({side,points:[a,b,c]});
 }
 for(const [side,poly] of beds.entries()){
  const idx=T.ShapeUtils.triangulateShape(poly.map(([u,v])=>new T.Vector2(u,v)),[]);
  for(const tri of idx)split(tri.map(i=>poly[i]),side);
 }
 return {triangles,contains:(u,v)=>beds.some(poly=>insidePolygon(u,v,poly))};
}
export function addLeclercLawn(scene,world,monument,enabled=true,grassMap=null){
 const plan=planLeclercLawn(world,monument);
 if(!plan?.triangles.length||!enabled)return plan;
 const position=[],color=[],uv=[];
 const deep=new T.Color('#4b592d'),light=new T.Color('#809443'),sample=new T.Color();
 for(const tri of plan.triangles)for(const [u,v] of tri.points){
  const [x,z]=monument.point(u,v);
  const tone=.49+.165*Math.sin(u*1.65+v*.78)+.13*Math.sin(u*.32-v*1.28)+.085*Math.cos(u*4.82+v*3.1);
  if(grassMap){const m=.94+tone*.20;sample.setRGB(m,m,m);}
  else sample.copy(deep).lerp(light,tone);
  if(tri.side===1)sample.multiplyScalar(.94);
  position.push(x,world.surfaceY(x,z)+.043,z);
  uv.push(x/2.5,z/2.5);color.push(sample.r,sample.g,sample.b);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:grassMap,vertexColors:true,side:T.DoubleSide,roughness:.98}));
 mesh.name='Jardin Leclerc–Éboué : talus engazonnés';mesh.receiveShadow=true;scene.add(mesh);
 return plan;
}
