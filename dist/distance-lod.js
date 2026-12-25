import * as T from 'three';

let definitions,carDefinitions;
const variants=new WeakMap();
const thresholds={'expansion/toyota_corolla_ke80':25,'expansion/2008_toyota_corolla_photoscan':28,'taxi-sedan':38,motorcycle:34,'plastic-stacking-chair':24,'patio-umbrella':34,'tree-lod':40,'shrub-lod':30};

export function preloadDistanceLods(){
 if(typeof document==='undefined')return Promise.resolve(null);
 return definitions??=fetch('data/vehicle-prop-lod.json',{signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).catch(()=>null);
}

function lowGeometry(high,index){
 if(!high.boundingSphere)high.computeBoundingSphere();
 const low=new T.BufferGeometry();
 for(const [key,a] of Object.entries(high.attributes))low.setAttribute(key,a);
 low.setIndex(index);low.boundingSphere=high.boundingSphere.clone();
 return low;
}

export async function registerDistanceLod(name,asset){
 const distance=thresholds[name];
 if(!distance)return asset;
 const manifest=name.startsWith('expansion/')&&typeof document!=='undefined'
  ?await (carDefinitions??=fetch('data/car-lod.json',{signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).catch(()=>null))
  :await preloadDistanceLods();
 const specs=manifest?.[name];
 if(!specs)return asset;
 const candidates=Array.isArray(specs)?specs:[specs];
 asset.scene.traverse(mesh=>{
  const g=mesh.geometry;
  if(!mesh.isMesh||variants.has(g)||!g?.index||g.groups.length)return;
  const matching=candidates.filter(s=>s&&typeof s.data==='string'&&g.attributes.position.count===s.vertexCount&&g.index.count===s.indexCount);
  if(!matching.length)return;
  let signature=2166136261;
  for(const v of g.index.array)signature=Math.imul(signature^v,16777619);
  const spec=matching.find(s=>s.signature===(signature>>>0));if(!spec)return;
  try{
   const raw=atob(spec.data);
   if(raw.length%6||!raw.length||raw.length>=g.index.count*2)return;
   const index=new Uint16Array(raw.length/2);
   for(let i=0;i<index.length;i++){
    const k=i*2,v=raw.charCodeAt(k)|(raw.charCodeAt(k+1)<<8);
    if(v>=spec.vertexCount)return;
    index[i]=v;
   }
   variants.set(g,{low:lowGeometry(g,new T.BufferAttribute(index,1)),distance});
  }catch{/* Original meshes remain available on a malformed or missing manifest. */}
 });
 return asset;
}

// Plants clone and transform the vertex buffers before instancing them.
export function bakeLodGeometry(source,matrix){
 const high=source.clone().applyMatrix4(matrix),variant=variants.get(source);
 if(variant){
  // The index references identical vertex slots. Give each stage its own
  // index attribute so its disposal cannot invalidate a neighbouring stage.
  variants.set(high,{low:lowGeometry(high,variant.low.index.clone()),distance:variant.distance,owned:true});
 }
 return high;
}

export function createDistanceLods(root){
 const entries=[],glass=[],glassFallbacks=new Map();
 root.traverse(mesh=>{
  const variant=variants.get(mesh.geometry);
  if(variant)entries.push({mesh,high:mesh.geometry,...variant});
  // A single visible transmissive window can make Three render all opaque
  // objects a second time. At long range use simple tinted glass, preserving
  // the exact original for nearby cars and every non-minimum/Photo frame.
  const material=mesh.material;
  if(!mesh.isMesh||!material?.transmission)return;
  let vehicle=mesh;
  while(vehicle&&vehicle!==root&&vehicle.userData.assetId!=='toyota_corolla_ke80')vehicle=vehicle.parent;
  if(!vehicle||vehicle===root)return;
  if(!glassFallbacks.has(material)){
   const fallback=material.clone();
   fallback.transmission=0;fallback.transparent=true;fallback.opacity=.38;fallback.depthWrite=false;
   glassFallbacks.set(material,fallback);
  }
  glass.push({mesh,material,fallback:glassFallbacks.get(material)});
 });
 const center=new T.Vector3(),changed=[],changedGlass=[];
 function visible(mesh){
  for(let p=mesh;p;p=p.parent)if(!p.visible)return false;
  return true;
 }
 return {
  apply(camera,enabled){
   if(!enabled)return;
   for(const e of glass){
    if(!visible(e.mesh)||e.mesh.material!==e.material||e.mesh.getWorldPosition(center).distanceToSquared(camera.position)<=55*55)continue;
    e.mesh.material=e.fallback;changedGlass.push(e);
   }
   for(const e of entries){
    if(!visible(e.mesh))continue;
    e.mesh.updateWorldMatrix(true,false);
    // With instancing, keep the full model if any part of the batch might
    // be close. The permanent sphere covers all original instances.
    const sphere=e.mesh.isInstancedMesh?e.mesh.boundingSphere:e.high.boundingSphere;
    if(!sphere)continue;
    center.copy(sphere.center).applyMatrix4(e.mesh.matrixWorld);
    const cutoff=e.distance+(e.mesh.isInstancedMesh?sphere.radius*e.mesh.matrixWorld.getMaxScaleOnAxis():0);
    if(center.distanceToSquared(camera.position)<=cutoff*cutoff)continue;
    e.mesh.geometry=e.low;changed.push(e);
   }
  },
  restore(){
   for(const {mesh,high} of changed)mesh.geometry=high;
   changed.length=0;
   for(const {mesh,material} of changedGlass)mesh.material=material;
   changedGlass.length=0;
  },
  dispose(){
   this.restore();
   for(const g of new Set(entries.filter(e=>e.owned).map(e=>e.low)))g.dispose();
   entries.length=0;
   for(const material of glassFallbacks.values())material.dispose();
   glassFallbacks.clear();glass.length=0;
  }
 };
}
