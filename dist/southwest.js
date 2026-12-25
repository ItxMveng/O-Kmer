import {planInfill} from './infill-layout.js';

// Chainage on the southwest branch after the shared OCAM approach.
const retail=[[1296,1930],[2080,2450],[3660,3980],[4420,4730],[5010,5210],[5480,6100],[6210,7120],[7250,7950],[8120,8480],[8650,9130],[9340,10000]];
export function southwestProfile(m){
 const market=retail.some(([a,b])=>m>=a&&m<=b);
 const green=!market&&(m<3660||m>4000&&m<4420||m>4750&&m<5480||m>7950&&m<8130);
 return {so:true,market,green,grove:m>=2580&&m<3490,drain:m<2450||m>5480&&m<7950||m>8620,
  garage:m>=4650&&m<4850||m>=9050&&m<9250,grill:m>=5540&&m<6040||m>8600&&m<8980,
  produce:m<1740||m>=6350&&m<=6990};
}
export function southwestBank(f,south){
 const {m}=f;
 if(m>2560&&m<3300&&south||m>4980&&m<5340&&!south)
  return {...f,market:false,green:true,grove:true};
 if(m>2560&&m<3300)return {...f,grove:false};
 return f;
}
export function southwestInfill(data,roads,landscape,match){
 const fronts=roads.filter(r=>{
  const f=match(r.a,r.b,r.tags);
  return f?.so&&f.market&&f.m>3600&&Math.abs(f.m-7750)>85&&Math.abs(f.m-9550)>60;
 });
 return planInfill(data,roads,landscape,fronts);
}

export const southwestSigns=new Map([
 ['221006866',['La Clé Bar','#933e27']],['193530974',['Brigade d’Efoulan','#273d69']],
 ['193504517',['Motel Le Relais','#873d36']],['193505237',['DÔVV','#273988']],
 ['585637443',['Hôtel du Lac','#32637b']],['385137757',['Pharmacie des Acacias','#186a43']],
 ['192858369',['Mairie de Yaoundé VI','#375683']],['349862901',['MUPECI Biyem-Assi','#244578']],
 ['349862928',['Afriland First Bank','#a4252e']],['349863003',['CCA-Bank','#9a2442']],
 ['410052801',['L’Olympia Club','#4f335f']],['193522681',['Pharmacie Sim Ba’a','#1b7448']],
 ['193522887',['La Cave de Jouvence','#7d3029']],['410052635',['Boulangerie Jouvence','#aa5128']],
 ['217006245',['Centre de santé Le Polyvalent','#28668c']],['217002844',['Pharmacie La Grâce','#126848']]
]);
export const southwestViews=[
 ['ocam',0,5,0,64],['mvog',-39,39,-77,61],['statues',-1,2,-24,57],
 ['mvolye',-29,23,-27,65],['efoulan',-41,154,-27,181],['avenue',0,0,-43,-19],
 ['relais',-16,0,-113,-1],['acacias',-30,-27,-70,-62],['express',-217,230,-242,268],
 ['biyem-assi',0,6,-4,47],['jouvence',-34,-22,-79,-44],['mendong',278,4,255,14]
];
export function southwestView(id,view){
 if(!id?.startsWith('axe-so-'))return;
 const [name,x,z,targetX,targetZ]=southwestViews[Number(id.slice(-2))-1]||[];
 if(name&&name===view)return {x,z,targetX,targetZ,eye:2.1,rise:['efoulan','express','mendong'].includes(name)?4.5:3.1,fov:66,minAspect:1.28};
}

// Two short links absent from the sector extracts. Match the same endpoints
// in overlapping sectors, and reject a clipped or subsequently remapped way.
export function joinSouthwest(data){
 let roads=data.roads;
 for(const [id,left,right,length] of [
  ['mvolye-link','196416441','733136517',15.5],
  ['biyem-link','714511234','37897295',13.21]
 ]){
  if(roads.some(r=>r.id===id))continue;
  const from=roads.find(r=>r.id===left),a=from?.points.at(-1),b=roads.find(r=>r.id===right)?.points[0];
  if(a&&b&&Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-length)<.2)
   roads=[...roads,{id,points:[a,b],tags:from.tags}];
 }
 return roads===data.roads?data:{...data,roads};
}
