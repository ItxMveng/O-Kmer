// These articulated roots have no external bone consumers. Physics uses
// the root position, never a hidden joint's world transform.
export function skipHiddenPose(root){
 const update=root.updateMatrixWorld;
 if(!update||root.updateMatrixWorld.name==='visiblePose')return;
 root.updateMatrixWorld=function visiblePose(force){
  if(this.visible)update.call(this,force);
 };
}

// City chunks contain baked, static meshes in sector coordinates. A flat
// bounding box rejects long streets that the default sphere keeps behind us.
export function staticStreets(T,chunks){
 const boxes=[],cameraMatrix=new T.Matrix4(),last=new T.Matrix4(),frustum=new T.Frustum();
 for(const chunk of chunks.values()){
  const {group}=chunk;
  const bounds=new T.Box3();
  for(const mesh of group.children){
   if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh){bounds.makeEmpty();break;}
   if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
   mesh.updateMatrix();
   bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix));
  }
  if(bounds.isEmpty())continue;
  boxes.push({chunk,bounds:bounds.expandByScalar(.5)});
 }
 let enabled=false;
 return (camera,active)=>{
  if(!active){
   if(enabled)for(const {chunk} of boxes){
    chunk.inView=true;chunk.group.visible=chunk.inRange!==false;
   }
   enabled=false;return;
  }
  camera.updateMatrixWorld();
  cameraMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(enabled&&last.equals(cameraMatrix))return;
  enabled=true;last.copy(cameraMatrix);frustum.setFromProjectionMatrix(cameraMatrix);
  for(const {chunk,bounds} of boxes){
   chunk.inView=frustum.intersectsBox(bounds);
   chunk.group.visible=chunk.inRange!==false&&chunk.inView;
  }
 };
}
