import {segmentDistance,roadWidth} from './world-math.js';

// The two saved ways stop on either side of a short crossing. Connect the
// same endpoints in each overlapping tile, without changing the route.
export function joinKondengui(data){
 const incoming=data.roads.find(r=>r.id==='613040869');
 if(!incoming||data.roads.some(r=>r.id==='kondengui-crossing'))return data;
 const a=incoming.points.at(-1),b=data.roads.find(r=>r.id==='198805563')?.points[0];
 if(!a||!b||Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-14.75)>.15)return data;
 return {...data,roads:[...data.roads,{id:'kondengui-crossing',points:[a,b],tags:incoming.tags}]};
}

// Kilometres measured along the installed route, not distance from the origin.
const retail=[[555,1140],[1250,1510],[2030,2220],[2390,2810],[3980,4490],[5300,5810],[6080,6400],[6920,7230],[8150,8410],[9220,10000]];
const wooded=[[1650,1930],[3020,3200],[3680,3950],[4720,5100],[6480,6810],[7390,7810],[8480,8650],[8830,9140]];
export function eastProfile(m){
 const within=([lo,hi])=>lo<=m&&m<=hi;
 return {east:true,market:retail.some(within),green:wooded.some(within),compound:m>=3200&&m<=3600,drain:m>=5407&&m<=9550};
}

export const eastSigns=new Map([
 ['192851905',['Dépôt de bois','#87452b']],['192853371',['Les Princes','#215574']],
 ['218661663',['Pharmacie de Nkoldongo','#126247']],['192850333',['Centre social de Yaoundé IV','#314860']],
 ['192851615',['INSTIC','#375586']],['192851834',['Centre de santé','#286364']],
 ['219157319',['Express Union','#ca681d']],['192850146',['Ancienne mairie de Yaoundé IV','#70443a']],
 ['192850396',['CEPAD','#234568']],['480987157',['City Gaz','#c55126']],
 ['192852906',['Santa Lucia','#b53329']],['192852955',['Pharmacie Thériaque','#137443']],
 ['480987159',['Boulangerie Kelvis','#ac5521']],['480987163',['Coiffure Adou','#245e72']],
 ['192852372',['Groupe scolaire Les Amis','#345481']],['479371787',['Bar La Life','#973437']],
 ['192879431',['Gendarmerie de Kondengui','#1e446c']],['192846183',['Orly Hôtel','#813734']],
 ['192872161',['École maternelle','#245279']],['192865078',['Tradex','#d47920']],
 ['192873028',['Hôtel Mandannou','#883833']],['192879748',['Groupe scolaire KJM','#36527e']],
 ['222103719',['Madjou Hôtel','#784334']],['192865248',['Centre de santé','#1c6461']],
 ['192876460',['Chapelle de Biteng','#634433']],['192871971',['Centre de santé','#225f62']],
 ['387107981',['Supérette • Vidange','#2d4268']],['219330423',['Église apostolique de Biteng','#554633']],
 ['80000009109',['Pharmacie de la Liberté','#10684c']],['80000119431',['Green Oil','#206840']],
 ['1031987795',['SOCAEPE','#155590']],['631802084',['Pharmacie Sainte-Madeleine','#126247']],
 ['450119065',['Santa Lucia','#b53329']]
]);

export const eastViews=[
 ['nkoldongo',38,74,83,115],['mendouga',5,13,18,48],['kondengui',13,-5,54,-22],
 ['enceinte',-9,13,81,-121],['essomba',190,28,302,46],['mandannou',0,0,50,15],
 ['manguiers',3,0,96,-1],['biteng',7,20,17,43],['maetur',-12,4,41,-7],
 ['virage',28,-14,48,-26],['liberte',8,-20,15,-36],['nkoabang',-24,23,89,-85]
];
export function eastView(id,view){
 if(!id?.startsWith('axe-est-'))return;
 const [name,x,z,targetX,targetZ]=eastViews[Number(id.slice(-2))-1]||[];
 if(name&&name===view)return {x,z,targetX,targetZ,eye:2.1,rise:3,fov:66,minAspect:1.28};
}

// Covered storm drains along the outer edge of the footway at Biteng.
// Leave side streets, driveways and existing building footprints open.
export function eastEdge(plan,profile,at,len,angle,side,safe,free,occupied){
 if(profile.drain){
  for(let k=0;k+1.24<=len;k+=1.24){
   if(![k,k+.62,k+1.24].every(t=>[1.49,2.1].every(d=>safe(at(t,d),.13))))continue;
   plan.covers.push({p:at(k+.62,1.8),angle,side});
  }
 }
 if(!profile.compound)return;
 // On the west of Rue de Kondengui the long property wall follows the bend.
 if(at(1,1)[0]>=at(1,0)[0])return;
 for(let k=1;k+3<len;k+=3.2){
  const reach=3.35,end=Math.min(len,k+3.2);
  const a=at(k,reach),b=at(end,reach),p=at((k+end)/2,reach);
  if(![a,p,b].every(q=>safe(q,.44))||!free(p,2.4))continue;
  plan.enclosure.push({a,b,p,angle,side});
  occupied.push(p);
 }
}

export function addEastEdges(plan,world,box,solids){
 for(const {p:[x,z],angle,side} of plan.covers){
  const y=world.groundY(x,z);
  box(x,y+.051,z,1.218,.086,.61,angle,'#ae9277');
  box(x,y+.095,z,.088,.007,.08,angle,'#4e4137');
 }
 for(const {a,b,p:[x,z],angle} of plan.enclosure){
  const y=world.groundY(x,z),w=Math.hypot(a[0]-b[0],a[1]-b[1]);
  box(x,y+.48,z,w+.03,1.18,.27,angle,'#75746b');
  box(x,y+1.89,z,w+.03,1.65,.25,angle,'#dac797');
  box(x,y+2.74,z,w+.05,.095,.37,angle,'#948465');
  box(a[0],y+1.35,a[1],.28,2.86,.36,angle,'#c6af82');
  solids.push({a,b,r:.18});
 }
}

// Some mapped footprints overlap the wider playable carriageway. Trim only
// intersecting edges in the rendered copy, leaving the source data intact.
export function clearRouteEdges(data,match){
 const grid=new Map(),cell=x=>Math.floor(x/32);
 function eachCell(points,pad,visit){
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  for(let i=cell(Math.min(...xs)-pad);i<=cell(Math.max(...xs)+pad);i++)
   for(let j=cell(Math.min(...zs)-pad);j<=cell(Math.max(...zs)+pad);j++)visit(i+','+j);
 }
 for(const road of data.roads){
  for(let i=1;i<road.points.length;i++){
   const a=road.points[i-1],b=road.points[i];
   if(!match(a,b,road.tags))continue;
   const radius=roadWidth(road.tags)/2+.36,len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const line={a,b,radius,nx:(a[1]-b[1])/len,nz:(b[0]-a[0])/len};
   eachCell([a,b],radius,key=>{
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push(line);
   });
  }
 }
 if(!grid.size)return data;
 const buildings=[];
 for(const building of data.buildings){
  let ring=building.points;
  const near=new Set();
  eachCell(ring,0,key=>grid.get(key)?.forEach(q=>near.add(q)));
  for(const {a,b,radius,nx,nz} of near){
   if(!ring.some(([x,z],i)=>segmentDistance(x,z,a,b)<radius||
     i>0&&(segmentDistance(...a,ring[i-1],ring[i])<radius||segmentDistance(...b,ring[i-1],ring[i])<radius)))continue;
   const dist=([x,z])=>(x-a[0])*nx+(z-a[1])*nz;
   const side=Math.sign(ring.reduce((s,p)=>s+dist(p),0))||1;
   const offset=p=>dist(p)*side-radius;
   if(building.id==='1031987775'){
    // This shallow Nkoabang shop has no mapped height. Keep the 2 m
    // pedestrian strip open and retain its full depth on the same parcel.
    const move=(1.74-Math.min(...ring.map(offset)))*side;
    ring=ring.map(([x,z])=>[x+nx*move,z+nz*move]);
    continue;
   }
   if(['387109217','410258797','410517515'].includes(building.id)){
    // Keep the rectangular petrol canopy and its pump islands together.
    const move=-Math.min(0,...ring.map(offset))*side;
    ring=ring.map(([x,z])=>[x+nx*move,z+nz*move]);
    continue;
   }
   const next=[];
   for(let i=1;i<ring.length;i++){
    const p=ring[i-1],q=ring[i],u=offset(p),v=offset(q);
    if(u>=0)next.push(p);
    if(u*v<0)next.push(p.map((x,j)=>x+(q[j]-x)*u/(u-v)));
   }
   if(next.length<3){ring=[];break;}
   ring=[...next,next[0]];
  }
  if(ring===building.points)buildings.push(building);
  else if(ring.length&&Math.abs(ring.slice(1).reduce((sum,[x,z],i)=>sum+x*ring[i][1]-z*ring[i][0],0))>6)
   {
   const tags=building.id==='1031987775'?{...building.tags,'building:levels':'1'}:building.tags;
   buildings.push({...building,tags,points:ring});
  }
 }
 return {...data,buildings};
}
