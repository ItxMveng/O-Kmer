import {register} from 'node:module';
import fs from 'node:fs';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import {project} from './city-import.mjs';
register('../tests/three-vendor-loader.mjs',import.meta.url);
const {roadWidth}=await import('../dist/world.js');
const root='dist/data/sectors/',catalog=JSON.parse(fs.readFileSync(root+'index.json'));
const source='Microsoft Global ML Building Footprints';
const tiles=catalog.sectors.filter(s=>/^axe-est-(09|10|11|12)$/.test(s.id)).map(s=>{
 const file=root+s.id+'/yaounde-world.json',w=JSON.parse(fs.readFileSync(file));
 w.buildings=w.buildings.filter(b=>b.tags.source!==source);
 const boxes=[];
 function box(points,pad=0){
  const x=points.map(p=>p[0]),z=points.map(p=>p[1]);
  return [Math.min(...x)-pad,Math.min(...z)-pad,Math.max(...x)+pad,Math.max(...z)+pad];
 }
 for(const b of w.buildings)boxes.push(box(b.points,.6));
 for(const r of w.roads)for(let i=1;i<r.points.length;i++){
  const [x,z]=r.points[i-1],[u,v]=r.points[i],n=Math.ceil(Math.hypot(u-x,v-z)/6);
  const at=t=>[x+t*(u-x),z+t*(v-z)];
  for(let j=0;j<n;j++)boxes.push(box([at(j/n),at((j+1)/n)],roadWidth(r.tags)/2+1));
 }
 function add(id,ring){
  const points=ring.map(([lon,lat])=>project(lat,lon,w.origin));
  const rect=box(points),[a,b,c,d]=rect;
  if(Math.max(...rect.map(Math.abs))>645||Math.min(c-a,d-b)<3||(c-a)*(d-b)>1800)return;
  if(boxes.some(([x,z,u,v])=>a<u&&c>x&&b<v&&d>z))return;
  boxes.push(rect);
  w.buildings.push({id:String(80000000000+id),points,tags:{building:'yes',source}});
 }
 return {file,w,s,add,before:w.buildings.length};
});
let id=0;
for await(const line of createInterface({input:fs.createReadStream(process.argv[2]).pipe(createGunzip())})){
 id++;
 const ring=JSON.parse(line).geometry.coordinates[0];
 const [x,y]=ring[0];
 if(x<11.564||x>11.593||y<3.84||y>3.869)continue;
 for(const t of tiles)if(Math.abs(x-t.s.origin[0])<.006&&Math.abs(y-t.s.origin[1])<.006)t.add(id,ring);
}
for(const {w,file,s,before} of tiles){
 w.supplement={source,license:'CDLA-Permissive-2.0',quadkey:'122232020',url:'https://github.com/microsoft/GlobalMLBuildingFootprints'};
 s.buildings=w.buildings.length;s.source='OSM / Microsoft / Terrarium';
 console.log(s.id,s.buildings-before);
 fs.writeFileSync(file,JSON.stringify(w));
}
fs.writeFileSync(root+'index.json',JSON.stringify(catalog));
