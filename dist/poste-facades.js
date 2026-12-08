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
export const RIGHT_WING=Object.freeze({
 farBands:'192838372', steppedBands:'192846111', tower:'410244113',
 bakery:'222103883', pharmacy:'192843813'
});
const RIGHT_PROFILES=Object.freeze({
 [RIGHT_WING.farBands]:{...RIGHT_BLOCK,height:28.2},
 [RIGHT_WING.steppedBands]:{kind:'stepped-bands',height:25.8,wall:'wingIvory',roof:'wingGlass'},
 [RIGHT_WING.tower]:{kind:'rose-tower',height:43.4,wall:'towerIvory',roof:'towerRose'},
 [RIGHT_WING.bakery]:{kind:'shop-wing',height:8.25,wall:'shopOchre',roof:'rightCrown'},
 [RIGHT_WING.pharmacy]:{kind:'shop-wing',height:6.60,wall:'frontageFrame',roof:'rightConcrete'}
});
export const posteFacade=(id,enabled=true,context=false,right=false,moulin=false)=>{
 if(!enabled)return null;
 const key=String(id);
 if(right&&moulin&&key===RIGHT_WING.bakery)return {...RIGHT_PROFILES[key],kind:'mill-wing',wall:'moulinGreen',roof:'moulinCrown'};
 return (right?RIGHT_PROFILES[key]:null)??(context&&key===RIGHT_WING.farBands?RIGHT_BLOCK:PROFILES[key]??null);
};

export function facadeModules(kind,length,height,{caaStreet=false}={}){
 if(length<2)return [];
 const count=Math.max(1,Math.floor(length/(kind==='caa'?3.4:kind==='frontage'?2.9:2.6)));
 const cell=length/count, modules=[];
 const panel=(w,h,along,y,material,depth)=>modules.push({w,h,along,y,material,depth});
 if(kind==='caa'){
  const plinth=4.4,head=height-(caaStreet?3.05:1.6);
  for(let i=0;i<count;i++){
   const x=(i+.5)*cell;
   panel(cell*.65,head-plinth,x,(head+plinth)/2,'caaGlass',.075);
   panel(cell*.48,head-plinth-.25,x+.16,(head+plinth)/2,'caaGlassTint',.088);
   for(let floor=1;floor<9;floor++)panel(cell*.65,.055,x,plinth+floor*(head-plinth)/9,'caaMullion',.098);
   panel(cell*.54,2.4,x,1.7,'caaGround',.08);
  }
  const cornice=caaStreet?2.92:1.18;
  panel(length-.08,cornice,length/2,height-cornice/2-.05,'caaStone',.12);
  if(caaStreet&&length>10){
   for(const x of [.63,length-.63])panel(1.24,head-plinth+.1,x,(head+plinth)/2,'caaStone',.132);
  }
  panel(length-.08,.42,length/2,4.14,'caaMullion',.105);
 }else if(kind==='right-block'){
  for(let f=0;f<Math.floor(height/3.1);f++){
   const y=2.1+f*3.1;
   panel(length-.15,1.08,length/2,y,'rightGlass',.11);
   panel(length-.19,.49,length/2,y+1.06,'rightBand',.17);
   for(let i=1;i<count;i++)panel(.13,1.14,i*cell,y,'rightConcrete',.15);
  }
  panel(length-.08,1.09,length/2,height-.59,'rightCrown',.12);
 }else if(kind==='stepped-bands'){
  for(let f=0;f<6;f++){
   const y=2.3+f*3.54;
   panel(length-.15,1.9,length/2,y,'wingGlass',.10);
   panel(length-.16,.48,length/2,y+1.24,'wingSand',.18);
   for(let i=1;i<count;i++)panel(.13,1.95,i*cell,y,'rightGlass',.13);
  }
  panel(length-.12,.55,length/2,height-1.08,'wingSand',.145);
 }else if(kind==='rose-tower'){
  const floors=14,step=height/floors;
  for(let f=0;f<floors;f++)for(let i=0;i<count;i++){
   const x=(i+.5)*cell,y=(f+.48)*step;
   panel(cell*.46,step*.57,x,y,(f+2*i)%5===0?'caaGlassTint':'towerInset',.075);
   if(i%3===0)panel(.26,step,x-cell*.32,(f+.5)*step,'towerRose',.11);
  }
  for(const x of [.25,length-.25])panel(.45,height-.2,x,height/2,'towerRose',.145);
  panel(length-.06,.75,length/2,height-.40,'towerRose',.15);
 }else if(kind==='mill-wing'){
  const panes=Math.max(1,Math.floor(length/2.0)),w=length/panes;
  for(let i=0;i<panes;i++){
   const x=(i+.5)*w;
   panel(w*.91,2.25,x,6.12,'moulinGlass',.09);
   panel(w*.90,.065,x,5.04,'moulinAluminum',.115);
   panel(.069,2.21,x,6.12,'moulinAluminum',.112);
   panel(w*.65,2.42,x,1.52,'moulinGlass',.072);
  }
  panel(length-.08,.30,length/2,4.40,'moulinCrown',.143);
  panel(length-.08,.35,length/2,height-.20,'moulinCrown',.156);
 }else if(kind==='shop-wing'){
  for(let i=0;i<count;i++){
   const x=(i+.5)*cell;
   panel(cell*.73,2.1,x,1.35,i%3===0?'frontageRollup':'wingGlass',.078);
   panel(cell*.51,1.1,x,height*.68,'caaGround',.08);
   panel(.12,1.32,x-cell*.31,height*.68,'frontageFrame',.10);
  }
  panel(length-.12,.52,length/2,2.83,'wingSand',.16);
  panel(length-.12,.28,length/2,height-.21,'frontageFrame',.14);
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
