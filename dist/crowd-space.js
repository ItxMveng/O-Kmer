// Allow the player to leave an old save overlapping a pedestrian.
export function pedestrianInWay(people,from,x,z){
 for(const p of people){
  if(!p.g.visible||p.inTaxi)continue;
  const q=p.g.position,dx=x-q.x,dz=z-q.z;
  if(Math.abs(dx)>.63||Math.abs(dz)>.63)continue;
  const distance=dx*dx+dz*dz;
  if(distance<.63**2&&distance<(from.x-q.x)**2+(from.z-q.z)**2)return true;
 }
 return false;
}

// Choose the least repeated outfit locally without generating new textures
// on each visit. Keep the scripted uniforms outside this rotation.
export function wardrobe(){
 const previous=[],styles=['red','green','grey','cream','blue','violet','ochre'];
 return (x,z,role,seed)=>{
  const choices=styles.map((_,i)=>styles[(i+seed)%styles.length]);
  const neighbours=previous.filter(p=>Math.abs(p.x-x)<32&&Math.abs(p.z-z)<32);
  const style=choices.find(c=>!neighbours.some(p=>p.style===c))||
   choices.find(c=>!neighbours.some(p=>p.style===c&&p.role===role))||choices[0];
  previous.push({x,z,role,style});return style;
 };
}

export const paintwork=['#e3ddd0','#7e2426','#284957','#827c71','#2d383e','#874a33'];
export function vehiclePaint(asset,material,seed){
 if(asset!=='toyota_corolla_ke80'||material!=='body')return null;
 return paintwork[Math.floor(Math.abs(seed)/2)%paintwork.length];
}
