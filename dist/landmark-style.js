// Procedural visual typologies, not photographic reconstructions.
export function landmarkStyle(tags={}){
 const name=String(tags.name||'').trim();if(!name)return null;
 const kind=tags.amenity||tags.building;
 if(kind==='place_of_worship'||/cathédrale|église|mosquée/i.test(name))return {type:'worship',wall:11,roof:0,spacing:4.5,windowWidth:1.1,windowHeight:2.1,flat:true};
 if(/musée|museum/i.test(name))return {type:'museum',wall:5,roof:1,spacing:3.5,windowWidth:1.5,windowHeight:1.6,flat:true};
 if(/poste centrale|cour suprême|ministère/i.test(name)||['courthouse','post_office','public'].includes(kind))return {type:'civic',wall:11,roof:0,spacing:3.2,windowWidth:1.7,windowHeight:1.35,flat:true};
 if(tags.tourism==='hotel'||kind==='hotel'||/hotel|hôtel/i.test(name))return {type:'hotel',wall:12,roof:0,spacing:3,windowWidth:1.5,windowHeight:1.4,flat:true};
 if(['school','university','college'].includes(kind)||/amphi|pentagone/i.test(name))return {type:'education',wall:3,roof:0,spacing:3.6,windowWidth:2,windowHeight:1.2,flat:true};
 return null;
}
