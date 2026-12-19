import * as T from 'three';
import {insidePolygon,segmentDistance} from './world-math.js';
import {addPalms} from './poste-residence-court.js';

const landmarks={
 '191139648':['anastasie',9,4.1,'BOIS SAINTE ANASTASIE'],
 '410250760':['falaise',11,34,'HÔTEL LA FALAISE'],
 '192827372':['djeuga',7,32,'DJEUGA PALACE']
};
export function wardaPlan(b){
 if(b.estimated&&String(b.id).startsWith('foch-'))return {name:'foch',height:Number(b.tags.height),index:Number(b.id.slice(5))};
 if(['410250776','192820489','222101050','410250766','410250778'].includes(b.id))
  return {name:'foch',height:b.id==='192820489'?10.5:7.3,index:Number(b.id)%11};
 const spec=landmarks[b.id];
 if(!spec||b.points.length!==spec[1])return null;
 return {name:spec[0],height:spec[2],title:spec[3]};
}
export function wardaFinish(plan){
 const park=plan.name==='anastasie',red=plan.name==='djeuga';
 const paint=(color,roughness=.86)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 if(plan.name==='foch'){
  const index=plan.index;
  return {shop:true,index,low:paint('#886953'),stone:paint(['#c59d74','#d2c7af','#ac9781','#d1ad8c'][index%4]),
   trim:paint(['#657f74','#b76a4b','#8e704f','#576477'][index%4]),
   rail:paint('#584d42'),shadow:paint('#322f2c'),glass:[paint('#475457',.32),paint('#72888d',.32)]};
 }
 let sign;
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=96;
  const c=canvas.getContext('2d');c.fillStyle=park?'#1e453e':red?'#793833':'#d7cdb9';c.fillRect(0,0,1024,96);
  c.fillStyle=red||park?'#fff5dc':'#32405b';c.font='bold 73px Arial';c.textAlign='center';
  c.fillText(plan.title,512,73,992);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  sign=new T.MeshStandardMaterial({map,side:T.DoubleSide});
 }
 return {park,red,sign,cloth:paint('#f2e7d4'),chair:paint('#a02e31'),stone:paint(red?'#dfcdb7':'#c6b59d'),trim:paint(park?'#31584f':red?'#87433b':'#dfd0b8'),
  low:paint(park?'#513e35':red?'#994b42':'#a07354'),roof:paint(park?'#59877a':'#887f73'),
  shadow:paint('#362f2b'),glass:['#27363f','#526574','#788993','#3f4952'].map(c=>paint(c,.26))};
}
export function wardaFace(b,i,m,{wall,panel,rect,add,groundY}){
 const {points:p,h,baseY:y}=b,{park,red,sign,stone,trim,low,glass,shadow}=m;
 const a=p[i],e=p[i+1],dx=e[0]-a[0],dz=e[1]-a[1],l=Math.hypot(dx,dz);
 const angle=-Math.atan2(dz,dx),nx=Math.sin(angle),nz=Math.cos(angle);
 const out=insidePolygon(a[0]+dx/2+nx*.1,a[1]+dz/2+nz*.1,p)?-1:1;
 const at=(u,d)=>[a[0]+dx*u/l+nx*out*d,a[1]+dz*u/l+nz*out*d];
 const box=(u,v,w,height,d,depth,mat)=>{
  const [x,z]=at(u,d);rect(w,height,depth,x,y+v,z,mat,angle);
 };
 const pane=(u,v,w,height,d,mat)=>{
  const [x,z]=at(u,0);panel(w,height,x,y+v,z,mat,angle,nx,nz,out,d);
 };
 const base=groundY?Math.min(0,groundY(...at(l/2,0))-y):0;
 function lowerBays(){
  if(base>-.9)return;
  const n=Math.max(1,Math.floor(l/3.5)),w=l/n;
  for(let j=0;j<n;j++){
   const u=w*(j+.5),bottom=Math.min(-.12,groundY(...at(u,0))-y);
   box(u,bottom/2,w-.05,-bottom,.038,.12,low);
   if(bottom< -1.32){
    const high=Math.min(3.2,-bottom-.24);
    pane(u,-high/2-.06,w-.37,high,.124,glass[j%2]);
    box(u,-high/2-.05,.068,high,.151,.078,trim);
   }
  }
  box(l/2,.04,l,.19,.25,.58,trim);
 }
 if(!park)lowerBays();
 if(m.shop){
  wall(a,e,y,h,stone);
  box(l/2,h-.15,l+.14,.37,.09,.26,trim);
  const bays=Math.max(2,Math.round(l/3.35)),w=l/bays;
  if(i===3||i===2||b.id==='410250776'){
   pane(l/2,1.56,l,3.1,.07,shadow);
   box(l/2,3.12,l,.22,.71,1.58,trim);
   box(l/2,2.95,l,.24,1.42,.09,m.rail);
   for(let j=0;j<bays;j++){
    const u=w*(j+.5);
    box(w*j+.15,1.5,.25,3,.24,.53,stone);
    if((j+m.index)%3===1){
     pane(u,1.38,w-.42,2.63,.105,trim);
     for(let k=1;k<11;k++)pane(u,.13+k*.24,w-.42,.033,.125,m.rail);
    }else{
     pane(u,1.49,w-.48,2.62,.105,glass[j%2]);
     box(u,1.5,.067,2.69,.13,.09,m.rail);
     pane(u,.44,w-.43,.49,.16,trim);
    }
   }
  }
  const floors=h>9?2:1,step=(h-3.2)/floors;
  for(let k=0;k<floors;k++){
   const v=3.12+step*k;
   for(let j=0;j<bays;j++){
    const u=w*(j+.5);
    pane(u,v+step*.5,w*.65,step*.54,.04,shadow);
    pane(u,v+step*.5,w*.6,step*.49,.065,glass[(j+k)%2]);
    pane(u,v+step*.5,.07,step*.5,.09,m.rail);
    box(u,v+step*.22,w*.72,.11,.08,.28,stone);
   }
   if(i===3&&m.index%2){
    box(l/2,v+.21,l,.16,.68,1.45,stone);
    for(const dy of [.56,1.12])box(l/2,v+dy,l,.052,1.32,.052,m.rail);
    for(let n=0;n<2*bays;n++)box(n*w/2,v+.7,.04,.89,1.32,.04,m.rail);
   }
  }
  return;
 }
 if(park){
  const depth=3.1;
  wall(at(-1.32,-depth),at(l+1.32,-depth),y,h,shadow);
  box(l/2,.24,l+.3,.48,-1.34,3.8,stone);
  box(l/2,3.95,l+.5,.14,-1.34,3.85,trim);
  box(.18,2,.41,4,.23,.47,stone);
  box(l/2,3.8,l+.88,.55,.25,.55,trim);
  if(sign&&(i===1||i===6))pane(l/2,3.8,l-.32,.52,.545,sign);
  const cylinder=(u,v,d,r,foot,height,mat)=>{
   const [x,z]=at(u,d),g=new T.CylinderGeometry(r,foot,height,12);
   g.translate(x,y+v,z);add(g,mat,x,z);
  };
  for(const u of [l*.28,l*.7]){
   cylinder(u,.86,-1.27,.74,.82,.76,m.cloth);
   cylinder(u,1.26,-1.27,.76,.76,.055,m.cloth);
   for(const side of [-1,1]){
    const seat=u+side*.88;
    cylinder(seat,.71,-.86,.27,.32,.46,m.chair);
    box(seat,1.06,.54,.56,-.63,.105,m.chair);
    cylinder(seat,1.33,-.63,.06,.085,.075,m.chair);
   }
  }
  return;
 }
 wall(a,e,y,h,stone);
 const plinth=red?7.8:10.4;
 const front=red?i===5:i===0;
 box(l/2,plinth/2,l,plinth,.035,.15,low);
 box(l/2,h-.38,l+.25,.92,.1,.47,red?trim:stone);
 if(l<3)return;
 const bays=Math.max(1,Math.round(l/(red?3.7:3.3))),w=l/bays;
 const levels=7,pitch=(h-plinth-1)/levels;
 for(let j=0;j<bays;j++){
  const u=(j+.5)*w;
  pane(u,1.81,w-.21,3.44,.14,glass[0]);
  box(w*j+.09,1.88,.18,3.76,.18,.26,stone);
  for(let t=0;t<(red?1:2);t++)pane(u,5.25+3.26*t,w-.13,2.95,.16,glass[(j+t)%2]);
  if(red)box(j*w+.13,(h+plinth)/2,.23,h-plinth,.15,.29,trim);
  for(let k=0;k<levels;k++){
   const v=plinth+(k+.5)*pitch;
   const width=w*(red?.53:j%3===0?.37:.69);
   pane(u,v,width+.15,pitch*.81,.05,shadow);
   pane(u,v,width,pitch*.75,.083,glass[(k+3*j+i)%4]);
   pane(u,v-.44,width,.076,.118,trim);
   if(!red&&j%3)box(u,v-pitch*.42,width+.25,.14,.23,.51,trim);
  }
 }
 for(const v of [3.58,plinth-.32])box(l/2,v,l,.39,.2,.44,trim);
 if(front){
  box(l/2,3.61,8.6,.33,1.1,2.3,red?trim:low);
  if(sign)pane(l/2,red?4.04:h-.43,red?8.5:13,red?.81:.91,red?2.28:.39,sign);
 }
}
export function pavilionRoof(b,m,add){
 const p=b.points.slice(0,-1),cx=p.reduce((s,v)=>s+v[0],0)/8,cz=p.reduce((s,v)=>s+v[1],0)/8;
 const y=b.baseY+b.h,verts=[],uv=[];
 for(let i=0;i<8;i++){
  const a=p[i],e=p[(i+1)%8];
  for(const [x,z] of [a,e])verts.push(cx+(x-cx)*1.09,y,cz+(z-cz)*1.09);
  verts.push(cx,y+3.65,cz);uv.push(0,0,1,0,.5,1);
  const start=new T.Vector3(cx+(a[0]-cx)*1.09,y,cz+(a[1]-cz)*1.09);
  const end=new T.Vector3(cx,y+3.65,cz),dir=end.clone().sub(start);
  const rib=new T.CylinderGeometry(.087,.11,dir.length(),6);
  rib.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));
  const mid=start.lerp(end,.5);rib.translate(mid.x,mid.y,mid.z);add(rib,m.trim,cx,cz);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,m.roof,cx,cz);
}

const routeIds=new Set(['727372454','682805764','682805763','615529951','35811021','740594571']);
export function wardaBeds(world,areas){
 const park=areas.find(a=>String(a.id)==='96318407');
 const palms=[],trees=[],hedge=[];
 const safe=(x,z,r)=>!world.blocked(x,z,r)&&!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk;
 const water=areas.filter(a=>a.tags.natural==='water');
 const clear=(x,z,r)=>safe(x,z,r)&&!water.some(a=>insidePolygon(x,z,a.points));
 for(const r of world.roadSegments){
  const path=['220774746','96318404','222228939'].includes(r.id);
  if(!path&&!routeIds.has(r.id))continue;
  const [u,v]=r.a,dx=r.b[0]-u,dz=r.b[1]-v,len=Math.hypot(dx,dz);
  for(let t=path ? .5 : 7;t<len;t+=path?1.12:16)for(const side of [-1,1]){
   const d=(r.width/2+(path ? .95 : 3.6))*side;
   const x=u+(dx*t-dz*d)/len,z=v+(dz*t+dx*d)/len;
   if(!clear(x,z,path ? .45 : 1.05))continue;
   if(path){
    if(park&&insidePolygon(x,z,park.points))hedge.push({x,z,angle:-Math.atan2(dz,dx)});
   }else if(!palms.some(p=>Math.hypot(x-p.x,z-p.z)<8)){
    palms.push({x,z,h:5.6+Math.sin(t+u)*.88,seed:palms.length,full:true,crown:1.88});
   }
  }
 }
 if(park){
  const [a,b]=park.points[0];
  const roads=world.roadSegments.filter(r=>Math.hypot(r.a[0]-a,r.a[1]-b)<420);
  const cafe=world.buildings?.find(v=>v.id==='191139648')?.points[0];
  for(let i=-19;i<=19;i++)for(let j=-22;j<=22;j++){
   const x=a+i*9+Math.sin(i*31+j)*2.8,z=b+j*9+Math.cos(j*11-i)*3;
   if(cafe&&x>cafe[0]-2&&x<cafe[0]+28&&z>cafe[1]-6&&z<cafe[1]+24)continue;
   if(insidePolygon(x,z,park.points)&&clear(x,z,1.5)&&!roads.some(r=>segmentDistance(x,z,r.a,r.b)<r.width/2+1.6)&&
    !palms.some(p=>Math.hypot(x-p.x,z-p.z)<4))trees.push([x,z]);
  }
 }
 return {palms,trees,hedge};
}
export function addWarda(scene,world,areas){
 const beds=wardaBeds(world,areas);
 if(beds.palms.length)addPalms(scene,world,beds.palms);
 const spray=beds.trees.length||beds.hedge.length?leafSpray():null;
 if(beds.trees.length)woodland(scene,world,beds.trees,spray);
 const grid=new Map();
 for(const [x,z] of [...beds.trees,...beds.palms.map(p=>[p.x,p.z])]){
  const key=Math.floor(x/20)+','+Math.floor(z/20);
  if(!grid.has(key))grid.set(key,[]);
  grid.get(key).push([x,z]);
 }
 if(grid.size){
  const before=world.blocked;
  world.blocked=(x,z,r=.35)=>{
   if(before(x,z,r))return true;
   const d=r+.25;
   for(let i=Math.floor((x-d)/20);i<=Math.floor((x+d)/20);i++)
    for(let j=Math.floor((z-d)/20);j<=Math.floor((z+d)/20);j++)
     if(grid.get(i+','+j)?.some(([u,v])=>(x-u)**2+(z-v)**2<d*d))return true;
   return false;
  };
 }
 if(beds.hedge.length){
  const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:spray,alphaTest:.32,side:T.DoubleSide}),beds.hedge.length*3);
  const obj=new T.Object3D();
  beds.hedge.forEach(({x,z,angle},i)=>{
   obj.scale.set(1.86,1.18,1);obj.position.set(x,world.groundY(x,z)+.36,z);
   for(let j=0;j<3;j++){
    obj.rotation.set(.22*(j-1),angle+j*.96,0,'YXZ');
    obj.updateMatrix();batch.setMatrixAt(3*i+j,obj.matrix);batch.setColorAt(3*i+j,new T.Color(['#99b456','#8daa49','#a7bc6c'][i%3]));
   }
  });
  batch.receiveShadow=true;scene.add(batch);
 }
 return beds;
}

// A single coloured mesh for the neighbouring tile. No physics or interaction.
export function wardaSkyline(rows,world){
 const vertices=[],colors=[];
 const tri=(a,b,c,color)=>{
  vertices.push(...a,...b,...c);
  for(let n=0;n<3;n++)colors.push(color.r,color.g,color.b);
 };
 const plaster=['#c2af9c','#cdbca9','#a79482','#d6c6b4','#bda98f'];
 for(const [id,h,p] of rows){
  const y=world.groundY(p[0][0],-645),top=y+h;
  const roof=new T.Color(id%3===0?'#874f3e':'#847d72');
  const at=(i,v)=>[p[i][0],v,p[i][1]];
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))tri(at(a,top),at(b,top),at(c,top),roof);
  for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length;
   const shade=new T.Color(plaster[id%5]).multiplyScalar(p[i][0]<p[j][0]?.79:1);
   const face=(low,high,tint)=>{
    tri(at(i,low),at(j,low),at(i,high),tint);
    tri(at(i,high),at(j,low),at(j,high),tint);
   };
   face(y-16,top-1,shade);face(top-1,top,roof);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const batch=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 batch.name='Warda · second plan';return batch;
}

export function woodland(scene,world,trees,spray,origin){
 // Share two draw calls across the whole stand, including the branch forks.
 // The leaf cards cross at different angles. Bake diffuse shading into their
 // vertex colours so the back of a card never appears as a dark stripe.
 const leaves=new T.MeshBasicMaterial({map:spray,alphaTest:.39,side:T.DoubleSide});
 // A curved leaf cluster softens the edge when seen obliquely.
 const cluster=new T.PlaneGeometry(1,1,3,3),pos=cluster.attributes.position;
 const colors=[];
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),y=pos.getY(j);
  pos.setZ(j,.24-1.3*x*x-.54*y*y);
  const k=.78+.44*y-.18*x*x;
  colors.push(k,k,k*.98);
 }
 cluster.setAttribute('color',new T.Float32BufferAttribute(colors,3));leaves.vertexColors=true;
 const foliage=new T.InstancedMesh(cluster,leaves,trees.length*15);
 const timber=new T.CylinderGeometry(.54,1,1,9,3),wood=timber.attributes.position;
 const grain=[];
 for(let j=0;j<wood.count;j++){
  const a=Math.atan2(wood.getZ(j),wood.getX(j)),y=wood.getY(j);
  const k=.93+.13*Math.cos(a*4)+.07*Math.sin(a*7+y);
  const flare=(y<-.49?1.31:1)*(1+.064*Math.sin(a*5+y));
  wood.setX(j,wood.getX(j)*flare);wood.setZ(j,wood.getZ(j)*flare);
  grain.push(k,k,k);
 }
 timber.setAttribute('color',new T.Float32BufferAttribute(grain,3));timber.computeVertexNormals();
 const trunks=new T.InstancedMesh(timber,new T.MeshStandardMaterial({roughness:1,vertexColors:true}),trees.length*12);
 const o=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
 let stem=0,leaf=0;
 function fork(a,b,r,color){
  dir.subVectors(b,a);o.position.lerpVectors(a,b,.5);o.scale.set(r,dir.length(),r);
  o.quaternion.setFromUnitVectors(up,dir.normalize());o.updateMatrix();
  trunks.setMatrixAt(stem,o.matrix);trunks.setColorAt(stem++,color);
 }
 trees.forEach(([x,z],index)=>{
  // Tie the silhouette to the location rather than the tile's insertion order.
  const i=origin?Math.abs(Math.round((origin[1]-z/111320)*22000)+Math.round((origin[0]+x/111065)*22000)*31)%1009:index;
  const y=world.groundY(x,z),phase=i*2.39996,slim=i%5===1,umbrella=i%5===3;
  // Some broadleaf trees carry drooping lower limbs and a higher, sunlit crown.
  const layered=!slim&&!umbrella&&i%3===0;
  const h=(layered?8.2:slim?9.6:6.7)+1.4*Math.sin(i*9.4+1),spread=slim?.71:umbrella?3.15:2.16+.44*Math.cos(phase);
  const bark=new T.Color('#655041').multiplyScalar(.86+.24*Math.cos(i));
  const root=new T.Vector3(x,y-.22,z);
  const lean=layered?.95:.48;
  const top=new T.Vector3(x+lean*Math.sin(i),y+h,z+lean*Math.cos(i));
  fork(root,top,slim?.144:.235,bark);
  const tint=new T.Color(['#57733a','#355934','#698347','#4c713a','#738541'][i%5]);
  for(let j=0;j<5;j++){
   const a=j*2.4+phase+.21*Math.sin(i+j*7),r=spread*(layered?1.17:1)*(.82+.22*Math.sin(i+j));
   const b=new T.Vector3(top.x+r*Math.cos(a),y+h*(slim?.4+.154*j:.87+.046*j),top.z+r*Math.sin(a));
   const base=root.clone().lerp(top,slim?.24+.13*j:.48+.065*j);
   if(umbrella)b.y=y+h+.28*Math.sin(a);
   if(layered)b.y+=j*.68-1.6;
   fork(base,b,slim?.055:.107,bark);
   const tip=b.clone().add(new T.Vector3(-Math.sin(a),.78,Math.cos(a)).multiplyScalar(slim?.47:1.04));
   fork(base.clone().lerp(b,.62),tip,slim?.029:.056,bark);
   for(let k=0;k<3;k++){
    const t=a+1.05*k,q=slim?2.45:4.7+.46*Math.sin(t);
    o.position.set(b.x+.32*Math.cos(t),b.y+.62+.36*Math.sin(t),b.z+.32*Math.sin(t));
    if(layered){
     o.position.y+=k*.52-.76;
     o.position.x+=.6*Math.cos(t);
     o.position.z+=.6*Math.sin(t);
    }
    o.rotation.set(.44*Math.cos(t),t,.39*Math.sin(t),'YXZ');
    const width=layered?q*(.85+.22*Math.sin(t+i)):q;
    o.scale.set(umbrella?q*1.22:width,slim?4.7:umbrella?3.15:4.22+.52*Math.cos(t),1);o.updateMatrix();
    foliage.setMatrixAt(leaf,o.matrix);
    foliage.setColorAt(leaf++,tint.clone().multiplyScalar((layered?.66+.15*k:.88)+j*.18+.14*Math.sin(t)));
   }
  }
  fork(root.clone().lerp(top,.58),top.clone().add(new T.Vector3(.13,.74,.15)),.092,bark);
 });
 foliage.receiveShadow=true;trunks.castShadow=true;
 foliage.castShadow=trees.length<125;scene.add(foliage,trunks);
}

// Coordinates relative to the northern hotel corner. These small blocks are
// estimates from the roof lines, not new OSM records or surveyed heights.
export function fochBlocks(data,roads){
 const hotel=data.buildings.find(b=>b.id==='410250760');
 if(!hotel)return [];
 const ox=hotel.points[0][0]-47.94,oz=hotel.points[0][1]+376.34;
 const shells=[
  [-11,-352,13,22,7.8],[5,-362,11,26,10.5],[20,-339,12,22,8.4],
  [-3,-322,15,20,6.6],[15,-312,15,21,6.8],[37,-320,14,24,7.2],
  [-19,-277,24,14,5.4],[-14,-254,18,19,6.8],[-9,-227,22,18,7.2],
  [13,-202,19,22,9.3],[6,-141,23,26,8.2],[32,-148,22,17,10]
 ];
 const blocks=[];
 shells.forEach(([x,z,w,d,height],i)=>{
  const at=(u,v)=>[ox+x+.924*u+.382*v,oz+z-.382*u+.924*v];
  const points=[at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2),at(-w/2,-d/2)];
  const edges=points.slice(1).map((b,j)=>[points[j],b]);
  const nearby=roads.filter(r=>segmentDistance(x+ox,z+oz,r.a,r.b)<35);
  const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const cross=(a,b,c,e)=>orient(a,b,c)*orient(a,b,e)<0&&orient(c,e,a)*orient(c,e,b)<0;
  if(nearby.some(({a,b,width})=>insidePolygon(...a,points)||edges.some(([c,e])=>
   cross(a,b,c,e)||Math.min(segmentDistance(...c,a,b),segmentDistance(...a,c,e),segmentDistance(...b,c,e))<width/2+2)))return;
  if([...data.buildings,...blocks].some(b=>b.points.some(p=>insidePolygon(...p,points))||
   points.some(p=>insidePolygon(...p,b.points))||b.points.slice(1).some((q,j)=>edges.some(([a,e])=>cross(a,e,b.points[j],q)))))return;
  blocks.push({id:'foch-'+i,points,tags:{building:'yes',height:String(height)},estimated:true});
 });
 return blocks;
}

export function vergeFinish(scene,world,texture){
 const paving=[],parking=[],walks=[],courts=[];
 world.wardaPaved=(x,z)=>courts.some(ring=>insidePolygon(x,z,ring));
 const cafe=world.buildings.find(b=>b.id==='191139648');
 if(cafe){
  const [x,z]=cafe.points[0];
  const points=[[-5,-6],[18,-6],[23,13],[10,23],[-12,17]].map(([u,v])=>[x+u,z+v]);
  courts.push(points);
  for(let i=1;i<points.length-1;i++)paving.push([points[0],points[i],points[i+1]]);
 }
 const hotel=world.buildings.find(b=>b.id==='410250760');
 if(hotel){
  const ox=hotel.points[0][0]-47.94,oz=hotel.points[0][1]+376.34;
  // The hardstand narrows at the stairway. Keep existing access to the side streets.
  const pad=[[-40,-307],[-23,-380],[20,-392],[52,-320],[9,-300]];
  courts.push(pad.map(([x,z])=>[x+ox,z+oz]));
  const corner=[[5,-442],[23,-451],[47,-419],[26,-403]].map(([x,z])=>[x+ox,z+oz]);
  courts.push(corner);
  paving.push([corner[0],corner[1],corner[2]],[corner[0],corner[2],corner[3]]);
  for(let x=-40;x<52;x+=2)for(let z=-392;z< -300;z+=2){
   if(!insidePolygon(x+1,z+1,pad)||world.blocked(x+ox+1,z+oz+1,.18))continue;
   const a=[x+ox,z+oz],b=[x+ox+2,z+oz],c=[x+ox+2,z+oz+2],d=[x+ox,z+oz+2];
   paving.push([a,b,c],[a,c,d]);
  }
  for(const [u,v] of [[-21,-323],[-22,-330],[-20,-337],[-10,-370],[-3,-373],[4,-376],[12,-379],[20,-382]]){
   const x=u+ox,z=v+oz;
   if(!world.blocked(x,z,2.7)&&!world.roadSurfaceAt(x,z)&&!world.surfaceAt?.(x,z)?.sidewalk)
    parking.push({x,z,dx:v< -350?1:.27,dz:v< -350?-.37:-1});
  }
 }
 const apronCount=paving.length;
 for(const r of world.roadSegments){
  const front=['615554146','615554147','35897049'].includes(r.id);
  if(!front&&!routeIds.has(r.id))continue;
  const [x,z]=r.a,dx=r.b[0]-x,dz=r.b[1]-z,len=Math.hypot(dx,dz);
  if(len<2)continue;
  const at=(s,d)=>[x+(dx*s-dz*d)/len,z+(dz*s+dx*d)/len];
  for(const side of [-1,1]){
   const depth=front?7:4;
   if(len>13){
    const walk=s=>at(s,side*(r.width/2+1.9));
    walks.push([walk(3),walk(Math.min(len-3,36))]);
   }
   for(let s=0;s<len;s+=3){
    const t=Math.min(len,s+3),d=side*r.width/2,f=d+side*depth;
    const a=at(s,d),b=at(t,d),c=at(t,f),e=at(s,f);
    if(!world.blocked(...at((s+t)/2,(d+f)/2),.2))paving.push([a,b,c],[a,c,e]);
   }
   if(front)for(let s=5;s<len-4;s+=7.6){
    const [u,v]=at(s,side*(r.width/2+4));
    if(!world.blocked(u,v,2.7)&&!world.roadSurfaceAt(u,v)&&!world.surfaceAt?.(u,v)?.sidewalk)
     parking.push({x:u,z:v,dx,dz});
   }
  }
 }
 for(const [faces,level] of [[paving.slice(0,apronCount),.02],[paving.slice(apronCount),.027]]){
  if(!faces.length)continue;
  const geo=world.drapedGeometry(faces,level,3.8);
  if(geo){
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map:texture,color:'#b6a08b',roughness:1,side:T.DoubleSide}));
   mesh.receiveShadow=true;scene.add(mesh);
  }
 }
 world.wardaWalks=walks;
 world.wardaParking=parking.filter((_,i)=>i<8||i%3===0).slice(0,18);
}

// A reusable perforated crown texture, with lobes and leaves at several scales.
export function leafSpray(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');
 let seed=187;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Irregular sprays of narrow leaflets, with gaps for light between the tips.
 for(let i=0;i<70;i++){
  const a=rand()*Math.PI*2,r=85*Math.sqrt(rand())*(.87+.13*Math.cos(a*5));
  const x=128+r*Math.cos(a),y=128+r*Math.sin(a),tone=185+rand()*46-y*.18;
  for(let j=0;j<8;j++){
   const theta=a+rand()*4-2,len=12+rand()*21;
   const ex=x+len*Math.cos(theta),ey=y+len*Math.sin(theta);
   c.strokeStyle='#696966';c.lineWidth=1.35;
   c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();
   for(let k=0;k<12;k++){
    const t=(k+rand())/12,d=theta+(k%2?1:-1)*(.46+rand()*.63);
    const v=Math.floor(tone+rand()*49);
    c.fillStyle='rgb('+v+','+v+','+v+')';
    c.beginPath();c.ellipse(x+(ex-x)*t+4*Math.cos(d),y+(ey-y)*t+4*Math.sin(d),4+rand()*4,1.3+rand()*1.8,d,0,Math.PI*2);c.fill();
   }
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}
