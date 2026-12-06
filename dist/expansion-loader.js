import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
let decoder;
export async function expansionLoader(){
 const loader=new GLTFLoader();
 if(!decoder)decoder=import('./vendor/meshopt_decoder.module.js').then(m=>m.MeshoptDecoder).catch(()=>null);
 const d=await decoder;if(d)loader.setMeshoptDecoder(d);return loader;
}
