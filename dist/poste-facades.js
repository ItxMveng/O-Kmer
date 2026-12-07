// Reviewed architectural profiles for three footprints near the Poste Centrale.
// Heights and detail are artistic estimates, not surveyed dimensions.
export const POSTE_BUILDINGS=Object.freeze({
 camtel:'192838342', caa:'756539874', frontage:'192838469'
});
const PROFILES=Object.freeze({
 [POSTE_BUILDINGS.camtel]:{kind:'camtel',height:43.4,wall:'camtelBrick',roof:'camtelGrid'},
 [POSTE_BUILDINGS.caa]:{kind:'caa',height:34.5,wall:'caaStone',roof:'caaStone'},
 [POSTE_BUILDINGS.frontage]:{kind:'frontage',height:13.6,wall:'frontageWall',roof:'frontageFrame'}
});
const RIGHT_BLOCK={kind:'right-block',height:20.8,wall:'rightConcrete',roof:'rightCrown'};
export const posteFacade=(id,enabled=true,context=false)=>enabled?(context&&String(id)==='192838372'?RIGHT_BLOCK:PROFILES[String(id)]??null):null;

export function facadeModules(kind,length,height){
 if(length<2)return [];
 const count=Math.max(1,Math.floor(length/(kind==='caa'?3.4:kind==='frontage'?2.9:2.6)));
 const cell=length/count, modules=[];
 const panel=(w,h,along,y,material,depth)=>modules.push({w,h,along,y,material,depth});
 if(kind==='caa'){
  const plinth=4.4,head=height-1.6;
  for(let i=0;i<count;i++){
   const x=(i+.5)*cell;
   panel(cell*.65,head-plinth,x,(head+plinth)/2,'caaGlass',.075);
   panel(cell*.48,head-plinth-.25,x+.16,(head+plinth)/2,'caaGlassTint',.088);
   for(let floor=1;floor<9;floor++)panel(cell*.65,.055,x,plinth+floor*(head-plinth)/9,'caaMullion',.098);
   panel(cell*.54,2.4,x,1.7,'caaGround',.08);
  }
  panel(length-.08,1.18,length/2,height-.64,'caaStone',.12);
  panel(length-.08,.42,length/2,4.14,'caaMullion',.105);
 }else if(kind==='right-block'){
  for(let f=0;f<6;f++){
   const y=2.1+f*3.1;
   panel(length-.15,1.08,length/2,y,'rightGlass',.11);
   panel(length-.19,.49,length/2,y+1.06,'rightBand',.17);
   for(let i=1;i<count;i++)panel(.13,1.14,i*cell,y,'rightConcrete',.15);
  }
  panel(length-.08,1.09,length/2,height-.59,'rightCrown',.12);
 }else if(kind==='frontage'){
  for(let i=0;i<count;i++){
   const x=(i+.5)*cell;
   panel(cell*.76,2.65,x,1.75,i%3===0?'frontageRollup':'caaGround',.09);
   for(let floor=0;floor<3;floor++){
    const y=4.85+floor*2.7;
    panel(cell*.63,1.72,x,y,'caaGround',.09);
    panel(.12,2.45,x-cell*.35,y,'frontageFrame',.165);
    panel(.12,2.45,x+cell*.35,y,'frontageFrame',.165);
   }
  }
  panel(length-.08,.38,length/2,3.54,'frontageFrame',.17);
  panel(length-.08,.65,length/2,height-.35,'frontageFrame',.14);
 }else if(kind==='camtel'){
  const rows=14, step=height/rows;
  for(let i=0;i<count;i++)for(let f=0;f<rows;f++){
   const x=(i+.5)*cell;
   panel(cell*.72,step*.60,x,(f+.54)*step,(f+i)%5===0?'caaGlassTint':'camtelGlass',.08);
  }
  for(let i=0;i<=count;i++)panel(i===0||i===count?.22:.11,height-.1,i*cell,height/2,'camtelGrid',.12);
  for(let f=1;f<rows;f++)panel(length-.10,.14,length/2,f*step,'camtelGrid',.117);
  panel(length-.1,.64,length/2,height-.45,'camtelGrid',.14);
 }
 return modules;
}
