import * as T from 'three';
import {realPerson} from './real-assets.js';
export const STYLES={2:'blue',7:'cream',11:'green',8:'red',19:'violet',20:'grey'};
export function mountStudio({canvas,appearance,profile,seedFor,modelChoice}){
 const status=document.querySelector('#studioStatus');let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});}catch{status.textContent='Aperçu 3D indisponible sur cet appareil.';return;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene();scene.background=new T.Color('#253a35');scene.add(new T.HemisphereLight('#fff8e9','#626d70',2.1));const key=new T.DirectionalLight('#fff0d6',3);key.position.set(3,5,4);scene.add(key);const fill=new T.DirectionalLight('#c3e3ff',1.3);fill.position.set(-3,2,-2);scene.add(fill);
 const floor=new T.Mesh(new T.CylinderGeometry(1.05,1.15,.12,64),new T.MeshStandardMaterial({color:'#53605c',roughness:.7}));floor.position.y=-.065;scene.add(floor);
 const camera=new T.PerspectiveCamera(36,1,.05,30);let avatar,angle=.25,distance=3.6,drag=null,mode=false,last=0,clock=0;
 function refresh(){if(avatar){scene.remove(avatar.g);avatar.g.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();});}const seed=appearance.value==='auto'?seedFor(profile.value):Number(appearance.value);avatar=realPerson(seed,{style:STYLES[appearance.value],hero:true,baseOnly:true},undefined);scene.add(avatar.g);status.textContent='Modèle original animé · tenue synchronisée avec la partie';}
 function render(t){requestAnimationFrame(render);if(canvas.closest('[hidden]')){last=t;return;}const dt=Math.min(.05,(t-last)/1000);last=t;clock+=dt;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;if(canvas.width!==Math.round(w*renderer.getPixelRatio())||canvas.height!==Math.round(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}if(avatar){avatar.g.rotation.y=angle;avatar.animate(clock,mode);}camera.position.set(0,1.05,distance);camera.lookAt(0,.9,0);renderer.render(scene,camera);}
 canvas.addEventListener('pointerdown',e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag!==null){angle+=(e.clientX-drag)*.012;drag=e.clientX;}});for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=null);
 canvas.addEventListener('wheel',e=>{e.preventDefault();distance=T.MathUtils.clamp(distance+e.deltaY*.003,2.1,5.4);},{passive:false});
 document.querySelector('#studioLeft').onclick=()=>angle-=Math.PI/4;document.querySelector('#studioRight').onclick=()=>angle+=Math.PI/4;document.querySelector('#studioZoomIn').onclick=()=>distance=Math.max(2.1,distance-.4);document.querySelector('#studioZoomOut').onclick=()=>distance=Math.min(5.4,distance+.4);document.querySelector('#studioWalk').onclick=e=>{mode=!mode;e.target.textContent=mode?'Repos':'Marche';};
 appearance.addEventListener('change',refresh);profile.addEventListener('change',refresh);modelChoice?.addEventListener('change',refresh);refresh();requestAnimationFrame(render);return {refresh};
}
