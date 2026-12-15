import {project} from './city-import.mjs';
// OSM way 206159731 crosses water, not another road. Keep the deck at street
// level so that Rue 1.001 connects to the OCAM boulevard in all three tiles.
export function connectOcam(world){
 const id='206159731';
 if(world.roads.some(r=>r.id===id))return;
 const points=[[11.522081,3.8579721],[11.5220793,3.8580617],[11.5220774,3.8581197]].map(([x,y])=>project(y,x,world.origin));
 if(points.every(([x,z])=>Math.max(Math.abs(x),Math.abs(z))<650)){
  world.roads.push({id,points,tags:{name:'Rue 1.001',highway:'trunk',ref:'N3',bridge:'yes',sidewalk:'both',surface:'asphalt',lanes:'4'}});
 }
}

// Mapped deck between avenue Charles Atangana and rue 4.007.
export function connectAtangana(world){
 const id='204405622';
 if(world.roads.some(r=>r.id===id))return;
 const points=[[11.5166546,3.8486621],[11.5165406,3.8486756],[11.5164427,3.848657],[11.5163291,3.84865]].map(([x,y])=>project(y,x,world.origin));
 if(points.every(([x,z])=>Math.max(Math.abs(x),Math.abs(z))<650))
  world.roads.push({id,points,tags:{name:'Rue 4.014',highway:'secondary',bridge:'yes',sidewalk:'both',surface:'asphalt',lanes:'2'}});
}
