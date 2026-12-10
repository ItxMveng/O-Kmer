import * as T from 'three';
import {officeFrontPlan} from './poste-office.js';

// Both ways carry the tag sidewalk=right; in game coordinates +z is south.
export const OFFICE_SIDEWALK_WAYS=new Set(['688531012','740596758']);
export function rightSideOfWay(a,b,x,z){
 return (b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])>=0;
}
const edges=new Set(['35811035',...OFFICE_SIDEWALK_WAYS]);
const nearOffset=.16,maxOffset=14.75,resolution=.37;
const midpoint=(a,b)=>a.map((v,i)=>(v+b[i])/2);

export function planOfficeApron(world,b){
 const facade=officeFrontPlan(b);
 if(!facade)return null;
 const radial=s=>{
  const p=facade.at(s);
  // At a corner use the bisector rather than leaving a wedge of bare earth.
  const j=facade.lengths.findIndex(v=>Math.abs(v-s)<1e-6);
  if(j>0&&j<facade.lengths.length-1){
   const l=facade.at(s-.01),r=facade.at(s+.01),d=1+l.nx*r.nx+l.nz*r.nz;
   p.nx=(l.nx+r.nx)/d;p.nz=(l.nz+r.nz)/d;
  }
  return p;
 };
 const ray=(p,d)=>[p.x+p.nx*d,p.z+p.nz*d];
 function boundary(p){
  for(let d=.65;d<=maxOffset;d+=.22){
   const [x,z]=ray(p,d),r=world.roadSurfaceAt(x,z),surface=world.surfaceAt(x,z);
   // Preserve the actual curb, not the assumed axis or distance to the building.
   if(r)return edges.has(String(r.id))?d-.25:null;
   if(surface?.sidewalk&&edges.has(String(surface.id)))return d+.10;
  }
  return null;
 }
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)?.sidewalk&&
  !world.blocked(x,z,.075)&&world.surfaceY(x,z)-world.groundY(x,z)<.14;
 const triangles=[],depths=[];
 for(let i=1;i<facade.lengths.length;i++){
  const start=Math.max(.7,facade.lengths[i-1]),end=Math.min(facade.total-.7,facade.lengths[i]);
  const cols=Math.ceil((end-start)/resolution),points=[];
  for(let c=0;c<=cols;c++){
   const p=radial(start+(end-start)*c/cols),edge=boundary(p);points.push({p,edge});
   if(edge)depths.push(edge);
  }
  for(let j=1;j<points.length;j++){
   const A=points[j-1],B=points[j];
   if(!A.edge||!B.edge)continue;
   const rows=Math.ceil((Math.max(A.edge,B.edge)-nearOffset)/resolution);
   for(let k=0;k<rows;k++){
    const at=(a,t)=>ray(a.p,nearOffset+(a.edge-nearOffset)*t);
    const a=at(A,k/rows),b=at(B,k/rows),c=at(B,(k+1)/rows),d=at(A,(k+1)/rows);
    for(const t of [[a,b,c],[a,c,d]]){
     const center=midpoint(midpoint(t[0],t[1]),t[2]);
     if([center,...t,midpoint(t[0],t[1]),midpoint(t[1],t[2]),midpoint(t[2],t[0])].every(safe))triangles.push(t);
    }
   }
  }
 }
 return {triangles,depths};
}

export function addOfficeApron(scene,world,building,texture){
 const plan=planOfficeApron(world,building);
 if(!plan?.triangles.length)return plan;
 const g=world.drapedGeometry(plan.triangles,.054,2.4);
 if(!g)return plan;
 const mat=new T.MeshStandardMaterial({map:texture,color:'#b7afa0',side:T.DoubleSide,roughness:.97});
 const mesh=new T.Mesh(g,mat);mesh.name='Poste Centrale : parvis côté carrefour';mesh.receiveShadow=true;scene.add(mesh);
 return plan;
}
