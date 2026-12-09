import * as T from 'three';

const STEP=.42, LIMIT=11.2;
const palette=['#938579','#a6998a','#9a8d7f','#8a8275','#b19c86','#817b71','#a48976'].map(c=>new T.Color(c));
const wood=['#ad8664','#a17a5b','#b48d69','#9b7861'].map(c=>new T.Color(c));
const invert=(x,z,e)=>({u:e.nz*(x-e.x)-e.nx*(z-e.z),d:e.nx*(x-e.x)+e.nz*(z-e.z)});
export function planMillPaving(entry,world){
 const {x,z,nx,nz}=entry;
 const at=(u,d)=>({x:x+nz*u+nx*d,z:z-nx*u+nz*d,u,d});
 const clear=q=>!world.roadSurfaceAt(q.x,q.z)&&!world.blocked(q.x,q.z,.085);
 const cells=[],extent=[];
 // Keep the tiles joined to the frontage. Stop each column at its first
 // occupied surface so a road or solid object cannot split the design.
 for(let i=0;i<42;i++){
  const u=(i-21)*STEP;
  let end=.72;
  for(let d=.72,k=0;d+STEP<=LIMIT;d+=STEP,k++){
   const quad=[at(u,d),at(u+STEP,d),at(u+STEP,d+STEP),at(u,d+STEP)];
   const mid=at(u+.5*STEP,d+.5*STEP);
   if(![...quad,mid].every(clear))break;
   cells.push({quad,i,k,deck:d+STEP<=2.40});
   end=d+STEP;
  }
  extent.push(end);
 }
 return {cells,extent};
}
export function addMillPaving(root,world,entry){
 const {cells,extent}=planMillPaving(entry,world);
 const positions=[],rgb=[];
 const put=(q,c,y)=>{positions.push(q.x,world.surfaceY(q.x,q.z)+y,q.z);rgb.push(c.r,c.g,c.b);};
 const grout=new T.Color('#635b50');
 for(const {quad,i,k,deck} of cells){
  const center={x:(quad[0].x+quad[2].x)/2,z:(quad[0].z+quad[2].z)/2};
  for(const n of [0,2,1,0,3,2])put(quad[n],grout,.036);
  const c=deck?wood[(k+i%3)%wood.length]:palette[Math.abs(i*13+k*7+i*k)%palette.length];
  const shrink=deck?.949:.913;
  const tile=quad.map(p=>({x:center.x+(p.x-center.x)*shrink,z:center.z+(p.z-center.z)*shrink}));
  for(const n of [0,2,1,0,3,2])put(tile[n],c,.044+(deck?.025:0));
 }
 if(positions.length){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}));
  o.receiveShadow=true;root.add(o);
 }
 return {tiles:cells.length,deck:cells.filter(c=>c.deck).length,reach:Math.max(...extent),
  onPaving(x,z){const p=invert(x,z,entry),i=Math.floor(p.u/STEP+21);return i>=0&&i<extent.length&&p.d>=.72&&p.d<=extent[i];}};
}
