import * as T from 'three';

// Curved blades with a raised midrib, torn margins and drooping tips.
// One shared mesh for the entire verge, independent of plant count.
export function bananaStand(scene,world,plants,solids){
 if(!plants?.length)return;
 const vertices=[],colors=[];
 function vertex(p,color){vertices.push(...p);colors.push(color.r,color.g,color.b);}
 function quad(a,b,c,d,col,light){
  vertex(a,col);vertex(b,light);vertex(c,col);vertex(a,col);vertex(c,col);vertex(d,light);
 }
 const stem=new T.Color('#768343'),straw=new T.Color('#ac9758');
 for(const [x,z,seed] of plants){
  const y=world.groundY(x,z),phase=seed*.37,h=2.1+.65*Math.sin(phase);
  for(let k=0;k<8;k++){
   const point=(i,r,v)=>[x+r*Math.cos(i*Math.PI/4),y+v,z+r*Math.sin(i*Math.PI/4)];
   quad(point(k,.15,-.12),point(k+1,.15,-.12),point(k+1,.085,h),point(k,.085,h),stem,straw);
  }
  for(let j=0;j<10;j++){
   const angle=phase+j*2.4,c=Math.cos(angle),s=Math.sin(angle);
   const length=(2.24-.12*j)*(.91+.17*Math.cos(phase)),up=.54+.19*j;
   const shade=new T.Color(['#668837','#478049','#396a39','#739841'][j%4]);
   const light=shade.clone().multiplyScalar(1.46);
   function point(t,side){
    const w=side*.37*Math.pow(Math.sin(Math.PI*t),.68);
    const r=t*length;
    return [x+c*r-s*w,y+h-.24+t*up+Math.sin(t*Math.PI)*.74-.85*t*t-Math.abs(w)*.44+Math.sin(angle)*w*.45,z+s*r+c*w];
   }
   for(let i=0;i<12;i++)for(const side of [-1,1]){
    const a=i/12,b=(i+1)/12;
    const split=(i+j*3+side)%5===0?.025:0;
    quad(point(a,0),point(a+split,side),point(b,side),point(b,0),light,shade);
   }
  }
  solids.push({a:[x,z],b:[x+.01,z],r:.155});
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.87,vertexColors:true}));
 mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh);
}

// OSM 218222040 is the elongated canopy of the Émana forecourt.
// Anchor to the long edge so the same columns appear in both overlapping sectors.
export function station(p,{groundY,rect,add,flatPlane,registerSolid}){
 const [x,z]=p[0],angle=-.395,c=Math.cos(angle),s=Math.sin(angle);
 const at=(u,v)=>[x+8.8+c*u+s*v,z-11.2-s*u+c*v];
 const base=Math.max(...p.map(q=>groundY(...q))),roof=base+4.8;
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.68});
 const pearl=mat('#f2eee3'),red=mat('#af2636'),steel=mat('#94928c'),black=mat('#25343b'),gold=mat('#f1aa19');
 function box(u,v,y,w,h,d,m){
  const [a,b]=at(u,v);rect(w,h,d,a,y,b,m,angle);
 }
 const [cx,cz]=at(0,0);
 for(const [bottom,height,m] of [[0,.42,pearl],[.42,.105,red],[.525,.37,pearl]]){
  const shape=new T.Shape();
  shape.moveTo(-2.2,-11.5);shape.lineTo(2.2,-11.5);shape.quadraticCurveTo(4,-11.5,4,-9.7);
  shape.lineTo(4,9.7);shape.quadraticCurveTo(4,11.5,2.2,11.5);
  shape.lineTo(-2.2,11.5);shape.quadraticCurveTo(-4,11.5,-4,9.7);
  shape.lineTo(-4,-9.7);shape.quadraticCurveTo(-4,-11.5,-2.2,-11.5);
  const g=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:6});
  add(g.rotateX(-Math.PI/2).rotateY(angle).translate(cx,roof+bottom,cz),m,cx,cz);
 }
 for(const v of [-6.6,0,6.6]){
  const [a,b]=at(0,v),y=groundY(a,b);
  add(new T.CylinderGeometry(.39,.27,roof-y+.12,16).translate(a,(roof+y)/2-.06,b),steel,a,b);
  box(0,v,y+.09,1.35,.2,3.8,pearl);
  box(0,v+1,y+.86,.81,1.37,.78,gold);
  box(0,v+1,y+1.49,.86,.54,.79,pearl);
  for(const side of [-1,1]){
   box(side*.445,v+1,y+1.53,.036,.25,.58,black);
   box(side*2,v,roof-.045,.6,.095,.6,pearl);
   box(0,v+side*1.72,y+.52,.16,.96,.16,red);
   box(0,v+side*1.72,y+.72,.17,.19,.17,pearl);
  }
  const points=[at(-.68,v-1.91),at(.68,v-1.91),at(.68,v+1.91),at(-.68,v+1.91)];
  registerSolid({points,minX:a-2.1,maxX:a+2.1,minZ:b-2.1,maxZ:b+2.1});
 }
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=120;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fffcf2';ctx.fillRect(0,0,768,120);
  ctx.fillStyle='#af2636';ctx.font='bold italic 94px Arial';ctx.textAlign='center';ctx.fillText('TRADEX',384,94);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const [a,b]=at(-4.03,0);
  flatPlane(5.4,.85,a,roof+.45,b,angle-Math.PI/2,new T.MeshStandardMaterial({map}));
 }
}
