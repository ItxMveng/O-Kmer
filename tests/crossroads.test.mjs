import test from 'node:test';
import assert from 'node:assert/strict';
import * as nodeModule from 'node:module';
import {readFileSync} from 'node:fs';
import {fillLinks,crossroads,linkTransition,linkView} from '../dist/crossroads.js';
import {paths} from '../dist/link-paths.js';
import {clearRouteEdges} from '../dist/east.js';
import {sectorRoute} from '../dist/north-route.js';
import {reproject} from '../dist/sector-stream.js';
if(nodeModule.registerHooks){
 nodeModule.registerHooks({resolve(specifier,context,next){
  if(specifier==='three')return {url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true};
  return next(specifier,context);
 }});
}else nodeModule.register('./three-vendor-loader.mjs',import.meta.url);
const {bataFronts,frontageShops,displayKind,storefrontLevel}=await import('../dist/bata.js');
const {avenueLayout}=await import('../dist/adenauer.js');
const {roadWidth,segmentDistance,insidePolygon}=await import('../dist/world.js');
const read=f=>JSON.parse(readFileSync('dist/data/'+f+'.json'));


function index(items){
 const cells=new Map(),cell=x=>Math.floor(x/32);
 for(const item of items){
  const p=item.points||[item.a,item.b],x=p.map(q=>q[0]),z=p.map(q=>q[1]),r=item.width||0;
  for(let i=cell(Math.min(...x)-r);i<=cell(Math.max(...x)+r);i++)
   for(let j=cell(Math.min(...z)-r);j<=cell(Math.max(...z)+r);j++){
    const k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item);
   }
 }
 return (x,z)=>cells.get(cell(x)+','+cell(z))||[];
}

const cache=new Map();
function sector(id){
 if(cache.has(id))return cache.get(id);
 const file=f=>read('sectors/'+id+'/'+f),raw=file('yaounde-world'),cross=crossroads(raw.origin);
 const d=clearRouteEdges(raw,cross.match);
 const roads=d.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,id:r.id,width:roadWidth(r.tags),tags:r.tags,frontage:cross.match(r.points[i],b,r.tags)})));
 const extra={buildings:[],parcels:[]},landscape=file('landscape');
 fillLinks(cross,d,roads,landscape,extra);
 const near=index(roads),homes=index([...d.buildings,...extra.buildings]);
 const world={links:cross.links,roadSegments:roads,roadSurfaceAt:(x,z)=>{
  const r=near(x,z).find(r=>segmentDistance(x,z,r.a,r.b)<r.width/2);
  return r?{width:r.width,id:r.id}:null;
 },
  blocked:(x,z)=>homes(x,z).find(b=>insidePolygon(x,z,b.points))};
 world.reunion=d.places.find(p=>p.id==='way-188121375')?.point;
 const plan=avenueLayout(world,landscape.areas,d.origin);
 if(id==='axe-ouest-03'){
  assert.ok(extra.parcels.length>0);
  assert.ok(plan.beds.length>0);
  assert.ok(plan.signs.some(s=>s.link&&s.label==='Briqueterie'));
 }
 const result={world,plan,origin:d.origin};
 cache.set(id,result);
 return result;
}
function point(link,m){
 const i=link.points.findIndex(q=>q[2]>=m);
 const [x,z,start]=link.points[i-1],[u,v,end]=link.points[i],t=(m-start)/(end-start);
 return {x:x+t*(u-x),z:z+t*(v-z)};
}
for(const {id,a,b,at,dir:flow} of paths)test(id+' mapped lane and sector transfer',()=>{
 for(const [here,there,dir] of [[a,b,1],[b,a,-1]]){
  if(flow&&flow!==dir)continue;
  const {world,plan,origin}=sector(here),dest=sector(there);
  const link=world.links.find(l=>l.id===id);
  const view=linkView(here,'rue-'+id,origin);
  const gaps=[],blocks=[],outside=[],errors=[],sides=[0,0];
  for(let m=1;m<link.length;m++){
   if((m-at)*dir>26){
    const p=reproject(point(link,m),origin,dest.origin);
    if(!dest.world.roadSurfaceAt(p.x,p.z))gaps.push(m);
    if(dest.world.blocked(p.x,p.z))blocks.push(m);
    if(Math.max(Math.abs(p.x),Math.abs(p.z))>=625)outside.push(m);
    if(linkTransition(dest.world.links,there,p)?.enter)errors.push(m);
    continue;
   }
   const p=point(link,m);
   if(!world.roadSurfaceAt(p.x,p.z))gaps.push(m);
   if(world.blocked(p.x,p.z))blocks.push(m);
   if(Math.max(Math.abs(p.x),Math.abs(p.z))>=625)outside.push(m);
   const next=linkTransition(world.links,here,p);
   if(next?.enter&&(next.id!==there||(m-at)*dir<21))errors.push(m);
  }
  for(const [x,z] of [...plan.trees,...plan.stalls.map(a=>a.p),...plan.parking.map(a=>[a.x,a.z]),...plan.palms.map(p=>[p.x,p.z])]){
   let best=Infinity,side;
   for(let i=1;i<link.points.length;i++){
    const u=link.points[i-1],v=link.points[i],d=segmentDistance(x,z,u,v);
    if(d>=best)continue;
    best=d;side=Number((v[0]-u[0])*(z-u[1])>(v[1]-u[1])*(x-u[0]));
   }
   if(best<38)sides[side]++;
  }
  const p=point(link,at+dir*25),q=reproject(p,origin,dest.origin);
  assert.deepEqual({gaps,blocks,outside,errors},{gaps:[],blocks:[],outside:[],errors:[]});
  assert.ok(sides.every(c=>c>=8));
  assert.ok(plan.signs.some(s=>s.link));
  if(id==='ouest-no1'||id==='est-se1')assert.ok(plan.westStands.some(s=>s.textiles));
  assert.ok(world.roadSurfaceAt(view.x,view.z)&&!world.blocked(view.x,view.z));
  assert.equal(linkTransition(world.links,here,p)?.id,there);
  assert.ok(linkTransition(world.links,here,p)?.enter);
  assert.ok(!linkTransition(dest.world.links,there,q)?.enter);
 }
});

test('Travelling straight on a radial route does not divert into an overlapping tile',()=>{
 for(const {id,origin} of read('sectors/index').sectors){
  if(!id.startsWith('axe-'))continue;
  const {links}=crossroads(origin);
  if(!links.length)continue;
  const axis=read('axe-'+id.split('-')[1]),route=sectorRoute(axis,id,origin);
  for(const [x,z,m] of route.points){
   if(Math.abs(m-route.stop.m)>470)continue;
   assert.ok(!linkTransition(links,id,{x,z},[route])?.enter,id+' '+m);
  }
 }
});

test('Short one-way frontages only add buildings on the outer shoulder',()=>{
 const road={a:[0,0],b:[18,0],tags:{oneway:'yes'},width:8};
 const infill={buildings:[],parcels:[]};
 const cross={links:[{}],match:()=>({market:true,one:true})};
 fillLinks(cross,{buildings:[]},[road],{areas:[],trees:[],waterways:[]},infill);
 assert.ok(infill.parcels.length>0);
 assert.ok(infill.parcels.every(p=>p.cz>0));
});

for(const [prefix,stops] of [
 ['ne-est',['axe-ne-02','ze-mendouga','axe-est-02']],
 ['ne-nord',['axe-ne-02','pont-gare','axe-nord-02']],
 ['so-ouest',['axe-so-03','atemengue','reunification','axe-ouest-05']]
])for(const reverse of [false,true])test(prefix+' continuous '+(reverse?'return':'outbound'),()=>{
 const order=reverse?[...stops].reverse():stops;
 let current=order[0],last;
 const visits=[current];
 for(let i=1;i<order.length;i++){
  const id=prefix+(reverse?order.length-i-1:i-1)+(reverse?'r':'');
  const path=paths.find(p=>p.id===id);
  const pts=reverse?[...path.points].reverse():path.points;
  if(last)assert.deepEqual(pts[0],last);
  last=pts.at(-1);
  const start=sector(current),link=start.world.links.find(l=>l.id===id);
  for(let d=1;d<link.length;d+=3){
   const {origin,world}=sector(current);
   const p=reproject(point(link,reverse?link.length-d:d),start.origin,origin);
   const next=linkTransition(world.links,current,p);
   if(next?.enter){current=next.id;visits.push(current);}
  }
 }
 assert.deepEqual(visits,order);
});

test('Local trades and the public square stay visible along the connectors',()=>{
 for(const [id,key] of [['ze-mendouga','garage'],['pont-gare','phones'],['reunification','books']]){
  assert.ok(sector(id).plan.westStands.some(s=>s[key]),id+' '+key);
 }
 const {world,origin,plan}=sector('atemengue'),v=linkView('atemengue','rue-monument',origin);
 assert.ok(world.roadSurfaceAt(v.x,v.z));
 assert.ok(!world.blocked(v.targetX,v.targetZ));
 assert.ok(Math.hypot(world.reunion[0]-v.targetX,world.reunion[1]-v.targetZ)<.1);
 for(const [x,z] of [...plan.trees,...plan.palms.map(p=>[p.x,p.z])])
  assert.ok(segmentDistance(x,z,world.reunion,[v.x,v.z])>8);
});

test('Shop names stay on their mapped premises without duplicating tenants',()=>{
 const shop=(x,z,name)=>({id:'node-'+x,point:[x,z],tags:{shop:'computer',name}});
 const shops=frontageShops([shop(3,-.1,'En face'),shop(3,2,'Cyber'),shop(12,2,'Téléphones'),shop(13,1,'Téléphones')]);
 const b={points:[[0,0],[16,0],[16,6],[0,6],[0,0]]};
 assert.deepEqual(shops(b,0).map(t=>t.name),['Cyber','Téléphones']);
 assert.deepEqual(shops({...b,reconstructed:true},0),[]);
});

for(const [id,view,osm,title] of [
 ['reunification','emia','609952980','Pharmacie EMIA'],
 ['reunification','librairie','192839836','Bilingual Bookshop'],
 ['pont-gare','informatique','192821609','Aladji Informatique'],
 ['ze-mendouga','pieces','192845361','Waco Auto Benz']
])test('Mapped storefront '+title,()=>{
 const {world,origin}=sector(id),data=read('sectors/'+id+'/yaounde-world');
 const shot=linkView(id,'rue-'+view,origin);
 assert.ok(world.roadSurfaceAt(shot.x,shot.z));
 const front=bataFronts(world.roadSegments,origin,data.places)(data.buildings.find(b=>b.id===osm));
 const tenant=front.panels.find(t=>t.name===title);
 assert.ok(tenant);
 assert.equal(displayKind(tenant),({emia:'general',informatique:'tech',pieces:'motor',librairie:'books'})[view]);
});

test('A steep backyard does not lift the shop above its street',()=>{
 const b={baseY:6,points:[[0,0],[12,0],[12,30],[0,30],[0,0]]};
 const front={face:0,frontage:{cross:'so-ouest2'}};
 const ground=(x,z)=>z*.2+(x===6?.35:0);
 assert.equal(storefrontLevel(b,front,ground),.47);
 assert.equal(storefrontLevel(b,{face:0},ground),6);
 assert.equal(storefrontLevel(b,front,()=>6),6);
 assert.equal(b.baseY,6);
});

import {sideStreets} from '../dist/local-streets.js';
import {taperEdges} from '../dist/taper.js';
test('Raccord progressif sur les deux bords, sans élargir les virages',()=>{
 const a={id:1,point:[0,0],adjacent:[18,0],width:6,paved:true};
 const b={...a,id:2,adjacent:[-10,0],width:9};
 const wedges=taperEdges([b,a]);
 assert.deepEqual(wedges.map(w=>w.triangle[1][1]),[-4.5,4.5]);
 assert.deepEqual(wedges.map(w=>w.triangle[2]),[[12,-3],[12,3]]);
 for(const change of [{adjacent:[0,10]},{paved:false},{width:6}])
  assert.deepEqual(taperEdges([a,{...b,...change}]),[]);
});
for(const street of sideStreets)test(street.from+' · continuité locale et dégagement',()=>{
 const {world,plan,origin}=sector(street.a);
 const link=world.links.find(l=>l.id===street.id);
 assert.ok(linkView(street.a,'rue-'+street.id,origin));
 assert.equal(linkTransition([link],street.a,point(link,100)),undefined);
 const lanes=world.roadSegments.filter(r=>r.id===street.way);
 assert.equal(lanes.filter(r=>r.frontage?.cross===street.id).length,link.points.length-1);
 for(let m=1;m<link.length;m+=3){
  const {x,z}=point(link,m);
  assert.ok(world.roadSurfaceAt(x,z),street.id+' '+m);
  assert.ok(!world.blocked(x,z),street.id+' obstacle '+m);
 }
 const sides=[0,0];
  for(const [x,z] of [...plan.trees,...plan.stalls.map(a=>a.p),...plan.parking.map(a=>[a.x,a.z]),...plan.palms.map(p=>[p.x,p.z])]){
   let best=Infinity,side;
   for(let i=1;i<link.points.length;i++){
    const u=link.points[i-1],v=link.points[i],d=segmentDistance(x,z,u,v);
    if(d>=best)continue;
    best=d;side=Number((v[0]-u[0])*(z-u[1])>(v[1]-u[1])*(x-u[0]));
   }
   if(best<38)sides[side]++;
  }
 assert.ok(sides.every(c=>c>=3),street.id+' '+sides);
 for(const {p} of plan.lamps)assert.ok(!world.roadSurfaceAt(...p));
});
