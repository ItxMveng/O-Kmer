// Fictional social messages, gas envelope, food and football prediction.
// No bookmaker integration, real odds, cash-out or use of real money.
export const OUTING_TITLE='On se retrouve au stade';
export const mealCost=350,cardCost=150,taxiEnvelope=300;
const poste={district:'Poste centrale',tile:0,axis:null};
const stade={district:'Omnisports',tile:6,axis:'ne'};
export const outingPoints={
 shift:[poste,'Tante Flo','shop',1,'Demander un coup de main'],
 delivery:[poste,'Jo','taxi',1,'Acheter la bouteille de gaz'],
 'gas-return':[poste,'Tante Flo','shop',1,'Rapporter le gaz à ta tante'],
 eat:[poste,'Tante Flo','shop',1,'Manger avant de partir'],
 ticket:[poste,'Armand',null,1,'Passer au kiosque de pronostics'],
 match:[stade,'Patrick',null,2,'Retrouver les combis']
};
export const openingMessages=[
 ['Junior','Tu es déjà à la Poste ? On se retrouve à Omnisports pour le match.'],
 ['Patrick','Je garde une place. Pars maintenant si tu viens à pied.'],
 ['Toi','Je vais d’abord voir ma tante. Je n’ai pas encore mangé.']
];
export function outingObjective(step){
 switch(step){
 case 'shift':return 'Passe chez ta tante Flo à pied. Sa boutique est au repère vert, près de la Poste.';
 case 'delivery':return 'Achète le gaz à Jo près de la montée. L’argent du gaz est réservé à la bouteille.';
 case 'gas-return':return 'Rapporte la bouteille à ta tante. Si tu as marché, elle te laisse l’argent du taxi.';
 case 'eat':return 'Mange chez ta tante ou garde ton argent pour le reste de la sortie.';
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
   'gas-return':'Ramène la bouteille avant de penser au stade. Si tu as marché, les 300 sont à toi après le retour.',
   eat:'Mange si tu as faim. Si tu gardes la monnaie, moi j’ai des arachides. Enfin… il en reste.',
   ticket:'Armand a mis le match au kiosque. Prends une carte si ça t’amuse, mais ne dépense pas le trajet sans y penser.',
   match:choices.meal==='yes'?'Hé, tu as mangé sans moi ? Viens quand même, Patrick nous garde deux places.':'J’ai gardé les arachides. Viens vite, parce que je me connais.'
  },
  Patrick:{
   shift:'On se retrouve à Omnisports, pas au kiosque. Fais ton tour à la Poste, je t’attends près du repère vert.',
   delivery:'Règle d’abord l’histoire du gaz. Je te garde une place, pas besoin de courir encore.',
   'gas-return':'Quand la bouteille est chez tante Flo, dis-moi comment tu comptes venir. On est toujours à Omnisports.',
   eat:'Regarde ce qu’il te reste après le repas. À pied, tu ne paies rien, mais il faut partir plus tôt.',
   ticket:'Le ticket n’est pas obligatoire. Avec ou sans carte, je te retrouve à Omnisports, au point vert.',
   match:taxi?(taxi.affordable?'Tu as de quoi prendre le taxi. Passe par Transport si tu veux gagner du temps ; sinon suis l’itinéraire à pied.':'Le taxi est à '+taxi.price+' FCFA et tu n’as pas assez. Suis l’itinéraire à pied, je te garde une place.'):'On est à Omnisports. Cherche le repère vert et viens me parler.'
  },
  'Ma Flo':{
   shift:'Je suis derrière le comptoir. Entre dans la boutique au point vert, je t’explique.',
   delivery:choices.gasTransport==='taxi'?'Le trajet est pris sur mon enveloppe, pas sur tes dos. Jo t’attend au dépôt.':'Jo t’attend au dépôt. Garde mon enveloppe séparée de tes dos.',
   'gas-return':'Ramène-moi la bouteille à la boutique, je suis près du réchaud.',
   eat:'Les beignets-haricots sont prêts. Entends-toi avec ton ventre et ton porte-monnaie.',
   ticket:'Si tu passes chez Armand, regarde bien ce qu’il te reste pour le trajet.',
   match:'Va retrouver tes amis. On reparlera du micro après le match.'
  },
  'Tonton Jo':{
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
  lines:[['Jo','Une bouteille ? Oui, ta tante m’a appelé. Donne-moi les 1 200 de son enveloppe, garde le reste séparé. Prends-la par la poignée, elle vient d’être remplie.']],
  options:[['Payer avec l’enveloppe et prendre la bouteille','gas-return','gas','bottle']]
 };
 case 'gas-return':return {
  lines:[['Tante Flo',c.gasTransport==='walk'?'Tu as fait l’aller-retour à pied avec ça ? Pose-la là. Prends les 300 du taxi, c’est bien mérité.':'Merci. Pose-la près du réchaud. Les 300 ont payé le taxi, il ne reste rien dans l’enveloppe.']],
  options:[['Déposer la bouteille','eat','gas','returned',c.gasTransport==='walk'?taxiEnvelope:0]]
 };
 case 'eat':return {
  lines:[['Tante Flo',money>=mealCost?'J’ai des beignets-haricots à 350. Tu veux manger ici avant de sortir ?':'J’ai des beignets-haricots à 350. Si tu veux garder tes dos, va retrouver les combis. Demande à Junior s’il a pris de quoi grignoter.']],
  options:[...(money>=mealCost?[['Manger · 350 FCFA','ticket','meal','yes',-mealCost]]:[]),['Garder les dos pour la suite','ticket','meal','no']]
 };
 case 'ticket':return {
  lines:[['Armand','Regarde l’écran : 1–1, 75e minute. Les combis prennent une petite carte pour noter leur pronostic. Tu peux choisir un dernier but, un nul, ou garder l’argent pour la route.']],
  options:[...(money>=cardCost?[['Ticket : encore un but · 150 FCFA du jeu','match','card','goal',-cardCost],['Ticket : le score reste à 1–1 · 150 FCFA du jeu','match','card','draw',-cardCost]]:[]),['Rejoindre les combis sans ticket','match','card','no']]
 };
 case 'match':return {
  lines:[['Patrick',(c.card==='draw'?'On est encore à 1–1. Tu as mis nul ? Ne dis rien à Junior, il vient déjà de fêter un but hors-jeu. ':c.card==='goal'?'Tu as mis encore un but ? Regarde : ils ont déjà sorti le panneau du temps additionnel. ':'On te gardait une place, viens. ')+(c.meal==='yes'?'Ta tante a envoyé un message : maintenant que tu connais le dépôt, tu vas souvent y retourner.':'J’ai des arachides, prends avant que Junior finisse.')],
   ['Junior','Après le match, ta tante cherche aussi un micro pour le mariage à la Poste. Tu peux rentrer l’aider ou rester avec nous.']],
  options:[['Rentrer aider Ma Flo pour le mariage','counter','outing','wedding'],['Rester avec les combis et explorer librement','done','outing','free']]
 };
 }
}
