// The sector keys are internal. Only people and familiar place names appear in play.
export const stories=[
 {axis:'se',tile:5,district:'Ekounou',title:'La place au marché',reward:1200,
  offer:'Ma sœur veut vendre ses beignets à Ekounou demain. Nadine garde une place au marché. Tu peux aller lui confirmer avant qu’elle ne la donne à quelqu’un d’autre ?',
  response:'Ah, c’est toi que le chauffeur envoie ? Je peux lui garder le coin près des taxis. Ou bien on partage la table avec la maman qui vend la bouillie ?',
  paid:'Réserver la place entière',community:'Partager la table'},
 {axis:'no',tile:4,district:'Tsinga',title:'Les maillots du quartier',reward:1000,
  offer:'Les petits jouent à Tsinga cet après-midi. Nadine a récupéré les maillots. Va la voir, on doit encore décider comment les distribuer.',
  response:'On a dix maillots pour deux équipes. On donne tout aux titulaires ou on fait tourner les maillots à la mi-temps ?',
  paid:'Équiper les titulaires',community:'Proposer de faire tourner les maillots'},
 {axis:'ne',tile:6,district:'Omnisports',title:'Après le match',reward:1500,
  offer:'Nadine organise le retour des supporters à Omnisports. Elle attend qu’on lui confirme combien de places garder dans le taxi. Tu peux la rejoindre ?',
  response:'Le taxi est là. On garde les places pour le groupe ou on prend aussi les deux voisins qui attendent depuis tout à l’heure ?',
  paid:'Garder les places réservées',community:'Faire une place aux voisins'}
];
export const destination=story=>'axe-'+story.axis+'-'+String(story.tile).padStart(2,'0');
export function activeStory(state){
 return Number.isInteger(state.cityErrand)?stories[state.cityErrand]??null:null;
}
export function resolveErrand(state,id,share){
 const story=activeStory(state);
 if(!story||destination(story)!==id)return null;
 const reward=share?Math.floor(story.reward/2):story.reward,respect=share?3:1;
 state.money+=reward;state.respect+=respect;state.completed++;
 state.cityProgress=(state.cityErrand+1)%stories.length;
 state.cityErrand=null;
 return {reward,respect};
}
export function trailFor(story,routes,forks){
 return story&&(routes.find(r=>r.axis===story.axis)||forks.find(r=>r.axis===story.axis));
}
