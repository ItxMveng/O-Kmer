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
