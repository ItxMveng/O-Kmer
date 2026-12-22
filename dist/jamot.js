// A lightly sagging parasol with stitched panels and a scalloped skirt.
// Build the geometry once per sector and tint each instance.
import * as T from 'three';
import {reproject} from './sector-stream.js';

// Keep the surveyed data intact. Cut the three conflicting footprints at the
// pavement line in sector 05 coordinates, identical in neighbouring sectors.
const origin=[11.522929,3.894565];
const setbacks=new Map([
 ['192690935',[109.99,-426.43,121.23,-454.03,5.7]],
 ['762834704',[-4.41,284.66,-8.49,243.74,5.7]],
 ['762838653',[-13.31,344.47,-11.23,380.98,6.6]]
]);
export function clearJamotRoad(data){
 if(!data.origin||!data.buildings.some(b=>setbacks.has(b.id)))return data;
 const buildings=data.buildings.map(b=>{
  if(!setbacks.has(b.id))return b;
  const [x,z,u,v,d]=setbacks.get(b.id),len=Math.hypot(u-x,v-z);
  const nx=(z-v)/len,nz=(u-x)/len;
  const dist=p=>(p.x-x)*nx+(p.z-z)*nz-d;
  const ring=b.points.slice(0,-1).map(([x,z])=>reproject({x,z},data.origin,origin));
  const points=[];
  function append(p){
   const q=reproject(p,origin,data.origin);points.push([q.x,q.z]);
  }
  ring.forEach((p,i)=>{
   const q=ring[(i+1)%ring.length],a=dist(p),c=dist(q);
   if(a>=0)append(p);
   if((a>=0)!==(c>=0)){
    const t=a/(a-c);append({x:p.x+t*(q.x-p.x),z:p.z+t*(q.z-p.z)});
   }
  });
  if(points.length<3)return b;
  points.push(points[0]);return {...b,points};
 });
 return {...data,buildings};
}

function canopy(){
 const positions=[],colors=[];
 const vertex=([x,y,z],c)=>{positions.push(x,y,z);colors.push(c,c,c);};
 const step=Math.PI/24;
 const point=(k,r,y)=>[Math.cos(k*step)*r,y,Math.sin(k*step)*r];
 for(let k=0;k<48;k++){
  const t=k+1,shade=k%4===0?.73:.97;
  const edge=j=>point(j,1.52,2.14-.045*Math.sin(j%4*Math.PI/4));
  const hem=j=>point(j,1.51,2.04-.105*Math.sin(j%4*Math.PI/4));
  const inner=j=>point(j,.63,2.49);
  const a=edge(k),b=edge(t),c=inner(k),d=inner(t);
  for(const p of [[0,2.73,0],d,c,c,d,b,c,b,a,a,b,hem(k),hem(k),b,hem(t)])
   vertex(p,p[1]<2.1?shade*.78:shade);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}
export function addStalls(scene,world,stalls,solids,box){
 if(!stalls.length)return;
 const fabric=new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide,vertexColors:true});
 const roofs=new T.InstancedMesh(canopy(),fabric,stalls.length);
 const stock=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.78}),stalls.length*30);
 const poles=new T.InstancedMesh(new T.CylinderGeometry(.026,.036,2.79,8),new T.MeshStandardMaterial({color:'#70645b'}),stalls.length);
 const o=new T.Object3D();
 const basketCount=stalls.filter(s=>s.produce).length*3;
 const baskets=basketCount&&new T.InstancedMesh(new T.CylinderGeometry(.28,.195,.235,14),new T.MeshStandardMaterial({color:'#b17b42'}),basketCount);
 const hoops=basketCount&&new T.InstancedMesh(new T.TorusGeometry(.28,.012,5,16),new T.MeshStandardMaterial({color:'#72462a'}),basketCount*4);
 let parasols=0,basket=0;
 stalls.forEach(({p:[x,z],angle,seed,market,produce},i)=>{
  const y=world.groundY(x,z),cos=Math.cos(angle),sin=Math.sin(angle);
  const at=(u,v)=>[x+cos*u+sin*v,z-sin*u+cos*v];
  const part=(u,h,v,w,b,d,color)=>{
   const [px,pz]=at(u,v);box(px,y+h,pz,w,b,d,angle,color);
  };
  o.position.set(x,y,z);o.scale.setScalar(1);o.rotation.set(0,angle,0);
  if(market){
   const radius=.84+.14*Math.sin(seed);
   o.scale.set(radius,.94+.06*Math.cos(seed),radius);
   o.rotation.y+=seed*.36;
  }o.updateMatrix();
  // Some vendors shelter their stock under ribbed sheets on timber frames.
  const kiosk=market&&seed%5<2;
  if(kiosk){
   const h=2.32+.08*(seed%4),tin=seed%2?'#84503a':'#777977';
   for(const side of [-1,1]){
    for(const v of [-.78,.78])part(1.13*side,h/2,v,.085,h,.085,'#69503a');
    part(0,h-.08,side*.78,2.52,.13,.087,'#624331');
    part(1.13*side,h-.18,0,.08,.114,1.96,'#805633');
    for(let k=0;k<3;k++)part(side*.58,.15+k*.166,0,.79,.146,.66,k%2?'#bf7528':'#537051');
   }
   part(0,h,0,2.91,.055,2.18,tin);
   for(let j=-7;j<=7;j++)part(.19*j,h+.04,0,.042,.044,2.18,tin);
  }else{
   roofs.setMatrixAt(parasols,o.matrix);roofs.setColorAt(parasols,new T.Color(['#f2b52b','#bc4530','#216195','#e6d6ad','#398767'][seed%5]));
   o.position.y+=1.36*o.scale.y;o.updateMatrix();poles.setMatrixAt(parasols++,o.matrix);
  }
  part(0,.82,0,1.94,.085,.88,'#84552f');
  for(const s of [-1,1]){
   for(const v of [-.32,.32])part(s*.79,.39,v,.082,.85,.073,'#63432c');
   part(0,.53,s*.32,1.73,.085,.054,'#94623c');
   part(0,.915,s*.42,1.94,.13,.04,'#b68453');
   part(s*.94,.915,0,.045,.13,.81,'#b68453');
  }
  if(produce){
   for(let k=-1;k<=1;k++){
    const [px,pz]=at(.61*k,-.05);
    o.position.set(px,y+.98,pz);o.scale.setScalar(1);o.rotation.set(0,angle,0);o.updateMatrix();
    baskets.setMatrixAt(basket,o.matrix);
    for(let row=0;row<4;row++){
     o.rotation.x=Math.PI/2;o.position.y=y+.905+.063*row;
     o.scale.setScalar(.78+.076*row);o.updateMatrix();hoops.setMatrixAt(basket*4+row,o.matrix);
    }
    basket++;
   }
  }
  for(let j=0;j<30;j++){
   if(produce){
    const k=Math.floor(j/10),n=j%10,t=n*2*Math.PI/(n<7?7:3)+seed,r=n<7?.175:.073;
    const [px,pz]=at(.61*(k-1)+r*Math.cos(t),-.05+r*Math.sin(t));
    o.position.set(px,y+(n<7?1.12:1.207)+.013*Math.sin(j),pz);
    o.rotation.set(.16*Math.sin(j),t,0);o.scale.set(.077,.073,.079);o.updateMatrix();
    stock.setMatrixAt(i*30+j,o.matrix);
    stock.setColorAt(i*30+j,new T.Color(['#b92e15','#e89824','#699331'][(k+seed)%3]));
    continue;
   }
   const [px,pz]=at((j%10-4.5)*.177,(Math.floor(j/10)-1)*.223);
   o.position.set(px,y+.949+.014*Math.sin(j),pz);o.scale.set(.088,.09,.102);o.rotation.y=j;o.updateMatrix();
   if(market&&seed%3===0){
    o.scale.set(.074,.073,.135);
    o.rotation.y=.35*Math.sin(j+seed);
    o.position.y-=.016;
    o.updateMatrix();
   }
   stock.setMatrixAt(i*30+j,o.matrix);
   stock.setColorAt(i*30+j,new T.Color(market&&seed%3===0?['#789038','#a4a343','#cda840'][j%3]:['#c44721','#dba231','#87a334','#dfa121'][(seed+Math.floor(j%10/4))%4]));
  }
  solids.push({a:at(-.68,0),b:at(.68,0),r:.45});
 });
 if(basketCount)scene.add(baskets,hoops);
 roofs.count=poles.count=parasols;
 roofs.castShadow=true;stock.receiveShadow=true;scene.add(roofs,poles,stock);
}
