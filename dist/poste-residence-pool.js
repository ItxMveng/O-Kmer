import * as T from 'three';
import {RESIDENCE_IDS} from './poste-residences.js';

const X=235.1,Z=89.8;
const cos=Math.cos(-.329),sin=Math.sin(-.329);
const half={waterU:12.45,waterV:4.22,deckU:15.15,deckV:6.25,outerU:20.55,outerV:11.35};
export function poolXZ(u,v){return [X+u*cos-v*sin,Z+u*sin+v*cos];}
function local(x,z){return [(x-X)*cos+(z-Z)*sin,-(x-X)*sin+(z-Z)*cos];}
const contains=world=>RESIDENCE_IDS.every(id=>world.buildings.some(b=>String(b.id)===id));
function sampleRect(U,V,n=5){
 return Array.from({length:(n+1)**2},(_,i)=>[-U+2*U*(i%(n+1))/n,-V+2*V*Math.floor(i/(n+1))/n]);
}
export function residencePoolPlan(world){
 if(!contains(world))return null;
 const h=half;
 const sites=sampleRect(h.outerU,h.outerV,12).map(p=>poolXZ(...p));
 if(sites.some(([x,z])=>world.roadSurfaceAt(x,z)||world.surfaceAt(x,z)||world.blocked(x,z,.20)||
      world.surfaceY(x,z)-world.groundY(x,z)>.02))return null;
 const ground=(u,v)=>world.groundY(...poolXZ(u,v));
 const deckY=Math.max(...sampleRect(h.deckU,h.deckV,8).map(([u,v])=>ground(u,v)))+.23;
 function profile(u,v){
  const k=Math.max(0,(Math.abs(u)-h.deckU)/(h.outerU-h.deckU),(Math.abs(v)-h.deckV)/(h.outerV-h.deckV));
  const y=ground(u,v);
  return k>=1?y:y+(deckY-y)*(1-k);
 }
 const support=(x,z)=>{const [u,v]=local(x,z);return Math.abs(u)<=h.outerU&&Math.abs(v)<=h.outerV?profile(u,v):-Infinity;};
 const blocked=(x,z,r=.35)=>{const [u,v]=local(x,z);return Math.abs(u)<h.waterU+.16+r&&Math.abs(v)<h.waterV+.16+r;};
 return {...h,deckY,waterY:deckY-.175,profile,support,blocked};
}

function surface(rect,height,scale=3){
 const [a,b,c,d]=rect,nu=Math.max(1,Math.ceil((b-a)/.76)),nv=Math.max(1,Math.ceil((d-c)/.76));
 const positions=[],uv=[];
 const push=(u,v)=>{const [x,z]=poolXZ(u,v);positions.push(x,height(u,v),z);uv.push(u/scale,v/scale);};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const l=a+(b-a)*i/nu,r=a+(b-a)*(i+1)/nu,n=c+(d-c)*j/nv,s=c+(d-c)*(j+1)/nv;
  push(l,n);push(l,s);push(r,n);push(r,n);push(l,s);push(r,s);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 return geo;
}
function texture(water){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const g=cv.getContext('2d');
 if(water){
  g.fillStyle='#22a0ba';g.fillRect(0,0,128,128);
  const px=g.getImageData(0,0,128,128);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const k=(x+y*128)*4,w=5*Math.sin((x+y*1.5)*Math.PI/16)+3*Math.cos((y-x*.5)*Math.PI/8);
   for(let c=0;c<3;c++)px.data[k+c]+=w;
  }
  g.putImageData(px,0,0);
 }else{
  g.fillStyle='#a49c86';g.fillRect(0,0,128,128);
  const palette=['#c2bbab','#bbb3a2','#c6bdab'];
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   g.fillStyle=palette[(i*i+j*13)%3];g.fillRect(i*16+.4,j*16+.4,15.2,15.2);
  }
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return map;
}
const ring=(u,v,w,h)=>[[-u,-w,-v,v],[w,u,-v,v],[-w,w,-v,-h],[-w,w,h,v]];
export function addResidencePool(scene,world,enabled=true){
 const p=residencePoolPlan(world);
 if(!p||!enabled)return p;
 const root=new T.Group();root.name='Résidences – bassin et plage';
 const make=(spec)=>new T.MeshStandardMaterial({side:T.DoubleSide,...spec});
 const stone=make({map:texture(false),roughness:.89});
 const approach=make({color:'#94927a',roughness:.96});
 const coping=make({color:'#dedbd1',roughness:.84});
 const water=make({map:texture(true),roughness:.28,metalness:.06});
 const put=(rect,y,mat,scale)=>{
  const m=new T.Mesh(surface(rect,y,scale),mat);m.receiveShadow=true;root.add(m);
 };
 for(const rect of ring(p.outerU,p.outerV,p.deckU,p.deckV))put(rect,(u,v)=>p.profile(u,v)+.014,approach);
 for(const rect of ring(p.deckU,p.deckV,p.waterU,p.waterV))put(rect,()=>p.deckY+.016,stone,4.4);
 for(const rect of ring(p.waterU+.21,p.waterV+.21,p.waterU,p.waterV))put(rect,()=>p.deckY+.034,coping);
 put([-p.waterU,p.waterU,-p.waterV,p.waterV],()=>p.waterY,water,4.2);
 for(const [a,b,c,d] of [[-p.waterU,p.waterU,-p.waterV,-p.waterV],[-p.waterU,p.waterU,p.waterV,p.waterV],[-p.waterU,-p.waterU,-p.waterV,p.waterV],[p.waterU,p.waterU,-p.waterV,p.waterV]]){
  const [x,z]=poolXZ((a+b)/2,(c+d)/2);
  const m=new T.Mesh(new T.BoxGeometry(Math.max(.05,b-a),.20,Math.max(.05,d-c)),coping);
  m.rotation.y=.329;m.position.set(x,p.deckY-.065,z);root.add(m);
 }
 scene.add(root);return p;
}

export function residencePoolCamera(world,wide=false){
 if(!contains(world))return null;
 if(wide)return {x:249,z:131,eye:34,targetX:239,targetZ:59,rise:9.5,fov:66,minAspect:4/3};
 for(const [x,z] of [[216,105],[214,106],[219,108]]){
  if(!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.45))return {x,z,eye:1.75,targetX:238,targetZ:72,rise:3.3,fov:66,minAspect:4/3};
 }
 return null;
}
