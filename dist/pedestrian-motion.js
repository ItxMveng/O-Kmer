// A moving person must advance in space. A temporary obstruction is a wait,
// not a U-turn; turning to a new segment happens while feet are still.
export function pedestrianMotion({pause,turn,speed,pace,dt}){
 const canAdvance=!pause&&Math.abs(turn)<=.85;
 const desired=canAdvance?pace*Math.max(.06,Math.cos(turn*.69)):0;
 return {canAdvance,speed:speed+(desired-speed)*(1-Math.exp(-dt*7))};
}
export function pedestrianObstacle({staticBlocked,transientBlocked}){
 return staticBlocked?'reroute':transientBlocked?'wait':'advance';
}
