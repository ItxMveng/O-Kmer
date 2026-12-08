import * as T from 'three';
import {segmentDistance} from './world-math.js';
import {pilotRoadside} from './poste-pilot.js';

export const SNI_ACCESS=Object.freeze({
 ways:Object.freeze(['221789070','221791142','221791090','1546904658']),
 gap:Object.freeze([172.5,184.8]),
});
const HEDGES=[
 [[101.14,-138.73],[82.56,-120.94],[81.71,-120.13],[81.49,-119.26],[81.49,-118],[81.89,-115.95],[93.44,-92.4],[94.71,-91.18],[96.12,-90.19],[98.55,-89.03],[126.57,-83.79]],
 [[126.57,-83.79],[140.96,-81.09],[143.04,-80.70],[162.12,-76.81]],
 [[194.05,-75.77],[197.93,-76.04],[200.10,-76.62]],
];
// Solid sides of the opening as seen in the street photo; their dimensions are
// estimated and the access is left open where the service way goes through.
const WALLS=[
 {a:[162.1,-77.7],b:[172.1,-76.06],low:1.75,high:2.08},
 {a:[187.35,-76.25],b:[194.25,-77.08],low:2.47,high:2.11,sign:true},
];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const quad=(a,b)=>{const d=dist(a,b);return d>.001?[(b[1]-a[1])/d,(a[0]-b[0])/d]:[0,0];};
const off=(p,n,d)=>[p[0]+n[0]*d,p[1]+n[1]*d];
const toLot=p=>{const x=144-p[0],z=-111-p[1],d=Math.hypot(x,z)||1;return[x/d,z/d];};

export function planSniEntry(world,protectedSites=[]){
 const hedge=[],walls=[],paving=[];
 const safe=p=>!world.roadSurfaceAt(p[0],p[1])&&!world.blocked(p[0],p[1],.10)&&!protectedSites.some(s=>Math.hypot(s.x-p[0],s.z-p[1])<2.8);
 const inAccess=([x,z])=>z>-90&&x>SNI_ACCESS.gap[0]&&x<SNI_ACCESS.gap[1];
 function band(a,b,half){
  const n=quad(a,b);
  return [off(a,n,half),off(b,n,half),off(b,n,-half),off(a,n,-half)];
 }
 function safeBand(a,b,half,denyAccess=true){
  return [a,lerp(a,b,.5),b,...band(a,b,half)].every(p=>safe(p)&&(!denyAccess||!inAccess(p)));
 }
 for(const path of HEDGES){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],l=dist(a,b),count=Math.max(1,Math.ceil(l/1.36));
   for(let j=0;j<count;j++){
    const u=lerp(a,b,j/count),v=lerp(a,b,(j+1)/count);
    const shift=[0,.38,.76,1.14].find(d=>safeBand(off(u,toLot(u),d),off(v,toLot(v),d),.63));
    if(shift===undefined)continue;
    const A=off(u,toLot(u),shift),B=off(v,toLot(v),shift),m=lerp(A,B,.5);
    hedge.push({a:A,b:B,band:band(A,B,.55),h:1.17+.12*Math.sin(m[0]*.43+m[1]*.19)});
    // Front paving is modeled only where a clear strip remains between hedge and road.
    const n=quad(A,B),sign=((144-m[0])*n[0]+(-111-m[1])*n[1])>0?-1:1;
    const P=off(A,n,1.28*sign),Q=off(B,n,1.28*sign);
    if(safeBand(P,Q,.54))paving.push(band(P,Q,.54));
   }
  }
 }
 for(const w of WALLS){
  const found=[0,.38,.76,1.14,1.52].find(d=>safeBand(off(w.a,[0,-1],d),off(w.b,[0,-1],d),.33));
  if(found!==undefined){const a=off(w.a,[0,-1],found),b=off(w.b,[0,-1],found);walls.push({...w,a,b,band:band(a,b,.25)});}
 }
 return {hedge,walls,paving};
}
export function sniEntryCamera(world){
 for(const target of [[162,-51],[158,-49],[152,-48],[169,-49],[145,-57]]){
  const p=pilotRoadside(world,target,{maxDistance:15});
  if(p)return {x:p.x,z:p.z,eye:1.74,targetX:171,targetZ:-84,rise:2.4,fov:56};
 }
 return null;
}
function texture(w,h,draw,repeat=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=6;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 return t;
}
const frac=x=>x-Math.floor(x);
const noise=n=>frac(Math.sin(n*12.9898+78.233)*43758.5453);
function hedgeMap(){
 return texture(256,256,g=>{
  g.fillStyle='#28331b';g.fillRect(0,0,256,256);
  const a=['#324523','#40552b','#536635','#617645','#68794a','#465831','#70804b','#394c2a'];
  for(let i=0;i<2590;i++){
   const x=noise(i*4+1)*256,y=noise(i*4+2)*256,k=1.5+noise(i*4+3)*3.25;
   g.fillStyle=a[i%a.length];
   for(const dx of [-256,0,256])for(const dy of [-256,0,256]){
    if(x+dx+k<0||x+dx-k>256||y+dy+k<0||y+dy-k>256)continue;
    g.beginPath();g.ellipse(x+dx,y+dy,k,k*.37,noise(i*1.5)*Math.PI*2,0,Math.PI*2);g.fill();
   }
  }
 },true);
}
function wallMap(){
 return texture(128,128,g=>{
  g.fillStyle='#574843';g.fillRect(0,0,128,128);
  for(let i=0;i<1500;i++){g.fillStyle=i%2?'#ffffff0d':'#14090018';g.fillRect(noise(i*2)*128,noise(i*2+1)*128,.65+i%3,.7+i%2);}
 },true);
}
function signMap(){
 return texture(384,224,g=>{
  g.fillStyle='#deded3';g.fillRect(0,0,384,224);
  g.textBaseline='alphabetic';g.font='800 152px Arial';
  for(const [letter,x,color] of [['s',37,'#45651d'],['n',133,'#6a5142'],['ı',242,'#476b25']]){
   g.fillStyle=color;g.fillText(letter,x,151);
  }
  g.beginPath();g.fillStyle='#98382d';g.arc(269,41,12,0,Math.PI*2);g.fill();
  g.fillStyle='#352e27';g.font='bold 14px Arial';g.fillText('SOCIÉTÉ NATIONALE D’INVESTISSEMENT',34,177);
 });
}
export function addSniEntry(scene,world,protectedSites=[]){
 const plan=planSniEntry(world,protectedSites);
 const root=new T.Group();root.name='Abords SNI — façade rue Many Ewondo';scene.add(root);
 const geo=()=>({p:[],uv:[]}),shrub=geo(),base=geo(),brick=geo(),leaves=[];
 function face(bucket,a,b,c,d,uv){
  for(const i of [0,1,2,0,2,3]){bucket.p.push(...[a,b,c,d][i]);bucket.uv.push(...uv[i]);}
 }
 const at=(p,h)=>[p[0],world.surfaceY(p[0],p[1])+h,p[1]];
 function skin(bucket,q,h0,h1,foot=.02){
  const corners=q.map((p,i)=>at(p,i===0||i===3?h0:h1)),l=q.map(p=>at(p,foot));
  for(let j=0;j<4;j++){
   const k=(j+1)%4,d=dist(q[j],q[k]);
   face(bucket,l[j],l[k],corners[k],corners[j],[[0,0],[d,0],[d,1],[0,1]]);
  }
  const w=dist(q[0],q[1]);face(bucket,corners[3],corners[2],corners[1],corners[0],[[0,0],[w,0],[w,1],[0,1]]);
 }
 for(const {a,b,band,h} of plan.hedge){
  skin(base,band,.31,.31,.015);skin(shrub,band,h,h+.035,.31);
  const ab=dist(a,b),n=quad(a,b);
  for(let k=0;k<Math.ceil(ab*14);k++){
   const s=noise(19*k+31*a[0]+17*b[1]),d=(noise(k*5+a[0])-.5)*1.02,p=off(lerp(a,b,s),n,d);
   leaves.push({p,h:h+(noise(k*7+b[1])-.35)*.135,k:k+ab});
  }
 }
 for(const w of plan.walls){
  skin(brick,w.band,w.low,w.high);
  if(w.sign){
   const mp=lerp(w.a,w.b,.54),n=quad(w.a,w.b);if(n[1]<0){n[0]*=-1;n[1]*=-1;}
   const q=new T.Mesh(new T.PlaneGeometry(3.55,2.06),new T.MeshStandardMaterial({map:signMap(),roughness:.80}));
   q.rotation.y=Math.atan2(n[0],n[1]);q.position.set(...at(off(mp,n,.27),1.25));root.add(q);
  }
 }
 function mesh(bucket,color,map){
  if(!bucket.p.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(bucket.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(bucket.uv,2));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,map,roughness:.91,side:T.DoubleSide}));o.receiveShadow=true;root.add(o);
 }
 mesh(base,'#63544d',wallMap());mesh(shrub,'#a8b490',hedgeMap());mesh(brick,'#988279',wallMap());
 if(leaves.length){
  const geo=new T.IcosahedronGeometry(1,0),m=new T.MeshStandardMaterial({color:'#fff',roughness:.88}),q=new T.InstancedMesh(geo,m,leaves.length),o=new T.Object3D();
  const tones=['#465c2c','#576b36','#5c7139','#687e49','#3b4e29','#607542'].map(h=>new T.Color(h));
  leaves.forEach(({p,h,k},i)=>{const d=.037+noise(i+k)*.048;o.position.set(...at(p,h));o.scale.set(d*1.66,d*.56,d);o.rotation.set(noise(i)*.45,noise(i*3)*6.28,noise(i*7)*.8);o.updateMatrix();q.setMatrixAt(i,o.matrix);q.setColorAt(i,tones[i%tones.length]);});
  q.instanceMatrix.needsUpdate=true;root.add(q);
 }
 if(plan.paving.length){
  const t=texture(128,128,g=>{
   g.fillStyle='#bba98f';g.fillRect(0,0,128,128);
   for(let row=0;row<8;row++)for(let j=-1;j<8;j++){
    g.fillStyle=['#a89a87','#a38b7b','#ad9e89','#b1997e'][Math.floor(noise(row*98+j)*4)];
    g.fillRect(j*16+(row%2)*8+.55,row*16+.51,15,14.95);
   }
  },true);
  const triangles=plan.paving.flatMap(p=>[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]),g=world.drapedGeometry(triangles,.184,2.8);
  if(g){const o=new T.Mesh(g,new T.MeshStandardMaterial({map:t,color:'#b7ab98',roughness:.89,side:T.DoubleSide}));o.receiveShadow=true;root.add(o);}
 }
 return {hedge:plan.hedge.length,paving:plan.paving.length,walls:plan.walls.length,sign:plan.walls.some(w=>w.sign),
  blocked:(x,z,r=.35)=>plan.hedge.some(q=>segmentDistance(x,z,q.a,q.b)<r+.54)||plan.walls.some(q=>segmentDistance(x,z,q.a,q.b)<r+.25)};
}
