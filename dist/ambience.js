import {barLoop} from './street-audio.js';
// Original synthesized effects. No recorded speech or claimed location recordings.
export class Ambience {
 constructor(){this.volume=.55;this.musicVolume=.25;this.nextCall=6;this.callIndex=0;this.active=false;this.phase='afternoon';this.steps=0;this.nextBird=0;this.nextHorn=4;this.nextGrill=0;}
 setRecordings(entries){this.recordings=entries.filter(e=>e.role==='ambience'||e.role==='voice');this.eventCooldown=new Map();}
 event(kind,distance,pan=0){if(!this.active||!this.volume||!this.ctx||distance>35)return false;const entry=this.recordings?.find(e=>e.role==='ambience'&&e.event===kind);if(!entry||typeof Audio==='undefined')return false;const now=this.ctx.currentTime;if((this.eventCooldown.get(kind)||0)>now)return true;this.eventCooldown.set(kind,now+(kind==='rooster'?35:kind==='footstep-dirt'||kind==='footstep-asphalt'?.25:6));const audio=new Audio(entry.file);audio.volume=Math.min(1,this.volume*(1-distance/40)*.7);audio.play().catch(()=>{});return true;}
 animalSounds(animals,pos,phase){if(!this.active||!this.ctx)return;for(const a of animals||[]){const distance=a.g.position.distanceTo(pos);if(distance>25)continue;const id=a.assetId;const event=/Rooster/.test(id)?(phase==='morning'?'rooster':null):/Dog/.test(id)?'dog':/Chicken/.test(id)?'hen':'bird';if(event&&Math.random()<.002)this.event(event,distance);}}
 stopVoice(){this.calling=false;this.voice?.pause();globalThis.speechSynthesis?.cancel();}
 speak(text,ambient=false){
  if(!this.volume)return;
  if(!ambient&&this.calling)this.stopVoice();
  const level=this.volume*(ambient?.42:1);
  this.calling=ambient;
const exact=this.recordings?.find(e=>e.role==='voice'&&e.text===text);if(exact&&typeof Audio!=='undefined'){this.voice?.pause();this.voice=new Audio(exact.file);this.voice.volume=level;this.voice.play().catch(()=>{});return;}if(!globalThis.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined')return;const voices=speechSynthesis.getVoices();const v=voices.find(v=>v.lang.toLowerCase()==='fr-cm')||voices.find(v=>v.lang.toLowerCase().startsWith('fr'));if(!v)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.volume=level*.7;speechSynthesis.speak(u);}
 async start(){if(!this.ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const c=this.ctx=new Audio();this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination);const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){last=(last+(Math.random()*2-1)*.025)/1.025;d[i]=last*3;}this.noise=b;const src=c.createBufferSource();src.buffer=b;src.loop=true;const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=350;const gain=c.createGain();gain.gain.value=.072;src.connect(filter).connect(gain).connect(this.master);src.start();this.traffic=c.createOscillator();this.motorWave(this.traffic,[0,.44,.74,.28,.13,.24,.08,.07]);this.traffic.frequency.value=58;this.engine=c.createGain();this.engine.gain.value=.015;this.traffic.connect(this.engine);this.carPan=this.spatial(this.engine);this.traffic.start();
  const tyres=c.createBufferSource(),road=c.createBiquadFilter();
  tyres.buffer=b;tyres.loop=true;road.type='bandpass';road.Q.value=.54;road.frequency.value=1250;
  this.tyreGain=c.createGain();this.tyreGain.gain.value=0;
  tyres.connect(road).connect(this.tyreGain).connect(this.carPan||this.master);
  tyres.start(0,1.3);
  const crowd=c.createBufferSource();crowd.buffer=b;crowd.loop=true;const cf=c.createBiquadFilter();cf.type='bandpass';cf.frequency.value=780;cf.Q.value=.65;this.crowdGain=c.createGain();this.crowdGain.gain.value=0;crowd.connect(cf).connect(this.crowdGain).connect(this.master);crowd.start();this.moto=c.createOscillator();this.motorWave(this.moto,[0,.76,.18,.49,.21,.23,.09,.13]);this.moto.frequency.value=94;this.motoGain=c.createGain();this.motoGain.gain.value=0;const mf=c.createBiquadFilter();mf.type='lowpass';mf.frequency.value=780;this.moto.connect(mf).connect(this.motoGain);this.bikePan=this.spatial(this.motoGain);this.moto.start();}await this.ctx.resume();if(!this.recording&&typeof Audio!=='undefined'){const e=this.recordings?.find(e=>e.role==='ambience'&&!e.event);if(e){this.recording=new Audio(e.file);this.recording.loop=true;this.recording.volume=0;this.recording.play().catch(()=>{});}}}
 phoneSignal(call=false){
  if(!this.ctx||!this.volume)return;
  const c=this.ctx;
  for(const [i,hz] of (call?[540,680,540,680]:[780,965]).entries()){
   const t=c.currentTime+.015+i*(call?.17:.09),o=c.createOscillator(),g=c.createGain();
   o.type='sine';o.frequency.value=hz;
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(this.volume*.15,t+.015);
   g.gain.exponentialRampToValueAtTime(.0001,t+.09);
   o.connect(g).connect(c.destination);o.start(t);o.stop(t+.1);
   o.onended=()=>{o.disconnect();g.disconnect();};
  }
 }
 // Short, original synth cue for an accelerated passenger trip, outside the muted street mix.
 tripCue(mode){
  if(!this.ctx||!this.volume)return;
  const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type=mode==='moto'?'sawtooth':'triangle';
  o.frequency.setValueAtTime(mode==='moto'?105:58,t);
  o.frequency.exponentialRampToValueAtTime(mode==='moto'?155:80,t+.23);
  o.frequency.exponentialRampToValueAtTime(45,t+.58);
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(this.volume*.055,t+.08);
  g.gain.exponentialRampToValueAtTime(.0001,t+.6);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+.62);
  o.onended=()=>{o.disconnect();g.disconnect();};
 }
 setMusicVolume(v){this.musicVolume=Math.max(0,Math.min(1,Number(v)||0));}
 motorWave(osc,harmonics){
  const c=this.ctx;
  if(!c.createPeriodicWave){osc.type='triangle';return;}
  osc.setPeriodicWave(c.createPeriodicWave(new Float32Array(harmonics.length),Float32Array.from(harmonics)));
 }
 spatial(node){
  const pan=this.ctx.createStereoPanner?.();
  if(pan)node.connect(pan).connect(this.master);
  else node.connect(this.master);
  return pan;
 }
 musicTick(t,bar){
  const c=this.ctx;
  if(bar&&this.musicVolume&&!this.band){
   const data=barLoop(),buffer=c.createBuffer(1,data.length,22050);
   buffer.getChannelData(0).set(data);
   const src=c.createBufferSource();
   src.buffer=buffer;src.loop=true;
   const gain=c.createGain(),filter=c.createBiquadFilter();
   filter.type='lowpass';gain.gain.value=0;
   src.connect(filter).connect(gain);
   this.band={src,filter,gain,pan:this.spatial(gain)};
   src.start();
  }
  if(!this.band)return;
  const {gain,pan,filter}=this.band;
  const level=bar?.level??0;
  gain.gain.setTargetAtTime(this.musicVolume*level,t,.22);
  pan?.pan.setTargetAtTime(bar?.pan??0,t,.14);
  filter.frequency.setTargetAtTime(460+level*5500,t,.25);
 }
 vendorCall(t,vendor){
  if(!vendor){
   if(this.calling)this.stopVoice();
   return;
  }
  if(t<this.nextCall||globalThis.speechSynthesis?.speaking||this.voice&&!this.voice.paused)return;
  const lines=vendor.source.calls;
  this.speak(lines[this.callIndex++%lines.length],true);
  this.nextCall=t+26+Math.random()*18;
 }
 setVolume(v){this.volume=Math.max(0,Math.min(1,Number(v)||0));if(!this.volume)this.stopVoice();}
 tone(freq,duration,level,pan=0,ratio=.8){if(!this.ctx)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner?.();o.type='sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*ratio,t+duration);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);if(p){p.pan.value=pan;g.connect(p).connect(this.master);}else g.connect(this.master);o.start();o.stop(t+duration+.01);o.onended=()=>{o.disconnect();g.disconnect();p?.disconnect();};}
 walk(distance,unpaved,stepLength=.72){if(!this.ctx||!this.active)return;this.steps+=distance/stepLength;if(this.steps<1)return;this.steps%=1;if(this.event(unpaved?'footstep-dirt':'footstep-asphalt',0))return;const c=this.ctx,t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;f.type='bandpass';f.frequency.value=(unpaved?1050:290)*(0.85+Math.random()*.3);f.Q.value=unpaved?.8:.55;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(unpaved?.19:.14,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+(unpaved?.19:.11));s.connect(f).connect(g).connect(this.master);s.start(t,Math.random()*2,unpaved?.20:.13);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};}
 update(active,phase,mix={}){
  if(!active&&this.calling)this.stopVoice();
  this.active=active;if(this.recording){this.recording.volume=active?this.volume*.45:0;if(active&&this.recording.paused)this.recording.play().catch(()=>{});else if(!active)this.recording.pause();}if(!this.ctx)return;const c=this.ctx,t=c.currentTime;this.master.gain.setTargetAtTime(active?this.volume:0,t,.15);this.phase=phase;
  const {car,bike,grill,vendor,bar,crowd=0}=mix;
  this.crowdGain.gain.setTargetAtTime(active?Math.min(.25,crowd*.027):0,t,.3);
  this.tyreGain.gain.setTargetAtTime((car?.level??0)*Math.min(.62,(car?.source.speed??0)*.10),t,.18);
  this.engine.gain.setTargetAtTime((car?.level??0)*.098,t,.14);
  this.traffic.frequency.setTargetAtTime((43+(car?.source.speed??0)*5)*(car?.pitch??1),t,.1);
  this.carPan?.pan.setTargetAtTime(car?.pan??0,t,.12);
  this.motoGain.gain.setTargetAtTime((bike?.level??0)*.095,t,.11);
  this.moto.frequency.setTargetAtTime((79+(bike?.source.speed??0)*9)*(bike?.pitch??1),t,.09);
  this.bikePan?.pan.setTargetAtTime(bike?.pan??0,t,.12);
  this.musicTick(t,active&&this.volume?bar:null);
  if(!active||!this.volume)return;
  this.vendorCall(t,vendor);
  const grillDistance=grill?.distance??100;
  if(grillDistance<12&&t>this.nextGrill){this.nextGrill=t+.16+Math.random()*.7;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;f.type='highpass';f.frequency.value=1500;g.gain.setValueAtTime(.15*(1-grillDistance/13),t);g.gain.exponentialRampToValueAtTime(.0001,t+.08);s.connect(f).connect(g).connect(this.master);s.start(t,Math.random()*2,.09);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};}if(t>this.nextBird){this.nextBird=t+(phase==='morning'?6:phase==='evening'?14:20)+Math.random()*10;if(phase==='morning'){this.tone(1900,.12,.028,-.4);this.tone(2450,.17,.018,.3);}else if(phase==='evening'){this.tone(3200,.08,.012,.4);this.tone(3500,.10,.009,-.4);}else this.tone(2000,.15,.019,Math.random()*2-1);}if(car&&car.distance<32&&t>this.nextHorn){
   this.nextHorn=t+12+Math.random()*20;
   this.tone(370,.2,.065*car.level,car.pan,1);
   this.tone(465,.2,.05*car.level,car.pan,1);
  }
 }
}
