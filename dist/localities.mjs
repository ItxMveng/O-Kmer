// Proximity sectors, not cadastral or administrative boundaries.
export const sectors=[
 {name:'Mvog-Mbi',x:93.05,z:47.61,source:'OSM Marché de Mvog Mbi',radius:450},
 {name:'Mvog-Atangana-Mballa',x:-79.38,z:230.92,source:'OSM locality node',radius:360},
 {name:'Olézoa',x:-576.09,z:501.27,source:'OSM Pharmacie Olezoa; sector inferred',radius:420},
 {name:'Nkolndongo',x:617.18,z:-495.40,source:'OSM Place de Nkondongo; spelling normalized',radius:550},
 {name:'Montée Zoé',x:237.96,z:-618.93,source:'OSM locality node',radius:400}
];
export function sectorAt(x,z,previous=null){
 const ranked=sectors.map(s=>({...s,distance:Math.hypot(s.x-x,s.z-z)})).sort((a,b)=>a.distance-b.distance);
 const best=ranked.find(s=>s.distance<=s.radius);if(!best)return {name:'Yaoundé',approximate:true};
 const old=ranked.find(s=>s.name===previous);if(old&&old.distance<old.radius&&old.distance<best.distance+40)return {...old,approximate:true};
 return {...best,approximate:true};
}
export function placeType(tags){return ({restaurant:'Restaurant',fast_food:'Restauration',marketplace:'Marché',pharmacy:'Pharmacie',bank:'Banque',cafe:'Café',bar:'Bar',library:'Bibliothèque',arts_centre:'Lieu culturel',police:'Service public',clinic:'Clinique',atm:'Distributeur',zone_reference:'Zone de référence'})[tags.amenity]||({bakery:'Boulangerie',supermarket:'Supermarché',computer:'Informatique',hardware:'Quincaillerie',shoes:'Chaussures',sewing:'Couture',beauty:'Beauté',car_repair:'Garage',truck:'Véhicules',travel_agency:'Voyages'})[tags.shop]||'Repère';}
export function googleMapsSearch(name,lat,lon){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(`${name}, Yaoundé, Cameroun ${lat.toFixed(5)},${lon.toFixed(5)}`);}
