import {planInfill} from './infill-layout.js';

// Fill only gaps behind the dense commercial frontage. Keep all cross streets,
// surveyed plots, mapped trees and waterways in the exclusion checks.
export function northwestInfill(data,roads,landscape,match){
 const fronts=roads.filter(r=>{
  const f=match(r.a,r.b,r.tags);
  return f?.market&&f.m>=2100&&f.m<4260;
 });
 return planInfill(data,roads,landscape,fronts);
}

// Chainage from Poste centrale. The shared Boulevard du 20 Mai keeps its own scenery.
const shops=[[1760,1920],[2070,3730],[3950,4260],[4810,5160],[5420,5820],[6070,6450],[6840,7100],[8140,8380],[8860,9110]];
export function northwestProfile(m){
 const market=shops.some(([a,b])=>m>=a&&m<=b);
 return {nw:true,market,green:!market&&(m<2070||m>4250),grove:m>=7180&&!market,
  drain:m>=2080&&m<4260||m>=5400&&m<6470,garage:m>=5800&&m<6050,
  produce:m>=3200&&m<=3660||m>=8860&&m<=9110,grill:m>=2120&&m<=2960};
}

// Preserve the wooded bank at the foot of the hill opposite the built-up edge.
export function northwestBank(profile,southFacing){
 const {m}=profile;
 if(m>6130&&m<6440&&southFacing||m>6960&&m<7460&&!southFacing)
  return {...profile,market:false,green:true,grove:true};
 return profile;
}

export const northwestViews=[
 ['mai',-104,-91,-110,-132],['warda',-2,-4,-21,-56],['briqueterie',-5,-5,-37,-34],
 ['tsinga',-10,-11,-79,-81],['socropole',-37,-26,-89,-68],['ntougou',35,-44,65,-82],
 ['golf',-9,0,-69,9],['mbankolo',0,0,56,-90],['tsanga',0,0,-44,-36],
 ['vatican',-1,-3,-13,-58],['ecole',-2,-7,-20,-90],['febe',-15,-12,-52,-51]
];
export function northwestView(id,view){
 if(!id?.startsWith('axe-no-'))return;
 const [name,x,z,targetX,targetZ]=northwestViews[Number(id.slice(-2))-1]||[];
 if(name&&name===view)return {x,z,targetX,targetZ,eye:2.1,rise:3.3,fov:66,minAspect:1.28};
}

export const northwestSigns=new Map([
 ['192811154',['Pharmacie de la Brique','#196544']],['192811803',['SOMATEL','#295987']],
 ['410515057',['Express Union','#d97d21']],['218797813',['Pharmacie École de Police','#196544']],
 ['410504179',['UBA','#b51c21']],['410506579',['Tropical Hotel','#754032']],
 ['218797799',['Pharmacie des Hortensia','#246742']],['410494161',['Orange','#262525']],
 ['192780695',['G.T LABO','#356683']],['218797794',['Pharmacie Notre-Dame','#196544']],
 ['1177251338',['Super U Ntougou','#167d83']],['192696282',['Atlantic Pressing','#25608b']],
 ['192693118',['Complexe scolaire Jean Body Zibi','#915535']],['219665424',['École publique de Fébé','#3c5a75']]
]);
