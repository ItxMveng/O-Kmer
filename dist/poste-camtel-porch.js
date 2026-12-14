import * as T from 'three';
import {insidePolygon} from './world-math.js';
import {POSTE_BUILDINGS} from './poste-facades.js';

// The mapped shape includes the low entrance canopy at its south-east end.
// Keep the full ground footprint, but don't extrude the canopy to tower height.
export function camtelPorchPlan(b){
 if(!b||String(b.id)!==POSTE_BUILDINGS.camtel||b.points?.length!==21)return null;
 const p=b.points,core=[...p.slice(10,20),p[0],p[10]];
 const porch=[...p.slice(0,11),p[0]];
 const [a,e]=[p[3],p[4]],dx=e[0]-a[0],dz=e[1]-a[1],w=Math.hypot(dx,dz);
 if(w<8)return null;
 const ux=dx/w,uz=dz/w,x=(a[0]+e[0])/2,z=(a[1]+e[1])/2;
 const k=insidePolygon(x-uz*.55,z+ux*.55,porch)?1:-1,nx=k*uz,nz=-k*ux;
 const local=(u,v)=>[x+ux*u+nx*v,z+uz*u+nz*v];
 const columns=[[-3.25,-1.35],[3.25,-1.35],[-3.25,-4.75],[3.25,-4.75]].map(([u,v])=>local(u,v));
 if(!columns.every(([x,z])=>insidePolygon(x,z,porch)))return null;
 return {core,porch,x,z,nx,nz,ux,uz,w,local,columns,y:b.baseY??0,underside:3.0,fascia:.75};
}

export function camtelPorchCamera(world,p){
 if(!p)return null;
 for(const d of [23,27,32,38,44])for(const u of [-8,-14,8,0,14]){
  const [x,z]=p.local(u,d);
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.56))return {x,z,eye:1.75,targetX:p.x,targetZ:p.z,rise:3.6,fov:43};
 }
 return null;
}

export function camtelThresholdGeometry(p){
 if(!p?.porch||!Number.isFinite(p.y))return null;
 const shape=new T.Shape(p.porch.map(([x,z])=>new T.Vector2(x,-z)));
 const geo=new T.ShapeGeometry(shape);
 geo.rotateX(-Math.PI/2);geo.translate(0,.026,0);
 const pos=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)-p.x,z=pos.getZ(i)-p.z;
  uv.setXY(i,(x*p.ux+z*p.uz)/2.64,(x*p.nx+z*p.nz)/2.64);
 }
 return geo;
}

function addCamtelThreshold(root,p){
 const geo=camtelThresholdGeometry(p);
 if(!geo)return;
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d');
 for(let i=0;i<16;i++){
  const x=(i%4)*64,y=Math.floor(i/4)*64;
  g.fillStyle=['#bdad91','#c7b99f','#c4b397','#cabcaa','#bcae96'][(i*7+Math.floor(i/4))%5];
  g.fillRect(x,y,64,64);
  for(let k=0;k<95;k++){
   const j=(i*701+k*311)%4093;
   g.fillStyle=k%2?'rgba(75,58,43,.035)':'rgba(250,246,226,.13)';
   g.fillRect(x+(j%61)+1,y+(Math.floor(j/61)%61)+1,1+(k%4),1+(k%2));
  }
 }
 g.strokeStyle='#8c7e68';g.lineWidth=1.6;
 for(let u=0;u<=256;u+=64){
  g.beginPath();g.moveTo(u,0);g.lineTo(u,256);g.moveTo(0,u);g.lineTo(256,u);g.stroke();
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.89,side:T.DoubleSide}));
 mesh.name='Camtel — dalles du seuil sous le porche';mesh.receiveShadow=true;root.add(mesh);
 const corners=[[-3.70,-.47],[3.70,-.47],[3.70,-.76],[-3.70,-.76]].map(([u,v])=>p.local(u,v));
 if(!corners.every(q=>insidePolygon(...q,p.porch)))return;
 const [x,z]=p.local(0,-.615);
 const strip=new T.Mesh(new T.BoxGeometry(7.4,.009,.29),new T.MeshStandardMaterial({color:'#77736b',roughness:.94}));
 strip.position.set(x,.034,z);strip.rotation.y=Math.atan2(p.nx,p.nz);strip.receiveShadow=true;
 strip.name='Camtel — bande minérale sombre du seuil';root.add(strip);
}

export function addCamtelPorch(scene,p,{threshold=true}={}){
 if(!p)return 0;
 const root=new T.Group();root.name='Camtel — porche de la tour';root.position.y=p.y;scene.add(root);
 if(threshold)addCamtelThreshold(root,p);
 const make=(color,rest={})=>new T.MeshStandardMaterial({color,roughness:.8,...rest});
 const map=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');
  g.fillStyle='#8c8170';g.fillRect(0,0,128,64);
  for(let j=0;j<8;j++)for(let i=0;i<16;i++){
   g.fillStyle=['#c9bdab','#bcb29f','#d3c6b3','#c5b9a2'][(5*i+9*j+(i*j)%5)%4];g.fillRect(8*i+1,8*j+1,7,7);
  }
  const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;return m;
 })();
 const pale=make('#c5b89f'),side=make('#ffffff',{map}),edge=make('#704f44'),glass=make('#243435',{roughness:.38});
 const ceiling=make('#69625a',{metalness:.28}),beam=new T.BoxGeometry(1,1,1);
 function box(x,y,z,w,h,d,m,yaw=0){
  const o=new T.Mesh(beam,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.y=yaw;o.castShadow=o.receiveShadow=true;root.add(o);
 }
 const top=p.underside+p.fascia;
 const shape=new T.Shape(p.porch.map(([x,z])=>new T.Vector2(x,-z)));
 const canopy=new T.ExtrudeGeometry(shape,{depth:p.fascia,bevelEnabled:false});
 canopy.rotateX(-Math.PI/2);canopy.translate(0,p.underside,0);
 const slab=new T.Mesh(canopy,[ceiling,pale]);slab.castShadow=slab.receiveShadow=true;root.add(slab);
 for(let i=0;i<p.porch.length-1;i++){
  const [a,b]=[p.porch[i],p.porch[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
  if(w<.25)continue;
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,yaw=-Math.atan2(dz,dx);
  box(x,p.underside+p.fascia*.52,z,w+.035,p.fascia*.94,.045,side,yaw);
  box(x,p.underside+p.fascia*.52,z,w+.062,.075,.066,edge,yaw);
 }
 const yaw=Math.atan2(p.nx,p.nz);
 for(const [x,z] of p.columns)box(x,p.underside/2,z,.49,p.underside,.54,pale,yaw);
 const [gx,gz]=p.local(0,-5.24);
 box(gx,1.42,gz,6.6,2.63,.19,glass,yaw);
 for(const u of [-3.23,-1.62,0,1.62,3.23]){
  const [x,z]=p.local(u,-5.10);box(x,1.42,z,.078,2.64,.07,edge,yaw);
 }
 const c=document.createElement('canvas');c.width=640;c.height=112;
 const g=c.getContext('2d');g.font='bold 99px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#eeeae2';g.fillText('camtel',320,55,576);
 const signMap=new T.CanvasTexture(c);signMap.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(p.w*.65,.75),new T.MeshBasicMaterial({map:signMap,transparent:true,alphaTest:.3}));
 sign.rotation.y=yaw;sign.position.set(p.x+p.nx*.06,top-.36,p.z+p.nz*.06);root.add(sign);
 return p.columns.length;
}
