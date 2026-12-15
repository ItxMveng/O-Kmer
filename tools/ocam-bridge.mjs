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
