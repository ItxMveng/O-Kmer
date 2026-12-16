import {insidePolygon} from './world-math.js';

export function cleanName(name){
 return name?.replace(/\u00c3([\u0080-\u00bf])/g,(_,ch)=>String.fromCharCode(ch.charCodeAt(0)+64));
}

// Only link a standalone commercial point to an unambiguous footprint.
// Exclude malls, shared premises and named buildings from reassignment.
export function westShops(data){
 const shops=new Map();
 for(const place of data.places){
  const t=place.tags;
  if(t.name)t.name=cleanName(t.name);
  if(!t.name||!place.id.startsWith('node-')||(!t.shop&&!['restaurant','fast_food','cafe','bar','bank','pharmacy'].includes(t.amenity)))continue;
  const [x,z]=place.point;
  const matches=data.buildings.filter(b=>insidePolygon(x,z,b.points));
  if(matches.length!==1)continue;
  const b=matches[0];
  if(b.tags.name||b.tags.amenity||b.tags.shop||b.tags.building==='roof')continue;
  shops.set(b,shops.has(b)?null:t);
 }
 let count=0;
 for(const [b,t] of shops)if(t){
  b.tags={...b.tags,name:t.name,shop:t.shop,amenity:t.amenity};
  count++;
 }
 return count;
}
export function localWestNames(places){
 const labels=new Map([
  ['Socropole Tsinga','Tsinga'],['Pharmacie Tsinga','Tsinga'],['Carrefour Golf','Golf'],['Carrefour Warda','Warda'],
  ["Marché d'Ekounou",'Ekounou'],['Carrefour Ekounou','Ekounou'],['Carrefour Nkomo','Nkomo'],['Carrefour Awaé','Awaé'],
  ['Stade Ahmadou Ahidjo','Omnisports'],['Fokou Omnisports','Omnisports'],
  ['Grand Marché de Biyem-Assi','Biyem-Assi'],['Marché Acacia','Biyem-Assi'],
  ['Santa Lucia Ngousso','Ngousso'],['Sonel Ngousso','Ngousso'],
  ['Total Melen','Melen'],['Marché De Melen','Melen'],['Marché Mokolo','Mokolo'],['Niki Mokolo','Mokolo'],['MRS MOKOLO','Mokolo'],['Marché Mvog-Betsi','Mvog-Betsi'],['Carrefour Nkolbisson','Nkolbisson'],['Marché De Nkolbisson','Nkolbisson'],['Total Messa','Messa']]);
 return places.filter(p=>labels.has(p.tags.name)).map(p=>({x:p.point[0],z:p.point[1],name:labels.get(p.tags.name),radius:310}));
}
