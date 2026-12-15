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

// Integrate velocity rather than advancing at the full requested speed
// on the first frame. Use a short braking time near walls and tight turns.
export function walkingMotion(v,x,z,dt){
 const brake=(!x&&!z)||x*v.x+z*v.z<0;
 const k=brake?24:12;
 const t=(1-Math.exp(-dt*k))/k;
 v.dx=x*dt+(v.x-x)*t;
 v.dz=z*dt+(v.z-z)*t;
 v.x+=(x-v.x)*k*t;
 v.z+=(z-v.z)*k*t;
 if(!x&&Math.abs(v.x)<.015)v.x=0;
 if(!z&&Math.abs(v.z)<.015)v.z=0;
 return v;
}
export function gaitProfile(seed,length){
 const noise=n=>Math.sin(seed*17.09+n*6.97);
 const scale=Math.min(1.17,Math.max(.66,length/.81));
 return {scale,reach:scale*(.95+.045*noise(1)),arms:.92+.16*noise(3),
  sway:.027+.007*noise(4),offset:noise(5)*.032,lag:.026+.012*noise(7)};
}
export function cycleLength(speed,profile){
 return stride(speed)*profile.reach*Math.min(1,.34+.52*speed);
}
// Ankle target relative to the hip in the direction of travel. During support
// the ankle moves backwards exactly as far as the body travels. The swing
// curve matches that velocity at both ends, including the wrap at heel strike.
export function footPath(phase,length,scale,out={}){
 const t=phase-Math.floor(phase),u=Math.max(0,(t-.55)/.45);
 const lift=Math.sin(Math.PI*u)**2;
 const push=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.4)/.42)))**2;
 const heel=Math.sin(Math.PI*(t>.86?t-.86:Math.min(.24,t+.14))/.24)**2;
 out.forward=length*(.242-t+u*u*(3-2*u));
 out.pitch=.63*push-.19*heel;
 out.up=scale*(.066*push+.072*lift*(1.4-u)+.009*heel);
 return out;
}
export function solveLeg(leg,forward,down,out){
 const {a,b,upper,lower}=leg;
 const cos=(down*down+forward*forward-a*a-b*b)/(2*a*b);
 const bend=Math.acos(Math.max(-1,Math.min(.997,cos)));
 out.hip=-Math.atan2(forward,down)-Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend))-upper;
 out.knee=bend+upper-lower;
 return out;
}
