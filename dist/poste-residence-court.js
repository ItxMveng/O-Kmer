import * as T from 'three';
import {RESIDENCE_IDS} from './poste-residences.js';
import {growPosteFoliage} from './poste-foliage.js';

const terraces=[
 ['paving',[[230,35],[241,32],[245,49],[251,63],[245,67],[235,61]]],
 ['paving',[[193,70],[291,37],[294,45],[196,79]]],
 ['lane',[[196,77],[294,44],[296,50],[198,83]]],
 ['lawn',[[196,82],[215,76],[219,82],[202,89]]],
 ['lawn',[[220,75],[245,66],[248,72],[223,81]]],
 ['lawn',[[250,65],[270,59],[274,65],[252,72]]],
 ['lawn',[[275,56],[295,49],[298,56],[278,63]]],
 ['lawn',[[228,47],[232,45],[238,61],[233,64]]],
 ['lawn',[[240,43],[244,41],[251,59],[247,62]]],
];
const palmSites=[[203,84],[214,80],[225,77],[240,72],[253,68],[269,63],[281,58],[292,54]];
const center=(p,r)=>[(p[0]+r[0])*.5,(p[1]+r[1])*.5];
const contains=(world)=>RESIDENCE_IDS.every(id=>world.buildings.some(b=>String(b.id)===id));
function smallTriangles(triangle,safe,out){
 const [a,b,c]=triangle,ab=center(a,b),bc=center(b,c),ca=center(c,a);
 if(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]))>2.8){
  for(const t of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])smallTriangles(t,safe,out);
 }else if([a,b,c,ab,bc,ca,[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]].every(safe))out.push(triangle);
}

export function planResidenceCourt(world){
 const surfaces={paving:[],lane:[],lawn:[]},palms=[],shrubs=[];
 if(!contains(world))return {surfaces,palms,shrubs};
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt(x,z)&&!world.blocked(x,z,.85)&&world.surfaceY(x,z)-world.groundY(x,z)<.02;
 for(const [type,poly] of terraces){
  for(const t of T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]))smallTriangles(t.map(i=>poly[i]),safe,surfaces[type]);
 }
 for(const [i,p] of palmSites.entries()){
  if(![p,[p[0]-.7,p[1]],[p[0]+.7,p[1]]].every(safe))continue;
  palms.push({x:p[0],z:p[1],h:1.75+.41*(i%3),seed:i});
  for(const j of [-1,1]){
   const x=p[0]+j*1.35,z=p[1]-j*.45;
   if(safe([x,z]))shrubs.push({x,z,seed:i*5+j+3});
  }
 }
 return {surfaces,palms,shrubs};
}

function pavingTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const g=canvas.getContext('2d');g.fillStyle='#a29982';g.fillRect(0,0,128,128);
 const t=['#b8ad96','#b5a991','#bfb49d','#b0a58e'];
 for(let j=0;j<8;j++)for(let i=-1;i<8;i++){
  g.fillStyle=t[(i*i+j*13)%t.length];
  g.fillRect(i*16+(j%2)*8+.45,j*16+.45,15.1,15.1);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.rotation=-.325;map.anisotropy=4;return map;
}
export function addPalms(root,world,palms){
 const bark=new T.MeshStandardMaterial({color:'#77644a',roughness:.96});
 const leafColors=['#647a38','#405a2c','#77864f'].map(color=>new T.Color(color));
 const verts=[],colors=[];
 const tri=(a,b,c,color)=>{verts.push(...a,...b,...c);for(let n=0;n<3;n++)colors.push(color.r,color.g,color.b);};
 for(const p of palms){
  const y=world.groundY(p.x,p.z);
  const stem=new T.Mesh(new T.CylinderGeometry(.065,.13,p.h,7),bark);
  stem.position.set(p.x,y+p.h/2,p.z);stem.castShadow=true;root.add(stem);
  for(let n=0;n<(p.full?23:9);n++){
   const yaw=n*2.39996+p.seed*.42,dx=Math.cos(yaw),dz=Math.sin(yaw);
   const length=(1.02+.14*(n%4))*(p.crown??1);
   const tier=p.full?Math.floor(n/6):0;
   const at=(s,w)=>[p.x+dx*length*s-dz*w,y+p.h+(p.full?1.38+.52*tier:.68)*s-(p.full?2.45-.24*tier:.94)*s*s,p.z+dz*length*s+dx*w];
   for(let j=0;j<8;j++){
    const t=j/8,u=(j+1)/8,w=.15*Math.sin(Math.PI*(j+.5)/8);
    for(const side of [-1,1]){
     if(p.full){
      const tip=at(Math.min(1,u+.04),side*w*2.35);
      tip[1]-=w*1.65;
      tri(at(t,side*w*.42),at(u,side*w*.5),tip,leafColors[(n+j)%3]);
     }
     tri(at(t,0),at(u,0),at(u,side*w),leafColors[(n+j)%3]);
     tri(at(t,0),at(u,side*w),at(t,side*w*.58),leafColors[(n+j+1)%3]);
    }
   }
  }
 }
 if(verts.length){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const leaf=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.9}));
  leaf.receiveShadow=true;root.add(leaf);
 }
}
export function residenceCourtCamera(world){
 if(!contains(world))return null;
 for(const [x,z] of [[256,76],[258,78],[253,76]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.55))return {x,z,eye:1.75,targetX:239,targetZ:43,rise:3.7,fov:66,minAspect:4/3};
 }
 return null;
}
export function addResidenceCourt(scene,world,enabled=true){
 const plan=planResidenceCourt(world);
 if(!enabled)return plan;
 const root=new T.Group();root.name='Résidences – allée et jardins';
 for(const [type,triangles] of Object.entries(plan.surfaces)){
  const g=world.drapedGeometry(triangles,{lane:.037,paving:.042,lawn:.047}[type],9.6);
  if(!g)continue;
  const mat=new T.MeshStandardMaterial({color:{paving:'#ffffff',lane:'#757575',lawn:'#647046'}[type],
    side:T.DoubleSide,roughness:.97,map:type==='paving'?pavingTexture():null});
  const m=new T.Mesh(g,mat);m.receiveShadow=true;root.add(m);
 }
 growPosteFoliage(root,world,{shrubs:plan.shrubs,tufts:[],trees:[]});
 addPalms(root,world,plan.palms);
 if(root.children.length)scene.add(root);
 return plan;
}
