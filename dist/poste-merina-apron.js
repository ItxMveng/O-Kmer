import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import {MERINA_ID,merinaPlan} from './poste-merina.js';
import {insidePolygon,segmentDistance,segmentBlocker} from './world-math.js';

export function planMerinaApron(world,protectedSites=[],{detail=true,street=true,landscaping=true}={}){
 const b=world.buildings.find(o=>String(o.id)===MERINA_ID),model=merinaPlan(b,{street});
 if(!model)return null;
 const n=model.length,a=street?model.end:model.a,e=street?model.a:model.end;
 const ux=(e[0]-a[0])/n,uz=(e[1]-a[1])/n;
 const mx=(a[0]+e[0])/2,mz=(a[1]+e[1])/2;
 const flip=insidePolygon(mx+uz*.2,mz-ux*.2,b.points)?-1:1;
 const nx=uz*flip,nz=-ux*flip;
 const at=(u,d)=>[a[0]+ux*u+nx*d,a[1]+uz*u+nz*d];
 const safe=([x,z])=>!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk&&!world.blocked(x,z,.12)
  &&!protectedSites.some(p=>Math.hypot(p.x-x,p.z-z)<2.1);
 const grid=(u0,u1,d0,d1)=>{
  const steps=Math.ceil((u1-u0)/.85);
  return Array.from({length:steps+1},(_,i)=>[at(u0+(u1-u0)*i/steps,d0),at(u0+(u1-u0)*i/steps,d1)]).flat();
 };
 const gate=[n*.615,n*.765];
 const fence=[];
 for(const d of (street?[1.72,1.58,1.45,1.88,2.1]:[6.8,6.1,5.5])){
  const half=street?.13:.25;
  const sections=street?[[gate[0]-7.4,gate[0]],[gate[1],n-.74]]:[[.58,gate[0]],[gate[1],n-.58]];
  if(!sections.every(([x,y])=>grid(x,y,d-half,d+half).every(safe)))continue;
  for(const [x,y] of sections)fence.push({a:at(x,d),b:at(y,d),u0:x,u1:y,d});
  break;
 }
 const paving=[];
 for(let u=.48;u<n-1.10;u+=1.2)for(let d=.54;d<(street?2.20:6.02);d+=1.0){
  const end=Math.min(d+1,street?2.56:6.54);
  const q=[at(u,d),at(u+1.20,d),at(u+1.20,end),at(u,end)];
  if([...q,at(u+.60,(d+end)/2)].every(safe))paving.push(q);
 }
 // Approximate the terrace cover shown in the hotel's entrance photos.
 const awning={u0:street?n*.42:1.04,u1:street?n*.565:n*.508,d0:street?.56:.23,d1:street?1.32:3.58,y:(b.baseY??world.surfaceY(mx,mz))+3.12};
 const posts=[awning.u0+.1,awning.u1-.1].map(u=>at(u,awning.d1-.16));
 if(street)awning.y=Math.min(awning.y,Math.min(...posts.map(p=>world.surfaceY(...p)+3.7)));
 const coverClear=grid(awning.u0,awning.u1,awning.d0+.18,awning.d1).every(safe)&&posts.every(([x,z])=>{
  const h=awning.y-world.surfaceY(x,z);
  return h>2.2&&h<4.2;
 });
 const steps=[],parking=[];
 const local=(x,z)=>[(x-a[0])*ux+(z-a[1])*uz,(x-a[0])*nx+(z-a[1])*nz];
 if(detail&&fence.length){
  const u=n*.69,half=1.30,outer=street?fence[0].d-.13:2.76,inner=street?.46:.33,count=6;
  const bottom=world.surfaceY(...at(u,outer));
  const top=Math.max(bottom+.74,Math.min(bottom+.96,(b.baseY??bottom)+.78));
  const bands=Array.from({length:count},(_,i)=>{
   const d1=outer-(outer-inner)*i/count,d0=outer-(outer-inner)*(i+1)/count;
   const corners=[at(u-half,d0),at(u+half,d0),at(u+half,d1),at(u-half,d1)];
   return {u,half,d0,d1,corners,y:bottom+(top-bottom)*(i+1)/count};
  });
  const samples=bands.flatMap(s=>s.corners);
  // Accept the stairs only if the entire exterior flight stays on the apron.
  if(samples.every(safe)&&bands.every(s=>world.surfaceY(...at(u,(s.d0+s.d1)/2))<s.y-.02)){
   for(const s of bands)steps.push({...s,bottom:Math.min(bottom,...s.corners.map(p=>world.surfaceY(...p)))-.04});
  }
  for(const [x,seed] of (street?[[15.5,6],[26.1,3]]:[[2.93,6],[8.14,3]])){
   const d=street?fence[0].d-.82:fence[0].d-1.28,halfU=2.27,halfD=.82;
   const footprint=[-halfU,0,halfU].flatMap(a=>[-halfD,0,halfD].map(b=>at(x+a,d+b)));
   if(x+halfU>gate[0]-.75||x-halfU<.5||d-halfD<(street?.20:3.6)||!footprint.every(safe))continue;
   if(!street&&footprint.some(q=>!paving.some(poly=>insidePolygon(...q,poly)||poly.some((p,i)=>segmentDistance(...q,p,poly[(i+1)%poly.length])<.025))))continue;
   const y=footprint.map(p=>world.surfaceY(...p));
   if(Math.max(...y)-Math.min(...y)>.29)continue;
   parking.push({u:x,d,halfU,halfD,seed,point:at(x,d),y:Math.max(...y)+.15});
  }
 }
 const beds=[],pots=[];
 if(street&&landscaping&&fence.length===2){
  // The street photo shows a low hedge left of the door and pots on the
  // steps' flanks. Keep both away from the narrow pedestrian path.
  const s=fence[1],d=s.d-.68;
  for(let u=s.u0+.38;u<s.u1-.70;u+=.76){
   const u1=Math.min(u+.75,s.u1-.30);
   if(grid(u,u1,d-.23,d+.23).every(safe))beds.push({u0:u,u1,d});
  }
  for(const u of [n*.69-1.69,n*.69+1.69]){
   for(const d of [1.01,.81,.62]){
    const p=at(u,d);
    if(grid(u-.22,u+.22,d-.22,d+.22).every(safe)
       &&!beds.some(b=>u>=b.u0-.30&&u<=b.u1+.30&&Math.abs(d-b.d)<.48)){
     pots.push({u,d,point:p});break;
    }
   }
  }
 }
 return {at,local,rotation:Math.atan2(nx,nz),fence,gate,paving,awning:coverClear?{...awning,posts}:null,steps,parking,beds,pots};
}

export function addMerinaApron(scene,world,protectedSites=[],{detail=true,makeCar=null,street=true,landscaping=true}={}){
 const plan=planMerinaApron(world,protectedSites,{detail,street,landscaping});
 if(!plan)return null;
 const {at,local,rotation,fence,paving,awning,steps,beds,pots}=plan;
 const root=new T.Group();root.name='Hôtel Mérina – parvis';scene.add(root);
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.83,...props});
 const steel=mat('#303331'),stone=mat('#424641'),chalk=mat('#e2e0d1'),frame=mat('#785e46'),roof=mat('#92683c',{opacity:.63,transparent:true,side:T.DoubleSide});
 const joints=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#594d42';ctx.fillRect(0,0,128,128);
  const shades=['#a6917a','#b3a08c','#a49281','#9e8976','#b0a08b'];
  for(let j=0;j<8;j++)for(let i=-1;i<8;i++){ctx.fillStyle=shades[(i+1+j*13)%5];ctx.fillRect(i*16+(j%2)*8+.55,j*16+.55,15,15);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
 })();
 function box(w,h,d,x,y,z,m){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.rotation.y=rotation;mesh.receiveShadow=true;root.add(mesh);}
 function ppBox(w,h,d,u,depth,y,m){const [x,z]=at(u,depth);box(w,h,d,x,y,z,m);}
 if(paving.length){
  const geom=world.drapedGeometry(paving.flatMap(([a,b,c,d])=>[[a,b,c],[a,c,d]]),.145,2.4);
  if(geom){const mesh=new T.Mesh(geom,mat('#fff',{map:joints,side:T.DoubleSide}));mesh.receiveShadow=true;root.add(mesh);}
 }
 for(const s of fence){
  for(let u=s.u0;u<s.u1-.04;u+=.93){
   const w=Math.min(.93,s.u1-u),mid=u+w/2,p=at(mid,s.d),y=world.surfaceY(...p);
   ppBox(w-.025,.34,.29,mid,s.d,y+.17,stone);
   ppBox(w-.04,.065,.32,mid,s.d,y+.36,stone);
   if(Math.floor((u-s.u0)/.93)%3===1)ppBox(w*.62,.155,.036,mid,s.d+.157,y+.19,chalk);
   for(const h of [.48,1.42])ppBox(w+.01,.055,.064,mid,s.d,y+h,steel);
   const count=Math.max(2,Math.round(w/.14));
   for(let j=0;j<count;j++){
    const x=u+(j+.50)*w/count,yp=world.surfaceY(...at(x,s.d));
    ppBox(.027,1.12,.033,x,s.d,yp+.94,steel);
    const [a,b]=at(x,s.d),finial=new T.Mesh(new T.ConeGeometry(.035,.12,4),steel);
    finial.position.set(a,yp+1.55,b);root.add(finial);
   }
  }
  for(const u of [s.u0,s.u1]){
   const y=world.surfaceY(...at(u,s.d));
   ppBox(.10,1.64,.12,u,s.d,y+.82,steel);
  }
 }
 if(awning){
  const {u0,u1,d0,d1,y,posts}=awning,w=u1-u0,d=d1-d0;
  ppBox(w,.084,d,(u0+u1)/2,(d0+d1)/2,y,roof);
  for(const depth of [d0,(d0+d1)/2,d1])ppBox(w,.15,.12,(u0+u1)/2,depth,y-.06,frame);
  for(let i=0;i<6;i++)ppBox(.10,.12,d,u0+(u1-u0)*i/5,(d0+d1)/2,y-.06,frame);
  for(const [x,z] of posts){const ground=world.surfaceY(x,z);box(.10,y-ground,.10,x,(y+ground)/2,z,frame);}
 }
 const stepStone=mat('#555959'),edgeStone=mat('#b0a389');
 for(const s of steps){
  const d=(s.d0+s.d1)/2;
  ppBox(s.half*2,s.y-s.bottom,s.d1-s.d0,s.u,d,(s.y+s.bottom)/2,stepStone);
  ppBox(s.half*2,.021,.044,s.u,s.d1-.028,s.y-.010,edgeStone);
 }
 const parked=[];
 if(makeCar)for(const p of plan.parking){
  const car=makeCar(p.seed);if(!car)continue;
  const [x,z]=p.point;
  car.position.set(x,p.y,z);car.rotation.y=rotation;
  car.name='Voiture garée – Hôtel Mérina';root.add(car);parked.push(p);
 }
 // Individual folded leaf silhouettes, not solid spheres. One draw call
 // handles both the flat-topped hedge and the upright leaves near the steps.
 if(beds.length||pots.length){
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.52,.47,0,0,.55,.18,.52,.47,0,0,1.0,0],3));
  blade.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);blade.computeVertexNormals();
  const leaf=new T.InstancedMesh(blade,mat('#fff',{side:T.DoubleSide}),beds.length*92+pots.length*18);
  const c=['#476033','#526a39','#304a29','#83934c','#627641'].map(k=>new T.Color(k));
  const o=new T.Object3D();let j=0;
  const noise=(i,q)=>{const a=Math.sin(i*12.9898+q*78.233)*43758.5453;return a-Math.floor(a);};
  function plant(x,y,z,w,h,ang,lean,tone){
   o.position.set(x,y,z);o.rotation.set(lean,ang,.11*Math.sin(j));
   o.scale.set(w,h,w);o.updateMatrix();leaf.setMatrixAt(j,o.matrix);leaf.setColorAt(j,c[tone]);j++;
  }
  const clay=mat('#6a593f'),soil=mat('#474233');
  for(const b of beds){
   const w=b.u1-b.u0,u=(b.u0+b.u1)/2,y=world.surfaceY(...at(u,b.d));
   ppBox(w,.20,.43,u,b.d,y+.10,soil);
   for(let k=0;k<92;k++){
    const i=j+19,[x,z]=at(b.u0+w*noise(i,1),b.d+(noise(i,7)-.5)*.37);
    plant(x,world.surfaceY(x,z)+.23+noise(i,4)*.24,z,.095+noise(i,8)*.055,.10+noise(i,5)*.12,noise(i,2)*6.283,.63+noise(i,3)*.65,i%5);
   }
  }
  for(const p of pots){
   const [x,z]=p.point,y=world.surfaceY(x,z);
   const vessel=new T.Mesh(new T.CylinderGeometry(.215,.15,.38,12),clay);
   vessel.position.set(x,y+.19,z);root.add(vessel);
   for(let k=0;k<18;k++){
    const a=6.283*k/18;
    plant(x+.085*Math.cos(a),y+.32,z+.085*Math.sin(a),.106,.37+.2*noise(k,5),a,.53+.4*noise(k,4),k%5);
   }
  }
  leaf.instanceMatrix.needsUpdate=true;root.add(leaf);
 }
 // The low sign on the photographed railing is distinct from the roof lettering.
 const s=fence[0];
 if(s){
  const c=document.createElement('canvas');c.width=512;c.height=144;const ctx=c.getContext('2d');
  ctx.fillStyle='#212424';ctx.fillRect(0,0,512,144);ctx.textAlign='center';ctx.fillStyle='#e7ae4b';ctx.font='bold 54px Georgia';ctx.fillText('MERINA HOTEL',256,73);ctx.font='42px Arial';ctx.fillText('★★★★',256,119);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const [x,z]=at((s.u0+s.u1)/2,s.d+.072);
  const sign=new T.Mesh(new T.PlaneGeometry(Math.min(4.0,s.u1-s.u0-.18),1.0),mat('#fff',{map:t}));
  sign.position.set(x,world.surfaceY(x,z)+1.15,z);sign.rotation.y=rotation;root.add(sign);
 }
 // The repeated steel bars and finials render in one batch per material.
 const batches=new Map();
 for(const object of root.children.slice()){
  if(object.material!==steel&&object.material!==stone&&object.material!==chalk&&object.material!==frame&&object.material!==stepStone&&object.material!==edgeStone)continue;
  object.updateMatrix();
  const g=object.geometry.index?object.geometry.toNonIndexed():object.geometry;
  if(g!==object.geometry)object.geometry.dispose();
  if(!batches.has(object.material))batches.set(object.material,[]);
  batches.get(object.material).push(g.applyMatrix4(object.matrix));
  root.remove(object);
 }
 for(const [m,gs] of batches){
  const merged=mergeGeometries(gs);gs.forEach(g=>g.dispose());
  if(merged){const mesh=new T.Mesh(merged,m);mesh.receiveShadow=true;root.add(mesh);}
 }
 const fenceBlocked=segmentBlocker(fence,.16);
 return {fence:fence.length,paving:paving.length,awning:!!awning,gatePoint:fence[0]?at((plan.gate[0]+plan.gate[1])/2,fence[0].d):null,
  steps:steps.map(s=>({point:at(s.u,(s.d0+s.d1)/2),y:s.y})),parked:parked.map(p=>p.point),beds:beds.length,pots:pots.length,
  support(x,z){
   const [u,d]=local(x,z);
   for(const s of steps)if(Math.abs(u-s.u)<=s.half&&d>=s.d0&&d<=s.d1)return s.y;
   return -Infinity;
  },
  blocked(x,z,r=.35){
   if(fenceBlocked(x,z,r)||(awning?.posts??[]).some(([a,b])=>Math.hypot(x-a,z-b)<r+.12))return true;
   const [u,d]=local(x,z);
   return parked.some(p=>Math.abs(u-p.u)<p.halfU+r&&Math.abs(d-p.d)<p.halfD+r)
     ||beds.some(b=>u>b.u0-r&&u<b.u1+r&&Math.abs(d-b.d)<.22+r)
     ||pots.some(p=>Math.hypot(x-p.point[0],z-p.point[1])<.20+r);
  }};
}
