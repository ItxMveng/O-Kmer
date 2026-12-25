import * as T from 'three';

// Static vegetation batches are often much larger than the part visible
// from street level. Keep their aggregate bounds for Three's culling, and
// compact the bounded per-instance subset in the exact original order.
export function createInstanceFrustum(root){
 const frustum=new T.Frustum(),projection=new T.Matrix4(),matrix=new T.Matrix4();
 const batches=[],previous=new T.Matrix4();
 let generation=0;
 root.updateWorldMatrix(true,true);
 root.traverse(mesh=>{
  if(!mesh.isInstancedMesh||!mesh.userData.staticPlantBatch||mesh.count<3)return;
  const {geometry,instanceMatrix,count}=mesh;
  if((geometry.index?.count??geometry.attributes.position.count)*count<9000)return;
  if(!geometry.boundingSphere)geometry.computeBoundingSphere();
  if(!mesh.boundingSphere)mesh.computeBoundingSphere();
  const original=instanceMatrix.array.slice(),bounds=[];
  for(let i=0;i<count;i++){
   mesh.getMatrixAt(i,matrix);
   bounds.push(geometry.boundingSphere.clone().applyMatrix4(matrix).applyMatrix4(mesh.matrixWorld));
  }
  instanceMatrix.setUsage(T.DynamicDrawUsage);
  batches.push({mesh,original,bounds,last:[],packed:false});
 });
 function visible(mesh){
  for(let p=mesh;p;p=p.parent)if(!p.visible)return false;
  return true;
 }
 function restore(){
  if(generation)for(const b of batches)b.generation=0;
  generation=0;
  for(const b of batches)if(b.packed){
   b.mesh.instanceMatrix.array.set(b.original);b.mesh.count=b.bounds.length;
   b.mesh.instanceMatrix.needsUpdate=true;b.packed=false;b.last.length=0;
  }
 }
 return {
  update(camera,enabled){
   if(!enabled){restore();return;}
   camera.updateMatrixWorld();
   projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   if(!generation||!previous.equals(projection)){
    previous.copy(projection);generation++;
    frustum.setFromProjectionMatrix(projection);
   }
   for(const b of batches){
    if(b.generation===generation||!visible(b.mesh))continue;
    b.generation=generation;
    if(!frustum.intersectsObject(b.mesh))continue;
    const keep=[];
    for(let i=0;i<b.bounds.length;i++)if(frustum.intersectsSphere(b.bounds[i]))keep.push(i);
    if(keep.length===b.bounds.length){
     if(b.packed){b.mesh.instanceMatrix.array.set(b.original);b.mesh.instanceMatrix.needsUpdate=true;b.mesh.count=b.bounds.length;b.packed=false;}
     continue;
    }
    if(b.packed&&b.last.length===keep.length&&keep.every((v,i)=>v===b.last[i]))continue;
    const a=b.mesh.instanceMatrix.array;
    keep.forEach((v,i)=>a.set(b.original.subarray(v*16,(v+1)*16),i*16));
    b.mesh.count=keep.length;b.mesh.instanceMatrix.needsUpdate=true;b.packed=true;b.last=keep;
   }
  }
 };
}
