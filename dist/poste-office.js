import * as T from 'three';
import {POSTE_PILOT} from './poste-pilot.js';

export const POSTE_OFFICE_HEIGHT=10.4;

// The 2024 street photo shows the entrance on the chamfer between the two wings.
// Take the street-side chain from the mapped footprint; the private rear is not reconstructed.
export function officeFrontPlan(b){
 if(!b||String(b.id)!==POSTE_PILOT.postOffice||b.points.length!==14)return null;
 const path=b.points.slice(2,7).reverse(), lengths=[0];
 for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
 const center=(lengths[1]+lengths[3])/2, total=lengths.at(-1);
 const [lx,lz]=path[0], [rx,rz]=path.at(-1), l=Math.hypot(rx-lx,rz-lz);
 const nx=-(rz-lz)/l, nz=(rx-lx)/l;
 function at(s){
  const u=Math.max(0,Math.min(s,total));
  const i=Math.min(path.length-2,lengths.findIndex((v,j)=>j>0&&v>=u)-1);
  const a=path[i],j=path[i+1],d=lengths[i+1]-lengths[i],t=(u-lengths[i])/d;
  return {x:a[0]+(j[0]-a[0])*t,z:a[1]+(j[1]-a[1])*t,nx:-(j[1]-a[1])/d,nz:(j[0]-a[0])/d};
 }
 const {x,z}=at(center);
 return {path,lengths,center,total,at,nx,nz,x,z};
}

export function officePhotoCamera(world,p){
 if(!p)return null;
 for(const d of [45,50,56,62,69])for(const u of [10,17,5,0,-9,-14]){
  const x=p.x+p.nx*d-p.nz*u,z=p.z+p.nz*d+p.nx*u;
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.56))return {x,z,eye:1.75,targetX:p.x+1,targetZ:p.z+.4,rise:5.2,fov:43};
 }
 return null;
}

// Oblique street-level comparison. Keep the original survey camera available.
export function officeStreetCamera(world,p){
 if(!p)return null;
 for(const d of [38,41,44,47,50])for(const u of [15,18,12,9,6]){
  const x=p.x+p.nx*d+p.nz*u,z=p.z+p.nz*d-p.nx*u;
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.56))
   return {x,z,eye:1.68,targetX:p.x-p.nz*2,targetZ:p.z+p.nx*2,
    rise:5.1,fov:2*Math.atan(11.4/Math.hypot(d,u))*180/Math.PI,minAspect:1.24};
 }
 return officePhotoCamera(world,p);
}

// The west wing is the left side in the street photos, toward Émergence.
export function officeWestGallery(p){
 if(!p)return null;
 const a=.94,e=p.center-13.3,length=e-a;
 if(length<9||e>=p.lengths[1])return null;
 return {a,e,length,floor:5.79,ceiling:8.33,projection:1.04,
  posts:[.055,.33,.60,.84].map(t=>a+t*length),gate:a+length*.69,gateWidth:length*.25};
}

export function officeGalleryCamera(world,p){
 const g=officeWestGallery(p);if(!g)return null;
 const mid=p.at((g.a+g.e)/2);
 const mx=mid.x*.79+p.x*.21,mz=mid.z*.79+p.z*.21;
 for(const d of [29,35,42,49,56])for(const u of [-12,-18,-6,0]){
  const x=mx+mid.nx*d-mid.nz*u,z=mz+mid.nz*d+mid.nx*u;
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.56))return {x,z,eye:1.75,targetX:mx,targetZ:mz,rise:6.25,fov:34};
 }
 return null;
}

// Two hipped wings legible in the 19-z overhead view and street photos.
export function officeRoofWings(b){
 if(!officeFrontPlan(b))return [];
 return [
  {corners:[[.15,-15.0],[8.65,-19.12],[15.65,-4.55],[6.88,-.02]],ridge:[[3.9,-11.2],[6.02,-6.49]],rise:1.55},
  {corners:[[-16.1,6.6],[.88,6.38],[1.61,21.03],[-15.98,20.87]],ridge:[[-10.46,13.43],[-5.65,13.02]],rise:1.72}
 ];
}

function addOfficeRoof(root,b){
 const sheet=canvas(128,128,c=>{
  c.fillStyle='#b9ad90';c.fillRect(0,0,128,128);
  for(let i=0;i<32;i++){
   c.fillStyle=['#a69b83','#c5b99c','#b3a68a'][i%3];c.fillRect(i*4,0,3,128);
   c.fillStyle='#928872';c.fillRect(i*4,0,1,128);
  }
 });
 sheet.wrapS=sheet.wrapT=T.RepeatWrapping;
 const roof=material('#ffffff',{map:sheet,side:T.DoubleSide});
 for(const {corners,ridge,rise} of officeRoofWings(b)){
  const y=b.h+.12,L=y+rise,pos=[],uv=[];
  const C=corners.map(([x,z])=>[x,y,z]),R=ridge.map(([x,z])=>[x,L,z]);
  const faces=[
   [C[0],C[1],R[0]],
   [C[1],C[2],R[1],R[0]],
   [C[2],C[3],R[1]],
   [C[3],C[0],R[0],R[1]]
  ];
  for(const [a,d,...rest] of faces){
   const dx=d[0]-a[0],dz=d[2]-a[2],l=Math.hypot(dx,dz);
   const v=[a,d,...rest];
   for(let i=1;i<v.length-1;i++)for(const [x,h,z] of [a,v[i],v[i+1]]){
    pos.push(x,h,z);
    uv.push(((x-a[0])*dx+(z-a[2])*dz)/l/5,((x-a[0])*(-dz)+(z-a[2])*dx)/l/5);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const o=new T.Mesh(geo,roof);o.name='PTT — toiture basse à quatre pans';o.castShadow=o.receiveShadow=true;root.add(o);
 }
}

function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture;
}
const material=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.83,...options});
export function officeWallMaterials(){
 const tex=canvas(256,256,c=>{
  for(let i=0;i<256;i++){
   const k=211+Math.floor(13*(.5+.5*Math.sin(i*17.53+Math.cos(i*13.7)*12)));c.fillStyle=`rgb(${k},${k-2},${k-12})`;c.fillRect(i%16*16,Math.floor(i/16)*16,16,16);
  }
  c.strokeStyle='#8c8275';c.lineWidth=1.15;
  for(let i=0;i<256;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,256);c.moveTo(0,i);c.lineTo(256,i);c.stroke();}
 });
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 return {wall:material('#ffffff',{map:tex,side:T.DoubleSide}),roof:material('#c2b9a2'),steps:material('#756b5a'),nosing:material('#c4b598')};
}

export function officeEntryBays(p){
 if(!p||p.center<5||p.total-p.center<5)return [];
 return [-2.18,2.18].map(delta=>({center:p.center+delta,width:3.26,height:2.84}));
}

export function officeCanopyPiers(p){
 if(!p||p.total<14.4)return [];
 return [-5.45,-1.82,1.82,5.45].map(u=>({
  x:p.x-p.nz*u+p.nx*1.20,z:p.z+p.nx*u+p.nz*1.20,
  radius:.22,height:4.32,baseHeight:.43
 }));
}

// Two small fixed details that are legible in the 2020 and 2023 street views.
export function officeEastFixtures(p){
 if(!p||p.total-p.center<15)return null;
 return {vent:{s:p.center+6.78,y:6.62,w:.68,h:.49},
         plate:{s:p.center+11.45,y:6.88,w:.55,h:.37}};
}

export function addOfficeFront(parent,b,p,{doubleEntry=true,tiledCanopy=true,westGallery=true,roofWings=true,eastFixtures=true,skyline=true,batchBoxes=true}={}){
 const root=new T.Group();root.name='Poste Centrale — PTT 1939';root.position.y=b.baseY;parent.add(root);
 const pale=material('#c5c6b7'),shade=material('#92978b'),blue=material('#224860'),pane=material('#172d32',{roughness:.46}),ochre=material('#936a4e'),gold=material('#a98260');
 const boxGeo=new T.BoxGeometry(1,1,1);
 function box(x,y,z,w,h,d,mat,yaw=0){
  const o=new T.Mesh(boxGeo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;o.receiveShadow=true;root.add(o);return o;
 }
 function on(s,y,w,h,d,mat,offset=d/2){
  const a=p.at(s);return box(a.x+a.nx*offset,y,a.z+a.nz*offset,w,h,d,mat,Math.atan2(a.nx,a.nz));
 }
 // Make wrapping ribbons, sharing edge endpoints and the photo lettering's UVs across the chamfer.
 function ribbon(s0,s1,y0,y1,mat,offset){
  const marks=[s0,...p.lengths.filter(s=>s>s0&&s<s1),s1];
  const pos=[],uv=[];
  const point=s=>{
   const a=p.at(s),j=p.lengths.indexOf(s);let {nx,nz}=a;
   if(j>0&&j<p.lengths.length-1){
    const l=p.at(s-.01),r=p.at(s+.01),k=1+l.nx*r.nx+l.nz*r.nz;
    nx=(l.nx+r.nx)/k;nz=(l.nz+r.nz)/k;
   }
   return [a.x+nx*offset,a.z+nz*offset];
  };
  for(let i=0;i<marks.length-1;i++){
   const [a,e]=[marks[i],marks[i+1]],L=point(a),R=point(e);
   for(const [x,z,y,s] of [[...L,y0,a],[...R,y0,e],[...R,y1,e],[...L,y0,a],[...R,y1,e],[...L,y1,a]]){
    pos.push(x,y,z);uv.push((s-s0)/(s1-s0),(y-y0)/(y1-y0));
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const o=new T.Mesh(geo,mat);o.receiveShadow=true;root.add(o);
 }
 ochre.side=pale.side=T.DoubleSide;
 ribbon(.04,p.total-.04,0,1.05,ochre,.03);
 const basePaint=material('#766250',{side:T.DoubleSide});
 for(const [a,e] of [[.06,p.center-6.1],[p.center+6.1,p.total-.06]])ribbon(a,e,-b.foundation.depth+.03,.02,basePaint,.032);
 // Rain trails below the coping, and the soft occlusion beneath the canopy.
 const stain=canvas(1024,128,c=>{
  const wash=c.createLinearGradient(0,0,0,128);
  wash.addColorStop(0,'rgba(63,44,28,.54)');
  wash.addColorStop(.24,'rgba(91,66,34,.10)');
  wash.addColorStop(1,'rgba(91,66,34,0)');
  c.fillStyle=wash;c.fillRect(0,0,1024,128);
  for(let i=0;i<152;i++){
   const h=14+(i*137%107);
   const trail=c.createLinearGradient(0,0,0,h);
   trail.addColorStop(0,'rgba(68,46,29,.26)');trail.addColorStop(1,'rgba(68,46,29,0)');
   c.fillStyle=trail;c.fillRect((i*i*11+i*23)%1024,0,1+i%4,h);
  }
 });
 const patina=material('#fff',{map:stain,side:T.DoubleSide,transparent:true,depthWrite:false});
 ribbon(.06,p.total-.06,b.h-1.42,b.h-.1,patina,.038);
 ribbon(p.center-7,p.center+7,1.08,4.32,patina,.039);
 ribbon(.04,p.total-.04,b.h-.10,b.h+.16,pale,.055);
 const sign=canvas(2048,512,c=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#252b2a';
  c.font='900 100px Arial';c.fillText('POSTES – TELEGRAPHE – TELEPHONE',1024,76,1970);
  c.font='bold 92px Arial';c.fillText('1939',1024,419);
  c.strokeStyle='#67675b';c.lineWidth=7;c.strokeRect(987,232,74,63);
  c.beginPath();c.moveTo(1024,214);c.lineTo(1024,311);c.moveTo(974,264);c.lineTo(1074,264);c.stroke();
 });
 ribbon(p.center-9.2,p.center+9.2,5.25,9.30,material('#ffffff',{map:sign,alphaTest:.32,side:T.DoubleSide}),.045);
 for(const side of [-1,1]){
  const group=p.center+side*11.1;
  for(let i=0;i<4;i++){
   const s=group+(i-1.5)*.51;
   on(s,5.18,.24,7.9,.45,shade,.10);
   on(s,5.18,.19,7.9,.37,pale,.35);
   on(s,.65,.27,1.28,.55,ochre,.25);
  }
  const a=side<0?1.0:p.center+13.3,e=side<0?p.center-13.3:p.total-1.0;
  if(e-a>2){
   const gallery=side<0&&westGallery?officeWestGallery(p):null;
   if(gallery){
    const {a,e,length,floor,ceiling,projection,posts,gate,gateWidth}=gallery;
    const back=material('#91826a',{side:T.DoubleSide}),cyan=material('#17647c'),grille=material('#244454');
    ribbon(a,e,floor,ceiling,back,.051);
    on((a+e)/2,ceiling+.12,length,.24,projection, pale,projection/2);
    on((a+e)/2,ceiling+.145,length,.15,.067,pale,projection+.031);
    on((a+e)/2,floor-.083,length,.166,projection,shade,projection/2);
    on((a+e)/2,floor-.022,length,.086,.084,ochre,projection+.015);
    for(const s of posts)on(s,(floor+ceiling)/2,.23,ceiling-floor,.28,cyan,projection-.19);
    on(e-.10,(floor+ceiling)/2,.20,ceiling-floor,projection,back,projection/2);
    on(gate,floor+.77,gateWidth,1.54,.065,pane,.105);
    for(let i=0;i<=17;i++)on(gate+gateWidth*(i/17-.5),floor+.77,.046,1.54,.043,grille,.165);
    for(const h of [.035,.81,1.52])on(gate,floor+h,gateWidth,.048,.045,cyan,.188);
   }else{
    ribbon(a,e,5.8,8.35,material('#77654d',{side:T.DoubleSide}),.05);
    const count=Math.floor((e-a)/2.75);
    for(let i=0;i<=count;i++)on(a+(e-a)*i/count,7.04,.20,2.50,.38,blue,.25);
    for(let i=0;i<count;i++)on(a+(e-a)*(i+.5)/count,6.64,1.10,1.68,.09,pane,.078);
    const mid=p.at((a+e)/2);
    for(const [y,h,d] of [[5.78,.16,.50],[8.39,.17,.94]])box(mid.x+mid.nx*d/2,y,mid.z+mid.nz*d/2,e-a,h,d,pale,Math.atan2(mid.nx,mid.nz));
   }
   const n=Math.max(2,Math.min(4,Math.round((e-a)/4)));
   const geo=new T.CircleGeometry(.80,24);
   for(let i=0;i<n;i++){
    const s=a+(e-a)*(i+.5)/n,o=p.at(s);
    const rim=new T.Mesh(new T.RingGeometry(.69,.86,24),blue),glass=new T.Mesh(geo,pane);
    for(const [q,d] of [[rim,.09],[glass,.075]]){q.position.set(o.x+o.nx*d,2.88,o.z+o.nz*d);q.rotation.y=Math.atan2(o.nx,o.nz);root.add(q);}
    on(s,2.88,.055,1.38,.05,pale,.12);on(s,2.88,1.38,.047,.05,pale,.12);
   }
  }
 }
 const fixtures=eastFixtures&&officeEastFixtures(p);
 if(fixtures){
  const {vent:v,plate:f}=fixtures;
  const slate=material('#333732'),metal=material('#777668'),cream=material('#cec5aa');
  on(v.s,v.y,v.w,v.h,.08,metal,.11);
  on(v.s,v.y,v.w-.105,v.h-.083,.025,slate,.16);
  for(let i=0;i<4;i++)on(v.s,v.y+(i-1.5)*.084,v.w-.10,.021,.065,metal,.19);
  on(v.s,v.y-v.h*.5,v.w+.12,.072,.16,pale,.18);
  // Raised pale plaque on the outer face of the rib; the lettering is not resolved.
  on(f.s,f.y,f.w+.038,f.h+.038,.068,metal,.58);
  on(f.s,f.y,f.w,f.h,.021,cream,.627);
 }
 // The street photos show two glazed openings and a solid center at the
 // chamfer. Dress the wall surface only; the mapped entry and steps stay put.
 if(doubleEntry){
  const surround=material('#315164'),darkStripe=material('#395565');
  const lightStripe=material('#a9ac9d'),doorFrame=material('#27434e');
  for(const bay of officeEntryBays(p)){
   const {center:s,width:w,height:h}=bay;
   on(s,h/2,w,h,.10,surround,.105);
   on(s,1.30,1.84,2.60,.075,pane,.18);
   on(s,1.30,.060,2.60,.066,doorFrame,.238);
   on(s,2.58,1.90,.077,.064,doorFrame,.238);
   for(const side of [-1,1]){
    on(s+side*1.17,h/2,.45,h,.07,darkStripe,.18);
    for(let i=0;i<8;i++)on(s+side*1.17,.23+i*.312,.41,.105,.035,lightStripe,.235);
    on(s+side*.94,h/2,.07,h,.068,doorFrame,.235);
   }
   on(s,.045,w,.09,.16,pale,.143);
  }
 }else{
  for(const s of [-3.6,0,3.6]){
   on(p.center+s,1.58,2.23,3.13,.12,pale,.075);
   on(p.center+s,1.54,1.71,2.95,.065,blue,.16);
   on(p.center+s,1.63,1.39,2.42,.045,pane,.205);
   for(const y of [.68,1.36,2.04,2.72])on(p.center+s,y,1.7,.07,.07,blue,.235);
  }
 }
 const awning=box(p.x+p.nx*.62,4.46,p.z+p.nz*.62,14.4,.21,2.95,gold,Math.atan2(p.nx,p.nz));awning.castShadow=true;
 box(p.x+p.nx*.62,4.55,p.z+p.nz*.62,14.42,.07,2.97,pale,Math.atan2(p.nx,p.nz));
 const letters=canvas(512,96,c=>{c.font='900 75px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#283334';['P','T','T'].forEach((a,i)=>c.fillText(a,103+i*153,51));});
 ribbon(p.center-5.8,p.center+5.8,3.40,4.20,material('#fff',{map:letters,alphaTest:.35,side:T.DoubleSide}),.05);
 // The old two-tone box is still available at the same camera for comparison.
 const piers=officeCanopyPiers(p);
 if(tiledCanopy){
  const band=canvas(1024,24,c=>{
   c.fillStyle='#634b37';c.fillRect(0,0,1024,24);
   for(let i=0;i<64;i++){
    c.fillStyle=['#a47750','#b38358','#986c4c','#b48b60'][(i*3+Math.floor(i/7))%4];
    c.fillRect(i*16+1,2,14,20);
   }
  });
  box(p.x+p.nx*2.101,4.46,p.z+p.nz*2.101,14.4,.15,.018,
   material('#ffffff',{map:band}),Math.atan2(p.nx,p.nz));
  const pierTile=canvas(96,256,c=>{
   c.fillStyle='#bebdb0';c.fillRect(0,0,96,256);
   c.strokeStyle='#919387';c.lineWidth=.85;
   for(let x=0;x<96;x+=16){c.beginPath();c.moveTo(x,0);c.lineTo(x,256);c.stroke();}
   for(let y=0;y<256;y+=16){c.beginPath();c.moveTo(0,y);c.lineTo(96,y);c.stroke();}
  });
  const tile=material('#ffffff',{map:pierTile});
  for(const {x,z,radius,height,baseHeight} of piers){
   for(const [low,high,r,mat] of [[.01,baseHeight,radius+.015,ochre],[baseHeight,height+.04,radius,tile]]){
    const pier=new T.Mesh(new T.CylinderGeometry(r,r,high-low,16),mat);
    pier.position.set(x,(low+high)/2,z);pier.receiveShadow=true;root.add(pier);
   }
  }
 }else{
  for(const {x,z,height} of piers)box(x,2.17,z,.42,height,.42,pale,Math.atan2(p.nx,p.nz));
 }
 // Coalesce opaque facade boxes without changing their materials or positions.
 // Keep spatial culling local to each section of the frontage.
 if(batchBoxes){
  const boxes=new Map();
  for(const o of root.children){
   if(o.geometry!==boxGeo||o.name||o.material.transparent||o.material.alphaTest>0)continue;
   let groups=boxes.get(o.material);
   if(!groups)boxes.set(o.material,groups=new Map());
   const key=(o.castShadow?1:0)+':'+(o.receiveShadow?1:0)+':'+Math.floor(((o.position.x-p.x)*(-p.nz)+(o.position.z-p.z)*p.nx+8)/16);
   let list=groups.get(key);
   if(!list)groups.set(key,list=[]);
   list.push(o);
  }
  for(const [mat,groups] of boxes)for(const members of groups.values()){
   if(members.length<2)continue;
   const mesh=new T.InstancedMesh(boxGeo,mat,members.length);
   mesh.castShadow=members[0].castShadow;mesh.receiveShadow=members[0].receiveShadow;
   members.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);root.remove(o);});
   mesh.computeBoundingSphere();
   root.add(mesh);
  }
 }
 if(roofWings)addOfficeRoof(root,b);
 if(skyline)addOfficeSkyline(root,b,p);
 return root;
}

// Short portions visible beside the perron in the 2023 and 2024 publications.
// Do not fill the obscured ends or draw a fence across the doors.
export function officePerronRails(p,ground,free){
 if(!p||p.total<50)return [];
 return [[-14.2,-7.2],[7.2,14.2]].flatMap(([a,b])=>{
  const at=t=>{
   const f=p.at(p.center+a+t*(b-a));
   return [f.x+f.nx*2.35,f.z+f.nz*2.35];
  };
  if(!Array.from({length:29},(_,i)=>at(i/28)).every(([x,z])=>{
   const lateral=(x-p.x)*(-p.nz)+(z-p.z)*p.nx;
   return Math.abs(lateral)>5.85&&free(x,z,.13)&&Number.isFinite(ground(x,z));
  }))return [];
  const posts=Array.from({length:6},(_,i)=>{const [x,z]=at(i/5);return [x,ground(x,z)+.04,z];});
  return [posts];
 });
}

export function buildOfficePerronRails(runs,add){
 const mat=material('#484741');
 const bar=(a,b,w,depth)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A);
  const g=new T.BoxGeometry(w,D.length(),depth);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.normalize()));
  const c=A.lerp(B,.5);g.translate(c.x,c.y,c.z);add(g,mat,c.x,c.z);
 };
 const up=([x,y,z],h)=>[x,y+h,z];
 for(const run of runs){
  run.forEach(a=>bar(a,up(a,.98),.067,.067));
  for(let i=1;i<run.length;i++)for(const h of [.31,.63,.94])
   bar(up(run[i-1],h),up(run[i],h),.038,.036);
 }
}


// Silhouettes visible from the street in Le360 Afrique's 2024 view.
// Locations are estimated along the surveyed frontage, not surveyed roof equipment.
export function officeSkylinePlan(b){
 const p=officeFrontPlan(b);
 if(!p)return [];
 return [[-16,'mast',4.7],[9,'rack',1.18],[13,'rack',1.55],[16.4,'dish',1.28],[18.1,'dish',1.95]].map(([delta,kind,height])=>{
  const a=p.at(p.center+delta);
  return {kind,height,x:a.x-a.nx*1.12,z:a.z-a.nz*1.12};
 });
}
export function addOfficeSkyline(root,b,p){
 const steel=material('#595955',{side:T.DoubleSide}),light=material('#97958b',{side:T.DoubleSide});
 const up=new T.Vector3(0,1,0);
 for(const [i,item] of officeSkylinePlan(b).entries()){
  const group=new T.Group();group.name='PTT � '+item.kind;
  group.position.set(item.x,b.h+.1,item.z);group.rotation.y=Math.atan2(p.nx,p.nz)+i*.12;root.add(group);
  function bar(a,b,r=.022,mat=steel){
   const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start);
   const o=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),7),mat);
   o.position.copy(start.lerp(end,.5));o.quaternion.setFromUnitVectors(up,dir.normalize());group.add(o);
  }
  const h=item.height;
  bar([0,0,0],[0,h,0],.04);
  if(item.kind==='rack'){
   for(const side of [-1,1]){
    bar([side*.32,0,0],[side*.32,h*.92,0]);
    bar([side*.32,.06,0],[0,h*.8,0],.016);
   }
   for(const y of [.35,.7,.9])bar([-.38,h*y,0],[.38,h*y,0]);
  }else if(item.kind==='dish'){
   const r=i===3?.43:.54,profile=Array.from({length:10},(_,k)=>new T.Vector2(r*k/9,.16*(k/9)**2));
   const dish=new T.Mesh(new T.LatheGeometry(profile,24),i===3?light:steel);
   dish.position.set(0,h,0);dish.rotation.x=1.04;group.add(dish);
   bar([0,h-.23,0],[0,h+.23,.42],.019);
  }
 }
}

// Single swept arm on the east approach, as seen from across the street.
// The position is estimated. Reject the pole if the mapped paving is occupied.
export function addOfficeLamp(scene,world,building){
 const p=officeFrontPlan(building);
 if(!p)return null;
 const f=p.at(p.center+10.7);
 for(const d of [4.85,4.1,3.55,3.05]){
  const x=f.x+d*f.nx,z=f.z+d*f.nz;
  if(world.roadSurfaceAt(x,z)||world.blocked(x,z,.48))continue;
  const root=new T.Group();root.name='PTT � lampadaire du parvis';
  root.position.set(x,world.surfaceY(x,z)-.1,z);
  root.rotation.y=Math.atan2(f.nx,f.nz);
  const steel=material('#8b8981'),dark=material('#454947');
  function part(geometry,mat,y,z=0,tilt=0){
   const o=new T.Mesh(geometry,mat);o.position.set(0,y,z);
   o.rotation.x=tilt;o.castShadow=true;root.add(o);
  }
  part(new T.CylinderGeometry(.055,.122,12.25,10),steel,6.125);
  part(new T.CylinderGeometry(.145,.215,1.18,10),dark,.59);
  for(const y of [1.18,3.24,3.66,12.16])part(new T.CylinderGeometry(.134,.134,.066,10),dark,y);
  part(new T.CylinderGeometry(.04,.053,1.38,8),steel,12.51,.61,1.12);
  part(new T.BoxGeometry(.4,.13,1.06),dark,12.85,1.43,-.23);
  part(new T.BoxGeometry(.32,.058,.81),material('#d4d0be'),12.77,1.45,-.23);
  scene.add(root);
  const previous=world.blocked;
  world.blocked=(px,pz,r=.35)=>Math.hypot(x-px,z-pz)<.21+r||previous(px,pz,r);
  return root;
 }
 return null;
}
