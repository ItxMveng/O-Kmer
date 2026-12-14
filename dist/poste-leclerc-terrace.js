import * as T from 'three';

const tile=.68, half=3.0;
const bounds={minU:-3.25,maxU:9.55,minV:-half,maxV:half};
function range(a,b,n){return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);}
export function leclercTerracePlan(world,monument){
 if(!monument)return null;
 const {point,local}=monument;
 const ground=(u,v)=>world.surfaceY(...point(u,v));
 const clear=(u,v,r=.04)=>{const [x,z]=point(u,v);return !world.roadSurfaceAt(x,z)&&!world.blocked(x,z,r);};
 const us=range(bounds.minU,bounds.maxU,Math.ceil((bounds.maxU-bounds.minU)/tile));
 const vs=range(-half,half,Math.ceil(half*2/tile));
 const tiles=[];
 for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){
  const a=us[i],b=us[i+1],c=vs[j],d=vs[j+1];
  if([[a,c],[a,d],[b,c],[b,d],[(a+b)/2,(c+d)/2]].some(([u,v])=>world.roadSurfaceAt(...point(u,v))))continue;
  tiles.push({a,b,c,d,shade:(i*17+j*31)%5});
 }
 const borders=[],hedges=[];
 for(const side of [-1,1]){
  for(let u=1.95;u<=9.4;u+=.50){
   const v=side*3.23;
   if(clear(u,v,.20)&&clear(u,v+side*.37,.38))borders.push([u,v]);
   if(clear(u,v+side*.50,.42)){
    const k=hedges.length;
    hedges.push({u,v:v+side*.50,height:.64+(.5+.5*Math.sin(k*2.39))*.38,seed:k});
   }
  }
 }
 const blocked=(x,z,r=.35)=>{
  const [u,v]=local(x,z);
  if(u<1.38-r||u>10+r||Math.abs(v)<3.05-r||Math.abs(v)>4.4+r)return false;
  return hedges.some(p=>Math.hypot(u-p.u,v-p.v)<r+.41);
 };
 return {point,local,ground,tiles,borders,hedges,blocked};
}

export function addLeclercTerrace(scene,world,monument,enabled=true){
 const p=leclercTerracePlan(world,monument);
 if(!p||!enabled)return p;
 const root=new T.Group();root.name='Leclerc–Éboué : terrasse haute et haies';
 const colors=['#935d44','#9b6449','#9b674d','#a16a4e','#956248'];
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.96,side:T.DoubleSide});
 const groups=Array.from({length:5},()=>[]);
 for(const {a,b,c,d,shade} of p.tiles){
  const inset=.008;
  for(const [u,v] of [[a+inset,c+inset],[b-inset,c+inset],[b-inset,d-inset],[a+inset,c+inset],[b-inset,d-inset],[a+inset,d-inset]]){
   const [x,z]=p.point(u,v);groups[shade].push(x,p.ground(u,v)+.031,z);
  }
 }
 for(const [i,coords] of groups.entries()){
  if(!coords.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,mat(colors[i]));mesh.receiveShadow=true;root.add(mesh);
 }
 const edgeMat=mat('#d1bd95'),unit=new T.BoxGeometry(1,1,1),leaves=new T.BufferGeometry();
 // A folded leaf, instanced in a staggered canopy rather than solid spheres.
 leaves.setAttribute('position',new T.Float32BufferAttribute([
  -.55,-.12,0, -.09,0,-.43, .08,.15,0, -.09,0,-.43, .54,.25,0, .08,.15,0,
  -.55,-.12,0, .08,.15,0, -.09,0,.43, -.09,0,.43, .08,.15,0, .54,.25,0
 ],3));
 leaves.computeVertexNormals();
 const foliage=['#344b24','#4b6027','#687735'].map(mat);
 const flowerGeometry=new T.IcosahedronGeometry(.038,0),flowerMat=mat('#9a4239');
 const batches=new Map(),sample=new T.Object3D();
 function add(g,m,u,v,height,sx,sy,sz,yaw=0){
  if(!batches.has(m))batches.set(m,{g,list:[]});
  const [x,z]=p.point(u,v);sample.position.set(x,p.ground(u,v)+height,z);sample.rotation.y=yaw;sample.scale.set(sx,sy,sz);sample.updateMatrix();
  batches.get(m).list.push(sample.matrix.clone());
 }
 for(const [u,v] of p.borders)add(unit,edgeMat,u,v,.067,.51,.15,.19,-.12);
 for(const {u,v,height,seed} of p.hedges){
  for(let i=0;i<125;i++){
   const k=seed*7.7+i*2.39996, h=(i%19)/18;
   const r=(.25+.17*Math.sin(Math.PI*h))*Math.sqrt((i*37%127)/127);
   const length=.13+.12*(i*13%31)/31;
   add(leaves,foliage[(seed+i)%3],u+r*Math.sin(k),v+r*Math.cos(k),height*(.28+.78*h),
       length,.17+(i%13)*.017,length*.62,k+.9);
  }
  if(seed%3===0)for(let i=0;i<4;i++){
   const k=i*1.14+seed;
   add(flowerGeometry,flowerMat,u+.22*Math.sin(k),v+.22*Math.cos(k),height*.75+i*.045,1,.75,1,k);
  }
 }
 for(const [m,{g,list}] of batches){
  const batch=new T.InstancedMesh(g,m,list.length);
  for(const [i,matrix] of list.entries())batch.setMatrixAt(i,matrix);
  batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.receiveShadow=true;root.add(batch);
 }
 if(root.children.length)scene.add(root);
 return p;
}
