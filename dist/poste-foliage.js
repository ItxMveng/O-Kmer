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
   const tint=colors[Math.min(4,Math.floor(rnd(k,8)*4+(y-Math.floor(y))*.65))];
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

// SNI silhouettes: clusters follow crooked branches up a narrow crown, while
// fronds are swept ribbons of individual leaflets, not spherical meshes.
export function growSniCanopy(group,world,trees){
 const crown=newLeafBatch(),deep=['#213423','#30452a','#3e5532','#50643a','#617345'].map(c=>new T.Color(c));
 for(const [i,p] of trees.entries()){
  const {x,z,size:h,kind}=p,y=world.surfaceY(x,z),s=i*739+31;
  if(kind==='palm'){
   const top=[x+.44,y+h,z-.21],mid=[x+.10,y+h*.54,z-.09];
   bark(group,[x,y,z],mid,.25,.16);bark(group,mid,top,.16,.12);
   for(let j=0;j<13;j++){
    const a=TAU*(j/13)+rnd(s,j)*.21,dx=Math.cos(a),dz=Math.sin(a),l=2.3+rnd(j,s)*1.5;
    const at=t=>[top[0]+dx*t*l,y+h+Math.sin(t*Math.PI)*(.38+(j%4)*.17)-t*t*(.3+(j%3)*.65),top[2]+dz*t*l];
    for(let n=0;n<18;n++){
     const t=(n+.5)/18,[u,v,w]=at(t),width=.14+.74*Math.sin(t*Math.PI)*(.75+(j%3)*.1);
     if(n%3===0)bark(group,at(n/18),at(Math.min(1,(n+3)/18)),.025*(1-t)+.008,.009);
     for(const side of [-1,1])crown.leaf(u-dz*width*.36*side,v-width*.25,w+dx*width*.36*side,width,.105*(1-.38*t),a+side*1.03,-.20,deep[(n+j)%5]);
    }
   }
   continue;
  }
  const slim=kind==='upright',radius=slim ? .21 : .41;
  const trunk=[x-.30,y+h*.82,z+.14];bark(group,[x,y,z],trunk,radius,.06);
  for(let j=0;j<19;j++){
   const k=s+j*17,t=j/19,a=j*2.39996+rnd(k,2)*.29,span=(slim ? 2.45 : 8.15)*Math.sin(Math.PI*(.17+.77*t))*(.55+rnd(k,3)*.45);
   const from=[x-.30*t,y+h*(.32+.51*t),z+.14*t];
   const end=[x+Math.cos(a)*span,y+h*(.39+.61*t)+rnd(k,8)*.9,z+Math.sin(a)*span];
   bark(group,from,end,radius*(.40-.26*t),.022);
   for(let n=0;n<(slim?148:218);n++){
    const m=k*151+n,u=rnd(m,4)*TAU,d=Math.sqrt(rnd(m,7)),r=(slim?1.20:2.55)*d;
    const part=.52+.53*rnd(m,6);
    crown.leaf(from[0]+(end[0]-from[0])*part+Math.cos(u)*r,end[1]+(rnd(m,12)-.5)*(slim?2.45:4.20)*(1-d*.68),from[2]+(end[2]-from[2])*part+Math.sin(u)*r,.24+rnd(m,2)*.40,.11+rnd(m,5)*.24,u,rnd(m,9)*.35-.13,deep[Math.floor(rnd(m,3)*(slim?5:4))]);
   }
  }
 }
 const mesh=crown.mesh();if(mesh){mesh.castShadow=true;group.add(mesh);}
}
