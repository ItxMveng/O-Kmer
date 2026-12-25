// Chainage in metres on the route from the Poste centrale via Omnisports.
const retail=[[570,1220],[1930,2480],[2720,3430],[3620,3920],[5350,5730],[6000,6980],[7120,7700],[7870,8140],[8520,9260],[9480,9680]];
const wooded=[[380,540],[2510,2680],[3450,3610],[3950,4150],[5150,5300],[5770,5950],[6960,7100],[8150,8490],[9300,9470],[9680,10000]];
export function northeastProfile(m){
 const within=([a,b])=>m>=a&&m<=b;
 return {ne:true,market:retail.some(within),green:wooded.some(within),stadium:m>=4180&&m<=5140,
  garage:m>=1360&&m<1910||m>=8010&&m<=8500,drain:m>=8410,produce:m>=760&&m<=1190||m>=6510&&m<=6900};
}

export const northeastViews=[
 ['mvog-ada',68,-33,159,-77],['autos',9,-8,43,-37],['germaine',-145,71,-50,22],
 ['essos',-7,-38,-33,-103],['omnisports',10,-167,173,-216],['cinquantenaire',-10,32,-135,45],
 ['santa-lucia',261,-349,277,-333],['ngousso',15,-88,36,-158],['couture',31,4,77,6],
 ['ateliers',1,-1,29,-31],['ngoulmekong',18,-8,121,-55],['nkolfoulou',4,-26,27,-112]
];
export function northeastView(id,view){
 if(!id?.startsWith('axe-ne-'))return;
 const [name,x,z,targetX,targetZ]=northeastViews[Number(id.slice(-2))-1]||[];
 if(!name||name!==view)return;
 const stadium=name==='omnisports'||name==='cinquantenaire';
 return {x,z,targetX,targetZ,eye:stadium?2.9:2.06,rise:stadium?9:name==='santa-lucia'?4.75:3.1,fov:66,minAspect:1.28};
}

export const northeastSigns=new Map([
 ['218797817',['Pharmacie Mvog-Ada','#146640']],['192827527',['Quifferou','#95362a']],
 ['410301789',['Best Hotel','#96363b']],['410301790',['COGENI','#ac4134']],
 ['192821590',['Okesson Auto Plaza','#354674']],['192829019',['Collins Auto Benz','#622e24']],
 ['192831466',['Pharmacie Saint-Luc','#11644c']],['192826174',['Pharmacie La Rosée','#127452']],
 ['192826931',['Fokou Essos','#b82c26']],['192830686',['Crédit du Sahel','#196686']],
 ['207516477',['Saint-Jean d’Essos','#695537']],['410311070',['DOVV','#c43631']],
 ['410311071',['Mahima','#9f3921']],['410312334',['Boulangerie La Gourmandise','#ae5820']],
 ['410319095',['SCB','#952022']],['762859869',['Tello Auto Électro','#22628a']],
 ['527204580',['SANTA LUCIA','#af2324']],['410535654',['SOCROPOLE','#81432a']],
 ['192695393',['Bee Digital Cameroun','#354776']],['767824630',['Félix Benz Auto','#26577a']],
 ['761965933',['Simon Boutique','#376244']],['761959253',['Express Union Finance','#bd6215']],
 ['761730714',['Express Union','#bd6215']],['188761393',['Centre de santé Le Divin','#216271']]
]);

export function joinFoe(data){
 const incoming=data.roads.find(r=>r.id==='1005352781');
 if(!incoming||data.roads.some(r=>r.id==='foe-crossing'))return data;
 const a=incoming.points.at(-1),b=data.roads.find(r=>r.id==='198537754')?.points[0];
 if(!a||!b||Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-18.64)>.2)return data;
 return {...data,roads:[...data.roads,{id:'foe-crossing',points:[a,b],tags:incoming.tags}]};
}

// The west forecourt lies between the public parking area and the stadium.
// Align paths to the oval. Leave the service road, buildings and pitches free.
export function stadiumGrounds(plan,world,safe,free,occupied){
 const [x,z]=world.stadiumCentre;
 const vertex=(i,j)=>{
  const t=i*Math.PI/96;
  return [x+Math.sin(t)*(69+j*4),z+Math.cos(t)*(102+j*4)];
 };
 for(let i=0;i<192;i++){
  const west=i>111&&i<176;
  const depth=west?29:9;
  for(let j=0;j<depth;j++){
   const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1);
   const p=[(a[0]+c[0])/2,(a[1]+c[1])/2];
   if(!safe(p,.3)||![a,b,c,d].every(q=>safe(q,.1)))continue;
   const walkway=i%12===0||j<3||j===11||j===20;
   const surface=walkway?plan.paved:plan.lawn;
   surface.push([a,b,c],[a,c,d]);
   if(!walkway&&i%3===1&&[7,16,24].includes(j)&&free(p,8)&&safe(p,1.3)){
    plan.palms.push({x:p[0],z:p[1],h:5.1+Math.sin(i+j),seed:i*79+j,crown:2,full:true});
    occupied.push(p);
   }
  }
 }
}

export function shopApron(world,faces){
 const door=world.buildings?.find(b=>b.shopDoor)?.shopDoor??world.buildings?.find(b=>b.id==='527204580')?.entry;
 if(!door)return [];
 const {x,z,nx,nz}=door;
 const at=(u,d)=>[x+nx*d+nz*u,z+nz*d-nx*u];
 const clear=[];
 for(let i=0;i<16;i++){
  const d=.35+i*.75,[a,b]=at(0,d);
  if(world.roadSurfaceAt(a,b))break;
  if(i%3===0)clear.push({x:a,z:b});
  for(let j=-5;j<5;j++){
   const u=j*.86,v=u+.86;
   const corners=[at(u,d),at(v,d),at(v,d+.75),at(u,d+.75)];
   if(corners.some(p=>world.blocked(...p,.08)||world.roadSurfaceAt(...p)||world.surfaceAt?.(...p)?.sidewalk))continue;
   const [A,B,C,D]=corners;
   faces.push([A,B,C],[A,C,D]);
  }
 }
 return clear;
}
