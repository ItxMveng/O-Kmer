import {readFileSync} from 'node:fs';
import {sectorRoute} from '../dist/north-route.js';
const read=f=>JSON.parse(readFileSync('dist/data/'+f+'.json'));
const axis=read('axe-'+(process.argv[2]||'nord')), nearest=new Map();
for(const {id} of axis.stops){
 const data=read('sectors/'+id+'/yaounde-world');
 const {points}=sectorRoute(axis,id,data.origin);
 for(const b of data.buildings){
  const n=b.points.length;
  const x=b.points.reduce((s,p)=>s+p[0],0)/n,z=b.points.reduce((s,p)=>s+p[1],0)/n;
  let best=nearest.get(b.id)?.distance??80;
  for(let i=1;i<points.length;i++){
   const [u,v,m]=points[i-1],[a,c,end]=points[i],dx=a-u,dz=c-v;
   const q=dx*dx+dz*dz;
   if(!q)continue;
   const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/q));
   const distance=Math.hypot(x-u-t*dx,z-v-t*dz);
   if(distance>=best)continue;
   best=distance;
   nearest.set(b.id,{distance,m:m+t*(end-m),side:dx*(z-v)>dz*(x-u)?1:0});
  }
 }
}
const rows=Array.from({length:Math.ceil(axis.meters/1000)},()=>[0,0]);
for(const {m,side} of nearest.values())rows[Math.min(rows.length-1,Math.floor(m*axis.meters/axis.points.at(-1)[2]/1000))][side]++;
console.log('| km | gauche | droite |\n|---|---:|---:|');
rows.forEach(([l,r],i)=>console.log('| '+i+' - '+Math.min(i+1,axis.meters/1000).toLocaleString('fr-FR',{maximumFractionDigits:2})+' | '+l+' | '+r+' |'));
