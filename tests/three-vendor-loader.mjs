// Use the very same vendored Three.js as the browser import map, without npm.
export async function resolve(specifier,context,nextResolve){
 if(specifier==='three')return {url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true};
 return nextResolve(specifier,context);
}
