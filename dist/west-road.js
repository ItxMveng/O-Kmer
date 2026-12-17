import * as T from 'three';

// work in local ground coordinates, increasing chainage from Poste centrale
export function roadSide(route,x,z){
 let distance=Infinity,side=0,m=0;
 for(let i=1;i<route.points.length;i++){
  const [a,b,start]=route.points[i-1],[c,d,end]=route.points[i];
  const dx=c-a,dz=d-b,q=dx*dx+dz*dz;
  if(!q)continue;
  const u=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/q));
  const e=(x-a-u*dx)**2+(z-b-u*dz)**2;
  if(e>=distance)continue;
  distance=e;side=dx*(z-b)-dz*(x-a)>0?1:-1;m=start+u*(end-start);
 }
 return {distance:Math.sqrt(distance),side,m};
}

// Allocate the first sites in 95 m sections on alternate sides. Keep the
// existing citywide budget. Never move a stall or vehicle onto the carriageway.
export function alongWest(items,route,point,limit,score=()=>0){
 if(!['ouest','so','ne','no','se'].includes(route?.axis))return [];
 const cells=new Map();
 for(const item of items){
  const [x,z]=point(item),{distance,m,side}=roadSide(route,x,z);
  if(distance>24||Math.abs(m-route.stop.m)>570)continue;
  const key=Math.floor(m/95)*2+(side>0?1:0),cost=distance+score(item);
  if(!cells.has(key)||cost<cells.get(key).cost)cells.set(key,{item,cost,m,side});
 }
 const byDistance=[...cells.values()].sort((a,b)=>Math.abs(a.m-route.stop.m)-Math.abs(b.m-route.stop.m));
 const left=byDistance.filter(p=>p.side<0),right=byDistance.filter(p=>p.side>0);
 return Array.from({length:Math.max(left.length,right.length)},(_,i)=>[left[i],right[i]])
  .flat().filter(Boolean).slice(0,limit).map(p=>p.item);
}

// OSM way 410258797. Orange fascia and cream columns from the APIE Melen photo.
// Keep the two pump islands solid while leaving the outer lanes walkable.
export function melenCanopy(b,groundY,add,register,depth=7.8){
 const [a,c,e]=b.points,dx=c[0]-a[0],dz=c[1]-a[1],w=Math.hypot(dx,dz);
 const x=(a[0]+e[0])/2,z=(a[1]+e[1])/2,y=groundY(x,z),yaw=-Math.atan2(dz,dx);
 const at=(u,v)=>[x+(u*dx-v*dz)/w,z+(u*dz+v*dx)/w];
 const mats=new Map();
 function part(u,h,v,width,height,depth,color){
  const [px,pz]=at(u,v);
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.8}));
  const g=new T.BoxGeometry(width,height,depth);
  g.rotateY(yaw);g.translate(px,y+h,pz);add(g,mats.get(color),px,pz);
 }
 const white='#ede6d9',orange='#d65621',grey='#70685c',black='#24282b';
 part(0,4.55,0,w+.5,.24,depth,white);
 part(0,4.91,0,w+.56,.61,depth+.06,orange);
 part(0,5.25,0,w+.58,.07,depth+.09,'#a8411e');
 for(const s of [-1,1]){
  const v=depth*.236*s;
  part(0,.1,v,1.05,.2,2.1,grey);
  part(0,2.28,v+.48*s,.31,4.5,.31,white);
  part(0,.66,v-.23*s,.64,.97,.85,orange);
  part(0,1.45,v-.23*s,.63,.64,.84,white);
  for(const k of [-1,1]){
   part(.32*k,1.48,v-.23*s,.025,.27,.54,black);
   part(.34*k,1.53,v-.23*s,.02,.08,.37,'#a6c4ac');
   part(.36*k,.98,v+.09*s,.05,1.27,.05,black);
   part(1.7*k,4.4,v,.42,.055,.83,white);
  }
  const points=[[-.54,-1.06],[.54,-1.06],[.54,1.06],[-.54,1.06],[-.54,-1.06]].map(([u,d])=>at(u,v+d));
  register({...b,points});
 }
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');ctx.fillStyle=orange;ctx.fillRect(0,0,512,96);
  ctx.fillStyle=white;ctx.font='bold 76px Arial';ctx.textAlign='center';ctx.fillText(depth>10?'TotalEnergies':'TOTAL',256,74,490);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshStandardMaterial({map:texture,roughness:.9});
  for(let i=0;i<4;i++){
   const angle=yaw+i*Math.PI/2,offset=i%2?w/2+.29:depth/2+.05;
   const g=new T.PlaneGeometry(2.84,.54);g.rotateY(angle);
   g.translate(x+Math.sin(angle)*offset,y+4.91,z+Math.cos(angle)*offset);add(g,material,x,z);
  }
 }
 b.baseY=y;b.h=5.29;b.visualStatus='total-melen';
}

// Reuse the mapped island as the anchor across the two overlapping sectors.
// Sample the terrain instead of putting a horizontal slab across the kerb.
export function stationApron(scene,world,texture){
 const b=world.buildings.find(o=>o.visualStatus==='total-melen');
 if(!b)return;
 const x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2;
 const tris=[],bays=[];
 for(let i=-16;i<12;i++)for(let j=-10;j<11;j++){
  const u=x+i,v=z+j;
  if((i+.5)**2+(j+.5)**2>228)continue;
  if(world.roadSurfaceAt(u+.5,v+.5)||world.blocked(u+.5,v+.5,.25))continue;
  tris.push([[u,v],[u+1,v],[u+1,v+1]],[[u,v],[u+1,v+1],[u,v+1]]);
 }
 const g=world.drapedGeometry(tris,.022,2);
 if(g){
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:texture,color:'#c6b39a',roughness:1,side:T.DoubleSide}));
  mesh.receiveShadow=true;scene.add(mesh);
 }
 for(const [i,j] of [[-11,-6],[-11,1],[7,6],[-4,-8]]){
  bays.push({x:x+i,z:z+j,dx:.1,dz:1,taxi:true});
 }
 world.stationParking=bays;
 return {x,z};
}

const westNames=new Map([
 ['Palais des Congrès de Yaoundé','Palais des Congrès'],['Carrefour Golf','Carrefour Golf'],['Socropole Tsinga','Socropole Tsinga'],
 ["Marché d'Ekounou",'Marché d’Ekounou'],['Carrefour Nkomo','Nkomo'],['Carrefour Awaé','Awaé'],
 ['Stade Ahmadou Ahidjo','Stade Ahmadou Ahidjo'],['Pharmacie du Stade','Pharmacie du Stade'],
 ['Grand Marché de Biyem-Assi','Grand Marché'],['Marché Acacia','Marché Acacia'],
 ['Santa Lucia Ngousso','Santa Lucia Ngousso'],['Fokou Omnisports','Fokou Omnisports'],
 ['Marché Mokolo','Marché Mokolo'],['Total Melen','Total Melen'],
 ['Marché De Melen','Marché de Melen'],['Marché Mvog-Betsi','Marché Mvog-Betsi'],
 ['Carrefour MEEC','Carrefour MEEC'],['Carrefour Tsimi','Carrefour Tsimi'],
 ['Marché De Nkolbisson','Marché de Nkolbisson'],['Carrefour Nkolbisson','Carrefour Nkolbisson'],
 ['Carrefour Lissouck','Carrefour Lissouck']
]);
export function westLabels(ctx,places,scale){
 ctx.save();
 ctx.font='bold '+12/scale+'px sans-serif';ctx.lineWidth=3/scale;
 ctx.strokeStyle='#162822';ctx.fillStyle='#ffedbb';ctx.lineJoin='round';
 for(const {point:[x,z],tags} of places){
  const label=westNames.get(tags.name);if(!label)continue;
  ctx.beginPath();ctx.arc(x,z,3/scale,0,Math.PI*2);ctx.stroke();ctx.fill();
  ctx.strokeText(label,x+6/scale,z);ctx.fillText(label,x+6/scale,z);
 }
 ctx.restore();
}

export function melenShop(b,add){
 const [a,,c,d]=b.points,dx=c[0]-d[0],dz=c[1]-d[1],w=Math.hypot(dx,dz);
 const depth=Math.hypot(d[0]-a[0],d[1]-a[1]);
 const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,yaw=-Math.atan2(dz,dx);
 const cream=new T.MeshStandardMaterial({color:'#e4d7ba',roughness:.89});
 const orange=new T.MeshStandardMaterial({color:'#da5b22',roughness:.7});
 const metal=new T.MeshStandardMaterial({color:'#65574d',roughness:.83});
 const glass=new T.MeshStandardMaterial({color:'#324448',roughness:.37});
 function part(u,y,v,width,h,thickness,mat){
  const g=new T.BoxGeometry(width,h,thickness),px=x+(u*dx-v*dz)/w,pz=z+(u*dz+v*dx)/w;
  g.rotateY(yaw);g.translate(px,b.baseY+y,pz);add(g,mat,px,pz);
 }
 part(0,1.91,0,w,3.82,depth,cream);
 part(0,3.92,.47,w+.25,.4,depth+1.17,orange);
 part(0,3.59,.48,w+.28,.23,depth+1.18,cream);
 for(const side of [-1,1]){
  const face=side*depth/2;
  part(0,1.43,face,w-.75,2.52,.11,glass);
  for(let i=0;i<8;i++)part((i/7-.5)*(w-.73),1.46,face,.082,2.65,.18,metal);
  for(const h of [.3,2.37,2.68])part(0,h,face,w-.7,.075,.19,metal);
  part(side*w*.31,2.94,face+side*.36,w*.33,.18,.96,orange);
  for(let i=0;i<5;i++)part(side*w*.31+(.5-i/4)*(w*.31),2.79,face+side*.8,.38,.17,.08,orange);
  part(side*w/2,2.58,0,.1,.84,depth-.73,glass);
  for(let j=0;j<7;j++)part(side*w/2,2.58,(j/6-.5)*(depth-.72),.16,.85,.065,cream);
 }
 b.h=4.12;b.visualStatus='melen-boutique';
}
