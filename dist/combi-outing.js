// Fictional social messages, gas envelope, food and football prediction.
// No bookmaker integration, real odds, cash-out or use of real money.
export const OUTING_TITLE='On se retrouve au stade';
export const mealCost=350,cardCost=150,taxiEnvelope=300;
const poste={district:'Poste centrale',tile:0,axis:null};
const stade={district:'Omnisports',tile:6,axis:'ne'};
export const outingPoints={
 shift:[poste,'Tante Flo','shop',1,'Passer chez tante Flo'],
 delivery:[poste,'Jo','taxi',1,'Acheter la bouteille de gaz'],
 'gas-pickup':[poste,'Jo','taxi',1,'Récupérer la bouteille de gaz'],
 'gas-return':[poste,'Tante Flo','shop',1,'Rapporter le gaz à ta tante'],
 eat:[poste,'Tante Flo','shop',1,'Prendre les croissants'],
 ticket:[poste,'Armand',null,1,'Passer au kiosque de pronostics'],
 'ticket-live':[poste,'Armand',null,1,'Regarder la fin du match'],
 match:[stade,'Patrick',null,2,'Retrouver les combis']
};
export const combiVoice='Massa, on se cale à Omnisports, devant le stade. La deuxième mi-temps a déjà commencé. Si le chauffeur te dit « je t’amène », demande d’abord où il va !';
export function advanceOpening(r,from,to){
 const edges={notification:'group',group:'voice',voice:'call',call:'home'};
 if(r?.format!=='outing'||r.paused||r.step!=='shift'||r.opening!==from||edges[from]!==to)return false;
 r.opening=to;return true;
}
export function openingPending(r){return r?.format==='outing'&&r.step==='shift'&&!r.paused&&['notification','group','voice','call'].includes(r.opening);}
export const openingMessages=[
 ['Junior','Tu es déjà à la Poste ? On se retrouve à Omnisports pour le match.'],
 ['Patrick','Il a dit « je garde une place ». Pour l’instant il garde surtout mes arachides.']
];
export function outingObjective(step){
 switch(step){
 case 'shift':return 'Passe chez ta tante Flo à pied. Sa porte est au repère vert, près de la Poste.';
 case 'delivery':return 'Achète le gaz à Jo près de la montée. L’argent du gaz est réservé à la bouteille.';
 case 'gas-pickup':return 'Approche-toi de la bouteille à côté de Jo et ramasse-la.';
 case 'gas-return':return 'Rentre chez ta tante et dépose la bouteille au repère près du réchaud. Si tu as marché, elle te laisse les 300 FCFA.';
 case 'eat':return 'Mange chez ta tante ou garde ton argent pour le reste de la sortie.';
 case 'ticket-live':return 'Le match s’est terminé. Récupère le résultat auprès d’Armand au guichet.';
 case 'ticket':return 'Au repère vert, entre au kiosque et regarde le score en direct. Le pronostic est facultatif.';
 case 'match':return 'Rejoins Patrick à Omnisports pour regarder la fin du match.';
 default:return '';
 }
}
// Each caller knows something different about the errand or the meet-up.
export function outingPhoneHint(radio,name,rides=[]){
 if(radio?.format!=='outing'||!Object.hasOwn(outingPoints,radio.step))return null;
 const choices=radio.choices||{},taxi=rides.find(r=>r.mode==='taxi');
 const replies={
  Junior:{
   shift:'Passe chez tante Flo d’abord. Moi je croyais qu’on allait juste regarder le match… Patrick est déjà en train de négocier nos places.',
   delivery:'Jo est près de la montée. Les 1 200 de ta tante, c’est pour le gaz. Ta sortie, c’est un autre calcul.',
   'gas-pickup':'Jo t’a sorti la bouteille. Regarde près de lui, elle est au sol.',
   'gas-return':'Ramène la bouteille avant de penser au stade. Si tu as marché, les 300 sont à toi après le retour.',
   eat:'Mange si tu as faim. Si tu gardes la monnaie, moi j’ai des arachides. Enfin… il en reste.',
   ticket:'Armand a mis le match au kiosque. Prends une carte si ça t’amuse, mais ne dépense pas le trajet sans y penser.',
   match:choices.meal==='yes'?'Hé, tu as mangé sans moi ? Viens quand même, Patrick nous garde deux places.':'J’ai gardé les arachides. Viens vite, parce que je me connais.'
  },
  Patrick:{
   shift:'On se retrouve à Omnisports, pas au kiosque. Fais ton tour à la Poste, je t’attends près du repère vert.',
   delivery:'Règle d’abord l’histoire du gaz. Je te garde une place, pas besoin de courir encore.',
   'gas-pickup':'Attrape la bouteille d’abord. Moi je garde ta place au stade.',
   'gas-return':'Quand la bouteille est chez tante Flo, dis-moi comment tu comptes venir. On est toujours à Omnisports.',
   eat:'Regarde ce qu’il te reste après le repas. À pied, tu ne paies rien, mais il faut partir plus tôt.',
   ticket:'Le ticket n’est pas obligatoire. Avec ou sans carte, je te retrouve à Omnisports, au point vert.',
   match:taxi?(taxi.affordable?'Tu as de quoi prendre le taxi. Passe par Transport si tu veux gagner du temps ; sinon suis l’itinéraire à pied.':'Le taxi est à '+taxi.price+' FCFA et tu n’as pas assez. Suis l’itinéraire à pied, je te garde une place.'):'On est à Omnisports. Cherche le repère vert et viens me parler.'
  },
  'Ma Flo':{
   shift:'Je suis à la maison. Entre par la porte au point vert, je t’explique.',
   delivery:choices.gasTransport==='taxi'?'Le trajet est pris sur mon enveloppe, pas sur tes dos. Jo t’attend au dépôt.':'Jo t’attend au dépôt. Garde mon enveloppe séparée de tes dos.',
   'gas-pickup':'Prends la bouteille que Jo a posée dehors. Pas celle qui est encore dans son stock !',
   'gas-return':'Dépose-la près du réchaud, à droite en entrant. Pas sur la table !',
   eat:'Les beignets-haricots sont prêts. Entends-toi avec ton ventre et ton porte-monnaie.',
   ticket:'Si tu passes chez Armand, regarde bien ce qu’il te reste pour le trajet.',
   match:'Va retrouver tes amis. On reparlera du micro après le match.'
  },
  'Tonton Jo':{
   'gas-pickup':'Elle est au sol à côté de moi. Prends-la par la poignée, elle vient d’être remplie.',
   'gas-return':'On t’a remis la bouteille. Centre-la bien quand tu la portes et ramène-la chez ta tante.',
   eat:'Je suis encore à la montée. Si tu veux garder la monnaie, la marche ne coûte rien.',
   ticket:'Ne compte pas sur un taxi si tu dépenses toute ta monnaie au kiosque.',
   match:'Les taxis pour Omnisports se trouvent dans Transport. Compare avec ton solde avant de monter.'
  }
 };
 return Object.hasOwn(replies,name)?replies[name][radio.step]??null:null;
}
export function outingItem(radio){
 if(radio?.step==='delivery')return 'Enveloppe du gaz : 1 200 FCFA';
 if(radio?.step==='gas-return')return 'Bouteille de gaz';
 if(radio?.step==='match'&&['goal','draw'].includes(radio.choices?.card))return 'Ticket du pronostic fictif';
 return '';
}
export function outingScene(e,state){
 const money=state.money,c=state.radio.choices||{};
 switch(e.step){
 case 'shift':return {
  lines:[['Tante Flo','Les dos pour sortir ? Je n’en ai pas à te donner. Par contre le gaz vient de finir. Voilà 1 200 pour la bouteille et 300 pour le taxi. Si tu vas à pied et que tu me la rapportes, garde les 300.']],
  options:[['Marcher et économiser les 300 FCFA','delivery','gasTransport','walk'],['Prendre le taxi avec l’argent de la tante','delivery','gasTransport','taxi']]
 };
 case 'delivery':return {
  lines:[['Jo','Ta tante m’a appelé, oui. Donne-moi les 1 200 de son enveloppe. Je t’ai posé la pleine à côté de moi.']],
  options:[['Payer avec l’enveloppe','gas-pickup','gas','paid']]
 };
 case 'eat':if(state.radio.opening==='home')return {
  lines:[['Tante Flo','Attends ! Prends ces croissants avant de partir. Les combis vont dire que je t’ai laissé sortir le ventre vide.']],
  options:[['Prendre les croissants','ticket','meal','yes'],['Non merci, tata','ticket','meal','no']]
 };return {
  lines:[['Tante Flo',money>=mealCost?'J’ai des beignets-haricots à 350. Tu veux manger ici avant de sortir ?':'J’ai des beignets-haricots à 350. Si tu veux garder tes dos, va retrouver les combis. Demande à Junior s’il a pris de quoi grignoter.']],
  options:[...(money>=mealCost?[['Manger · 350 FCFA','ticket','meal','yes',-mealCost]]:[]),['Garder les dos pour la suite','ticket','meal','no']]
 };
 case 'ticket-live':return {
  lines:[['Armand','But à la dernière minute ! Deux à un. Ta petite carte était juste. Tiens, voilà tes 500 FCFA du jeu.']],
  options:[['Récupérer 500 FCFA du jeu','match','liveResult','claimed',500]]
 };
 case 'ticket':if(state.radio.opening==='home')return {
  lines:[['Armand','Un partout. Junior dit que c’est fini, mais il dit ça chaque fois avant le but. Tu peux prendre le ticket de cette scène ou filer au stade.']],
  options:[...(money>=cardCost?[['Ticket fictif : encore un but · 150 FCFA du jeu','ticket-live','card','goal',-cardCost]]:[]),['Rejoindre les combis sans ticket','match','card','no']]
 };return {
  lines:[['Armand','Regarde l’écran : 1–1, 75e minute. Les combis prennent une petite carte pour noter leur pronostic. Tu peux choisir un dernier but, un nul, ou garder l’argent pour la route.']],
  options:[...(money>=cardCost?[['Ticket : encore un but · 150 FCFA du jeu','match','card','goal',-cardCost],['Ticket : le score reste à 1–1 · 150 FCFA du jeu','match','card','draw',-cardCost]]:[]),['Rejoindre les combis sans ticket','match','card','no']]
 };
 case 'match':return {
  lines:[['Patrick',(c.card==='draw'?'On est encore à 1–1. Tu as mis nul ? Ne dis rien à Junior, il vient déjà de fêter un but hors-jeu. ':c.card==='goal'?(c.liveResult==='claimed'?'On a entendu le but depuis le stade. Junior a sauté et a renversé toutes les arachides. ':'Tu as mis encore un but ? Regarde : ils ont déjà sorti le panneau du temps additionnel. '):'On te gardait une place, viens. ')+(c.meal==='yes'?'Ta tante a envoyé un message : maintenant que tu connais le dépôt, tu vas souvent y retourner.':'J’ai des arachides, prends avant que Junior finisse.')],
   ['Junior','Après le match, ta tante cherche aussi un micro pour le mariage à la Poste. Tu peux rentrer l’aider ou rester avec nous.']],
  options:[['Rentrer aider Ma Flo pour le mariage','counter','outing','wedding'],['Rester avec les combis et explorer librement','done','outing','free']]
 };
 }
}

// Physical pickup and drop-off are handled by world interactions, not dialogue choices.
// The persisted step changes before the reward is saved, so neither action can replay.
export function gasHandoff(state,sector,action){
 const r=state.radio;
 if(r?.format!=='outing'||r.paused||sector!=='poste-centrale')return null;
 if(action==='pickup'&&r.step==='gas-pickup'&&r.choices.gas==='paid'){
  r.choices.gas='bottle';
  r.step='gas-return';
  return {pay:0};
 }
 if(action==='dropoff'&&r.step==='gas-return'&&r.choices.gas==='bottle'){
  const pay=r.choices.gasTransport==='walk'?taxiEnvelope:0;
  r.choices.gas='returned';
  r.step='eat';
  state.money+=pay;
  if(pay)state.respect++;
  return {pay};
 }
 return null;
}
