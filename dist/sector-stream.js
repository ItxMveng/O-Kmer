// A sector is a local tangent plane. Convert via lon/lat to avoid cumulative
// drift on return trips. Height is sampled on the destination mesh.
const east=origin=>111320*Math.cos(origin[1]*Math.PI/180);
export function reproject(p,from,to){
 return {x:(from[0]-to[0]+p.x/east(from))*east(to),z:p.z+(to[1]-from[1])*111320};
}
export function progressOn(route,p){
 let best=Infinity,m=0;
 for(let i=1;i<route.points.length;i++){
  const [x,z,start]=route.points[i-1],[u,v,end]=route.points[i];
  const dx=u-x,dz=v-z,q=dx*dx+dz*dz;
  if(!q)continue;
  const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/q));
  const d=(x+dx*t-p.x)**2+(z+dz*t-p.z)**2;
  if(d<best){best=d;m=start+t*(end-start);}
 }
 return {m,distance:Math.sqrt(best)};
}
export function crossing(routes,p,preferred){
 let best=null;
 for(const r of routes){
  const {m,distance}=progressOn(r,p),delta=m-r.stop.m;
  const stop=delta>0?r.next:r.previous;
  if(!stop||Math.abs(delta)<105||distance>160)continue;
  const score=distance-(preferred===r.axis?30:0);
  if(best&&score>=best.score)continue;
  const half=Math.abs(stop.m-r.stop.m)/2;
  best={id:stop.id,axis:r.axis,m,score,enter:Math.abs(delta)>half+42||Math.max(Math.abs(p.x),Math.abs(p.z))>575};
 }
 return best;
}
// Shared approaches can diverge after entering the first tile.
export function chooseRoute(routes,forks,p,preferred){
 const current=crossing(routes,p,preferred);
 if(!forks.length)return current;
 const own=progressOn(routes[0],p);
 if(own.distance<25)return current;
 const branch=crossing(forks,p);
 if(!branch||branch.score>18||branch.score+20>own.distance||!branch.enter)return current;
 // On the OCAM and 20 Mai corridors, the turn can occur in tile 02.
 // Select a tile centred on the turn rather than always sending it to 01.
 const stops=forks.find(route=>route.axis===branch.axis)?.stops;
 if(!stops)return branch;
 const closest=stops.reduce((a,b)=>Math.abs(a.m-branch.m)<=Math.abs(b.m-branch.m)?a:b);
 return {...branch,id:closest.id};
}
export function available(stage,p,car,yaw){
 const {world,streetLife,residents}=stage;
 const clear=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<628&&!world.blocked(x,z,.38)&&!streetLife.blocked(x,z,.38)&&!residents.blocked(x,z);
 if(!clear(p.x,p.z))return false;
 if(!car)return true;
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 for(const u of [-1.75,0,1.75])for(const v of [-.8,.8]){
  if(!clear(p.x+sin*u+cos*v,p.z+cos*u-sin*v))return false;
 }
 return true;
}

// Advance a generator for a small slice of a frame, then hand the main
// thread back to input and rendering. Initial startup can run synchronously.
export async function assemble(iterator,background){
 let end=performance.now()+6;
 for(let step=iterator.next();;step=iterator.next()){
  if(step.done)return step.value;
  if(background&&performance.now()>=end){
   await nextSlice();
   end=performance.now()+6;
  }
 }
}
export function nextSlice(){
 return globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));
}

// Dispose only stage-owned GPU resources. Shared textures, character meshes
// and props in the other scene are still needed by the renderer.
export function discardStage(root,retained){
 const keep=new Set();
 function collect(node,visit){
  if(node.geometry)visit(node.geometry);
  for(const mat of (Array.isArray(node.material)?node.material:[node.material])){
   if(!mat)continue;
   visit(mat);
   for(const v of Object.values(mat))if(v?.isTexture)visit(v);
  }
  if(node.skeleton)visit(node.skeleton);
  if(node.isInstancedMesh)visit(node);
 }
 retained.traverse(n=>collect(n,v=>keep.add(v)));
 const removed=new Set();
 root.traverse(n=>collect(n,v=>{if(!keep.has(v))removed.add(v);}));
 for(const v of removed)v.dispose?.();
 root.clear();
}
