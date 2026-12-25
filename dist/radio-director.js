import {chatBubbles} from './mobile-life.js';
import {OUTING_TITLE,openingMessages,outingObjective,openingPending,advanceOpening,combiVoice} from './combi-outing.js';
import {WEDDING_TITLE,weddingPrologue,weddingObjective,weddingRecap,weddingItem} from './wedding-story.js';
import {COMEDY_TITLE} from './neighborhood-comedy.js';
import {episode,begin,sceneFor,decide,epilogue,keys,motif,tap,siteFor} from './radio-story.js';

export function radioDirector({stateOf,sectorOf,dialog,save,toast,ambience,afterStep,format}){
 const panel=document.getElementById('dialogPanel');
 const choices=document.getElementById('dialogChoices');
 const titleOf=f=>f==='outing'?OUTING_TITLE:f==='wedding'?WEDDING_TITLE:f==='comedy'?COMEDY_TITLE:'Le son de la Poste';
 let tones=[];
 function silence(){
  for(const node of tones)try{node.stop();}catch{}
  tones=[];
 }
 function play(pattern,interval=.33){
  const c=ambience.ctx;
  if(!c||!ambience.musicVolume)return;
  if(c.state==='suspended')c.resume().catch(()=>{});
  pattern.forEach((key,i)=>{
   const at=c.currentTime+.035+i*interval;
   const node=c.createOscillator(),gain=c.createGain();
   node.type=key===1?'triangle':'sine';
   const hz=[115,340,662][key];
   node.frequency.setValueAtTime(hz*1.52,at);
   node.frequency.exponentialRampToValueAtTime(hz,at+.035);
   gain.gain.setValueAtTime(.001,at);
   gain.gain.exponentialRampToValueAtTime(.42*ambience.musicVolume,at+.009);
   gain.gain.exponentialRampToValueAtTime(.001,at+(key===2?.32:.18));
   node.connect(gain).connect(c.destination);
   node.start(at);node.stop(at+.34);
   tones.push(node);
  });
 }
 function show(who,title,text,buttons,chapter){
  dialog(who,title,text,buttons);
  panel.dataset.radio=chapter||'Le son de la Poste';
  if(chapter==='Poste centrale · Début de journée'){
   panel.dataset.phone=who.includes('au téléphone')?'talk':stateOf().radio.opening;
   if(who==='WHATSAPP')chatBubbles(panel.querySelector('#dialogText'),openingMessages,stateOf().radio.reply);
  }
  const box=panel.querySelector('.panel');
  box.dataset.chapter=panel.dataset.radio;
  box.scrollTop=0;
 }
 function start(){
  const s=stateOf();
  if(!begin(s,format))return;
  if(format==='outing')s.radio.opening='notification';
  save();
  if(format==='outing'){
   ambience.phoneSignal?.(true);
   return;
  }
  show('Ma Flo · boutique de la Poste',titleOf(format),
   format==='wedding'?weddingPrologue:format==='comedy'?'Asso, petit service. Mon enceinte est chez Jo. Il l’a testée ce matin. Depuis, elle annonce ses dettes à tout le carrefour.':'Psst, asso ! Tu peux me donner un coup de main ? La radio veut passer le son de ma sœur et mon vieux lecteur vient de manger la bande…',
   [[format==='wedding'?'Aller à la boutique':'J’arrive, Ma Flo !',()=>toast('Entre dans la boutique au point vert, puis va au comptoir.')],
    ['Je vais d’abord faire mon tour',()=>{s.radio.paused=true;save();toast('Reprends l’histoire depuis le menu.');}]],'Prologue · Yaoundé');
  if(format==='comedy'){silence();play([0,2,1],.17);}
 }
 function opening(){
  const s=stateOf(),r=s.radio;
  if(!openingPending(r))return;
  function go(from,to){if(!advanceOpening(r,from,to))return;save();if(to==='home')toast('Chez ta tante · suis le repère vert à pied.');else opening();}
  const stage=r.opening,chapter='Poste centrale · Début de journée';
  if(stage==='notification')show('NOTIFICATION','WhatsApp · Les combis','Junior : « Asso, tu es déjà à la Poste ? »',[
   ['Ouvrir le groupe',()=>go(stage,'group')],['Ranger le téléphone']
  ],chapter);
  if(stage==='group')show('WHATSAPP','Les combis',openingMessages.map(([name,line])=>name+' : '+line).join('\n'),[
   ...(!r.reply?[['Envoyer « Oui, je suis à la Poste. »',()=>{
    r.reply='Oui, je suis à la Poste. Garde-moi la place, asso !';
    save();ambience.phoneSignal?.();opening();
   }]]:[]),
   ['▶ Écouter le vocal de Junior',()=>go(stage,'voice')],['Ranger le téléphone']
  ],chapter);
  if(stage==='voice'){
   show('VOCAL · JUNIOR','Les combis',combiVoice,[
    ['▶ Réécouter',opening],['Ranger le téléphone',()=>{if(advanceOpening(r,stage,'call')){save();ambience.phoneSignal?.(true);}}]
   ],chapter);
   ambience.speak(combiVoice);
  }
  if(stage==='call')show('APPEL ENTRANT','Tante Flo','Ta tante t’appelle.',[['Décrocher',()=>{
   show('Tante Flo · au téléphone','Passe à la maison','Tu es à la Poste ? Passe d’abord à la maison, je suis juste à côté. J’ai quelque chose à te demander. Et ne traverse pas en regardant ton téléphone !',[
    ['J’arrive, tata',()=>go(stage,'home')],['Raccrocher']
   ],chapter);
  }],['Laisser sonner']],chapter);
 }
 function finalPage(){
  const r=stateOf().radio;
  show('Radio quartier',r.ending,epilogue(r.choices,r.format),[
   ...(r.choices.outing==='free'?[]:[['Réécouter le refrain',finalPage]]),['Retour en ville']
  ],titleOf(r.format)+' · Fin');
  silence();
  const c=r.choices;
  if(c.outing==='free')return;
  const outro=c.air==='share'?[2,1,0,1,2]:({brand:[2,2,2],voices:[1,0,2,1],solo:[0,1,0],crowd:[2,2,1,1,0,2]})[c.mix];
  play([...motif,...outro,...motif],.24);
 }
 function talk(){
  const s=stateOf(),e=episode(s),scene=sceneFor(s);
  if(!scene||siteFor(e)!==sectorOf())return;
  const chapter=titleOf(s.radio.format)+' · '+e.chapter+'/6 · '+e.district;
  function answer(index,sequence){
   const result=decide(s,sectorOf(),e.step,index,sequence);
   if(!result)return;
   if(result.retry){
    show(e.person,e.title,result.retry,[[(s.radio.format==='wedding'||s.radio.format==='outing')?'Réexaminer le sac':'Je recompte',()=>line(0)],['Plus tard']],chapter);
    return;
   }
   afterStep(e,result);
   save();
   if(result.ending){finalPage();return;}
   const next=episode(s);
   const detail=(result.pay?(result.pay>0?'+':'')+result.pay+' FCFA · ':'')+(result.respect?'Respect +'+result.respect+' · ':'');
   if(next.step==='drums'){talk();return;}
   if(next.step==='ticket-live'){toast('Le match est terminé : 2–1. Retourne au guichet.');return;}
   const hint=next.step==='driver'?'Retrouve Jo à la montée':next.person+' · '+next.district;
   if(e.step==='drums'){
    show('Junior','Ça donne !',(s.radio.format==='wedding'||s.radio.format==='outing')?'Il marche ! Il ne manque que le long câble de Patrick. Direction Omnisports.':s.radio.format==='comedy'?'Voilà ! Sans les paroles, c’est juste un bidon. Reste à expliquer ça au stade. Direction Omnisports.':'Voilà le beat ! Patrick a promis de nous brancher sur les haut-parleurs du stade. On le retrouve à Omnisports.',[['On bouge !',()=>toast(detail+hint)]],chapter);
   }else toast(detail+hint);
  }
  function drum(sequence,wrong=false){
   const feedback=wrong?'Aïe, on a décalé ! Reprends doucement.':sequence.length?sequence.map(n=>keys[n]).join(' · ')+' …':'Tape les quatre sons dans l’ordre.';
   show('Junior · le bidon','Boum · Ting · Tak · Ting',feedback,[
    ...keys.map((label,k)=>[label,()=>{
     const hit=tap(sequence,k);
     if(hit.done){answer(0,hit.sequence);play([k]);return;}
     drum(hit.wrong?[]:hit.sequence,hit.wrong);play([k]);
    }]),
    ['Réécouter',()=>{drum([]);play(motif);}],...((s.radio.format==='wedding'||s.radio.format==='outing')?[['Vérifier avec Junior',()=>answer(0,motif)]]:[]),['Plus tard']
   ],chapter);
   choices.classList.add('drumKeys');
  }
  function line(n){
   const [person,words]=scene.lines[n],last=n===scene.lines.length-1;
   const options=!last?[['Suite →',()=>line(n+1)]]:e.step==='drums'?[['Jouer',()=>{drum([]);play(motif);}]]:
    scene.options.map(([label],i)=>[label,()=>answer(i)]);
   show(person,e.title,words,[...options,['Plus tard']],chapter);
   if(s.radio.format==='comedy'&&person==='L’enceinte'){silence();play([2,0,2],.14);ambience.speak?.(words);}
  }
  line(0);
 }
 function journal(){
  const s=stateOf(),r=s.radio;
  if(!r)return;
  if(r.ending){finalPage();return;}
  if(openingPending(r)){opening();return;}
  const e=episode({...s,radio:{...r,paused:false}});
  if(!e)return;
  const opening=r.format==='outing'&&outingObjective(e.step);
  const clues=opening?['Solde : '+s.money+' FCFA']:r.format==='wedding'||r.format==='outing'?[weddingRecap,weddingItem(e.step)&&'Dans le sac : '+weddingItem(e.step)].filter(Boolean):r.format==='comedy'?[]:[
   r.choices.keepsake==='photo'?'Photo de la pochette':r.choices.keepsake?'Cassette de Rose':'',
   r.choices.credit==='names'?'Promesse faite à Madeleine':r.choices.credit?'Madeleine veut chanter en direct':'',
   r.choices.route==='studio'?'Studio réservé à Melen':r.choices.route?'Rendez-vous dans la cour à Biyem-Assi':''
  ].filter(Boolean);
  const target=opening||((r.format==='wedding'||r.format==='outing')?weddingObjective(e.step):e.step==='counter'?'Entre dans la boutique et rejoins le comptoir.':'Retrouve '+e.person+' à '+(e.stop?'la Poste centrale':e.district)+'.');
  show('Carnet · '+e.chapter+'/6',e.title,[target,...clues].join('\n'),[
   [r.paused?'Reprendre l’histoire':'Faire une pause dans l’histoire',()=>{
    if(r.paused&&(s.active||Number.isInteger(s.cityErrand))){toast('Termine le service en cours.');return;}
    r.paused=!r.paused;save();toast(r.paused?'Exploration libre':target);
   }],['Fermer']
  ],titleOf(r.format));
 }
 return {start,talk,journal,silence,opening};
}
