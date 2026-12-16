// Fictional social messages, food and football card. No service, cash-out or real bet.
export const OUTING_TITLE='On se retrouve au stade';
export const mealCost=350,cardCost=150;
const poste={district:'Poste centrale',tile:0,axis:null};
const stade={district:'Omnisports',tile:6,axis:'ne'};
export const outingPoints={
 shift:[poste,'Ma Flo','shop',1,'Trouver les dos'],
 delivery:[poste,'Tonton Jo','taxi',1,'Déposer le repas de Jo'],
 eat:[poste,'Ma Flo','shop',1,'Manger avant de partir'],
 ticket:[poste,'Ma Flo','shop',1,'La carte des combis'],
 match:[stade,'Patrick',null,2,'Retrouver les combis']
};
export const openingMessages=[
 ['Junior','Tu es déjà à la Poste ? On se retrouve à Omnisports pour le match.'],
 ['Patrick','Je garde une place. Pars maintenant si tu viens à pied.'],
 ['Toi','Je dois d’abord manger. Et pour la carte de pronostic, je regarde ce qu’il me reste.']
];
export function outingObjective(step){
 switch(step){
 case 'shift':return 'Entre chez Ma Flo. Un repas coûte 350 FCFA ; la carte de pronostic est facultative.';
 case 'delivery':return 'Apporte le repas à Jo près de la cathédrale et récupère la monnaie pour Ma Flo.';
 case 'eat':return 'Retourne chez Ma Flo. Mange avant de prendre la route si tu veux.';
 case 'ticket':return 'Prends une carte de pronostic fictive, ou garde tes dos pour le trajet.';
 case 'match':return 'Rejoins Patrick à Omnisports. Vous avez rendez-vous pour regarder le match.';
 default:return '';
 }
}
export function outingScene(e,state){
 const money=state.money,c=state.radio.choices;
 switch(e.step){
 case 'shift':return {
  lines:[['Ma Flo',money<mealCost?'Avec ce que tu as, il te manque un peu pour manger. Jo attend son repas à la montée. Apporte-lui le paquet : il te donnera la monnaie et je te paierai 650 pour le service.':'Je te sers ? Si tu veux faire le plein de dos avant le stade, j’ai aussi le repas de Jo à monter. Je paie 650 pour le déplacement.']],
  options:[['Livrer le repas de Jo','delivery'],...(money>=mealCost?[['Commander directement','eat']]:[['Garder mon argent et retrouver les combis','match']])]
 };
 case 'delivery':return {
  lines:[['Tonton Jo','Ah, le repas ! J’allais acheter des arachides au feu. Tiens la monnaie pour Ma Flo, et ton billet à part : elle m’a dit de te payer en arrivant. Dis-lui que la sauce n’a pas coulé cette fois.']],
  options:[['Rapporter la monnaie chez Ma Flo','eat','delivery','paid',650]]
 };
 case 'eat':return {
  lines:[['Ma Flo',c.delivery==='paid'?'C’est bon pour la monnaie. Tu veux des beignets-haricots avant de partir ?':'J’ai des beignets-haricots. Tu comptes monter jusqu’au stade avec le ventre vide ?']],
  options:[...(money>=mealCost?[['Manger · 350 FCFA','ticket','meal','yes',-mealCost]]:[]),['Garder les dos pour le trajet','ticket','meal','no']]
 };
 case 'ticket':return {
  lines:[['Ma Flo','Les combis ont laissé leurs cartes de pronostic. C’est leur jeu pour le match, pas un pari d’argent. Tu peux aussi garder de quoi prendre le taxi.']],
  options:[...(money>=cardCost?[['Prendre la carte · 150 FCFA du jeu','match','card','yes',-cardCost]]:[]),['Aller au stade sans carte','match','card','no']]
 };
 case 'match':return {
  lines:[['Patrick',(c.card==='yes'?'Tu as pris une carte ? Garde-la, on compare les scores à la mi-temps. ':'On te gardait une place, viens. ')+(c.meal==='yes'?'Même Jo est arrivé avant toi. Il dit que c’est grâce à la sauce.':'Junior a amené des arachides. Assieds-toi avant qu’il ne mange tout.')],
   ['Junior','Après le match, Ma Flo a encore besoin d’un coup de main. Un micro manque pour le mariage à la Poste. Tu peux l’aider, ou rester avec nous.']],
  options:[['Rentrer aider Ma Flo pour le mariage','counter','outing','wedding'],['Rester avec les combis et explorer librement','done','outing','free']]
 };
 }
}
