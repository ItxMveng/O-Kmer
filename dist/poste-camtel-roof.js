import * as T from 'three';
import {insidePolygon} from './world-math.js';
import {camtelPorchPlan} from './poste-camtel-porch.js';
import {POSTE_BUILDINGS} from './poste-facades.js';

export function camtelRoofPlan(buildings){
 const b=buildings.find(b=>String(b.id)===POSTE_BUILDINGS.camtel);
 if(!b?.points?.length||!Number.isFinite(b.baseY)||!(b.h>35))return null;
 const x=-145,z=-113.8,w=1.44;
 if(![-w,w].every(u=>[-w,w].every(v=>insidePolygon(x+u,z+v,b.points))))return null;
 const levels=[.34,2.18,4.12,6.04,7.91,9.42];
 return {x,z,y:b.baseY+b.h,levels,radii:[1.32,1.22,1.11,1.02,.92,.91],top:10.46};
}

// Position the two wordmarks along the existing east-facing roof edges.
export function camtelRoofSigns(buildings,hasPorch=false){
 const b=buildings.find(b=>String(b.id)===POSTE_BUILDINGS.camtel);
 if(!b?.points||!Number.isFinite(b.baseY)||!(b.h>35))return [];
 const signs=[],roof=hasPorch?camtelPorchPlan(b)?.core:null;
 for(const [i,j,ratio,mark] of [[16,17,.62,true],roof?[19,10,.49,false]:[3,4,.88,false]]){
  const a=b.points[i],p=b.points[j];if(!a||!p)continue;
  const dx=p[0]-a[0],dz=p[1]-a[1],length=Math.hypot(dx,dz);
  if(length<8)continue;
  const x=(a[0]+p[0])/2,z=(a[1]+p[1])/2,ux=dx/length,uz=dz/length;
  const k=insidePolygon(x-uz*.55,z+ux*.55,roof??b.points)?1:-1;
  const rx=x-k*uz*.55,rz=z+k*ux*.55,width=length*ratio;
  if(![-.49,0,.49].every(t=>insidePolygon(rx+t*width*ux,rz+t*width*uz,roof??b.points)))continue;
  signs.push({x:rx,z:rz,y:b.baseY+b.h,width,height:1.85,angle:Math.atan2(k*uz,-k*ux),mark});
 }
 return signs;
}

export function addCamtelRoofSigns(scene,signs){
 if(signs.length===0)return 0;
 const paint=new T.MeshStandardMaterial({color:'#827d70',roughness:.85});
 const beam=new T.BoxGeometry(1,1,1);
 for(const sign of signs){
  const g=new T.Group();g.name='Camtel – enseigne du toit';
  g.position.set(sign.x,sign.y,sign.z);g.rotation.y=sign.angle;scene.add(g);
  const c=document.createElement('canvas');c.width=640;c.height=108;
  const ctx=c.getContext('2d');ctx.font='bold 104px Arial, sans-serif';ctx.textBaseline='middle';
  ctx.fillStyle='#efe9d8';
  const tx=sign.mark?89:16;
  ctx.save();ctx.translate(tx,0);ctx.scale((sign.mark?512:608)/ctx.measureText('camtel').width,1);ctx.fillText('camtel',0,55);ctx.restore();
  if(sign.mark){
   ctx.strokeStyle='#5297bc';ctx.lineWidth=12;
   ctx.beginPath();ctx.ellipse(47,54,30,31,0,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#eee8d7';ctx.lineWidth=5;
   ctx.beginPath();ctx.arc(47,55,16,-1.7,1.9);ctx.stroke();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(sign.width,sign.height),new T.MeshBasicMaterial({
   map,transparent:true,alphaTest:.28
  }));
  mesh.position.set(0,sign.height*.54,.04);g.add(mesh);
  const support=new T.Mesh(beam,paint);support.scale.set(sign.width,.07,.10);support.position.y=.23;g.add(support);
  for(const u of [-.4,-.14,.14,.4]){
   const post=new T.Mesh(beam,paint);post.scale.set(.08,1.08,.085);post.position.set(sign.width*u,.54,-.05);g.add(post);
  }
 }
 return signs.length;
}

export function addCamtelRoof(scene,plan){
 if(!plan)return null;
 const root=new T.Group();root.name='Camtel – silhouette du mât en toiture';
 root.position.set(plan.x,plan.y,plan.z);scene.add(root);
 const dark=new T.MeshStandardMaterial({color:'#695f57',roughness:.89});
 const light=new T.MeshStandardMaterial({color:'#c6c1af',roughness:.85});
 const warm=new T.MeshStandardMaterial({color:'#8e5d50',roughness:.9});
 const box=new T.BoxGeometry(1,1,1), bar=new T.CylinderGeometry(1,1,1,5);
 const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0);
 const boxAt=(x,y,z,a,b,c,m)=>{
  const o=new T.Mesh(box,m);o.scale.set(a,b,c);o.position.set(x,y,z);root.add(o);
 };
 function rod(a,b,d,m){
  const u=new T.Mesh(bar,m),dir=b.clone().sub(a);
  u.scale.set(d,dir.length(),d);u.position.copy(a).lerp(b,.5);
  u.quaternion.setFromUnitVectors(up,dir.normalize());root.add(u);
 }
 const rings=plan.levels.map((y,i)=>{
  const w=plan.radii[i];return [[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,z])=>v(x,y,z));
 });
 boxAt(0,.15,0,2.88,.30,2.88,dark);
 for(let i=0;i<rings.length;i++)for(let j=0;j<4;j++){
  const k=(j+1)%4,a=rings[i][j],b=rings[i][k];
  rod(a,b,.083,i%2?light:warm);
  if(i===rings.length-1)continue;
  const c=rings[i+1][j],d=rings[i+1][k];
  rod(a,c,.105,i%2?warm:light);rod(i%2?a:b,i%2?d:c,.057,dark);
 }
 for(const [x,z] of [[-.94,.20],[.94,.18],[-.43,-.97]]){
  boxAt(x,8.85,z,.26,1.43,.34,light);
 }
 boxAt(.35,plan.top-.67,.22,.11,1.34,.10,warm);
 return {levels:rings.length,height:plan.top};
}
