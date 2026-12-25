import fs from 'node:fs/promises';
// Generation only. Run with meshoptimizer 0.25.0 (MIT); not shipped to players.
// MESHOPT_MODULE can point to that release's index.module.js.
const {MeshoptSimplifier:simplify}=await import(process.env.MESHOPT_MODULE||'meshoptimizer');
await simplify.ready;
// --cars uses meshoptimizer 1.2.0 and keeps the original prop indices.
const cars=process.argv.includes('--cars');
const manifest={};
for(const name of cars?['expansion/toyota_corolla_ke80','expansion/2008_toyota_corolla_photoscan']:['taxi-sedan','motorcycle','plastic-stacking-chair','patio-umbrella','tree-lod','shrub-lod']){
 const b=await fs.readFile(new URL('../dist/assets/'+name+'.glb',import.meta.url)),jlen=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+jlen)),bin=28+jlen;
 const plant=name==='tree-lod'||name==='shrub-lod',variants=[];
 function read(i,n,int){
  const a=j.accessors[i],v=j.bufferViews[a.bufferView],offset=bin+(v.byteOffset||0)+(a.byteOffset||0);
  const bytes=int&&a.componentType===5123?2:int&&a.componentType===5121?1:4;
  const get=int?(bytes===2?'readUInt16LE':bytes===1?'readUInt8':'readUInt32LE'):'readFloatLE';
  const Arr=int?Uint32Array:Float32Array,out=new Arr(a.count*n);
  for(let k=0;k<a.count;k++)for(let q=0;q<n;q++)out[k*n+q]=b[get](offset+k*(v.byteStride||n*bytes)+q*bytes);
  return out;
 }
 for(const prim of j.meshes.flatMap(m=>m.primitives)){
 const ps=read(prim.attributes.POSITION,3,false),ns=read(prim.attributes.NORMAL,3,false),uv=read(prim.attributes.TEXCOORD_0,2,false),idx=read(prim.indices,1,true);
 if(cars&&idx.length<900)continue;
 const attr=new Float32Array(ps.length/3*5);
 for(let i=0;i<ps.length/3;i++){attr.set(ns.subarray(i*3,i*3+3),5*i);attr.set(uv.subarray(i*2,i*2+2),5*i+3);}
 const [out,error]=simplify.simplifyWithAttributes(idx,ps,3,attr,5,[.3,.3,.3,.55,.55],null,Math.floor(idx.length/3*(plant?.38:cars?.14:.20))*3,plant?.019:cars?.045:.017);
 if(cars&&out.length>=idx.length)continue;
 const bytes=Buffer.alloc(out.length*2);out.forEach((v,i)=>bytes.writeUInt16LE(v,i*2));
 console.error(name,idx.length/3,out.length/3,error,simplify.getScale(ps,3));
 let signature=2166136261;for(const v of idx)signature=Math.imul(signature^v,16777619);
 variants.push({vertexCount:ps.length/3,indexCount:idx.length,signature:signature>>>0,error:+error.toFixed(5),data:bytes.toString('base64')});
 }
 manifest[name]=variants.length===1?variants[0]:variants;
}
await fs.writeFile(new URL(cars?'../dist/data/car-lod.json':'../dist/data/vehicle-prop-lod.json',import.meta.url),JSON.stringify(manifest,null,2)+'\n');
