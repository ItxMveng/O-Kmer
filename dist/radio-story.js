import {outingPoints,outingScene,openingPending} from './combi-outing.js';
import {weddingScene,weddingTitles,weddingEpilogue} from './wedding-story.js';
import {comedyScene,comedyTitles,comedyEpilogue} from './neighborhood-comedy.js';
// Le son de la Poste. Only the scene key and decisions are persisted.
// Navigation and dialogue are reconstructed after a reload or sector handoff.
const poste={district:'Poste centrale',tile:0,axis:null};
const market={district:'Ekounou',tile:5,axis:'se'};
const tsinga={district:'Tsinga',tile:4,axis:'no'};
const stadium={district:'Omnisports',tile:6,axis:'ne'};
const studio={district:'Melen',tile:5,axis:'ouest'};
const yard={district:'Biyem-Assi',tile:9,axis:'so'};
const points={
 counter:[poste,'Ma Flo','shop',1,'La bande froissée'],
 driver:[poste,'Tonton Jo','taxi',1,'La bande froissée'],
 mado:[market,'Mado',null,2,'Le prix du refrain'],
 change:[market,'Armand',null,2,'La monnaie de Mado'],
 receipt:[market,'Mado',null,2,'La monnaie de Mado'],
 junior:[tsinga,'Junior',null,3,'Trois notes sur un bidon'],
 drums:[tsinga,'Junior',null,3,'Trois notes sur un bidon'],
 patrick:[stadium,'Patrick',null,4,'Le nom sur l’affiche'],
 sponsor:[studio,'Armand',null,5,'Une heure de studio'],
 live:[yard,'Estelle',null,5,'La cour fait le studio'],
 ending:[poste,'Tonton Jo','taxi',6,'Yaoundé, tu m’entends ?']
};
export function episode(state){
 const r=state.radio;
 if(!r||r.paused||openingPending(r))return null;
 const outing=r.format==='outing'&&Object.hasOwn(outingPoints,r.step);
 const src=outing?outingPoints:points;
 if(!Object.hasOwn(src,r.step))return null;
 const [place,person,stop,chapter,title]=src[r.step];
 return {...place,person,stop,chapter,title:outing?title:(r.format==='wedding'||r.format==='outing')?weddingTitles[r.step]:r.format==='comedy'?comedyTitles[r.step]:title,step:r.step};
}
export function begin(state,format){
 if(state.radio||state.active||Number.isInteger(state.cityErrand))return false;
 state.radio={step:'counter',choices:{},paused:false};
 if(['comedy','wedding','outing'].includes(format))state.radio.format=format;
 if(format==='outing')state.radio.step='shift';
 return true;
}
export function siteFor(e){return e.axis?'axe-'+e.axis+'-'+String(e.tile).padStart(2,'0'):'poste-centrale';}
export const motif=[0,2,1,2];
export const keys=['Boum','Tak','Ting'];
export function tap(sequence,key){
 const next=sequence.concat(key);
 return {sequence:next,wrong:next.some((v,i)=>motif[i]!==v),done:next.length===motif.length&&next.every((v,i)=>motif[i]===v)};
}
export function endingOf(c){
 if(c.air==='share'&&c.credit==='names')return 'Toutes les voix';
 if(c.air==='share')return 'La parole à Mado';
 if(c.route==='studio')return 'Le tube du sponsor';
 return 'Le son de la cour';
}
export function sceneFor(state){
 const e=episode(state);
 if(!e)return null;
 const c=state.radio.choices;
 if(state.radio.format==='outing'&&Object.hasOwn(outingPoints,e.step))return outingScene(e,state);
 if(state.radio.format==='wedding'||state.radio.format==='outing')return weddingScene(e,c);
 if(state.radio.format==='comedy')return comedyScene(e,c);
 // Choices contain a visible reply, next scene, decision key/value and optional pay.
 switch(e.step){
 case 'counter':return {
  lines:[['Ma Flo','Massa, doucement avec le poste ! La bande est coincée dedans. Tu vois le bic là ? Passe-moi ça.'],
   ['Ma Flo','C’est la seule cassette de ma big sœur, maman Rose. À la fin elle criait « Yaoundé, tu m’entends ? » et tout le car répondait. Même le chauffeur !'],
   ['Ma Flo','La radio lui rend hommage ce soir. Écoute un peu… rien que le souffle. Jo, le taximan de la montée, roulait avec elle. Va lui montrer ça.']],
  options:[['Je prends la cassette. Je vais voir Jo.','driver','keepsake','tape'],['Garde l’original, je prends une photo de la pochette.','driver','keepsake','photo']]};
 case 'driver':return {
  lines:[['Tonton Jo',c.keepsake==='tape'?'Wèèh, cette cassette ! C’est moi qui ai écrit « Face B » au bic. Donne, je vais rembobiner ça small small.':'Zoome un peu la photo… C’est mon écriture ça ! La face B, on l’avait enregistrée dans mon taxi.'],
   ['Tonton Jo','On dit que Rose chantait seule. Mais qui répondait derrière ? C’est ça que vous devez bring à la radio.'],
   ['Ma Flo · au téléphone','Jo, tu bavardes trop. Dis-lui où est Mado !'],
   ['Tonton Jo','Ekounou, près du marché. Tu vas lui dire « le taxi bleu ». Elle va know.']],
  options:[['Le taxi bleu. J’ai capté.','mado']]};
 case 'mado':return {
  lines:[['Mado','Le taxi bleu ? Mon frère, sa peinture était même déjà finie ! Rose lançait le cri, moi je répondais « On est là ! »'],
   ['Mado','Mais la première fois qu’ils ont passé ça à la radio, ils ont seulement cité Rose. Donc aujourd’hui tu veux encore prendre ma voix cadeau ?'],
   ['Mado','Si tu veux qu’on cause, aide-moi avec le way d’Armand. Il a pris quatre plats à 350 et il a donné 2 000. Va lui remettre sa monnaie.']],
  options:[['Je vais régler ça. Cette fois on met ton nom.','change','credit','names'],['Je gère la monnaie. Pour les noms, je ne peux rien promettre.','change','credit','unsure']]};
 case 'change':return {
  lines:[['Armand','Asso, tu viens de chez Mado ? J’ai donné deux mille pour quatre plats de trois cent cinquante. Tu me remets combien ?']],
  options:[['400 FCFA',null],['600 FCFA','receipt'],['750 FCFA',null]],retry:'Massa, refais ton calcul. Quatre fois 350, ça fait déjà 1 400. On ne va pas se fâcher pour la monnaie !'};
 case 'receipt':return {
  lines:[['Armand · au téléphone','Mado, j’ai reçu mes 600. On est ensemble.'],
   ['Mado',c.credit==='names'?'Tu as tenu parole pour les dos. Bon, enregistre-moi. Et écris bien « Madeleine », pas « la maman du marché ».':'Merci pour les dos. Pour le micro, je vais wait. Si on ne dit pas mon nom, je préfère chanter en personne.'],
   ['Mado','Va à Tsinga voir Junior, le fils de Rose. Il tapait sur un bidon quand on répétait. Lui, il peut te donner le rythme.']],
  options:[['Merci, maman Madeleine. Je file à Tsinga.','junior',null,null,450]]};
 case 'junior':return {
  lines:[['Junior','Ma mère est partie depuis cinq ans. Maintenant tout le monde veut son son. Tu étais où quand on rangeait ses affaires ?'],
   ['Toi',c.keepsake==='photo'?'Regarde la pochette. Ma Flo a gardé l’original à la boutique.':'Jo a reconnu son écriture sur la face B. Ma Flo m’a confié la bande.'],
   ['Junior','Attends… ce petit dessin derrière, c’est moi à huit ans. Donne le bidon. Si tu peux refaire mon beat, je viens avec toi.']],
  options:[['Fais-moi écouter.','drums']]};
 case 'drums':return {
  lines:[['Junior','Boum, ting, tak, ting. Le premier coup au fond, les deux aigus sur le bord. À toi de jouer, le grand !']],
  options:[['On va chercher Patrick à Omnisports.','patrick',null,null,600]]};
 case 'patrick':return {
  lines:[['Patrick','L’artiste ! À Omnisports on chante ce refrain à chaque match. Le sponsor paie une heure à Melen. Mais sur l’affiche il veut juste « Patrick et son équipe ».'],
   ['Junior','Ton équipe ? Tu avais quel âge quand ma mère enregistrait ça dans le taxi ?'],
   ['Patrick','Calme-toi, petit. Sans les dos, qui va payer le studio ?'],
   ['Estelle · au téléphone','Vous aimez trop les longs crayons. À Biyem-Assi, j’ai deux micros et une cour. On peut faire le direct ici. C’est vous qui voyez.']],
  options:[['On prend le studio de Melen.','sponsor','route','studio'],['Estelle, branche les micros. On arrive !','live','route','yard']]};
 case 'sponsor':return {
  lines:[['Armand','C’est encore toi ? Depuis Ekounou tu me suis hein ! Ici je suis à la console. Le gars du sponsor veut son nom avant le refrain.'],
   ['Junior','Le micro est déjà ouvert. Tu peux encore parler des gens qui ont fait le son. Seulement le gars va couper ta prime.']],
  options:[['Je garde leur annonce. +1 500 FCFA','ending','mix','brand',1500],['Je cite Rose, Madeleine et Junior. +500 FCFA','ending','mix','voices',500]]};
 case 'live':return {
  lines:[['Estelle','Bienvenue à Biyem ! Les voisins ont même déjà sorti les chaises. On fait une prise propre ou on laisse tout le quartier répondre ?'],
   ['Junior','Écoute les petits dehors. On dirait nous à l’époque, non ?']],
  options:[['Fais entrer les voisins.','ending','mix','crowd',800],['Garde juste la voix de Junior.','ending','mix','solo',800]]};
 case 'ending':return {
  lines:[['Tonton Jo','La Poste centrale, terminus ! Ma Flo a mis la radio sur le comptoir. Le gars de l’antenne dit qu’il nous reste vingt secondes.'],
   ['Junior',({brand:'On entend plus la pub que maman…',voices:'Armand a laissé tous nos noms au début. Merci pour ça.',crowd:'Même les enfants de la cour ont répondu !',solo:'Je n’avais jamais écouté ma voix tout seul. Je chante comme elle, hein ?'})[c.mix]],
   ['Mado · au téléphone',c.credit==='names'?'Tu as mon enregistrement. Maintenant, tu vas tenir ta deuxième promesse ?':'J’ai dit que je voulais chanter en personne. Je suis là, devant la boutique. Passe-moi le micro.']],
  options:[['Madeleine, lance le refrain avec Junior !','done','air','share',900],['On passe la version préparée.','done','air','mix',1200]]};
 }
}
export function decide(state,sector,step,index,sequence=[]){
 const e=episode(state);
 if(!e||e.step!==step||siteFor(e)!==sector)return null;
 const scene=sceneFor(state),option=scene?.options[index];
 if(!option||!Number.isInteger(index))return null;
 if(step==='drums'&&(sequence.length!==motif.length||motif.some((n,i)=>n!==sequence[i])))return null;
 const [,next,key,value,pay=0]=option;
 if(!next)return {retry:scene.retry};
 const r=state.radio;
 if(pay<0&&state.money<-pay)return null;
 if(key)r.choices[key]=value;
 if(key==='meal'&&value==='yes'&&state.life)state.life.satiety=Math.min(100,state.life.satiety+32);
 r.step=next;
 state.money+=pay;
 const respect=['names','crowd','voices','share'].includes(value)?2:pay?1:0;
 state.respect+=respect;
 if(next==='done'){r.ending=value==='free'?'Au stade avec les combis':(r.format==='wedding'||r.format==='outing')?'Le mariage peut commencer':r.format==='comedy'?(r.choices.air==='share'?'Mado prend l’antenne':r.choices.mix==='brand'?'Paiement comptant':'Le bidon fait le tour') :endingOf(r.choices);state.completed++;}
 return {pay,respect,ending:r.ending};
}
export function epilogue(c,format){
 if(c.outing==='free')return 'Tu restes regarder le match avec les combis. Junior promet de partager les arachides au prochain but. Patrick lui rappelle qu’il avait déjà dit ça au coup d’envoi.';
 if(format==='wedding'||format==='outing')return weddingEpilogue(c);
 if(format==='comedy')return comedyEpilogue(c);
 const lead=c.air==='share'?'Madeleine prend le micro. « Yaoundé, tu m’entends ? » Junior tape quatre coups. « On est là ! »':
  ({solo:'La voix de Junior tremble au début. Au deuxième refrain, le taxi entier chante avec lui.',brand:'Le jingle du sponsor passe en premier. Patrick exulte. Mado éteint son poste avant le refrain.',voices:'Les noms de Rose, Madeleine et Junior passent à l’antenne. Au marché, Mado demande au voisin de monter le volume.',crowd:'La cour de Biyem-Assi répond en chœur. Estelle éclate de rire en reconnaissant son petit frère.'})[c.mix];
 return lead+' '+(c.keepsake==='tape'?'Jo rend la cassette à Ma Flo. Sur la face B, il a écrit la date du jour.':'Ma Flo glisse la photo de toute la bande dans la pochette de Rose.');
}

export function reaction(state,sector,name){
 const r=state.radio;
 if(!r?.ending||r.heard?.[name])return null;
 const c=r.choices;
 if(r.choices.outing==='free')return null;
 if(r.format==='wedding'||r.format==='outing'){
  if(name==='Mado'&&sector===siteFor(market))return 'J’ai vu les photos du mariage. Maintenant j’écris le nom au feutre, même sur les sacs à ruban.';
  if(name==='Junior'&&sector===siteFor(tsinga))return 'Tu as vu ? Depuis notre histoire je laisse mon ballon hors du sac.';
  return null;
 }
 if(r.format==='comedy'){
  if(name==='Mado'&&sector===siteFor(market))return 'Depuis votre refrain, les clients paient d’abord et commandent après. Sauf Jo. Lui il a envoyé son cousin.';
  if(name==='Junior'&&sector===siteFor(tsinga))return 'J’ai renommé mon groupe. Cette fois c’est vraiment les combis. Enfin je crois.';
  return null;
 }
 if(name==='Mado'&&sector===siteFor(market)){
  if(c.air==='share')return 'Asso ! Depuis que je suis passée en direct, même les clients répondent « On est là ! » quand je les appelle. Viens voir ça !';
  if(c.mix==='voices')return 'Ils ont dit « Madeleine ». Ma fille a enregistré ça, elle me le fait écouter chaque matin.';
  return c.credit==='names'?'Tu m’avais promis mon nom, non ? La prochaine fois, c’est moi qui garde le micro.':'J’ai entendu votre son. La prochaine fois, venez faire le direct ici au marché. On va vous montrer !';
 }
 if(name==='Junior'&&sector===siteFor(tsinga))return c.mix==='solo'&&c.air==='mix'?'Depuis le direct, je n’ai plus peur de chanter seul. Même que j’ai écrit mon couplet.':'J’ai retrouvé un deuxième bidon. Quand tu repasses, je te montre le rythme que maman faisait le dimanche.';
 if(name==='Patrick'&&sector===siteFor(stadium))return c.mix==='brand'&&c.air==='mix'?'Le sponsor veut une deuxième pub. Mais cette fois Mado veut voir le contrat avant.':'Le sponsor a retiré ses dos. Les gars du virage ont cotisé pour qu’on joue dimanche. Tu viens ?';
 if(name==='Estelle'&&sector===siteFor(yard)&&c.route==='yard')return c.mix==='crowd'?'Les voisins veulent déjà monter une chorale. Même le bailleur !':'Mes voisins veulent leur tour au micro. Dimanche, on reprend ça dans la cour.';
 return null;
}
