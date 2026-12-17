import * as T from 'three';

const corners=[0,2,1,2,3,1];
const rotation=new T.Matrix4(),normalMatrix=new T.Matrix3(),normal=new T.Vector3();
const f=Math.fround;
const template=new T.BoxGeometry(2,2,2).toNonIndexed().attributes;
const boxPosition=template.position.array,boxNormal=template.normal.array,boxUv=template.uv.array;
const faceNormal=new Float32Array(18);
function transformNormal(x,y,z){
 normal.set(x,y,z).applyNormalMatrix(normalMatrix);
 // Translation also normalizes the already rounded normals in Three.js.
 normal.set(f(normal.x)+0,f(normal.y)+0,f(normal.z)+0).normalize();
}

// Preserve the order and Float32 rounding of PlaneGeometry.rotateY().translate()
// without allocating an indexed geometry and copying it once for every facade.
export class FacadeBuffer{
 constructor(){
  this.count=0;this.capacity=24;
  this.pos=new Float32Array(24*3);this.norm=new Float32Array(24*3);this.uv=new Float32Array(24*2);
 }
 reserve(n){
  if(this.count+n<=this.capacity)return;
  while(this.count+n>this.capacity)this.capacity*=2;
  const grow=(old,size)=>{const a=new Float32Array(size);a.set(old);return a;};
  this.pos=grow(this.pos,this.capacity*3);this.norm=grow(this.norm,this.capacity*3);this.uv=grow(this.uv,this.capacity*2);
 }
 push(w,h,x,y,z,angle,u=1,v=1){
  this.reserve(6);rotation.makeRotationY(angle);
  const c=rotation.elements[0],s=rotation.elements[8];
  normalMatrix.getNormalMatrix(rotation);transformNormal(0,0,1);
  const hx=f(w/2),hy=f(h/2),rx=f(c*hx),rz=f(s*hx);
  const xl=x-rx,xr=x+rx,zt=z+rz,zb=z-rz,yt=y+hy,yb=y-hy;
  let p=this.count*3,t=this.count*2;
  for(const k of corners){
   this.pos[p]=(k&1)?xr:xl;
   this.pos[p+1]=k<2?yt:yb;
   this.pos[p+2]=(k&1)?zb:zt;
   this.norm[p]=normal.x;this.norm[p+1]=normal.y;this.norm[p+2]=normal.z;
   p+=3;
   this.uv[t++]=(k&1)?u:0;this.uv[t++]=k<2?v:0;
  }
  this.count+=6;
 }
 box(w,h,d,x,y,z,angle){
  this.reserve(36);rotation.makeRotationY(angle);
  const c=rotation.elements[0],s=rotation.elements[8],hx=f(w/2),hy=f(h/2),hz=f(d/2);
  normalMatrix.getNormalMatrix(rotation);
  for(let face=0;face<6;face++){
   const j=face*18,k=face*3;
   transformNormal(boxNormal[j],boxNormal[j+1],boxNormal[j+2]);
   faceNormal[k]=normal.x;faceNormal[k+1]=normal.y;faceNormal[k+2]=normal.z;
  }
  let m=this.count*3,t=this.count*2;
  for(let i=0;i<36;i++,m+=3){
   const j=i*3,k=Math.floor(i/6)*3,u=boxPosition[j]*hx,v=boxPosition[j+2]*hz;
   this.pos[m]=x+f(c*u+s*v);
   this.pos[m+1]=y+boxPosition[j+1]*hy;
   this.pos[m+2]=z+f(-s*u+c*v);
   this.norm[m]=faceNormal[k];this.norm[m+1]=faceNormal[k+1];this.norm[m+2]=faceNormal[k+2];
   this.uv[t++]=boxUv[i*2];this.uv[t++]=boxUv[i*2+1];
  }
  this.count+=36;
 }
 geometry(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(this.pos.subarray(0,this.count*3),3));
  g.setAttribute('normal',new T.BufferAttribute(this.norm.subarray(0,this.count*3),3));
  g.setAttribute('uv',new T.BufferAttribute(this.uv.subarray(0,this.count*2),2));
  return g;
 }
}

// Each pair of coplanar triangles shares two vertices. Keep the original
// winding, normals and UV seams while filling the final draw buffers once.
export function packFacadeBuffers(parts){
 const total=parts.reduce((sum,p)=>sum+p.count,0),count=total/6*4;
 const packed=new Float32Array(count*8);
 // 65535 is the WebGL primitive restart sentinel, not a usable Uint16 index.
 const index=new (count>65535?Uint32Array:Uint16Array)(total);
 let k=0,offset=0;
 for(const {count:vertices,pos,norm,uv} of parts){
  for(let i=0;i<vertices;i+=6,k+=4,offset+=6){
   for(let j=0;j<4;j++){
    const source=i+(j===3?4:j),a=source*3,b=(k+j)*8,c=source*2;
    packed[b]=pos[a];packed[b+1]=pos[a+1];packed[b+2]=pos[a+2];
    packed[b+3]=norm[a];packed[b+4]=norm[a+1];packed[b+5]=norm[a+2];
    packed[b+6]=uv[c];packed[b+7]=uv[c+1];
   }
   index[offset]=k;index[offset+1]=k+1;index[offset+2]=k+2;
   index[offset+3]=k+1;index[offset+4]=k+3;index[offset+5]=k+2;
  }
 }
 const g=new T.BufferGeometry(),buf=new T.InterleavedBuffer(packed,8);
 g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));
 g.setAttribute('normal',new T.InterleavedBufferAttribute(buf,3,3));
 g.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,6));
 g.setIndex(new T.BufferAttribute(index,1));
 return g;
}
