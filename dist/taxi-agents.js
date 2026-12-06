// Taxi service for autonomous residents. Boarding is represented by entering the
// vehicle, not a bespoke door or seated-character animation.
export function taxiStep(a,people,dt,context){
 a.taxiApproach=false;if(!a.g.userData.taxi)return false;
 a.taxiCooldown=Math.max(0,(a.taxiCooldown||0)-dt);
 if(a.passenger){a.rideTime=(a.rideTime||0)+dt;if(a.rideTime>=22&&context.release(a.passenger,a.g.position)){a.passenger=null;a.taxiCooldown=12;a.stopTime=1.5;}}
 if(a.pickup){const p=a.pickup;a.stopTime=Math.max(0,(a.stopTime||0)-dt);if(a.stopTime>0)return true;
  if(p.g.visible&&Math.hypot(p.g.position.x-a.g.position.x,p.g.position.z-a.g.position.z)<5){p.inTaxi=true;p.g.visible=false;p.taxiWaiting=0;p.taxiReserved=false;a.passenger=p;a.rideTime=0;}else{p.taxiReserved=false;p.taxiWaiting=0;}
  a.pickup=null;a.taxiCooldown=8;return false;
 }
 if(a.stopTime>0){a.stopTime=Math.max(0,a.stopTime-dt);return true;}
 if(a.passenger||a.taxiCooldown||a.turn)return false;
 const {dx,dz}=context;let best=null,bestDist=Infinity;
 for(const p of people){if(!p.g.visible||p.stationary||p.inTaxi||p.taxiReserved||!p.taxiWaiting||p.social)continue;const x=p.g.position.x-a.g.position.x,z=p.g.position.z-a.g.position.z,d=Math.hypot(x,z),ahead=x*dx+z*dz,side=-dz*x+dx*z;if(d>9||d<1.5||ahead<-.8||ahead>8||side<.65||side>4.2)continue;if(d<bestDist){best=p;bestDist=d;}}
 if(!best)return false;a.taxiApproach=true;if(bestDist>4.6||a.speed>3.5)return false;best.taxiReserved=true;a.pickup=best;a.stopTime=2.2;a.speed=0;return true;
}
