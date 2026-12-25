import {planInfill} from './infill-layout.js';

// Chainage along rue André Amougou, rue 4.255 and rue 4.250.
// The first 1.69 km share the OCAM approach with the southern route.
const shops=[[1700,2000],[2210,2580],[2860,3610],[3720,4850],[5370,5990],[6240,6540],[6690,7280],[7860,8170],[8360,8590],[9240,9470],[9720,10000]];
export function southeastProfile(m){
 const market=shops.some(([a,b])=>m>=a&&m<=b);
 const green=!market&&(m<2860||m>4850);
 return {se:true,market,green,grove:green&&m>6500,drain:m<4890||m>5320&&m<7280,
  produce:m>=3980&&m<=4530||m>=6750&&m<7100,grill:m>=5410&&m<=5800,
  garage:m>=6400&&m<6610||m>=8390&&m<=8550};
}
export function southeastBank(f,south){
 const {m}=f;
 if(south&&m>2510&&m<2890||!south&&m>8690&&m<9260)
  return {...f,green:true,grove:true,market:false};
 if(m>4890&&m<5330)return {...f,green:south,market:!south,field:south};
 return f;
}

export function southeastInfill(data,roads,landscape,match){
 const fronts=roads.filter(r=>{
  const f=match(r.a,r.b,r.tags);
  return f?.market&&f.m>2900&&f.m<9990&&!(f.m>4210&&f.m<4460);
 });
 return planInfill(data,roads,landscape,fronts);
}

export const southeastSigns=new Map([
 ['188154159',['GP Ekounou','#2c7256']],['192876728',['Centre médico-social','#33668a']],
 ['193505924',['CRTV','#29557d']],['192879614',['Palais de justice','#725643']],
 ['192878102',['Pharmacie Hakkore','#1c744c']],['218661661',['Chapelle d’Ekounou','#904934']],
 ['192868610',['Fokou','#b53022']],['192874285',['Pharmacie Ekounou','#147148']],
 ['192866467',['Boulangerie Ekounou','#ac4925']],['192868752',['CONGELCAM','#285797']],
 ['218661666',['Pharmacie de Nkomo','#156743']],['219052070',['Quifferou','#a52e22']],
 ['193508192',['Hôtel Séjour des Princes','#813931']],['218363678',['Chanas Assurances','#173c78']],
 ['193511443',['Dépôt de bois','#755132']],['410285483',['Complexe Ladylanelle','#8b4260']]
]);

export const southeastViews=[
 ['ocam',0,5,0,64],['mvog-mbi',-9,31,-15,76],['amougou',12,13,49,42],
 ['justice',19,-4,69,-12],['ekounou',211,-39,260,-65],['abega',3,1,47,25],
 ['nkomo',4,48,21,153],['residence',-3,18,-19,91],['awae',18,19,57,66],
 ['nkolanga',14,26,55,101],['jardins',2,1,70,21],['km10',17,0,65,3]
];
export function southeastView(id,view){
 if(!id?.startsWith('axe-se-'))return;
 const [name,x,z,targetX,targetZ]=southeastViews[Number(id.slice(-2))-1]||[];
 if(name&&name===view)return {x,z,targetX,targetZ,eye:2.08,rise:name==='ekounou'?4.4:3.1,fov:66,minAspect:1.28};
}
