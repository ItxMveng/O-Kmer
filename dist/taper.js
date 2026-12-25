// Extend only the two outer wedges of a continuous carriageway.
export function taperEdges(group){
 if(group.length!==2)return [];
 const [a,b]=group[0].width<group[1].width?group:[group[1],group[0]];
 const delta=b.width-a.width;
 if(!a.paved||!b.paved||a.id===b.id||a.width<4||delta<.5||delta>5)return [];
 const [x,z]=a.point;
 const dx=a.adjacent[0]-x,dz=a.adjacent[1]-z,ex=b.adjacent[0]-x,ez=b.adjacent[1]-z;
 const l=Math.hypot(dx,dz),r=Math.hypot(ex,ez);
 if(l<3||r<1||dx*ex+dz*ez>-.97*l*r)return [];
 const u=dx/l,v=dz/l,run=Math.min(l*.9,delta*3+3,16);
 return [-1,1].map(side=>{
  const edge=(width,t)=>[x+u*t-side*v*width/2,z+v*t+side*u*width/2];
  return {...a,triangle:[edge(a.width,0),edge(b.width,0),edge(a.width,run)]};
 });
}
