import {sniTrafficStarts} from './poste-sni-street.js';
import {posteTrafficPriority,officeApproaches,approachTurn} from './poste-street.js';
import {taxiStep} from './taxi-agents.js';
import {realVehicle,realPerson} from './real-assets.js';
import * as T from 'three';
import {makeLaneGraph,trafficIntensity,viableLanes} from './urban-routines.js';
export function addTraffic(scene,world,streetLife,parked,spawn,assets,focus=null){
 const valid=(x,z)=>!!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,.85)&&!streetLife?.blocked(x,z,.85);
 const lanes=makeLaneGraph(world.roadSegments,valid),agents=[];
 const viable=viableLanes(lanes);for(const l of lanes)l.next=l.next.filter(id=>viable.has(id));
 const candidates=lanes.filter(l=>l.len>12&&viable.has(l.id)).sort((a,b)=>a.id-b.id);
 const permutation=candidates.map((_,k)=>candidates[(k*37)%candidates.length]);
 const priority=posteTrafficPriority(lanes,viable,focus);
 const approaches=focus?.office?officeApproaches(lanes,priority):{starts:[]};
 const order=focus?[...new Set([...priority,...approaches.starts,...permutation,...candidates])]:permutation;
 const templates=Array.from({length:15},(_,i)=>realVehicle(i,false,assets.car));

 const bikeTemplates=Array.from({length:3},(_,i)=>realVehicle(i,true,assets.bike));
 // Reject candidates outside the square before the exact circular check.
 function close(x,z,p,r){const dx=x-p.x,dz=z-p.z;return Math.abs(dx)<r&&Math.abs(dz)<r&&Math.hypot(dx,dz)<r;}
 function near(x,z,list,r){return list.some(c=>close(x,z,c.position,r));}
 function nearAgent(x,z,r,skip){return agents.some(a=>a!==skip&&close(x,z,a.g.position,r));}
 const axis=new T.Vector3(0,1,0),support=new T.Vector3(),tilt=new T.Quaternion();
 const pose=(g,x,z,dx,dz)=>{const yaw=-Math.atan2(dz,dx),h=world.surfaceY(x,z),axle=g.userData.bike?.65:1.25,half=g.userData.bike?.15:.65,f=world.surfaceY(x+dx*axle,z+dz*axle),b=world.surfaceY(x-dx*axle,z-dz*axle),side=world.surfaceY(x-dz*half,z+dx*half)-world.surfaceY(x+dz*half,z-dx*half);g.quaternion.setFromAxisAngle(axis,yaw).multiply(tilt.setFromUnitVectors(axis,support.set(-(f-b)/(2*axle),1,-side/(2*half)).normalize()));g.position.set(x,h+.035,z);};
 const sni=focus?.sni?sniTrafficStarts(lanes,viable,(x,z)=>valid(x,z)&&Math.hypot(x-spawn.x,z-spawn.z)>=8&&!near(x,z,parked,4)):[];
 const starts=[...sni,...order.map(l=>({lane:l,t:l.len/2,x:(l.p[0]+l.q[0])/2,z:(l.p[1]+l.q[1])/2}))];
 let officeCount=0;
 for(let k=0;k<starts.length&&agents.length<56;k++){const {lane:l,t,x,z}=starts[k],sniLocal=k<sni.length,rank=k-sni.length;if(Math.hypot(x-spawn.x,z-spawn.z)<8||near(x,z,parked,4)||nearAgent(x,z,sniLocal?7.99:9))continue;const local=!sniLocal&&rank<priority.length,feeder=!sniLocal&&approaches.starts.includes(l),office=feeder||focus?.office&&local&&Math.hypot(x+30,z+22)<38,slot=office?officeCount++%6:-1,localTaxi=office?[0,3,5].includes(slot):sniLocal?k%4!==2:local&&rank%3!==2;const bike=office?slot===2:!sniLocal&&!localTaxi&&(local?l.len>5:rank%6===5&&l.len>18),g=bike?bikeTemplates[rank%3].clone(true):templates[office?(localTaxi?0:slot===1?6:12):sniLocal?(localTaxi?0:6):localTaxi||rank%4===0?0:rank%templates.length].clone(true);let rider=null;if(bike){g.rotation.y=0;const body=new T.Group();body.add(...g.children.slice());body.rotation.y=Math.PI/2;g.add(body);rider=realPerson(k,{baseOnly:true,height:1.55},assets.person);const rig=rider.g;const bones={};rig.traverse(o=>{if(o.isBone)bones[o.name]=o;});rider={g:rig,bones,rest:Object.fromEntries(Object.entries(bones).map(([n,b])=>[n,b.quaternion.clone()]))};rig.rotation.y=Math.PI/2;rig.position.set(-.13,-.10,0);g.add(rig);}g.userData.taxi=!bike&&(localTaxi||!office&&!sniLocal&&rank%4===0||g.userData.assetId==='yellow-taxi-van');g.userData.traffic=true;g.userData.bike=bike;g.userData.radius=bike?.95:2.3;pose(g,x,z,(l.q[0]-l.p[0])/l.len,(l.q[1]-l.p[1])/l.len);scene.add(g);agents.push({g,lane:l.id,t,speed:0,turn:null,step:0,rider,sniLocal,feeder});}
 function update(dt,pos,range,paused,minute=720,people=[],release=()=>false,view=pos){for(const [i,a] of agents.entries()){const g=a.g;g.visible=g.position.distanceTo(view)<Math.min(range,240);if(paused)continue;if(a.rider){const {bones,rest,g:rig}=a.rider;for(const [name,angle] of Object.entries({thighL:-1.15,thighR:-1.15,shinL:1.25,shinR:1.25,upperArmL:-.8,upperArmR:-.8,forearmL:-.45,forearmR:-.45})){const bone=bones[name];if(bone)bone.quaternion.copy(rest[name]).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle));}rig.rotation.z=Math.sin(a.step+a.t*.22)*.025;}const l=lanes[a.lane];if(!l)continue;let targetSpeed=(g.userData.bike?7:i%5===0?4:6)*(.65+.35*trafficIntensity(minute));let p=l.p,q=l.q,len=l.len;if(a.turn){p=a.turn.p;q=a.turn.q;len=a.turn.len;}if(len<.001){a.turn=null;continue;}const dx=(q[0]-p[0])/len,dz=(q[1]-p[1])/len;if(taxiStep(a,people,dt,{dx,dz,release})){a.speed=0;continue;}if(a.taxiApproach)targetSpeed=Math.min(targetSpeed,2.4);const lookX=g.position.x+dx*4,lookZ=g.position.z+dz*4;const blocked=near(lookX,lookZ,parked,3.3)||nearAgent(lookX,lookZ,3.7,a)||close(lookX,lookZ,pos,3.3)||people.some(p=>!p.inTaxi&&p.activity!=='closed'&&close(lookX,lookZ,p.g.position,2.1));a.speed=Math.max(0,Math.min(targetSpeed,a.speed+(blocked?-8:2)*dt));if(blocked)continue;const t=Math.min(len,a.t+a.speed*dt),x=p[0]+dx*t,z=p[1]+dz*t;if(!valid(x,z)){a.speed=0;continue;}pose(g,x,z,dx,dz);a.t=t;if(t>=len-.001){if(a.turn){a.lane=a.turn.to;a.turn=null;a.t=0;}else if(l.next.length){const index=i+a.step++;
 const next=lanes[a.feeder&&!a.passenger?approachTurn(l,approaches.steps,index):l.next[index%l.next.length]],d=Math.hypot(next.p[0]-l.q[0],next.p[1]-l.q[1]);if(d<.001){a.lane=next.id;a.t=0;}else{a.turn={p:l.q,q:next.p,len:d,to:next.id};a.t=0;}}else a.speed=0;}}}
 return {agents,lanes,update,blocked(x,z){return agents.some(a=>close(x,z,a.g.position,a.g.userData.radius+.25));}};
}
