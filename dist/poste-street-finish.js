// Visual weathering only. The mask follows the same centre lines and widths as
// the drivable mesh, including the two separate carriageways of Rue 3.007.
import * as T from 'three';
const span=384, resolution=1024, scale=resolution/span;
export function roadFinishMask(roads){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=resolution;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='black';ctx.fillRect(0,0,resolution,resolution);
 ctx.translate(resolution/2,resolution/2);ctx.scale(scale,scale);
 ctx.lineCap='round';ctx.globalCompositeOperation='lighten';
 for(const {a,b,width,paved} of roads){
  const limit=(span+width+10)/2;
  if(!paved||a.some((v,i)=>Math.min(v,b[i])>limit||Math.max(v,b[i])< -limit))continue;
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
  for(const [extra,value] of [[20,5],[15,11],[10,22],[7,32],[5,65],[3,98],[1,133],[0,157],[-.65,186],[-1.3,217],[-2.2,242],[-3.4,255]]){
   if(width+extra<.25)continue;
   ctx.strokeStyle='rgb('+value+','+value+','+value+')';
   ctx.lineWidth=width+extra;ctx.stroke();
  }
 }
 const texture=new T.CanvasTexture(canvas);texture.flipY=false;
 return texture;
}

export function finishPosteStreets(roads,materials,ground){
 const mask=roadFinishMask(roads);
 for(const [kind,m] of Object.entries({asphalt:materials.asphalt,ground,shoulder:materials.shoulder,sidewalk:materials.sidewalk})){
  if(!m?.map)continue;
  m.customProgramCacheKey=()=> 'poste-street-v1-'+kind;
  m.onBeforeCompile=shader=>{
   shader.uniforms.streetMask={value:mask};
   shader.vertexShader='varying vec2 streetXZ;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
    '#include <worldpos_vertex>\n streetXZ=(modelMatrix*vec4(transformed,1.)).xz;');
   const finish={
    asphalt:`
      float edge=1.-smoothstep(.59,.99,road);
      vec3 mineral=vec3(.195,.145,.105);
      albedo=albedo*1.35+mineral*(.19+.44*edge+.23*patches);
    `,
    ground:`
      float apron=.48*smoothstep(.0,.11,road)+.52*smoothstep(.06,.54,road);
      vec3 packedEarth=vec3(.24,.178,.124)*(.66+.48*patches);
      albedo=mix(albedo,packedEarth,.69*apron);
    `,
    sidewalk:`
      albedo*=vec3(.78,.70,.61)*(.83+.27*patches);
    `,
    shoulder:`
      albedo=mix(albedo,vec3(.21,.156,.107),.38+.19*patches);
    `
   }[kind];
   shader.fragmentShader='uniform sampler2D streetMask; varying vec2 streetXZ;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    {
     float influence=1.-smoothstep(102.,175.,length(streetXZ));
     float road=texture2D(streetMask,streetXZ/${span}.+.5).r;
     vec2 q=mat2(.8,.6,-.6,.8)*streetXZ;
     vec3 grain=texture2D(map,q/19.3).rgb;
     float patches=clamp(dot(grain,vec3(.9,1.3,.8)),0.,1.);
     vec3 albedo=diffuseColor.rgb;
     ${finish}
     diffuseColor.rgb=mix(diffuseColor.rgb,albedo,influence);
    }
   `);
  };
  m.needsUpdate=true;
 }
}
