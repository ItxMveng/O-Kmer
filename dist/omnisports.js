import * as T from 'three';

// OSM 496137255 covers the whole compound. Use the centre of football
// pitch 778649537, with a 5 m west offset to leave the NE service lane clear.
export function addOmnisports(scene,world,places){
 const site=places.find(p=>p.id==='way-496137255');
 if(!site)return;
 const x=site.point[0]+10,z=site.point[1]-4,y=world.surfaceY(x,z);
 const parts=[],dummy=new T.Object3D();
 function panel(a,b,c,w,h,d,color,yaw=0,tilt=0){
  dummy.position.set(a,b,c);
  dummy.rotation.set(tilt,yaw,0,'YXZ');
  dummy.scale.set(w,h,d);dummy.updateMatrix();
  parts.push([dummy.matrix.clone(),new T.Color(color)]);
 }
 const concrete='#e1d6be',steel='#686d71',dark='#343c42';
 const colors=['#267650','#a83730','#eab740'];
 const n=96,step=Math.PI*2/n;
 for(let i=0;i<n;i++){
  const t=i*step,s=Math.sin(t),c=Math.cos(t);
  const a=65*s,b=98*c;
  const angle=Math.atan2(98*s,65*c),u=Math.sin(angle),v=Math.cos(angle);
  const w=Math.hypot(65*c,98*s)*step+.1;
  const main=s<-.8,top=main?21:15;
  function bay(r,h,width,height,depth,color,tilt){
   panel(a+r*u,h,b+r*v,width,height,depth,color,angle,tilt);
  }
  bay(-3,top/2-3,w,top+6,5,dark);
  bay(0,top/2-3,.65,top+6,1.3,concrete);
  bay(-.4,4,w,.7,1.4,concrete);
  bay(-.4,top-1,w,1.4,1.4,concrete);
  bay(-.4,top-3,w,2,1,colors[Math.floor(i/4)%3]);
  for(let k=0;k<8;k++)bay(-5-2*k,top-2-k*1.5,w,1.6,2.1,colors[Math.floor(i/8)%3]);
  // The canopy underside is visible from the street on the stadium loop.
  const shade=colors[Math.floor(i/3)%3];
  bay(1.7,top-.24,w+.18,.18,4.7,shade,-.12);
  bay(4,top+.02,w+.19,.42,.19,concrete);
  bay(.42,top-2,.27,3.5,.4,steel);
  for(const h of [4.6,5.1,5.6])bay(.52,h,w,.067,.095,steel);
  for(const k of [-1,0,1])panel(a+.51*u+k*w*v/3,5.05,b+.51*v-k*w*u/3,.064,1.24,.064,steel,angle);
  if(main){
   bay(-8,top+3,w+.6,.65,22,'#eee9df',.12);
   bay(0,top+1,.5,4,.65,steel);
   bay(-8,top+2.55,.3,.45,22,steel,.12);
  }
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const a=43*sx,b=63*sz,angle=Math.atan2(-a,-b);
  for(const u of [-1,1])for(const v of [-1,1])panel(a+u,24,b+v,.32,48,.32,steel);
  for(let h=3;h<48;h+=4)panel(a,h,b,2.5,.25,2.5,steel);
  panel(a,49,b,12,6,.65,dark,angle);
  for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
   panel(a+i*1.26*Math.cos(angle)+.48*Math.sin(angle),49+j*1.75,
    b-i*1.26*Math.sin(angle)+.48*Math.cos(angle),.94,1.23,.25,'#efe9ce',angle);
  }
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.88}),parts.length);
 parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
 mesh.name=site.tags.name;mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.castShadow=true;
 scene.add(mesh);
 world.stadiumCentre=[x,z];
 const previous=world.blocked;
 world.blocked=(px,pz,r=.35)=>Math.hypot((px-x)/(66+r),(pz-z)/(99+r))<=1||previous(px,pz,r);
 return mesh;
}
