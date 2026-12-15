import * as T from 'three';

function smooth(a,b,x){
 const u=Math.max(0,Math.min(1,(x-a)/(b-a)));
 return u*u*(3-2*u);
}

// A stylised tropical day. Both lighting and visible sun use this direction.
export function daylight(hour){
 const angle=(Math.max(6,Math.min(18.5,hour))-12.25)*Math.PI/13;
 const sun=new T.Vector3(Math.sin(angle),Math.max(.06,Math.cos(angle)),-.55).normalize();
 const evening=smooth(16.2,19.1,hour);
 const morning=1-smooth(6,10.5,hour);
 const warm=Math.max(morning*.62,evening);
 const high=smooth(.04,.77,sun.y);
 return {sun,evening,morning,warm,
  direct:(1.88+1.93*high)*(1-.83*evening),
  ambient:(1.17+.19*high)*(1-.66*evening),
  exposure:1.02-.22*evening,
  horizon:new T.Color('#d1e6f4').lerp(new T.Color('#ffe1be'),morning*.65)
   .lerp(new T.Color('#a77f89'),evening)};
}

// Render at the far plane, so terrain occludes the sky even on phones.
// The HDR stays available as the environment map for windows and bodywork.
export function sunnySky(scene,hdr){
 const uniforms={
  panorama:{value:hdr},lightDir:{value:new T.Vector3()},horizon:{value:new T.Color()},
  warmth:{value:0},dusk:{value:0},wind:{value:0}
 };
 const material=new T.ShaderMaterial({
  uniforms,depthWrite:false,side:T.BackSide,
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=clip.xyww;
   }`,
  fragmentShader:`
   uniform sampler2D panorama;
   uniform vec3 lightDir,horizon;
   uniform float warmth,dusk,wind;
   varying vec3 ray;
   void main(){
    vec3 dir=normalize(ray);
    float h=max(dir.y,0.);
    float alignment=clamp(dot(dir,lightDir),0.,1.);
    vec2 uv=vec2(fract(atan(dir.z,dir.x)*.15915494+.5+wind),.5+asin(min(.99999,h))*.31830989);
    vec3 photo=texture2D(panorama,uv).rgb;
    // Separate neutral water vapour from the blue of the captured sky.
    float clouds=smoothstep(.37,.91,photo.r/max(.01,photo.b))*smoothstep(.028,.22,h);
    vec3 blue=mix(vec3(.092,.34,.82),vec3(.028,.15,.46),smoothstep(.06,.97,h));
    blue=mix(blue,vec3(.066,.065,.17),dusk);
    vec3 sunshine=mix(vec3(1.,.94,.76),vec3(1.,.38,.115),warmth);
    vec3 cloud=mix(vec3(.45,.57,.72),vec3(1.58,1.62,1.7),smoothstep(.23,1.28,photo.g));
    cloud*=mix(vec3(1.),vec3(.65,.39,.33),dusk);
    cloud+=sunshine*(.11+.42*pow(alignment,10.));
    // A second, higher cloud deck crosses the lower one at a different speed.
    vec3 veil=texture2D(panorama,vec2(fract(uv.x+.31-wind*.57),.54+.395*h)).rgb;
    float haze=smoothstep(.57,.98,veil.r/max(.01,veil.b))*.17;
    vec3 sky=mix(mix(blue,cloud,haze),cloud,clouds);
    float aureole=pow(alignment,24.);
    sky+=sunshine*.24*aureole*(1.-clouds);
    sky+=sunshine*(.17*pow(alignment,5.)+.52*pow(alignment,80.));
    sky=mix(horizon,sky,smoothstep(-.035,.295,h));
    float glow=pow(alignment,1400.)*1.35;
    float disc=smoothstep(.99994,.99998,alignment)*8.;
    sky+=sunshine*(glow+disc)*(1.-.85*clouds)*(1.-dusk);
    gl_FragColor=vec4(sky,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const dome=new T.Mesh(new T.SphereGeometry(1,36,20),material);
 dome.name='Yaoundé — ciel ensoleillé';dome.frustumCulled=false;dome.renderOrder=999;
 scene.background=null;scene.add(dome);
 return {
  light(state){
   uniforms.lightDir.value.copy(state.sun);
   uniforms.horizon.value.copy(state.horizon);
   uniforms.warmth.value=state.warm;
   uniforms.dusk.value=state.evening;
  },
  drift(dt){uniforms.wind.value=(uniforms.wind.value+dt*.00024)%1;}
 };
}
