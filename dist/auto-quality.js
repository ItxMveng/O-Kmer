// Adapt only the automatic quality setting, on foreground gameplay frames.
export const AUTO_QUALITY={
 balanced:{range:420,pixelCap:1,shadows:false},
 shaded:{range:420,pixelCap:1.25,shadows:true},
 fluid:{range:310,pixelCap:.85,shadows:false},
 minimum:{range:240,pixelCap:.68,shadows:false}
};
// A sharpness preference affects only the drawing buffer, not visibility or LOD.
export function renderPixelRatio(native, cap, {sharp=false,touch=false}={}){
 return Math.min(native,sharp?Math.max(cap,touch?1.25:1):cap);
}
export function createAutoQuality(){
 let mode='fluid',seconds=0,frames=0,fast=0;
 const discard=()=>{seconds=0;frames=0;fast=0;};
 const switchTo=next=>{mode=next;fast=0;return mode;};
 return {
  reset(){mode='fluid';discard();},
  discard,
  get mode(){return mode;},
  sample(dt){
   if(!Number.isFinite(dt)||dt<=0)return null;
   // Long real frames are evidence of a bottleneck, not a reason to reset it.
   seconds+=Math.min(dt,3);frames++;
   if(seconds<.85||(frames<2&&seconds<1.6))return null;
   const fps=frames/seconds;
   seconds=0;frames=0;
   if(fps<15&&mode!=='minimum')return switchTo('minimum');
   if(fps<26){
    if(mode==='shaded')return switchTo('balanced');
    if(mode==='balanced')return switchTo('fluid');
    if(mode==='fluid')return switchTo('minimum');
   }
   if(fps<47){fast=0;return null;}
   if(++fast<3)return null;
   if(mode==='minimum')return switchTo('fluid');
   if(mode==='fluid')return switchTo('balanced');
   if(mode==='balanced')return switchTo('shaded');
   return null;
  }
 };
}
