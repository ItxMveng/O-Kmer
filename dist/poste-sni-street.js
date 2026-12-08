// Rue Many Ewondo's two mapped one-way carriageways. The SNI photo supports
// a taxi-heavy scene, not an exact vehicle count or a change to the DEM.
const roads=new Set(['48801969','204406544']);
export const isSniCarriageway=id=>roads.has(String(id));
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
