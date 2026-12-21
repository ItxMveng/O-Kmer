import {localStreets,dualRoads,approach} from './okolo.js';
import * as T from 'three';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import {reproject} from './sector-stream.js';

const origin6=[11.5252501,3.90177];
export const tongoloZ=(z,origin)=>z+(origin6[1]-origin[1])*111320;
const origin7=[11.5250155,3.9090727];
export const etoudiZ=(z,origin)=>z+(origin7[1]-origin[1])*111320;
// Only the three approaches to the market triangle, not the entire cross street.
export const inEtoudiRange=(id,z)=>z>=-645&&(id!=='677627663'||z< -572)&&(id!=='678668647'||z> -596);
const origin8=[11.5241028,3.9156682];
export const emanaZ=(z,origin)=>z+(origin8[1]-origin[1])*111320;
export const fontaineZ=(z,origin)=>z+(3.9204853-origin[1])*111320;
const fontaineRoads=new Set(['1004936972','224301293','224301294','224301297']);
export function onNorthRoute(r,origin){
 const z=(r.a[1]+r.b[1])/2;
 if(localStreets.has(r.id)||dualRoads.has(r.id))return approach(r,origin);
 if(inEtoudiRange(r.id,etoudiZ(z,origin)))return true;
 const mid=reproject({x:(r.a[0]+r.b[0])/2,z},origin,origin8);
 if(mid.z< -600)return fontaineRoads.has(r.id)&&fontaineZ(z,origin)> -1210;
 // Rue 5.769 forks west. Follow only the stretch between the two junctions.
 if(r.id==='678668647')return mid.x> -179&&mid.z<5;
 return ['677627663','224301299','1004936972','224301304','224301293'].includes(r.id);
}
export const twoWay=new Set([...localStreets,'224301299','678668647','189923352','677627663','184345511','271427344','tongolo-link']);
export const tongoloWays=new Set([...twoWay,...dualRoads,...fontaineRoads,'224301304','184345510','715293079','613048986']);

export function joinTongolo(data){
 const a=data.roads.find(r=>r.id==='184345511')?.points[0];
 const b=data.roads.find(r=>r.id==='271427344')?.points[0];
 if(!a||!b||data.roads.some(r=>r.id==='tongolo-link'))return data;
 const gap=Math.hypot(a[0]-b[0],a[1]-b[1]);
 if(gap<15||gap>17)return data;
 const link={id:'tongolo-link',points:[a,b],tags:{highway:'secondary',surface:'asphalt','lane_markings':'no'}};
 return {...data,roads:[...data.roads,link]};
}

// Lay-by east of the bend. The vehicle stays parallel to the street.
export function coachBay(world,origin,mezam=false){
 if(!world.roadSegments.some(r=>r.id==='271427344'))return null;
 const {x,z}=mezam?reproject({x:7.2,z:-23},origin7,origin):reproject({x:98.74,z:-271.7},origin6,origin);
 if(Math.max(Math.abs(x),Math.abs(z))>620)return null;
 const angle=mezam?Math.atan(.11):Math.atan2(4.53,21.57),s=Math.sin(angle),c=Math.cos(angle);
 const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
 for(let k=-6;k<=6;k++)for(const u of [-1.34,0,1.34]){
  const p=at(u,k);
  if(world.roadSurfaceAt(...p)||world.blocked(...p,.12))return null;
 }
 return {at,x,z,angle,mezam};
}

export function addCoach(scene,world,bay,solids){
 if(!bay)return;
 const {x,z,angle,at}=bay,parts=[];
 const blue=bay.mezam?'#166b9c':'#1e509c',white='#e1e4dc',rubber='#242327',glass='#263a4d';
 function add(g,color,px,py,pz){
  g.translate(px,py,pz);
  const c=new T.Color(color),colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)c.toArray(colors,i);
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.deleteAttribute('uv');
  parts.push(g.index?g.toNonIndexed():g);
 }
 const box=(px,py,pz,w,h,d,color)=>add(new T.BoxGeometry(w,h,d),color,px,py,pz);
 // Rounded horizontal cross-sections, including the panoramic windscreen.
 function shell(bottom,top,w,d,r,color){
  const shape=new T.Shape();
  shape.moveTo(-w+r,-d);shape.lineTo(w-r,-d);shape.quadraticCurveTo(w,-d,w,-d+r);
  shape.lineTo(w,d-r);shape.quadraticCurveTo(w,d,w-r,d);
  shape.lineTo(-w+r,d);shape.quadraticCurveTo(-w,d,-w,d-r);
  shape.lineTo(-w,-d+r);shape.quadraticCurveTo(-w,-d,-w+r,-d);
  const g=new T.ExtrudeGeometry(shape,{depth:top-bottom-.08,bevelSize:.038,bevelThickness:.04,bevelSegments:2,curveSegments:5});
  add(g.rotateX(-Math.PI/2),color,0,bottom+.04,0);
 }
 shell(.33,1.85,1.17,5.63,.43,bay.mezam?'#309ad1':white);
 shell(.32,.54,1.18,5.65,.43,blue);
 shell(1.85,3.22,1.165,5.61,.46,glass);
 shell(3.21,3.44,1.14,5.58,.46,blue);
 shell(3.44,3.57,.85,2.4,.28,'#b4bcc0');
 box(0,1.51,5.665,1.81,.73,.038,glass);
 box(0,.88,5.69,1.04,.28,.05,rubber);
 for(const side of [-1,1]){
  const edge=side*1.216;
  for(let k=0;k<8;k++)box(edge,2.54,-4.88+k*1.32,.052,1.36,.063,'#132438');
  box(edge,3.1,0,.026,.069,10.22,'#647b8a');
  if(bay.mezam){
   ['#16885a','#cc382a','#f6bd39'].forEach((col,i)=>box(edge,1.14-i*.085,0,.03,.08,10.36,col));
  }else box(edge,1.05,0,.026,.095,10.52,blue);
  for(let k=0;k<4;k++)box(edge,.804,-1.92+k*1.12,.02,.51,.025,'#717679');
  box(side*.84,.72,5.635,.45,.16,.095,'#fbedd1');
  box(side*.91,1.02,-5.61,.22,.59,.12,'#b83428');
  box(side*1.28,3.03,5.09,.49,.088,.14,blue);
  box(side*1.46,2.79,5.11,.16,.53,.2,blue);
  for(const v of [-3.47,3.53]){
   for(const [rad,depth,off,col] of [[.54,.34,1.132,rubber],[.325,.085,1.285,'#adb1ac'],[.16,.11,1.306,'#58616a']]){
    add(new T.CylinderGeometry(rad,rad,depth,32).rotateZ(Math.PI/2),col,side*off,.54,v);
   }
  }
 }
 box(1.221,1.73,4.59,.05,2.66,.94,glass);
 const coach=new T.Group();
 const body=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.55}));
 parts.forEach(g=>g.dispose());body.castShadow=true;body.receiveShadow=true;coach.add(body);
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=768;c.height=100;
  const ctx=c.getContext('2d');ctx.font='bold 76px Arial';ctx.textAlign='center';ctx.fillStyle=bay.mezam?'white':blue;ctx.fillText(bay.title||(bay.mezam?'AMOUR MEZAM':'GENERAL EXPRESS'),384,78,748);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map,alphaTest:.42});
  for(const side of [-1,1]){
   const sign=new T.Mesh(new T.PlaneGeometry(4.95,.62),mat);
   sign.position.set(1.22*side,1.48,0);sign.rotation.y=side*Math.PI/2;coach.add(sign);
  }
 }
 const y=v=>world.groundY(...at(0,v)),a=y(-3.47),b=y(3.53);
 coach.rotation.set(-Math.atan2(b-a,7),angle,0,'YXZ');
 coach.position.set(x,(a+b)/2+.035,z);scene.add(coach);
 solids.push({a:at(0,-4.55),b:at(0,4.55),r:1.28});
}
