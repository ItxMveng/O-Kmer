import * as T from 'three';
import {insidePolygon} from './world-math.js';
import {pilotRoadside} from './poste-pilot.js';

const ID='583753616';
// Converted from fixed points on Esri z19 (tile mosaic beginning 278921/256515).
// Approximate. Keep the two legible internal walks, short of the road.
// The dark center is not proof of a functioning basin or a monument.
const RING=[-20.2,-65.3];
const SPOKES=[
 [[-20.8,-68.9],[-21.08,-74.7],[-22.1,-80.6]],
 [[-22.9,-63.1],[-28.7,-58.1],[-34.6,-53.3]],
];
const mix=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t];
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const samples=q=>[...q,mix(q[0],q[2],.5),...q.map((p,i)=>mix(p,q[(i+1)%q.length],.5))];

export function planSouthwestWalks(world,areas,protectedSites=[]){
 const area=areas.find(a=>String(a.id)===ID),ring=area?.points;
 if(!ring||ring.length!==15||gap(ring[0],ring.at(-1))>.03)return [];
 const safe=([x,z])=>insidePolygon(x,z,ring)&&!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk&&
  !world.blocked(x,z,.13)&&(!world.surfaceY||world.surfaceY(x,z)-world.groundY(x,z)<.17)&&
  !protectedSites.some(p=>Math.hypot(x-p.x,z-p.z)<2.9);
 const result=[];
 const push=(q,kind)=>{if(samples(q).every(safe))result.push({quad:q,kind});};
 for(const chain of SPOKES)for(let k=1;k<chain.length;k++){
  const a=chain[k-1],b=chain[k],d=gap(a,b),n=Math.ceil(d/.65),nx=-(b[1]-a[1])/d,nz=(b[0]-a[0])/d;
  const at=(t,s)=>{const [x,z]=mix(a,b,t);return [x+nx*s,z+nz*s];};
  for(let i=0;i<n;i++)push([at(i/n,.52),at((i+1)/n,.52),at((i+1)/n,-.52),at(i/n,-.52)],'sentier');
 }
 const at=(i,r)=>[RING[0]+Math.cos(i*Math.PI/12)*r,RING[1]+Math.sin(i*Math.PI/12)*r];
 for(let i=0;i<24;i++)push([at(i,3.8),at(i+1,3.8),at(i+1,2.77),at(i,2.77)],'anneau');
 return result;
}

export function addSouthwestWalks(scene,world,areas,protectedSites,enabled=true){
 if(!enabled)return [];
 const plan=planSouthwestWalks(world,areas,protectedSites);if(!plan.length)return plan;
 const tri=plan.flatMap(({quad:[a,b,c,d]})=>[[a,b,c],[a,c,d]]);
 const g=world.drapedGeometry(tri,.147,1.3);
 if(g){
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:'#aaa18c',side:T.DoubleSide,roughness:.99}));
  mesh.name='Îlot sud-ouest : noyau circulaire et deux allées';mesh.receiveShadow=true;scene.add(mesh);
 }
 return plan;
}

export function southwestWalksCamera(world){
 const q=pilotRoadside(world,[-44,-18],{maxDistance:20})??pilotRoadside(world,[-52,-23],{maxDistance:25});
 return q?{x:q.x,z:q.z,eye:9.2,targetX:-24,targetZ:-60,rise:.2,fov:50}:null;
}
