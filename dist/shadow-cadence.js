/** Reuses the previous desktop sun atlas for at most one exterior frame.
 * Light/view changes that could invalidate it bypass the cadence. */
export function createShadowCadence(){
 let last=null,reuse=0;
 return {
  reset(){last=null;reuse=0;},
  update({mode,exterior,view,x,z,hour}){
   if(!exterior||mode==='off'){last=null;reuse=0;return false;}
   const refresh=mode==='high'||!last||last.mode!==mode||last.view!==view||
    reuse>=1||Math.abs(last.hour-hour)>.20||(last.hour<12)!==(hour<12)||
    (x-last.x)**2+(z-last.z)**2>4;
   if(refresh){last={mode,view,x,z,hour};reuse=0;return true;}
   reuse++;return false;
  }
 };
}
