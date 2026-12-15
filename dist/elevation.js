export function createElevationSampler(data){
 const size=Number(data.size)||1;
 const extent=Number(data.extent)||0;
 const grid=data.grid||[];
 const baseElevation=Number.isFinite(data.baseElevation)?data.baseElevation:Number(data.minElevation)||0;
 if(size<2||extent<=0||grid.length!==size||grid.some(row=>row.length!==size)){
  throw Error('Grille d’altitude invalide');
 }
 const elevation=(x,z)=>{
  const u=Math.max(0,Math.min(size-1,(x+extent)/(2*extent)*(size-1)));
  const v=Math.max(0,Math.min(size-1,(z+extent)/(2*extent)*(size-1)));
  const ix=Math.floor(u),iz=Math.floor(v),tx=u-ix,tz=v-iz;
  const x1=Math.min(ix+1,size-1),z1=Math.min(iz+1,size-1);
  const a=grid[iz][ix],b=grid[iz][x1],c=grid[z1][ix],d=grid[z1][x1];
  // Match the exact diagonal of THREE.PlaneGeometry after rotation.
  return tx+tz<=1 ? a+(b-a)*tx+(c-a)*tz : d+(c-d)*(1-tx)+(b-d)*(1-tz);
 };
 return Object.freeze({
  elevation,
  groundY:(x,z)=>{
   const value=elevation(x,z);
   return Number.isFinite(value)?value-baseElevation:0;
  },
  baseElevation,
  size,
  extent
 });
}

// The source grid contains roof-scale spikes and dips. Filter the heights
// before triangulation so roads, door thresholds and walking use one surface.
export function streetElevation(source,central=false){
 const {extent,size,baseElevation}=source,step=2*extent/(size-1);
 const radius=Math.ceil(125/step);
 const weight=Array.from({length:radius+1},(_,i)=>Math.exp(-.5*(i*step/55)**2));
 const map=fn=>Array.from({length:size},(_,j)=>Array.from({length:size},(_,i)=>fn(i,j)));
 const raw=map((i,j)=>source.elevation(i*step-extent,j*step-extent));
 function blur(values,vertical){
  return map((i,j)=>{
   const index=vertical?j:i;
   let sum=0,total=0;
   for(let k=Math.max(0,index-radius);k<=Math.min(size-1,index+radius);k++){
    const w=weight[Math.abs(k-index)];
    sum+=w*(vertical?values[k][i]:values[j][k]);total+=w;
   }
   return sum/total;
  });
 }
 const smooth=blur(blur(raw,false),true);
 const anchor=smooth[Math.floor(size/2)][Math.floor(size/2)];
 const grid=map((i,j)=>{
  // Ease the square into the neighbouring streets without a hard ledge.
  const distance=Math.hypot(i*step-extent+15,j*step-extent+40);
  const t=central?Math.max(0,Math.min(1,(290-distance)/165)):0;
  const scale=.62-.31*t*t*(3-2*t);
  return anchor+(smooth[j][i]-anchor)*scale;
 });
 return createElevationSampler({grid,size,extent,baseElevation});
}
