// Chainage on axe-ouest.json. Keep the existing grandstands and parade ground.
const markets=[[2280,2600],[2750,3340],[3730,4330],[4480,5190],[5510,5880],[6010,6340],[6910,7390],[7890,8130],[8550,9020],[9240,9770]];
const wooded=[[980,2120],[3510,3680],[5180,5440],[5890,6010],[9780,10000]];
export function westProfile(m){
 const within=([a,b])=>m>=a&&m<=b;
 return {west:true,market:markets.some(within),green:wooded.some(within),garage:m>=7200&&m<=7950};
}
// Direction of the OSM way is not necessarily the direction of travel.
export function westBank(profile,north){
 const {m,green,market}=profile;
 const grove=north?m>=6380&&m<7780:m>=8330&&m<9170;
 return {market,green:green||grove,grove};
}

export const westViews=[
 ['mai',-104,-91,-110,-132],['lac',-41,-30,-165,-94],['lissouck',-10,-5,-70,-28],
 ['elig-effa',-24,12,-35,51],['melen',35,-183,-5,-113],['bissogo',-34,-10,-99,-28],
 ['mvog-betsi',96,121,10,12],['meec',400,26,344,4],['garages',-82,-21,-174,-46],
 ['douala',-2,0,-50,-2],['oyom-abang',241,2,214,-14],['nkolbisson',323,57,190,59]
];
export function westView(id,view){
 if(!id?.startsWith('axe-ouest-'))return;
 const [name,x,z,targetX,targetZ]=westViews[Number(id.slice(-2))-1]||[];
 if(name&&name===view)return {x,z,targetX,targetZ,eye:2.05,rise:2.48,fov:66,minAspect:1.28};
}

const names=new Map([
 ['192820867','Centre des impôts 6 et 7'],['410271016','Immeuble de la Solidarité'],
 ['192824014','Chapelle d’Élig-Effa'],['438432427','Pressing GT'],
 ['192820997','Hôtel Feuguiff'],['221012196','Bil Kiss Center'],
 ['192837821','CONGELCAM'],['192838204','Éts Yang'],['192839251','Kévine Bar'],
 ['192841485','Le Flamboyant'],['192847220','Commissariat du 13ᵉ'],
 ['192825842','Centre de santé ambulatoire'],['192842191','Centre de santé de base'],
 ['410262480','La Cave Simson Hôtel'],['192820328','DOVV'],
 ['761466341','Polyclinique Moyo'],['192797866','Mairie de Yaoundé VII'],
 ['192800571','Poste de police d’Oyom-Abang'],['756586691','Ndougsa Palace'],
 ['219052051','Pharmacie du Cyprès'],['410265618','Boulangerie Blé d’Or'],['756881878','Boulangerie Idol']
]);
export function westSign(id){
 const title=names.get(id);
 if(title)return [title,title.startsWith('Pharmacie')?'#126347':/Bar|Hôtel|DOVV/.test(title)?'#992d28':title.startsWith('Boulangerie')?'#af5920':'#27537c'];
}

// The extract omits crossings at Oyom-Abang and Nkolbisson. Use the actual
// terminal vertices for each carriageway, preserving its traffic direction.
export function joinWest(data){
 const additions=[];
 for(const [id,from,to,length] of [
  ['oyom-out','1433313398','679970109',17.73],
  ['oyom-in','35813591','1433313396',18.11],
  ['nkolbisson-crossing','679970104','1350706809',46.4]
 ]){
  const way=data.roads.find(r=>r.id===from);
  const a=way?.points.at(-1),b=data.roads.find(r=>r.id===to)?.points[0];
  if(!a||!b||data.roads.some(r=>r.id===id))continue;
  if(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-length)>.2)continue;
  additions.push({id,tags:way.tags,points:[a,b]});
 }
 return additions.length?{...data,roads:[...data.roads,...additions]}:data;
}
