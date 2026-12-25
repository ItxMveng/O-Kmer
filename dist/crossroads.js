import {planInfill} from './infill-layout.js';
import {sideStreets} from './local-streets.js';
import {paths} from './link-paths.js';
import {progressOn} from './sector-stream.js';

export function crossroads(origin){
 const scale=111320*Math.cos(origin[1]*Math.PI/180);
 const links=[],bins=new Map(),cell=x=>Math.floor(x/32);
 for(const path of [...paths,...sideStreets]){
  let length=0;
  const points=path.points.map(([u,v],i)=>{
   if(i)length+=Math.hypot(u-path.points[i-1][0],v-path.points[i-1][1]);
   return [(11.52-origin[0]+u/111067)*scale,(origin[1]-3.86)*111320+v,length];
  });
  if(!points.some(([x,z])=>Math.max(Math.abs(x),Math.abs(z))<710))continue;
  const link={...path,points,length};
  links.push(link);
  for(let i=1;i<points.length;i++){
   const [x,z,m]=points[i-1],[u,v,n]=points[i];
   const leg={x,z,m,n,dx:u-x,dz:v-z,link};
   for(let a=cell(Math.min(x,u)-1);a<=cell(Math.max(x,u)+1);a++)
    for(let b=cell(Math.min(z,v)-1);b<=cell(Math.max(z,v)+1);b++){
     const key=a+','+b;
     if(!bins.has(key))bins.set(key,[]);
     bins.get(key).push(leg);
    }
  }
 }
 function match(a,b,tags){
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const nearby=bins.get(cell(x)+','+cell(z));
  if(!nearby)return null;
  const ax=b[0]-a[0],az=b[1]-a[1];
  for(const {x:u,z:v,m,n,dx,dz,link} of nearby){
   const t=((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz);
   if(t<0||t>1||Math.hypot(x-u-t*dx,z-v-t*dz)>.65)continue;
   if(Math.abs(ax*dz-az*dx)>.12*Math.hypot(ax,az)*Math.hypot(dx,dz))continue;
   const at=m+(n-m)*t,f=at/link.length;
   // The two directions can share a road. Use street position, not the
   // player's direction, to keep the same commercial frontage on return.
   const style=link.style,garage=style==='pièces'&&at>80;
   const books=style==='librairies',phones=style==='centre'||style==='gare'&&f>.69;
   const park=style==='jardins'&&f>.25||style==='campus'||style==='gare'&&f>.32&&f<.53;
   const green=park||link.id==='mfoundi'&&f<.18||link.style==='vallée'&&f>.22&&f<.78||link.style==='allée'&&f>.32;
   const market=!green&&(link.id==='3386'&&f<.32||garage||books||phones||link.style==='marché'||link.style==='étals'||f<.2||f>.78);
   // The north side of the final Melen stretch is closely built. Keep
   // the setbacks of the larger plots to the south of the street.
   const gardenSide=books&&f>.53&&Math.abs(ax)>Math.abs(az)?Math.sign(ax):0;
   return {cross:link.id,gardenSide,m:at+11000,one:tags.oneway==='yes'||tags.junction==='roundabout',
    green,garage,books,phones,grove:green&&(link.style==='vallée'||park),market,drain:market&&tags.highway!=='residential',
    produce:market&&link.style==='marché',grill:link.style==='étals'};
  }
  return null;
 }
 return {links,match};
}

// A short dead band in the common area prevents an immediate return trip.
// undefined defers to the radial road, null keeps the current tile.
export function linkTransition(links,id,p,departures=[]){
 let best;
 for(const link of links){
  if(link.local)continue;
  const {m,distance}=progressOn(link,p);
  if(distance>12||m<15||m>link.length-15||best&&distance>=best.distance)continue;
  best={link,m,distance};
 }
 if(!best)return;
 const {link:{a,b,at},m}=best;
 // An overlapping tile may see the same stretch from a different boulevard.
 // Let the active approach handle its own shared lanes until the player turns.
 if(id!==a&&id!==b&&departures.some(r=>progressOn(r,p).distance<19))return;
 const target=id===a?b:id===b?a:m<at?a:b;
 const advance=target===b?m-at:at-m;
 if((id===a||id===b)&&advance< -320)return null;
 return {id:target,axis:target.startsWith('axe-')?target.split('-')[1]:undefined,enter:advance>22||id!==a&&id!==b};
}

export function paintLinks(ctx,links,scale){
 ctx.save();ctx.strokeStyle='#48d4b8';ctx.lineWidth=2.35/scale;ctx.setLineDash([6/scale,3/scale]);
 for(const {points} of links){
  ctx.beginPath();
  points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));
  ctx.stroke();
 }
 ctx.restore();
}

export function linkView(id,name,origin){
 if(!name?.startsWith('rue-')||!origin)return;
 if(id==='atemengue'&&name==='rue-monument')
  return {x:213.69,z:114.84,targetX:156.31,targetZ:116.38,eye:2.1,rise:11,fov:57,minAspect:1.28};
 const views={
  'reunification/rue-emia':[-245.5,-232.24,-256,-220],
  'reunification/rue-librairie':[-62,-204.76,-73,-192],
  'pont-gare/rue-informatique':[-199.7,128.15,-194,116],
  'ze-mendouga/rue-pieces':[-232.32,-394.25,-236,-383]
 };
 const shot=views[id+'/'+name];
 if(shot){
  const [x,z,targetX,targetZ]=shot;
  return {x,z,targetX,targetZ,eye:1.88,rise:2.9,fov:66,minAspect:1.28};
 }
 const all=crossroads(origin).links;
 const main=all.find(l=>l.id===name.slice(4)&&(l.a===id||l.b===id));
 const link=main?.dir===1&&id===main.b?all.find(l=>l.id===main.id+'r'):main;
 if(!link)return;
 const points=link.a===id?link.points:[...link.points].reverse();
 const at=d=>{
  const i=points.findIndex(p=>Math.abs(p[2]-points[0][2])>=d);
  if(i<1)return points.at(-1);
  const [x,z,m]=points[i-1],[u,v,n]=points[i];
  const t=(d-Math.abs(m-points[0][2]))/Math.abs(n-m);
  return [x+t*(u-x),z+t*(v-z)];
 };
 const [x,z]=at(10),[targetX,targetZ]=at(44);
 return {x,z,targetX,targetZ,eye:2.05,rise:3.2,fov:66,minAspect:1.28};
}

// Place a sign on the right of each approach without blocking the walkway.
// A long street gets another pair near the middle of the crossing.
export function linkSigns(plan,world,safe,free,occupied){
 for(const {points,length,from,to,dir:flow} of world.links||[]){
  for(const dir of flow?[flow]:[1,-1]){
   const line=dir>0?points:[...points].reverse();
   for(const mark of length>760?[30,length*.54]:[24]){
    placement: for(let d=mark;d<mark+110;d+=6){
     const i=line.findIndex(p=>Math.abs(p[2]-line[0][2])>=d);
     if(i<1)break;
     const [x,z,m]=line[i-1],[u,v,n]=line[i],len=Math.hypot(u-x,v-z);
     if(len<.1)continue;
     const dx=(u-x)/len,dz=(v-z)/len,s=(d-Math.abs(m-line[0][2]))*len/Math.abs(n-m);
     const a=x+s*dx,b=z+s*dz;
     if(Math.max(Math.abs(a),Math.abs(b))>620)continue;
     const road=world.roadSurfaceAt(a,b);
     if(!road)continue;
     for(const verge of [2.55,3.35,4.2]){
      const offset=(road.width||8)/2+verge,p=[a-dz*offset,b+dx*offset];
      if(!safe(p,.48)||!free(p,3))continue;
      // Only the mast touches the ground. The panel clears the sidewalk by 2.88 m.
      if(![-1.74,1.74].every(k=>{
       const x=p[0]-dz*k,z=p[1]+dx*k;
       return !world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.16);
      }))continue;
      plan.signs.push({p,angle:Math.atan2(-dx,-dz),label:dir>0?to:from,link:true});
      occupied.push(p);break placement;
     }
    }
   }
  }
 }
}

export function fillLinks(cross,data,roads,landscape,infill){
 if(!cross.links.length)return;
 const fronts=[];
 for(const r of roads){
  const f=cross.match(r.a,r.b,r.tags);
  if(f?.market&&!r.tags.deck&&r.tags.junction!=='roundabout')
   fronts.push({...r,crossOnly:true,gardenSide:f.gardenSide});
 }
 if(!fronts.length)return;
 const occupied={...data,buildings:[...data.buildings,...infill.buildings]};
 const extra=planInfill(occupied,roads,landscape,fronts);
 for(const [i,b] of extra.buildings.entries()){
  b.id=String(8200000000+i);
  infill.buildings.push(b);
 }
 infill.parcels.push(...extra.parcels);
}
