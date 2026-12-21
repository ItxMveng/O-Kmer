import {project,unproject} from './city-import.mjs';

// The OSRM extract stops partway along 224301440. Use the same projected
// chainage as build-north-corridor for the remaining residential streets.
export function finishNorth(route,world){
 if(route.points.at(-1)[2]===10000)return route;
 const {origin}=world;
 const road=id=>world.roads.find(r=>r.id===id).points;
 const points=route.points.slice();
 let [lon,lat,m]=points.at(-1),a=project(lat,lon,origin);
 const bend=road('224301440');
 const start=bend.findIndex(([x,z])=>z<a[1]&&Math.hypot(x-a[0],z-a[1])<20);
 if(start<0)throw Error('Missing turn at the end of the OSRM trace');
 const tail=bend.slice(start);
 for(const id of ['610807881','610807884']){
  const leg=road(id),[x,z]=tail.at(-1);
  if(Math.hypot(x-leg[0][0],z-leg[0][1])>.1)throw Error('Disconnected approach to km 10');
  tail.push(...leg.slice(1));
 }
 for(const b of tail){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(length<.01)continue;
  const t=Math.min(1,(10000-m)/length);
  const [lat,lon]=unproject(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),origin);
  m=Math.min(10000,m+length);
  points.push([+lon.toFixed(7),+lat.toFixed(7),Math.round(m)]);
  if(m===10000)return {...route,meters:10000,points};
  a=b;
 }
 throw Error('Northern itinerary ends before km 10');
}
