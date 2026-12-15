import * as T from 'three';
import {POSTE_PILOT} from './poste-pilot.js';

const STANDS = [
  {at:[37,-131],name:'Fruits frais',color:'#b64334',goods:['#e8b52f','#c8582c','#689846']},
  {at:[41,-66],name:'Beignets',color:'#ebac2b',goods:['#d49543','#edb454','#a96937']},
  {at:[-50,-115],name:'Recharge',color:'#146b93',goods:['#e6bb34','#dcd5c3','#2f4563']},
  {at:[-62,-77],name:'Boissons',color:'#31825c',goods:['#d16d42','#61a0af','#d8be65']},
  {at:[-40,-42],name:'Atelier couture',color:'#994a78',goods:['#bb557f','#4ba3a0','#e6a845']},
  {at:[25,-44],name:'Petite épicerie',color:'#bd5838',goods:['#e95c33','#6b9742','#cab446']}
];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const fill=(a,b,n)=>Array.from({length:n+1},(_,i)=>({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}));

export function planPosteStands(world, protectedSites=[], blocked=()=>false) {
  const result=[];
  const clear=(x,z,r=.3)=>!world.roadSurfaceAt(x,z)&&!world.blocked(x,z,r)&&!blocked(x,z,r);
  for(const [i,s] of STANDS.entries()){
    const candidates=[s.at,...[3,6,9,13].flatMap(d=>Array.from({length:12},(_,k)=>{
      const a=k*Math.PI/6;return [s.at[0]+Math.cos(a)*d,s.at[1]+Math.sin(a)*d];
    }))];
    for(const [x,z] of candidates){
      const p={x,z};
      // Leave space around the active mission, player spawn and other stands.
      if(protectedSites.some(q=>distance(p,q)<5)||result.some(q=>distance(p,q)<6||
        q.routes.some(([a,b])=>fill(a,b,10).some(v=>Math.abs(v.x-x)<1.9&&Math.abs(v.z-z)<1.9))))continue;
      if(((x+4)/34)**2+((z+85)/37)**2<1)continue;
      if(![-1.85,0,1.85].every(dx=>[-1.6,0,1.6].every(dz=>clear(x+dx,z+dz,.45))))continue;
      const routes=[];
      for(const side of [-1,1]){
        const a={x:x+2.25,z:z+side*.4},b={x:x+2.25,z:z+side*4.5};
        if(fill(a,b,10).every(p=>clear(p.x,p.z,.4)&&!result.some(q=>Math.abs(q.x-p.x)<1.9&&Math.abs(q.z-p.z)<1.9)))routes.push([a,b]);
      }
      result.push({...s,x,z,i,routes});break;
    }
  }
  return result;
}

export function posteTrafficPriority(lanes,viable,focus){
  if(!focus)return [];
  const distance=l=>Math.hypot((l.p[0]+l.q[0])/2-focus.x,(l.p[1]+l.q[1])/2-focus.z);
  // A mapped roundabout consists of short arcs. The normal citywide minimum
  // segment length discarded these lanes before they could receive a vehicle.
  const office=focus.office?lanes.filter(l=>viable.has(l.id)&&l.len>=4&&
    [POSTE_PILOT.roundabout,'688531012','740596758','199028554'].includes(String(l.road))&&
    Math.hypot((l.p[0]+l.q[0])/2+30,(l.p[1]+l.q[1])/2+22)<38):[];
  const roundabout=lanes.filter(l=>l.len>=2.8&&viable.has(l.id)&&distance(l)<78)
    .sort((a,b)=>(Number(b.road===POSTE_PILOT.roundabout)-Number(a.road===POSTE_PILOT.roundabout))||distance(a)-distance(b))
    .slice(0,42);
  return [...new Set([...office,...roundabout])].slice(0,42);
}

export function addPosteStands(scene,world,makePerson,protectedSites,blocked) {
  const spots=planPosteStands(world,protectedSites,blocked),root=new T.Group();
  scene.add(root);
  const mats=new Map(),unit=new T.BoxGeometry(1,1,1),actors=[];
  const mat=color=>{
    if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.85,side:T.DoubleSide}));
    return mats.get(color);
  };
  function box(group,x,y,z,w,h,d,color){
    const o=new T.Mesh(unit,mat(color));o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o;
  }
  function actor(seed,role,a,b){
    const p=makePerson(seed,{role,stationary:!b});
    const sole=new T.Box3().setFromObject(p.g).min.y;
    p.g.position.set(a.x,world.surfaceY(a.x,a.z)-sole,a.z);
    p.g.rotation.y=b?Math.atan2(b.x-a.x,b.z-a.z):Math.PI/2;
    root.add(p.g);actors.push({p,a,b,sole,seed});
  }
  for(const s of spots){
    const group=new T.Group();group.position.set(s.x,world.surfaceY(s.x,s.z),s.z);root.add(group);
    for(const x of [-1.25,1.25])for(const z of [-1.22,1.22])box(group,x,1.25,z,.08,2.5,.08,'#534131');
    for(let i=0;i<5;i++){
      const canopy=box(group,0,2.6,-1.12+i*.56,2.9,.13,.56,i%2?s.color:'#e8d2a4');
      canopy.rotation.z=.115;
    }
    box(group,.61,.58,0,.68,1.12,2.30,'#70513b');
    box(group,.61,1.16,0,.81,.11,2.4,s.color);
    for(let i=0;i<3;i++){
      const z=-.76+i*.76;
      box(group,.59,1.26,z,.55,.09,.58,'#b98c5c');
      for(let j=0;j<5;j++)box(group,.42+(j%3)*.17,1.38,z+Math.floor(j/3)*.16-.10,.125,.14,.12,s.goods[i]);
    }
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=96;
    const ctx=canvas.getContext('2d');ctx.fillStyle=s.color;ctx.fillRect(0,0,320,96);
    ctx.strokeStyle='#ffefd0';ctx.lineWidth=7;ctx.strokeRect(5,5,310,86);
    ctx.fillStyle='#fff7e5';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 34px sans-serif';ctx.fillText(s.name.toUpperCase(),160,49,286);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(2.55,.61),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
    sign.position.set(1.47,2.39,0);sign.rotation.y=Math.PI/2;group.add(sign);
    actor(51+s.i*5,s.i%2?'man':'woman',{x:s.x-.5,z:s.z});
    for(const [j,[a,b]] of s.routes.entries())actor(88+s.i*11+j,j%2?'woman':'man',a,b);
  }
  const elapsed={value:0};
  return {
    spots, walkers:actors.filter(a=>a.b).length,
    blocked(x,z,r=.35){
      return spots.some(p=>Math.abs(p.x-x)<1.40+r&&Math.abs(p.z-z)<1.34+r);
    },
    update(dt,t,paused){
      if(!paused)elapsed.value+=dt;
      for(const {p,a,b,sole,seed} of actors){
        if(b){
          const length=distance(a,b),phase=(elapsed.value*.8+seed*.29)%(length*2),forward=phase<length;
          const q=(forward?phase:length*2-phase)/length;
          const x=a.x+(b.x-a.x)*q,z=a.z+(b.z-a.z)*q;
          p.g.position.set(x,world.surfaceY(x,z)-sole,z);
          p.g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)+(forward?0:Math.PI);
        }
        if(!paused)p.animate(t,!!b,b?'walk':'idle');
      }
    }
  };
}

// Keep short walking routes on the two flanks of the perron. Skip the entrance,
// street furniture, abrupt level changes and the actual carriageway.
export function officeWalks(front,world,clear){
 const paths=[];
 if(!front)return paths;
 for(const side of [-1,1])for(const offset of [2.4,4.2,6.1,8.2]){
  let run=[];
  function finish(){
   if(run.length>=10){
    const a=run[0],b=run.at(-1);
    if(paths.every(p=>distance({x:a[0],z:a[1]},{x:p.a[0],z:p.a[1]})>2.1))paths.push({a,b});
   }
   run=[];
  }
  for(let d=8;d<front.total/2-1;d+=.45){
   const f=front.at(front.center+side*d),x=f.x+offset*f.nx,z=f.z+offset*f.nz;
   if(world.roadSurfaceAt(x,z)||!clear(x,z,.44)){finish();continue;}
   const prev=run.at(-1);
   if(prev&&(Math.hypot(x-prev[0],z-prev[1])>.5||Math.abs(world.surfaceY(x,z)-world.surfaceY(...prev))>.16))finish();
   run.push([x,z]);
  }
  finish();
 }
 return paths.slice(0,8);
}

// Small conversations by the two wings. Reserve walking corridors and the
// middle of the steps, and avoid splitting a pair across a level change.
export function officeGroups(front,world,clear,walks){
 const groups=[];
 if(!front)return groups;
 const safe=({x,z})=>!world.roadSurfaceAt(x,z)&&clear(x,z,.4)&&
  groups.flat().every(q=>Math.hypot(x-q.x,z-q.z)>1.65)&&
  walks.every(({a,b})=>{
   const dx=b[0]-a[0],dz=b[1]-a[1];
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
   return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)>.78;
  });
 for(const side of [-1,1]){
  let count=0;
  for(let d=8.4;d<front.total/2-2&&count<(side<0?4:3);d+=1.17){
   const f=front.at(front.center+d*side);
   for(const off of [1.32,3.32,5.16,7.15]){
    const pair=[-1,1].map(k=>{
     const h=off+k*.14*Math.sin(d);
     return {x:f.x+f.nx*h-k*f.nz*.57,z:f.z+f.nz*h+k*f.nx*.57};
    });
    if(!pair.every(safe)||Math.abs(pair.map(q=>world.surfaceY(q.x,q.z)).reduce((a,b)=>a-b))>.24)continue;
    groups.push(pair);count++;break;
   }
  }
 }
 return groups;
}

// Trace incoming streets backwards once. This keeps the original directions,
// blocked turns and one-way restrictions of the game's validated lane graph.
export function officeApproaches(lanes,priority){
 const incoming=lanes.map(()=>[]),steps=new Map(),queue=[];
 for(const lane of lanes)for(const id of lane.next)incoming[id].push(lane);
 for(const l of priority){
  if(Math.hypot((l.p[0]+l.q[0])/2+30,(l.p[1]+l.q[1])/2+22)>=38)continue;
  steps.set(l.id,0);queue.push(l);
 }
 const starts=[];
 for(let i=0;i<queue.length;i++){
  const l=queue[i],depth=steps.get(l.id);
  if(depth>=36)continue;
  for(const prev of incoming[l.id]){
   if(steps.has(prev.id))continue;
   steps.set(prev.id,depth+1);queue.push(prev);
   const x=(prev.p[0]+prev.q[0])/2,z=(prev.p[1]+prev.q[1])/2;
   const distance=Math.hypot(x+30,z+22);
   if(prev.len>6&&distance>39&&distance<134&&starts.length<10)starts.push(prev);
  }
 }
 return {steps,starts};
}

export function approachTurn(lane,steps,index){
 const depth=steps.get(lane.id);
 const options=depth>0?lane.next.filter(id=>steps.get(id)===depth-1):lane.next;
 const choices=options.length?options:lane.next;
 return choices[index%choices.length];
}
