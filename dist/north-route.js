export function sectorRoute(route,id,origin){
 const i=route.stops.findIndex(s=>s.id===id);
 if(i<0)return null;
 const stop=route.stops[i],east=111320*Math.cos(origin[1]*Math.PI/180);
 const points=route.points.map(([lon,lat,m])=>[(lon-origin[0])*east,(origin[1]-lat)*111320,m])
  .filter(p=>Math.abs(p[2]-stop.m)<1300);
 return {axis:route.stops[1].id.split("-")[1],points,stop,previous:route.stops[i-1],next:route.stops[i+1]};
}

export function paintRoute(ctx,route,scale,full=false){
 ctx.save();
 ctx.lineWidth=3/scale;ctx.lineJoin='round';ctx.strokeStyle=({sud:'#ff9b59',est:'#c5a4ff',ouest:'#75ed9e',so:'#ff7797',ne:'#ffde65',no:'#17e3ce',se:'#ff8266'})[route.axis]||'#58cef3';
 const portals=[];
 ctx.beginPath();
 for(const [x,z,m] of route.points){
  ctx.lineTo(x,z);
  if(route.axis==="nord"&&(m===2436||m===2541)){
   ctx.stroke();ctx.beginPath();ctx.moveTo(x,z);
   ctx.setLineDash(m===2436?[5/scale,4/scale]:[]);
   portals.push([x,z]);
  }
 }
 ctx.stroke();ctx.setLineDash([]);
 for(const [x,z] of portals){
  ctx.beginPath();ctx.arc(x,z,4/scale,0,Math.PI*2);ctx.fillStyle='#15364b';ctx.fill();ctx.stroke();
 }
 if(full&&portals.length===2){
  const [a,b]=portals;
  ctx.font='bold '+12/scale+'px sans-serif';ctx.fillStyle='#fff';ctx.strokeStyle='#15364b';
  const x=(a[0]+b[0])/2+10/scale,z=(a[1]+b[1])/2;
  ctx.strokeText('Tunnel',x,z);ctx.fillText('Tunnel',x,z);
 }
 ctx.restore();
}

export function routeEntry(route,world,metres){
 let best=Infinity,entry;
 for(let i=1;i<route.points.length;i++){
  const [x,z,m]=route.points[i-1],[u,v,n]=route.points[i],len=Math.hypot(u-x,v-z);
  if(!len||n<metres-90||m>metres+90)continue;
  const t=Math.max(0,Math.min(1,(metres-m)/Math.max(1,n-m)));
  const dx=(u-x)/len,dz=(v-z)/len;
  for(const side of [1,-1])for(let off=3;off<13;off+=.5){
   const a=x+t*(u-x)-side*dz*off,b=z+t*(v-z)+side*dx*off;
   const cost=Math.abs(m+t*(n-m)-metres)+off;
   if(cost>=best||Math.max(Math.abs(a),Math.abs(b))>595||world.roadSurfaceAt(a,b)||world.blocked(a,b,.62))continue;
   best=cost;entry={x:a,z:b,yaw:Math.atan2(-dx,-dz)};
  }
 }
 return entry;
}

// Two one-way tunnels, OSM ways 323237596 and 323237597. The surface map
// must remain intact. Present a short transfer at the correct portal.
export function tunnelAt(id,origin,pos){
 if(id!=='axe-nord-03')return null;
 const local=([lon,lat])=>[(lon-origin[0])*111320*Math.cos(origin[1]*Math.PI/180),(origin[1]-lat)*111320];
 for(const [a,b] of [
  [[11.5163881,3.8807569],[11.51671,3.8816391]],
  [[11.5166547,3.8816673],[11.5163243,3.8807739]]
 ]){
  const [x,z]=local(a),[u,v]=local(b);
  if(Math.hypot(pos.x-x,pos.z-z)<=12)return {x:u,z:v,yaw:Math.atan2(x-u,z-v)};
 }
 return null;
}
export function tunnelExit(portal,car,world,occupied){
 const {yaw}=portal,dx=-Math.sin(yaw),dz=-Math.cos(yaw);
 for(let d=5;d<=23;d+=2)for(const offset of car?[0,1,-1,2,-2]:[5,-5,7,-7,9,-9]){
  const x=portal.x+dx*d-dz*offset,z=portal.z+dz*d+dx*offset;
  if(Boolean(world.roadSurfaceAt(x,z))!==car)continue;
  const clear=(a,b)=>!world.blocked(a,b,.48)&&!occupied(a,b);
  if(!clear(x,z))continue;
  if(car&&[-2,0,2].some(u=>[-.9,.9].some(v=>{
   const a=x+dx*u-dz*v,b=z+dz*u+dx*v;
   return !world.roadSurfaceAt(a,b)||!clear(a,b);
  })))continue;
  return {x,z,yaw};
 }
 return null;
}
