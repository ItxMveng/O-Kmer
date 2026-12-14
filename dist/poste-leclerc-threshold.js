import * as T from 'three';

export const LECLERC_THRESHOLD={start:18.4,end:22.45,halfWidth:3.20};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// A small landing behind the documented opening, not a purported sidewalk
// connection. Beyond it the route and possible changes of level are unknown.
export function planLeclercThreshold(world,monument,rail=null){
 if(!monument)return null;
 const {start,end,halfWidth}=LECLERC_THRESHOLD;
 const n=10,m=14,tiles=[];
 const at=(i,j)=>monument.point(start+(end-start)*i/n,halfWidth*(2*j/m-1));
 const clear=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk
  &&!world.blocked(x,z,.065)&&!rail?.blocked(x,z,.065)
  &&world.surfaceY(x,z)-world.groundY(x,z)<.14;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),D=at(i,j+1);
  for(const t of [[A,B,C],[A,C,D]]){
   const [q,w,e]=t;
   if([...t,lerp(q,w,.5),lerp(w,e,.5),lerp(e,q,.5),lerp(lerp(q,w,.5),e,1/3)].every(clear))tiles.push(t);
  }
 }
 return {tiles};
}

export function leclercThresholdCamera(world,monument){
 if(!monument)return null;
 const [targetX,targetZ]=monument.point(26,.7);
 for(const uv of [[14.8,-1.7],[13.2,-1.2],[15.8,0]]){
  const [x,z]=monument.point(...uv);
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.35))return {x,z,eye:1.75,targetX,targetZ,rise:1.03,fov:55,minAspect:4/3};
 }
 return null;
}

export function addLeclercThreshold(scene,world,monument,rail,texture){
 const plan=planLeclercThreshold(world,monument,rail);
 if(!plan?.tiles.length)return plan;
 const g=world.drapedGeometry(plan.tiles,.045,2.4);
 if(!g)return plan;
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:texture,color:'#a97964',roughness:.97,side:T.DoubleSide}));
 mesh.name='Leclerc–Éboué : seuil côté carrefour';mesh.receiveShadow=true;scene.add(mesh);
 return plan;
}
