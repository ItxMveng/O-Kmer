import {walkingMotion} from './gait.js';

export function playerMotionTime(elapsed,continuous=true){
 const measured=Number.isFinite(elapsed)&&elapsed>0?elapsed:.016;
 return Math.min(measured,continuous?.125:.05);
}
export function playerMotionSteps(duration){
 return Math.max(1,Math.ceil(duration/.05));
}
export function stepWalkingPosition(position,velocity,targetX,targetZ,dt,blocked){
 const {dx,dz}=walkingMotion(velocity,targetX,targetZ,dt);
 if(dx||velocity.x){
  if(!blocked(position.x+dx,position.z))position.x+=dx;
  else velocity.x=0;
 }
 if(dz||velocity.z){
  if(!blocked(position.x,position.z+dz))position.z+=dz;
  else velocity.z=0;
 }
}
