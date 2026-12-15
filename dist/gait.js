const walk=[
 // hip, knee, sole pitch, arm, elbow. Contact, load, support, push, swing.
 [-.39,.08,-.13,.30,-.20],[-.26,.24,0,.25,-.19],[-.025,.12,0,.05,-.21],
 [.21,.04,.01,-.16,-.30],[.34,.12,.19,-.29,-.40],[.18,.59,.56,-.22,-.44],
 [-.22,.91,.39,-.06,-.37],[-.53,.76,.10,.12,-.29],[-.50,.32,-.09,.26,-.22]
];
const run=[
 [-.58,.33,-.03,.52,-1.08],[-.42,.61,.05,.38,-1.14],[-.01,.41,.13,.08,-1.16],
 [.42,.17,.48,-.36,-1.29],[.51,.64,.96,-.62,-1.41],[.18,1.32,1.05,-.48,-1.4],
 [-.43,1.61,.71,-.07,-1.29],[-.94,1.23,.33,.31,-1.16],[-.88,.59,.05,.5,-1.08]
];
function sample(poses,frame,u,k){
 const n=poses.length,a=poses[(frame+n-1)%n][k],b=poses[frame][k],c=poses[(frame+1)%n][k],d=poses[(frame+2)%n][k];
 return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)));
}
export function gaitPose(phase,running,out=[]){
 const f=(phase-Math.floor(phase))*walk.length,index=Math.floor(f),u=f-index;
 for(let k=0;k<5;k++){
  const a=sample(walk,index,u,k);
  out[k]=a+(sample(run,index,u,k)-a)*running;
 }
 return out;
}
export function stride(speed){
 const run=Math.min(1,Math.max(0,(speed-1.9)/1.4));
 return 1.33+.14*Math.min(2,speed)+run*(.12+.30*speed);
}
