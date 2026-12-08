import * as T from 'three';

// Three silhouettes visible on the frontage photo. Shapes are modeled, not a botanical ID.
export const MOULIN_POTS=Object.freeze([
 {form:'cycad',round:true,h:.39,rx:.37,rz:.35},
 {form:'palm',round:false,h:.47,rx:.41,rz:.34},
 {form:'palm',round:false,h:.45,rx:.40,rz:.33},
 {form:'cycad',round:true,h:.43,rx:.34,rz:.32},
 {form:'shrub',round:false,h:.40,rx:.37,rz:.34},
 {form:'shrub',round:true,h:.32,rx:.30,rz:.28}
].map(Object.freeze));

const tri=(out,a,b,c)=>out.push(...a,...b,...c);
const tau=Math.PI*2;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const step=(p,a,l,y=0)=>[p[0]+Math.cos(a)*l,p[1]+y,p[2]+Math.sin(a)*l];

function blade(out,a,b,angle,w,fold){
 const m=mix(a,b,.46),l=step(m,angle+Math.PI/2,w),r=step(m,angle-Math.PI/2,w);
 const ridge=[m[0],m[1]+fold,m[2]];
 tri(out,a,l,ridge);tri(out,a,ridge,r);tri(out,ridge,l,b);tri(out,ridge,b,r);
}

function frond(out,start,angle,reach,rise,drop,width,teeth,tone){
 const pt=t=>step(start,angle,reach*t,rise*Math.sin(Math.PI*t*.83)-drop*t*t);
 let last=pt(0);
 for(let j=1;j<=teeth;j++){
  const t=j/(teeth+1),p=pt(t);
  blade(out[tone],last,p,angle,.007,.004);
  for(const side of [-1,1]){
   const fan=angle+side*(1.01-.44*t),len=width*Math.pow(Math.sin(Math.PI*t),.77);
   const tip=step(p,fan,len,-len*(.35+.31*t));
   blade(out[(tone+(j%4===0?1:0))%3],p,tip,fan,len*.19,.009);
  }
  last=p;
 }
 blade(out[tone],last,pt(1),angle,.018,.012);
}

export function moulinFoliage(form,index=0){
 const out=[[],[],[]],seed=index*.731;
 if(form==='shrub'){
  for(let j=0;j<68;j++){
   const yaw=j*2.39996+seed,l=.08+.27*((j*13%29)/28);
   const y=.20+.54*((j*11%31)/30),r=l*(1-(y-.2)*.80);
   const branch=step([0,0,0],yaw,r,y);
   blade(out[0],[0,0,0],branch,yaw,.009,.005);
   const leafAngle=yaw+(j%3-1)*.84;
   const tip=step(branch,leafAngle,.12+(j%5)*.021,(j%4-1.6)*.035);
   blade(out[j%3],branch,tip,leafAngle,.042+(j%3)*.008,.015);
  }
 }else{
  const palm=form==='palm';
  const clusters=palm?[[-.17,.23,.02],[.15,.25,-.07],[.01,.04,.16]]:[[0,.06,0]];
  clusters.forEach((start,k)=>{
   const angleStem=Math.atan2(start[2],start[0]);
   for(const a of [angleStem,angleStem+Math.PI/2])blade(out[0],[start[0]*.37,-.012,start[2]*.37],start,a,.017,.007);
   const count=palm?(k===2?4:7):13;
   for(let j=0;j<count;j++){
    const angle=j*(tau/count)+seed+k*.83;
    const spread=(j*7%11)/10;
    const reach=palm ? .35+spread*.18 : .37+spread*.21;
    const rise=palm ? (k===2 ? .37 : .52)+spread*.26 : .27+spread*.16;
    frond(out,start,angle,reach,rise,palm ? .31 : .24,palm ? .23 : .17,palm ? 9 : 10,(j+k)%3);
   }
  });
 }
 return out;
}

function potParts({round,h,rx,rz}){
 const count=round?14:4,shell=[],rim=[],soil=[];
 function ring(y,s){
  return Array.from({length:count},(_,i)=>{
   const a=tau*i/count+(round?0:Math.PI/4),scale=round?s:s*Math.SQRT2;
   return [Math.cos(a)*rx*scale,y,Math.sin(a)*rz*scale];
  });
 }
 function join(out,a,b){
  for(let i=0;i<count;i++){
   const j=(i+1)%count;
   tri(out,a[i],b[i],b[j]);tri(out,a[i],b[j],a[j]);
  }
 }
 const base=ring(.007,.75),outer=ring(h-.043,1),lip=ring(h,1.02),inner=ring(h,.91),earth=ring(h-.032,.86);
 join(shell,base,outer);join(rim,outer,lip);join(rim,lip,inner);join(shell,inner,earth);
 for(let i=0;i<count;i++)tri(soil,[0,h-.032,0],earth[(i+1)%count],earth[i]);
 return [shell,rim,soil];
}

const LEAVES={
 cycad:['#264d2b','#3e7137','#5c833c'],
 palm:['#4c6e2d','#718e3c','#9ba94e'],
 shrub:['#31532e','#597438','#84964c']
};

export function addMoulinPlant(g,mat,x,y,d,index){
 const p=MOULIN_POTS[index],assembly=new T.Group();
 assembly.position.set(x,y+.008,d);g.add(assembly);
 const add=(v,m,up=0)=>{
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,m);mesh.position.y=up;mesh.receiveShadow=true;mesh.castShadow=true;assembly.add(mesh);
 };
 potParts(p).forEach((v,k)=>add(v,mat(k===2?'#463829':k===1?'#504639':p.round?'#4a443d':'#3e3a34')));
 moulinFoliage(p.form,index).forEach((v,k)=>add(v,mat(LEAVES[p.form][k]),p.h-.029));
 return p.form;
}
