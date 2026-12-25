// Both chunk maps are fully built before a stage is installed. Preserve the
// existing radial cutoff, skip repeat stationary views and avoid hypot for
// cells that cannot intersect the visible circle.
export function createChunkVisibilityUpdate(chunks,padding){
 let lastX,lastZ,lastRange,lastSize=-1;
 return function update(x,z,range){
  if(x===lastX&&z===lastZ&&range===lastRange&&chunks.size===lastSize)return false;
  lastX=x;lastZ=z;lastRange=range;lastSize=chunks.size;
  const radius=range+padding;
  for(const c of chunks.values()){
   const dx=c.x-x,dz=c.z-z;
   c.inRange=Math.abs(dx)<radius&&Math.abs(dz)<radius&&Math.hypot(dx,dz)<radius;
   c.group.visible=c.inRange&&c.inView!==false;
  }
  return true;
 };
}
