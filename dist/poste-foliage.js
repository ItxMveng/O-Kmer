import * as T from 'three';

const TAU=Math.PI*2;
const rnd=(a,b=0)=>((Math.sin(a*153.31+b*71.97)*43147.362)%1+1)%1;
const colors=['#29371c','#3e4e25','#536636','#60743b','#718344'].map(c=>new T.Color(c));
const leavesMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96});
const barkMat=new T.MeshStandardMaterial({color:'#695540',roughness:1});

function newLeafBatch(){
 const vertices=[],rgb=[];
 function tri(a,b,c,shade){vertices.push(...a,...b,...c);for(let n=0;n<3;n++)rgb.push(shade.r,shade.g,shade.b);}
 return {
  leaf(x,y,z,length,width,yaw,tilt,shade){
   const dx=Math.cos(yaw),dz=Math.sin(yaw);
   const base=[x-dx*length*.53,y-tilt*.35,z-dz*length*.53];
   const tip=[x+dx*length*.56,y+tilt*.65,z+dz*length*.56];
   const left=[x-dz*width*.5,y-.018,z+dx*width*.5],right=[x+dz*width*.5,y-.018,z-dx*width*.5];
   const rib=[x+dx*length*.08,y+width*.24,z+dz*length*.08];
   tri(base,left,rib,shade);tri(left,tip,rib,shade);
   tri(base,rib,right,shade);tri(right,rib,tip,shade);
  },
  mesh(){
   if(!vertices.length)return null;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.computeVertexNormals();
   const mesh=new T.Mesh(g,leavesMat);mesh.receiveShadow=true;return mesh;
  }
 };
}
function bark(group,from,to,bottom,top){
 const a=new T.Vector3(...from),b=new T.Vector3(...to),dir=b.clone().sub(a);
 const o=new T.Mesh(new T.CylinderGeometry(top,bottom,dir.length(),6),barkMat);
 o.position.copy(a).lerp(b,.5);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
 o.castShadow=true;group.add(o);
}
export function growPosteFoliage(group,world,plan){
 const hedge=newLeafBatch(),ground=newLeafBatch(),canopies=newLeafBatch();
 for(const p of plan.shrubs){
  const base=world.groundY(p.x,p.z)+.09,s=p.seed+1;
  for(let n=0;n<104;n++){
   const k=s*123+n,a=rnd(k,2)*TAU,r=Math.sqrt(rnd(k,7))*(.51+.16*rnd(s,10));
   const stem=.24+.50*rnd(k,4);
   const y=base+.12+stem*(.72+.28*Math.sin(n*2.39));
   const tint=colors[Math.min(4,Math.floor(rnd(k,8)*4+y%1*.65))];
   hedge.leaf(p.x+Math.cos(a)*r,y,p.z+Math.sin(a)*r,.16+rnd(k,3)*.17,.071+rnd(k,5)*.084,a+1.6,.02+rnd(k,6)*.16,tint);
  }
 }
 for(const p of plan.tufts){
  const base=world.groundY(p.x,p.z)+.13;
  for(let j=0;j<21;j++){
   const k=p.seed*68+j,a=rnd(k)*TAU,r=rnd(k,1)*.34;
   ground.leaf(p.x+Math.sin(a)*r,base+.09+rnd(k,9)*.13,p.z+Math.cos(a)*r,.19,.035,a,.22,colors[2+j%3]);
  }
 }
 for(const [i,p] of plan.trees.entries()){
  const x=p.x,z=p.z,y=world.groundY(x,z),h=p.size;
  const trunk=[x+.25,y+h*.68,z+.17];
  bark(group,[x,y,z],trunk,.28,.10);
  for(let j=0;j<9;j++){
   const d=j*2.39996+i,s=i*53+j,reach=h*(.20+rnd(s,4)*.24);
   const end=[x+Math.cos(d)*reach,y+h*(.68+rnd(s,6)*.28),z+Math.sin(d)*reach];
   bark(group,[x+.22,y+h*(.46+j%3*.083),z+.11],end,.115,.027);
   const spread=1.0+rnd(s,8)*.70;
   for(let n=0;n<230;n++){
    const k=s*229+n,a=rnd(k,11)*TAU,r=Math.sqrt(rnd(k,12))*spread;
    const dy=(rnd(k,13)-.5)*2.1*Math.sqrt(Math.max(.12,1-r/spread));
    canopies.leaf(end[0]+Math.cos(a)*r,end[1]+dy,end[2]+Math.sin(a)*r,.22+rnd(k,14)*.29,.115+rnd(k,15)*.15,a,rnd(k,16)*.32-.12,colors[Math.floor(rnd(k,17)*5)]);
   }
  }
 }
 for(const [batch,shadow] of [[hedge,false],[ground,false],[canopies,true]]){
  const mesh=batch.mesh();
  if(mesh){mesh.castShadow=shadow;group.add(mesh);}
 }
}
