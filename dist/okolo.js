import * as T from 'three';
import {reproject} from './sector-stream.js';

const origin11=[11.5227764,3.9331378];
export const localStreets=new Set(['224301320','224301364','610807901','224301386','610807900','224301440','610807881','610807884']);
export const dualRoads=new Set(['1004936969','1339497604','224301298','okolo-in','okolo-out']);
export function okoloMid(r,origin){
 return reproject({x:(r.a[0]+r.b[0])/2,z:(r.a[1]+r.b[1])/2},origin,origin11);
}
export function approach(r,origin){
 const p=okoloMid(r,origin);
 // Leave the boulevard at the first turn. The collector continues east beyond the school.
 if(r.id==='224301320')return p.x< -162&&p.x> -300;
 if(r.id==='610807884')return p.z> -320;
 return localStreets.has(r.id)||dualRoads.has(r.id)&&p.z>128;
}

// The two separately mapped carriageways each have a 50 m cut in the extract.
export function joinOkolo(data){
 const additions=[];
 for(const [id,from,to] of [['okolo-in','1004936972','1339497604'],['okolo-out','224301298','1004936969']]){
  if(data.roads.some(r=>r.id===id))continue;
  const a=data.roads.find(r=>r.id===from)?.points.at(-1),b=data.roads.find(r=>r.id===to)?.points[0];
  if(!a||!b)continue;
  const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(length>49&&length<52)additions.push({id,points:[a,b],tags:{highway:'trunk',surface:'asphalt',lanes:'2',oneway:'yes'}});
 }
 return additions.length?{...data,roads:[...data.roads,...additions]}:data;
}

// Set the walls back behind the pedestrian strip. Short runs with open ends
// keep courtyards accessible, including on the inside of a bend.
export function courtyard(plan,{at,len,side,mid,open,safe,occupied}){
 const seed=Math.round(mid.x*7+mid.z*11)+side*19;
 const wooded=mid.x>40||mid.z< -100;
 const angle=-Math.atan2(at(1,0)[1]-at(0,0)[1],at(1,0)[0]-at(0,0)[0]);
 for(let s=2;s<len-2;s+=14.6){
  const reach=3.1+.68*Math.sin(seed+s);
  const end=Math.min(s+8.8,len-2);
  if(end-s>4&&[0,.25,.5,.75,1].every(t=>safe(at(s+(end-s)*t,reach),.55))){
   const a=at(s,reach),b=at(end,reach);
   plan.courtside.push({a,b,angle,seed:Math.round(Math.abs(seed+s))});
   occupied.push(a,at((s+end)/2,reach),b);
  }
 }
 for(let s=1.8;s<len;s+=wooded?6.6:10.4){
  const p=at(s,7.7+1.6*Math.sin(seed+s));
  if(open(p,1.3)){
   if(Math.cos(seed+s)>.54)plan.bananas.push([...p,seed+s]);
   else plan.trees.push(p);
   occupied.push(p);
  }
 }
 // Broken strips of groundcover behind fences and on vacant plots.
 for(let s=1.5;s<len-1;s+=3.8){
  for(const d of [5.1,10.6,16.3,22]){
   const phase=seed+s*2+d;
   if(!wooded&&Math.sin(phase)<-.4)continue;
   const p=at(s,d+.85*Math.sin(phase));
   if(!safe(p,.65))continue;
   const radius=d<6?1.52:2.6;
   grassPatch(plan,p,phase,radius,safe);
  }
 }
 for(let s=4;s<len;s+=wooded?8.7:14.3){
  const p=at(s,15+2.6*Math.sin(seed+s));
  if(open(p,2)){plan.trees.push(p);occupied.push(p);}
 }
 for(let s=4;s<len-3;s+=24){
  const p=at(s,1.75);
  if(open(p,.38))plan.lamps.push({p,angle,side,twin:false});
 }
 for(let s=1;s<len-5;s+=20){
  const end=Math.min(len-1,s+17);
  if([s,(s+end)/2,end].every(t=>safe(at(t,1.05),.38)))plan.walks.push([at(s,1.05),at(end,1.05)]);
 }
}

export function grassPatch(plan,p,phase,radius,safe){
   const edge=[];
   for(let j=0;j<8;j++){
    const t=j*Math.PI/4,r=radius*(.86+.15*Math.sin(j*13+phase));
    edge.push([p[0]+r*Math.cos(t),p[1]+r*Math.sin(t)]);
   }
   if(!edge.every(q=>safe(q,.18)))return;
   for(let j=0;j<8;j++)plan.lawn.push([p,edge[j],edge[(j+1)%8]]);
   plan.grassClumps.push({p,phase,radius});
}

// Render in the avenue's shared instance batch. Sloping lots use separate
// level sections with overlapping plinths, railings and capped columns.
export function addGroundcover(scene,world,clumps){
 if(!clumps.length)return;
 const xyz=[],rgb=[];
 for(const {p:[x,z],phase,radius} of clumps){
  for(let i=0;i<8;i++){
   const a=phase+i*2.4,r=radius*.6*Math.sin(i*12+phase);
   const cx=x+r*Math.cos(a),cz=z+r*Math.sin(a),y=world.groundY(cx,cz)+.012;
   for(let j=0;j<9;j++){
    const t=j*2.4+a,h=.25+.22*Math.cos(t+phase),s=Math.sin(t),c=Math.cos(t);
    const u=c*h*.52,v=s*h*.52;
    xyz.push(cx-.05*s,y,cz+.05*c,cx+.05*s,y,cz-.05*c,cx+u,y+h,cz+v);
    rgb.push(.04,.075,.015,.07,.092,.02,.22+h*.25,.3,.055);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 scene.add(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})));
}

function weatheredCement(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=192;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(384,192);
 let seed=94;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let x=0;x<384;x++){
  const streak=random()**5,base=.81+.055*Math.sin(x*.042)+.03*Math.sin(x*.132);
  for(let y=0;y<192;y++){
   const k=(y*384+x)*4,t=y/192,damp=Math.min(1,Math.max(0,(t-base)*6));
   const light=236+9*Math.sin(x*.17+y*.13)*Math.sin(y*.19)+24*(random()-.5)
    -streak*88*Math.exp(-t*5)-damp*38-18*Math.exp(-t*15);
   img.data.set([light,light-12*damp,light-26*damp,255],k);
  }
 }
 ctx.putImageData(img,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return map;
}

export function addCourtyards(walls,world,box,solids,scene){
 if(!walls.length)return;
 const panels=[];
 for(const {a,b,angle,seed} of walls){
  const length=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(length/3.2);
  const at=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  const stone=['#aa886b','#bb9d7d','#999385','#c1a68b'][seed%4],metal=seed%3?'#443e36':'#354c50';
  const low=seed%4===0,h=low?.66:1.36+(seed%3)*.14;
  for(let i=0;i<=n;i++){
   const [x,z]=at(i/n),ground=world.groundY(x,z);
   box(x,ground+.91,z,.29,2.1,.29,angle,stone);
   box(x,ground+1.99,z,.39,.11,.39,angle,'#645747');
   if(i===n)break;
   const [u,v]=at((i+.5)/n),y=world.groundY(u,v),w=length/n;
   panels.push({u,v,y,w,h,angle,stone});
   box(u,y+.12,v,w,.31,.2,angle,'#946549');
   box(u,y+h,v,w,.09,.235,angle,'#796653');
   box(u,y+1.87,v,w,.05,.058,angle,metal);
   for(let j=1;j<10;j++){
    const [px,pz]=at((i+j/10)/n);
    box(px,y+(h+1.88)/2,pz,.034,1.88-h,.036,angle,metal);
   }
   if(low)box(u,y+1.04,v,w,.045,.055,angle,metal);
  }
  solids.push({a,b,r:.15});
 }
 const wall=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.96,map:weatheredCement()}),panels.length);
 const o=new T.Object3D();
 panels.forEach(({u,v,y,w,h,angle,stone},i)=>{
  o.position.set(u,y+h/2-.09,v);o.rotation.y=angle;o.scale.set(w,h+.18,.17);o.updateMatrix();
  wall.setMatrixAt(i,o.matrix);wall.setColorAt(i,new T.Color(stone));
 });
 wall.castShadow=true;wall.receiveShadow=true;scene.add(wall);
}
