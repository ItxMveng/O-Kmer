import {northeastProfile} from './northeast.js';
import {southwestProfile,southwestBank} from './southwest.js';
import {southeastProfile,southeastBank} from './southeast.js';
import {northwestProfile,northwestBank} from './northwest.js';
import {westProfile,westBank} from './west-verges.js';
import {eastProfile,eastEdge} from './east.js';
// OSM building IDs, including nearby footprints for separately mapped shop nodes.
export const southSigns=new Map([
 ['192842513',['Acropole','#81422e']],['192851934',['Afrique Construction','#725536']],
 ['192852791',['Collège Madeleine','#324f6b']],['192854474',['Élégance Pressing','#366c8a']],
 ['192854494',['CCA-Bank','#9d2637']],['192854687',['Auberge de la Paix','#954735']],
 ['192865796',['Pharmacie des Capucines','#176344']],['218661662',['Express Exchange','#bd6627']],
 ['410226551',['Ecobank','#16688c']],['410226552',['La Régionale','#365582']],
 ['410226553',['COGENI','#ac3838']],['410229594',['Quifferou','#91422a']],
 ['188151872',['SOPECAM','#214779']],['192867072',['Sohel','#225e85']],
 ['192868362',['CAMI Toyota','#ac3331']],['193503996',['SABC','#9c342a']],
 ['193504241',['SCDP','#136753']],['193504137',['Institut supérieur du Sahel','#254e84']],
 ['193505557',['Gendarmerie','#29496c']],['193506450',['SIL','#34546b']],
 ['219833776',['La Référence','#6a493c']],['193527072',['CAMLAIT','#184c81']],
 ['802221715',['Pharmacie de l’Aéroport','#197046']],['802221720',['Santa Lucia','#b8362d']],
 ['193524713',['Poste de police de Mvan','#214772']],['193522828',['CEPAD','#1a5478']],
 ['193560833',['Châteaux des Vignes','#815447']],['193558096',['Fokou Tropicana','#b63925']],
 ['193552046',['Préfabeton','#545b5e']],['193554519',['Express Union','#ce7022']],
 ['218661665',['Pharmacie Odza','#137343']],['193566372',['Solidarité Technologie','#27627b']],
 ['410014233',['Liza Hôtel','#733c37']],['410014241',['Polyclinique Innov’a','#17665e']],
 ['193577350',['École Koweït','#284676']],['193577208',['DOVV','#c5372e']],
 ['193577274',['Pharmacie Messamendongo','#187348']],['193577371',['Santa Lucia','#b8362d']],
 ['531835844',['Bibi Bilingual School','#2e5872']]
]);

// Project a road segment onto the route already loaded for this tile. The
// opposing carriageway is offset from the OSRM trace and digitised backwards.
export const matchSouth=points=>matchRoute(points,m=>({south:true,market:busy(m),green:grove(m)}),170,false);
export const matchEast=points=>matchRoute(points,eastProfile);
export const matchSouthwest=points=>matchRoute(points,southwestProfile,1296);
export const matchSoutheast=points=>matchRoute(points,southeastProfile,1693);
export const matchNorthwest=points=>matchRoute(points,northwestProfile,981);
export const matchWest=points=>matchRoute(points,westProfile,981);
export const matchNortheast=points=>matchRoute(points,northeastProfile,365);
function matchRoute(points,profile,start=170,local=true){
 if(!points?.length)return ()=>null;
 const legs=[],bins=new Map(),cell=64;
 const cellOf=x=>Math.floor(x/cell);
 for(let i=1;i<points.length;i++){
  const [x,z,m]=points[i-1],[u,v,n]=points[i],dx=u-x,dz=v-z,l=Math.hypot(dx,dz);
  if(l<=.1)continue;
  const leg={x,z,m,n,dx,dz,l,reachX:Math.abs(dx)+32,reachZ:Math.abs(dz)+32};
  legs.push(leg);
  // Bin the same broad-phase bounds, in route order to preserve exact ties.
  for(let ix=cellOf(x-leg.reachX);ix<=cellOf(x+leg.reachX);ix++){
   if(!bins.has(ix))bins.set(ix,new Map());
   const row=bins.get(ix);
   for(let iz=cellOf(z-leg.reachZ);iz<=cellOf(z+leg.reachZ);iz++){
    if(!row.has(iz))row.set(iz,[]);
    row.get(iz).push(leg);
   }
  }
 }
 return (a,b,tags)=>{
  if(!(profile===northeastProfile&&tags.highway==='service')&&!(local&&['residential','tertiary','tertiary_link'].includes(tags.highway))&&!['trunk','primary','secondary','trunk_link','primary_link'].includes(tags.highway))return null;
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(len<.1)return null;
  const one=tags.oneway==='yes'||tags.junction==='roundabout';
  let best=Infinity,metres=null;
  const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  for(const p of bins.get(cellOf(mx))?.get(cellOf(mz))||[]){
   const x=mx-p.x,z=mz-p.z;
   if(Math.abs(x)>p.reachX||Math.abs(z)>p.reachZ)continue;
   const dot=(dx*p.dx+dz*p.dz)/(p.l*len);
   const t=Math.max(0,Math.min(1,(x*p.dx+z*p.dz)/(p.l*p.l)));
   const d=Math.hypot(x-p.dx*t,z-p.dz*t);
   if(d>3.5&&!(one&&dot<-.81&&d<30)||Math.abs(dot)<.66)continue;
   const cost=d+12*(1-Math.abs(dot));
   if(cost<best){best=cost;metres=p.m+(p.n-p.m)*t;}
  }
  // The mapped road continues beyond km 10. Its midpoint lies past the
  // route endpoint, so project the endpoint and trim just the scenery.
  const [ex,ez,end]=points.at(-1),last=legs.at(-1);
  if(end===10000&&last&&Math.abs(dx*last.dx+dz*last.dz)>.98*len*last.l){
   const t=((ex-a[0])*dx+(ez-a[1])*dz)/(len*len);
   if(t>0&&t<1&&Math.hypot(a[0]+t*dx-ex,a[1]+t*dz-ez)<3.5){
    const cut=[a[0]+t*dx,a[1]+t*dz];
    const span=dx*last.dx+dz*last.dz>0?[a,cut]:[cut,b];
    return {m:end,one,...profile(end),span};
   }
  }
  if(metres===null||metres<start)return null;
  if(tags.highway==='service'&&!profile(metres).stadium)return null;
  return {m:metres,one,...profile(metres)};
 };
}
const busy=m=>[[350,610],[950,1650],[4160,4980],[5990,6400],[7190,7590],[7910,8230],[8750,9320],[9570,9800]].some(([a,b])=>m>=a&&m<=b);
const grove=m=>[[600,950],[1770,2150],[3350,3980],[5050,5510],[6510,6930],[7630,7900],[9370,9540],[9780,10000]].some(([a,b])=>m>=a&&m<=b);

export const southViews=[
 ['ocam',1,3.8,17.4,52.1],['mfoundassi',49.8,-118.2,36.7,-69.4],
 ['oua',132.4,-175.3,100.2,-135.4],['mbalmayo',-47.8,-14.2,.8,.3],
 ['agences',-57.6,215.7,-76.9,262.7],['mvan',-97.4,-155.9,-108.8,-108.5],
 ['vignes',-42.4,-90.3,-19.6,-45.2],['tropicana',-134.2,-383.9,-96.8,-349],
 ['odza',-69.8,-97.5,-40.5,-55.6],['marche',137.1,-80.8,96.8,-49.6],
 ['messamendongo',39.6,-142.4,4.9,-105.8],['km10',71.2,143.3,48.2,95.8]
];
export function southView(id,view){
 if(!id?.startsWith('axe-sud-'))return;
 const [name,x,z,targetX,targetZ]=southViews[Number(id.slice(-2))-1]||[];
 if(name&&name===view)return {x,z,targetX,targetZ,eye:2.18,rise:3.3,fov:66,minAspect:1.28};
}

export function corridorLayout(plan,world,safe,free,occupied,grassPatch){
 plan.kiosks=[];plan.covers=[];plan.enclosure=[];plan.westStands=[];
 const take=(p,r)=>safe(p,r)&&free(p,r+2.35);
 // The rendered road surface retains the way ID but no frontage metadata.
 const returnWays=new Map();
 for(const r of world.roadSegments){
  const id=r.frontage?.cross;
  if(id==='ouest-no1r'||id==='so-ouest2r')returnWays.set(r.id,id);
 }
 for(const road of world.roadSegments){
  if(!road.frontage||road.tags?.deck)continue;
  const {width,frontage:{m,one,span,east,west,compound,drain,garage,ne,nw,se,so,cross,south,stadium,produce}}=road;
  const [a,b]=span||[road.a,road.b];
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(len<1.6)continue;
  const angle=-Math.atan2(dz,dx),seed=Math.round(m);
  for(const side of one?[1]:[-1,1]){
   const garden=side===road.frontage.gardenSide;
   const {market,green,grove,field}=garden?{green:true,grove:true}:so?southwestBank(road.frontage,side*dx>0):se?southeastBank(road.frontage,side*dx>0):west?westBank(road.frontage,side*dx<0):nw?northwestBank(road.frontage,side*dx>0):road.frontage;
   const at=(s,d)=>[a[0]+(dx*s-side*dz*(width/2+d))/len,a[1]+(dz*s+side*dx*(width/2+d))/len];
   if(Math.max(...at(len/2,1).map(Math.abs))>641)continue;
   const clear=(s,d,w,h)=>[-w,0,w].every(u=>[-h,h].every(v=>safe(at(s+u,d+v),.25)));
   // Rue 2.011 and the approach to EMIA split around a reservation. Follow the opposing carriageway
   // and leave breaks for turns, footpaths and side streets.
   if((cross==='ouest-no1'||cross==='so-ouest2')&&one){
    for(let s=2;s<len-1.6;s+=4.2){
     const left=d=>at(s,-width-d);
     let gap=1;
     while(gap<17&&!world.roadSurfaceAt(...left(gap)))gap+=.5;
     const other=world.roadSurfaceAt(...left(gap));
     if(gap<2||gap>=17||!other||returnWays.get(other.id)!==cross+'r')continue;
     if(cross==='so-ouest2'){
      const l=-width-.38,h=-width-gap+.56;
      const strip=[at(s-2,l),at(s+2,l),at(s+2,h),at(s-2,h)];
      const [a,b,c,d]=strip;
      if(strip.every(q=>safe(q,.18))&&safe(at(s,(h+l)/2),.2))
       plan.lawn.push([a,b,c],[a,c,d]);
     }
     if(gap<2.5)continue;
     const mid=-width-gap/2,p=at(s,mid);
     if(!free(p,3.8)||![-1.6,0,1.6].every(u=>[-.75,0,.75].every(v=>safe(at(s+u,mid+v),.25))))continue;
     plan.beds.push({p,a:Math.atan2(-dx,dz),i:plan.beds.length});
     occupied.push(p);
    }
   }
   if(east||drain)eastEdge(plan,road.frontage,at,len,angle,side,safe,free,occupied);
   // Keep the central welcome scene and the paved pedestrian route free.
   for(let s=0;s<len;s+=3){
    const t=Math.min(len,s+3);
    const strip=(near,far,faces)=>{
     if(![s,(s+t)/2,t].every(k=>[near,far].every(d=>{
      const p=at(k,d);return !world.roadSurfaceAt(...p)&&!world.blocked(...p,.12);
     })))return;
     faces.push([at(s,near),at(t,near),at(t,far)],[at(s,near),at(t,far),at(s,far)]);
    };
    if(ne||nw&&m<5800||m<3150||market||drain||compound||west&&m<9750)strip(.12,drain?1.5:1.95,plan.paved);
    if((nw||se||so||cross)&&grove){
     // Use connected, irregular patches beyond the footpath on the wooded slopes.
     const edge=k=>2.9+Math.sin((k+seed)/6)+.6*Math.cos(k/4+side);
     for(const [low,high] of [[0,3],[3,7],[7,11],[11,15],[15,19],[19,23]]){
      const a=at(s,edge(s)+low),b=at(t,edge(t)+low),c=at(t,edge(t)+high),d=at(s,edge(s)+high);
      if([a,b,c,d,at((s+t)/2,edge((s+t)/2)+(low+high)/2)].every(p=>safe(p,.3)))
       plan.lawn.push([a,b,c],[a,c,d]);
     }
    }else if(green&&Math.sin((s+seed)/9)>-.52)strip(4.6,7.2,plan.lawn);
    if((m<1760||stadium||drain||west&&m>6000&&m<9600)&&t-s>.25){
     const u=at(s,.16),v=at(t,.16);
     if([u,v,at((s+t)/2,.16)].every(p=>!world.roadSurfaceAt(...p)&&!world.blocked(...p,.16)))
      plan.curbs.push({a:u,b:v,red:Math.round((seed+s)/3)%2===0});
    }
   }
   for(let s=1;s<len-5;s+=22){
    const t=Math.min(s+19,len-1);
    if([s,(s+t)/2,t].every(k=>safe(at(k,1.45),.4)))plan.walks.push([at(s,1.45),at(t,1.45)]);
   }
   for(let s=3;s<len-2;s+=28){
    const p=at(s,drain?2.55:2.1);
    if(take(p,.5)&&free(p,16)){plan.lamps.push({p,angle,side});occupied.push(p);}
   }
   if(field){
    for(let s=1;s<len;s+=4){
     const phase=s+seed,p=at(s,3+.55*Math.sin(phase));
     if(safe(p,.55))grassPatch(plan,p,phase,1.7,safe);
    }
    continue;
   }
   if(south&&m>4080&&m<4860&&plan.coaches.length<2){
    for(let s=6;s<len-5;s+=7){
     const p=at(s,6.1);
     if(!take(p,2)||!free(p,7)||!clear(s,6.1,6,1.55)||plan.coaches.some(q=>Math.hypot(q.x-p[0],q.z-p[1])<70))continue;
     const atBay=(u,v)=>at(s+v,6.1+u*side);
     if(!Array.from({length:13},(_,i)=>i-6).every(k=>[-1.45,0,1.45].every(u=>safe(atBay(u,k),.12))))continue;
     plan.coaches.push({x:p[0],z:p[1],angle:Math.atan2(dx,dz),at:atBay,title:'GLOBAL VOYAGES'});
     for(let k=-6;k<=6;k+=2)occupied.push(atBay(0,k));
     break;
    }
   }
   for(let s=3;s<len-2;s+=market?8.3:green?27:16){
    const d=market?5.8+.65*Math.sin(seed+s):6.4,p=at(s,d);
    if(m<300||south&&m>1850&&m<3290||stadium||compound||green&&!market&&!garage||!take(p,1.95)||!clear(s,d,1.7,1.65))continue;
    const {books,phones}=road.frontage;
    if((books||phones)&&plan.westStands.every(q=>Math.hypot(p[0]-q.p[0],p[1]-q.p[1])>17))
     plan.westStands.push({p,angle,side,seed,books,phones});
    else if(cross&&market&&road.frontage.grill&&plan.westStands.every(q=>Math.hypot(p[0]-q.p[0],p[1]-q.p[1])>48))
     plan.westStands.push({p,angle,side,seed,textiles:true});
    else if((west||(ne||nw||se||so||cross)&&!produce)&&(garage||market&&(seed+Math.round(s))%3===0)&&plan.westStands.every(q=>Math.hypot(p[0]-q.p[0],p[1]-q.p[1])>(garage?(cross?20:36):20)))
     plan.westStands.push({p,angle,side,seed,garage,parts:garage&&!!cross,grill:road.frontage.grill&&seed%4!==0});
    else if(market&&(!south||m>7150)&&plan.kiosks.every(q=>Math.hypot(p[0]-q.p[0],p[1]-q.p[1])>82))
     plan.kiosks.push({p,angle,side,seed});
    else plan.stalls.push({p,angle,market:true,produce,side,seed:Math.abs(Math.round(seed*17+s*11+side*37))});
    occupied.push(p);
   }
   // Enclose some of the deeper plots, leaving driveways and junctions open.
   if((!market||grove||cross)&&(!west||m>2060)&&!stadium&&!compound&&(m>1880||!south)){
    for(let s=1.5;s<len-7;s+=16.8){
     const reach=(grove?11:green?5.7:cross&&market?14:8.8)+Math.sin(seed+s),end=Math.min(s+10,len-1);
     const line=Array.from({length:11},(_,i)=>at(s+(end-s)*i/10,reach));
     if(!line.every(q=>take(q,.6)))continue;
     plan.courtside.push({a:line[0],b:line[10],angle,seed:Math.round(seed+s+side)});
     occupied.push(line[0],line[3],line[6],line[10]);
    }
    for(let s=1.4;s<len;s+=green?5.3:8.4){
     for(const d of green?[3,10,16,22]:[12,19]){
      const phase=seed+s*2+d+side,p=at(s,d+.53*Math.cos(phase));
      if(safe(p,.7)&&free(p,1.3))grassPatch(plan,p,phase,d<5?1.26:2.55,safe);
     }
    }
   }
   for(let s=4;s<len-2;s+=market?10.3:17.2){
    const d=market?3.5:5.2,p=at(s,d);
    if(stadium||(nw||se||so||cross)&&grove||west&&m<1190||!take(p,2.5)||!clear(s,d,2.6,1.25))continue;
    plan.parking.push({x:p[0],z:p[1],dx,dz,taxi:market||seed%3===0});occupied.push(p);
   }
   if(stadium)continue;
   for(let s=2;s<len;s+=green?6.6:market?13:9.6){
    for(const d of grove?[7.2,15,23,31,39]:[green?6.3:10.1,15.2,21.5]){
     const p=at(s,d+1.5*Math.sin(seed+s));
     if(!take(p,1.35)||!free(p,5.3))continue;
     const k=Math.round(seed+s+side);
     if((m>4900||!south&&green)&&k%6===0)plan.bananas.push([...p,k]);
     else if(k%5===1)plan.palms.push({x:p[0],z:p[1],h:5.6+Math.sin(k),seed:k,crown:2,full:true});
     else plan.trees.push(p);
     occupied.push(p);
     if(!green&&(!cross||d>14))break;
    }
   }
  }
 }
}

export function addKiosks(world,kiosks,solids,box){
 for(const {p:[x,z],angle,side,seed} of kiosks){
  const c=Math.cos(angle),s=Math.sin(angle),ground=world.groundY(x,z);
  const at=(u,v)=>[x+c*u-s*side*v,z-s*u-c*side*v];
  function part(u,y,v,w,h,d,color){
   const [px,pz]=at(u,v);box(px,ground+y,pz,w,h,d,angle,color);
  }
  const yellow=seed%3?'#edb631':'#e0a127',trim=seed%2?'#a23222':'#284e76';
  part(0,1.15,0,2.52,2.36,1.65,yellow);
  for(let i=-10;i<=10;i++){
   part(i*.12,.51,.84,.026,1.02,.04,'#bd811f');
   part(i*.12,1.15,-.84,.026,2.3,.04,'#bf862e');
  }
  part(0,1.58,.837,2.04,1.13,.05,'#392f24');
  for(const u of [-1.06,1.06])part(u,1.58,.88,.08,1.17,.08,trim);
  part(0,1.02,1.02,2.38,.096,.56,'#775039');
  part(0,2.2,1.16,2.38,.08,.91,yellow);
  part(0,2.32,0,2.88,.11,2.04,trim);
  part(0,2.41,0,2.93,.07,2.09,'#87939a');
  for(let i=0;i<8;i++){
   const h=i%3?.22:.29,u=.12*i-.86;
   part(u,1.07+h/2,1.1,.092,h,.09,['#23714d','#dd7832','#467e94'][i%3]);
   part(u,1.1+h,1.1,.048,.065,.048,'#f1e5c4');
  }
  solids.push({a:at(-.63,0),b:at(.63,0),r:.92});
 }
}
