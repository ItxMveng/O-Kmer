import * as T from 'three';
import {insidePolygon} from './world-math.js';
import {POSTE_BUILDINGS} from './poste-facades.js';

export function camtelFrontPlan(buildings,view={x:65,z:-102}){
 const base=buildings.find(b=>String(b.id)===POSTE_BUILDINGS.frontage);
 if(!base)return null;
 const p=base.points,candidates=[];
 for(let i=0;i<p.length-1;i++){
  const [a,b]=[p[i],p[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz);
  if(width<8)continue;
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  let nx=-dz/width,nz=dx/width;
  if(insidePolygon(x+nx*.2,z+nz*.2,p)){nx=-nx;nz=-nz;}
  if((view.x-x)*nx+(view.z-z)*nz<=0)continue;
  candidates.push({i,width,x,z,nx,nz,angle:Math.atan2(nx,nz)});
 }
 const face=candidates.filter(v=>v.width>=30).sort((a,b)=>b.width-a.width)[0];
 if(!face)return null;
 const side=candidates.find(v=>v.i!==face.i&&v.width<face.width*.48&&
  (Math.abs(v.i-face.i)===1||Math.abs(v.i-face.i)===p.length-2))??null;
 return {baseY:base.baseY,h:base.h,face,side};
}

const palette=['#385d72','#406579','#4b6d7f','#34576b'];
function skin(returnSide){
 const c=document.createElement('canvas');c.width=returnSide?384:1536;c.height=340;
 const ctx=c.getContext('2d'),w=c.width,h=c.height;
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#42677c');g.addColorStop(.55,'#51758b');g.addColorStop(1,'#365969');
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 if(returnSide){
  ctx.fillStyle='#80959a';ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(220,h);ctx.lineTo(0,h);ctx.lineTo(0,0);ctx.fill();
 }else{
  // Original graphic: muted abstract figures, not a crop of the reference.
  ctx.fillStyle='#91958d';ctx.beginPath();ctx.moveTo(66,30);ctx.lineTo(684,44);ctx.lineTo(625,218);ctx.lineTo(48,218);ctx.fill();
  for(let i=0;i<5;i++){
   const x=115+i*100,y=112+(i%3)*15;
   ctx.fillStyle=['#35494b','#748382','#576a69'][i%3];
   ctx.beginPath();ctx.ellipse(x,y-38,29,39,(i%2-.5)*.37,0,Math.PI*2);ctx.fill();
   ctx.beginPath();ctx.ellipse(x,y+47,65,58,-.2,0,Math.PI*2);ctx.fill();
  }
  ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#e7e0c3';
  ctx.font='bold 86px sans-serif';ctx.fillText('UN POINT C’EST BLUE',675,118,823);
  ctx.font='32px sans-serif';ctx.fillText('En mobilité. À la maison. Au bureau.',68,251,620);
  ctx.fillText('On the move. At home. At the office.',68,294,620);
  for(let j=0;j<7;j++){
   const x=707+j*110;
   ctx.fillStyle='#b9b49c';ctx.fillRect(x,249,86,41);
   ctx.fillStyle='#436376';ctx.font='bold 18px sans-serif';ctx.textAlign='center';
   ctx.fillText(['MOBILE','FIBRE','BUREAU','APPELS','DATA','TV','BLUE'][j],x+43,270,77);
  }
  ctx.textAlign='left';
 }
 for(let x=0;x<w;x+=62){
  ctx.globalAlpha=.11;ctx.fillStyle=palette[Math.floor(x/62)%palette.length];ctx.fillRect(x,0,61,h);
  ctx.fillStyle='#c1c6b6';ctx.fillRect(x,0,1.4,h);
 }
 ctx.globalAlpha=1;
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}

// The long frontage sits on a slope. Keep the existing architectural top
// and use the local forecourt, not the highest footprint corner, for each bay.
export function camtelGalleryBay(face,baseY,groundY,u,top){
 const x=face.x+face.nz*u+face.nx*.26,z=face.z-face.nx*u+face.nz*.26;
 const sill=Math.min(top-.8,groundY(x,z)-baseY+.11);
 return {sill,top,height:top-sill};
}

export function addCamtelFront(scene,world,enabled=true,gradeFrontage=true){
 if(!enabled)return null;
 const plan=camtelFrontPlan(world.buildings);
 if(!plan)return null;
 const group=new T.Group();scene.add(group);
 const palette={
  stone:new T.MeshStandardMaterial({color:'#877e70',roughness:.96}),
  glass:new T.MeshStandardMaterial({color:'#344854',roughness:.56}),
  light:new T.MeshStandardMaterial({color:'#bbb9ad',roughness:.89,side:T.DoubleSide}),
  frame:new T.MeshStandardMaterial({color:'#746e63',roughness:.9})
 };
 const unit=new T.BoxGeometry(1,1,1);
 let bays=0;
 for(const [side,f] of [plan.face,plan.side].entries()){
  if(!f)continue;
  const root=new T.Group();root.position.set(f.x,plan.baseY,f.z);root.rotation.y=f.angle;group.add(root);
  const height=Math.min(8.82,plan.h-4.55);
  const board=new T.Mesh(new T.PlaneGeometry(f.width-.18,height),new T.MeshStandardMaterial({map:skin(side),roughness:.91}));
  board.position.set(0,plan.h-.18-height/2,.205);root.add(board);
  const bottom=plan.h-.18-height;
  
  const lowerHeight=bottom-1.10,num=Math.max(2,Math.round((f.width-.29)/3.08)),stride=(f.width-.29)/num;
  const triangles=[],batches=new Map();
  function box(x,y,z,w,h,d,m){
   if(!batches.has(m))batches.set(m,[]);
   batches.get(m).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
  }
  box(0,bottom-.46,.18,f.width-.10,.92,.19,palette.light);
  for(let i=0;i<num;i++){
   const x=(i+.5-num/2)*stride;
   // Repeated pale pointed fascia over a dark, columned gallery.
   for(const offset of [-.25,.25]){
    const ux=x+offset*stride,half=stride*.249;
    triangles.push(ux-half,bottom-.91,.283,ux+half,bottom-.91,.283,ux,bottom-1.32,.283);
   }
   if(!gradeFrontage){
    box(x,lowerHeight*.5,.087,stride*.97,lowerHeight,.07,palette.stone);
    box(x,lowerHeight*.45,.129,stride*.66,lowerHeight*.78,.045,palette.glass);
    box(x,lowerHeight*.45,.164,.058,lowerHeight*.78,.026,palette.frame);
    box(x-stride*.46,lowerHeight*.53,.205,.28,lowerHeight*1.10,.36,palette.frame);
    box(x,.20,.153,stride*.89,.29,.12,palette.frame);
    bays++;continue;
   }
   const bay=camtelGalleryBay(f,plan.baseY,world.groundY,x,lowerHeight);
   const p=x-stride*.46;
   const post=camtelGalleryBay(f,plan.baseY,world.groundY,p,bottom-1.10);
   // Subdivide the opaque infill so the visible bottom sits against the slope,
   // without cutting the original building foundation or moving the façade.
   const slices=4;
   for(let j=0;j<slices;j++){
    const u=x+((j+.5)/slices-.5)*stride*.998;
    const g=camtelGalleryBay(f,plan.baseY,world.groundY,u,lowerHeight);
    box(u,g.sill+g.height*.5-.035,.087,stride*.998/slices+.006,g.height+.07,.07,palette.stone);
   }
   const opening=Math.min(2.84,bay.height-.45);
   const openingY=bay.sill+.20+opening*.5;
   box(x,openingY,.129,stride*.69,opening,.045,palette.glass);
   box(x,openingY,.164,.058,opening,.026,palette.frame);
   box(p,post.sill+post.height*.5+.095,.205,.28,post.height+.32,.36,palette.frame);
   box(x,bay.sill+.14,.153,stride*.77,.24,.12,palette.frame);
   bays++;
  }
  for(const [m,matrices] of batches){
   const mesh=new T.InstancedMesh(unit,m,matrices.length);
   for(const [i,matrix] of matrices.entries())mesh.setMatrixAt(i,matrix);
   mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;root.add(mesh);
  }
  if(triangles.length){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(triangles,3));geo.computeVertexNormals();root.add(new T.Mesh(geo,palette.light));
  }
 }
 return {panels:plan.side?2:1,bays,width:+plan.face.width.toFixed(1)};
}
