import * as T from 'three';

let definitions;
const variants=new WeakMap();
const thresholds={'taxi-sedan':38,motorcycle:34,'plastic-stacking-chair':24,'patio-umbrella':34};

export function preloadDistanceLods(){
 if(typeof document==='undefined')return Promise.resolve(null);
 return definitions??=fetch('data/vehicle-prop-lod.json',{signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).catch(()=>null);
}

export async function registerDistanceLod(name,asset){
 if(!thresholds[name])return asset;
 const spec=(await preloadDistanceLods())?.[name];
 if(!spec||typeof spec.data!=='string')return asset;
 let meshes=[];
 asset.scene.traverse(o=>{if(o.isMesh)meshes.push(o);});
 if(meshes.length!==1)return asset;
 const {geometry:g}=meshes[0];
 if(variants.has(g)||g.attributes.position.count!==spec.vertexCount||g.index?.count!==spec.indexCount||g.groups.length)return asset;
 let signature=2166136261;
 for(const v of g.index.array)signature=Math.imul(signature^v,16777619);
 if((signature>>>0)!==spec.signature)return asset;
 try{
  const raw=atob(spec.data);
  if(raw.length%6||!raw.length||raw.length>=g.index.count*2)return asset;
  const index=new Uint16Array(raw.length/2);
  for(let i=0;i<index.length;i++){
   const k=i*2,v=raw.charCodeAt(k)|(raw.charCodeAt(k+1)<<8);
   if(v>=spec.vertexCount)return asset;
   index[i]=v;
  }
  if(!g.boundingSphere)g.computeBoundingSphere();
  const low=new T.BufferGeometry();
  for(const [key,a] of Object.entries(g.attributes))low.setAttribute(key,a);
  low.setIndex(new T.BufferAttribute(index,1));low.boundingSphere=g.boundingSphere.clone();
  variants.set(g,{low,distance:thresholds[name]});
 }catch{/* Original meshes remain available on a malformed or missing manifest. */}
 return asset;
}

export function createDistanceLods(root){
 const entries=[];
 root.traverse(mesh=>{
  const variant=variants.get(mesh.geometry);
  if(variant)entries.push({mesh,high:mesh.geometry,...variant});
 });
 const center=new T.Vector3(),changed=[];
 function visible(mesh){
  for(let p=mesh;p;p=p.parent)if(!p.visible)return false;
  return true;
 }
 return {
  apply(camera,enabled){
   if(!enabled)return;
   for(const e of entries){
    if(!visible(e.mesh))continue;
    e.mesh.updateWorldMatrix(true,false);
    center.copy(e.high.boundingSphere.center).applyMatrix4(e.mesh.matrixWorld);
    if(center.distanceToSquared(camera.position)<=e.distance*e.distance)continue;
    e.mesh.geometry=e.low;changed.push(e);
   }
  },
  restore(){
   for(const {mesh,high} of changed)mesh.geometry=high;
   changed.length=0;
  }
 };
}
