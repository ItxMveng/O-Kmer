import {mobileStartPolicy,mobileReloadUrl} from './mobile-start.js';
import {episode,siteFor,reaction} from './radio-story.js';
import {radioDirector} from './radio-director.js';
import {COMEDY_TITLE,combis,combiHint,rideOffers,rideArrival} from './neighborhood-comedy.js';
import {WEDDING_TITLE,weddingObjective,weddingItem,weddingHint} from './wedding-story.js';
import {OUTING_TITLE,outingObjective,outingItem,outingPhoneHint,gasHandoff,openingPending} from './combi-outing.js';
import {stories,destination,activeStory,resolveErrand,trailFor} from './city-stories.js';
import {AUTO_QUALITY,createAutoQuality,renderPixelRatio} from './auto-quality.js';
import {addBoulevard,boulevardApron} from './boulevard-mai.js';
import {boulevardPalms,streetDetails as addDiagonalDetails} from './diagonal-landmarks.js';
import {addOmnisports} from './omnisports.js';
import {westShops,localWestNames} from './west-places.js';
import {stationApron,westLabels} from './west-road.js';
import {stride} from './gait.js';
import {eastView,joinKondengui,clearRouteEdges} from './east.js';
import {fillLinks,crossroads,linkTransition,paintLinks,linkView} from './crossroads.js';
import {joinSouthwest,southwestView,southwestInfill} from './southwest.js';
import {southeastView,southeastInfill} from './southeast.js';
import {northwestView,northwestInfill} from './northwest.js';
import {northeastView,joinFoe} from './northeast.js';
import {westView,joinWest} from './west-verges.js';
import {southView,matchEast,matchWest,matchNortheast,matchNorthwest,matchSoutheast,matchSouthwest} from './south.js';
import {joinOkolo} from './okolo.js';
import {joinTongolo} from './tongolo.js';
import {clearJamotRoad} from './jamot.js';
import {addAdenauer} from './adenauer.js';
import {addWarda,wardaSkyline,fochBlocks,vergeFinish} from './warda.js';
import {playerPace,playerMotionTime,playerMotionSteps,stepWalkingPosition} from './player-motion.js';
import {sectorRoute,paintRoute,routeEntry,tunnelAt,tunnelExit} from './north-route.js';
let northRoute,departures=[];
import {lawnMaterial} from './lawn-material.js';
import {daylight,sunnySky} from './sunny-sky.js';
import {createContactShadows} from './contact-shadows.js';
import {finishPosteStreets} from './poste-street-finish.js';
import {createShadowCadence} from './shadow-cadence.js';
import {addCamtelApron,camtelApronCamera} from './poste-camtel-apron.js';
import {addOfficeApron} from './poste-office-apron.js';
import {addLeclercThreshold,leclercThresholdCamera} from './poste-leclerc-threshold.js';
import {addLeclercApproach} from './poste-leclerc-approach.js';
import {addLeclercRail,leclercOutlookCamera} from './poste-leclerc-rail.js';
import {addLeclercLawn} from './poste-leclerc-lawn.js';
import {addLeclercTerrace} from './poste-leclerc-terrace.js';
import {addLeclerc,leclercCamera} from './poste-leclerc.js';
import {addResidenceThreshold,residenceThresholdCamera} from './poste-residence-threshold.js';
import {addResidenceAnnex,residenceAnnexCamera} from './poste-residence-annex.js';
import {addResidenceEast,residenceEastCamera} from './poste-residence-east.js';
import {addResidenceBoundary,residenceBoundaryCamera} from './poste-residence-boundary.js';
import {addResidenceGarden,residenceGardenCamera} from './poste-residence-garden.js';
import {addResidenceFountain,residenceFountainCamera} from './poste-residence-fountain.js';
import {addResidencePool,residencePoolCamera} from './poste-residence-pool.js';
import {addResidenceCourt,residenceCourtCamera} from './poste-residence-court.js';
import {residenceMaterials,residenceCamera,residencePortalCamera} from './poste-residences.js';
import {addEmergenceTowerCourt,emergenceTowerCourtCamera,addEmergenceParvis,addEmergenceTerrace,emergenceTerraceCamera,emergenceMosaicPlan,emergenceMosaicCamera,emergenceMosaicBlocked,addEmergenceMosaic,addEmergenceStreetApron,addEmergenceWingFloor,planEmergenceFrontage,addEmergenceFrontage,emergenceFrontageBlocks,emergenceFrontageCamera,planEmergenceFlight,emergenceFlightBlocks,addEmergenceFlight,planEmergenceBasin,emergenceBasinBlocks,addEmergenceBasin,emergenceBasinCamera} from './poste-emergence-parvis.js';
import {addMerinaCorner,merinaCornerCamera} from './poste-merina-corner.js';
import {addMerinaLink,merinaStreetCamera} from './poste-merina-link.js';
import {addMerinaApron} from './poste-merina-apron.js';
import {merinaCamera,merinaMaterials} from './poste-merina.js';
import {sniPoleDistances,sniWireProfile} from './poste-sni-street.js';
import {titlePlayer} from './mobile-life.js';
import {driveStep,vehicleSpace} from './driving.js';
import {orientTrafficBike,seatMotorcyclist} from './traffic-visuals.js';
import {realVehicle} from './real-assets.js';
import {addSniEntry,sniEntryCamera,sniReferenceCamera,posteFrameFov} from './poste-sni-entry.js';
import {sniCamera,sniMaterials,SNI_ID} from './poste-sni.js';
import {addCathedralLowerPlaza,cathedralLowerPlazaCamera} from './poste-cathedral-plaza.js';
import {cathedralCamera,cathedralWestWallCamera,cathedralTranseptCamera,POSTE_CATHEDRAL} from './poste-cathedral.js';
import {emergencePhotoCamera,emergencePodiumCamera,emergenceWingCamera,emergenceMaterials,EMERGENCE} from './poste-emergence.js';
import {officeStreetCamera,addOfficeLamp,officeFrontPlan,officePhotoCamera,officeGalleryCamera,officeWallMaterials} from './poste-office.js';
import {MOULIN_GREEN} from './poste-moulin.js';
import {addPosteShopfronts} from './poste-shopfronts.js';
import {createPosteElevation} from './poste-relief.js';
import {addPosteContext} from './poste-context.js';
import {addPosteDetails} from './poste-details.js';
import {posteIslandSignPlan,posteIslandSignCamera,addPosteIslandSigns} from './poste-island-signs.js';
import {inMappedGarden, posteGardenAreas, withinPosteGarden} from './poste-garden.js';
import {addSouthwestWalks,southwestWalksCamera} from './poste-sw-island.js';
import {addPostePedestrian,posteZebraCamera,POSTE_OTHER_BANK,posteOtherBankCamera,posteIslandTipCamera} from './poste-pedestrian.js';
import {addCaaApron,caaApronCamera} from './poste-caa-apron.js';
import {addCamtelGardens} from './poste-camtel-gardens.js';
import {addCamtelCourt,camtelCourtCamera} from './poste-camtel-court.js';
import {camtelPorchPlan,camtelPorchCamera,addCamtelPorch} from './poste-camtel-porch.js';
import {addCamtelRoof,camtelRoofPlan,addCamtelRoofSigns,camtelRoofSigns} from './poste-camtel-roof.js';
import {addCaaFront,caaFrontPlan,caaPhotoCamera} from './poste-caa-front.js';
import {addCamtelFront} from './poste-camtel-front.js';
import {POSTE_VIEW, POSTE_RIGHT_VIEW, POSTE_STREET_VIEW, CAMTEL_TOWER, addPosteArt} from './poste-art.js';
import {POSTE_PILOT, PILOT_STEPS, posteSpawn, posteArrivalYaw, posteStops, nextPilotStep} from './poste-pilot.js';
import {createPosteInterior} from './poste-interior.js';
import {planWalk,reachCheckpoint,rewardWalk} from './neighborhood-walk.js';
import {MARKET_ROUNDS,newMarketGame,serveMarketCustomer,finishMarket} from './market-game.js';
import {comedyFor,rewardComedy} from './neighborhood-humor.js';
import {mountStudio} from './character-studio.js';
import {bakeLodGeometry,createDistanceLods,registerDistanceLod} from './distance-lod.js';
import {phonePose} from './phone-pose.js';
import {pedestrianInWay} from './crowd-space.js';
import {staticStreets} from './stage-budget.js';
import {firstDownloads,pixelBudget,frameReport} from './frame-budget.js';
import {createInstanceFrustum} from './instance-frustum.js';
import {playableModels,loadPreviewAssets,loadRealAssets,realAssets,realPerson} from './real-assets.js';
import {createInterior} from './interiors.js';
import {career,schoolExercise,finishLesson,offerFare,driveFuel,finishFare,vehicleService,workShift,saveForHome,withdrawHome,buyFurniture,packGood,consumeGood,socialVisit} from './life-v6.js';
import {shopOpen} from './urban-routines.js';
import {fetchSectorJson} from './sector-data.js';
import {DEFAULT_SECTOR,validSectorId,sectorCatalog,sectorPaths,loadSectorState,storeSectorState,mappedNeighborhoods,nearestNeighborhood} from './city-sectors.js';
import {addTropicalGroves} from './local-visuals.js';
import {PROFILES,TASK_LABELS,GOODS,newLife,restoreLife,advanceLife,markTask,dayProgress,buyGood,greet,socialStatus,homeAction,attendClass,timeLabel} from './life.js';
import {planInfill} from './infill-layout.js';
import {addLandscape,addGroundCover} from './landscape.js';
import {addResidents} from './residents.js';
import {streetMix,streetSources} from './street-audio.js';
import {Ambience} from './ambience.js';
import {addStreetLife,loadStreetDetails} from './street-life.js';
import * as T from 'three';
import {RGBELoader} from './vendor/loaders/RGBELoader.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {sectors,sectorAt,placeType,googleMapsSearch} from './localities.js';
import {InputController} from './input.js';
import {discardStage,assemble,nextSlice,chooseRoute,reproject,available} from './sector-stream.js';
import {buildWorldSteps,segmentDistance,roadWidth} from './world.js';
import {createElevationSampler,streetElevation} from './elevation.js';
// The reference zone uses the main world; do not generate a second city overlay.
let refDebug=null;

const $=id=>document.getElementById(id),coarse=matchMedia('(pointer:coarse)').matches;
const openingPreview=new URLSearchParams(location.search).get('essai')==='depart';
const SAVE_KEY=openingPreview?'quartier-libre-v2-essai-depart':'quartier-libre-v2';
const requestedSector=new URLSearchParams(location.search).get('sector');
let sectorId=validSectorId(requestedSector)?requestedSector:'poste-centrale';
const placeName=spec=>spec.id.startsWith('axe-')?spec.name.split(' · ').at(-1):spec.name;
let currentSector=DEFAULT_SECTOR,cityCatalog=[DEFAULT_SECTOR],neighborhoods=[];
const localSectorAt=(x,z,previous)=>sectorId==='poste-centrale'&&Math.hypot(x,z)<180?{name:'Poste centrale'}:sectorId===DEFAULT_SECTOR.id?sectorAt(x,z,previous):nearestNeighborhood(x,z,neighborhoods,placeName(currentSector));
const referenceName=()=>referenceNameFor(currentSector);
const referenceNameFor=currentSector=>currentSector.id===DEFAULT_SECTOR.id?'Zone de référence — Blvd OCAM':'Point de référence — '+placeName(currentSector);

function createDefaultState(profileId='default'){
 return{version:2,profileId,money:200,respect:0,completed:0,active:null,visited:[],distance:0,tutorialSeen:false,diagHud:false};
}

let updateContacts,tropicalGroves,groundCover,landscape,landscapeData,infill,residents,streetLife,renderer,world,data,elevation,materials,ready=false,playing=false,overlay='welcome',overlayReturn=null,yaw=0,pitch=0,range=450,quality='auto',near=null,walkTime=0;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,innerWidth/innerHeight,.08,1200),position=new T.Vector3(),spawn=new T.Vector3();
camera.rotation.order='YXZ';
const input=new InputController();
let hubs=[],props=[];
let state=createDefaultState();

try{
 const saved=JSON.parse(localStorage.getItem(SAVE_KEY));
 if(saved?.version===2&&Number.isFinite(saved.money)){
  state=loadSectorState({...createDefaultState(saved.profileId||'default'),...saved},sectorId);
 }
}catch{}

state.profileId=PROFILES[state.profileId]?state.profileId:'default';state.life=restoreLife(state.life,state.profileId);state.lifeProfiles=state.lifeProfiles&&typeof state.lifeProfiles==='object'?state.lifeProfiles:{};
let interior=null, interiorReturn=null, postePilot=null, posteNear=false, posteArt=null, posteStands=null, posteDetails=null, posteContext=null, shopfronts=null;
const photoParams=new URLSearchParams(location.search);
const diagnostics=photoParams.get('perf');
const baseline=diagnostics==='temoin';
const downloads=firstDownloads(fetchSectorJson);
const report=diagnostics?frameReport():null;
let meter,loadStarted,firstFrame;
if(report){
 meter=document.createElement('output');
 meter.style.cssText='position:fixed;bottom:8%;left:50%;transform:translateX(-50%);z-index:90;background:#082521ed;color:white;font:12px monospace;white-space:pre;text-align:center;padding:5px;pointer-events:none';
 meter.hidden=true;document.body.append(meter);
}
const startup=mobileStartPolicy({touch:coarse,mode:photoParams.get('mobile'),photo:photoParams.has('vue')});
let sharpImage=photoParams.get('net')!=='0';
$('sharpImage').checked=sharpImage;
const fluidModeAvailable=!coarse&&!photoParams.has('vue');
if($('fluidModeOption'))$('fluidModeOption').hidden=!fluidModeAvailable;
if($('fluidMode'))$('fluidMode').checked=fluidModeAvailable&&photoParams.get('fluidite')==='1';
const photoCamera=new T.PerspectiveCamera(POSTE_VIEW.fov,1,.08,1200);
const photoPopulationFocus=new T.Vector3();
let posteFrame=photoParams.get('vue')==='photo-droite'?POSTE_RIGHT_VIEW:photoParams.get('vue')==='photo'?POSTE_VIEW:POSTE_STREET_VIEW;
let postePhoto=['boulevard-mai','belvedere-caa','cour-sud-emergence','photo','photo-droite','rue','facades','moulin','caa','passage','rive-opposee','ilot-sud-ouest','pointe-ilot','panneaux-ilot','poste','poste-rue','perron-ptt','galerie-ptt','toits-ptt','facade-ptt-est','emergence','socle-emergence','colonnade-emergence','aile-emergence','terrasse-emergence','frise-emergence','parvis-bas-emergence','bassin-emergence','vollee-emergence','bord-boulevard-emergence','cathedrale','cathedrale-seuil','cathedrale-parvis','cathedrale-pied','cathedrale-mur-ouest','cathedrale-transept','sni','entree-sni','sni-reference','merina','merina-rue','coin-merina','retour-merina','horizon-merina','residences-photo','cour-residences','cour-piscine','piscine-ensemble','fontaine-ensemble','cour-fontaine','jardin-residences','cloture-residences','residences-est','residences-est-sol','annexe-residences','annexe-residences-sol','abords-annexe','abords-annexe-sol','arcades-residences','arcades-residences-large','monument-leclerc','monument-leclerc-rue','jardin-leclerc-vue','seuil-leclerc','raccord-camtel','socle-camtel','porche-camtel','seuil-tour-camtel','parvis-tour-camtel','jardin-tour-camtel','raccord-caa','galerie-caa'].includes(photoParams.get('vue'));
const originalPoste=photoParams.get('style')==='original';
const northFrames=new Map([
 ['deux-tours',{x:20,z:125,eye:3.1,targetX:-14,targetZ:-19,rise:22,fov:44,minAspect:1.28}],
 ['warda',{x:-45,z:-322,eye:3.3,targetX:-21,targetZ:-434,rise:11,fov:57,minAspect:1.28}],
 ['foch',{x:2,z:-437,eye:2.5,targetX:57,targetZ:-443,rise:12,fov:64,minAspect:1.28}],
 ['anastasie',{x:-49,z:-454,eye:2.1,targetX:-77,targetZ:-464,rise:3,fov:52,minAspect:1.28}]
]);
const avenueFrames=new Map([
 ['adenauer',{x:-20,z:253,eye:2.4,targetX:-10,targetZ:137,rise:11,fov:57,minAspect:1.28}],
 ['retraite',{x:-11,z:97,eye:2.6,targetX:-7,targetZ:24,rise:8,fov:67,minAspect:1.28}],
 ['tennis',{x:32,z:-181,eye:3.6,targetX:68,targetZ:-225,rise:3,fov:60,minAspect:1.28}],
 ['radio',{x:84,z:-358,eye:2.4,targetX:25,targetZ:-373,rise:10,fov:54,minAspect:1.28}]
]);
const nlongkakFrames=new Map([
 ['nlongkak',{x:242,z:-219,eye:2.6,targetX:266,targetZ:-274,rise:3,fov:57,minAspect:1.28}],
 ['djoungolo',{x:-52,z:171,eye:2.5,targetX:-40,targetZ:90,rise:3,fov:53,minAspect:1.28}],
 ['ateba',{x:145,z:-147,eye:2.3,targetX:199,targetZ:-203,rise:4,fov:66,minAspect:1.28}]
]);
const bataFrames=new Map([
 ['bata',{x:59,z:-149,eye:2.2,targetX:86,targetZ:-227,rise:3,fov:64,minAspect:1.28}],
 ['vitrines',{x:-23,z:57,eye:2.4,targetX:9,targetZ:8,rise:3.3,fov:69,minAspect:1.28}],
 ['bouba',{x:125,z:-324,eye:2.25,targetX:135,targetZ:-426,rise:4.2,fov:61,minAspect:1.28}]
]);
const jamotFrames=new Map([
 ['vallee',{x:-8,z:237,eye:2.1,targetX:-15,targetZ:170,rise:3,fov:66,minAspect:1.28}],
 ['regie',{x:7,z:-42,eye:2.35,targetX:25,targetZ:-133,rise:3.4,fov:62,minAspect:1.28}],
 ['masque',{x:84,z:-295,eye:3.1,targetX:112,targetZ:-304,rise:6,fov:57,minAspect:1.28}],
 ['jamot',{x:113,z:-435,eye:2.45,targetX:132,targetZ:-489,rise:3,fov:66,minAspect:1.28}]
]);
const tongoloFrames=new Map([
 ['mballa',{x:-79,z:228,eye:2.25,targetX:-48,targetZ:137,rise:3,fov:64,minAspect:1.28}],
 ['rolis',{x:-31,z:78,eye:2.6,targetX:-43,targetZ:25,rise:3,fov:65,minAspect:1.28}],
 ['agence',{x:90,z:-259,eye:2.2,targetX:99,targetZ:-272,rise:2.4,fov:63,minAspect:1.28}],
 ['tongolo',{x:5,z:-542,eye:2.2,targetX:-17,targetZ:-574,rise:2.9,fov:68,minAspect:1.28}]
]);
const etoudiFrames=new Map([
 ['mezam',{x:0,z:-5,eye:2.3,targetX:10,targetZ:-25,rise:3,fov:66,minAspect:1.28}],
 ['virage',{x:-31,z:-294,eye:2.25,targetX:-29,targetZ:-372,rise:4,fov:60,minAspect:1.28}],
 ['etoudi',{x:-9,z:-537,eye:2.15,targetX:-32,targetZ:-584,rise:3.4,fov:65,minAspect:1.28}]
]);
const emanaFrames=new Map([
 ['carrefour',{x:16,z:0,eye:2.1,targetX:-40,targetZ:-28,rise:3,fov:66,minAspect:1.28}],
 ['emana',{x:-330,z:-127,eye:2.2,targetX:-400,targetZ:-159,rise:3.6,fov:64,minAspect:1.28}],
 ['palais',{x:-481,z:-342,eye:2.1,targetX:-470,targetZ:-372,rise:3.2,fov:66,minAspect:1.28}]
]);
const fontaineFrames=new Map([
 ['fontaine',{x:-30,z:-228,eye:2.2,targetX:-29,targetZ:-292,rise:3,fov:66,minAspect:1.28}],
 ['nezafi',{x:-8,z:-456,eye:2.2,targetX:25,targetZ:-508,rise:3.2,fov:65,minAspect:1.28}]
]);
const tradexFrames=new Map([
 ['tradex',{x:-46,z:181,eye:2.2,targetX:-21,targetZ:159,rise:3.3,fov:66,minAspect:1.28}],
 ['quifeutou',{x:-9,z:-154,eye:2.2,targetX:-25,targetZ:-193,rise:3.2,fov:65,minAspect:1.28}]
]);
const okoloFrames=new Map([
 ['bifurcation',{x:-296,z:162,eye:2.1,targetX:-277,targetZ:112,rise:3,fov:66,minAspect:1.28}],
 ['okolo',{x:-135,z:17,eye:2.35,targetX:-122,targetZ:51,rise:4.7,fov:65,minAspect:1.28}],
 ['cours',{x:-45,z:6,eye:2.2,targetX:10,targetZ:0,rise:3,fov:65,minAspect:1.28}],
 ['km10',{x:320,z:-280,eye:2.1,targetX:296,targetZ:-249,rise:3,fov:68,minAspect:1.28}]
]);
let towerView=southwestView(requestedSector,photoParams.get('vue'))??southeastView(requestedSector,photoParams.get('vue'))??northwestView(requestedSector,photoParams.get('vue'))??northeastView(requestedSector,photoParams.get('vue'))??westView(requestedSector,photoParams.get('vue'))??eastView(requestedSector,photoParams.get('vue'))??southView(requestedSector,photoParams.get('vue'))??(requestedSector==='axe-nord-11'?okoloFrames:requestedSector==='axe-nord-09'?fontaineFrames:requestedSector==='axe-nord-10'?tradexFrames:requestedSector==='axe-nord-08'?emanaFrames:requestedSector==='axe-nord-07'?etoudiFrames:requestedSector==='axe-nord-06'?tongoloFrames:requestedSector==='axe-nord-05'?jamotFrames:requestedSector==='axe-nord-04'?bataFrames:requestedSector==='axe-nord-03'?nlongkakFrames:requestedSector==='axe-nord-02'?avenueFrames:requestedSector==='axe-nord-01'?northFrames:null)?.get(photoParams.get('vue'));
if(towerView){
 postePhoto=true;
 posteFrame=towerView;
}
const photoActive=()=>postePhoto&&(sectorId===POSTE_PILOT.sector||(towerView&&sectorId===requestedSector))&&!interior;
let playerPhone,phoneView;
let studio=null,avatar=null,avatarRoot=null,viewMode=state.viewMode==='third'?'third':'first',nearLife=null,lifeSites=[],walkToday=0,lifeTick=0,moveClock=0;
const ambience=new Ambience();
const titleAudio=new Audio();
const titlePlaylist=titlePlayer(titleAudio,$('titleMusic'),$('nextMusic'),()=>ambience.musicVolume);
$('welcome').addEventListener('pointerdown',e=>{
 if(!e.target.closest('#startSound,#play'))titlePlaylist.play();
});
$('editAvatar').addEventListener('click',titlePlaylist.play);
let soundSites=[];
let dayHour=10.5,dayMode='sunny',lastDay=-1;
const lightHours={morning:8,sunny:10.5,afternoon:14,evening:18.5};
function selectLight(mode){
 dayMode=mode;
 $('daytime').value=mode;
 if(mode==='cycle')syncLifeTime();
 else dayHour=lightHours[mode];
}
function currentDayPhase(){return dayHour<11?'morning':dayHour<17?'afternoon':'evening';}
function ambienceMode(){return currentDayPhase();}

let sky,solar=daylight(10);
const sun=new T.DirectionalLight('#fff0d2',2.4);
sun.position.set(-35,70,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:180});
sun.shadow.bias=-.0002;sun.shadow.normalBias=.035;
scene.add(sun,sun.target,new T.HemisphereLight('#d5e5f3','#6b6951',1.25));
scene.background=new T.Color('#b6c8cf');
scene.fog=new T.FogExp2('#bdc6bf',.0023);

function progress(text,n){$('loadText').textContent=text;$('loadProgress').value=n;}

function save(){
 try{
  const savedPosition=driving?{x:spawn.x,z:spawn.z}:{x:position.x,z:position.z};state.lifeProfiles[state.profileId]=state.life;localStorage.setItem(SAVE_KEY,JSON.stringify(storeSectorState(state,sectorId,savedPosition,yaw)));
  $('saveStatus').textContent=openingPreview?'Progression d’essai enregistrée séparément.':'Progression enregistrée sur cet appareil.';
 }catch{
  $('saveStatus').textContent='Stockage indisponible : la progression ne sera pas conservée.';
 }
 hud();
}

function resetGameProgress(){
 clearNeighborhoodWalk();leaveInterior();if(postePilot)postePilot.step='shop';
 try{localStorage.removeItem(SAVE_KEY);}catch{}
 releaseVehicle();const appearance=state.appearance,modelId=state.modelId;state=createDefaultState(state.profileId||'default');state.appearance=appearance;state.modelId=modelId;state.life=newLife(state.profileId);state.lifeProfiles={};viewMode='first';$('startCamera').value=viewMode;state.viewMode=viewMode;walkToday=0;
 state.tutorialSeen=true;
 waypoint=null;
 near=null;
 drag=null;
 stickId=null;
 $('stickKnob').style.transform='';
 const home=lifeSites.find(s=>s.kind==='home');position.copy(spawn);if(!postePilot&&state.profileId!=='default'&&home)position.set(home.x,world.surfaceY(home.x,home.z),home.z);
 yaw=defaultSpawnYaw;
 pitch=0;
 walkTime=0;refreshAvatar();
 syncDiagUI();
 save();
 setOverlay(null);
 updateLocalContext(true);
 if(postePilot&&!photoActive())radio.start();else toast('Nouvelle partie démarrée.');
}

let toastTimer;
function toast(text){
 $('toast').textContent=text;$('toast').style.opacity=1;
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('toast').style.opacity=0,5000);
}

let drag=null,stickId=null;
function syncStatusPlacement(){
 const slot=$('pauseStatusSlot'),st=$('status');
 if(overlay==='pausePanel'){if(st.parentElement!==slot)slot.append(st);}
 else{if(st.parentElement!==document.body)document.body.append(st);}
}

function syncDiagUI(){
 document.body.classList.toggle('showDiag',!!state.diagHud);
 if($('diagToggle'))$('diagToggle').checked=!!state.diagHud;
}

function setOverlay(id,returnTarget=null){
 if(phoneView&&id!=='dialogPanel'){
  camera.position.copy(phoneView.position);camera.quaternion.copy(phoneView.rotation);phoneView=null;
 }
 if(id)footVelocity.x=footVelocity.z=0;
 if(overlay==='dialogPanel'&&id!=='dialogPanel'){ambience.stopVoice();radio.silence();}
 overlay=id;
 if(id==='pausePanel'){
  const summary=$('pauseObjective');
  summary.hidden=$('mission').hidden;
  summary.textContent=[$('missionTitle').textContent,$('missionBody').textContent].join(' · ');
 }
 overlayReturn=id?returnTarget:null;
 syncOpeningPhone();
 for(const name of ['welcome','pausePanel','dialogPanel','fullMap','sourcesPanel','placePanel'])$(name).hidden=name!==id;
 input.clear();
 drag=null;
 stickId=null;
 $('stickKnob').style.transform='';
 if($('lifeHud'))$('lifeHud').hidden=!!id||!playing;
 syncStatusPlacement();
 ambience.update(playing&&!id&&!document.hidden,ambienceMode());
 if(id){
  document.exitPointerLock?.();
  const first=$(id).querySelector('button,select,input');
  first?.focus();
 }
 if(id==='fullMap'){$('placeSearch').dispatchEvent(new Event('input'));drawMap($('largeMap'),true);}
}

function closeActiveOverlay(){
 if(passengerTrip)return;
 if(!overlay||overlay==='welcome')return;
 if(overlay==='placePanel'){setOverlay('fullMap',overlayReturn);return;}
 if(overlay==='sourcesPanel'){setOverlay('pausePanel');return;}
 if(overlay==='fullMap'){setOverlay(overlayReturn==='pausePanel'?'pausePanel':null);return;}
 if(overlay==='pausePanel'){setOverlay(null);return;}
 if(overlay==='dialogPanel'){
  if($('dialogPanel').dataset.radio){radio.silence();setOverlay(null);return;}
  // Ferme uniquement si le dialogue comporte une option non destructrice explicite
  const btns=[...$('dialogChoices').querySelectorAll('button')];
  if(btns.length===1){btns[0].click();return;}
  const safe=btns.find(b=>/^(Continuer|Annuler|Je continue)/i.test(b.textContent.trim()));
  safe?.click();
 }
}

function dialog(speaker,title,text,choices,returnTarget=null){
 delete $('dialogPanel').dataset.phone;
 delete $('dialogPanel').dataset.radio;
 $('dialogChoices').classList.remove('drumKeys');
 $('speaker').textContent=speaker;$('dialogTitle').textContent=title;$('dialogText').textContent=text;
 $('dialogChoices').replaceChildren();
 for(const [label,fn]of choices){
  const b=document.createElement('button');
  b.textContent=label;
  b.onclick=()=>{setOverlay(returnTarget);fn?.();};
  $('dialogChoices').append(b);
 }
 setOverlay('dialogPanel',returnTarget);if(['Ma Flo','Tante Flo','Tonton Jo','Toi'].includes(speaker)||speaker.includes('au téléphone')||speaker==='RENCONTRE'||speaker==='COURSE DE TAXI'||speaker==='JUNIOR'||hubs.some(h=>h.person===speaker))ambience.speak(text);
}

function updateLifeHud(){if(!$('lifeHud'))return;const l=state.life,p=PROFILES[l.profile],progress=dayProgress(l);$('lifeProfile').textContent=p.name;$('lifeClock').textContent='J'+l.day+' · '+timeLabel(l);$('lifeEnergy').textContent=Math.round(l.energy);$('lifeFood').textContent=Math.round(l.satiety);$('lifeHygiene').textContent=Math.round(l.hygiene);$('lifeMood').textContent=Math.round(l.mood);const next=p.tasks.find(t=>!l.done.includes(t));$('lifeGoal').textContent=next?`${progress.done}/${progress.total} · ${TASK_LABELS[next]}`:'Objectifs du jour atteints. À toi de choisir la suite !';}
const carriedBottle=new T.Group();
carriedBottle.name='Bouteille de gaz portée';
const bottleBody=new T.MeshStandardMaterial({color:'#697e69',roughness:.72});
const valveMetal=new T.MeshStandardMaterial({color:'#4c504b',roughness:.66});
for(const [geo,y,mat] of [
 [new T.CylinderGeometry(.135,.145,.38,10),.28,bottleBody],
 [new T.SphereGeometry(.135,10,5),.44,bottleBody],
 [new T.CylinderGeometry(.145,.145,.04,10),.085,valveMetal],
 [new T.CylinderGeometry(.037,.055,.095,8),.585,valveMetal]
]){
 const mesh=new T.Mesh(geo,mat);mesh.position.y=y;carriedBottle.add(mesh);
}
const depotBottle=carriedBottle.clone();
depotBottle.name='Bouteille de gaz à récupérer';
depotBottle.visible=false;
scene.add(depotBottle);
const heldBottle=carriedBottle.clone();
heldBottle.name='Bouteille de gaz · première personne';heldBottle.visible=false;scene.add(heldBottle);
const heldOffset=new T.Vector3();

const outingAt=step=>state.radio?.format==='outing'&&!state.radio.paused&&state.radio.step===step;
function depotPoint(lot){const a=lot.yaw||0;return {x:lot.x+Math.cos(a)*.9,z:lot.z-Math.sin(a)*.9};}
function finishGasAction(action){
 const result=gasHandoff(state,sectorId,action);
 if(!result)return;
 if(action==='dropoff'){
  interior.finishGasDropoff();
  setDeliveredBottle();
 }
 waypoint=null;
 save();
 toast(action==='pickup'?'Bouteille ramassée · rapporte-la près du réchaud chez Ma Flo.':
  result.pay?'Ma Flo : « À pied avec tout ça ? Garde les 300 du taxi. » · +300 FCFA':
  'Ma Flo : « Merci ! Pose-la près du réchaud. Les 300 ont payé le taxi. »');
}
function setDeliveredBottle(){
 const bottle=carriedBottle.clone();
 bottle.visible=true;
 bottle.name='Bouteille de gaz déposée';
 bottle.position.set(3.18,0,1.83);
 interior.scene.add(bottle);
}
carriedBottle.position.set(.35,.03,.02);
carriedBottle.visible=false;
function framePhone(){
 if(phoneView?.actor===avatarRoot)return;
 const side=new T.Vector3(-1,0,0).applyQuaternion(avatarRoot.quaternion);
 const forward=new T.Vector3(0,0,1).applyQuaternion(avatarRoot.quaternion);
 const target=position.clone();target.y+=avatar.g.userData.avatarHeight*.78;
 const eye=target.clone().addScaledVector(side,1.55).addScaledVector(forward,1.32);
 eye.y+=.32;
 for(let i=1;i<=12;i++){
  const p=target.clone().lerp(eye,i/12);
  if(world.blocked(p.x,p.z,.18)||world.surfaceY(p.x,p.z)>p.y-.18)return;
 }
 phoneView={actor:avatarRoot,position:camera.position.clone(),rotation:camera.quaternion.clone()};
 camera.position.copy(eye);
 camera.lookAt(target.addScaledVector(forward,.14));
}
function refreshAvatar(){playerPhone?.dispose();playerPhone=null;if(avatarRoot)scene.remove(avatarRoot);const seed=state.appearance!=null&&state.appearance!=='auto'&&Number.isFinite(Number(state.appearance))?Number(state.appearance):PROFILES[state.profileId].appearance;if(!realAssets())return;avatar=realPerson(seed,{baseOnly:state.modelId==='original',modelId:state.modelId,hero:true,role:state.profileId==='lyceen'?'child':'man',style:({'2':'blue','7':'cream','11':'green','8':'red','19':'violet','20':'grey'})[state.appearance]},realAssets().hero);avatarRoot=new T.Group();avatarRoot.add(avatar.g);avatarRoot.updateMatrixWorld(true);const box=new T.Box3().setFromObject(avatar.g);avatar.g.position.y-=box.min.y;playerPhone=avatar.modelId!=='original'?phonePose(avatarRoot):null;avatarRoot.add(carriedBottle);scene.add(avatarRoot);avatarRoot.rotation.y=yaw+Math.PI;avatarRoot.visible=false;}
let avatarFacing=0;
const footVelocity={x:0,z:0};
function updateAvatar(moved,dt){if(!avatarRoot)return;avatarRoot.position.copy(position);const target=moved&&Number.isFinite(avatarFacing)?avatarFacing:avatarRoot.rotation.y;avatarRoot.rotation.y+=Math.atan2(Math.sin(target-avatarRoot.rotation.y),Math.cos(target-avatarRoot.rotation.y))*(1-Math.exp(-dt*12));avatarRoot.visible=playing&&viewMode==='third'&&!driving;carriedBottle.visible=state.radio?.format==='outing'&&state.radio.step==='gas-return'&&!interior;moveClock+=dt;avatar.animate(moveClock,moved>.001,'walk',moved/Math.max(.001,dt));playerPhone?.step(null,dt);}
function updateView(moved,dt){const gy=position.y;updateAvatar(moved,dt);camera.rotation.set(pitch,yaw,0,'YXZ');if(viewMode==='first'&&!driving){camera.position.set(position.x,gy+1.72+(moved?Math.sin(walkTime*2)*.018:0),position.z);
 if(heldBottle.visible){
  heldOffset.set(.42,-.65+(moved?Math.sin(walkTime)*.016:0),-.76).applyQuaternion(camera.quaternion);
  heldBottle.position.copy(camera.position).add(heldOffset);heldBottle.rotation.set(0,yaw,-.14);
 }return;}
 const target=new T.Vector3(position.x,gy+(driving?1.5:1.38),position.z),back=new T.Vector3(0,0,1).applyEuler(new T.Euler(pitch,yaw,0,'YXZ')),length=driving?6.2:3.35;
 let distance=length;for(let i=.45;i<=length;i+=.30){const p=target.clone().addScaledVector(back,i);if(world.blocked(p.x,p.z,.12)||world.surfaceY(p.x,p.z)>p.y-.12){distance=Math.max(.35,i-.32);break;}}
 camera.position.copy(target).addScaledVector(back,distance);camera.position.y=Math.max(camera.position.y,world.surfaceY(camera.position.x,camera.position.z)+.40);camera.lookAt(target);
 if(distance<.8&&avatarRoot)avatarRoot.visible=false;
}
function syncLifeTime(){if(dayMode==='cycle'){dayHour=postePhoto&&sectorId===POSTE_PILOT.sector?10:state.life.minute/60;}}
function lifeCommit(message){syncLifeTime();if(Math.abs(dayHour-lastDay)>.03)applyDaylight();save();if(message)toast(message);}
function locateSite(site){if(!site)return;waypoint={name:site.name,point:[site.x,site.z]};hud();toast('Destination indiquée sur la carte.');}
function leaveInterior(){
 if(!interior)return;
 interior.dispose();interior=null;
 if(interiorReturn){({yaw,pitch}=interiorReturn);interiorReturn=null;}
 document.body.classList.remove('insideLife');input.clear();
 if(outingAt('gas-return'))hud();
}
function openInterior(kind){
 leaveInterior();
 if(kind==='poste-shop'){
  interiorReturn={yaw,pitch};
  const gasAppliance=state.radio?.format==='outing'&&['gas-return','eat'].includes(episode(state)?.step);
  interior=createPosteInterior(gasAppliance,state.radio?.opening==='home'&&state.radio?.format==='outing');
  if(gasAppliance&&state.radio.choices.gas==='returned'){interior.finishGasDropoff();setDeliveredBottle();}
  if(realAssets()){
   const vendor=realPerson(12,{role:'woman',stationary:true},realAssets().person);
   const bounds=new T.Box3().setFromObject(vendor.g);
   vendor.g.position.set(-3.1,-bounds.min.y,.65);
   vendor.g.rotation.y=Math.PI/2;
   interior.scene.add(vendor.g);
  }
 }else{
  interior=createInterior(kind,career(state.life).furnished);
  if(kind==='prediction-agency'&&outingAt('ticket-live'))interior.showMatchResult?.();
 }
 document.body.classList.add('insideLife');yaw=0;pitch=0;input.clear();
 if(outingAt('gas-return'))hud();
 toast('Déplace-toi vers les repères verts et appuie sur E.');
}
function moneyResult(r){if(r.ok){state.money=r.money;lifeCommit(r.reason||'Opération effectuée.');}else toast(r.reason||'Opération impossible.');}
function housingMenu(){const l=state.life,c=career(l);dialog('LOGEMENT','Projet de vie',`Épargne logement : ${c.homeSavings} FCFA. Mobilier : ${c.furnished?'amélioré':'de base'}.`,[['Épargner 500 FCFA',()=>moneyResult(saveForHome(l,state.money))],['Retirer l’épargne',()=>moneyResult(withdrawHome(l,state.money))],['Acheter salon et tapis · 1 500 FCFA',()=>{const r=buyFurniture(l,state.money);moneyResult(r);if(r.ok&&interior){const pos=interior.position.clone();openInterior('home');interior.position.copy(pos);}}],['Continuer']]);}
function interiorAction(station){if(!station)return;const l=state.life,id=station.id;if(id==='exit'){leaveInterior();toast('Retour dans le quartier.');return;}if(id==='record'){radio.talk();return;}if(interior.kind==='poste-shop'){
 if(episode(state)?.stop==='shop'){
  if(episode(state).step==='gas-return'){
   if(id==='gas-dropoff')finishGasAction('dropoff');else toast('Ma Flo : « Pose la bouteille au repère près du réchaud, à droite. »');
  }else if(id==='counter')radio.talk();else toast('Ma Flo t’attend au comptoir.');
  return;
 }
 if(id==='courtyard'){advancePostePilot('courtyard');toast('Cour découverte. Ressors par la boutique.');}if(id==='counter')dialog('LA BOUTIQUIÈRE','Au comptoir','Bonjour ! Le taximan de la montée cherche quelqu’un pour un service. Tu peux aussi passer par la cour, au fond de la boutique.',[['Où est le chauffeur ?',()=>{advancePostePilot('courtyard');leaveInterior();toast('Suis le point vert vers le chauffeur.');}],['Je regarde seulement']]);return;}if(id==='housing'){housingMenu();return;}if(id==='lesson'){const q=schoolExercise(l);dialog('EN CLASSE','Exercice de calcul',q.question,[...q.choices.map(n=>[String(n),()=>{const r=finishLesson(l,n);if(r.ok)lifeCommit(r.reason);else toast(r.reason);}]),['Annuler']]);return;}dialog('MAISON FAMILIALE',station.name,'Effectuer cette activité ?', [['Confirmer',()=>{const before=l.day;if(homeAction(l,id)){if(l.day!==before)walkToday=0;if(id==='uniform'||id==='sleep')refreshAvatar();lifeCommit('Activité terminée.');}else toast('Activité indisponible : vérifie les objectifs et l’heure.');}],['Annuler']]);}
function updateInterior(actions,dt){yaw-=actions.lookX*dt*2.2;pitch=Math.max(-.8,Math.min(.8,pitch-actions.lookY*dt*1.6));if(input.keys.has('ArrowLeft'))yaw+=dt*1.5;if(input.keys.has('ArrowRight'))yaw-=dt*1.5;const p=interior.position,dx=(actions.moveX*Math.cos(yaw)-actions.moveY*Math.sin(yaw))*2.65*dt,dz=(-actions.moveY*Math.cos(yaw)-actions.moveX*Math.sin(yaw))*2.65*dt;if(!interior.blocked(p.x+dx,p.z))p.x+=dx;if(!interior.blocked(p.x,p.z+dz))p.z+=dz;const n=interior.nearest();$('interaction').hidden=!n;$('interaction').textContent=n?'E / A · '+n.name:'';if(actions.interactPressed&&n)interiorAction(n);}
function offerTaxi(person){const l=state.life,c=career(l);if(c.ride){toast('Une course est déjà en cours.');return;}const choices=hubs.filter(h=>Math.hypot(h.x-position.x,h.z-position.z)>80).sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z));const d=choices[0];if(!d){toast('Aucune destination disponible dans ce secteur.');return;}const distance=Math.hypot(d.x-position.x,d.z-position.z),base=Math.max(200,Math.round(distance*.7/50)*50);dialog('COURSE DE TAXI',person,`Je vais vers ${d.name}. On s’entend sur le prix ?`,[[base+' FCFA',()=>accept(base)],[String(base+50)+' FCFA · négocier',()=>accept(base+50)],['Annuler']]);function accept(fare){if(fare>base&&(l.day+person.length)%3===0){toast('Le client trouve le tarif trop élevé.');return;}if(offerFare(l,sectorId,person,d,distance,fare)){locateSite(d);lifeCommit('Passager réservé. Monte dans un véhicule et rejoins la destination.');}else toast('Course indisponible. Vérifie le carburant et l’état du véhicule.');}}
function taxiMenu(){const l=state.life,c=career(l);if(Math.abs(driveSpeed)>.4){toast('Arrête le véhicule.');return;}const r=c.ride;dialog('TAXI','Service de transport',`Carburant : ${c.fuel.toFixed(2)} L · état : ${Math.round(c.condition)} %\n${r?'Passager réservé : '+r.passenger+' → '+r.destination.name:'Aucune course en cours.'}`, [...(r?[['Terminer la course',()=>{const result=finishFare(l,sectorId,position.x,position.z,state.money);if(result.ok)waypoint=null;moneyResult(result);}],['Annuler la course',()=>{delete c.ride;waypoint=null;lifeCommit('Course annulée.');}]]:[]),['Descendre du véhicule',exitVehicle],['Continuer']]);}
function lifeInteract(site){const l=state.life;if(site.kind==='home'){openInterior('home');return;}
 if(site.kind==='school'||site.kind==='institute'){openInterior('school');return;}
 if(site.kind==='garage'){const c=career(l);dialog('SERVICE AUTOMOBILE',site.name,`Carburant ${c.fuel.toFixed(2)} L · état ${Math.round(c.condition)} %. Tarifs fictifs.`,[['Faire le plein (jusqu’à 5 L)',()=>moneyResult(vehicleService(l,state.money,'fuel'))],['Réparer',()=>moneyResult(vehicleService(l,state.money,'repair'))],['Continuer']]);return;}
 if(site.kind==='shop'){if(!shopOpen(site.type,l.minute)){dialog('COMMERCE DU QUARTIER',site.name,'Le commerce est fermé à cette heure. Reviens plus tard.',[['Continuer']]);return;}const items=({grill:['fish','water'],plantain:['plantain','water'],mobile:['biscuit','credit','water'],breakfast:['snack','water'],food:['fruit','water']})[site.type]||[];dialog('COMMERCE DU QUARTIER',site.name,items.length?'Bonjour ! Que souhaites-tu prendre ? Tarifs fictifs pour le prototype.':'Bonjour ! Une activité du quartier. Les services de ce commerce seront développés ensuite.',[...items.filter(id=>GOODS[id].satiety).map(id=>['Emporter '+GOODS[id].name+' · '+GOODS[id].price+' FCFA',()=>moneyResult(packGood(l,state.money,id))]),...items.map(id=>[GOODS[id].name+' · '+GOODS[id].price+' FCFA',()=>{const result=buyGood(l,state.money,id);if(result.ok){state.money=result.money;lifeCommit(result.reason);}else toast(result.reason);}]),...(['actif','commercant'].includes(l.profile)?[['Travailler 2 heures',()=>moneyResult(workShift(l,state.money))]]:[]),['Saluer le commerçant',()=>{if(greet(l,sectorId+':'+site.id))lifeCommit('Bonjour ! Bonne journée.');else toast('Vous vous êtes déjà salués aujourd’hui.');}],['Continuer']]);return;}
 if(site.kind==='person'){dialog('RENCONTRE',site.personName+' · '+socialStatus(l,sectorId+':'+site.id),({school:'Massa, le prof est déjà en classe, je dois speed !',work:'On se voit après, je file au work.',meal:'Bonjour ! Je cherche de quoi manger.',shopping:'Bonjour ! Je fais quelques courses.',homeward:'Bonsoir ! Je rentre au quartier.'})[site.activity]||'Bonjour, comment ça va ?',[...(episode(state)?[['Demander des nouvelles de '+episode(state).person,()=>askAround(site.personName)]]:[]),...(l.socialContacts?.[sectorId+':'+site.id]?.meetings>=2?[['Passer un moment ensemble · 30 min',()=>{if(socialVisit(l,sectorId+':'+site.id))lifeCommit('Un bon moment partagé.');else toast('Activité indisponible aujourd’hui.');}]]:[]),...(l.profile==='chauffeur'?[['Proposer une course',()=>offerTaxi(site.personName)]]:[]),['Saluer et discuter',()=>{if(greet(l,sectorId+':'+site.id,site.personName))lifeCommit(site.personName+' · '+socialStatus(l,sectorId+':'+site.id));else toast('Vous vous êtes déjà parlé aujourd’hui.');}],['Continuer']]);}
 if(site.kind==='vehicle'){enterVehicle(site.vehicle);}
}
function careerSummary(l){const c=career(l);return `Cours : ${c.schoolScore}/${c.schoolAnswers} bonnes réponses · Courses taxi : ${c.trips} · Revenus taxi : ${c.revenue} FCFA · Dépenses taxi : ${c.expenses} FCFA · Jours travaillés : ${c.workDays} · Épargne : ${c.homeSavings} FCFA\nAchats cumulés : ${Object.entries(l.items).map(([k,v])=>(GOODS[k]?.name||k)+' × '+v).join(', ')||'vide'}`;}
function showLifeJournal(){const l=state.life,p=PROFILES[l.profile],c=career(l),summary=p.tasks.map(k=>(l.done.includes(k)?'✓ ':'○ ')+TASK_LABELS[k]).join(' · ');const sites=lifeSites.filter(s=>s.kind==='home'||(s.kind==='garage'&&l.profile==='chauffeur')||(s.kind==='school'&&l.profile==='lyceen')||(s.kind==='institute'&&l.profile==='etudiant'));dialog('JOURNAL DE VIE',p.name,p.goal+'\n'+summary+'\nÉnergie '+Math.round(l.energy)+' · Satiété '+Math.round(l.satiety)+' · Hygiène '+Math.round(l.hygiene)+' · Moral '+Math.round(l.mood)+'\nÉtudes : '+l.studies+' · journées complètes : '+l.completedDays+'\n'+careerSummary(l),[...(c.ride?[['Indiquer la destination taxi',()=>{setOverlay(null);locateSite(c.ride.destination);}],['Annuler la réservation taxi',()=>{delete c.ride;waypoint=null;lifeCommit('Course annulée.');}]]:[]),...Object.entries(c.bag||{}).filter(([id,n])=>GOODS[id]&&n>0).map(([id,n])=>['Consommer : '+GOODS[id].name+' × '+n,()=>{if(consumeGood(l,id))lifeCommit('Produit consommé.');}]),...sites.map(s=>['Indiquer : '+s.name,()=>{setOverlay(null);locateSite(s);}]),['Continuer']],'pausePanel');}
function advancePostePilot(action){
 if(!postePilot)return;
 const step=nextPilotStep(postePilot.step,action);
 if(step===postePilot.step)return;
 postePilot.step=step;state.postePilotStep=step;save();
}
const radio=radioDirector({
 format:'outing',stateOf:()=>state,sectorOf:()=>sectorId,dialog,save,toast,ambience,
 afterStep(e,result){
  waypoint=null;
  if(e.step==='counter'){advancePostePilot('courtyard');leaveInterior();}
  if((e.step==='shift'||e.step==='eat'||e.step==='ticket-live'||(e.step==='ticket'&&episode(state)?.step!=='ticket-live'))&&episode(state)?.stop!=='shop')leaveInterior();
  if(e.step==='ticket'&&episode(state)?.step==='ticket-live')interior?.showMatchResult?.();
  if(e.step==='shift'&&state.radio.choices.gasTransport==='taxi'){
   const at=rideArrival(postePilot?.taxi,(x,z)=>available(currentStage,{x,z},false,0)&&!world.roadSurfaceAt(x,z));
   if(at){
    position.set(at.x,world.surfaceY(at.x,at.z),at.z);yaw=at.yaw;
    advanceLife(state.life,7,.5);syncLifeTime();updateView(0,0);updateNear();
    ambience.tripCue('taxi');
   }else{
    state.radio.choices.gasTransport='walk';
    toast('Pas de dépose libre. Tu gardes la monnaie du taxi si tu fais le trajet à pied.');
   }
  }
  if(e.step==='driver')advancePostePilot('hail');
  if(e.step==='sponsor'||e.step==='live')leaveInterior();
  if(result.ending)markTask(state.life,'service');
 }
});
function mission(){return episode(state)||activeStory(state);}
function cityContact(){
 const e=episode(state);
 if(e){
  if(siteFor(e)!==sectorId)return null;
  if(localKiosk())return localKiosk();
  if(e.stop&&postePilot)return postePilot[e.stop];
  return hubs.find(h=>h.person===e.person)||hubs[0]||null;
 }
 const story=activeStory(state);
 return story&&destination(story)===sectorId?hubs.find(h=>h.person==='Nadine')||hubs[0]:null;
}
function cityTrail(){
 const story=mission();
 if(!story)return null;
 // If the player is still in the previous district, guide them back to
 // the central junction before showing the next destination.
 return trailFor(story,departures,currentStage?.forks||[])||
  (sectorId!=='poste-centrale'?northRoute:null);
}
$('radioJournal').onclick=()=>{
 if(!state.radio){
  if(state.active||activeStory(state)||neighborhoodRun||career(state.life).ride){toast('Termine le service en cours.');return;}
  if(!postePilot){toast('Reviens à la Poste centrale.');return;}
  waypoint=null;radio.start();return;
 }
 if(state.radio.paused&&(neighborhoodRun||career(state.life).ride)){toast('Termine ton trajet.');return;}
 waypoint=null;radio.journal();
};
const recordingRoom=e=>e?.step==='sponsor'?'recording-studio':e?.step==='live'?'recording-yard':['ticket','ticket-live'].includes(e?.step)?'prediction-agency':null;
let passengerTrip=false;
const passengerAvailable=()=>!passengerTrip&&!driving&&!interior&&!photoActive()&&!state.active&&!neighborhoodRun&&!career(state.life).ride;
function phoneMenu(returnTarget=null){
 if(!playing||passengerTrip||photoActive())return;
 if(openingPending(state.radio)){radio.opening();return;}
 const list=combis(state.radio);
 const next=episode(state);
 const routeRides=next?rideOffers(sectorId,siteFor(next),state.money):[];
 const rides=passengerAvailable()?routeRides:[];
 dialog('TÉLÉPHONE','Les combis',list.length?'Un coup de fil, un indice. Le reste, c’est à toi de le jouer.':'Va d’abord parler à Ma Flo à la Poste centrale.',[
  ...list.slice().reverse().map(name=>['Appeler '+name,()=>{
   const hint=state.radio?.format==='outing'?(outingPhoneHint(state.radio,name,routeRides)||weddingHint({...state.radio,format:'wedding'},name)):state.radio?.format==='wedding'?weddingHint(state.radio,name):combiHint(state.radio,name);
   if(hint)dialog(name+' · au téléphone','Appel en cours',hint,[
    ...(state.radio?.format==='outing'&&state.radio.step==='match'&&rides.length?[['Voir les transports',()=>rideMenu(returnTarget)]]:[]),
    ['Revenir au téléphone',()=>phoneMenu(returnTarget)],['Raccrocher']
   ],returnTarget);
  }]),
  ...(rides.length?[['Trouver un taxi ou une moto',()=>rideMenu(returnTarget)]]:[]),
  ['Fermer']
 ],returnTarget);
}
function rideMenu(returnTarget){
 const next=episode(state);
 if(!next||!passengerAvailable())return;
 if(firstRoute()&&!atPickup()){setOverlay(null);locateSite(postePilot.pickup);return;}
 const rides=rideOffers(sectorId,siteFor(next),state.money);
 const choices=rides.filter(o=>o.affordable).map(o=>[o.name+' · '+o.price+' FCFA',()=>void takePassengerTrip(o,returnTarget)]);
 const note=rides.filter(o=>!o.affordable).map(o=>o.name+' : '+o.price+' FCFA, solde insuffisant.').join(' ');
 dialog('TRANSPORT','Rejoindre '+next.district,'Annonce le quartier au chauffeur. Tu peux aussi continuer à pied gratuitement. '+note,[
  ...choices,['Continuer à pied'],['Revenir au téléphone',()=>phoneMenu(returnTarget)]
 ],returnTarget);
}
$('combiPhone').onclick=()=>phoneMenu('pausePanel');
$('openingPhone').onclick=()=>phoneMenu();
function campaignTitle(format){return format==='outing'?OUTING_TITLE:format==='wedding'?WEDDING_TITLE:format==='comedy'?COMEDY_TITLE:'Le son de la Poste';}
function archivedCampaigns(){
 const archives=[...(Array.isArray(state.radioArchive)?state.radioArchive:[]),state.previousRadio].filter(a=>a&&typeof a.step==='string');
 return [...new Map(archives.map(a=>[a.format,a])).values()];
}
$('comedyPilot').onclick=()=>{
 if(!postePilot||!state.radio||!passengerAvailable()||Number.isInteger(state.cityErrand))return;
 const archive=archivedCampaigns();
 function changeTo(campaign){
  state.radioArchive=archive.filter(a=>a.format!==campaign?.format).concat(state.radio);
  delete state.previousRadio;
  if(campaign)state.radio=campaign;else delete state.radio;
  waypoint=null;
  if(campaign){save();radio.journal();}else radio.start();
 }
 const choices=archive.filter(a=>a.format!==state.radio.format).map(a=>['Reprendre « '+campaignTitle(a.format)+' »',()=>changeTo(a)]);
 if(state.radio.format!=='outing'&&!archive.some(a=>a.format==='outing'))choices.unshift(['Commencer « '+OUTING_TITLE+' »',()=>changeTo(null)]);
 dialog('MISSIONS','Changer d’histoire ?', 'Tu gardes ton argent et la progression de chaque histoire.',[...choices,['Annuler']],'pausePanel');
};
function askAround(name){
 const e=episode(state);
 if(state.radio?.format==='wedding'||state.radio?.format==='outing'){
  if(!e)return;
  dialog(name,campaignTitle(state.radio.format),(siteFor(e)===sectorId?'C’est dans ce quartier. ':'Ce n’est pas juste à côté. ')+(outingObjective(e.step)||weddingObjective(e.step)),[['Merci !']]);return;
 }
 const same=siteFor(e)===sectorId;
 const hint=same?e.stop==='shop'?'Ma Flo ? Elle est dans la boutique, au comptoir.':e.stop?'Jo est garé là-haut, vers la Cathédrale.':e.person+' est dans le coin. Check le point vert sur ta carte.':
  cityTrail()?.axis===e.axis?'Tu vas à '+e.district+' ? Suis les flèches vertes, tu vas tomber sur '+e.person+'.':
  'Il faut d’abord redescendre vers la Poste centrale. Suis les flèches.';
 const line=state.radio.choices.credit==='names'?'Madeleine m’a call. Elle dit que tu es quelqu’un de parole. ':'';
 dialog(name,'Le son de la Poste',line+hint,[['Merci, asso !']]);
}
function offerCityStory(){
 if(mission()){toast('Ta mission est déjà indiquée sur la carte.');return;}
 if(state.active||neighborhoodRun||career(state.life).ride){toast('Termine ta mission en cours avant de repartir.');return;}
 const index=stories[state.cityProgress]?state.cityProgress:0,story=stories[index];
 dialog('CHAUFFEUR',story.title,story.offer,[
  ['D’accord, j’y vais',()=>{
   state.cityErrand=index;waypoint=null;
   if(postePilot?.step==='taxi')advancePostePilot('hail');
   save();toast('Suis le trait vert sur la carte.');
  }],
  ['Je vais d’abord faire un tour',()=>{if(postePilot?.step==='taxi')advancePostePilot('hail');}]
 ]);
}
function finishCityStory(hub){
 const story=activeStory(state);
 function settle(share){
  const result=resolveErrand(state,sectorId,share);
  if(!result)return;
  markTask(state.life,'service');save();
  toast('+'+result.reward+' FCFA · Respect +'+result.respect);
 }
 dialog(hub.person,story.title,story.response,[
  [story.paid+' · '+story.reward+' FCFA',()=>settle(false)],
  [story.community+' · Respect +3',()=>settle(true)],
  ['Je vais réfléchir']
 ]);
}
function talkPostePilot(){
 if(localKiosk()){openInterior('prediction-agency');return;}
 if(atPickup()){rideMenu(null);return;}
 const e=episode(state);
 if(e?.stop){if(e.stop==='shop')openInterior('poste-shop');else if(e.step==='gas-pickup')finishGasAction('pickup');else radio.talk();return;}
 if(postePilot.step==='shop'&&!activeStory(state)){openInterior('poste-shop');return;}
 offerCityStory();
}
const firstRoute=()=>state.radio?.opening==='home'&&outingAt('match')&&sectorId==='poste-centrale'&&postePilot?.pickup;
const localKiosk=()=>state.radio?.opening==='home'&&(outingAt('ticket')||outingAt('ticket-live'))&&postePilot?.kiosk;
const atPickup=()=>firstRoute()&&Math.hypot(position.x-postePilot.pickup.x,position.z-postePilot.pickup.z)<3.1;
function pilotStop(){
 if(!postePilot||activeStory(state)||state.radio?.paused||openingPending(state.radio))return null;
 const e=episode(state);
 if(e)return localKiosk()||firstRoute()||(e.stop?postePilot[e.stop]:null);
 return postePilot.step==='shop'?postePilot.shop:postePilot.taxi;
}
$('cancelErrand').onclick=()=>{
 dialog('EN VILLE','Arrêter la mission ?','Tu pourras la reprendre auprès du chauffeur à la Poste centrale.',[
  ['Garder la mission'],['Arrêter ici',()=>{state.cityErrand=null;save();}]
 ],'pausePanel');
};


let ringCount=0,previousOpening=null;
setInterval(()=>{
 const stage=state.radio?.opening;
 if(previousOpening!==stage){ringCount=0;previousOpening=stage;}
 if(!playing||document.hidden||photoActive()||!openingPending(state.radio))return;
 if(stage==='call'&&ringCount<5&&(!overlay||overlay==='dialogPanel'&&$('dialogPanel').dataset.phone==='call')){
  ambience.phoneSignal(true);ringCount++;
 }
},2400);
function syncOpeningPhone(){
 const b=$('openingPhone'),active=playing&&!overlay&&!photoActive()&&openingPending(state.radio);
 b.hidden=!active;
 if(active){
  const stage=state.radio.opening;
  const label=stage==='call'?'☎  Tante Flo appelle':stage==='notification'?'Junior · Asso, tu es déjà à la Poste ?':'Les combis · ouvrir la discussion';
  if(b.textContent!==label)b.textContent=label;
  b.dataset.stage=stage;
 }
}
function hud(){
 updateLifeHud();
 const story=mission();
 syncOpeningPhone();
 $('radioJournal').hidden=!state.radio&&sectorId!=='poste-centrale';
 const switchButton=$('comedyPilot');
 switchButton.hidden=!postePilot||!state.radio||(state.radio.format==='outing'&&!archivedCampaigns().length)||!!state.active||!!activeStory(state);
 switchButton.textContent=state.radio?.format==='outing'?'Changer d’histoire':'Essayer « '+OUTING_TITLE+' »';
 const campaign=campaignTitle(state.radio?state.radio.format:'outing');
 $('radioJournal').textContent=state.radio?.ending?'Réécouter le final':(state.radio?'Carnet · ':'Commencer ')+campaign;
 const task=$('cityTask');
 task.textContent=state.active?.title||waypoint?.name||(story?(cityContact()?(outingAt('gas-pickup')?'Ramasse la bouteille':outingAt('gas-return')?(interior?.kind==='poste-shop'?'Dépose-la près du réchaud':'Ramène la bouteille chez Ma Flo'):'Retrouve '+cityContact().person):cityTrail()?'→ '+story.district:'Retour à la Poste'):state.radio?.paused?'':PILOT_STEPS[postePilot?.step]?.name||'');
 task.hidden=!task.textContent;
 $('cancelErrand').hidden=!activeStory(state);
 const pilot=!story&&!openingPending(state.radio)&&!state.radio?.paused&&!state.active&&!waypoint&&PILOT_STEPS[postePilot?.step];
 $('mission').hidden=!state.active&&!waypoint&&!pilot;
 $('balance').textContent=state.money.toLocaleString('fr-FR')+' FCFA';
 $('respect').textContent='Respect · '+state.respect;
 $('distance').textContent='';
 if(openingPending(state.radio)){task.hidden=true;return;}
 if(story&&!state.active&&!waypoint){
  const contact=cityContact();
  $('mission').hidden=false;
  $('missionType').textContent=story.district;
  $('missionTitle').textContent=story.title;
  if(state.radio?.format==='wedding'||state.radio?.format==='outing'){
   const item=weddingItem(story.step)||outingItem(state.radio);
   const route=contact?'':firstRoute()?' Hèle un taxi au repère vert ou suis la route à pied.':cityTrail()&&cityTrail().axis!==story.axis?' Reviens d’abord à la Poste.': ' Suis le trait vert sur la carte.';
   const objective=state.radio?.opening==='home'&&story.step==='eat'?'Prends les croissants que ta tante te propose.':outingObjective(story.step)||weddingObjective(story.step);
   $('missionBody').textContent=objective+route+(item?' Dans ton sac : '+item+'.':'');
   return;
  }
  $('missionBody').textContent=contact&&story.step==='counter'?'Entre dans la boutique et rejoins le comptoir.':contact&&recordingRoom(story)?(story.step==='sponsor'?'Entre au studio au point vert.':'Entre dans la cour au point vert.'):contact?'Retrouve '+contact.person+' au point vert.':
   cityTrail()&&cityTrail().axis!==story.axis?'Suis le trait vert pour revenir à la Poste centrale.':cityTrail()?'Suis le trait vert vers '+story.district+'.':'Reviens vers la Poste centrale pour retrouver le trajet.';
  return;
 }
 const m=state.active,isStory=Number.isInteger(m?.story);
 $('missionType').textContent=m?(isStory?'CHAPITRE EN COURS':'SERVICE EN COURS'):'REPÈRE SUR LA CARTE';
 $('missionTitle').textContent=m?m.title:(waypoint?.name||'La ville est à toi.');
 if(pilot){$('missionType').textContent='PREMIERS PAS';$('missionTitle').textContent=pilot.name;$('missionBody').textContent=pilot.hint;return;}
 $('missionBody').textContent=m?`Rejoins ${hubs[m.to]?.name||'le point indiqué'} pour ${isStory?'poursuivre ton aventure':'terminer le service'}.`:(waypoint?'Suis le repère vert sur la carte.':`${state.completed} service${state.completed>1?'s':''} rendu${state.completed>1?'s':''} · ${state.visited.length} lieux découverts.`);
}

const STORY_CHAPTERS=[
 {title:'Un nouveau départ',offer:'Tu viens de prendre tes marques ? Va discuter avec les habitants. Demande à ton interlocuteur comment trouver une activité dans le quartier.',question:'Tu cherches du travail ou tu veux d’abord connaître les gens ?',choices:[['Découvrir les habitants',300,3],['Chercher une activité',500,1]]},
 {title:'La débrouillardise',offer:'Une commerçante cherche quelqu’un pour l’aider à organiser sa journée. Va la rencontrer et propose une solution.',question:'On a beaucoup de clients. Comment voudrais-tu nous aider ?',choices:[['Organiser la file et accueillir les clients',650,2],['Proposer de tenir les comptes',800,1]]},
 {title:'La vie du marché',offer:'Les prix ont augmenté. Les commerçants cherchent des solutions pour garder leurs clients. Va écouter leurs préoccupations.',question:'Que proposes-tu pour faciliter les achats des familles ?',choices:[['Proposer des portions adaptées aux budgets',600,3],['Négocier un achat groupé',850,1]]},
 {title:'Le quartier s’organise',offer:'Les voisins veulent organiser une journée de nettoyage. Va discuter avec le comité du quartier.',question:'Comment mobiliser les habitants ?',choices:[['Organiser des équipes de volontaires',300,5],['Proposer une collecte pour le matériel',450,3]]},
 {title:'Une soirée au quartier',offer:'Les habitants préparent une soirée conviviale. Il faut décider comment organiser les activités.',question:'Quel programme proposes-tu ?',choices:[['Animations musicales et danse',600,3],['Jeux et activités pour les familles',500,4]]},
 {title:'Construire son avenir',offer:'Tu connais maintenant plusieurs habitants. Va discuter d’une nouvelle activité pour gagner ta vie.',question:'Quelle initiative aimerais-tu développer ?',choices:[['Un service de proximité pour les habitants',1000,3],['Une activité commerciale indépendante',1300,1]]}
];
// Each chapter requires a short playable decision challenge before its final choice.
const STORY_CHALLENGES=[
 {prompt:'Nadine t’indique deux possibilités. Le marché est ouvert maintenant, mais les boutiques ferment bientôt. Où aller pour rencontrer le plus de commerçants ?',answers:['Au marché','Attendre la fermeture des boutiques'],correct:0,feedback:'Le marché est le meilleur endroit pour commencer à créer ton réseau.'},
 {prompt:'Une cliente achète des tomates à 350 FCFA et du plantain à 250 FCFA. Elle te donne 1 000 FCFA. Combien dois-tu lui rendre ?',answers:['300 FCFA','400 FCFA','500 FCFA'],correct:1,feedback:'Bien joué : 1 000 − 600 = 400 FCFA.'},
 {prompt:'Tu as 1 000 FCFA. Trois lots coûtent 350 FCFA chacun. Le vendeur propose les trois à 900 FCFA. Quelle offre respecte ton budget ?',answers:['Trois lots au prix normal','Les trois lots à 900 FCFA'],correct:1,feedback:'L’achat groupé te laisse 100 FCFA.'},
 {prompt:'Une rue est encombrée de déchets. Quel est le premier geste utile ?',answers:['Les pousser dans le caniveau','Organiser un point de collecte et prévenir les voisins'],correct:1,feedback:'Une collecte organisée protège le quartier et ses caniveaux.'},
 {prompt:'Tu disposes de 1 500 FCFA pour la fête. La sonorisation coûte 900 FCFA et les jeux 500 FCFA. Peux-tu financer les deux ?',answers:['Oui, il restera 100 FCFA','Non, il manque 100 FCFA'],correct:0,feedback:'Le programme coûte 1 400 FCFA.'},
 {prompt:'Ton activité rapporte 2 000 FCFA. Les dépenses sont de 1 200 FCFA. Quel est ton bénéfice ?',answers:['800 FCFA','1 200 FCFA','2 000 FCFA'],correct:0,feedback:'Tu disposes de 800 FCFA avant les autres dépenses éventuelles.'}
];
function resolveStory(hub,chapter){
 const active=state.active,challenge=STORY_CHALLENGES[active.story];
 const finalChoice=()=>dialog(hub.person,chapter.title,chapter.question,chapter.choices.map(([label,reward,respect])=>[label,()=>{if(state.active!==active)return;state.storyChapter=active.story+1;complete(reward,respect);toast('Chapitre terminé · parle à un habitant pour poursuivre.');}]));
 if(!challenge||active.challengeDone){finalChoice();return;}
 dialog(hub.person,'À toi de jouer',challenge.prompt,challenge.answers.map((answer,i)=>[answer,()=>{if(state.active!==active)return;if(i!==challenge.correct){dialog(hub.person,'Essaie encore','Regarde bien les informations avant de choisir.',[['Réessayer',()=>resolveStory(hub,chapter)],['Plus tard']]);return;}active.challengeDone=true;save();dialog(hub.person,'Bien joué !',challenge.feedback,[['Continuer',finalChoice]]);}]));
}
function showComedy(hub){const comic=comedyFor(hub.person);if(!comic)return;dialog(hub.person,comic.title,comic.setup,comic.choices.map(([choice,reply])=>[choice,()=>{const fresh=rewardComedy(state,sectorId,comic.id,state.life.day);if(fresh){state.life.mood=Math.min(100,state.life.mood+5);save();}dialog(hub.person,comic.title,reply+(fresh?' · Moral +5, respect +1':''),[['Continuer']]);}]));}
function startMarket(hub){if(state.marketDays?.[sectorId]===state.life.day){dialog(hub.person,'Stand du marché','Tu as déjà travaillé au stand aujourd’hui. Reviens demain.',[['Continuer']]);return;}let game=newMarketGame();const day=state.life.day;function next(){const round=MARKET_ROUNDS[game.index];if(!round){const result=finishMarket(state,sectorId,day,game);if(result)save();dialog(hub.person,'Bilan du stand',result?result.correct+'/3 clients servis correctement · ventes '+result.revenue+' FCFA · rémunération '+result.reward+' FCFA.':'Activité déjà comptabilisée.',[['Continuer']]);return;}dialog(hub.person,'Client '+(game.index+1)+'/3',round.customer+' demande '+round.order+'. Prix total : '+round.total+' FCFA. Paiement : '+round.payment+' FCFA. Quelle monnaie rendre ?',round.options.map(change=>[change+' FCFA',()=>{game=serveMarketCustomer(game,change);dialog(hub.person,game.lastCorrect?'Client satisfait':'Erreur de caisse','Monnaie exacte : '+(round.payment-round.total)+' FCFA.',[['Client suivant',next]]);}]).concat([['Quitter le stand']]));}dialog(hub.person,'Tenir le stand','Sers trois clients. Tu gagnes 150 FCFA par transaction correcte, une fois par jour dans ce quartier.',[['Commencer',next],['Plus tard']]);}
let neighborhoodRun=null,walkMarker=null,walkNear=false;
function clearNeighborhoodWalk(){if(walkMarker){scene.remove(walkMarker);walkMarker.geometry.dispose();walkMarker.material.dispose();}walkMarker=null;neighborhoodRun=null;walkNear=false;}
function showWalkCheckpoint(){if(walkMarker){scene.remove(walkMarker);walkMarker.geometry.dispose();walkMarker.material.dispose();}const p=neighborhoodRun.points[neighborhoodRun.index];if(!p){walkMarker=null;return;}walkMarker=new T.Mesh(new T.TorusGeometry(1.1,.08,8,32),new T.MeshBasicMaterial({color:'#86e5b3'}));walkMarker.rotation.x=-Math.PI/2;walkMarker.position.set(p.x,world.surfaceY(p.x,p.z)+.1,p.z);scene.add(walkMarker);waypoint={name:'Parcours du quartier '+(neighborhoodRun.index+1)+'/3',point:[p.x,p.z]};hud();}
function startNeighborhoodWalk(hub){if(neighborhoodRun){dialog(hub.person,'Parcours en cours','Termine le parcours indiqué sur la carte.',[['Continuer'],['Annuler le parcours',()=>{clearNeighborhoodWalk();waypoint=null;hud();}]]);return;}if(state.walkRewardDays?.[sectorId]===state.life.day){dialog(hub.person,'Parcours du quartier','Tu as déjà terminé le parcours aujourd’hui.',[['Continuer']]);return;}const candidates=[];for(const r of world.roadSegments){const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz);if(len<5)continue;for(const t of [.25,.5,.75])for(const side of [-1,1]){const off=r.width/2+.65;candidates.push({x:r.a[0]+dx*t-dz/len*off*side,z:r.a[1]+dz*t+dx/len*off*side});}}const points=planWalk(hub,candidates,p=>Math.abs(p.x)<620&&Math.abs(p.z)<620&&!world.blocked(p.x,p.z,.65)&&!world.roadSurfaceAt(p.x,p.z)&&!streetLife?.blocked(p.x,p.z,.65)&&!residents?.blocked(p.x,p.z));if(!points){dialog(hub.person,'Parcours indisponible','Je n’ai pas trouvé trois points sûrs dans ce secteur.',[['Continuer']]);return;}dialog(hub.person,'Parcours du quartier','Rejoins les trois repères verts à pied. Appuie sur E / A à chaque étape. Récompense : 300 FCFA et 2 points de respect.',[['Démarrer',()=>{neighborhoodRun={points,index:0,day:state.life.day};showWalkCheckpoint();}],['Plus tard']]);}
function walkInteraction(){if(!neighborhoodRun||!reachCheckpoint(neighborhoodRun,position.x,position.z))return; if(neighborhoodRun.index===3){const rewarded=rewardWalk(state,sectorId,neighborhoodRun.day,neighborhoodRun);clearNeighborhoodWalk();waypoint=null;save();toast(rewarded?'Parcours terminé · +300 FCFA · respect +2':'Parcours terminé');}else{showWalkCheckpoint();toast('Étape validée · rejoins le prochain repère.');}}
function offerStory(hub){
 const index=Number.isInteger(state.storyChapter)?Math.max(0,state.storyChapter):0;
 if(index>=STORY_CHAPTERS.length){dialog(hub.person,'La vie continue','Tu as fait du chemin depuis ton arrivée. Continue à découvrir les commerces et à rencontrer les habitants.',[...(comedyFor(hub.person)?[['Écouter une histoire drôle',()=>showComedy(hub)]]:[]),...(hub.person==='Mado'?[['Tenir le stand du marché',()=>startMarket(hub)]]:[]),...(hub.person==='Patrick'?[['Faire le parcours du quartier',()=>startNeighborhoodWalk(hub)]]:[]),['Continuer']]);return;}
 const comic=comedyFor(hub.person);const chapter=STORY_CHAPTERS[index],dest=hubs.filter(h=>h.id!==hub.id).sort((a,b)=>Math.hypot(a.x-hub.x,a.z-hub.z)-Math.hypot(b.x-hub.x,b.z-hub.z))[0];if(!dest)return;
 dialog(hub.person,chapter.title,chapter.offer+' Rencontre '+dest.person+'.',[['Commencer',()=>{state.active={from:hub.id,to:dest.id,reward:0,title:chapter.title,story:index};save();toast('Objectif indiqué sur la carte.');}],...(comic?[['Écouter une histoire drôle',()=>showComedy(hub)]]:[]),...(hub.person==='Mado'?[['Tenir le stand du marché',()=>startMarket(hub)]]:[]),...(hub.person==='Patrick'?[['Faire le parcours du quartier',()=>startNeighborhoodWalk(hub)]]:[]),['Plus tard']]);
}
function crossTunnel(portal){
 const exit=tunnelExit(portal,!!driving,world,(x,z)=>streetLife?.blocked(x,z,.5)||residents?.blocked(x,z));
 if(!exit){toast('La sortie est occupée. Patiente un instant.');return;}
 const {x,z}=exit;
 yaw=exit.yaw;driveSpeed=0;
 position.set(x,world.surfaceY(x,z)+(driving?.025:0),z);
 if(driving){driving.position.copy(position);driving.rotation.set(0,yaw+Math.PI/2,0);}
 else avatarFacing=yaw+Math.PI;
 toast('Rue Albert Ateba Ebé · Sortie du tunnel');
 updateNear();
}
function interact(){
 const portal=tunnelAt(sectorId,currentSector.origin,position);
 if(playing&&!overlay&&portal&&(!driving||Math.abs(driveSpeed)<.5)){crossTunnel(portal);return;}
 if(!playing||overlay)return;if(posteNear&&!driving){talkPostePilot();return;}if(!driving&&walkNear&&neighborhoodRun){walkInteraction();return;}if(driving){if(state.profileId==='chauffeur'&&!driving.userData.bike)taxiMenu();else exitVehicle();return;}
 if(near&&near===cityContact()&&!state.active){const e=episode(state);if(e){const room=recordingRoom(e);if(room)openInterior(room);else radio.talk();}else finishCityStory(near);return;}
 if(nearLife&&!(near&&state.active?.to===near.id)){lifeInteract(nearLife);return;}if(!near)return;
 const hub=near;
 if(state.active){
  if(state.active.to===hub.id){
   const chapter=STORY_CHAPTERS[state.active.story];
   if(chapter){resolveStory(hub,chapter);}
   else{const reward=state.active.reward;dialog(hub.person,'Service terminé','Merci pour ton aide. Nous apprécions ton engagement dans le quartier.',[[`Prendre ${reward.toLocaleString('fr-FR')} FCFA`,()=>complete(reward,1)],['Renoncer à la rémunération',()=>complete(0,2)]]);}
  }else dialog(hub.person,'On se retrouve après',`Ton objectif actuel est de rencontrer ${hubs[state.active.to]?.person||'le prochain habitant'}.`,[['Continuer'],['Abandonner cette mission',()=>{state.active=null;save();}]]);
  return;
 }
 if(episode(state)){askAround(hub.person);return;}
 const reply=!activeStory(state)&&reaction(state,sectorId,hub.person);
 if(reply){
  (state.radio.heard??={})[hub.person]=true;save();
  dialog(hub.person,state.radio.ending,reply,[['On est ensemble !'],['Les nouvelles du quartier ?',()=>offerStory(hub)]]);return;
 }
 if(activeStory(state)){dialog(hub.person,'Un renseignement ?',cityTrail()?'Suis le trait vert sur la carte. Tu vas trouver Nadine.':'Repars vers la Poste centrale, tu vas retrouver ton chemin.',[['Merci !']]);return;}
 if(sectorId==='poste-centrale'&&postePilot?.step==='done'){
  dialog(hub.person,'Les nouvelles du coin','Le chauffeur cherche quelqu’un pour un service. Tu veux lui parler ?',
   [['Parler au chauffeur',offerCityStory],['Rester avec '+hub.person,()=>offerStory(hub)],['Une autre fois']]);return;
 }
 offerStory(hub);
}

function complete(reward,respect){
 state.money+=reward;state.respect+=respect;state.completed++;state.active=null;markTask(state.life,'service');save();
 toast(`Service terminé · +${reward} FCFA · respect ${state.respect}`);
}

const shadowCadence=createShadowCadence(),autoQuality=createAutoQuality();
let shadowMode='off',qualityFrame='';
function applyQuality(){
 const frame=quality==='auto'?(photoActive()?'photo':autoQuality.mode):quality;
 if(frame===qualityFrame)return;
 qualityFrame=frame;
 const auto=AUTO_QUALITY[frame],preset=frame==='photo'?'medium':frame;
 range=auto?.range??{low:240,medium:420,high:650}[preset];
 if(!baseline&&frame==='minimum')range=startup.light?165:190;
 const cap=auto?.pixelCap??{low:1,medium:1.25,high:1.8}[preset];
 const ratio=renderPixelRatio(devicePixelRatio,cap,{sharp:sharpImage&&!photoActive()&&frame!=='minimum',touch:coarse});
 const pixels=baseline?(frame==='minimum'?865000:frame==='fluid'?1470000:Infinity):pixelBudget(frame,startup.light);
 renderer.setPixelRatio(Math.min(ratio,Math.sqrt(pixels/Math.max(1,innerWidth*innerHeight))));
 shadowMode=coarse?'off':auto?(auto.shadows?'medium':'off'):preset==='low'?'off':preset;
 renderer.shadowMap.enabled=shadowMode!=='off';
 renderer.shadowMap.autoUpdate=false;
 renderer.shadowMap.needsUpdate=false;
 shadowCadence.reset();
 renderer.setSize(innerWidth,innerHeight);
 scene.fog.density=range<=240?.0045:range<=310?.00345:range<=420?.0028:.0018;
 $('scene').dataset.autoTier=quality==='auto'?frame:'manual';
 world?.update(position.x,position.z,range);
}
function chooseQuality(value){
 quality=value;autoQuality.reset();qualityFrame='';applyQuality();
}

async function loadMaterial(id,{roughnessMap=true}={}){
 const loader=new T.TextureLoader();
 const maps=await Promise.all((startup.materialMaps||(roughnessMap?['Diffuse','nor_gl','rough']:['Diffuse','nor_gl'])).map(async name=>{
  const tex=await loader.loadAsync(`assets/${id}-${name}.jpg`);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  if(name==='Diffuse')tex.colorSpace=T.SRGBColorSpace;
  return tex;
 }));
 return new T.MeshStandardMaterial({map:maps[0],normalMap:maps[1]??null,roughnessMap:maps[2]??null,roughness:1,normalScale:new T.Vector2(.7,.7),side:T.DoubleSide});
}

function loadPropDetails(){
 const loader=new GLTFLoader();
 return Promise.allSettled(['wooden_crate_01','covered_car'].map(id=>loader.loadAsync(`assets/${id}/model.gltf`)));
}
let lastSector=null,arrivalTimer,hintTimer,selectedPlace=null,waypoint=null,places=[],defaultSpawnYaw=0;
function showHints(){document.body.classList.add('showHints');clearTimeout(hintTimer);hintTimer=setTimeout(()=>document.body.classList.remove('showHints'),9000);}

function bindPlaces(){
 const list=$('placeList');
 function render(){
  const q=$('placeSearch').value.trim().toLocaleLowerCase('fr');list.replaceChildren();
  const matches=places.filter(p=>(p.name+' '+p.type).toLocaleLowerCase('fr').includes(q));
  for(const p of matches){
   const button=document.createElement('button');
   const name=document.createElement('span');name.textContent=p.name;
   const meta=document.createElement('small');meta.textContent=p.type+' · '+Math.round(Math.hypot(p.point[0]-position.x,p.point[1]-position.z))+' m';
   button.append(name,meta);button.onclick=()=>openPlace(p);list.append(button);
  }
  if(!matches.length){const empty=document.createElement('p');empty.className='fine';empty.textContent='Aucun lieu cartographié ne correspond.';list.append(empty);}
 }
 $('placeSearch').oninput=render;render();
 $('helpToggle').onclick=showHints;
 $('helpButton').onclick=()=>{setOverlay(null);showHints();};
 $('closePlace').onclick=()=>setOverlay('fullMap',overlayReturn);
 $('navigatePlace').onclick=()=>{waypoint=selectedPlace;hud();setOverlay(null);toast('Repère ajouté sur la carte.');};
 syncDiagUI();
}

function openPlace(place){
 selectedPlace=place;
 $('placeCategory').textContent=place.type;$('placeName').textContent=place.name;
 $('placeLocation').textContent=localSectorAt(...place.point).name+' · Yaoundé';
 const lat=data.origin[1]-place.point[1]/111320,lon=data.origin[0]+place.point[0]/(111320*Math.cos(data.origin[1]*Math.PI/180));
 $('placeGoogle').hidden=!place.id||!place.tags?.name; $('placeGoogle').href=googleMapsSearch(place.name,lat,lon);
 setOverlay('placePanel',overlayReturn);
}

function updateLocalContext(force=false){
 const sector=localSectorAt(position.x,position.z,lastSector);$('district').textContent=sector.name;
 if(playing&&(sector.name!==lastSector||force)){
  $('districtArrival').replaceChildren();
  const small=document.createElement('small');small.textContent='YAOUNDÉ · SECTEUR';
  $('districtArrival').append(small,document.createTextNode(sector.name));
  $('districtArrival').style.opacity=1;clearTimeout(arrivalTimer);
  arrivalTimer=setTimeout(()=>$('districtArrival').style.opacity=0,3500);
 }
 lastSector=sector.name;
 $('landmarkHint').hidden=true;
 if(waypoint&&!state.active){
  const d=Math.round(Math.hypot(waypoint.point[0]-position.x,waypoint.point[1]-position.z));
  $('mission').hidden=false;$('missionTitle').textContent=waypoint.name;$('distance').textContent=d+' m';
  if(d<15){toast('Tu es à proximité de '+waypoint.name);waypoint=null;hud();}
 }
}

function setupSectorUI(paths){
 $('sectorSource').textContent=`Données du secteur : ${placeName(currentSector)} · ${data.retrievedDate||'date non renseignée'} · ${data.roads.length} voies et ${data.buildings.length} emprises OSM.`;
 $('sectorDataDownload').href=paths.world;
 $('sectorDataDownload').textContent=paths.world.endsWith('.gz')?'Télécharger les données géographiques dérivées (JSON compressé)':'Télécharger les données géographiques dérivées';
 const photos=$('sectorPhotoRefs');if(photos){photos.replaceChildren();fetch('data/visual-references.json').then(r=>r.ok?r.json():null).then(c=>{const refs=(c?.references||[]).filter(r=>r.sectors?.includes(sectorId)&&r.license==='CC BY-SA 4.0');for(const r of refs){const p=document.createElement('p'),a=document.createElement('a');a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=r.name;p.append(a,document.createTextNode(' — '+r.author+' · '+r.photoDate+' · '+r.license+'. '+r.limitations));photos.append(p);}}).catch(()=>{});}
}
function toggleOutfit(open){
 $('wardrobe').hidden=!open;
 $('editAvatar').setAttribute('aria-expanded',String(open));
 $(open?'outfitDone':'editAvatar').focus();
}
$('editAvatar').onclick=()=>{toggleOutfit(true);if(startup.lazyStudio)void prepareStudio();};
$('outfitDone').onclick=()=>toggleOutfit(false);
$('wardrobe').addEventListener('keydown',e=>{if(e.key==='Escape')toggleOutfit(false);});
let starting=false,studioLoading=false;
async function prepareStudio(){
 if(studio||studioLoading||starting||playing)return;
 studioLoading=true;
 $('studioStatus').textContent='Chargement de l’aperçu 3D… Tu peux déjà lancer le jeu.';
 try{
  await loadPreviewAssets();
  if(starting||playing||(startup.lazyStudio&&$('wardrobe').hidden))return;
  studio=mountStudio({canvas:$('studioCanvas'),appearance:$('appearanceChoice'),profile:$('profileChoice'),modelChoice:$('modelChoice'),seedFor:id=>(PROFILES[id]||PROFILES.default).appearance});
 }catch{if(!starting&&!playing)$('studioStatus').textContent='Aperçu indisponible. Le jeu reste accessible.';}
 finally{studioLoading=false;}
}
async function welcomeInit(){
 try{
  progress('Chargement des quartiers…',15);
  const catalog=await fetch('data/sectors/index.json').then(r=>r.ok?r.json():null).catch(()=>null);
  cityCatalog=sectorCatalog(catalog);
  if(!cityCatalog.some(p=>p.id===sectorId))sectorId='poste-centrale';
  const start=cityCatalog.find(p=>p.id===sectorId);
  if(!start)throw Error('La carte de la Poste centrale est indisponible.');
  const view=linkView(sectorId,photoParams.get('vue'),start.origin);
  if(view){towerView=posteFrame=view;postePhoto=true;}
  $('startPlace').textContent=placeName(start);
  $('loading').hidden=true;setOverlay('welcome');titlePlaylist.play();
  if(startup.lazyStudio)$('studioStatus').textContent='L’aperçu ne se charge que si tu personnalises le personnage.';
  else void prepareStudio();
  if(!baseline&&!photoActive())downloads.warm(sectorPaths(sectorId),navigator.connection);

 }catch(error){console.error(error);$('loadText').textContent='Studio indisponible : '+error.message;$('retry').hidden=false;}
}

// Route polylines are immutable for this session. Keep the eight small
// responses, never a failed fetch, so shared approaches need no new request.
const routeFiles=new Map();
async function loadRoute(axis){
 if(!routeFiles.has(axis)){
  const request=fetch('data/axe-'+axis+'.json').then(r=>{
   if(!r.ok)throw Error('Missing route '+axis);
   return r.json();
  }).catch(()=>{routeFiles.delete(axis);return null;});
  routeFiles.set(axis,request);
 }
 return routeFiles.get(axis);
}
let currentStage,sharedFinish,sharedProps,sharedDetails;
function startSky(hdr,visualAssets){
  if(hdr){hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;sky=sunnySky(scene,hdr);}
  else if(startup.environment)console.warn('HDR unavailable; using ambient lighting');

  ambience.setRecordings(visualAssets.expansion);
  const credits=document.createElement('div');for(const e of visualAssets.expansion){const p=document.createElement('p');p.textContent=e.id+' — '+e.author+' · '+e.license+' · '+e.source;credits.append(p);}if(credits.children.length)$('sourcesPanel').append(credits);

}

// Build an isolated scene graph. Only installSector can replace the active
// physics, mission contacts, map and sound sources of a running game.
async function assembleSector(sectorId,requestedModel,background=false,initialFrame=null){
 const scene=new T.Group(),spawn=new T.Vector3(),position=new T.Vector3();
 const hubs=[],props=[];
 let lifeSites=[],places=[],yaw=0,posteFrame=initialFrame;
 let currentSector,departures,northRoute,world,data,landscapeData,elevation,materials,infill,landscape,streetLife,groundCover,tropicalGroves,soundSites,residents,updateContacts,neighborhoods,refDebug,postePilot,posteStands,posteArt,posteDetails,posteContext,shopfronts,defaultSpawnYaw;
function createLifeSites(){lifeSites=[];const school=world.buildings.find(b=>b.tags.name==='Collège Madeleine')||world.buildings.find(b=>b.tags.amenity==='school'),institute=world.buildings.find(b=>b.tags.name==='Insitut Siantou Supérieur')||world.buildings.find(b=>['university','college'].includes(b.tags.amenity));
 const nearBuilding=(b,kind,name)=>{if(!b)return null;const e=b.entry,center={x:(b.minX+b.maxX)/2,z:(b.minZ+b.maxZ)/2};if(e)for(const d of [1.8,2.6,3.8,5]){const x=e.x+e.nx*d,z=e.z+e.nz*d;if(!world.blocked(x,z,.5)&&!world.roadSurfaceAt(x,z)&&!streetLife?.blocked(x,z,.5))return {kind,name,x,z};}const p=safeRoadPoint(center.x,center.z);return p?{kind,name,x:p.x,z:p.z}:null;};
 const mappedSite=(kind,types)=>{const a=data.places.find(p=>types.includes(p.tags.amenity));if(!a)return null;const p=safeRoadPoint(...a.point);return p?{kind,name:a.tags.name+' · activités simulées',x:p.x,z:p.z}:null;};
 const schoolSite=nearBuilding(school,'school',(school?.tags.name||'École du secteur')+' · activités simulées')||mappedSite('school',['school']);const studentSite=nearBuilding(institute,'institute',(institute?.tags.name||'Établissement du secteur')+' · activités simulées')||mappedSite('institute',['university','college']);
 const target=schoolSite||world.refZone.spawnPoint;const candidates=world.buildings.filter(b=>!b.tags.amenity&&!b.tags.shop&&b.entry&&b.h<5&&b.foundation.depth<2).sort((a,b)=>Math.hypot(a.entry.x-target.x,a.entry.z-target.z)-Math.hypot(b.entry.x-target.x,b.entry.z-target.z));
 let home=null;for(const b of candidates.slice(0,30)){const e=b.entry;for(const d of [1.8,2.5,3.5]){const x=e.x+e.nx*d,z=e.z+e.nz*d;if(!world.blocked(x,z,.5)&&!world.roadSurfaceAt(x,z)&&!streetLife?.blocked(x,z,.5)){home={kind:'home',name:'Maison familiale · fictive',x,z};break;}}if(home)break;}
 let garage=mappedSite('garage',['fuel']);if(garage)garage.name+=' · service automobile';else if(hubs[0])garage={kind:'garage',name:'Service automobile fictif',x:hubs[0].x,z:hubs[0].z};
 for(const a of [home,schoolSite,studentSite,garage].filter(Boolean)){lifeSites.push(a);places.unshift({name:a.name,type:'Parcours de vie',point:[a.x,a.z],tags:{}});const marker=new T.Mesh(new T.TorusGeometry(.68,.025,6,24),new T.MeshBasicMaterial({color:'#97dfb6'}));marker.rotation.x=-Math.PI/2;marker.position.set(a.x,world.surfaceY(a.x,a.z)+.04,a.z);scene.add(marker);a.marker=marker;}
 for(const [id,p] of (streetLife.sites||[]).entries())lifeSites.push({...p,id:'commerce-'+id,kind:'shop',name:({grill:'Poisson braisé',plantain:'Plantains braisés',mobile:'Mobile Money · petite boutique',breakfast:'Beignets · haricots · bouillie',food:'Fruits et alimentation',tailor:'Atelier de couture',barber:'Salon de coiffure',hardware:'Petite quincaillerie'})[p.type]||'Commerce du quartier'});fullMapBase=null;
}
function label(text,x,y,z){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
 ctx.fillStyle='#153629';ctx.fillRect(0,0,512,128);ctx.fillStyle='#e7c789';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64,480);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true}));
 sprite.position.set(x,y,z);sprite.scale.set(4,1,1);scene.add(sprite);return sprite;
}

function safeRoadPoint(desiredX,desiredZ){
 let best=null,dist=Infinity;
 for(const r of world.roadSegments){
  if(r.width<3)continue;
  for(let t=.15;t<1;t+=.35){
   const x=r.a[0]+(r.b[0]-r.a[0])*t,z=r.a[1]+(r.b[1]-r.a[1])*t,d=Math.hypot(x-desiredX,z-desiredZ);
   if(d<dist&&!world.blocked(x,z,.8)&&world.roadSurfaceAt(x,z)){best={x,z,r};dist=d;}
  }
 }
 return best;
}

function addHubs(){
 const locations=[[-40,0],[210,160],[-250,230],[100,-270],[-260,-230],[340,-80]],names=['Le rendez-vous','Le comptoir','La cour des voisins','Le foyer','Le dépôt','Le coin du marché'],people=['Nadine','Armand','Mado','Junior','Estelle','Patrick'];
 if(sectorId==='axe-se-05'){locations[2]=[224,-66];locations[1]=[120,-18];}
 if(sectorId==='axe-no-04')locations[3]=[45,-25];
 if(sectorId==='axe-ne-06'){
  const stadium=data.places.find(p=>p.tags.leisure==='stadium'&&/Ahidjo/i.test(p.tags.name||''));
  if(stadium){locations[5]=[stadium.point[0]-63,stadium.point[1]+114];names[5]='Aux abords du stade';}
 }
 if(sectorId==='axe-ouest-05')locations[1]=[80,8];
 for(let i=0;i<locations.length;i++){
  const [u,v]=locations[i];
  let p;
  for(const [a,b] of [[0,0],[45,0],[0,-60],[-90,0],[0,105]]){
   p=safeRoadPoint(u+a,v+b);
   if(p&&!hubs.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<15))break;
   p=null;
  }
  if(!p)continue;
  const hub={id:hubs.length,name:names[i],person:people[i],x:p.x,z:p.z};
  const ground=world.surfaceY(p.x,p.z);
  const mesh=new T.Mesh(new T.TorusGeometry(1.05,.035,8,40),new T.MeshBasicMaterial({color:'#e4c473'}));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(p.x,ground+.07,p.z);scene.add(mesh);
  hub.mesh=mesh;hub.label=label(hub.person+' · '+hub.name,p.x,ground+3.2,p.z);
  // Place the story contact on a clear roadside point rather than in the carriageway.
  const dx=p.r.b[0]-p.r.a[0],dz=p.r.b[1]-p.r.a[1],len=Math.hypot(dx,dz)||1;
  placement:for(const along of [0,2,-2,4,-4,7,-7])for(const side of [1,-1]){const off=p.r.width/2+1.4,x=p.x+(dx*along-dz*off*side)/len,z=p.z+(dz*along+dx*off*side)/len;if(world.blocked(x,z,.65)||world.roadSurfaceAt(x,z))continue;
   const contact=realPerson(31+i,{role:i%2?'man':'woman',stationary:true});contact.g.position.set(x,world.surfaceY(x,z),z);contact.g.rotation.y=Math.atan2(p.x-x,p.z-z);scene.add(contact.g);hub.contact=contact;hub.x=x;hub.z=z;mesh.position.set(x,world.surfaceY(x,z)+.07,z);hub.label.position.set(x,world.surfaceY(x,z)+3.2,z);break placement;}
  hubs.push(hub);
 }
}

function addProps(details,shrubs){
 const entries=[...details,{status:'fulfilled',value:shrubs}];
 entries.forEach((result,index)=>{
  if(result.status!=='fulfilled'){console.warn('Optional prop unavailable',index);return;}
  const base=result.value.scene.clone(true);
  const bounds=new T.Box3().setFromObject(base),size=bounds.getSize(new T.Vector3());
  const target=index===0?1:index===1?4.3:1.6;
  const scale=target/Math.max(size.x,size.y,size.z);
  base.scale.setScalar(scale);base.position.y=-bounds.min.y*scale;
  const normalized=new T.Group();normalized.add(base);
  normalized.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});
  for(let i=0;i<(index===2?40:10);i++){
   const road=world.roadSegments[(i*71+index*17)%world.roadSegments.length],dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],len=Math.hypot(dx,dz)||1;
   const offset=road.width/2+(index===1?1.8:1.2),x=(road.a[0]+road.b[0])/2-dz/len*offset,z=(road.a[1]+road.b[1])/2+dx/len*offset;
   if(world.blocked(x,z,1)||world.roadSurfaceAt(x,z))continue;
   const obj=normalized.clone(true);obj.position.set(x,world.groundY(x,z),z);obj.rotation.y=Math.atan2(dx,dz);scene.add(obj);props.push(obj);
  }
 });
}

async function addTrees(excluded=()=>false){
 try{
  const asset=realAssets()?.tree||await registerDistanceLod('tree-lod',await new GLTFLoader().loadAsync('assets/tree-lod.glb'));
  const base=asset.scene.clone(true);const bounds=new T.Box3().setFromObject(base),size=bounds.getSize(new T.Vector3()),scale=9/size.y;
  base.scale.setScalar(scale);base.position.y=-bounds.min.y*scale;
  const normalized=new T.Group();normalized.add(base);
  normalized.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;for(const mat of (Array.isArray(m.material)?m.material:[m.material]))if(mat?.transparent){mat.transparent=false;mat.alphaTest=.13;if(mat.name?.includes('leaves'))mat.color.set('#d6e0bb');mat.depthWrite=true;mat.needsUpdate=true;}}});
  const candidates=landscapeData.trees.filter(([x,z])=>{const r=world.nearestRoad(x,z);return !excluded(x,z)&&!world.blocked(x,z,.6)&&(!r||segmentDistance(x,z,r.a,r.b)>r.width/2+1.2)&&Math.hypot(x-position.x,z-position.z)>2;});
  const groups=new Map();for(const p of candidates){const key=Math.floor(p[0]/80)+','+Math.floor(p[1]/80);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
  normalized.updateMatrixWorld(true);const treeMeshes=[];
  normalized.traverse(m=>{if(m.isMesh)treeMeshes.push({geometry:bakeLodGeometry(m.geometry,m.matrixWorld),material:m.material});});
  for(const [key,points] of groups){
   const [ix,iz]=key.split(',').map(Number),gx=ix*80+40,gz=iz*80+40,gy=world.groundY(gx,gz),group=new T.Group();group.position.set(gx,gy,gz);group.userData.treeChunk=true;
   for(const source of treeMeshes){
    const inst=new T.InstancedMesh(source.geometry,source.material,points.length);
    for(let i=0;i<points.length;i++){const [x,z]=points[i],s=.65+(i%5)*.11,m=new T.Matrix4().makeRotationY(i*2.39);m.scale(new T.Vector3(s,s,s));m.setPosition(x-group.position.x,world.groundY(x,z)-gy,z-group.position.z);inst.setMatrixAt(i,m);}
    inst.userData.staticPlantBatch=true;inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();inst.receiveShadow=true;inst.castShadow=false;group.add(inst);
   }
   scene.add(group);props.push(group);
  }
  document.querySelector('#scene').dataset.mappedTrees=String(candidates.length);
 }catch(error){console.warn('Optional trees unavailable',error);}
}

function preparePlaces(){
 places=data.places.filter(p=>p.tags.amenity!=='atm'&&!p.tags.place).map(p=>({...p,name:p.tags.name,type:placeType(p.tags)}));
 // Zone de référence : lieu navigable en tête de liste
 places.unshift({name:referenceNameFor(currentSector),type:'Zone de référence',point:[world.refZone.spawnPoint.x,world.refZone.spawnPoint.z],tags:{amenity:'zone_reference'}});
 for(const a of sectorId===DEFAULT_SECTOR.id?sectors:neighborhoods){const p=safeRoadPoint(a.x,a.z);if(p)places.unshift({name:a.name,type:'Quartier · repère approximatif',point:[p.x,p.z],tags:{}});}
}
  currentSector=cityCatalog.find(p=>p.id===sectorId);if(!currentSector)throw Error('Secteur non installé : '+sectorId);
  const paths=sectorPaths(sectorId);
  const json=background?fetchSectorJson:downloads.take;
  const textureLoader=new T.TextureLoader();
  const forks=[];
  const junction=/^axe-(nord|ouest|no)-0[12]$/.test(sectorId)?['nord','ouest','no']:
   /^axe-(sud|est|so|se)-0[12]$/.test(sectorId)?['sud','est','so','se']:[];
  const axes=['nord','sud','est','ouest','so','ne','no','se'].filter(axis=>junction.includes(axis)||sectorId==='poste-centrale'||sectorId.startsWith('axe-'+axis+'-'));
  const routeData=Promise.all(axes.map(async axis=>{
   const route=await loadRoute(axis);
   if(route&&junction.length&&!sectorId.startsWith('axe-'+axis+'-')){
    const branch=sectorRoute(route,'poste-centrale',currentSector.origin);
    const index=Number(sectorId.slice(-2));
    branch.points=sectorRoute(route,route.stops[index].id,currentSector.origin).points;
    branch.stops=route.stops;
    forks.push(branch);
    return null;
   }
   return route&&sectorRoute(route,sectorId,currentSector.origin);
  })).then(routes=>routes.filter(Boolean));
  // Start independent downloads together instead of making them wait for world parsing.
  const [files,finish,visualAssets,hdr,axisRoutes]=await Promise.all([
   Promise.all([json(paths.world,'Données géographiques indisponibles'),json(paths.landscape,'Décor du secteur indisponible'),json(paths.elevation,'Données d’altitude indisponibles')]),
   sharedFinish??=Promise.all([
    loadMaterial('asphalt_02',{roughnessMap:false}),loadMaterial('plastered_wall_02'),
    loadMaterial('rusty_corrugated_iron'),loadMaterial('red_dirt_mud_01',{roughnessMap:false}),
    loadMaterial('rusted_shutter'),loadMaterial('red_plaster_weathered'),
    ...['grass','packed-earth','sidewalk'].map(async name=>{const t=await textureLoader.loadAsync('assets/ql-'+name+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;})
   ]),
   background?realAssets():loadRealAssets({sector:sectorId,highResolutionHero:!startup.light&&requestedModel==='original',light:startup.light}),
   background||!startup.environment?null:new RGBELoader().loadAsync('assets/sky.hdr').catch(()=>null),routeData
  ]);
  const [geometry,landscapeSource,rawAltitude]=files;data=joinKondengui(joinOkolo(joinTongolo(clearJamotRoad(geometry))));
  const eastPoints=[...axisRoutes,...forks].find(r=>r.axis==='est')?.points;
  const westPoints=[...axisRoutes,...forks].find(r=>r.axis==='ouest')?.points;
  const cross=crossroads(data.origin);
  if(cross.links.length)data=clearRouteEdges(data,cross.match);
  const soPoints=[...axisRoutes,...forks].find(r=>r.axis==='so')?.points;
  if(soPoints)data=clearRouteEdges(joinSouthwest(data),matchSouthwest(soPoints));
  const sePoints=[...axisRoutes,...forks].find(r=>r.axis==='se')?.points;
  if(sePoints)data=clearRouteEdges(data,matchSoutheast(sePoints));
  const nwPoints=[...axisRoutes,...forks].find(r=>r.axis==='no')?.points;
  if(nwPoints)data=clearRouteEdges(data,matchNorthwest(nwPoints));
  const nePoints=axisRoutes.find(r=>r.axis==='ne')?.points;
  if(nePoints)data=clearRouteEdges(joinFoe(data),matchNortheast(nePoints));
  if(westPoints)data=clearRouteEdges(joinWest(data),matchWest(westPoints));
  if(eastPoints)data=clearRouteEdges(data,matchEast(eastPoints));
  landscapeData=landscapeSource;neighborhoods=mappedNeighborhoods(data.places);
  if(/^axe-(ouest|so|ne|no|se)-/.test(sectorId)){
   westShops(data);
   neighborhoods.push(...localWestNames(data.places));
  }
  const [asphalt,wall,roof,dirt,shutter,weatheredWall,grassTex,earthTex,sidewalkTex]=finish.map(v=>v.isMaterial?v.clone():v);
  const models=playableModels();
  if(!background)state.modelId=requestedModel==='original'||models.some(m=>m.id===requestedModel)?requestedModel:
   models.find(m=>m.id==='Male_Adult_12')?.id||models[0]?.id||'original';
  const contextEnabled=sectorId===POSTE_PILOT.sector&&!originalPoste&&photoParams.get('relief')!=='avant';
  const surveyed=contextEnabled?createPosteElevation(rawAltitude):createElevationSampler(rawAltitude);
  elevation=photoParams.get('relief')==='avant'||originalPoste?surveyed:streetElevation(surveyed,contextEnabled);
  if(contextEnabled){
   const source=createElevationSampler(rawAltitude);
   $('scene').dataset.posteGrade=JSON.stringify({
    before:source.groundY(51,-73)-source.groundY(51,-108),
    after:elevation.groundY(51,-73)-elevation.groundY(51,-108)
   });
  }
  departures=axisRoutes;
  northRoute=departures[0];


  for(const m of [dirt,asphalt]){m.roughnessMap=null;m.roughness=1;m.metalness=0;m.envMapIntensity=0;m.normalScale.set(.18,.18);m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1;
  // The stage clones share these textures. Keep the same sharpness without
  // re-uploading them in the active frame every time a neighbour is prepared.
  const anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
  for(const texture of [m.map,m.normalMap])if(texture&&texture.anisotropy!==anisotropy){
   texture.anisotropy=anisotropy;texture.needsUpdate=true;
  }
  }
  // Teinte latérite rééquilibrée d'après les sols en terre rouge de Yaoundé (texture red_dirt_mud_01).
  dirt.color.set('#a8a18e');asphalt.color.set('#a5a4a0');
  const walls=['#e6d3ab','#c7d4be','#e2b9a2','#b9cac8','#d8ccba','#d9b879','#c0bdb0','#d3c8a9','#a8b8ba','#c9a28d','#e3ded0','#f0eadc','#d6ac76','#afc6d1','#91a79b','#d9a69a','#b5b0a7','#e7c77f'].map(c=>{const m=wall.clone();m.color.set(c);return m;});
  const shoulder=dirt.clone();shoulder.map=earthTex;shoulder.color.set('#ded5c3');shoulder.normalScale.set(.06,.06);
  const unpaved=shoulder.clone();unpaved.color.set('#d6c3a9');unpaved.roughness=.97;unpaved.normalScale.set(.10,.10);
  if(sectorId==='axe-nord-11'||sectorId==='axe-nord-10'||sectorId.startsWith('axe-sud-')||sectorId.startsWith('axe-est-')||sectorId.startsWith('axe-ouest-')||sectorId.startsWith('axe-so-')||sectorId.startsWith('axe-se-')||sectorId.startsWith('axe-no-')||sectorId.startsWith('axe-ne-')){
   unpaved.map=dirt.map;unpaved.color.set('#cc9179');
   shoulder.map=dirt.map;shoulder.color.set('#b89476');
  }
  const grassMaterial=lawnMaterial(grassTex);const sidewalkMaterial=new T.MeshStandardMaterial({map:sidewalkTex,roughness:.93,side:T.DoubleSide});
  weatheredWall.color.set('#c4a58c');
  const roofs=['#b5b4ac','#b68d78','#859e91','#9aa8b8','#c0b9a7'].map(c=>{const m=roof.clone();m.color.set(c);return m;});
  materials={asphalt,walls,roof,roofs,weatheredWall,dirt,shoulder,unpaved,grass:grassMaterial,sidewalk:sidewalkMaterial,roadMark:new T.MeshStandardMaterial({color:'#b6b3a5',roughness:1,side:T.DoubleSide}),shutter,window:new T.MeshStandardMaterial({color:'#203637',roughness:.22,metalness:.45}),frame:new T.MeshStandardMaterial({color:'#c6bda8',roughness:.9}),concrete:new T.MeshStandardMaterial({color:'#776b56',roughness:1})};

  // Extend the support mesh beyond the playable area: OSM reaches beyond ±650m.
  // Extra cells use clamped DEM heights (not additional measured elevations).
  const renderExtent=elevation.extent*2,renderGridSize=(elevation.size-1)*2+1;
  const groundGeo=new T.PlaneGeometry(renderExtent*2,renderExtent*2,renderGridSize-1,renderGridSize-1);
  groundGeo.rotateX(-Math.PI/2);
  const groundPosition=groundGeo.attributes.position;
  for(let i=0;i<groundPosition.count;i++){
   const x=groundPosition.getX(i),z=groundPosition.getZ(i);
   groundPosition.setY(i,elevation.groundY(x,z));
  }
  groundGeo.computeVertexNormals();
  const uv=groundGeo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,groundPosition.getX(i)/2.5,groundPosition.getZ(i)/2.5);
  const groundMaterial=dirt.clone();groundMaterial.polygonOffset=false;
  const ground=new T.Mesh(groundGeo,groundMaterial);ground.receiveShadow=true;scene.add(ground);

  // Fetch secondary decoration while the buildings and roads are assembled.
  const isPoste=sectorId===POSTE_PILOT.sector;
  const propDetails=isPoste?null:(sharedProps??=loadPropDetails());
  const streetDetails=isPoste?null:(sharedDetails??=loadStreetDetails());
  if(!background)progress('Assemblage des bâtiments et des rues…',55);
  if(background)await nextSlice();else await new Promise(r=>setTimeout(r,20));
  const roads=data.roads.flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,tags:r.tags,width:roadWidth(r.tags)})));
  // Keep reconstructed frontages separate from mapped structures.
  infill=sectorId===DEFAULT_SECTOR.id?planInfill(data,roads,landscapeData):
   soPoints&&/^axe-so-(0[4-9]|1[0-2])$/.test(sectorId)?southwestInfill(data,roads,landscapeData,matchSouthwest(soPoints)):
   sePoints&&/^axe-se-(0[3-9]|1[0-2])$/.test(sectorId)?southeastInfill(data,roads,landscapeData,matchSoutheast(sePoints)):
   nwPoints&&/^axe-no-0[3-5]$/.test(sectorId)?northwestInfill(data,roads,landscapeData,matchNorthwest(nwPoints)):{buildings:[],parcels:[]};
  if(!infill.buildings.length)infill.buildings.push(...fochBlocks(data,roads));
  if(sectorId.startsWith('axe-')||cross.links.some(l=>l.a===sectorId||l.b===sectorId))fillLinks(cross,data,roads,landscapeData,infill);
  const artEnabled=sectorId===POSTE_PILOT.sector&&!originalPoste;
  const sniStreetEnabled=artEnabled&&photoParams.get('flux-sni')!=='avant';
  if(sniStreetEnabled)materials.sniSidewalk=new T.MeshStandardMaterial({map:sidewalkTex,color:'#aaa095',roughness:1,side:T.DoubleSide});
  const gardenEnabled=artEnabled&&photoParams.get('verdure')!=='avant';
  const millEnabled=artEnabled&&photoParams.get('moulin')!=='avant'&&photoParams.get('devantures')!=='avant'&&photoParams.get('batiments')!=='avant';
  const detailEnabled=artEnabled&&photoParams.get('details')!=='avant';
  const camtelPorchEnabled=detailEnabled&&artEnabled&&photoParams.get('facades')!=='avant'&&photoParams.get('porche-camtel')!=='avant';
  const camtelRoofEnabled=detailEnabled&&photoParams.get('facades')!=='avant'&&photoParams.get('mat-camtel')!=='avant';
  const gardenAreas=gardenEnabled?posteGardenAreas(landscapeData.areas):[];
  const notGenericPlanting=(x,z)=>world?.wardaPaved?.(x,z)||gardenEnabled&&(gardenAreas.length?inMappedGarden(x,z,gardenAreas):withinPosteGarden(x,z,1.3));
  if(artEnabled)Object.assign(materials,{
   camtelBrick:new T.MeshStandardMaterial({color:'#8d6054',roughness:.83,side:T.DoubleSide}),
   camtelGrid:new T.MeshStandardMaterial({color:'#d2c7b9',roughness:.74}),
   camtelGlass:new T.MeshStandardMaterial({color:'#34434e',roughness:.32,metalness:.18}),
   caaStone:new T.MeshStandardMaterial({color:'#d2cebc',roughness:.78,side:T.DoubleSide}),
   caaGlass:new T.MeshStandardMaterial({color:'#203f56',roughness:.33,metalness:.19}),
   caaGlassTint:new T.MeshStandardMaterial({color:'#496e85',roughness:.31,metalness:.19}),
   caaMullion:new T.MeshStandardMaterial({color:'#a7aca6',roughness:.65}),
   caaGround:new T.MeshStandardMaterial({color:'#273238',roughness:.77,side:T.DoubleSide}),
   frontageWall:new T.MeshStandardMaterial({color:'#a89976',roughness:.88,side:T.DoubleSide}),
   frontageFrame:new T.MeshStandardMaterial({color:'#e4ddc6',roughness:.78}),
   frontageRollup:new T.MeshStandardMaterial({color:'#596268',roughness:.80}),
   rightConcrete:new T.MeshStandardMaterial({color:'#b3a995',roughness:.84,side:T.DoubleSide}),
   rightGlass:new T.MeshStandardMaterial({color:'#434d45',roughness:.41}),
   rightBand:new T.MeshStandardMaterial({color:'#b7a16b',roughness:.82}),
   rightCrown:new T.MeshStandardMaterial({color:'#6e6c58',roughness:.87}),
   wingIvory:new T.MeshStandardMaterial({color:'#d2ceab',roughness:.78,side:T.DoubleSide}),
   wingGlass:new T.MeshStandardMaterial({color:'#2e5261',roughness:.40,metalness:.12}),
   wingSand:new T.MeshStandardMaterial({color:'#d1ba79',roughness:.83}),
   towerIvory:new T.MeshStandardMaterial({color:'#dfd1c7',roughness:.83,side:T.DoubleSide}),
   towerRose:new T.MeshStandardMaterial({color:'#a04d51',roughness:.76}),
   towerInset:new T.MeshStandardMaterial({color:'#42484e',roughness:.51}),
   shopOchre:new T.MeshStandardMaterial({color:'#bd9c6e',roughness:.90,side:T.DoubleSide}),
   moulinGreen:new T.MeshStandardMaterial({color:MOULIN_GREEN,roughness:.82,side:T.DoubleSide}),
   moulinCrown:new T.MeshStandardMaterial({color:'#3e3b36',roughness:.86}),
   moulinGlass:new T.MeshStandardMaterial({color:'#334544',roughness:.30,metalness:.22}),
   moulinAluminum:new T.MeshStandardMaterial({color:'#c8c9bc',roughness:.53})
  });
  const caaEnabled=artEnabled&&photoParams.get('facades')!=='avant'&&photoParams.get('caa')!=='avant';
  const emergenceEnabled=artEnabled&&photoParams.get('emergence')!=='avant';
  if(emergenceEnabled){
   Object.assign(materials,emergenceMaterials(photoParams.get('vitrage-emergence')!=='avant'));
  }
  const residencesEnabled=artEnabled&&photoParams.get('residences')!=='avant';
  if(residencesEnabled)materials.residences=residenceMaterials();
  const sniEnabled=artEnabled&&photoParams.get('sni')!=='avant';
  if(sniEnabled)Object.assign(materials,sniMaterials());
  const officeEnabled=artEnabled&&photoParams.get('poste')!=='avant';
  const officeApronEnabled=officeEnabled&&photoParams.get('raccord-poste')!=='avant';
  const camtelApronEnabled=artEnabled&&contextEnabled&&photoParams.get('facades')!=='avant'&&photoParams.get('raccord-camtel')!=='avant';
  if(officeEnabled)materials.posteTile=officeWallMaterials();
  const merinaStreet=photoParams.get('implantation-merina')!=='avant';
  const merinaEnabled=artEnabled&&photoParams.get('merina')!=='avant';
  if(merinaEnabled)materials.merina=merinaMaterials();
  const boulevard=artEnabled||sectorId==="axe-nord-01"||sectorId==="axe-ouest-01"||sectorId==="axe-no-01";
  world=await assemble(buildWorldSteps(scene,{...data,buildings:[...data.buildings,...infill.buildings]},materials,undefined,{cellSize:baseline||photoParams.has('vue')?160:112,cross,soPoints,sePoints,nwPoints,nePoints,westPoints,eastPoints,southPoints:[...axisRoutes,...forks].find(r=>r.axis==='sud')?.points,boulevardMai:boulevard,elevationAt:elevation.groundY,extent:renderExtent,gridSize:renderGridSize,camtelFacadeId:artEnabled?CAMTEL_TOWER:null,posteHorizon:detailEnabled,posteContext:contextEnabled,posteRight:artEnabled&&photoParams.get('batiments')!=='avant',posteMoulin:millEnabled,posteCaaFront:caaEnabled,posteCaaCanopy:caaEnabled&&photoParams.get('auvent-caa')!=='avant',posteCaaFascia:caaEnabled&&photoParams.get('arcades-caa')!=='avant',posteOffice:officeEnabled,posteOfficeRails:officeEnabled&&photoParams.get('rambardes-ptt')!=='avant',posteOfficeSkyline:photoParams.get("silhouette-ptt")!=="avant",posteOfficeEastFixtures:photoParams.get('details-ptt-est')!=='avant',posteOfficeRoofWings:photoParams.get('toits-ptt')!=='avant',posteOfficeWestGallery:photoParams.get('galerie-ptt')!=='avant',posteOfficeDoubleEntry:photoParams.get('entree-ptt')!=='avant',posteOfficeTiledCanopy:photoParams.get('auvent-ptt')!=='avant',posteOfficeApron:officeApronEnabled,posteCamtelApron:camtelApronEnabled,posteCamtelRoof:camtelRoofEnabled,posteCamtelPorch:camtelPorchEnabled,posteMerina:merinaEnabled,posteMerinaStreet:merinaStreet,posteMerinaWrap:photoParams.get('coin-merina')!=='avant',posteResidences:residencesEnabled,posteResidencePortal:photoParams.get('arcades-residences')!=='avant',posteCathedral:artEnabled&&photoParams.get('cathedrale')!=='avant',posteCathedralPorch:artEnabled&&photoParams.get('seuil-cathedrale')!=='avant',posteCathedralTransept:artEnabled&&photoParams.get('transept')!=='avant',posteCathedralWestWall:artEnabled&&photoParams.get('mur-ouest')!=='avant',posteCathedralForecourt:artEnabled&&photoParams.get('parvis-cathedrale')!=='avant',posteCathedralMasonry:artEnabled&&photoParams.get('marches-pierre')!=='avant',posteCathedralWide:artEnabled&&photoParams.get('largeur-escalier')!=='avant',posteCathedralSteps:artEnabled&&photoParams.get('escalier-cathedrale')!=='avant',posteEmergence:emergenceEnabled,posteEmergenceGrounded:emergenceEnabled&&photoParams.get('assise-emergence')!=='avant',posteEmergenceColonnade:emergenceEnabled&&photoParams.get('colonnade-emergence')!=='avant',posteEmergencePodium:emergenceEnabled&&photoParams.get('socle-emergence')!=='avant',posteEmergenceWingFrame:emergenceEnabled&&photoParams.get('aile-emergence')!=='avant',posteEmergenceFrames:emergenceEnabled&&photoParams.get('vitrage-emergence')!=='avant',posteSni:sniEnabled,posteSniDarkGlass:photoParams.get('vitrage-sni')!=='avant',posteSniRefined:photoParams.get('tour-sni')!=='avant',posteFacades:artEnabled&&photoParams.get('facades')!=='avant',landmarks:visualAssets.expansion.filter(e=>e.role==='landmark'&&e.sector===sectorId)}),background||startup.light);
  if(artEnabled&&photoParams.get('sol-ptt')!=='avant')finishPosteStreets(world.roadSegments,materials,groundMaterial);
  if(boulevard)addBoulevard(scene,world);
  if(artEnabled&&photoParams.get('vue')==='boulevard-mai'){
   posteFrame={x:-188,z:-225,eye:2.1,targetX:-270,targetZ:-330,rise:3.9,fov:55,minAspect:1.28};
  }
  landscape=addLandscape(scene,world,materials,landscapeData,infill.parcels);
  const buildingBlocked=world.blocked;
  world.blocked=(x,z,r=.35)=>buildingBlocked(x,z,r)||landscape.blocked(x,z,r);
  if(landscapeData.areas.some(a=>String(a.id)==='96318407')||data.roads.some(r=>r.id==='727372454')){
   addWarda(scene,world,landscapeData.areas);
   vergeFinish(scene,world,sidewalkTex);
  }
  if(sectorId==='axe-nord-01'||sectorId==='axe-nord-02'){
   const rows=(await (sectorId==='axe-nord-01'?import('./warda-background.js'):import('./adenauer-background.js'))).default;
   scene.add(wardaSkyline(rows,world));
  }else if(sectorId==='axe-nord-09'||sectorId==='axe-nord-10'){
   const {default:rows}=await (sectorId==='axe-nord-09'?import('./fontaine-background.js'):import('./tradex-background.js'));
   scene.add(wardaSkyline(rows,world));
  }else if(sectorId==='axe-nord-08'){
   const {default:rows}=await import('./emana-background.js');
   scene.add(wardaSkyline(rows,world));
  }else if(sectorId==='axe-nord-07'){
   const {default:rows}=await import('./etoudi-background.js');
   scene.add(wardaSkyline(rows,world));
  }else if(sectorId==='axe-nord-06'){
   const {default:rows}=await import('./tongolo-background.js');
   scene.add(wardaSkyline(rows,world));
  }
  if(northRoute?.axis==='ne')addOmnisports(scene,world,data.places);
  world.links=cross.links;
  world.reunion=data.places.find(p=>p.id==='way-188121375')?.point;
  if(soPoints)world.expressIsland=data.places.find(p=>p.id==='node-2178449700')?.point;
  addAdenauer(scene,world,landscapeData.areas,data.origin,sidewalkTex,grassTex);
  addDiagonalDetails(world);
  if(northRoute?.axis==='no')boulevardPalms(scene,world,data.roads);
  if(northRoute?.axis==='ouest')stationApron(scene,world,sidewalkTex);
  if(boulevard)world.boulevardParking=boulevardApron(scene,world,sidewalkTex);
  if(artEnabled){
   const showLeclerc=photoParams.get('monument-leclerc')!=='avant';
   const leclerc=addLeclerc(scene,world,data.places,showLeclerc);
   if(leclerc&&showLeclerc){
    const showTerrace=photoParams.get('terrasse-leclerc')!=='avant';
    const terrace=addLeclercTerrace(scene,world,leclerc,showTerrace);
    const showLawn=showTerrace&&photoParams.get('pelouses-leclerc')!=='avant';
    if(showLawn){
     const lawn=addLeclercLawn(scene,world,leclerc,true,grassTex);
     if(lawn?.triangles.length)$('scene').dataset.posteLeclercLawn=String(lawn.triangles.length);
    }
    const rail=showLawn&&photoParams.get('grille-leclerc')!=='avant'?addLeclercRail(scene,world,leclerc):null;
    if(rail?.panels.length)$('scene').dataset.posteLeclercRail=String(rail.panels.length);
    const approach=showLawn&&photoParams.get('allee-leclerc')!=='avant'?addLeclercApproach(scene,world,leclerc,rail,sidewalkTex):null;
    if(approach?.tiles.length)$('scene').dataset.posteLeclercApproach=JSON.stringify([approach.tiles.length,approach.hedges.length]);
    if(rail?.panels.length&&approach?.tiles.length&&photoParams.get('seuil-leclerc')!=='avant'){
     const landing=addLeclercThreshold(scene,world,leclerc,rail,sidewalkTex);
     if(landing?.tiles.length)$('scene').dataset.posteLeclercThreshold=String(landing.tiles.length);
    }
    const previous=world.blocked;
    world.blocked=(x,z,r=.35)=>previous(x,z,r)||leclerc.blocked(x,z,r)||(showTerrace&&terrace?.blocked(x,z,r)===true)||rail?.blocked(x,z,r)===true||approach?.blocked(x,z,r)===true;
    $('scene').dataset.posteLeclerc='obelisque';
    if(showTerrace&&terrace)$('scene').dataset.posteLeclercTerrace=String(terrace.tiles.length);
   }
   if(photoParams.get('vue')==='seuil-leclerc')posteFrame=leclercThresholdCamera(world,leclerc)??posteFrame;
   if(photoParams.get('vue')==='jardin-leclerc-vue')posteFrame=leclercOutlookCamera(world,leclerc)??posteFrame;
   if(['monument-leclerc','monument-leclerc-rue'].includes(photoParams.get('vue')))
    posteFrame=leclercCamera(world,leclerc,photoParams.get('vue')==='monument-leclerc-rue')??posteFrame;
   if(['raccord-camtel','socle-camtel'].includes(photoParams.get('vue')))posteFrame=camtelApronCamera(world,photoParams.get('vue')==='socle-camtel')??posteFrame;
   if(camtelApronEnabled){
    const camtelApron=addCamtelApron(scene,world,sidewalkTex);
    if(camtelApron?.court.length)$('scene').dataset.posteCamtelApron=String(camtelApron.court.length);
   }
   if(['cathedrale','cathedrale-seuil','cathedrale-parvis'].includes(photoParams.get('vue')))posteFrame=cathedralCamera(world,photoParams.get('vue')==='cathedrale-seuil',photoParams.get('vue')==='cathedrale-parvis')??posteFrame;
   if(photoParams.get('vue')==='cathedrale-pied')posteFrame=cathedralLowerPlazaCamera(world)??posteFrame;
   if(photoParams.get('vue')==='cathedrale-mur-ouest')posteFrame=cathedralWestWallCamera(world)??posteFrame;
   if(photoParams.get('vue')==='cathedrale-transept')posteFrame=cathedralTranseptCamera(world)??posteFrame;
   const cathedral=world.buildings.find(b=>b.id===POSTE_CATHEDRAL&&b.visualStatus==='poste-cathedrale');
   if(cathedral){
    const lowerPlaza=addCathedralLowerPlaza(scene,world,photoParams.get('parvis-bas-cathedrale')!=='avant');
    $('scene').dataset.posteCathedralLowerPlaza=String(lowerPlaza.length);
    $('scene').dataset.posteCathedral=String(cathedral.cathedralPylons);
    $('scene').dataset.posteCathedralSteps=String(cathedral.cathedralSteps??0);
    $('scene').dataset.posteCathedralWidth=String(cathedral.cathedralApproach?.width??0);
    $('scene').dataset.posteCathedralTransepts=String(cathedral.cathedralTransepts);
    $('scene').dataset.posteCathedralWestWall=cathedral.cathedralWestWall?'mur-ouest':'avant';
    $('scene').dataset.posteCathedralForecourt=cathedral.cathedralForecourt?'intermediaire':'avant';
    $('scene').dataset.posteCathedralPorch=cathedral.cathedralPorch?'refait':'avant';}
   if(photoParams.get('vue')==='sni')posteFrame=sniCamera(world)??posteFrame;
   if(world.buildings.some(b=>b.id===SNI_ID&&b.visualStatus==='poste-sni'))$('scene').dataset.posteSni='tour-et-socle';
   if(photoParams.get('vue')==='emergence')posteFrame=emergencePhotoCamera(world)??posteFrame;
   if(photoParams.get('vue')==='aile-emergence')posteFrame=emergenceWingCamera(world)??posteFrame;
   if(photoParams.get('vue')==='socle-emergence')posteFrame=emergencePodiumCamera(world)??posteFrame;
   if(photoParams.get('vue')==='colonnade-emergence'){
    const f=emergencePodiumCamera(world);
    if(f)posteFrame={...f,eye:2.35,targetX:98,targetZ:-35,rise:3.1,fov:35};
   }
   $('scene').dataset.emergenceOpenFaces=String(world.buildings.find(o=>String(o.id)===EMERGENCE.wing)?.emergenceOpenFaces??0);
   if(world.buildings.some(b=>b.id===EMERGENCE.tower&&b.visualStatus==='poste-emergence'))$('scene').dataset.posteEmergence='tour-et-aile';
   const office=world.buildings.find(b=>b.id===POSTE_PILOT.postOffice);
   if(office?.visualStatus==='poste-historical-front'){
    if(addOfficeLamp(scene,world,office))$('scene').dataset.posteLamp='1';
    $('scene').dataset.posteOffice='ptt-1939';
    $('scene').dataset.posteOfficeBays=String(office.officeBays);
    if(officeApronEnabled){
     const apron=addOfficeApron(scene,world,office,sidewalkTex);
     if(apron?.triangles.length)$('scene').dataset.posteOfficeApron=String(apron.triangles.length);
     if(!background&&window.__quartierDebug)window.__quartierDebug.officeApron=apron;
    }
   }
   if(['poste','poste-rue','perron-ptt','galerie-ptt','toits-ptt','facade-ptt-est'].includes(photoParams.get('vue'))){
    const plan=officeFrontPlan(office);
    const frame=photoParams.get('vue')==='galerie-ptt'?officeGalleryCamera(world,plan):photoParams.get('vue')==='poste-rue'?officeStreetCamera(world,plan):officePhotoCamera(world,plan);
    if(frame)posteFrame=photoParams.get('vue')==='perron-ptt'?{...frame,rise:2.6,eye:3.1,fov:36}:photoParams.get('vue')==='toits-ptt'?{...frame,rise:9.1,eye:16,fov:47}:photoParams.get('vue')==='facade-ptt-est'?{...frame,targetX:plan.at(plan.center+7.8).x,targetZ:plan.at(plan.center+7.8).z,rise:6.2,eye:3.3,fov:25}:frame;
   }
   $('scene').dataset.postePerronRails=String(office?.perronRails??0);
   const plan=caaFrontPlan(world.buildings);
   if(caaEnabled){
    const caa=addCaaFront(scene,plan,materials,{cornerRibbon:photoParams.get('bandeau-caa')!=='avant',lookoutGrid:photoParams.get('belvedere-caa')!=='avant'});
    if(caa)$('scene').dataset.posteCaa=JSON.stringify(caa);
    $('scene').dataset.posteCaaFascia=String(world.buildings.find(o=>o.id==='886697878')?.fasciaCount??0);
   }
   if(['raccord-caa','galerie-caa'].includes(photoParams.get('vue')))posteFrame=caaApronCamera(world,photoParams.get('vue')==='galerie-caa')??posteFrame;
   if(caaEnabled&&photoParams.get('raccord-caa')!=='avant'){
    const apron=addCaaApron(scene,world,sidewalkTex,{covered:photoParams.get('auvent-caa')!=='avant'&&photoParams.get('sol-caa')!=='avant'});
    if(apron?.gallery.length)$('scene').dataset.posteCaaGalleryFloor=String(apron.gallery.length);
    if(apron?.court.length)$('scene').dataset.posteCaaApron=String(apron.court.length+apron.seam.length);
   }
   if(['caa','belvedere-caa'].includes(photoParams.get('vue'))){
    const frame=caaPhotoCamera(world,plan);
    if(frame)posteFrame=photoParams.get('vue')==='belvedere-caa'
     ?{...frame,targetX:plan.x,targetZ:plan.z,rise:plan.y-world.groundY(frame.x,frame.z)+plan.bandBottom+plan.bandHeight*.48,fov:22}:frame;
   }
  }
  document.querySelector('#scene').dataset.infill=String(infill.buildings.length);
  const refPoint=sectorId===DEFAULT_SECTOR.id?safeRoadPoint(192,0):safeRoadPoint(0,0);
  world.refZone={spawnPoint:refPoint||{x:0,z:0}};
  if(!background&&new URLSearchParams(location.search).has('debugWorld'))window.__quartierDebug={scene,world,elevation,camera,photoCamera,position};
  refDebug=new T.Group();refDebug.visible=false;scene.add(refDebug);
  const ring=new T.Mesh(new T.TorusGeometry(1.2,.04,8,40),new T.MeshBasicMaterial({color:'#9fe4c3'}));
  ring.rotation.x=-Math.PI/2;const rp=world.refZone.spawnPoint;ring.position.set(rp.x,world.surfaceY(rp.x,rp.z)+.08,rp.z);refDebug.add(ring);
  for(const b of world.buildings){if(b.maxX<rp.x-65||b.minX>rp.x+65||b.maxZ<rp.z-65||b.minZ>rp.z+65)continue;refDebug.add(new T.Box3Helper(new T.Box3(new T.Vector3(b.minX,b.baseY,b.minZ),new T.Vector3(b.maxX,b.baseY+b.h,b.maxZ)),0x70e2ae));}

  const arrivalTarget=sectorId===DEFAULT_SECTOR.id?data.places.find(p=>/carrefour.*mvog.mbi|marché.*mvog.mbi/i.test(p.tags?.name||'')):null;
  const target=arrivalTarget?.point||[0,0];
  const pilotStart=sectorId===POSTE_PILOT.sector?posteSpawn(world):null;
  const stepParam=background?null:photoParams.get('etape');
  const stepM=Number(stepParam);
  const routeStart=northRoute&&sectorId!=='poste-centrale'&&routeEntry(northRoute,world,
   stepParam!==null&&Math.abs(stepM-northRoute.stop.m)<=430?stepM:northRoute.stop.m);
  const start=routeStart||pilotStart||safeRoadPoint(...target);if(!start)throw Error('Aucun point de départ accessible');
  spawn.set(start.x,world.surfaceY(start.x,start.z),start.z);position.copy(spawn);
  defaultSpawnYaw=start.yaw??Math.atan2(-(start.r.b[0]-start.r.a[0]),-(start.r.b[1]-start.r.a[1]));
  if(sectorId==='axe-ouest-05'&&stepM===4395){
   const station=data.places.find(p=>p.tags.name==='Total Melen');
   if(station)defaultSpawnYaw=Math.atan2(start.x-station.point[0],start.z-station.point[1]);
  }
  yaw=defaultSpawnYaw;
  if(stepParam!==null){
   const clean=new URL(location.href);clean.searchParams.delete('etape');history.replaceState(null,'',clean);
  }
  if(requestedSector&&!background&&stepParam===null&&state.position&&Number.isFinite(state.position.x)&&Number.isFinite(state.position.z)&&!world.blocked(state.position.x,state.position.z)){
   position.set(state.position.x,world.surfaceY(state.position.x,state.position.z),state.position.z);
   if(Number.isFinite(state.yaw))yaw=state.yaw;
  }

  addHubs();preparePlaces();


  if(!background)progress('Éclairage naturel et accessoires…',85);
  const sharedShrub=visualAssets.shrub;
  if(!background)startSky(hdr,visualAssets);
  if(propDetails)addProps(await propDetails,sharedShrub);
  if(background)await nextSlice();
  await addTrees(notGenericPlanting);
  groundCover=await addGroundCover(scene,world,landscapeData,sharedShrub,notGenericPlanting);
  const polesRefined=sniEnabled&&photoParams.get('poteaux-sni')!=='avant';
  if(['ouest','so','ne','no','se'].includes(northRoute?.axis))world.westRoute=northRoute;
  world.streamingBuild=background;
  if(background)await nextSlice();
  const protectedGardens=posteGardenAreas(landscapeData.areas);
  streetLife=await addStreetLife(scene,world,materials,[...hubs,spawn,position,...(world.marketParking||[]),...(world.shopAccess||[])],data.places,{
   detailAssets:streetDetails,genericCommerce:!isPoste,excludeCommerce:(x,z)=>inMappedGarden(x,z,protectedGardens),commercialAxis:/^axe-(sud|est|ouest|so|ne|no|se)-/.test(sectorId),
   poleDistances:polesRefined?sniPoleDistances:null,
   wireProfile:polesRefined&&photoParams.get('cables-sni')!=='avant'?sniWireProfile:null,
  });
  if(!background&&window.__quartierDebug){
   window.__quartierDebug.electricNodes=streetLife.electricNodes;
   window.__quartierDebug.electricEdges=streetLife.electricEdges;
  }
  document.querySelector('#scene')?.setAttribute('data-poles',String(streetLife.poles||0));
  document.querySelector('#scene')?.setAttribute('data-electric-cables',String((streetLife.electricEdges||[]).length*3));
  createLifeSites();
  const pilotStops=pilotStart&&posteStops(world,pilotStart,(x,z)=>streetLife?.blocked(x,z,.65));
  if(pilotStops){
   // Anchor the fictional family to an actual nearby generic entrance, never to a named landmark.
   const nearestHome=world.buildings.filter(b=>b.entry&&b.h<8&&!b.tags.name&&!b.tags.amenity&&!b.tags.shop&&
    Math.hypot(b.entry.x-pilotStops.shop.x,b.entry.z-pilotStops.shop.z)<42)
    .sort((a,b)=>Math.hypot(a.entry.x-pilotStops.shop.x,a.entry.z-pilotStops.shop.z)-Math.hypot(b.entry.x-pilotStops.shop.x,b.entry.z-pilotStops.shop.z));
   for(const b of nearestHome){
    const e=b.entry,x=e.x+e.nx*1.6,z=e.z+e.nz*1.6;
    if(world.blocked(x,z,.65)||world.roadSurfaceAt(x,z)||streetLife?.blocked(x,z,.65)||
       Math.hypot(x-pilotStart.x,z-pilotStart.z)<10||[pilotStops.kiosk,pilotStops.pickup].some(p=>p&&Math.hypot(x-p.x,z-p.z)<9))continue;
    pilotStops.shop={...pilotStops.shop,x,z};break;
   }
   postePilot={...pilotStops,step:['taxi','done'].includes(state.postePilotStep)?state.postePilotStep:'shop'};
   postePilot.shop.person='Tante Flo';
   postePilot.shop.name='Maison de tante Flo';
   if(postePilot.kiosk)Object.assign(postePilot.kiosk,{person:'Armand',name:'Kiosque de foot'});
   if(postePilot.pickup)Object.assign(postePilot.pickup,{person:'Chauffeur',name:'Point de taxi · Omnisports'});
   postePilot.taxi.person='Tonton Jo';
   const driver=realPerson(47,{role:'man',stationary:true});
   const cab=postePilot.taxi;
   driver.g.position.set(cab.x,world.surfaceY(cab.x,cab.z),cab.z);
   driver.g.rotation.y=cab.yaw||0;scene.add(driver.g);cab.actor=driver;
   for(const stage of ['shop','taxi','kiosk','pickup']){
    const point=postePilot[stage];if(!point)continue;const marker=new T.Mesh(new T.TorusGeometry(.8,.055,8,32),new T.MeshBasicMaterial({color:'#78e0a9'}));
    marker.rotation.x=-Math.PI/2;marker.position.set(point.x,world.surfaceY(point.x,point.z)+.1,point.z);scene.add(marker);point.marker=marker;
    if(stage!=='taxi')point.caption=label(point.name,point.x,world.surfaceY(point.x,point.z)+1.4,point.z);
   }
   $('scene').dataset.postePilot='ready';
   if(!background&&new URLSearchParams(location.search).has('debugWorld'))window.__quartierDebug.postePilot=postePilot;
  }
  if(artEnabled){
   shopfronts=addPosteShopfronts(scene,world,photoParams.get('devantures')!=='avant',millEnabled,photoParams.get('trottoir')!=='avant',photoParams.get('vitrines')!=='avant',photoParams.get('pots')!=='avant',photoParams.get('lisiere')!=='avant');
   for(const shop of shopfronts.sites){lifeSites.push(shop);places.unshift({name:shop.name,type:'Commerce',point:[shop.x,shop.z],tags:{}});}
   $('scene').dataset.posteShopfronts=JSON.stringify({count:shopfronts.count,cells:shopfronts.cells,shops:shopfronts.sites.length,edge:shopfronts.edge,paving:shopfronts.pavement&&{tiles:shopfronts.pavement.tiles,deck:shopfronts.pavement.deck,reach:shopfronts.pavement.reach},moulin:shopfronts.mill&&{signs:shopfronts.mill.signs,glass:shopfronts.mill.glass,planters:shopfronts.mill.planting.length,detail:shopfronts.mill.detail,plantForms:shopfronts.mill.forms,edge:shopfronts.mill.edge}});
   const before=world.blocked;world.blocked=(x,z,r=.35)=>before(x,z,r)||shopfronts.blocked(x,z,r);
   if(!background&&window.__quartierDebug)window.__quartierDebug.posteShops=shopfronts.sites;
   if(photoParams.get('vue')==='facades'&&shopfronts.frame)posteFrame=shopfronts.frame;
   if(photoParams.get('vue')==='moulin')posteFrame=shopfronts.closeFrame??shopfronts.frame??posteFrame;
  }
  const protectedSites=[...lifeSites.filter(s=>s.kind!=='shop'),...(['shop','taxi','kiosk','pickup'].map(k=>postePilot?.[k]).filter(Boolean)),...(shopfronts?.sites||[])];
  if(sniEnabled&&photoParams.get('abords-sni')!=='avant'){
   const entry=addSniEntry(scene,world,[...protectedSites,...hubs,spawn,position],{
    refined:photoParams.get('fini-sni')!=='avant',canopy:photoParams.get('arbres-sni')!=='avant',lamp:photoParams.get('mobilier-sni')!=='avant',
    furnitureBlocked:streetLife.blocked,
    makeCar:seed=>realVehicle(seed,false,visualAssets.car,{parked:true})
   });
   const previous=world.blocked;
   world.blocked=(x,z,r=.35)=>previous(x,z,r)||entry.blocked(x,z,r);
   $('scene').dataset.sniEntry=JSON.stringify({hedge:entry.hedge,paving:entry.paving,walls:entry.walls,sign:entry.sign,court:entry.court,parked:entry.parked,plants:entry.plants,canopies:entry.canopies,lamp:entry.lamp});
  }
  if(artEnabled&&photoParams.get('vue')==='entree-sni')posteFrame=sniEntryCamera(world)??posteFrame;
  if(merinaEnabled&&photoParams.get('parvis-merina')!=='avant'){
   const apron=addMerinaApron(scene,world,[...protectedSites,...hubs,spawn,position],{
    detail:photoParams.get('seuil-merina')!=='avant',street:merinaStreet,
    landscaping:photoParams.get('plantes-merina')!=='avant',
    makeCar:seed=>realVehicle(seed,false,visualAssets.car,{parked:true}),
   });
   if(apron){
    const previous=world.blocked;
    world.blocked=(x,z,r=.35)=>previous(x,z,r)||apron.blocked(x,z,r);
    const baseSurface=world.surfaceY;
    world.surfaceY=(x,z)=>Math.max(baseSurface(x,z),apron.support(x,z));
    const {fence,paving,awning,gatePoint,steps,parked,beds,pots}=apron;
    $('scene').dataset.merinaApron=JSON.stringify({fence,paving,awning,gatePoint,steps,parked,beds,pots});
    if(photoParams.get('liaison-merina')!=='avant'){
     const link=addMerinaLink(scene,world,gatePoint,(x,z)=>!streetLife.blocked(x,z,.20),{street:merinaStreet});
     if(link){
      const ext=world.surfaceY;
      world.surfaceY=(x,z)=>Math.max(ext(x,z),link.support(x,z));
      $('scene').dataset.merinaLink=JSON.stringify({slabs:link.slabs.length,walk:link.walk.length,endpoint:link.endpoint});
      if(!background&&window.__quartierDebug)window.__quartierDebug.merinaLink=link;
     }
    }
   }
  }
  if(artEnabled){
   const parvis=addEmergenceParvis(scene,world,photoParams.get('parvis-emergence')!=='avant');
   $('scene').dataset.emergenceParvis=JSON.stringify(Object.fromEntries(Object.entries(parvis).map(([k,v])=>[k,v.length])));
   if(!background&&window.__quartierDebug)window.__quartierDebug.emergenceParvis=parvis;
   if(emergenceEnabled){
    const terrace=addEmergenceTerrace(scene,world,photoParams.get('terrasse-emergence')!=='avant',photoParams.get('carreaux-emergence')!=='avant');
    $('scene').dataset.emergenceTerrace=String(terrace.length);
    if(photoParams.get('vue')==='terrasse-emergence')posteFrame=emergenceTerraceCamera(world)??posteFrame;
    const mosaic=emergenceMosaicPlan(world);
    const baseBlocked=world.blocked;
    if(photoParams.get('vue')==='frise-emergence')posteFrame=emergenceMosaicCamera(world,mosaic)??posteFrame;
    const sections=photoParams.get('frise-emergence')==='avant'?0:addEmergenceMosaic(scene,mosaic,photoParams.get('gradins-emergence')!=='avant');
    if(sections){const previous=world.blocked;world.blocked=(x,z,r=.35)=>previous(x,z,r)||emergenceMosaicBlocked(mosaic,x,z,r);}
    $('scene').dataset.emergenceMosaic=String(sections);
    const streetApron=addEmergenceStreetApron(scene,world,photoParams.get('parvis-bas-emergence')!=='avant');
    $('scene').dataset.emergenceStreetApron=String(streetApron.length);
    const basin=planEmergenceBasin(world);
    if(photoParams.get('vue')==='bassin-emergence')posteFrame=emergenceBasinCamera(world,basin)??posteFrame;
    if(basin&&photoParams.get('bassin-emergence')!=='avant'){
     addEmergenceBasin(scene,basin);
     const previous=world.blocked;world.blocked=(x,z,r=.35)=>previous(x,z,r)||emergenceBasinBlocks(basin,x,z,r);
     $('scene').dataset.emergenceBasin='ready';
    }
    const flight=planEmergenceFlight({...world,blocked:baseBlocked},mosaic,basin);
    if(photoParams.get('vue')==='vollee-emergence'){
     const f=emergenceMosaicCamera(world,mosaic);
     if(f)posteFrame={...f,eye:4.7,targetX:113,targetZ:-10,rise:2.5,fov:42};
    }
    if(flight&&sections&&photoParams.get('vollee-emergence')!=='avant'){
     addEmergenceFlight(scene,flight,world.groundY);
     const previous=world.blocked;world.blocked=(x,z,r=.35)=>previous(x,z,r)||emergenceFlightBlocks(flight,x,z,r);
     $('scene').dataset.emergenceFlight='ready';
    }
    if(!background&&window.__quartierDebug)window.__quartierDebug.emergenceFlight=flight;
    if(photoParams.get('vue')==='bord-boulevard-emergence')posteFrame=emergenceFrontageCamera(world)??posteFrame;
    if(photoParams.get('bord-boulevard-emergence')!=='avant'){
     const frontage=planEmergenceFrontage(world);
     addEmergenceFrontage(scene,world,frontage);
     const previous=world.blocked;
     world.blocked=(x,z,r=.35)=>previous(x,z,r)||emergenceFrontageBlocks(frontage,x,z,r);
     $('scene').dataset.emergenceFrontage=JSON.stringify([frontage.fence.length,frontage.paving.length]);
     if(!background&&window.__quartierDebug)window.__quartierDebug.emergenceFrontage=frontage;
    }
    if(photoParams.get('vue')==='cour-sud-emergence')posteFrame=emergenceTowerCourtCamera(world)??posteFrame;
    const southCourt=addEmergenceTowerCourt(scene,world,photoParams.get('cour-sud-emergence')!=='avant');
    $('scene').dataset.emergenceSouthCourt=String(southCourt.length);
    const wingFloor=addEmergenceWingFloor(scene,world,photoParams.get('sol-colonnade-emergence')!=='avant');
    $('scene').dataset.emergenceWingFloor=String(wingFloor.length);
    if(photoParams.get('vue')==='parvis-bas-emergence'){
     const f=emergenceMosaicCamera(world,mosaic);
     if(f)posteFrame={...f,targetX:113,targetZ:-9,rise:1.75,fov:41};
    }
   }
  }
  if(residencesEnabled){
   const courtyard=photoParams.get('cour-residences')!=='avant';
   const court=addResidenceCourt(scene,world,courtyard);
   if(courtyard&&court.palms.length){
    const blocked=world.blocked;
    world.blocked=(x,z,r=.35)=>blocked(x,z,r)||court.palms.some(p=>Math.hypot(p.x-x,p.z-z)<r+.13);
   }
   if(!background&&window.__quartierDebug)window.__quartierDebug.residenceCourt=court;
   if(courtyard){
    const showPool=photoParams.get('piscine-residences')!=='avant';
    const pool=addResidencePool(scene,world,showPool);
    if(pool&&showPool){
     const surface=world.surfaceY,blocked=world.blocked;
     world.surfaceY=(x,z)=>Math.max(surface(x,z),pool.support(x,z));
     world.blocked=(x,z,r=.35)=>blocked(x,z,r)||pool.blocked(x,z,r);
    }
    if(!background&&window.__quartierDebug)window.__quartierDebug.residencePool=pool;
    const showFountain=photoParams.get('fontaine-residences')!=='avant';
    const fountain=addResidenceFountain(scene,world,showFountain);
    if(fountain&&showFountain){
     const surface=world.surfaceY,blocked=world.blocked;
     world.surfaceY=(x,z)=>Math.max(surface(x,z),fountain.support(x,z));
     world.blocked=(x,z,r=.35)=>blocked(x,z,r)||fountain.blocked(x,z,r);
    }
    if(!background&&window.__quartierDebug)window.__quartierDebug.residenceFountain=fountain;
    if(pool&&showPool&&fountain&&showFountain){
     const garden=addResidenceGarden(scene,world,photoParams.get('jardin-residences')!=='avant');
     $('scene').dataset.residenceGarden=JSON.stringify({paving:garden.paving.length,lawn:garden.lawn.length});
     if(!background&&window.__quartierDebug)window.__quartierDebug.residenceGarden=garden;
     const showBoundary=photoParams.get('cloture-residences')!=='avant';
     const boundary=addResidenceBoundary(scene,world,showBoundary);
     if(showBoundary&&boundary.panels.length){
      const blocked=world.blocked;
      world.blocked=(x,z,r=.35)=>blocked(x,z,r)||boundary.blocked(x,z,r);
     }
     if(!background&&window.__quartierDebug)window.__quartierDebug.residenceBoundary=boundary;
     const east=addResidenceEast(scene,world,photoParams.get('allee-est-residences')!=='avant');
     if(!background&&window.__quartierDebug)window.__quartierDebug.residenceEast=east;
     const showAnnex=photoParams.get('annexe-residences')!=='avant';
     const annex=addResidenceAnnex(scene,world,showAnnex);
     if(showAnnex&&annex){
      const blocked=world.blocked;
      world.blocked=(x,z,r=.35)=>blocked(x,z,r)||annex.blocked(x,z,r);
     }
     if(!background&&window.__quartierDebug)window.__quartierDebug.residenceAnnex=annex;
     if(annex&&showAnnex){
      const threshold=addResidenceThreshold(scene,world,annex,photoParams.get('abords-annexe')!=='avant');
      if(!background&&window.__quartierDebug)window.__quartierDebug.residenceThreshold=threshold;
     }
    }
   }
   if(['cour-piscine','piscine-ensemble'].includes(photoParams.get('vue')))posteFrame=residencePoolCamera(world,photoParams.get('vue')==='piscine-ensemble')??posteFrame;
   if(['fontaine-ensemble','cour-fontaine'].includes(photoParams.get('vue')))posteFrame=residenceFountainCamera(world,photoParams.get('vue')==='fontaine-ensemble')??posteFrame;
   if(['residences-est','residences-est-sol'].includes(photoParams.get('vue')))posteFrame=residenceEastCamera(world,photoParams.get('vue')==='residences-est')??posteFrame;
   if(['annexe-residences','annexe-residences-sol'].includes(photoParams.get('vue')))posteFrame=residenceAnnexCamera(world,photoParams.get('vue')==='annexe-residences')??posteFrame;
   if(['abords-annexe','abords-annexe-sol'].includes(photoParams.get('vue')))posteFrame=residenceThresholdCamera(world,photoParams.get('vue')==='abords-annexe')??posteFrame;
   if(['arcades-residences','arcades-residences-large'].includes(photoParams.get('vue')))posteFrame=residencePortalCamera(world,photoParams.get('vue')==='arcades-residences-large')??posteFrame;
   if(photoParams.get('vue')==='cloture-residences')posteFrame=residenceBoundaryCamera(world)??posteFrame;
   if(photoParams.get('vue')==='jardin-residences')posteFrame=residenceGardenCamera(world)??posteFrame;
   if(photoParams.get('vue')==='cour-residences')posteFrame=residenceCourtCamera(world)??posteFrame;
  }
  if(merinaEnabled&&merinaStreet){
   const corner=addMerinaCorner(scene,world,photoParams.get('coin-merina')!=='avant');
   $('scene').dataset.merinaCorner=String(corner.strips.length);
   if(!background&&window.__quartierDebug)window.__quartierDebug.merinaCorner=corner;
  }
  if(artEnabled&&['coin-merina','retour-merina'].includes(photoParams.get('vue')))
   posteFrame=merinaCornerCamera(world,photoParams.get('vue')==='retour-merina')??merinaStreetCamera(world)??posteFrame;
  if(artEnabled&&['horizon-merina','residences-photo'].includes(photoParams.get('vue')))posteFrame=residenceCamera(world,photoParams.get('vue')==='residences-photo')??posteFrame;
  if(artEnabled&&photoParams.get('vue')==='merina-rue')posteFrame=merinaStreetCamera(world)??posteFrame;
  if(artEnabled&&photoParams.get('vue')==='merina')posteFrame=merinaCamera(world)??posteFrame;
  if(sniEnabled&&photoParams.get('vue')==='sni-reference')posteFrame=(photoParams.get('cadrage-sni')==='avant'?sniEntryCamera(world):sniReferenceCamera(world)??sniEntryCamera(world))??posteFrame;

  if(isPoste){
   // No invented roadside shops around the historic square. Do not mask
   // traffic, the documented storefronts, or the interactive story entrance.
   $('scene').dataset.posteStalls='0';
   $('scene').dataset.posteWalkers='0';
   if(!background&&window.__quartierDebug)window.__quartierDebug.posteStands=[];
  }
  tropicalGroves=addTropicalGroves(scene,world,landscapeData.areas,[...hubs,spawn,position,...protectedSites,...(posteStands?.spots||[]),...(streetLife.sites||[])],materials.grass,visualAssets,landscapeData.trees);
  document.querySelector('#scene').dataset.additionalGreenery=String(tropicalGroves.count);
  if(contextEnabled){
   posteContext=addPosteContext(scene,world,[spawn,position,...hubs,...protectedSites,...(posteStands?.spots||[])]);
   const previous=world.blocked;world.blocked=(x,z,r=.35)=>previous(x,z,r)||posteContext.blocked(x,z,r);
   $('scene').dataset.posteContext=JSON.stringify({kiosks:posteContext.kiosks.length,trees:posteContext.trees.length,dashes:posteContext.dashes});
  }
  if(artEnabled&&photoParams.get('vue')==='passage')posteFrame=posteZebraCamera(world)??posteFrame;
  if(artEnabled&&photoParams.get('bordures')!=='avant'){
   if(photoParams.get('vue')==='pointe-ilot')posteFrame=posteIslandTipCamera(world)??posteFrame;
   if(photoParams.get('vue')==='ilot-sud-ouest')posteFrame=southwestWalksCamera(world)??posteFrame;
   if(photoParams.get('vue')==='rive-opposee')posteFrame=posteOtherBankCamera(world)??posteFrame;
   const pedAreas=gardenEnabled?[...gardenAreas,...landscapeData.areas.filter(a=>String(a.id)===POSTE_OTHER_BANK)]:gardenAreas;
   const ped=addPostePedestrian(scene,world,pedAreas,[spawn,position,...hubs,...protectedSites,...(posteStands?.spots||[])],
    {layeredRim:photoParams.get('rive-ilot')!=='avant',otherBank:photoParams.get('rive-opposee')!=='avant',tip:photoParams.get('pointe-ilot')!=='avant'});
   const southwestWalks=addSouthwestWalks(scene,world,pedAreas,[spawn,position,...hubs,...protectedSites],photoParams.get('allees-sud-ouest')!=='avant');
   $('scene').dataset.posteSouthwestWalks=String(southwestWalks.length);
   $('scene').dataset.posteOtherBank=String(ped.otherBank);
   $('scene').dataset.posteIslandTip=String(ped.tip);
   $('scene').dataset.posteIslandRim=String(ped.rim);
   const previous=world.blocked;world.blocked=(x,z,r=.35)=>previous(x,z,r)||ped.blocked(x,z,r);
   $('scene').dataset.postePedestrian=JSON.stringify({curbs:ped.curbs,rails:ped.rails,stripes:ped.stripes});
  }
  soundSites=streetSources(data.places,world.buildings,streetLife?.sites,posteStands?.spots);
  updateContacts=createContactShadows(scene);
  if(background)await nextSlice();
  residents=await addResidents(scene,world,[...hubs,spawn,position,...protectedSites],position,streetLife,lifeSites,artEnabled?{x:58,z:-101,office:photoParams.get("trafic-ptt")!=="avant",sni:sniStreetEnabled,sniWalk:photoParams.get('pietons-sni')!=='avant',sniWardrobe:photoParams.get('tenues-sni')!=='avant'}:null);
  if(artEnabled){
   posteArt=addPosteArt(scene,world,realPerson,{garden:gardenEnabled,gardenAreas,organic:detailEnabled,protectedSites:[spawn,...protectedSites,...(posteStands?.spots||[])]});
   $('scene').dataset.posteArt=String(posteArt.count);
   if(posteArt.planting){
    const planting=posteArt.planting;
    $('scene').dataset.posteGarden=JSON.stringify(Object.fromEntries(Object.entries(planting).map(([k,v])=>[k,k==='trees'&&!detailEnabled?0:v.length])));
    const previous=world.blocked;
    world.blocked=(x,z,r=.35)=>previous(x,z,r)||planting.palms.some(p=>Math.hypot(p.x-x,p.z-z)<r+.28*p.size)||
     detailEnabled&&planting.trees.some(p=>Math.hypot(p.x-x,p.z-z)<r+.32);
   }
  }
  if(detailEnabled){
   const porch=camtelPorchPlan(world.buildings.find(b=>b.id===CAMTEL_TOWER));
   if(['porche-camtel','seuil-tour-camtel'].includes(photoParams.get('vue'))){
    const frame=camtelPorchCamera(world,porch);
    if(frame)posteFrame=photoParams.get('vue')==='seuil-tour-camtel'?{...frame,eye:5.2,rise:.7,fov:32}:frame;
   }
   const porchColumns=camtelPorchEnabled?addCamtelPorch(scene,porch,{threshold:photoParams.get('seuil-tour-camtel')!=='avant'}):0;
   $('scene').dataset.camtelPorch=String(porchColumns);
   if(['parvis-tour-camtel','jardin-tour-camtel'].includes(photoParams.get('vue')))posteFrame=camtelCourtCamera(world,porch)??posteFrame;
   const towerCourt=porchColumns&&photoParams.get('parvis-tour-camtel')!=='avant'?addCamtelCourt(scene,world,porch,sidewalkTex):null;
   $('scene').dataset.camtelTowerCourt=String(towerCourt?.stone.length??0);
   const tourGardens=towerCourt&&photoParams.get('jardin-tour-camtel')!=='avant'?addCamtelGardens(scene,world,porch):null;
   $('scene').dataset.camtelTowerHedges=String(tourGardens?.hedges.length??0);
   const roof=camtelRoofEnabled?addCamtelRoof(scene,camtelRoofPlan(world.buildings)):null;
   $('scene').dataset.camtelRoof=JSON.stringify(roof);
   const roofSigns=roof&&photoParams.get('enseigne-camtel')!=='avant'?addCamtelRoofSigns(scene,camtelRoofSigns(world.buildings,!!porchColumns)):0;
   $('scene').dataset.camtelRoofSigns=String(roofSigns);
   const camtel=addCamtelFront(scene,world,contextEnabled&&photoParams.get('facades')!=='avant'&&photoParams.get('camtel')!=='avant',photoParams.get('socle-camtel')!=='avant');
   const signs=posteIslandSignPlan(world,gardenAreas,[spawn,...protectedSites,...(posteStands?.spots||[])]);
   if(photoParams.get('vue')==='panneaux-ilot')posteFrame=posteIslandSignCamera(world,signs)??posteFrame;
   if(signs&&photoParams.get('panneaux-ilot')!=='avant'){
    addPosteIslandSigns(scene,world,signs,{green:photoParams.get('panneaux-verts-ilot')!=='avant'});
    $('scene').dataset.posteIslandSigns=JSON.stringify(signs);
   }
   posteDetails=addPosteDetails(scene,world,[spawn,...protectedSites,...(posteStands?.spots||[]),...(posteContext?.kiosks||[])],contextEnabled,!!camtel,photoParams.get('ecran-camtel')!=='avant');
   $('scene').dataset.posteDetails=JSON.stringify({billboards:posteDetails.billboards,lights:posteDetails.lights,blue:posteDetails.blue,media:posteDetails.media,camtel,horizon:world.buildings.filter(b=>b.visualStatus==='poste-horizon-estimate').length});
  }
  if(pilotStart){
   const final=posteSpawn(world,(x,z)=>streetLife?.blocked(x,z,.65)||residents?.blocked(x,z));
   if(final){
    const wasSpawn=position.distanceToSquared(spawn)<.01;
    spawn.set(final.x,world.surfaceY(final.x,final.z),final.z);defaultSpawnYaw=posteArrivalYaw(final);
    if(wasSpawn){position.copy(spawn);yaw=defaultSpawnYaw;}
   }
  }
  $('scene')?.setAttribute('data-traffic',String(residents.traffic.agents.length));
  if(!background&&window.__quartierDebug){window.__quartierDebug.posteTraffic=residents.traffic;window.__quartierDebug.sniWalkers=residents.people.filter(p=>p.sniLocal);}

 return {root:scene,streetBounds:baseline?null:staticStreets(T,world.chunks),instanceFrustum:createInstanceFrustum(scene),distanceLods:createDistanceLods(scene),forks,spawn,position,yaw,paths,sectorId,currentSector,departures,northRoute,world,data,landscapeData,elevation,materials,infill,landscape,streetLife,groundCover,tropicalGroves,soundSites,residents,updateContacts,hubs,props,places,neighborhoods,lifeSites,refDebug,postePilot,posteStands,posteArt,posteDetails,posteContext,shopfronts,defaultSpawnYaw,posteFrame};
}
let candidateId=null,candidateSince=0;
let standby=null,buildingId=null,preferredAxis=null,retryAfter=0,lastCheck=0;
async function warm(target){
 buildingId=target;
 const info=$('scene').dataset;
 delete info.preparedSector;
 try{
  if(standby){
   const old=standby;standby=null;
   old.distanceLods?.dispose();
   await discardStage(old.root,scene);
  }
  standby=await assembleSector(target,state.modelId,true,POSTE_STREET_VIEW);
  standby.miniMap=await assemble(mapSteps(0,0,false,standby.data),true,3);
  info.preparedSector=target;
 }catch(error){
  if(standby?.sectorId===target){info.preparedSector=target;return;}
  console.warn('Secteur indisponible',target,error);
  retryAfter=performance.now()+8000;
  toast('Connexion interrompue. Nouvelle tentative dans quelques secondes.');
 }finally{buildingId=null;}
}
async function takePassengerTrip(offer,returnTarget){
 const e=episode(state);
 if((firstRoute()&&!atPickup())||!e||!passengerAvailable()||!rideOffers(sectorId,siteFor(e),state.money).some(o=>o.target===offer.target&&o.mode===offer.mode&&o.price===offer.price&&o.affordable))return;
 if(buildingId){toast('Une rue est encore en cours de chargement. Réessaie dans un instant.');return;}
 passengerTrip=true;
 let incoming=null;
 dialog(offer.name.toUpperCase(),'En route vers '+e.district,offer.mode==='moto'?'Le pilote te tend un casque. « On y va, asso. »':'Le chauffeur prévient : « Je te dépose avant le carrefour, après c’est bloqué. »',[]);
 ambience.tripCue(offer.mode);
 try{
  if(standby?.sectorId===offer.target){incoming=standby;standby=null;}
  else{
   if(standby){const old=standby;standby=null;old.distanceLods?.dispose();await discardStage(old.root,scene);}
   incoming=await assembleSector(offer.target,state.modelId,true,POSTE_STREET_VIEW);
  }
  const arrivalTarget=e.stop?incoming.postePilot?.[e.stop]:incoming.hubs.find(h=>h.person===e.person);
  const arrival=rideArrival(arrivalTarget,(x,z)=>available(incoming,{x,z},false,0)&&!incoming.world.roadSurfaceAt(x,z));
  if(!arrival)throw Error('Aucun point de dépose libre');
  const leaving=currentStage;
  const previous=storeSectorState(state,sectorId,{x:position.x,z:position.z},yaw);
  state=loadSectorState(previous,offer.target);
  // Local errands belong to their original sector, never interrupt this trip.
  state.active=null;
  advanceLife(state.life,offer.minutes,.5);
  state.money-=offer.price;
  scene.remove(leaving.root);
  leaving.miniMap=miniMapBase;
  standby=leaving;currentStage=incoming;incoming=null;
  candidateId=null;preferredAxis=currentStage.northRoute?.axis;
  near=nearLife=waypoint=selectedPlace=null;
  posteNear=postePhoto=false;pitch=0;yaw=arrival.yaw;
  position.set(arrival.x,currentStage.world.surfaceY(arrival.x,arrival.z),arrival.z);
  installSector(currentStage);
  world.update(position.x,position.z,range);
  updateView(0,0);setOverlay(null);updateLocalContext(true);lifeCommit('Arrivée à '+e.district+' · −'+offer.price+' FCFA. Le repère vert est tout près.');
  const url=new URL(location.href);
  url.searchParams.set('sector',sectorId);url.searchParams.delete('etape');url.searchParams.delete('vue');
  history.replaceState(null,'',url);
 }catch(error){
  if(incoming){incoming.distanceLods?.dispose();await discardStage(incoming.root,scene);}
  setOverlay(returnTarget);toast('Trajet indisponible. Réessaie ou continue à pied.');
  console.warn('Trajet passager',error);
 }finally{passengerTrip=false;}
}
function tickSector(ms){
 if(ms-lastCheck<110||career(state.life).ride?.sector===sectorId||neighborhoodRun)return;
 lastCheck=ms;
 const link=linkTransition(world.links,sectorId,position,departures);
 const next=link===undefined?chooseRoute(departures,currentStage.forks,position,mission()?.axis||preferredAxis):link;
 if(!next){candidateId=null;return;}
 if(next.id===sectorId||buildingId)return;
 if(standby?.sectorId!==next.id){
  // Ignore a short-lived nearest-road change at a junction.
  if(candidateId!==next.id){candidateId=next.id;candidateSince=ms;}
  if(ms>retryAfter&&(next.enter||ms-candidateSince>=320))void warm(next.id);
  return;
 }
 if(!next.enter)return;
 const incoming=standby,previousYaw=yaw;
 let p=reproject(position,data.origin,incoming.data.origin);
 if(!available(incoming,p,driving,yaw))return;
 const previous=storeSectorState(state,sectorId,driving?{x:spawn.x,z:spawn.z}:{x:position.x,z:position.z},previousYaw);
 state=loadSectorState(previous,next.id);
 if(driving){residents.detachCar(driving);incoming.residents.attachCar(driving);}
 scene.remove(currentStage.root);
 currentStage.miniMap=miniMapBase;
 standby=currentStage;currentStage=incoming;
 candidateId=null;
 preferredAxis=next.axis||incoming.northRoute?.axis;
 near=nearLife=waypoint=selectedPlace=null;
 posteNear=postePhoto=false;
 position.set(p.x,incoming.world.surfaceY(p.x,p.z)+(driving?.025:0),p.z);
 if(driving)driving.position.copy(position);
 installSector(incoming);
 world.update(position.x,position.z,range);
 updateView(0,0);updateLocalContext();save();
 const url=new URL(location.href);
 url.searchParams.delete('sector');
 url.searchParams.delete('etape');url.searchParams.delete('vue');
 history.replaceState(null,'',url);
 $('scene').dataset.preparedSector=standby.sectorId;
}
function installSector(stage){
 $('scene').dataset.sector=stage.sectorId;
 ({sectorId,currentSector,departures,northRoute,world,data,landscapeData,elevation,materials,infill,landscape,streetLife,groundCover,tropicalGroves,soundSites,residents,updateContacts,hubs,props,places,neighborhoods,lifeSites,refDebug,postePilot,posteStands,posteArt,posteDetails,posteContext,shopfronts,defaultSpawnYaw,posteFrame}=stage);
 scene.add(stage.root);
 shadowCadence.reset();
 if(window.__quartierDebug)Object.assign(window.__quartierDebug,{scene,world,elevation,position,posteTraffic:residents.traffic});
 spawn.copy(stage.spawn);
 if(state.active&&(!hubs[state.active.to]||!Number.isFinite(state.active.reward)))state.active=null;
 fullMapBase=null;miniMapBase=stage.miniMap??null;
 setupSectorUI(stage.paths);bindPlaces();
}

async function init(requestedModel,fluidMode=false){
 try{
  renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:startup.antialias&&!fluidMode,powerPreference:startup.light?'default':'high-performance'});
  $('scene').dataset.mobileMode=startup.light?'light':'normal';
  $('scene').dataset.antialias=String(renderer.getContext().getContextAttributes().antialias);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;renderer.shadowMap.type=T.PCFSoftShadowMap;
  chooseQuality('auto');
  progress('Chargement des rues de Yaoundé…',12);
  const first=await assembleSector(sectorId,requestedModel,false,posteFrame);
  position.copy(first.position);yaw=first.yaw;
  installSector(first);currentStage=first;
  selectLight(dayMode);
  applyDaylight();world.update(position.x,position.z,range);hud();ready=true;
  progress('Prêt.',100);$('loading').hidden=true;requestAnimationFrame(frame);
  $('scene').dataset.streetAccessories='complete';
  return true;
 }catch(error){
  console.error(error);
  const webgl=/WebGL|context/i.test(error?.message||'');
  $('loadText').textContent=webgl?'Le navigateur n’a pas pu démarrer la 3D. Sur iPhone, ouvre O-Kmer directement dans Safari puis réessaie.':'Le quartier n’a pas pu se charger. Réessaie, de préférence en Wi-Fi.';
  if(!startup.light)$('retryLight').hidden=false;
  $('retry').hidden=false;return false;
 }
}

let fullMapBase=null,miniMapBase=null;
const MINI_EXTENT=700,MINI_SCALE=1.1;
function buildMapCache(w,h,full){
 const steps=mapSteps(w,h,full,data);
 let step=steps.next();
 while(!step.done)step=steps.next();
 return step.value;
}
function* mapSteps(w,h,full,geometry){
 let batch=0;
 const off=document.createElement('canvas');
 off.width=full?w:Math.round(MINI_EXTENT*2*MINI_SCALE);
 off.height=full?h:Math.round(MINI_EXTENT*2*MINI_SCALE);
 const ctx=off.getContext('2d'),scale=full?Math.min(w,h)/1400:MINI_SCALE;
 ctx.fillStyle='#1d3228';ctx.fillRect(0,0,off.width,off.height);
 ctx.save();ctx.translate(off.width/2,off.height/2);ctx.scale(scale,scale);
 ctx.fillStyle='#50604b';
 for(const b of geometry.buildings){if(++batch%96===0)yield;ctx.beginPath();b.points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();}
 ctx.strokeStyle='#a1a48e';
 for(const road of geometry.roads){if(++batch%64===0)yield;ctx.lineWidth=full?3:4;ctx.beginPath();road.points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
 if(full){for(const p of places){ctx.fillStyle='#9fb7a2';ctx.beginPath();ctx.arc(p.point[0],p.point[1],5,0,Math.PI*2);ctx.fill();}}
 ctx.restore();
 return off;
}

function drawMap(canvas,full=false){
 if(!data)return;
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,scale=full?Math.min(w,h)/1400:MINI_SCALE,cx=full?0:position.x,cz=full?0:position.z;
 if(full){
  if(!fullMapBase||fullMapBase.width!==w||fullMapBase.height!==h)fullMapBase=buildMapCache(w,h,true);
  ctx.drawImage(fullMapBase,0,0);
 }else{
  if(!miniMapBase)miniMapBase=buildMapCache(w,h,false);
  ctx.fillStyle='#1d3228';ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w/2,h/2);
  ctx.drawImage(miniMapBase,-(cx+MINI_EXTENT)*MINI_SCALE,-(cz+MINI_EXTENT)*MINI_SCALE);
  ctx.restore();
 }
 ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,scale);ctx.translate(-cx,-cz);
 if(!cityTrail()&&world.links?.length)paintLinks(ctx,world.links,scale);
 if(northRoute&&!cityTrail()&&(full||sectorId!=='poste-centrale'))for(const route of departures)paintRoute(ctx,route,scale,full);
 const trail=cityTrail(),contact=cityContact();
 if(trail&&!contact&&!state.active&&!waypoint){
  ctx.beginPath();
  trail.points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));
  ctx.strokeStyle='#55f6a0';ctx.lineWidth=(full?5:7)/scale;ctx.stroke();
  const outward=trail.axis===mission().axis&&trail.stop.m<mission().tile*820?1:-1;
  let previous=-Infinity;
  for(let i=1;i<trail.points.length;i++){
   const [x,z,m]=trail.points[i],[a,b]=trail.points[i-1];
   if(m-previous<(full?155:56))continue;
   previous=m;
   ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2((z-b)*outward,(x-a)*outward));
   ctx.scale(1/scale,1/scale);ctx.beginPath();ctx.moveTo(-7,-8);ctx.lineTo(3,0);ctx.lineTo(-7,8);
   ctx.strokeStyle='#eeffe8';ctx.lineWidth=4;ctx.stroke();ctx.restore();
  }
 }
 if(full&&world.westRoute)westLabels(ctx,data.places,scale);
 for(const hub of hubs){
  ctx.fillStyle=hub===contact||state.active?.to===hub.id?'#92df9a':'#edc36a';
  ctx.beginPath();ctx.arc(hub.x,hub.z,full?9:4,0,Math.PI*2);ctx.fill();
  if(full){ctx.fillStyle='#f0e2b9';ctx.font='20px Arial';ctx.fillText(hub.name,hub.x+14,hub.z-12);}
 }
 if(waypoint){ctx.strokeStyle='#9fe4c3';ctx.lineWidth=2/scale;ctx.strokeRect(waypoint.point[0]-8/scale,waypoint.point[1]-8/scale,16/scale,16/scale);}
 const stop=pilotStop();
 const target=waypoint?{x:waypoint.point[0],z:waypoint.point[1]}:state.active?hubs[state.active.to]:contact||stop;
 if(target){
  const dx=target.x-cx,dz=target.z-cz;
  const t=full?1:Math.min(1,(Math.min(w,h)/2-15)/(scale*Math.hypot(dx,dz)||1));
  ctx.beginPath();ctx.arc(cx+dx*t,cz+dz*t,(full?7:10)/scale,0,Math.PI*2);
  ctx.fillStyle='#78ffab';ctx.fill();ctx.strokeStyle='#143932';ctx.lineWidth=2/scale;ctx.stroke();
 }
 ctx.translate(position.x,position.z);ctx.rotate(-yaw);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-8/scale);ctx.lineTo(-5/scale,5/scale);ctx.lineTo(5/scale,5/scale);ctx.closePath();ctx.fill();ctx.restore();
}

function updateNear(){
 const stop=pilotStop(),pickup=stop&&outingAt('gas-pickup'),target=pickup?depotPoint(stop):stop;
 posteNear=!!target&&!driving&&Math.hypot(target.x-position.x,target.z-position.z)<(pickup?1.8:3);
 near=null;
 for(const h of hubs){
  const d=Math.hypot(h.x-position.x,h.z-position.z);
  if(d<5)near=h;
  if(d<20&&!state.visited.includes(h.id)){state.visited.push(h.id);save();toast(`Lieu découvert : ${h.name}`);}
  h.label.visible=(h===cityContact()||state.active?.to===h.id)&&d<25;if(h.contact){h.contact.g.visible=d<100;if(d<6)h.contact.g.rotation.y=Math.atan2(position.x-h.x,position.z-h.z);if(h.contact.g.visible)h.contact.animate(moveClock,false,d<5?'talk':'idle');}
  h.mesh.material.color.set(h===cityContact()||state.active?.to===h.id?'#92df9a':'#e4c473');
 }
 nearLife=null;let best=5.1;for(const s of lifeSites){if(s.kind==='garage'&&state.profileId!=='chauffeur')continue;if(s.kind==='school'&&state.profileId!=='lyceen'||s.kind==='institute'&&state.profileId!=='etudiant')continue;const d=Math.hypot(s.x-position.x,s.z-position.z);if(d<best){best=d;nearLife=s;}}
 for(const [i,p] of (residents?.people||[]).entries()){if(!p.g.visible||p.stationary)continue;const d=p.g.position.distanceTo(position);if(d<2.0&&d<best){best=d;nearLife={kind:'person',id:p.id||'person-'+i,name:'Parler à '+p.name,personName:p.name,activity:p.activity};}}
 for(const list of [residents?.cars,residents?.motorcycles])for(const v of list||[]){const d=v.position.distanceTo(position);if(v.visible&&!v.userData.parkedOnly&&d<3.6&&d<best){best=d;nearLife={kind:'vehicle',vehicle:v,name:v.userData.bike?'Monter sur la moto':'Monter dans le véhicule'};}}
 if(near&&nearLife?.kind!=='garage'&&Math.hypot(near.x-position.x,near.z-position.z)<best)nearLife=null;
 const checkpoint=neighborhoodRun?.points[neighborhoodRun.index];walkNear=!!checkpoint&&!driving&&Math.hypot(checkpoint.x-position.x,checkpoint.z-position.z)<=2.5;
 $('interaction').hidden=(!near&&!nearLife&&!driving&&!walkNear&&!posteNear)||!!overlay;
 $('interaction').textContent=posteNear?'E / A · '+(localKiosk()?'Entrer au kiosque de foot':atPickup()?'Héler un taxi':outingAt('shift')||outingAt('gas-return')||outingAt('eat')?'Entrer chez tante Flo':PILOT_STEPS[postePilot.step]?.name||'Parler au chauffeur'):walkNear?'E / A · Valider le point de passage':driving?(state.profileId==='chauffeur'&&!driving.userData.bike?'E / A · Service taxi (à l’arrêt)':'E / A · Descendre (à l’arrêt)'):nearLife?`E / A · ${nearLife.name}`:near?`E / A · ${state.active?.to===near.id?(Number.isInteger(state.active.story)?'Poursuivre le chapitre':'Terminer le service'):near.name}`:'';

 const contact=cityContact();
 if(contact&&!state.active&&!waypoint){
  $('distance').textContent=Math.round(Math.hypot(contact.x-position.x,contact.z-position.z))+' m';
  const e=episode(state);
  if(!driving&&posteNear&&e&&!overlay&&!localKiosk()&&!atPickup())$('interaction').textContent=e.stop==='shop'?(state.radio.opening==='home'?'E / A · Entrer chez tante Flo':'E / A · Entrer chez Ma Flo'):e.step==='delivery'?'E / A · Acheter le gaz':e.step==='gas-pickup'?'E / A · Ramasser la bouteille':'E / A · Parler à Tonton Jo';
  if(!driving&&!posteNear&&near===contact&&!overlay)$('interaction').textContent='E / A · Parler à '+contact.person;
 }
 if(!overlay&&tunnelAt(sectorId,currentSector.origin,position)&&(!driving||Math.abs(driveSpeed)<.5)){
  $('interaction').hidden=false;
  $('interaction').textContent='E / A · Traverser le tunnel';
 }
 if(state.active){
  const h=hubs[state.active.to];if(!h)return;
  $('distance').textContent=Math.round(Math.hypot(h.x-position.x,h.z-position.z))+' m à vol d’oiseau';
 }
}


let driving=null,driveSpeed=0,driveDistance=0;
const riders=new WeakMap();
function releaseVehicle(){
 if(driving)riders.get(driving)?.removeFromParent();
 driving=null;driveSpeed=0;$('touchRun').textContent='Courir';$('speed').textContent='';
}
function enterVehicle(v){
 if(driving||!v)return;
 if(v.userData.bike){
  if(!v.userData.aligned){
   orientTrafficBike(v);v.rotateY(-Math.PI/2);v.userData.aligned=true;
  }
  if(!riders.has(v)){
   const rider=realPerson(5,{baseOnly:true,height:1.62,style:state.style||'blue'}).g;
   if(seatMotorcyclist(rider,5))riders.set(v,rider);
  }
  if(riders.has(v))v.add(riders.get(v));
 }
 driving=v;driveSpeed=0;driveDistance=0;
 const direction=new T.Vector3(1,0,0).applyQuaternion(v.quaternion);
 yaw=Math.atan2(-direction.x,-direction.z);pitch=-.16;position.copy(v.position);
 $('touchRun').textContent='Accélérer';
 toast(coarse?'Accélérer + stick pour tourner · stick vers le bas pour freiner':'Flèches ou ZQSD / WASD · E à l’arrêt pour descendre');
}
function exitVehicle(){if(!driving)return;if(Math.abs(driveSpeed)>.4){toast('Arrête le véhicule avant de descendre.');return;}const v=driving;for(const side of [1,-1])for(const offset of [1.7,2.2,3]){const x=v.position.x+Math.cos(yaw)*offset*side,z=v.position.z-Math.sin(yaw)*offset*side;if(world.blocked(x,z,.45)||streetLife?.blocked(x,z,.45)||residents?.blocked(x,z))continue;releaseVehicle();position.set(x,world.surfaceY(x,z),z);save();toast('Tu es descendu du véhicule.');return;}toast('Pas assez d’espace pour descendre ici.');}
function updateDriving(actions,dt){
 const v=driving,bike=v.userData.bike,c=career(state.life);
 const canMove=bike||state.profileId!=='chauffeur'||(c.fuel>0&&c.condition>0);
 const step=driveStep(driveSpeed,yaw,actions,dt,bike,canMove);
 const {axle,half,radius}=vehicleSpace(bike);
 const x=v.position.x+step.dx,z=v.position.z+step.dz,rotation=step.yaw+Math.PI/2;
 const cos=Math.cos(rotation),sin=Math.sin(rotation);
 const stop=()=>{driveSpeed=0;$('speed').textContent='0 KM/H';};
 const near=(o,r)=>o!==v&&(x-o.position.x)**2+(z-o.position.z)**2<r*r;
 if(residents.traffic.blocked(x,z)||residents.cars.some(o=>near(o,bike?2.1:3))||
    residents.motorcycles.some(o=>near(o,bike?1.12:2))||
    residents.people.some(p=>p.g.visible&&near(p.g,bike?.83:1.9)))return stop();
 const surface=(u,w)=>{
  const a=x+cos*u+sin*w,b=z-sin*u+cos*w;
  if(Math.abs(a)>640||Math.abs(b)>640||world.blocked(a,b,radius)||streetLife?.blocked(a,b,radius))return NaN;
  return world.surfaceY(a,b);
 };
 const a=surface(axle,half),b=surface(axle,-half),d=surface(-axle,half),e=surface(-axle,-half),base=surface(0,0);
 const spread=Math.max(a,b,d,e,base)-Math.min(a,b,d,e,base);
 if(!Number.isFinite(spread)||spread>(bike?.85:1.6))return stop();
 yaw=step.yaw;driveSpeed=step.speed;
 const sx=(a+b-d-e)/(4*axle),sz=(a+d-b-e)/(4*half);
 const up=new T.Vector3(-sx,1,-sz).normalize(),vertical=new T.Vector3(0,1,0);
 v.quaternion.setFromAxisAngle(vertical,rotation).multiply(new T.Quaternion().setFromUnitVectors(vertical,up));
 const floor=Math.max(base,a-axle*sx-half*sz,b-axle*sx+half*sz,d+axle*sx-half*sz,e+axle*sx+half*sz);
 v.position.set(x,floor+.025,z);position.copy(v.position);
 const moved=Math.hypot(step.dx,step.dz);driveDistance+=moved;
 if(!bike)driveFuel(state.life,moved);
 if(driveDistance>60)markTask(state.life,'drive');
 $('speed').textContent=Math.round(Math.abs(driveSpeed)*3.6)+' KM/H';
}

let last=0,frames=0,elapsed=0,lastSave=0,lastMap=0,menuAxis=false,previousPadB=false,continuousPlayerFrame=false;
const walkingBlocked=(x,z)=>world.blocked(x,z)||streetLife?.blocked(x,z)||residents?.blocked(x,z)||
 (residents&&pedestrianInWay(residents.people,position,x,z));
let lastDialogFrame=-Infinity,gestureStart=0,lastStage;
function frame(ms){
 requestAnimationFrame(frame);
 const raw=last?(ms-last)/1000:0,dt=Math.min(raw||.016,.05);last=ms;
 const activePlayerFrame=playing&&!overlay&&!document.hidden&&!photoActive();
 const playerDt=playerMotionTime(raw,activePlayerFrame&&continuousPlayerFrame),motionSteps=playerMotionSteps(playerDt),motionStep=playerDt/motionSteps;
 continuousPlayerFrame=activePlayerFrame;
 const stats=report?.(ms,activePlayerFrame);
 if(stats){
  meter.hidden=false;
  meter.textContent='Entrée '+firstFrame+' s · '+stats.fps+' i/s · '+qualityFrame+'\nMédiane '+stats.median+' ms · P95 '+stats.p95+' ms · '+stats.stalls+' > 100 ms'+'\n'+renderer.info.render.calls+' dessins · '+Math.round(renderer.info.render.triangles/1000)+' k triangles';
 }
 const actions=input.sample(!!driving);
 if(document.hidden)return;
 let pads=[];try{pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean);}catch{}
 const pad=pads.find(p=>p.mapping==='standard');
 const device=pad?'MANETTE':coarse?'TACTILE':'CLAVIER / SOURIS';
 if($('device').textContent!==device)$('device').textContent=device;
 const b=!!pad?.buttons[1]?.pressed;

 if(overlay){
  if((actions.pausePressed||(b&&!previousPadB))&&playing){closeActiveOverlay();}
  else if(pad){
   const axis=pad.axes[1]||0,buttons=[...$(overlay).querySelectorAll('button,select,a,input')].filter(el=>!el.hidden);
   if(Math.abs(axis)>.6&&!menuAxis){let index=buttons.indexOf(document.activeElement);index=(index+(axis>0?1:-1)+buttons.length)%buttons.length;buttons[index]?.focus();}
   menuAxis=Math.abs(axis)>.6;
   if(actions.interactPressed&&document.activeElement?.tagName==='BUTTON')document.activeElement.click();
  }
 }else if(playing){
  if(actions.pausePressed)setOverlay('pausePanel');
  else if(activePlayerFrame){
   if(!driving)yaw-=actions.lookX*dt*2.2;pitch=Math.max(-1.25,Math.min(1.2,pitch-actions.lookY*dt*1.6));
   if(!driving&&input.keys.has('ArrowLeft'))yaw+=dt*1.5;if(!driving&&input.keys.has('ArrowRight'))yaw-=dt*1.5;
   if(interior){for(let i=0;i<motionSteps&&interior&&!overlay;i++)updateInterior({...actions,interactPressed:i===0&&actions.interactPressed},motionStep);}else if(driving){footVelocity.x=footVelocity.z=0;for(let i=0;i<motionSteps;i++)updateDriving(actions,motionStep);updateView(0,playerDt);updateNear();if(actions.interactPressed)interact();}else{
   const speed=playerPace(actions.run,state.life.energy,state.life.satiety);
   const cos=Math.cos(yaw),sin=Math.sin(yaw);
   const tx=(actions.moveX*cos-actions.moveY*sin)*speed,tz=(-actions.moveY*cos-actions.moveX*sin)*speed;
   const ox=position.x,oz=position.z;
   for(let i=0;i<motionSteps;i++)stepWalkingPosition(position,footVelocity,tx,tz,motionStep,walkingBlocked);
   const moved=Math.hypot(position.x-ox,position.z-oz);if(moved>.0001)avatarFacing=Math.atan2(position.x-ox,position.z-oz);
   state.distance+=moved;walkToday+=moved;if(walkToday>=150)markTask(state.life,'walk');const stepLength=avatar?.stepLength||stride(moved/Math.max(.001,playerDt))/2;if(moved>0){const road=world.roadSurfaceAt(position.x,position.z);ambience.walk(moved,!road||road.unpaved,stepLength);}walkTime+=moved*Math.PI/stepLength;
   const gy=world.surfaceY(position.x,position.z);
   position.y=gy;
   updateView(moved,playerDt);
   $('speed').textContent=moved?Math.round(speed*3.6)+' KM/H':'';
   updateNear();
   if(actions.interactPressed)interact();
   }
  }
 }else{
  const gy=world.surfaceY(position.x,position.z);
  camera.position.set(position.x,gy+2.4,position.z);camera.rotation.set(-.03,yaw+.12,0,'YXZ');
 }
 previousPadB=b;
 const stage=overlay==='dialogPanel'&&$('dialogPanel').dataset.phone;
 const holding=!!(stage&&playerPhone&&avatarRoot.visible&&!interior&&!driving&&innerWidth>=840);
 if(holding)framePhone();
 else if(phoneView){
  camera.position.copy(phoneView.position);camera.quaternion.copy(phoneView.rotation);phoneView=null;
 }
 $('dialogPanel').classList.toggle('handheld',holding);
 // Keep input responsive without paying
 // for a full city render on every refresh behind the blurred conversation.
 if(playing&&['dialogPanel','pausePanel','sourcesPanel'].includes(overlay)&&!photoActive()){
  autoQuality.discard();
  frames=elapsed=0;
  const delta=ms-lastDialogFrame;
  if(stage!==lastStage){gestureStart=ms;lastStage=stage;}
  if(delta<(holding&&ms-gestureStart<850?40:overlay==='dialogPanel'?100:200))return;
  if(holding){
   const elapsed=Math.min(.1,delta/1000);
   moveClock+=elapsed;
   avatar.animate(moveClock,false,'idle');
   playerPhone.step(stage,elapsed);
  }
  lastDialogFrame=ms;
 }else{lastDialogFrame=-Infinity;lastStage=null;}

 if(playing&&!overlay&&!document.hidden&&!interior&&!photoActive())tickSector(ms);
 if(playing&&!overlay&&!document.hidden){lifeTick+=dt;if(lifeTick>=1){advanceLife(state.life,lifeTick*1.1);lifeTick=0;syncLifeTime();updateLifeHud();}}
 if(Math.abs(dayHour-lastDay)>.03)applyDaylight();
 if(playing&&!overlay&&!document.hidden)sky?.drift(dt);
 sun.position.copy(position).addScaledVector(solar.sun,96);
 posteArt?.update(ms/1000);
 posteDetails?.update(ms/1000);
 posteStands?.update(dt,ms/1000,!!overlay||!playing||document.hidden);

 const populationView=photoActive()?photoPopulationFocus.set(posteFrame.x,world.surfaceY(posteFrame.x,posteFrame.z)+posteFrame.eye,posteFrame.z):position;
 const focus=populationView;
 if(!interior){landscape?.update(focus.x,focus.z,range);groundCover?.update(focus.x,focus.z,range);tropicalGroves?.update(focus.x,focus.z,range);}
 // A fixed comparison frame uses the same hour for light and street activity.
 // Normal play keeps residents on the saved mission clock.
 const streetMinute=photoActive()?dayHour*60:state.life.minute;
 if(!interior)residents?.update(dt,position,range,!!overlay||!playing||document.hidden,streetMinute,populationView);
 if(residents&&!interior)updateContacts(residents,photoActive()?null:avatarRoot,populationView);
 const soundActive=playing&&!overlay&&!document.hidden;
 const listenerYaw=photoActive()?Math.atan2(posteFrame.x-posteFrame.targetX,posteFrame.z-posteFrame.targetZ):yaw;
 const mix=soundActive&&!interior?streetMix(populationView,listenerYaw,streetMinute,soundSites,residents?.traffic.agents,residents?.people):{};
 ambience.update(soundActive,ambienceMode(),mix);
 if(!interior)ambience.animalSounds(residents?.fauna.animals,populationView,ambienceMode());
 sun.target.position.set(position.x,position.y,position.z);
 if(!interior){world.update(focus.x,focus.z,photoActive()?Math.max(range,520):range);streetLife?.update(focus.x,focus.z,range);}
 heldBottle.visible=!!(playing&&!driving&&!interior&&!photoActive()&&viewMode==='first'&&outingAt('gas-return'));
 depotBottle.visible=!!(playing&&postePilot&&!interior&&outingAt('gas-pickup')&&!photoActive());
 if(depotBottle.visible){
  const {x,z}=depotPoint(postePilot.taxi);
  depotBottle.position.set(x,world.surfaceY(x,z),z);
 }
 if(postePilot){
  const stop=pilotStop();
  for(const key of ['shop','taxi','kiosk','pickup'])if(postePilot[key]){
   const point=postePilot[key];point.marker.visible=point===stop&&!photoActive();
   if(point.caption)point.caption.visible=point.marker.visible&&state.radio?.opening==='home'&&Math.hypot(position.x-point.x,position.z-point.z)<20;
  }
  const cab=postePilot.taxi,d=Math.hypot(position.x-cab.x,position.z-cab.z);
  cab.actor.g.visible=d<95;
  if(d<95){
   if(d<7)cab.actor.g.rotation.y=Math.atan2(position.x-cab.x,position.z-cab.z);
   cab.actor.animate(moveClock,false,d<4?'talk':'idle');
  }
 }
 for(const obj of props)obj.visible=obj.position.distanceTo(populationView)<(obj.userData.treeChunk?Math.min(range,190):range);

 if(ms-lastMap>180){
  updateLocalContext();
  if(!overlay)drawMap($('minimap'));
  if(overlay==='fullMap'&&playing)drawMap($('largeMap'),true);
  const road=world.nearestRoad(position.x,position.z);$('street').textContent=road?.name||'Yaoundé';
  $('coords').textContent=(data.origin[1]-position.z/111320).toFixed(5)+' N · '+(data.origin[0]+position.x/(111320*Math.cos(data.origin[1]*Math.PI/180))).toFixed(5)+' E';
  lastMap=ms;
 }
 if(playing&&ms-lastSave>10000){save();lastSave=ms;}
 const framing=photoActive();
 if(document.hidden||!playing){frames=0;elapsed=0;}
 else if(raw>0){
  frames++;elapsed+=raw;
  if(elapsed>=1){$('fps').textContent=Math.round(frames/elapsed)+' FPS';frames=0;elapsed=0;}
 }
 if(document.hidden||overlay||!playing||framing)autoQuality.discard();
 else if(quality==='auto')autoQuality.sample(raw);
 applyQuality();
 const refreshShadow=shadowCadence.update({mode:shadowMode,exterior:!interior,view:framing?posteFrame:'walk',x:position.x,z:position.z,hour:dayHour});
 renderer.shadowMap.needsUpdate=refreshShadow;
 if(window.__quartierDebug){
  const stats=window.__quartierDebug.shadowFrames??={rendered:0,refreshed:0};
  stats.rendered++;
  if(refreshShadow)stats.refreshed++;
 }
 document.body.classList.toggle('postePhoto',framing);
 currentStage?.streetBounds?.(camera,quality==='auto'&&shadowMode==='off'&&!framing&&!interior);
 currentStage?.instanceFrustum.update(camera,quality==='auto'&&shadowMode==='off'&&!framing&&!interior);
 if(framing){
  const v=posteFrame;
  photoCamera.aspect=innerWidth/innerHeight;photoCamera.fov=posteFrameFov(v,photoCamera.aspect);photoCamera.updateProjectionMatrix();
  photoCamera.position.set(v.x,world.surfaceY(v.x,v.z)+v.eye,v.z);
  photoCamera.lookAt(v.targetX,world.groundY(v.targetX,v.targetZ)+v.rise,v.targetZ);
  renderer.render(scene,photoCamera);
 }else if(interior){camera.position.copy(interior.position).add(new T.Vector3(0,1.65,0));camera.rotation.set(pitch,yaw,0,'YXZ');renderer.render(interior.scene,camera);}else{
  const lods=currentStage?.distanceLods;
  lods?.apply(camera,quality==='auto'&&(autoQuality.mode==='minimum'||!baseline&&autoQuality.mode==='fluid'));
  try{renderer.render(scene,camera);}finally{lods?.restore();}
 }
 if(report&&playing&&firstFrame===undefined){
  firstFrame=((performance.now()-loadStarted)/1000).toFixed(1);
  meter.hidden=false;meter.textContent='Entrée '+firstFrame+' s · mesure en cours';
 }
 const renderInfo=renderer.info.render;
 const canvas=$('scene');
 if(canvas.dataset.drawCalls!==String(renderInfo.calls))canvas.dataset.drawCalls=String(renderInfo.calls);
 if(canvas.dataset.triangles!==String(renderInfo.triangles))canvas.dataset.triangles=String(renderInfo.triangles);
}

function applyDaylight(){
 if(!renderer)return;lastDay=dayHour;
 solar=daylight(dayHour);
 sky?.light(solar);
 const {warm,evening,horizon}=solar;
 sun.color.set('#fff5df').lerp(new T.Color('#ff9b50'),warm);
 sun.intensity=solar.direct;
 scene.environmentIntensity=.53-evening*.34;
 scene.fog.color.copy(horizon);
 if(scene.background?.isColor)scene.background.copy(horizon);
 renderer.toneMappingExposure=solar.exposure;
 const hemi=scene.children.find(o=>o.isHemisphereLight);
 if(hemi){
  hemi.intensity=solar.ambient;
  hemi.color.set('#d5eaff').lerp(new T.Color('#a69cc4'),evening);
  hemi.groundColor.set('#97846b').lerp(new T.Color('#655145'),evening);
 }
 if($('timeLabel'))$('timeLabel').textContent=dayHour<11?'Matin':dayHour<17?'Après-midi':'Soirée';
}

$('daytime').onchange=e=>{selectLight(e.target.value);applyDaylight();};
$('musicVolume').oninput=e=>ambience.setMusicVolume(Number(e.target.value)/100);
$('soundVolume').oninput=e=>{ambience.setVolume(Number(e.target.value)/100);$('audioStatus').textContent=Number(e.target.value)?'Ambiance activée · effets synthétisés':'Son coupé';ambience.start().catch(()=>{$('audioStatus').textContent='Son indisponible.';});};
$('diagToggle').onchange=e=>{state.diagHud=!!e.target.checked;syncDiagUI();save();};
addEventListener('visibilitychange',()=>{continuousPlayerFrame=false;ambience.update(playing&&!overlay&&!document.hidden,ambienceMode());});

$('modelChoice').dataset.saved=state.modelId||'auto';$('profileChoice').value=state.profileId;$('appearanceChoice').value=state.appearance??'auto';$('startCamera').value=viewMode;
function profilePreview(){const p=PROFILES[$('profileChoice').value]||PROFILES.default;$('profileSummary').textContent=p.goal+' · Parcours prototype, activités simplifiées.';}
$('profileChoice').value=state.profileId;
function toggleView(){viewMode=viewMode==='third'?'first':'third';state.viewMode=viewMode;pitch=viewMode==='third'?-.22:0;toast(viewMode==='third'?'Vue à la troisième personne':'Vue à la première personne');save();}
$('cameraToggle').onclick=()=>{toggleView();setOverlay(null);};$('lifeJournal').onclick=showLifeJournal;
$('play').onclick=async()=>{
 if(starting||playing)return;
 loadStarted=performance.now();starting=true;titlePlaylist.close();$('play').disabled=true;ambience.start().catch(()=>{});
 const requestedModel=studio?$('modelChoice').value:(state.modelId||'auto');
 studio?.dispose();studio=null;
 state.appearance=$('appearanceChoice').value;
 $('welcome').hidden=true;$('loading').hidden=false;
 const slow=setTimeout(()=>{if(starting){$('loadHint').textContent='Le premier lancement peut prendre un moment. Garde cette page ouverte.';if(!startup.light)$('retryLight').hidden=false;}},12000);
 const fluidMode=fluidModeAvailable&&($('fluidMode')?.checked??photoParams.get('fluidite')==='1');
 if(fluidModeAvailable){
  const url=new URL(location.href);
  if(fluidMode)url.searchParams.set('fluidite','1');else url.searchParams.delete('fluidite');
  if(url.href!==location.href)history.replaceState(null,'',url);
 }
 const loaded=await init(requestedModel,fluidMode);clearTimeout(slow);
 if(!loaded){starting=false;$('play').disabled=false;return;}
 starting=false;
 const profile=$('profileChoice').value;if(PROFILES[profile]&&profile!==state.profileId){state.lifeProfiles[state.profileId]=state.life;state.profileId=profile;state.life=restoreLife(state.lifeProfiles[profile],profile);walkToday=0;const home=lifeSites.find(s=>s.kind==='home');position.copy(spawn);yaw=defaultSpawnYaw;}
 const appearance=$('appearanceChoice').value;state.appearance=appearance;viewMode=$('startCamera').value;state.viewMode=viewMode;pitch=viewMode==='third'?-.22:0;refreshAvatar();selectLight(dayMode);save();
 ambience.start().catch(()=>{$('audioStatus').textContent='Son indisponible sur ce navigateur.';});
 playing=true;document.body.classList.add('inGame');setOverlay(null);const ride=career(state.life).ride;if(ride?.sector===sectorId)locateSite(ride.destination);
 updateView(0,0);
 if(postePilot&&!photoActive()&&!state.radio&&!state.active&&!ride&&!activeStory(state)){
  radio.start();syncOpeningPhone();
 }else if(openingPending(state.radio)&&!photoActive()){
  syncOpeningPhone();ambience.phoneSignal(state.radio.opening==='call');
 }else if(!northRoute&&!postePilot&&!state.introSeen&&!state.active&&hubs.length>1){const first=[...hubs].sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z))[0];dialog('JUNIOR','Trouver sa place','Salut ! Moi, c’est Junior. Bienvenue au quartier. Ici, il faut apprendre à connaître les gens, trouver de quoi vivre et se faire une place. Viens, je vais te présenter quelqu’un qui connaît bien le coin.',[['Rencontrer les habitants',()=>{state.introSeen=true;state.tutorialSeen=true;save();offerStory(first);showHints();}],['Explorer librement',()=>{state.introSeen=true;save();showHints();}]]);}else if(!state.tutorialSeen){showHints();state.tutorialSeen=true;save();}
 updateLocalContext(true);
};
$('menuButton').onclick=()=>{if(ready&&playing&&!passengerTrip)setOverlay(overlay==='pausePanel'?null:'pausePanel');};
$('resume').onclick=()=>{ambience.start().catch(()=>{});setOverlay(null);};
$('mapButton').onclick=()=>setOverlay('fullMap','pausePanel');
$('closeMap').onclick=()=>closeActiveOverlay();
$('sourcesButton').onclick=()=>setOverlay('sourcesPanel','pausePanel');
$('closeSources').onclick=()=>setOverlay('pausePanel');
$('quality').onchange=e=>chooseQuality(e.target.value);
$('sharpImage').onchange=e=>{
 sharpImage=e.target.checked;
 const url=new URL(location.href);
 url.searchParams.set('net',sharpImage?'1':'0');
 history.replaceState(null,'',url);
 qualityFrame='';applyQuality();
};
$('unstuck').onclick=()=>{leaveInterior();releaseVehicle();position.copy(spawn);save();setOverlay(null);toast('Retour au point de départ.');};
$('newGameButton').onclick=()=>dialog('QUARTIER LIBRE','Nouvelle partie ?',openingPreview?'Cette action réinitialise uniquement la partie d’essai, sans toucher à ta partie normale.':'Cette action réinitialise uniquement ta sauvegarde Quartier Libre sur cet appareil (FCFA, respect, services et repères découverts).',[['Confirmer la nouvelle partie',()=>resetGameProgress()],['Annuler']],'pausePanel');

addEventListener('keydown',e=>{
 if(e.target?.closest?.('input,textarea,select'))return;
 if(passengerTrip)return;
 if(e.code==='KeyP'&&playing&&!overlay&&!e.repeat)phoneMenu();
 if(e.code==='KeyV'&&playing&&!overlay&&!e.repeat)toggleView();
 if(e.code==='KeyH'&&playing&&!overlay&&!e.repeat)showHints();
 if(e.code==='KeyM'&&playing&&!e.repeat&&(!overlay||overlay==='fullMap'))setOverlay(overlay==='fullMap'?(overlayReturn==='pausePanel'?'pausePanel':null):'fullMap');
 if(e.code==='F7'&&playing&&photoActive()&&!overlay&&!e.repeat){e.preventDefault();posteFrame=posteFrame===POSTE_RIGHT_VIEW?POSTE_VIEW:POSTE_RIGHT_VIEW;return;}
 if(e.code==='F8'&&playing&&!overlay&&!interior&&!driving&&!e.repeat&&sectorId===POSTE_PILOT.sector){e.preventDefault();postePhoto=!postePhoto;syncLifeTime();applyDaylight();return;}
 if(e.code==='F9'&&playing&&!e.repeat&&!driving&&!interior){const rz=world?.refZone?.spawnPoint;if(rz){position.set(rz.x,world.surfaceY(rz.x,rz.z),rz.z);toast(referenceName());}}
 if(e.code==='F10'&&!e.repeat&&refDebug){refDebug.visible=!refDebug.visible;toast(refDebug.visible?'Debug zone de référence activé':'Debug désactivé');}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)&&!overlay)e.preventDefault();
});

function lookStart(e){if(!playing||overlay)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);}
function lookMove(e){if(drag?.id!==e.pointerId||overlay)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(!driving)yaw-=dx*.003;pitch=Math.max(-1.25,Math.min(1.2,pitch-dy*.003));}
for(const el of [$('scene'),$('lookZone')]){el.onpointerdown=lookStart;el.onpointermove=lookMove;el.onpointerup=el.onpointercancel=()=>drag=null;}

const stick=$('stick');
function stickMove(e){
 if(stickId!==e.pointerId)return;
 const rect=stick.getBoundingClientRect(),radius=rect.width*.36;
 let x=(e.clientX-rect.left-rect.width/2)/radius,y=(e.clientY-rect.top-rect.height/2)/radius;
 const len=Math.hypot(x,y);if(len>1){x/=len;y/=len;}
 input.setTouch({moveX:x,moveY:-y});$('stickKnob').style.transform=`translate(${x*radius}px,${y*radius}px)`;
}
stick.onpointerdown=e=>{if(overlay)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e);};
stick.onpointermove=stickMove;
stick.onpointerup=stick.onpointercancel=()=>{stickId=null;input.setTouch({moveX:0,moveY:0});$('stickKnob').style.transform='';};
$('touchRun').onpointerdown=e=>{e.preventDefault();$('touchRun').setPointerCapture(e.pointerId);input.setTouch({run:true});};
$('touchRun').onpointerup=$('touchRun').onpointercancel=()=>input.setTouch({run:false});
// Wait for click, not pointerdown: a dialogue opened under the finger could receive the release's click.
$('touchInteract').onclick=()=>{
 if(!playing||overlay||photoActive())return;
 input.setTouch({interact:true});
 input.setTouch({interact:false});
};

addEventListener('blur',()=>{drag=null;stickId=null;$('stickKnob').style.transform='';if(playing&&!overlay)setOverlay('pausePanel');});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(renderer){qualityFrame='';applyQuality();}});
addEventListener('pagehide',()=>{if(ready)save();});

$('retryLight').onclick=()=>location.assign(mobileReloadUrl(location.href));
$('scene').addEventListener('webglcontextlost',event=>{
 event.preventDefault();
 if(ready)save();
 playing=false;document.body.classList.remove('inGame');
 $('loadText').textContent='La 3D s’est arrêtée. Ferme les autres onglets puis relance O-Kmer dans Safari ou Chrome.';
 $('loading').hidden=false;$('retry').hidden=false;
 $('retryLight').hidden=startup.light;
});
window.__okmerBootReady=true;
welcomeInit();
