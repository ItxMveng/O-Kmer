import * as T from 'three';

const STEP=.42;
const tones=['#969087','#777f7c','#b2a398','#a29689','#858a82','#9c8b7c'].map(c=>new T.Color(c));
const border=new T.Color('#9c6657'),joint=new T.Color('#655b52');

export function millRightPlan(entry,world,protectedPoint){
 const {x,z,nx,nz}=entry;
 const at=(u,d)=>({x:x+nz*u+nx*d,z:z-nx*u+nz*d,u,d});
 const clear=(q,r=.09)=>!world.blocked(q.x,q.z,r)&&!world.roadSurfaceAt(q.x,q.z);
 const tiles=[];
 // Start on the edge of the existing apron. A row is never drawn across a road or wall.
 for(let row=0;row<11;row++){
  const d=1.14+row*STEP;
  if(![at(8.61,d),at(8.61,d+STEP)].every(q=>clear(q)))continue;
  for(let col=0;col<13;col++){
   const u=8.82+col*STEP;
   const q=[at(u,d),at(u+STEP,d),at(u+STEP,d+STEP),at(u,d+STEP)];
   const mid=at(u+.5*STEP,d+.5*STEP);
   if(![...q,mid].every(p=>clear(p)))break;
   tiles.push({q,mid,row,col});
  }
 }
 // The real photo shows only part of a red parasol, not the neighbouring shop.
 // Place its pole only where the new apron has room for the visible canopy.
 const umbrella=tiles.filter(t=>t.mid.u>9.6&&t.mid.d>2.65&&t.mid.d<4.2).map(t=>t.mid).find(p=>
  (!protectedPoint||Math.hypot(p.x-protectedPoint.x,p.z-protectedPoint.z)>2.0)&&
  [[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9]].every(([u,d])=>clear(at(p.u+u,p.d+d),.2))
 )??null;
 return {tiles,umbrella};
}

export function addMillRightEdge(root,front,world,entry,site,box,mat,green,black,pave=true){
 const right=8.60;
 // Leaf-green downpipe, dark eave and metal service door visible in the close-up.
 const tube=new T.CylinderGeometry(.071,.071,7.21,8);
 const pipe=new T.Mesh(tube,mat('#809737'));pipe.position.set(right,3.83,.48);front.add(pipe);
 for(const y of [.48,2.4,4.35,6.45]){
  const ring=new T.Mesh(new T.CylinderGeometry(.095,.095,.073,8),mat('#6a7c39'));
  ring.position.set(right,y,.48);front.add(ring);
 }
 box(front,0,8.16,.31,17.64,.11,.62,black);
 const brace=box(front,right,7.71,.41,.068,.88,.068,mat('#788d38'));
 brace.rotation.x=.52;
 const door=8.07;
 box(front,door,1.22,.216,.88,2.12,.15,green);
 box(front,door,1.19,.305,.71,2.00,.064,mat('#3e3a32'));
 box(front,door,1.96,.342,.54,.31,.025,mat('#262721'));
 for(let i=-2;i<=2;i++)box(front,door+i*.088,1.96,.368,.019,.29,.025,mat('#625d4d'));
 for(const y of [1.87,2.04])box(front,door,y,.371,.54,.025,.02,mat('#625d4d'));
 box(front,door+.21,1.12,.354,.032,.24,.046,mat('#b0a080'));
 const {tiles,umbrella}=pave?millRightPlan(entry,world,site):{tiles:[],umbrella:null};
 const coords=[],colors=[];
 function add(q,c,y){
  for(const k of [0,2,1,0,3,2]){
   const p=q[k];coords.push(p.x,world.surfaceY(p.x,p.z)+y,p.z);colors.push(c.r,c.g,c.b);
  }
 }
 for(const {q,mid,row,col} of tiles){
  add(q,joint,.035);
  const c=row===4||col===11?border:tones[(row*7+col*11+row*col)%tones.length];
  const shrink=.915;
  const tile=q.map(p=>({x:mid.x+(p.x-mid.x)*shrink,z:mid.z+(p.z-mid.z)*shrink}));
  add(tile,c,.045);
 }
 if(coords.length){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide}));
  mesh.receiveShadow=true;root.add(mesh);
 }
 if(umbrella){
  const u=new T.Group();u.position.set(umbrella.x,world.surfaceY(umbrella.x,umbrella.z),umbrella.z);root.add(u);
  const pole=new T.Mesh(new T.CylinderGeometry(.022,.032,2.34,8),mat('#56504a'));
  pole.position.y=1.17;u.add(pole);
  const foot=new T.Mesh(new T.CylinderGeometry(.18,.22,.07,12),mat('#58524a'));foot.position.y=.045;u.add(foot);
  const panels=new T.ConeGeometry(.91,.34,8,1,true);
  const cloth=new T.Mesh(panels,mat('#a54e49'));cloth.position.y=2.31;u.add(cloth);
  const lip=new T.Mesh(new T.CylinderGeometry(.91,.90,.09,8,1,true),mat('#93403d'));lip.position.y=2.10;u.add(lip);
 }
 return {tiles:tiles.length,umbrella:umbrella&&{x:umbrella.x,z:umbrella.z}};
}
