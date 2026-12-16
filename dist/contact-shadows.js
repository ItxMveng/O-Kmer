import * as T from 'three';

// One draw for the nearby contact shadows, including on devices where the
// directional shadow map is disabled. Vehicles already carry a slope rotation.
export function createContactShadows(scene){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32);
 for(const [at,a] of [[0,.58],[.28,.48],[.66,.19],[1,0]])fade.addColorStop(at,'rgba(24,16,12,'+a+')');
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,
  depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const batch=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),material,180);
 batch.name='Ombres de contact';batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
 batch.frustumCulled=false;batch.count=0;scene.add(batch);
 const pose=new T.Object3D();
 function place(g,w,d,view,vehicle=false,offset=vehicle?-.018:.026){
  if(!g?.visible||batch.count>=batch.instanceMatrix.count||g.position.distanceToSquared(view)>90*90)return;
  pose.position.copy(g.position);
  pose.position.y+=offset;
  if(vehicle)pose.quaternion.copy(g.quaternion);
  else pose.rotation.set(0,g.rotation.y,0);
  pose.scale.set(w,1,d);pose.updateMatrix();
  batch.setMatrixAt(batch.count++,pose.matrix);
 }
 return (residents,player,view)=>{
  batch.count=0;
  place(player,1.08,.82,view);
  for(const p of residents.people)place(p.g,.95,.75,view);
  for(const {g} of residents.traffic.agents){
   if(g.userData.bike)place(g,2.52,1,view,true);
   else place(g,5.55,2.78,view,true);
  }
  // Residents sit 15 mm above grade. Keep their contact on top of the
  // 21 mm plaza finish, including when a parked car becomes the player's.
  for(const g of residents.cars)place(g,6.1,3.05,view,true,.018);
  for(const g of residents.motorcycles)place(g,2.55,1.08,view,true,.018);
  batch.instanceMatrix.needsUpdate=true;
 };
}
