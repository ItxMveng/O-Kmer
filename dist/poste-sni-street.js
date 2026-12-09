// Rue Many Ewondo's two mapped one-way carriageways. The SNI photo supports
// a taxi-heavy scene, not an exact vehicle count or a change to the DEM.
const roads=new Set(['48801969','204406544']);
export const isSniCarriageway=id=>roads.has(String(id));
// The reference photo shows the SNI sign unobstructed. Move the procedural
// pole behind the right-hand edge of that view, along the same mapped curb.
export function sniPoleDistances(id,x,z,side,d,length){
 if(String(id)!=='48801969'||side!==-1||Math.hypot(x-192,z+72.53)>.85||d<13||d>length)return [d];
 return [d-11,d];
}
// These are local art-direction offsets for the prototype, not a survey
// of the utility network. Keep the existing support locations and graph.
export function sniWireProfile(id,x,z,side){
 if(String(id)!=='48801969'||side!==-1||z< -82||z> -70)return null;
 if(x>135&&x<145)return {anchorY:9.75,radius:.010,sag:.38};
 if(x>162&&x<170)return {anchorY:8.55,radius:.010,sag:.38};
 if(x>200&&x<206)return {anchorY:5.45,radius:.010,sag:.38};
 return null;
}
const center=[164,-66];
export function sniTrafficStarts(lanes,viable,clear,limit=7){
 const choices=[];
 for(const lane of lanes){
  if(!isSniCarriageway(lane.road)||!viable.has(lane.id)||lane.len<8)continue;
  const n=Math.max(1,Math.floor(lane.len/10));
  for(let i=0;i<n;i++){
   const t=lane.len*(i+.5)/n;
   const x=lane.p[0]+(lane.q[0]-lane.p[0])*t/lane.len,z=lane.p[1]+(lane.q[1]-lane.p[1])*t/lane.len;
   const d=Math.hypot(x-center[0],z-center[1]);
   if(d<48&&clear(x,z))choices.push({lane,t,x,z,d});
  }
 }
 choices.sort((a,b)=>a.d-b.d||a.lane.id-b.lane.id||a.t-b.t);
 const selected=[];
 for(const p of choices){
  if(selected.length>=limit)break;
  if(selected.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<8))continue;
  selected.push(p);
 }
 return selected;
}

// Walk only the existing mapped paving. Drop spans interrupted by driveways,
// obstructions or missing sidewalk instead of connecting across a traffic lane.
export function sniWalkStarts(segments,walkable,limit=5){
 const candidates=[];
 for(const r of segments){
  if(!isSniCarriageway(r.id)||!['right','both','yes'].includes(r.tags?.sidewalk))continue;
  const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);
  if(len<7)continue;
  const offset=r.width/2+.68;
  const n=Math.ceil((len-2)/.4);
  const at=t=>[r.a[0]+dx*t/len+dz*offset/len,r.a[1]+dz*t/len-dx*offset/len];
  let run=[];
  function flush(){
   for(let i=0;i<run.length-13;i+=Math.min(29,run.length-i)){
    const a=run[i],b=run[Math.min(i+22,run.length-1)];
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=Math.hypot(x-168,z+69);
    if(d<48)candidates.push({a,b,x,z,d});
   }
   run=[];
  }
  for(let i=0;i<=n;i++){
   const p=at(1+(len-2)*i/n);
   if(walkable(...p))run.push(p);else flush();
  }
  flush();
 }
 candidates.sort((a,b)=>a.d-b.d||a.x-b.x||a.z-b.z);
 const selected=[];
 for(const c of candidates){
  if(selected.length>=limit)break;
  if(selected.some(q=>Math.hypot(c.x-q.x,c.z-q.z)<6))continue;
  const {a,b}=c;
  selected.push(selected.length%2?{a:b,b:a}:{a,b});
 }
 return selected;
}
