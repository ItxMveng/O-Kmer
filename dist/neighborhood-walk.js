// Deterministic pedestrian activity; positions are supplied by the actual world.
export function planWalk(origin,candidates,valid,count=3){
 const chosen=[];let current=origin;
 for(let i=0;i<count;i++){
  const options=candidates.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.hypot(p.x-current.x,p.z-current.z)>=15&&Math.hypot(p.x-current.x,p.z-current.z)<=100&&Math.hypot(p.x-origin.x,p.z-origin.z)<=200&&chosen.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=15)&&valid(p)).sort((a,b)=>Math.abs(Math.hypot(a.x-current.x,a.z-current.z)-35)-Math.abs(Math.hypot(b.x-current.x,b.z-current.z)-35));
  if(!options.length)return null;current=options[0];chosen.push({x:current.x,z:current.z});
 }
 return chosen;
}
export function reachCheckpoint(run,x,z){const point=run.points[run.index];if(!point||Math.hypot(point.x-x,point.z-z)>2.5)return false;run.index++;return true;}
export function rewardWalk(state,sector,day,run){if(!run||run.points.length!==3||run.index!==3||!Number.isInteger(day)||day<1)return false;state.walkRewardDays??={};if(state.walkRewardDays[sector]===day)return false;state.walkRewardDays[sector]=day;state.money+=300;state.respect+=2;return true;}
