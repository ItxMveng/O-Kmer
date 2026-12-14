import * as T from 'three';

export const RESIDENCE_IDS=['816266271','816266270'];
const H=35.1;

// The site photo shows the south/courtyard side. Do not copy its balconies
// and archways around the back; match only the shared color and floor rhythm.
export function residencePlan(b){
 if(!RESIDENCE_IDS.includes(String(b.id))||b.points?.length!==5)return null;
 const [a,c]=b.points;
 if(a[0]!==b.points[4][0]||a[1]!==b.points[4][1]||Math.hypot(c[0]-a[0],c[1]-a[1])<10)return null;
 return {points:b.points,height:H,levels:11,front:3};
}

export function residenceFields(length,front){
 const long=length>28;
 const sections=long?[.07,.15,.28,.45,.55,.72,.85,.93]:[.22,.5,.78];
 const widths=long?[.04,.046,.128,.045,.045,.128,.046,.04]:[.15,.12,.15];
 const windows=[];
 for(let floor=0;floor<11;floor++){
  const y=1.55+floor*3.13;
  for(let i=0;i<sections.length;i++){
   const balcony=front&&floor>0&&floor<10&&(i===2||i===5);
   windows.push({u:length*sections[i],y,w:widths[i]*length,h:floor===10?1.88:1.75,balcony});
  }
 }
 const columns=(long?[.025,.108,.202,.355,.401,.599,.645,.798,.892,.975]:[.08,.365,.635,.92]).map(u=>u*length);
 return {windows,columns};
}

export function residenceMaterials(){
 const make=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 return {stone:make('#b3a493'),trim:make('#e5dfcc'),plinth:make('#a08e79'),
         portalStone:make('#ae8b68'), portalTrim:make('#c8a47f'), portalJoint:make('#806d54'),
         breaks:make('#80675c'),glass:make('#333b3d',.5),parapet:make('#d4cab7')};
}

export function residenceCamera(world,reference=false){
 if(!RESIDENCE_IDS.every(id=>world.buildings.some(b=>String(b.id)===id)))return null;
 if(reference)return {x:270,z:115,eye:28,targetX:238,targetZ:41,rise:15,fov:57,minAspect:4/3};
 for(const [x,z] of [[169,-29],[166,-30],[169,-25],[173,-35]]){
  if(world.roadSurfaceAt(x,z)||world.blocked(x,z,.55))continue;
  return {x,z,eye:1.75,targetX:218,targetZ:38,rise:13.6,fov:66,minAspect:4/3};
 }
 return null;
}

// Both south fronts show a central arch in the CCCC panorama. The closer
// 2022 ceremony photo gives the shape of the opening and its glazing bars.
export function residencePortalPlan(length,front){
 if(!front||length<30)return null;
 return {center:length*.5,width:7.7,opening:4.7,spring:3.34,rise:1.75,top:5.86};
}
export function residencePortalProfile(width,bottom,spring,rise){
 const p=[[-width/2,bottom],[width/2,bottom]];
 for(let step=0;step<=20;step++){
  const t=step*Math.PI/20;p.push([Math.cos(t)*width/2,spring+Math.sin(t)*rise]);
 }
 return p;
}
export function residencePortalCamera(world,wide=false){
 const b=world.buildings.find(o=>String(o.id)===RESIDENCE_IDS[1]), plan=b&&residencePlan(b);
 if(!plan)return null;
 const [a,e]=[plan.points[plan.front],plan.points[plan.front+1]];
 const x=(a[0]+e[0])/2,z=(a[1]+e[1])/2,len=Math.hypot(e[0]-a[0],e[1]-a[1]);
 const nx=(e[1]-a[1])/len,nz=(a[0]-e[0])/len;
 for(const d of wide?[26,24,21]:[15,13,17]){
  const cx=x+nx*d,cz=z+nz*d;
  if(!world.roadSurfaceAt(cx,cz)&&!world.blocked(cx,cz,.5))
   return {x:cx,z:cz,eye:wide?6.2:1.85,targetX:x,targetZ:z,rise:wide?6.7:3.65,fov:wide?58:47,minAspect:4/3};
 }
 return null;
}
