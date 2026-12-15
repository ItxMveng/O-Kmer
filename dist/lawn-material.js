import * as T from 'three';

// Keep blade-scale grain, remove the broad diagonal bands baked into ql-grass.
// Blend with a warmer base at distance so flat lawns don't look corrugated.
export function lawnMaterial(map,vertexColors=false){
 const m=new T.MeshStandardMaterial({map,vertexColors,side:T.DoubleSide,roughness:1});
 if(!map)return m;
 m.customProgramCacheKey=()=> 'lawn-grain-v1';
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 grassFine=texture2D(map,vMapUv).rgb;
   vec3 grassMean=textureLod(map,vMapUv,3.0).rgb;
   float farFade=1.-smoothstep(.005,.04,length(fwidth(vMapUv)));
   vec3 grassGrain=(grassFine-grassMean)*farFade;
   vec2 patchUV=mat2(.31,-.27,.27,.31)*vMapUv;
   float dry=texture2D(map,patchUV).r-texture2D(map,vec2(-patchUV.y,patchUV.x)*1.63).r;
   vec3 turf=vec3(.086,.119,.034)+.76*grassGrain+dry*vec3(.33,.18,.085);
   diffuseColor.rgb*=max(turf,vec3(.009));
  `);
 };
 return m;
}
