import * as T from 'three';
import {POSTE_BUILDINGS} from './poste-facades.js';

export function caaFrontPlan(buildings){
 const b=buildings.find(b=>String(b.id)===POSTE_BUILDINGS.caa);
 if(!b||b.points.length<8)return null;
 // The street-facing corner is picked from the mapped footprint rather than
 // creating another building or shifting the underlying collision polygon.
 const p=b.points.slice(0,-1).reduce((a,p)=>p[0]>a[0]?p:a);
 const y=b.baseY,h=b.h;
 const nx=.969,nz=-.247;
 return {x:p[0]-nx*2.08,z:p[1]-nz*2.08,nx,nz,y,h,
  bandBottom:h*.551,bandHeight:h*.094,crownTop:h*.708};
}

export function caaPhotoCamera(world,plan){
 if(!plan)return null;
 for(const d of [76,87,98,111])for(const u of [-12,-5,6,14]){
  const x=plan.x+plan.nx*d+plan.nz*u,z=plan.z+plan.nz*d-plan.nx*u;
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.44))return {x,z,eye:1.75,targetX:plan.x-8,targetZ:plan.z,rise:15,fov:43};
 }
 return null;
}

function insignia(){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const ctx=c.getContext('2d');ctx.font='bold 142px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#324f5d';ctx.fillText('CAA',256,124);
 ctx.strokeStyle='#23986f';ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(119,187);ctx.quadraticCurveTo(226,141,366,99);ctx.stroke();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}

export function caaCornerRibbon(){
 const radius=3.62,span=2*radius*Math.sin(Math.PI/8),apothem=radius*Math.cos(Math.PI/8);
 return {radius,span,apothem,y:3.76,height:.64,faces:Array.from({length:8},(_,i)=>({
  angle:(i+1)*Math.PI/4,cells:[-.375,-.125,.125,.375]
 }))};
}

// The angled lookout has pale uprights at the folds and dark slim joints
// within each glazed face (November 2026 street view and Cameroon Tribune).
export function caaLookoutGrid(height,enabled=true){
 if(!Number.isFinite(height)||height<=.25)return null;
 return {verticals:enabled?[-.375,-.25,-.125,0,.125,.25,.375]:[-.25,0,.25],
  rows:enabled?[.24,.49,.74]:[],postWidth:enabled?.16:0};
}

export function addCaaFront(scene,plan,m,{cornerRibbon=true,lookoutGrid=true}={}){
 if(!plan)return null;
 const root=new T.Group();root.position.set(plan.x,plan.y,plan.z);root.rotation.y=Math.atan2(plan.nx,plan.nz);scene.add(root);
 const boxGeo=new T.BoxGeometry(1,1,1),glass=new T.MeshStandardMaterial({color:'#315a6d',roughness:.36,metalness:.15});
 const seam=new T.MeshStandardMaterial({color:'#a9afb0',roughness:.91}),azur=m.caaGlassTint;
 function box(x,y,z,w,h,d,m0){
  const q=new T.Mesh(boxGeo,m0);q.position.set(x,y,z);q.scale.set(w,h,d);q.receiveShadow=true;root.add(q);
 }
 function tier(top,bottom,y0,y1,material){
  const mesh=new T.Mesh(new T.CylinderGeometry(top,bottom,y1-y0,8),material);
  mesh.position.y=(y0+y1)/2;mesh.rotation.y=Math.PI/8;mesh.receiveShadow=true;root.add(mesh);
 }
 const {bandBottom:B,bandHeight:H,crownTop:C}=plan;
 // Broad stone pier, projecting glazed lookout and faceted cover sit below the roofline.
 tier(3.28,3.54,4.0,B,m.caaStone);
 tier(4.41,3.48,B-.70,B+.08,seam);
 tier(4.41,4.41,B+.08,B+H,glass);
 tier(4.49,4.49,B+H-.08,B+H+.14,m.caaStone);
 tier(3.14,4.49,B+H+.14,C,m.caaStone);
 const ribbon=caaCornerRibbon();
 tier(ribbon.radius,ribbon.radius,3.44,4.08,cornerRibbon?seam:azur);
 if(cornerRibbon){
  // The actual corner has a narrow band of separate glazed panels, not a
  // continuous opaque blue ring. Keep the existing visual footprint.
  for(const f of ribbon.faces){
   const nx=Math.sin(f.angle),nz=Math.cos(f.angle);
   for(const [i,t] of f.cells.entries()){
    const q=new T.Mesh(boxGeo,i%3===0?glass:azur);
    q.scale.set(ribbon.span*.224,.49,.032);
    q.position.set(nx*(ribbon.apothem+.013)+nz*ribbon.span*t,ribbon.y,nz*(ribbon.apothem+.013)-nx*ribbon.span*t);
    q.rotation.y=f.angle;root.add(q);
   }
  }
  tier(3.65,3.65,4.035,4.09,m.caaStone);
  tier(3.68,3.68,3.43,3.485,m.caaStone);
 }
 tier(3.75,3.75,3.28,3.47,m.caaStone);
 // Follow the eight faces of the glass, instead of laying a flat stripe across the silhouette.
 const span=2*4.41*Math.sin(Math.PI/8),apothem=4.41*Math.cos(Math.PI/8);
 const grid=caaLookoutGrid(H,lookoutGrid),glazingJoint=new T.MeshStandardMaterial({color:'#244957',roughness:.65});
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+Math.PI/4,nx=Math.sin(a),nz=Math.cos(a);
  const piece=(u,y,width,height,material)=>{
   const q=new T.Mesh(boxGeo,material),d=apothem+.019;
   q.scale.set(width,height,.05);
   q.position.set(nx*d+nz*u*span,y,nz*d-nx*u*span);
   q.rotation.y=a;root.add(q);
  };
  for(const u of grid.verticals)piece(u,B+H*.5,lookoutGrid?.026:.045,H-.18,lookoutGrid?glazingJoint:seam);
  for(const row of grid.rows)piece(0,B+H*row,span-.02,.029,glazingJoint);
  if(grid.postWidth)for(const edge of [-1,1])piece(edge*(.5-grid.postWidth/(2*span)),B+H*.51,grid.postWidth,H-.09,m.caaStone);
 }
 for(const h of [6.4,8.8,11.2,13.6,16.0]){
  const rad=3.54-(h-4)/(B-4)*.26;
  tier(rad+.02,rad+.02,h,h+.025,seam);
 }
 const sign=new T.Mesh(new T.PlaneGeometry(3.94,1.97),new T.MeshStandardMaterial({map:insignia(),transparent:true,alphaTest:.02,roughness:.81}));
 sign.position.set(0,B*.68,3.20);root.add(sign);
 // Pale canopy and recessed glazing above the commercial plinth, as on the published photo.
 box(0,2.77,.36,9.95,.42,4.95,m.caaStone);
 box(0,1.80,.58,9.3,1.55,3.84,m.caaGround);
 for(const x of [-3.88,-1.98,0,1.98,3.88])box(x,1.75,2.52,.11,1.58,.12,seam);
 return {crownTop:C,roof:plan.h,glazedFaces:8,lookoutRows:grid.rows.length,cornerRibbonCells:cornerRibbon?ribbon.faces.length*4:0};
}
