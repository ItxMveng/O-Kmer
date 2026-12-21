import {finishNorth} from './finish-north.mjs';
import {connectOcam,connectAtangana} from './ocam-bridge.mjs';
import fs from 'node:fs';
import {convertOSM,project} from './city-import.mjs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
// Rebuild from cached public extracts only. Run from repository root.
const cache=process.argv[2]||'..';
const read=f=>JSON.parse(fs.readFileSync(path.join(cache,f)));
const root='dist/data/sectors/',index=JSON.parse(fs.readFileSync(root+'index.json'));
const axis=process.argv[3]||'nord';
const file={nord:'axis-direct',sud:'south-direct',est:'east-route',ouest:'west-route',so:'sw-route',ne:'ne-route',no:'no-route',se:'se-route'}[axis];
if(!file)throw Error('Unknown direction');
const north=axis==='nord',count=north?11:12,spacing=north?850:820;
const route=read(file+'.json').routes[0],line=route.geometry.coordinates;
const stations=[0];
for(let i=1;i<line.length;i++)stations.push(stations[i-1]+Math.hypot(...project(line[i][1],line[i][0],line[i-1])));
if(!north&&stations.at(-1)<10000)throw Error('Route shorter than 10 km');
const point=m=>{
 const i=stations.findIndex(d=>d>=m);
 if(i<=0)return i===0?line[0]:line.at(-1);
 return line[i].map((x,j)=>+(line[i-1][j]+(x-line[i-1][j])*(m-stations[i-1])/(stations[i]-stations[i-1])).toFixed(7));
};
const nodes=new Map(),ways=new Map();
const files=north?['','0',...Array.from({length:9},(_,i)=>'-n'+i)].map(s=>'axis-map'+s):
 Array.from({length:count},(_,i)=>(axis==='so'?'sw':axis)+'-map-'+(i+1));
for(const file of files){
 const raw=read(file+'.json');
 for(const {type,id,lat,lon,tags,timestamp,nodes:ids} of raw.elements){
  // Drop edit account metadata, retain public geometry and map tags only.
  if(type==='node')nodes.set(id,{type,id,lat,lon,tags,timestamp});
  if(type==='way')ways.set(id,{type,id,tags,timestamp,ids});
 }
}
const elements=[...nodes.values()].filter(e=>e.tags?.name||e.tags?.natural==='tree');
for(const w of ways.values()){
 const geometry=w.ids.map(id=>nodes.get(id));
 if(geometry.every(Boolean))elements.push({...w,geometry});
}
const itinerary={source:'OSRM / OpenStreetMap contributors',license:'ODbL-1.0',meters:north?route.distance:10000,
 points:line.map((p,i)=>[...p,Math.round(stations[i])]).filter(p=>north||p[2]<10000),stops:[{id:'poste-centrale',m:0}]};
if(!north)itinerary.points.push([...point(10000),10000]);
index.sectors=index.sectors.filter(s=>!s.id.startsWith('axe-'+axis+'-'));
for(let i=1;i<=count;i++){
 const m=i*spacing,origin=point(m),id='axe-'+axis+'-'+String(i).padStart(2,'0');
 let s=0;
 const name=route.legs.flatMap(l=>l.steps).find(step=>(s+=step.distance)>m)?.name||(north?'Après Étoudi':'Yaoundé');
 const {world,landscape}=convertOSM({elements},origin);
 if(!north)connectOcam(world);
 if(axis==='so')connectAtangana(world);
 const folder=root+id+'/';fs.mkdirSync(folder,{recursive:true});
 const dem=JSON.parse(execFileSync('python',['tools/corridor-dem.py',cache,...origin.map(String)]));
 dem.retrievedAt=world.retrievedDate;
 for(const [key,data] of Object.entries({'yaounde-world':world,landscape,'elevation-srtm30m':dem,origin:{origin}}))
  fs.writeFileSync(folder+key+'.json',JSON.stringify(data));
 index.sectors.push({id,name:'Axe '+({so:'sud-ouest',ne:'nord-est',no:'nord-ouest',se:'sud-est'}[axis]||axis)+' · '+(m/1000).toFixed(2).replace('.',',')+' km · '+name.replace("l' OUA","l'OUA"),origin,extent:650,source:'OSM / Terrarium',retrievedDate:world.retrievedDate,roads:world.roads.length,buildings:world.buildings.length});
 itinerary.stops.push({id,m});
 if(north&&i===count)Object.assign(itinerary,finishNorth(itinerary,world));
 console.log(id,world.roads.length,world.buildings.length,world.places.length);
}
fs.writeFileSync(root+'index.json',JSON.stringify(index));
fs.writeFileSync('dist/data/axe-'+axis+'.json',JSON.stringify(itinerary));
