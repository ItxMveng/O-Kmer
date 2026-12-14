import * as T from 'three';
import {segmentDistance} from './world-math.js';

// Continuation of the high terrace toward the opening, based on the 2017
// view and the garden outline. This is not a reconstruction of the stairs.
const start=9.55,end=18.40;
const rows=[[[9.89,-3.47],[16.36,-3.58]],[[9.91,3.47],[13.46,3.50],[13.59,6.70]]];
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const width=u=>2.79+.41*Math.max(0,Math.min(1,(u-16)/2.4));

export function planLeclercApproach(world,monument,rail=null){
 if(!monument)return null;
 const clear=(q,r=.055)=>{const [x,z]=monument.point(...q);return !world.roadSurfaceAt(x,z)&&!world.blocked(x,z,r)&&!rail?.blocked(x,z,r);};
 const tiles=[],hedges=[];
 for(let i=0;i<18;i++)for(let j=0;j<12;j++){
  const a=start+(end-start)*i/18,b=start+(end-start)*(i+1)/18;
  const point=(u,k)=>[u,width(u)*(k/6-1)];
  const A=point(a,j),B=point(b,j),C=point(b,j+1),D=point(a,j+1);
  for(const t of [[A,B,C],[A,C,D]]){
   const [q,w,e]=t;
   if([...t,lerp(q,w,.5),lerp(w,e,.5),lerp(e,q,.5),lerp(lerp(q,w,.5),e,1/3)].every(q=>clear(q)))
    tiles.push(t.map(q=>monument.point(...q)));
  }
 }
 for(const row of rows)for(let i=1;i<row.length;i++){
  const a=row[i-1],b=row[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.52);
  for(let j=0;j<n;j++){
   const qa=lerp(a,b,j/n),qb=lerp(a,b,(j+1)/n),m=lerp(qa,qb,.5);
   if([qa,qb,m].every(q=>clear(q,.42)))hedges.push({a:monument.point(...qa),b:monument.point(...qb),seed:hedges.length});
  }
 }
 return {tiles,hedges,blocked:(x,z,r=.35)=>hedges.some(({a,b})=>segmentDistance(x,z,a,b)<r+.33)};
}

export function addLeclercApproach(scene,world,monument,rail,texture){
 const p=planLeclercApproach(world,monument,rail);
 if(!p)return null;
 const root=new T.Group();root.name='Leclerc–Éboué : allée entre les haies';
 if(p.tiles.length){
  const g=world.drapedGeometry(p.tiles,.043,2.4);
  if(g){
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:texture,color:'#b3a68a',roughness:.97,side:T.DoubleSide}));
   mesh.receiveShadow=true;root.add(mesh);
  }
 }
 const leaf=new T.BufferGeometry();
 leaf.setAttribute('position',new T.Float32BufferAttribute([
  -.5,0,0, 0,.22,0, .52,0,0, -.5,0,0,0,.10,.46,0,.22,0,
  .52,0,0,0,.22,0,0,.10,.46, -.5,0,0,0,.22,0,0,.10,-.46,
  .52,0,0,0,.10,-.46,0,.22,0
 ],3));
 leaf.computeVertexNormals();
 const colors=['#344828','#49602b','#647736','#77833c'];
 const lists=colors.map(()=>[]),o=new T.Object3D();
 for(const {a,b,seed} of p.hedges){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/len,nz=(a[0]-b[0])/len;
  for(let i=0;i<123;i++){
   const [px,pz]=lerp(a,b,(i*31%127)/127);
   const v=((i*43%127)/126-.5)*.81,y=(i*67%127)/126;
   const side=v*(1-y*.26),x=px+side*nx,z=pz+side*nz;
   const h=.21+y*(.69+.043*Math.sin(i+seed*.8));
   o.position.set(x,world.surfaceY(x,z)+h,z);o.rotation.set(0,i*2.39+seed,0);
   const s=.16+.073*((i*23%37)/36);o.scale.set(s,.23,s);o.updateMatrix();
   lists[Math.min(3,Math.floor(y*3.25)+(seed+i)%2)].push(o.matrix.clone());
  }
 }
 for(let i=0;i<lists.length;i++){
  if(!lists[i].length)continue;
  const mesh=new T.InstancedMesh(leaf,new T.MeshStandardMaterial({color:colors[i],side:T.DoubleSide,roughness:.91}),lists[i].length);
  lists[i].forEach((m,j)=>mesh.setMatrixAt(j,m));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;root.add(mesh);
 }
 if(root.children.length)scene.add(root);return p;
}
