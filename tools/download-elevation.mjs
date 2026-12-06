import fs from 'node:fs';

const origin=[11.52,3.851];
const extent=650;
const size=25;
const locations=[];

for(let iz=0;iz<size;iz++){
 const z=-extent+(2*extent*iz/(size-1));
 const lat=origin[1]-z/111320;
 for(let ix=0;ix<size;ix++){
  const x=-extent+(2*extent*ix/(size-1));
  const lon=origin[0]+x/(111320*Math.cos(lat*Math.PI/180));
  locations.push({lat,lon,x,z});
 }
}

const elevations=[];
for(let start=0;start<locations.length;start+=100){
 const batch=locations.slice(start,start+100);
 const url='https://api.opentopodata.org/v1/srtm30m?locations='+batch.map(p=>`${p.lat.toFixed(7)},${p.lon.toFixed(7)}`).join('|');
 const response=await fetch(url);
 if(!response.ok)throw Error(`Élévation HTTP ${response.status}`);
 const body=await response.json();
 if(body.status!=='OK'||body.results.length!==batch.length)throw Error('Réponse SRTM incomplète');
 elevations.push(...body.results.map((result,index)=>({x:batch[index].x,z:batch[index].z,elevation:result.elevation})));
 if(start+100<locations.length)await new Promise(resolve=>setTimeout(resolve,1100));
}

const grid=Array.from({length:size},()=>Array(size).fill(null));
for(const point of elevations){
 const ix=Math.round((point.x+extent)/(2*extent)*(size-1));
 const iz=Math.round((point.z+extent)/(2*extent)*(size-1));
 grid[iz][ix]=point.elevation;
}
if(grid.flat().some(value=>value===null))throw Error('Grille SRTM incomplète');

const output={
 source:'Open Topo Data — SRTM 30 m',
 dataset:'srtm30m',
 sourceUrl:'https://lpdaac.usgs.gov/products/srtmgl1v003/',
 apiUrl:'https://www.opentopodata.org/datasets/srtm/',
 retrievedAt:new Date().toISOString(),
 origin,
 extent,
 size,
 minElevation:Math.min(...grid.flat()),
 maxElevation:Math.max(...grid.flat()),
 grid
};

fs.mkdirSync('dist/data',{recursive:true});
fs.writeFileSync('dist/data/elevation-srtm30m.json',JSON.stringify(output));
console.log(`Écrit dist/data/elevation-srtm30m.json : ${size}×${size}, ${output.minElevation}-${output.maxElevation} m`);
