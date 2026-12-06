import * as T from 'three';
import {clone} from './vendor/utils/SkeletonUtils.js';
import {spatialOrder} from './sector-distribution.js';
// Local bounded wandering; experimental procedural joint animation.
export function addNeighborhoodAnimals(scene,world,entries,sites=[],occupied=[]){
 const assets=entries.filter(e=>e.role==='animal'&&e.asset), animals=[];
 if(!assets.length)return {animals,update(){}};
 const candidates=spatialOrder(world.roadSegments.filter(r=>r.width<8),r=>[(r.a[0]+r.b[0])/2,(r.a[1]+r.b[1])/2],{cell:200});
 for(const [i,r] of candidates.entries()){
  if(animals.length>=36)break;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],l=Math.hypot(dx,dz);if(l<8)continue;
  const side=i%2?1:-1,d=r.width/2+4+(i%3),x=(r.a[0]+r.b[0])/2+dz/l*d*side,z=(r.a[1]+r.b[1])/2-dx/l*d*side;
  if(Math.abs(x)>600||Math.abs(z)>600||world.blocked(x,z,1)||world.roadSurfaceAt(x,z)||world.surfaceAt?.(x,z)?.sidewalk||[...sites,...occupied,...animals].some(p=>Math.hypot(x-p.x,z-p.z)<(p.radius||2)+1))continue;
  const e=assets[animals.length%assets.length],model=clone(e.asset.scene),g=new T.Group();g.add(model);g.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3());if(!Number.isFinite(s.y)||s.y<=0)continue;model.scale.multiplyScalar(e.height/s.y);g.updateMatrixWorld(true);const q=new T.Box3().setFromObject(g),c=q.getCenter(new T.Vector3());model.position.sub(new T.Vector3(c.x,q.min.y,c.z));g.position.set(x,world.surfaceY(x,z),z);g.rotation.y=i*2.399;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(g);const bones=[];g.traverse(o=>{if(o.isBone&&/ (L|R) (Thigh|UpperArm|Calf|Forearm)$| (Neck|Head|Tail)$/.test(o.name))bones.push({bone:o,rest:o.quaternion.clone()});});animals.push({x,z,g,assetId:e.id,bones,homeX:x,homeZ:z,phase:i*1.7,timer:1+i%4,target:null});
 }
 const clear=(x,z,a)=>Math.hypot(x-a.homeX,z-a.homeZ)<8&&!world.blocked(x,z,.45)&&!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk&&![...sites,...occupied].some(p=>Math.hypot(x-p.x,z-p.z)<(p.radius||2)+.5)&&!animals.some(b=>b!==a&&Math.hypot(x-b.x,z-b.z)<.65);
 return {animals,update(pos,range,dt=0,paused=false){for(const a of animals){a.g.visible=a.g.position.distanceTo(pos)<Math.min(65,range);if(paused||!a.g.visible||dt<=0)continue;const bird=/Sparrow/.test(a.assetId),dog=/Dog/.test(a.assetId);a.phase+=dt;a.timer-=dt;if(a.timer<=0){a.timer=2+Math.random()*5;const angle=Math.random()*Math.PI*2,r=2+Math.random()*4,x=a.homeX+Math.cos(angle)*r,z=a.homeZ+Math.sin(angle)*r;a.target=clear(x,z,a)?{x,z}:null;}let moving=false;if(a.target){const dx=a.target.x-a.x,dz=a.target.z-a.z,d=Math.hypot(dx,dz);if(d<.15)a.target=null;else{const step=Math.min(d,dt*(dog?1.15:bird?1.4:.38)),x=a.x+dx/d*step,z=a.z+dz/d*step;if(clear(x,z,a)){a.x=x;a.z=z;a.g.rotation.y=Math.atan2(dx,dz);moving=true;}else a.target=null;}}a.g.position.set(a.x,world.surfaceY(a.x,a.z)+(bird&&moving?.6+.15*Math.sin(a.phase*4):0),a.z);for(const {bone,rest} of a.bones){const side=bone.name.includes(' L ')?1:-1;let angle=0;if(/Thigh|UpperArm|Calf|Forearm/.test(bone.name)&&moving)angle=Math.sin(a.phase*(bird?18:dog?8:11))*side*.25;else if(/Neck|Head/.test(bone.name)&&!moving&&!dog)angle=Math.max(0,Math.sin(a.phase*3))*.22;else if(/Tail/.test(bone.name)&&dog)angle=Math.sin(a.phase*5)*.24;bone.quaternion.copy(rest).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle));}}}};
}
