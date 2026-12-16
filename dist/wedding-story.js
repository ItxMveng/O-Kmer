// An original neighborhood quest. Locations are real; the wedding and people are fictional.
export const WEDDING_TITLE='Le micro du mariage';
export const weddingTitles={
 counter:'Chez Ma Flo',driver:'Le coffre de Jo',mado:'Deux sacs au marché',change:'Le sac d’Armand',
 receipt:'Un appel à Junior',junior:'Le bon sac',drums:'Vérifier le micro',patrick:'Le câble de Patrick',
 sponsor:'Un dernier essai à Melen',live:'Un essai dans la cour',ending:'Les mariés attendent'
};
export const weddingPrologue='Le mariage commence à la Poste. Ma Flo t’attend à sa boutique : le micro n’est toujours pas arrivé.';
export const weddingRecap='Rapporter à la Poste un micro qui marche avant l’entrée des mariés.';
const objectives={
 counter:'Entre dans la boutique de Ma Flo et va au comptoir.',
 driver:'Rejoins Jo près de la cathédrale. Il a le sac du micro dans son taxi.',
 mado:'Va voir Mado au marché d’Ekounou. Les sacs ont été échangés à son stand.',
 change:'Montre le sac à Armand. Il est parti avec Junior après le marché.',
 receipt:'Demande à Mado d’appeler Junior avant de quitter le marché.',
 junior:'Retrouve Junior à Tsinga et échange les deux sacs.',
 drums:'Vérifie que le micro fonctionne avant de repartir.',
 patrick:'Récupère le long câble que Junior a prêté à Patrick à Omnisports.',
 sponsor:'Entre au studio de Melen et fais un essai à la console.',
 live:'Entre dans la cour d’Estelle à Biyem-Assi et vérifie le son.',
 ending:'Retourne voir Jo à la Poste : il te montre où poser le micro.'
};
export function weddingObjective(step){return Object.hasOwn(objectives,step)?objectives[step]:'';}
export function weddingItem(step){
 if(['mado','change','receipt','junior'].includes(step))return 'Sac de foot, ruban rouge';
 if(['drums','patrick'].includes(step))return 'Micro, sans le long câble';
 if(['sponsor','live','ending'].includes(step))return 'Micro et câble';
 return '';
}
const scene=(lines,options,retry)=>({lines,options,retry});
export function weddingScene(e,c){
 switch(e.step){
 case 'counter':return scene([
  ['Ma Flo','Les mariés arrivent et on n’a pas de micro. Jo l’a dans son coffre. Tu lui demandes le sac noir avec le ruban blanc. J’ai dit blanc, hein : il y en avait deux au marché.']
 ],[['Aller chercher le sac chez Jo','driver']]);
 case 'driver':return scene([
  ['Tonton Jo','Tiens, le sac noir. J’ai même pas ouvert.'],
  ['Toi','Jo… c’est un ballon. Et le ruban est rouge.'],
  ['Tonton Jo','Ah. Alors j’ai laissé le vôtre à Ekounou, sur le banc de Mado. Prends celui-ci pour l’échanger. Et si Ma Flo appelle, dis-lui que je suis garé. Pas que je suis perdu.']
 ],[['Je prends le sac. Appelle Ma Flo pour la rassurer.','mado','jo','called'],['Je lui explique moi-même une fois au marché.','mado','jo','self']]);
 case 'mado':return scene([
  ['Mado',(c.jo==='called'?'Jo a appelé. Il a commencé par « surtout ne te fâche pas ». Ça m’a rappelé le banc. ':'Ma Flo vient d’appeler. Je lui ai dit qu’on allait retrouver son sac. ')+'Junior a pris le sac qui restait sur le banc. Vois Armand, il l’a aidé à charger.']
 ],[['Montrer le sac à Armand','change']]);
 case 'change':return scene([
  ['Armand','Junior rentrait à Tsinga, oui. Il m’a demandé de quel sac il devait s’occuper. Celui qu’on cherche, tu le reconnais à quoi ?']
 ],[['Au ruban blanc','receipt'],['Au ruban rouge',null]],'Armand : celui-là, tu l’as déjà dans la main. Lequel Ma Flo t’a demandé ?');
 case 'receipt':return scene([
  ['Mado · au téléphone','Junior ? Ouvre le sac… Oui. Non, un micro ne sert pas à gonfler un ballon. Attends là, on t’apporte le tien.'],
  ['Mado','Il t’attend à Tsinga. Prends ça pour le trajet.']
 ],[['Partir à Tsinga · +450 FCFA','junior',null,null,450]]);
 case 'junior':return scene([
  ['Junior','Tu as mon ballon ? Merci. J’ai essayé le micro deux minutes. Ma petite sœur m’a annoncé comme remplaçant : j’ai cru que le vrai match avait commencé.'],
  ['Junior','Teste le micro avec mon petit câble avant de repartir. Le grand, je l’ai prêté à Patrick pour ses annonces au stade.']
 ],[['Récupérer le micro et le vérifier','drums']]);
 case 'drums':return scene([
  ['Junior','Il y a quatre petits sons sur le boîtier. Rejoue ce que tu entends : si les quatre passent, le micro est bon.']
 ],[['Aller chercher le long câble','patrick']]);
 case 'patrick':return scene([
  ['Patrick','Voilà ton câble. Le bout est un peu tordu : branche-le à une enceinte avant de l’amener au mariage. Armand est au studio à Melen. Sinon Estelle a une enceinte dans sa cour, à Biyem.']
 ],[['Tester au studio de Melen','sponsor','route','studio'],['Tester dans la cour d’Estelle','live','route','yard']]);
 case 'sponsor':return scene([
  ['Armand','Dis juste « un, deux ». Doucement. La dernière fois, Jo a annoncé son taxi dans le micro et trois personnes sont descendues attendre dehors.']
 ],[['Faire un essai simple','ending','mix','solo'],['Enregistrer l’annonce pour Ma Flo','ending','mix','voices']]);
 case 'live':return scene([
  ['Estelle','Ça marche. Je dis « les mariés peuvent entrer » et déjà deux voisins sortent en chemise. On leur dit que c’est seulement l’essai ?']
 ],[['Couper et rapporter le micro','ending','mix','solo'],['Garder leur réponse pour faire rire les mariés','ending','mix','crowd']]);
 case 'ending':return scene([
  ['Tonton Jo','Ils sont là. Ma Flo a fait patienter tout le monde avec les photos de famille. Si tu tardes encore, elle va sortir celles de mon baptême.']
 ],[['Donner le micro à Ma Flo','done','air','share',900],['Faire l’annonce et rendre le micro','done','air','mix',900]]);
 }
}
export function weddingEpilogue(c){
 if(c.air==='share')return 'Ma Flo ouvre le micro. Les mariés entrent. Jo range les photos sous son siège. « Finalement, personne n’avait besoin de voir ça. »';
 if(c.mix==='crowd')return 'La salle entend les voisins répondre « On arrive ! » à ton annonce. Les mariés éclatent de rire, puis entrent pour de vrai.';
 return 'Tu annonces les mariés. Ils entrent, tout le monde se lève. Dans le fond, Jo applaudit en tenant enfin le bon sac.';
}
export function weddingHint(radio,name){
 if(!radio||radio.format!=='wedding')return '';
 if(radio.step==='change'&&name==='Ma Flo')return 'Le ruban blanc. Celui que tu m’as montré en photo l’autre jour. Si tu hésites, regarde le sac que tu tiens.';
 if(radio.step==='mado'&&name==='Tonton Jo')return 'Le stand de Mado, à Ekounou. Elle nous avait fait déplacer les sacs pour libérer le banc. C’est là que je les ai mélangés.';
 if(radio.step==='patrick'&&name==='Junior')return 'Il faut le câble long de Patrick. Le mien est bon pour vérifier le son, pas pour relier la scène à la table de mixage.';
 if(radio.step==='live'&&name==='Estelle')return 'Entre dans la cour au point vert. Mon enceinte est déjà branchée.';
 return weddingObjective(radio.step)||'C’est réglé. Les mariés sont entrés, tu peux souffler.';
}
