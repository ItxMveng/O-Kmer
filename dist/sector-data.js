// Explicit binary payloads; do not rely on CDN Content-Encoding overrides.
export async function fetchSectorJson(url,message,fetcher=globalThis.fetch,Inflate=globalThis.DecompressionStream){
 const response=await fetcher(url);
 if(!response.ok)throw Error(message);
 if(!url.endsWith('.json.gz'))return response.json();
 const bytes=new Uint8Array(await response.arrayBuffer());
 // A proxy with transparent decompression may already have returned JSON.
 if(bytes[0]!==0x1f||bytes[1]!==0x8b)return JSON.parse(new TextDecoder().decode(bytes));
 let decoded;
 if(typeof Inflate==='function'){
  const stream=new Blob([bytes]).stream().pipeThrough(new Inflate('gzip'));
  decoded=new Uint8Array(await new Response(stream).arrayBuffer());
 }else{
  const {gunzipSync}=await import('./vendor/fflate.module.js');
  decoded=gunzipSync(bytes);
 }
 return JSON.parse(new TextDecoder().decode(decoded));
}
