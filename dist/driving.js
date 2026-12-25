// Independent axes keep full throttle through a keyboard turn. Reverse
// changes the sign of the curvature. Integrate at the midpoint of the arc.
export function driveStep(speed,yaw,actions,dt,bike=false,available=true){
 const gas=Math.max(actions.throttle||0,actions.moveY||0,actions.run?1:0);
 const brake=Math.max(actions.brake||0,-actions.moveY||0);
 const steer=actions.steer??actions.moveX??0;
 const desired=!available?0:brake>0?-3*brake:gas*(bike?10:11);
 const rate=desired*speed<0?12:desired===0?6:bike?5:4;
 const next=speed+Math.max(-dt*rate,Math.min(dt*rate,desired-speed));
 const distance=(speed+next)*.5*dt;
 const curvature=steer*(bike?.46:.275)/(1+Math.abs(next)*(bike?.16:.09));
 const turn=-curvature*distance;
 return {speed:next,yaw:yaw+turn,dx:-Math.sin(yaw+turn/2)*distance,dz:-Math.cos(yaw+turn/2)*distance};
}
export function vehicleSpace(bike){
 return bike?{axle:.72,half:.29,radius:.2}:{axle:1.7,half:.76,radius:.27};
}
