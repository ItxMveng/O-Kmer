import {readFileSync} from 'fs';
const d=JSON.parse(readFileSync('dist/data/yaounde-world.json','utf8'));
const elev=JSON.parse(readFileSync('dist/data/elevation-srtm30m.json','utf8'));

// Reproduire createElevationSampler
const {size,extent,grid,baseElevation,minElevation}=elev;
const base=Number.isFinite(baseElevation)?baseElevation:Number(minElevation)||0;
function groundY(x,z){
  const u=Math.max(0,Math.min(size-1,(x+extent)/(2*extent)*(size-1)));
  const v=Math.max(0,Math.min(size-1,(z+extent)/(2*extent)*(size-1)));
  const ix=Math.floor(u),iz=Math.floor(v),tx=u-ix,tz=v-iz;
  const x1=Math.min(ix+1,size-1),z1=Math.min(iz+1,size-1);
  const a=grid[iz][ix],b=grid[iz][x1],c=grid[z1][ix],dd=grid[z1][x1];
  const top=a+(b-a)*tx,bottom=c+(dd-c)*tx;
  const val=top+(bottom-top)*tz;
  return Number.isFinite(val)?val-base:0;
}

const REF={minX:140,maxX:270,minZ:-70,maxZ:70};

// Altitude dans la zone
const samples=[];
for(let x=REF.minX;x<=REF.maxX;x+=10)
  for(let z=REF.minZ;z<=REF.maxZ;z+=10)
    samples.push(groundY(x,z));
const minY=Math.min(...samples),maxY=Math.max(...samples);
console.log(`Altitude zone: min=${minY.toFixed(2)}m max=${maxY.toFixed(2)}m pente=${(maxY-minY).toFixed(2)}m`);

// Altitude sur les routes de la zone
const roads=d.roads.filter(r=>r.points.some(p=>p[0]>=REF.minX&&p[0]<=REF.maxX&&p[1]>=REF.minZ&&p[1]<=REF.maxZ));
for(const r of roads){
  const pts=r.points.filter(p=>p[0]>=REF.minX&&p[0]<=REF.maxX&&p[1]>=REF.minZ&&p[1]<=REF.maxZ);
  if(!pts.length)continue;
  const ys=pts.map(p=>groundY(p[0],p[1]));
  console.log(`  ${r.tags.name||r.tags.highway}: y=[${Math.min(...ys).toFixed(2)}, ${Math.max(...ys).toFixed(2)}] pente=${(Math.max(...ys)-Math.min(...ys)).toFixed(2)}m`);
}

// Bâtiments dans la zone
const buildings=d.buildings.filter(b=>{
  const xs=b.points.map(p=>p[0]),zs=b.points.map(p=>p[1]);
  const bcx=(Math.min(...xs)+Math.max(...xs))/2,bcz=(Math.min(...zs)+Math.max(...zs))/2;
  return bcx>=REF.minX&&bcx<=REF.maxX&&bcz>=REF.minZ&&bcz<=REF.maxZ;
});
console.log(`\nBâtiments (${buildings.length}):`);
for(const b of buildings){
  const xs=b.points.map(p=>p[0]),zs=b.points.map(p=>p[1]);
  const bcx=(Math.min(...xs)+Math.max(...xs))/2,bcz=(Math.min(...zs)+Math.max(...zs))/2;
  const ys=b.points.map(p=>groundY(p[0],p[1]));
  const slope=Math.max(...ys)-Math.min(...ys);
  console.log(`  id=${b.id} cx=${bcx.toFixed(0)} cz=${bcz.toFixed(0)} slope=${slope.toFixed(2)}m tags=${JSON.stringify(b.tags).slice(0,60)}`);
}
