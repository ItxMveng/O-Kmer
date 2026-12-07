import * as T from 'three';

export const GARDEN_CENTER=Object.freeze([-4,-85]);
const BANKS=Object.freeze([[.05,1.08],[1.30,2.52],[2.77,3.83],[4.11,5.08],[5.29,6.12]]);
const PALM_POCKETS=Object.freeze([[22,-77],[-19,-72],[-9,-106],[13,-105]]);
const COLOR=new T.Color(),matrix=new T.Matrix4(),scale=new T.Vector3();
const noise=(i,j=0)=>((Math.sin(i*42.77+j*75.19)*17235.88)%1+1)%1;
export function withinPosteGarden(x,z,padding=0){
 return ((x-GARDEN_CENTER[0])/(28+padding))**2+((z-GARDEN_CENTER[1])/(32+padding))**2<=1;
}
const near=(x,z,p,gap)=>Math.hypot(x-p.x,z-p.z)<gap;
const circle=(x,z,r)=>[[x,z],...Array.from({length:8},(_,i)=>[x+Math.cos(i*Math.PI/4)*r,z+Math.sin(i*Math.PI/4)*r])];
export function planPosteGarden(world,protectedSites=[]){
 const clear=(x,z,r)=>circle(x,z,r).every(([px,pz])=>withinPosteGarden(px,pz,2)&&
  !world.roadSurfaceAt(px,pz)&&!world.surfaceAt?.(px,pz)?.sidewalk&&!world.blocked(px,pz,.18))&&
  !protectedSites.some(p=>near(x,z,p,r+2));
 const palms=[];
 for(const [i,[tx,tz]] of PALM_POCKETS.entries()){
  const choices=[[tx,tz],...[1.5,3.0,5].flatMap(d=>Array.from({length:8},(_,j)=>[tx+d*Math.cos(j*Math.PI/4),tz+d*Math.sin(j*Math.PI/4)]))];
  const found=choices.find(([x,z])=>clear(x,z,.85)&&!palms.some(p=>near(x,z,p,8)));
  if(found)palms.push({x:found[0],z:found[1],size:i===0?1.38:.77+.12*i,seed:i});
 }
 const shrubs=[];
 for(const [b,[a,e]] of BANKS.entries()){
  const n=Math.ceil((e-a)*29/1.48);
  for(let i=0;i<=n;i++){
   const j=b*89+i,angle=a+(e-a)*i/n;
   const x=GARDEN_CENTER[0]+(24.4+noise(j)*.8)*Math.cos(angle);
   const z=GARDEN_CENTER[1]+(28.3+noise(j,1)*.8)*Math.sin(angle);
   if(clear(x,z,.76)&&!palms.some(p=>near(x,z,p,1.8)))shrubs.push({x,z,seed:j});
  }
 }
 const tufts=[];
 for(let i=0;i<36;i++){
  const a=i*2.39996,r=.26+.68*noise(i,5);
  const x=GARDEN_CENTER[0]+23*r*Math.cos(a),z=GARDEN_CENTER[1]+27*r*Math.sin(a);
  if(clear(x,z,.42)&&!palms.some(p=>near(x,z,p,1.65))&&!shrubs.some(p=>near(x,z,p,1.2)))tufts.push({x,z,seed:i});
 }
 return {palms,shrubs,tufts};
}

function paintInstances(group,geometry,list,palette,world,sizes,yOffset=0){
 if(!list.length){geometry.dispose();return;}
 const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:'#fff',roughness:.92}),list.length);
 list.forEach(({x,z,seed},i)=>{
  const [sx,sy,sz]=sizes(seed);
  matrix.makeRotationY(seed*2.39996).scale(scale.set(sx,sy,sz));
  matrix.setPosition(x,world.groundY(x,z)+yOffset+sy*.57,z);
  batch.setMatrixAt(i,matrix);
  batch.setColorAt(i,COLOR.set(palette[Math.floor(noise(seed,6)*palette.length)]));
 });
 batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true;
 batch.receiveShadow=true;batch.computeBoundingSphere();group.add(batch);
}
function makePalm(root,p,world){
 const crown=new T.Group();
 crown.position.set(p.x,world.groundY(p.x,p.z)+.08,p.z);
 crown.scale.setScalar(p.size);crown.rotation.y=p.seed*1.52;
 root.add(crown);
 const bark=new T.MeshStandardMaterial({color:'#8d735e',roughness:1}),ring=new T.MeshStandardMaterial({color:'#645245',roughness:1});
 const trunk=new T.Mesh(new T.CylinderGeometry(.13,.25,7.8,11),bark);
 trunk.position.set(.19,3.88,0);trunk.rotation.z=-.048;trunk.castShadow=true;crown.add(trunk);
 const collarGeo=new T.CylinderGeometry(.17,.18,.04,10);
 for(let j=0;j<11;j++){const o=new T.Mesh(collarGeo,ring);o.position.set(.05+j*.025,1.2+j*.55,0);crown.add(o);}
 const all=[[],[],[]];
 for(let f=0;f<21;f++){
  const angle=f*2.39996,dx=Math.cos(angle),dz=Math.sin(angle),length=2.7+noise(f)*1.24;
  const point=(t,off)=>[.38+dx*length*t-dz*off,7.7+(1.8-f%5*.42)*Math.sin(Math.PI*t)-(1.2+.65*noise(f,4))*t*t,dz*length*t+dx*off];
  for(let j=1;j<=16;j++){
   const a=(j-1)/17,b=j/17,c=Math.min(1,b+.14);
   const width=.63*Math.pow(Math.sin(Math.PI*b),.82);
   for(const side of [-1,1])all[f%all.length].push(...point(a,0),...point(b,0),...point(c,side*width));
  }
 }
 for(const [i,vertices] of all.entries()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color:['#3e5b29','#597434','#6c8139'][i],side:T.DoubleSide,roughness:.91}));o.castShadow=true;crown.add(o);
 }
}
export function addPosteGarden(group,world,protectedSites){
 const plan=planPosteGarden(world,protectedSites);
 paintInstances(group,new T.IcosahedronGeometry(1,1),plan.shrubs,['#45572f','#526235','#5d703a','#666e3a'],world,
  i=>[.73+noise(i)*.21,.38+noise(i,2)*.28,.63+noise(i,4)*.15],.04);
 paintInstances(group,new T.IcosahedronGeometry(1,0),plan.tufts,['#526138','#6d753b','#758347','#54643c'],world,
  i=>[.33+noise(i)*.15,.17+noise(i,2)*.2,.30+noise(i,4)*.17],.04);
 plan.palms.forEach(p=>makePalm(group,p,world));
 return plan;
}
