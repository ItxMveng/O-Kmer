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
