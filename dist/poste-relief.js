import {createElevationSampler} from './elevation.js';

// Local art-direction correction over the measured SRTM terrain. The survey
// grid is roughly 54 m between vertices in this sector, so the small approach
// grade is smoothed out at street scale. This correction is not a survey.
const taper=t=>Math.abs(t)>=1?0:(1-t*t)**2;
export function posteSlopeOffset(x,z){
 const mask=taper((x-21)/127)*taper((z+102)/88);
 return mask*(.95+.68*Math.tanh((z+102)/25)-.48*Math.tanh((x-38)/36));
}
export function createPosteElevation(raw){
 const source=createElevationSampler(raw);
 const size=(source.size-1)*2+1, extent=source.extent, step=extent*2/(size-1);
 const grid=Array.from({length:size},(_,j)=>Array.from({length:size},(_,i)=>{
  const x=i*step-extent,z=j*step-extent;
  return source.elevation(x,z)+posteSlopeOffset(x,z);
 }));
 return createElevationSampler({grid,size,extent,baseElevation:source.baseElevation});
}
