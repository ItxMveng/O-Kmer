import * as T from 'three';
import {pilotRoadside} from './poste-pilot.js';
import {addPosteGarden} from './poste-garden.js';

export const POSTE_VIEW = Object.freeze({x:65,z:-102,eye:1.75,targetX:-132,targetZ:-126,rise:15,fov:47});
// Pivot from the same ground point. The reference photographs cover the
// same intersection, but their exact camera positions were not surveyed.
export const POSTE_RIGHT_VIEW = Object.freeze({...POSTE_VIEW,targetX:-144,targetZ:-249,rise:11,fov:50});
export const POSTE_STREET_VIEW = Object.freeze({x:74,z:-113,eye:1.78,targetX:-120,targetZ:-164,rise:7,fov:44});

// Photo reference is directional, not a surveyed pose. These details are
// stylized, and the OSM road and building footprints remain untouched.
export const CAMTEL_TOWER = '192838342';
export const POSTE_ART = Object.freeze({
  center:[-4,-85], curb:'#d4c8b3', redPaver:'#a44c3d', lawn:'#627335',
  palm:[[16,-73],[-23,-73],[18,-103]],
  stoppingPoints:[[49,-118],[-47,-86],[-9,-33]]
});

function oval(rx,rz,n=40) {
  return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [POSTE_ART.center[0]+rx*Math.cos(a),POSTE_ART.center[1]+rz*Math.sin(a)];});
}
export function islandTriangles(inner,outer=[]) {
  if(!outer.length)return inner.map((p,i)=>[POSTE_ART.center,p,inner[(i+1)%inner.length]]);
  return inner.flatMap((p,i)=>{
    const j=(i+1)%inner.length;
    return [[p,outer[i],outer[j]],[p,outer[j],inner[j]]];
  });
}
export function addPosteArt(scene,world,makePerson,{garden=true,protectedSites=[],gardenAreas=[],organic=true}={}) {
  const group=new T.Group();
  scene.add(group);
  const materials=new Map();
  const mat=color=>{
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide}));
    return materials.get(color);
  };
  function layer(triangles,color,height){
    const safe=triangles.filter(t=>[...t,[t.reduce((s,p)=>s+p[0],0)/3,t.reduce((s,p)=>s+p[1],0)/3]]
      .every(([x,z])=>!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.1)));
    const geometry=world.drapedGeometry(safe,height);
    if(geometry){const mesh=new T.Mesh(geometry,mat(color));mesh.receiveShadow=true;group.add(mesh);}
  }
  const grass=oval(28,32), red=oval(29,33), edge=oval(30.2,34.2);
  if(!garden||!gardenAreas.length){
  layer(islandTriangles(grass),garden?'#65723d':POSTE_ART.lawn,garden?.19:.09);
  layer(islandTriangles(grass,red),POSTE_ART.redPaver,garden?.20:.11);
  layer(islandTriangles(red,edge),POSTE_ART.curb,garden?.205:.12);
  }
  const cylinder=new T.CylinderGeometry(.20,.30,1,9);
  function palm(x,z,i){
    if(world.roadSurfaceAt(x,z)||world.blocked(x,z,.5))return;
    const root=new T.Group();root.position.set(x,world.groundY(x,z)+.08,z);root.rotation.y=i*1.1;
    group.add(root);
    const height=i===0?10:7.6-i*.65;
    const trunk=new T.Mesh(cylinder,mat('#927259'));trunk.position.set(.19,height/2,0);trunk.scale.y=height;trunk.rotation.z=-.052;trunk.castShadow=true;root.add(trunk);
    const verts=[];
    for(let f=0;f<11;f++){
      const angle=f*2.39996,dx=Math.cos(angle),dz=Math.sin(angle),length=(i===0?3.6:2.65)+.55*Math.sin(f*91);
      const point=(t,off)=>[.39+dx*length*t-dz*off,height+(1.8-f%4*.52)*Math.sin(Math.PI*t)-.85*t*t,dz*length*t+dx*off];
      for(let j=0;j<12;j++){
        const a=j/12,b=(j+1)/12;
        for(const side of [-1,1]){
          const width=(.16+.38*Math.sin(a*Math.PI))*Math.sin(b*Math.PI)*side;
          verts.push(...point(a,0),...point(b,0),...point(Math.min(1,b+.14),width));
        }
      }
    }
    const leaves=new T.BufferGeometry();leaves.setAttribute('position',new T.Float32BufferAttribute(verts,3));leaves.computeVertexNormals();
    const crown=new T.Mesh(leaves,mat(i===1?'#465b2a':'#536b31'));crown.castShadow=true;root.add(crown);
  }
  const planting=garden?addPosteGarden(group,world,protectedSites,gardenAreas,organic):null;
  if(!garden)POSTE_ART.palm.forEach(([x,z],i)=>palm(x,z,i));
  const people=[],used=[];
  POSTE_ART.stoppingPoints.forEach(([x,z],i)=>{
    for(let j=0;j<3;j++){
      const tx=x+j*1.6,tz=z+(j%2)*.7;
      const occupied=(px,pz)=>used.some(([ux,uz])=>Math.hypot(px-ux,pz-uz)<1);
      const point=world.roadSurfaceAt(tx,tz)||world.blocked(tx,tz,.45)||occupied(tx,tz)?
        pilotRoadside(world,[tx,tz],{blocked:occupied,maxDistance:26}):{x:tx,z:tz};
      if(!point)continue;
      const {x:px,z:pz}=point;
      const p=makePerson(29+i*7+j,{role:j===0?'woman':'man',stationary:true});
      const box=new T.Box3().setFromObject(p.g);
      p.g.position.set(px,world.surfaceY(px,pz)-box.min.y,pz);
      p.g.rotation.y=i*.9+j*.75;
      group.add(p.g);people.push(p);used.push([px,pz]);
    }
  });
  return {planting,count:people.length,update(t){people.forEach((p,i)=>p.animate(t+i*.17,false,i%3===0?'talk':'idle'));}};
}
