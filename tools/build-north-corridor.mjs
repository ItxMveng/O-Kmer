import fs from 'node:fs';
import {convertOSM,project} from './city-import.mjs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
// Rebuild from cached public extracts only. Run from repository root.
const cache=process.argv[2]||'..';
const read=f=>JSON.parse(fs.readFileSync(path.join(cache,f)));
const root='dist/data/sectors/',index=JSON.parse(fs.readFileSync(root+'index.json'));
const route=read('axis-direct.json').routes[0],line=route.geometry.coordinates;
const stations=[0];
for(let i=1;i<line.length;i++)stations.push(stations[i-1]+Math.hypot(...project(line[i][1],line[i][0],line[i-1])));
const point=m=>{
 const i=stations.findIndex(d=>d>=m);
 if(i<=0)return i===0?line[0]:line.at(-1);
 return line[i].map((x,j)=>+(line[i-1][j]+(x-line[i-1][j])*(m-stations[i-1])/(stations[i]-stations[i-1])).toFixed(7));
};
const nodes=new Map(),ways=new Map();
for(const suffix of ['','0',...Array.from({length:9},(_,i)=>'-n'+i)]){
 const raw=read('axis-map'+suffix+'.json');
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
const itinerary={source:'OSRM / OpenStreetMap contributors',license:'ODbL-1.0',meters:route.distance,
 points:line.map((p,i)=>[...p,Math.round(stations[i])]),stops:[{id:'poste-centrale',m:0}]};
index.sectors=index.sectors.filter(s=>!s.id.startsWith('axe-nord-'));
for(let i=1;i<=11;i++){
 const m=i*850,origin=point(m),id='axe-nord-'+String(i).padStart(2,'0');
 let s=0;
 const name=route.legs.flatMap(l=>l.steps).find(step=>(s+=step.distance)>m)?.name||'Après Étoudi';
 const {world,landscape}=convertOSM({elements},origin);
 const folder=root+id+'/';fs.mkdirSync(folder,{recursive:true});
 const dem=JSON.parse(execFileSync('python',['tools/corridor-dem.py',cache,...origin.map(String)]));
 dem.retrievedAt=world.retrievedDate;
 for(const [key,data] of Object.entries({'yaounde-world':world,landscape,'elevation-srtm30m':dem,origin:{origin}}))
  fs.writeFileSync(folder+key+'.json',JSON.stringify(data));
 index.sectors.push({id,name:'Axe nord · '+(m/1000).toFixed(2).replace('.',',')+' km · '+name,origin,extent:650,source:'OSM / Terrarium',retrievedDate:world.retrievedDate,roads:world.roads.length,buildings:world.buildings.length});
 itinerary.stops.push({id,m});
 console.log(id,world.roads.length,world.buildings.length,world.places.length);
}
fs.writeFileSync(root+'index.json',JSON.stringify(index));
fs.writeFileSync('dist/data/axe-nord.json',JSON.stringify(itinerary));
