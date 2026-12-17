// Original scenarios. No quotations, tracks or voices from the reference sketches.
export const COMEDY_TITLE='On a dit petit service';
export const comedyTitles={
 counter:'L’enceinte de Ma Flo',driver:'Jo, tu as branché quoi ?',mado:'La honte au marché',
 change:'La commande qui grossit',receipt:'Le bon vocal',junior:'Tu as envoyé ça où ?',
 drums:'Efface les paroles, garde le beat',patrick:'Le stade a déjà repris le refrain',
 sponsor:'Une pub de trop',live:'La cour répond',ending:'Toute la Poste a entendu'
};
const scene=(lines,options,retry)=>({lines,options,retry});
export function comedyScene(e,c){
 switch(e.step){
 case 'counter':return scene([
  ['Ma Flo','Asso, petit service. Récupère mon enceinte chez Jo. S’il te dit qu’elle marche, demande-lui pourquoi elle annonce ses dettes au lieu de jouer la musique.']
 ],[['Prendre le câble (on ne sait jamais).','driver','keepsake','tape'],['Prendre la télécommande.','driver','keepsake','photo']]);
 case 'driver':return scene([
  ['Tonton Jo',c.keepsake==='tape'?'Ah, le câble ! J’ai essayé avec mon chargeur de voiture. Maintenant, même les clignotants ont un refrain.':'La télécommande ? Parfait. Surtout ne touche pas au gros bouton rouge.'],
  ['L’enceinte','TONTON JO, TES TROIS BEIGNETS SONT TOUJOURS À CRÉDIT.'],
  ['Tonton Jo','Elle était sur Bluetooth au marché d’Ekounou ! Va voir Mado. Elle a le téléphone qui l’envoie. Dis-lui deux beignets, pas trois.']
 ],[['Je file avant la prochaine annonce.','mado']]);
 case 'mado':return scene([
  ['Mado','Trois, et le troisième il l’a mangé en disant « je goûte ». Tu veux que je retrouve le vocal ? Aide-moi avec Armand. Quatre plats à 350, il m’a donné 2 000.']
 ],[['Je règle ça. Je dis que ça vient de toi.','change','credit','names'],['Je règle ça, mais je ne me mêle pas des beignets.','change','credit','unsure']]);
 case 'change':return scene([
  ['Armand','Quatre plats ? Moi j’ai mangé trois. Le dernier c’était pour mon cousin ! Bon… la monnaie de mes 2 000, c’est combien ?']
 ],[['400 FCFA',null],['600 FCFA','receipt'],['750 FCFA',null]],'Armand : même si mon cousin mange pour deux, le compte ne change pas. Quatre fois 350, ça fait 1 400.');
 case 'receipt':return scene([
  ['Mado · au téléphone','Merci. Junior a transformé mon vocal en beat. Il dit que c’est pour le groupe des combis, mais le gars du stade vient de me demander les droits. Va à Tsinga, vite.']
 ],[['+450 FCFA · Direction Tsinga.','junior',null,null,450]]);
 case 'junior':return scene([
  ['Junior','J’ai envoyé au groupe « Les combis ». C’était « Comité des commerçants ». Même photo de profil : une marmite. Refais le rythme et je retire les paroles.']
 ],[['Fais tourner le beat.','drums']]);
 case 'drums':return scene([
  ['Junior','Boum, ting, tak, ting. Le bidon jaune, pas mon téléphone. Lui aussi j’ai fini de le taper.']
 ],[['On cherche Patrick à Omnisports.','patrick',null,null,600]]);
 case 'patrick':return scene([
  ['Patrick','Trop tard. Le stade crie « À CRÉDIT ! » à chaque corner. Armand peut refaire le son au studio de Melen. Mais il veut une pub.'],
  ['Estelle · au téléphone','Sinon venez dans ma cour à Biyem. On enregistre les voisins. Ils connaissent déjà les paroles, même celui qui dit qu’il ne sort jamais.']
 ],[['Studio de Melen.','sponsor','route','studio'],['La cour d’Estelle, à Biyem.','live','route','yard']]);
 case 'sponsor':return scene([
  ['Armand','Bienvenue au studio. Le sponsor, c’est… le cousin de Jo. Il veut rebaptiser le son « Paiement comptant ». On valide ?']
 ],[['Laisse la pub. +1 500 FCFA','ending','mix','brand',1500],['Crédite les gens, pas leurs dettes. +500 FCFA','ending','mix','voices',500]]);
 case 'live':return scene([
  ['Estelle','J’ai dit une prise. Les voisins sont arrivés en uniforme de chorale. Et le bailleur fait les basses.']
 ],[['Fais entrer tout le monde.','ending','mix','crowd',800],['Une prise avec Junior d’abord.','ending','mix','solo',800]]);
 case 'ending':return scene([
  ['Tonton Jo','Terminus, la Poste ! J’ai payé les beignets. Demande à Mado.'],
  ['Mado · au téléphone','Il a payé deux. Le troisième, je lui offre… si c’est moi qui annonce la suite.']
 ],[['Mado, micro ouvert !','done','air','share',900],['Passe le montage, Jo a assez transpiré.','done','air','mix',1200]]);
 }
}
export function comedyEpilogue(c){
 if(c.air==='share')return 'Mado prend le micro : « Jo ne doit plus rien. Par contre, sa place devant est réservée au cousin jusqu’à dimanche. » Toute la Poste répond au refrain. Jo répond aussi, sans faire exprès.';
 if(c.mix==='brand')return 'La pub passe. Deux minutes après, Jo voit son cousin débarquer avec une pancarte « Ici, paiement comptant ». Il regrette l’époque où l’enceinte était juste en panne.';
 return 'La Poste reprend le beat sans citer les dettes. Jo monte le son. Au premier « Boum », il vérifie quand même que son téléphone n’est plus connecté.';
}
const contacts=['Ma Flo','Tonton Jo','Mado','Junior','Estelle'];
const reached={counter:0,driver:1,mado:1,change:2,receipt:2,junior:2,drums:3,patrick:3,sponsor:4,live:4,ending:4,done:4};
export function combis(radio){
 if(radio?.format==='outing'&&['shift','delivery','gas-pickup','gas-return','eat','ticket','match'].includes(radio.step))return ['Junior','Patrick','Ma Flo',...(['gas-pickup','gas-return','eat','ticket','match'].includes(radio.step)?['Tonton Jo']:[])];
 if(!radio||!Object.hasOwn(reached,radio.step))return [];
 return contacts.slice(0,reached[radio.step]+1);
}
export function combiHint(radio,name){
 if(!combis(radio).includes(name))return null;
 const hints={
  counter:'Je suis derrière le comptoir. Entre dans la boutique au point vert ; la rue ne mène pas au comptoir.',
  driver:'Monte vers la cathédrale. Le taxi de Jo est au repère vert, pas celui qui roule déjà.',
  mado:'À Ekounou, cherche Mado au repère vert. Le marché, pas le premier véhicule jaune que tu vois.',
  change:'Va voir Armand : tu pars de 2 000 et tu enlèves quatre fois 350.',
  receipt:'Rends compte à Mado avant de quitter Ekounou. Sans elle, pas de piste pour la suite.',
  junior:'Suis le trait vers Tsinga. Junior est au repère vert ; demande-lui son rythme.',
  drums:'Boum, ting, tak, ting. Écoute le bidon et essaie autant de fois que tu veux.',
  patrick:'Patrick est près du repère vert à Omnisports. Il va falloir choisir comment finir le son.',
  sponsor:'Au point vert de Melen, entre au studio. Armand t’attend près de la console.',
  live:'À Biyem-Assi, entre dans la cour au point vert. Va vers le micro.',
  ending:'Retour à la Poste, près du taxi de Jo. C’est toi qui choisis qui parle en premier.',
  done:'On est ensemble, asso. Va faire un tour, ou réécoute le final dans ton carnet.'
 };
 return hints[radio.step];
}
export function rideOffers(from,target,wallet){
 if(!from||!target||from===target||!Number.isFinite(wallet))return [];
 const transfer=from!=='poste-centrale'&&target!=='poste-centrale';
 return [
  {mode:'taxi',name:'Taxi',price:transfer?450:300,minutes:transfer?24:16},
  {mode:'moto',name:'Moto',price:transfer?650:450,minutes:transfer?16:10}
 ].map(o=>({...o,target,affordable:wallet>=o.price}));
}
export function rideArrival(destination,free){
 if(!destination)return null;
 for(const radius of [10,14,20,28,40])for(let i=0;i<8;i++){
  const a=i*Math.PI/4,x=destination.x+Math.cos(a)*radius,z=destination.z+Math.sin(a)*radius;
  if(free(x,z))return {x,z,yaw:Math.atan2(x-destination.x,z-destination.z)};
 }
 return null;
}
