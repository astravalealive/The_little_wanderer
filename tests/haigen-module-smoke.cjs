'use strict';
require('./scenery-chunk-relocation.cjs');
require('./resident-memory-entry-replay.cjs');
require('./resident-historical-memory.cjs');
require('./elf-plant-lesson.cjs');
require('./trader-timber-lesson.cjs');
require('./reputation-local.cjs');
require('./save-backup-preview.cjs');
require('./save-migration-matrix.cjs');
require('./firsthand-field-refinement.cjs');
require('./firsthand-route-warning.cjs');
require('./sibling-successful-route.cjs');
require('./sibling-temporary-route-recovery.cjs');
require('./sibling-resource-sightings.cjs');
require('./sibling-practical-proficiency.cjs');
require('./ember-kitchen-recall.cjs');
require('./ember-stair-traffic.cjs');
require('./optional-navigation-fallback.cjs');
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync('haigen.html','utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
const engine=scripts.find(p=>/haigen-engine-v\d+\.js$/.test(p));
assert(engine,'Engine missing');
for(const path of scripts){assert(fs.existsSync(path),path+' missing');new vm.Script(fs.readFileSync(path,'utf8'),{filename:path});}
const source=fs.readFileSync(engine,'utf8');
const ctx=vm.createContext({});
ctx.window=ctx;
for(const path of scripts.slice(0,scripts.indexOf(engine))){
 vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
}
const referenced=new Set([...source.matchAll(/window\.(Haigen\w+)/g)].map(match=>match[1]));
assert(referenced.size>0,'No engine module dependencies found');
for(const name of referenced)assert.ok(ctx[name],name+' missing before the engine loads');
console.log('Script syntax and '+referenced.size+' engine module dependencies passed.');

const choreState={autonomy:true,daytime:20,x:0,y:0,hunger:80,health:100,energy:80,campChoreJournal:[
 {id:1,day:19,job:'store',detail:1,owner:'haigen'},
 {id:2,day:19,job:'eggs',detail:1,owner:'inca'}
]};
const actor={x:10,y:0}, mind={needs:{hunger:80,health:100,energy:80},inventory:{}};
const live={sharedEncounterCheck:0,autoPause:0};let unsafe=false,needOwner='inca',cancelled;
ctx.performance={now:()=>100};
const props={state:choreState,dist:()=>10,nightStrength:()=>0,playerMotion:{},think(){},incaRemember(){},mindWrite(){},save(){},
 campDanger:()=>unsafe,sharedCampNeeds:()=>[{job:'fire',line:'The campfire needs timber.',owner:needOwner}],clearSiblingSpeech(line){cancelled=line?.[1];}};
const tick=(ms=1000)=>ctx.HaigenSharedEncounter(ms,actor,mind,props,live);
const spoken=()=>Array.from(live.siblingTalk.lines,l=>l[1]).join(' ');
assert.ok(tick());
assert.match(spoken(),/1 piece of timber/);assert.match(spoken(),/1 egg for camp/);assert.match(spoken(),/needs timber/);
assert.ok(tick()); // Haigen speaks, Inca has not yet.
unsafe=true;assert.equal(tick(),false);assert.match(cancelled,/1 piece of timber/);
assert.equal(choreState.sharedSiblingBond.choreReports.join(','),'1');
unsafe=false;choreState.daytime+=13;assert.ok(tick());
assert.doesNotMatch(spoken(),/piece of timber/);assert.match(spoken(),/1 egg for camp/);
for(let i=0;live.siblingTalk&&i<8;i++)tick(4200);
assert.equal(live.siblingTalk,null);
assert.equal(choreState.sharedSiblingBond.choreReports.join(','),'1,2');
choreState.daytime+=13;assert.ok(tick());
assert.equal(choreState.sharedSiblingBond.memories.at(-1).kind,'conversation'); // no immediate shortage repeat
choreState.playerInstruction={};assert.equal(tick(),false);
choreState.playerInstruction=null;needOwner='haigen';
choreState.daytime+=13;assert.ok(tick());
assert.equal(live.siblingTalk.lines[1].slice(0,2).join(':'),'haigen:I’ve got that one.');
choreState.raftAfloat=true;assert.equal(tick(),false);
choreState.raftAfloat=false;choreState.daytime+=13;assert.ok(tick());
mind.needs.energy=31;assert.equal(tick(),false);
mind.needs.energy=80;choreState.daytime+=13;
choreState.campChoreJournal=[{id:3,day:choreState.daytime,job:'eggs',detail:-1,owner:'inca'},{id:4,day:'old',job:'fire',detail:'loaded',owner:'haigen'}];
choreState.sharedSiblingBond.choreReports={old:true};assert.ok(tick());
assert.notEqual(choreState.sharedSiblingBond.memories.at(-1).kind,'chores-report');
assert.ok(source.includes('state.nestEggs>=2&&Math.floor(10-state.eggs)>=1&&dist(a,chickenNest)<650'));
console.log('Camp dialogue checks passed: singular counts, interrupted report recovery, deduplication and duty ownership.');

const choreSrc=source.slice(source.indexOf('const campChoreClaims=new Map();'),source.indexOf('function autoFireChore(dt)'));
const es={autonomy:true,energy:80,hunger:80,structures:[],coopTier:1,nestEggs:5,eggs:0,woodStorageTier:1,wood:30,woodStored:0,daytime:20,incaMind:{needs:{energy:80,hunger:80}}};
const inca={ready:true,x:1,y:0};let now=1000,threat=false;
const cs=vm.createContext({chosenCampCompanion:{phase:'idle'},state:es,incaActor:inca,cottage:{x:0,y:0},chickenNest:{x:0,y:0},woodPlot:{x:0,y:0},controlledSibling:'haigen',homeInside:false,visitorRoom:false,incaVisit:false,
 dist:()=>1,time:1000,nightStrength:()=>0,campDanger:()=>threat,woodStoreLimit:()=>80,performance:{now:()=>now}});
vm.runInContext(choreSrc,cs);
assert.equal(cs.claimCampChore('eggs','inca'),true);
assert.equal(cs.claimCampChore('eggs','haigen'),false);
inca.ready=false;
assert.equal(cs.claimCampChore('eggs','haigen'),true); // no wait for an unavailable sibling
inca.ready=true;es.playerInstruction={};
cs.pruneCampChoreClaims(now);
assert.equal(cs.claimCampChore('eggs','inca'),true);
assert.equal(cs.claimCampChore('eggs','haigen'),false);
es.playerInstruction=null;threat=true;
cs.pruneCampChoreClaims(now);
assert.equal(cs.claimCampChore('eggs','haigen'),false);
assert.equal(cs.claimCampChore('eggs','inca'),false);
threat=false;
assert.equal(cs.claimCampChore('eggs','haigen'),false); // give the preferred owner its window
now+=3500;
assert.equal(cs.claimCampChore('eggs','haigen'),true); // do not idle indefinitely
es.eggs=9.5;cs.pruneCampChoreClaims(now);
assert.equal(cs.claimCampChore('eggs','inca'),false);
assert.equal(cs.claimCampChore('eggs','haigen'),false);
es.woodStored=79.5;
assert.equal(cs.claimCampChore('store','haigen'),false);
assert.equal(cs.claimCampChore('store','inca'),false);
console.log('Camp chore checks passed: exclusive claims, availability fallback, order preemption, danger, and whole-item capacity.');

es.woodStored=79.5;
assert.equal(cs.claimCampChore('store','inca'),false);
es.woodStored=70;cs.finishCampChore('store','haigen',10);
assert.equal(cs.preferredCampChoreOwner('store'),'inca');
cs.state=JSON.parse(JSON.stringify(es));
assert.equal(cs.preferredCampChoreOwner('store'),'inca');
cs.finishCampChore('fire','haigen','loaded');
cs.finishCampChore('fire','inca','lit');
assert.equal(cs.state.campChoreJournal.filter(v=>v.job==='fire').map(v=>v.detail).join(','),'loaded,lit');
// An authored outbuilding can sit outside the old home radius. Its useful
// approach overlaps camp, but it cannot assign chores to an arbitrary traveller.
cs.dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
cs.woodPlot={x:922,y:0};cs.chickenNest={x:-565,y:0};
Object.assign(cs.state,{woodStored:60,eggs:0,y:0});
for(const x of [430,509,511,600,810,922]){
 cs.state.x=x;
 assert.ok(cs.campChoreEligible('store','haigen',now),'connected timber route at '+x);
}
assert.equal(cs.haigenCampWorkNearby('home'),false);
assert.equal(cs.haigenCampWorkNearby('fire'),false);
cs.state.x=-565;
assert.equal(cs.campChoreEligible('eggs','haigen',now),true);
cs.state.x=1700;
assert.equal(cs.campChoreEligible('store','haigen',now),false);
threat=true;cs.state.x=922;
assert.equal(cs.campChoreEligible('store','haigen',now),false);
threat=false;


const woodSrc=source.slice(source.indexOf('function looseWoodReady(o)'),source.indexOf('function collectLooseWood(o)'));
const log={kind:'log',seed:10};
const wc=vm.createContext({woodCarryLimit:10,state:{wood:9,looseWoodTaken:{}}});
wc.gainWood=n=>{const added=Math.min(n,10-wc.state.wood);wc.state.wood+=added;return added;};
vm.runInContext(source.slice(source.indexOf('const siblingPracticalKinds='),source.indexOf('function takeRipeBerries(o)'))+'\n'+woodSrc,wc);
assert.equal(wc.claimFallenTimber(log),false);
assert.equal(wc.state.wood,9);assert.equal(wc.state.looseWoodTaken[log.seed],undefined);
wc.state.wood=8;assert.equal(wc.claimFallenTimber(log,'haigen'),true);assert.equal(wc.siblingPracticalSkills('haigen').woodcraft,1);
assert.equal(wc.state.wood,10);assert.equal(wc.claimFallenTimber(log),false);
const mealSrc=source.slice(source.indexOf('const sharedCampMeals'),source.indexOf('function autoCampChores(dt)'));
const mc=vm.createContext({state:{food:0,eggs:2,fish:1,berries:0}});
vm.runInContext(mealSrc,mc);
assert.ok(mc.campMealRecipe(true)); // Inca starts toward the fire.
assert.equal(mc.cookCampMeal(false),'fried eggs'); // Haigen cooks first.
assert.equal(mc.cookCampMeal(true),null);
assert.equal(mc.state.eggs,0);assert.equal(mc.state.fish,1);assert.equal(mc.state.food,1);
console.log('Camp supply checks passed: persisted turns, separate fire records, whole timber bundles and no double-spent ingredients.');

const farmSrc=source.slice(source.indexOf('const teamCropId='),source.indexOf('function farmSceneryClear('));
const testHaigen={x:0,y:0,vegetables:0,autonomy:true,gardenTier:1,farmDutyTurn:'inca',energy:80,hunger:80,autoSteps:0,incaMind:{needs:{energy:80,hunger:80}}};
const testInca={x:0,y:0,ready:true};
let ripe=false,planted=false,reserve=2,clock=1000;const poses=[],plans=[];
const fc=vm.createContext({state:testHaigen,incaActor:testInca,incaVisit:false,controlledSibling:'haigen',homeInside:false,visitorRoom:false,
 vegetableBasket:()=>0,vegetableBasketLimit:4,playerMotion:{},gardenCrops:['peas'],gardenPlot:{x:0,y:0},gatheringUntil:[0,0],performance:{now:()=>clock},time:1000,nightStrength:()=>0,campDanger:()=>false,
 dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),farmPlans:()=>({}),farmDimensions:()=>({w:360,h:250}),gardenCapacity:()=>1,
 gardenSlot:()=>({ready:701}),gardenCropRipe:()=>ripe,farmOccupied:()=>planted,autoGardenCanSow:()=>reserve>=2,farmCropPoint:()=>({x:20,y:10}),
 gardenPlant:()=>{reserve--;planted=true;return true;},harvestGarden:()=>{ripe=false;planted=false;testHaigen.vegetables++;reserve++;return true;},
 gatheringPose:inca=>poses.push(inca?'inca':'haigen'),save(){},incaRemember(){},autoPlan(){},
 incaWalkTo:(goal)=>{plans.push(goal);Object.assign(testInca,goal);return true;},
 autoTravel:(goal)=>{plans.push(goal);Object.assign(testHaigen,goal);return true;},
 moveIncaOutside(dx,dy){testInca.x+=dx;testInca.y+=dy;},resolveSolidMovement(x,y,nx,ny){return {x:nx,y:ny};}});
vm.runInContext('let autoPause=0;'+farmSrc,fc);
assert.equal(fc.farmWork(testHaigen,50),false); // Inca's turn.
for(let j=0;j<12&&!planted;j++)fc.farmWork(testInca,50,true);
assert.equal(planted,true);assert.equal(reserve,1);assert.equal(poses.join(','),'inca');
assert.ok(Math.hypot(testInca.x-20,testInca.y-10)<=5);assert.equal(testHaigen.farmDutyTurn,'haigen');
ripe=true;
testHaigen.teamOrders=[{ref:{kind:'crop',id:'peas:0:701'}}];
assert.equal(fc.farmTask(false,true),null,'ordinary rotation leaves the exact marked planting for its order');
testHaigen.teamOrders=[{ref:{kind:'crop',id:'peas:0:700'}}];
assert.equal(fc.farmTask(false,true).id,'peas:0:true','a later planting is not reserved by a stale order');
testHaigen.teamOrders=[];testHaigen.x=190;testHaigen.y=-10;
for(let j=0;j<35&&ripe;j++)fc.farmWork(testHaigen,50,false,true);
assert.equal(testHaigen.vegetables,1);assert.equal(poses.join(','),'inca,haigen');
assert.equal(plans[0].x,0);assert.ok(plans[0].y< -125);
assert.ok(Math.hypot(testHaigen.x-20,testHaigen.y-10)<=5);assert.equal(testHaigen.farmDutyTurn,'inca');
reserve=1;assert.equal(fc.farmTask(true),null);
assert.ok(source.includes("if(stage==='ripe'){const cx=Math.round(x),cy=Math.round(y-dh-6);"));
console.log('Garden checks passed: alternating sow/harvest, crouching in the bed, gate approach and seed reserve.');

const sourceRange=(first,last)=>source.slice(source.indexOf(first),source.indexOf(last,source.indexOf(first)));
const rdraw=[],noop=()=>{};
const rc=vm.createContext({Image:class{},time:123,autoStand:()=>true,wildlifeLandBlocked:()=>false,state:{coopTier:1},coopPlot:{x:1010,y:1272},ctx:{save:noop,restore:noop,translate:noop,beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,clip:()=>rdraw.push('clip'),drawImage:(...args)=>rdraw.push(args.slice(1))}});
vm.runInContext(sourceRange('const foodStoreSize=', 'function openFoodStore(')+sourceRange('const ironsideBannerArt=', 'function drawCampRodent(')+sourceRange('function coopSize(tier)', 'const woodShedArt='),rc);
assert.equal(vm.runInContext('foodStorageArt',rc),null,'do not request pantry art until its renderer needs it');
for(const saveState of [{},{campTier:4,structures:[{kind:'campfire'}]}]){
 rc.state=saveState;
 rdraw.length=0;
 vm.runInContext('Object.assign(visibleFoodStoreArt(),{complete:true,naturalWidth:312,naturalHeight:184}); initFoodStore(); initFoodStore(); drawFoodStore();',rc);
 assert.equal(rdraw.length,1);assert.deepEqual(rdraw[0],[2081,1914,390,230]);
 assert.equal(vm.runInContext('campRodents.length',rc),5);
}
rdraw.length=0;
vm.runInContext('foodStorageArt.onerror(); Object.assign(foodStorageArt,{complete:true,naturalWidth:1600,naturalHeight:600});drawFoodStore();',rc);
assert.deepEqual(rdraw,[[1284,128,312,184,2081,1914,390,230]]);
rdraw.length=0;vm.runInContext('Object.assign(ironsideBannerArt,{complete:true,naturalWidth:1024,naturalHeight:1400});drawIronsideBanner();',rc);
assert.deepEqual(rdraw[0].slice(0,6),[0,0,256,700,0,0]);assert.equal(rdraw[1],'clip');assert.ok(rdraw.slice(2).some(args=>args[4]!==0));
rc.state={coopTier:1};const entrance=rc.coopEntrance();assert.equal(rc.coopTapped(entrance.x,entrance.y),true);assert.equal(rc.coopTapped(entrance.x+130,entrance.y),false);
const fire={kind:'campfire',x:12,y:0},fly={kind:'firefly',x:1,y:0};
const fireState={x:0,y:0,structures:[fly,fire]},fireReports=[];
const ic=vm.createContext({state:fireState,campsiteFire:()=>null,homeInside:false,visitorRoom:false,notify:v=>fireReports.push(v),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 fireLoaded:f=>!!f.loaded,loadCampfire:f=>{f.loaded=true;return true;},lightCampfire:f=>{f.lit=true;}});
vm.runInContext(sourceRange('function campfireAt(x,y,reach)', 'function interact(){'),ic);
assert.equal(ic.campfireAt(0,0,112),fire);assert.equal(ic.tapCampfire(1,0),true);assert.equal(fire.loaded,true);
assert.equal(ic.tapCampfire(1,0),true);assert.equal(fire.lit,true);
assert.equal(ic.tapCampfire(90,0),false);
ic.campsiteFire=()=>fire;
assert.equal(ic.tapCampfire(fire.x,fire.y-118),true);
assert.match(fireReports.at(-1),/campfire is burning/);
fire.lit=false;
assert.equal(ic.tapCampfire(fire.x,fire.y-118),false);

console.log('Camp rendering checks passed: single real-size food store, fixed banner anchor, coop entrance, and firefly overlap.');
const fx=vm.createContext({});vm.runInContext(sourceRange('function fireflyVisibleAtDusk(', 'function drawWoodlandCritter('),fx);
assert.equal(fx.fireflyVisibleAtDusk(true,true,0),false);
assert.equal(fx.fireflyVisibleAtDusk(true,true,.40),true);
assert.equal(fx.fireflyVisibleAtDusk(true,false,.12),true);

let tier=3;
const hc=vm.createContext({displayedHouseTier:()=>tier,cleanHouseArt:[null,{naturalWidth:660,naturalHeight:444},{naturalWidth:1536,naturalHeight:1024},{naturalWidth:1536,naturalHeight:1024},{naturalWidth:1536,naturalHeight:1024},{naturalWidth:1774,naturalHeight:887}],
 cottage:{x:1000,y:1000},state:{campTier:3},housePreviewTier:0});
vm.runInContext(sourceRange('function homeExteriorGeometry(', 'function drawCampHome(')+sourceRange('function homeExteriorBlocked(', 'function blockedByHomestead('),hc);
for(tier=2;tier<=5;tier++){
 const g=hc.homeExteriorGeometry();
 assert.equal(hc.homeDoorHit(g.doorX,g.stepY),true);
 assert.equal(hc.homeDoorHit(g.doorX+g.doorHalf+13,g.stepY),false);
 assert.equal(hc.homeDoorHit(g.doorX,g.doorTop-15),false);
 assert.equal(hc.homeExteriorBlocked(g.doorX,g.stepY),false);
 assert.equal(hc.homeExteriorBlocked(g.doorX+g.doorHalf+13,g.stepY),true);
 assert.ok(g.sortY>g.stepY&&g.sortY<g.baseY);
}
tier=1;assert.equal(hc.homeDoorHit(1035,1000),false);
console.log('Longhouse checks passed: shared door geometry, wall collision and facade depth anchor.');
require("./sibling-route-memory.cjs");
require("./first-ironside-clue.cjs");
require('./script-cache-contract.cjs');

const tracker=new ctx.HaigenNavigationWatchdog.BlockedStepTracker();
assert.equal(tracker.bump('a',1),false);assert.equal(tracker.bump('a',150),false);
assert.equal(tracker.bump('b',300),false);assert.equal(tracker.bump('b',450),false);assert.equal(tracker.bump('b',600),true);
const detour=ctx.HaigenNavigationWatchdog.detourAroundBlockedStep({x:0,y:0},0,{x:60,y:0},(x,y)=>x<=.1);
assert.ok(detour&&Math.abs(detour.y)>=55&&detour.x<=.1);
const order={directed:true},blockedInca={x:0,y:0,activity:order},target={x:100,y:0};
const navEnv={incaActor:blockedInca,incaMind:()=>({}),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),incaBlockedGoals:new Map(),incaRouteAvoid:new Map(),awakeningRoutes:new Map(),
 awakeningRoute:()=>[target],moveIncaOutside:()=>false,incaLand:x=>x<=.1,preserveGoal:true};
for(let n=0;n<3;n++){navEnv.time=n*150;blockedInca.retry=0;ctx.HaigenIncaWalkTo(target,50,3,navEnv);}
assert.equal(blockedInca.activity,order);
assert.ok(Math.abs(blockedInca.route[0].y)>=55);
const released=[],pointerMap=new Map([[1,{}],[2,{}]]),camera={x:0,y:0},look={x:80,y:20};
const cameraContext=vm.createContext({cameraTouches:pointerMap,pinchDistance:78,look,cam:camera,cameraDetached:true,cameraReleaseAt:10,cameraLastPanAt:10,performance:{now:()=>12},gameCanvas:{hasPointerCapture:id=>id===1,releasePointerCapture:id=>released.push(id)}});
vm.runInContext(sourceRange('function focusGameSiblingCamera(', 'let incaHudLast='),cameraContext);
cameraContext.focusGameSiblingCamera({x:200,y:125});assert.deepEqual(camera,{x:200,y:125});assert.equal(pointerMap.size,0);
assert.deepEqual(released,[1]);assert.equal(cameraContext.cameraDetached,false);assert.equal(cameraContext.pinchDistance,0);
console.log('Route recovery passed: third bump reroutes, direct orders persist, character switch clears stale pan state.');

const roof=vm.createContext({state:{campTier:3,coopTier:0,woodStorageTier:0},housePreviewTier:0,cottage:{x:1000,y:1000},
 homeExteriorGeometry:()=>({x:1035,baseY:1005,w:560,h:373}),coopPlot:{x:1010,y:1272},woodPlot:{x:2398,y:1711},foodStore:{x:2276,y:2144,ready:true},foodStoreSize:{w:390,h:230},
 worldEditorBuiltinBuildings:[{id:1,type:'hamlet-bakery',x:2000,y:2000}],worldEditorHidden:new Set(),worldEditorData:{placed:[]},
 WORLD_MIN:-500,WORLD:5000,inPond:()=>false,onLakeIsland:()=>false,autoStand:()=>true,workshopExteriorBlocked:()=>false});
vm.runInContext(sourceRange('function birdBuildingOverhang(', 'const birdUpdateDebt='),roof);
assert.equal(roof.birdLandingSuitable(1035,775),false);
assert.equal(roof.birdLandingSuitable(2276,2025),false);
assert.equal(roof.birdLandingSuitable(2000,1890),false);
assert.equal(roof.birdLandingSuitable(1400,775),true);
const bird={x:1035,y:775,phase:0,flock:0,vx:0,vy:0};
const birdEnv={birds:[bird],state:{x:3500,y:3500},worldZoom:()=>1,cam:{x:1035,y:775},W:1200,H:800,companions:[],birdUpdateDebt:new WeakMap(),
 time:1000,seeded:()=>.4,rbWoodland:()=>true,woodlandDeer:[],birdFlockPlans:new Map(),chooseBirdLanding:()=>({x:1400,y:775}),
 WORLD_MIN:-500,WORLD:5000,birdLandingSuitable:roof.birdLandingSuitable,woodlandDailyPhase:()=>1};
ctx.HaigenUpdateBirds(16,birdEnv);assert.ok(bird.air>=.30);assert.equal(bird.pecking,false);
const safe={x:1400,y:775,phase:0,flock:0,vx:0,vy:0};birdEnv.birds=[safe];
ctx.HaigenUpdateBirds(16,birdEnv);assert.equal(safe.air,0);
console.log('Bird landing checks passed: house, store and shop roofs blocked; clear ground allowed.');

const walkSource=source.match(/function blueWalkFrame\([\s\S]*?\n}/)?.[0];
const drawBlueSource=source.match(/function drawBlue\([\s\S]*?\n}/)?.[0];
assert.ok(walkSource&&drawBlueSource,'Blue walk renderer missing');
const walkAtlas=fs.readFileSync('blue_walk_atlas.png');
assert.equal(walkAtlas[25],6,'Blue walk atlas must have real RGBA transparency');
const walkImage={complete:true,naturalWidth:walkAtlas.readUInt32BE(16),naturalHeight:walkAtlas.readUInt32BE(20)};
let drawArgs;
const canvas={save(){},restore(){},beginPath(){},ellipse(){},fill(){},drawImage(...args){drawArgs=args}};
const blueTest=vm.createContext({ctx:canvas,smallWildlifeShadow:()=>{},bluePet:{x:200,y:300,ready:true,walk:true},blueWalk:walkImage,
 blueHunt:{complete:false},blueRun:{complete:false},Image:function(){},time:0,blueFrame(){assert.fail('walk should preserve atlas alpha directly')}});
vm.runInContext(walkSource+'\n'+drawBlueSource,blueTest);
const paws=[301,621,941,1246],gutterRows=[0,350,660,957,1280],hips=[180,204,192,192];
for(let dir=0;dir<4;dir++)for(let col=0;col<4;col++){
 Object.assign(blueTest.bluePet,{dir,phase:col*135});
 blueTest.drawBlue();
 const [atlas,x,y,w,h,dx,dy,dw,dh]=drawArgs;
 assert.equal(atlas,walkImage);assert.equal(x,col*384);assert.equal(w,384);
 assert.equal(y,gutterRows[dir]);assert.equal(y+h,gutterRows[dir+1]);
 assert.ok(Math.abs(dx+hips[dir]*dw/w-200)<1e-8,'hip drifts between frames');
 assert.ok(Math.abs(dy+(paws[dir]-y)*dh/h-300)<1e-8,'paw baseline drifts');
 if(dir===3)assert.ok(dy+dh>300,'tail must not set the paw baseline');
}
console.log('Blue walk renderer keeps all 16 frames isolated and anchored.');

const rodentSource=source.match(/const rodentWalkRows=\[[\s\S]*?\nfunction rodentWalkFrame\([\s\S]*?\n}/)?.[0];
const drawRodentSource=source.match(/function drawCampRodent\([\s\S]*?\n}/)?.[0];
assert.ok(rodentSource&&drawRodentSource,'rodent renderer missing');
const rodentPng=fs.readFileSync('camp_rodents_atlas.png');
assert.equal(rodentPng[25],6,'rodents must have an RGBA atlas');
const rodentImage={complete:true,naturalWidth:rodentPng.readUInt32BE(16),naturalHeight:rodentPng.readUInt32BE(20)};
let mouseDraw;
const rodentTest=vm.createContext({ctx:{drawImage(...args){mouseDraw=args}},rodentAtlas:rodentImage,time:0,smallWildlifeShadow:()=>{}});
vm.runInContext(rodentSource+'\n'+drawRodentSource,rodentTest);
const geometry=vm.runInContext('rodentWalkRows',rodentTest),rowEdges=[0,235,465,720,1024];
for(const rat of [false,true])for(let dir=0;dir<4;dir++)for(let i=0;i<3;i++){
 const row=(rat?2:0)+[1,0,0,1][dir],col=[0,3,0,3][dir]+i;
 rodentTest.drawCampRodent({kind:rat?'rat':'mouse',face:dir,phase:i*2,x:200,y:300});
 const [atlas,x,y,w,h,dx,dy,dw,dh]=mouseDraw,spec=geometry[row];
 assert.equal(atlas,rodentImage);assert.equal(x,spec.x[col]);assert.equal(x+w,spec.x[col+1]);
 assert.equal(y,rowEdges[row]);assert.equal(y+h,rowEdges[row+1]);
 assert.ok(Math.abs(dx+(spec.cx[col]-x)*dw/w-200)<1e-8);
 assert.ok(Math.abs(dy+(spec.feet[col]-y)*dh/h-300)<1e-8);
 if(dir===3)assert.ok(dy+dh>300,'rear tail should draw below paw level');
}
console.log('Rodent renderer passed all 24 mouse and rat frames.');

{
const camp={x:1400,y:1450},radius=750,start={x:470,y:1450},goal={x:2330,y:1450};
const campDistance=(x,y)=>Math.hypot(x-camp.x,y-camp.y);
const woodland=()=>true,solid=(x,y)=>y<camp.y&&x>980&&x<1810;
assert.equal(ctx.deerCrossesCamp(start,goal,camp,radius),true);
assert.equal(ctx.deerCrossesCamp(start,{x:470,y:1900},camp,radius),false);
const detour=ctx.deerCampDetour(start,goal,camp,radius,woodland,solid);
assert.ok(detour.length>1&&detour.some(p=>p.y>camp.y+radius-30),'deer should go round the unblocked side');
const path=[start,...detour,goal];
for(let i=1;i<path.length;i++)assert.equal(ctx.deerCrossesCamp(path[i-1],path[i],camp,radius),false);
assert.equal(ctx.deerCampDetour(start,goal,camp,radius,(_,y)=>Math.abs(y-camp.y)<50,()=>false).length,0);
const deer={...start,homeX:start.x,homeY:start.y,targetX:goal.x,targetY:goal.y,placed:true,phase:0,gait:0,pause:0,scaredUntil:0,alertUntil:0};
const deerEnv={woodlandDailyPhase:()=>1,companions:[],woodlandDeer:[deer],wildlifeBudget:(a,dt)=>dt,time:320000,
 blockedBySolid:solid,rbWoodland:woodland,deerThreat:()=>({x:6000,y:6000}),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 clamp:(v,l,h)=>Math.max(l,Math.min(h,v)),seeded:()=>.3,campDistance,campProtectionRadius:650,cottage:camp,
 deerEscape:()=>{assert.fail('clear detour must not overwrite the deer’s target')},birds:[],
 wildlifeCampStep:(p,x,y,r)=>campDistance(x,y)>=r,resolveSolidMovement:(x,y)=>({x,y})};
for(let i=0;i<5000&&Math.hypot(deer.x-goal.x,deer.y-goal.y)>6;i++){
 deerEnv.time+=50;ctx.HaigenUpdateWoodlandDeer(50,deerEnv);
 assert.ok(campDistance(deer.x,deer.y)>=radius&&!solid(deer.x,deer.y));
 assert.equal(deer.targetX,goal.x);assert.equal(deer.targetY,goal.y);
}
assert.ok(Math.hypot(deer.x-goal.x,deer.y-goal.y)<=6,'deer reaches its original target around camp');
console.log('Deer detour passed: clear woodland route around camp and solid obstacles.');
}

{
 const patrol=source.slice(source.indexOf('function greyfangPatrolGround'),source.indexOf('// V115 native pixel creatures'));
 const center={x:1500,y:1500},distance=(x,y)=>Math.hypot(x-center.x,y-center.y);
 const wolf={x:2550,y:580,homeX:2550,homeY:580,kind:'wolf',name:'Greyfang',angle:0,t:0,cooldown:0,anim:0};
 const boar={x:2935,y:2049,homeX:2935,homeY:2049,kind:'boar',anim:0,t:0,cooldown:0};
 const log=[],terrain=(x,y)=>y>270?'woodland':'shore',pond=(x,y)=>x>2680&&x<2840&&y<655;
 const env=vm.createContext({time:1000,terrainAt:terrain,islandDepth:()=>120,inPond:pond,blockedBySolid:()=>false,
 campDistance:distance,wildlifeLandBlocked:()=>false,wildlifeCampRadius:850,rand:(a,b)=>(a+b)*.5,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 beasts:[wolf,boar],cottage:center,state:{...center},companions:[{...center}],dangerWarningCooldown:0,
 collapseRemaining:0,isWolfFang:()=>false,isBristleback:()=>false,hostileWildlife:()=>true,animalMayTarget:()=>true,animalAlive:()=>true,homeInside:false,visitorRoom:false,mountainInside:false,trollStumpInside:false,emberRoom:null,frostholdRoom:false,
 incaActor:{},amyActor:{},ironsideActor:{},elfResidents:[],caveTrolls:[],
 moveBeast(b,x,y,dt,speed){const d=Math.hypot(x-b.x,y-b.y);if(d>2){const s=Math.min(d,dt*speed);b.x+=(x-b.x)*s/d;b.y+=(y-b.y)*s/d;}log.push(b.mode);}});
 vm.runInContext(patrol,env);
 assert.equal(env.greyfangPatrolLeg(wolf,3150,580),false,'cannot shortcut through a pond');
 const point=env.greyfangPatrolPoint(wolf);assert.ok(point&&Math.hypot(point.x-wolf.x,point.y-wolf.y)>=180);
 for(let i=0;i<220;i++){
  env.time+=100;env.updateBeasts(100);
  assert.ok(distance(wolf.x,wolf.y)>=930&&terrain(wolf.x,wolf.y)==='woodland'&&!pond(wolf.x,wolf.y));
 }
 assert.ok(Math.hypot(wolf.x-wolf.homeX,wolf.y-wolf.homeY)>250,'Greyfang patrols while Haigen remains at camp');
 assert.equal(wolf.mode,'patrol');assert.equal(boar.mode,'retreating','boar retains existing camp protection');
 assert.match(source,/if\(b\.kind!==['"]wolf['"]\)ctx\.fillText\(b\.name,0,-74\)/);
 console.log('Greyfang patrol passed: protected camp, clear woodland legs, no fallback overhead name.');
}

{
 const base={x:1000,baseY:1000,w:300,h:240,stepY:1000,doorX:1000,doorHalf:29};
 const geometry=vm.createContext({state:{campTier:4},housePreviewTier:0,displayedHouseTier:()=>4,homeExteriorGeometry:()=>base,
  blockedBySolid:(x,y)=>(x>1175&&x<1185&&y>920&&y<1000),wildlifeCampStep:()=>true,wildlifeFacing:()=> 'right'});
 vm.runInContext(sourceRange('function homeExteriorBlocked','function blockedByHomestead')+sourceRange('function wildlifeLandBlocked','function takeDamage'),geometry);
 assert.equal(geometry.homeExteriorBlocked(1000,995),false,'player door approach stays open');
 assert.equal(geometry.wildlifeLandBlocked(1000,995),true,'wildlife cannot enter through the player door');
 assert.equal(geometry.wildlifeLandStep({x:1160,y:970},1200,970),false,'fast movement cannot skip a wall');
 assert.equal(geometry.wildlifeLandStep({x:1160,y:1015},1200,1015),true,'clear ground in front stays open');
 const beast={x:1000,y:1015,mode:'charging',t:1000};geometry.moveBeast(beast,1000,960,250,.25);
 assert.equal(beast.y,1015,'a charging beast stops at the door');
 const actor={x:1160,y:970,targetX:1200,targetY:970,id:1,homeX:1160,homeY:970,type:'hare',speed:80,pause:0,gait:0,scaredUntil:0};
 const run={updateWoodlandDeer:noop,regionalWildlife:[actor],animalAlive:()=>true,wildlifeBudget:(_,dt)=>dt,hostileTypes:new Set(),
  time:1000,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),state:{x:2200,y:2000},cottage:{x:0,y:0},safeRadius:100,
  collapseRemaining:0,regionalLandPoint:(_,x,y)=>({x,y}),wildlifeLandMove:geometry.wildlifeLandMove,wildlifeFacing:()=> 'right',takeDamage:noop,seeded:()=>.2};
 ctx.HaigenUpdateRegionalWildlife(500,run);
 assert.equal(actor.x,1160,'regional ground wildlife also stops at the wall');
 const raven={...actor,type:'raven',targetX:1200,targetY:970,pause:0};run.regionalWildlife=[raven];ctx.HaigenUpdateRegionalWildlife(500,run);
 assert.equal(raven.x,1200,'airborne wildlife retains its existing flight');
 const frog={...actor,type:'frog',targetX:1200,targetY:970,pause:0};run.regionalWildlife=[frog];ctx.HaigenUpdateRegionalWildlife(500,run);
 assert.equal(frog.x,1200,'regional frogs retain their existing movement');
 console.log('Wildlife enclosure checks passed: closed to ground wildlife, open at player approach, flight unchanged.');
}

{
 const tc=vm.createContext({});
 vm.runInContext(sourceRange('function cleanForestMatte','function trimSceneryAlpha'),tc);
 const w=48,h=31,p={data:new Uint8ClampedArray(w*h*4)};
 const put=(x,y,r,g,b,a=255)=>p.data.set([r,g,b,a],(y*w+x)*4);
 const get=(x,y)=>[...p.data.slice((y*w+x)*4,(y*w+x)*4+4)];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)put(x,y,255,255,255);
 for(let y=4;y<27;y++)for(let x=8;x<40;x++)put(x,y,81,91,52);
 for(let y=9;y<22;y++)for(let x=12;x<24;x++)put(x,y,255,255,255);
 put(7,10,168,173,154); // Antialiased white spill at the exterior.
 put(32,12,247,246,240); // A real highlight in the middle of birch bark.
 put(31,3,180,161,128); // A thin warm twig at the edge.
 // A muted 3px-wide residue: the old 2px recovery missed the inner fringe.
 for(let x=5;x<8;x++)for(let y=23;y<30;y++)put(x,y,207,208,194);
 tc.cleanForestMatte(p,w,h);
 assert.equal(get(0,0)[3],0,'perimeter matte removed');
 assert.equal(get(17,15)[3],0,'matte in an enclosed branch gap removed');
 assert.ok(get(7,10)[0]<110&&get(7,10)[3]>80&&get(7,10)[3]<180,'edge is unmatted but retains coverage');
 assert.deepEqual(get(32,12),[247,246,240,255],'interior bark highlight is preserved');
 assert.ok(get(31,3)[3]>=180,'warm twig is retained');
 assert.ok(get(7,25)[3]<200,'pale fringe three pixels from white matte loses spill');
}
{
 const C=vm.createContext({easternRiverX:()=>4100,easternRiverWidth:()=>72});
 vm.runInContext(sourceRange('const expandedRegions=[','if(islandDepth(state.x,state.y)<haigenSeaWadeFloor)'),C);
 assert.equal(vm.runInContext('expandedRegion(2795,1900).id',C),'wasteland','gameplay region is unchanged');
 assert.equal(vm.runInContext('woodlandSurfaceRegion(2795,1900)',C),null,'render masks the narrow Ashen sliver');
 assert.equal(vm.runInContext('woodlandSurfaceRegion(2805,1900)',C),null,'photometric boundary has no biome split');
 assert.equal(vm.runInContext('woodlandSurfaceRegion(4350,1900).id',C),'wasteland','the true Ashen biome is visible across the river');
 assert.equal(vm.runInContext('woodlandSurfaceRegion(2795,3400).id',C),'downs','other biomes are unchanged');
}
console.log('Tree matte checks passed: clear backdrop and branch gaps, bark and thin twigs retained.');

{
 const art=sourceRange('const woodlandBushCels=','function flower(o)');
 const bc=vm.createContext({atob,Image:function(){},ctx:{drawImage(){}},seeded:()=>.4,berryReady:()=>true,ellipse(){}});
 vm.runInContext('const woodlandBushImage={naturalWidth:768};'+art,bc);
 const frames=vm.runInContext('woodlandBushCels',bc);
 assert.equal(frames.length,12);
 assert.ok(frames[0][2]>=200,'first frame fits the full right branch');
 assert.equal(frames[0][0]+frames[0][2],frames[1][0],'adjacent frames use a shared gutter');
 assert.equal(frames[8][1],337,'lower row starts before thin tips');
 for(const [sx,sy,sw,sh,w,h,l,r,b,anchors] of frames){
  assert.ok(sx+sw<=768&&sy+sh<=512&&l<=r&&r<w&&b<h);
  for(const pts of anchors){
   assert.equal(pts.length%3,0);
   for(let i=0;i<pts.length;i+=3){
    const hi=pts.charCodeAt(i+2),x=pts.charCodeAt(i)+((hi&1)<<8),y=pts.charCodeAt(i+1)+((hi>>1)<<8);
    assert.ok(x>=l&&x<=r&&y>=0&&y<=b,'berries stay in the approved foliage bounds');
   }
  }
 }
 bc.bush({x:1600,y:800});
 assert.ok(!/(rbTreeImage|rbDrawBush|drawSkolliLockedFallback|prepareBushPixels)\(/.test(sourceRange('const cv=', 'window.__v127Bridge=')),'retired drawings cannot return when image downloads lag');
}
console.log('Bush atlas checks passed: baked gutters and deterministic berry anchors; old placeholders removed.');

{
 const sc=vm.createContext({});
 const characterSource=fs.readFileSync('character-sprites.js','utf8');
 vm.runInContext(characterSource.slice(characterSource.indexOf('function cleanIncaIdleMatte'),characterSource.indexOf('function loadInca')),sc);
 const w=36,h=30,p={data:new Uint8ClampedArray(w*h*4)},pixel=(x,y)=>(y*w+x)*4;
 const put=(x,y,c)=>p.data.set(c,pixel(x,y)),get=(x,y)=>[...p.data.slice(pixel(x,y),pixel(x,y)+4)];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)put(x,y,[255,255,255,255]);
 for(let y=4;y<27;y++)for(let x=7;x<29;x++)put(x,y,[44,35,31,255]);
 for(let y=7;y<13;y++)for(let x=9;x<13;x++)put(x,y,[224,222,221,255]);
 put(6,15,[165,160,157,255]);put(28,16,[174,44,51,255]);put(21,8,[245,230,196,255]);put(35,25,[100,100,100,255]);
 sc.cleanIncaIdleMatte(p,w,h);
 assert.equal(get(0,0)[3],0,'background removed');
 assert.equal(get(11,10)[3],0,'white hole between curls also removed');
 assert.ok(get(6,15)[0]<90&&get(6,15)[3]>80&&get(6,15)[3]<180,'pale edge is decontaminated without cutting hair');
 assert.deepEqual(get(28,16),[174,44,51,255]);assert.deepEqual(get(21,8),[245,230,196,255]);
 assert.equal(get(35,25)[3],0,'detached frame-edge speck removed');
 assert.match(characterSource,/if\(!walking\)cleanIncaIdleMatte/,'already transparent walk art is left alone');
}
console.log('Inca matte checks passed: hair gaps transparent, red streaks and costume highlights intact.');

{
 const poses=[],transforms=[];
 const gs=vm.createContext({ctx:{save:noop,restore:noop,translate:(...xy)=>poses.push(xy),scale:(...xy)=>transforms.push(xy),fillRect:noop,
  createRadialGradient:()=>({addColorStop:noop})}});
 vm.runInContext(sourceRange('function siblingFootprint','function nordicContactShadow'),gs);
 const w=40,h=72,p={data:new Uint8ClampedArray(w*h*4)};
 const rect=(l,t,r,b)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++)p.data[(y*w+x)*4+3]=255;};
 rect(11,10,31,62);rect(12,57,18,69);rect(24,57,31,71);rect(0,71,1,72);
 const a=gs.siblingFootprint(p,w,h);
 assert.equal(a.length,2,'two actual boots, no isolated edge speck');
 assert.ok(a[0].x>a[1].x&&a[0].lift===0&&a[1].lift===2,'frame tracks the lifted boot');
 gs.drawSiblingContacts(20,40,80,144,a);
 assert.ok(poses[0][0]>poses[1][0]&&Math.abs(poses[0][1]-181.8)<.01,'pads use sprite coordinates and ground plane');
 assert.ok(transforms.every(([rx,ry])=>rx<=9&&ry<=2.6),'standing shadow stays small');
 const im={getContext:()=>({getImageData:()=>p})};
 assert.strictEqual(gs.siblingFrameFeet(im,0,0,w,h),gs.siblingFrameFeet(im,0,0,w,h),'sprite contacts are cached');
 assert.match(source,/if\(!deepWater\)drawSiblingContacts/);
 assert.match(source,/if\(!depth\)drawSiblingContacts\(left,top,w,h,feet/,'Inca’s frame contacts follow the original dry anchor, not the submerged sprite.');
 assert.match(source,/if\(!sink\)drawSiblingContacts\(left,y,w,h,feet/,'Amy’s dry boots retain contact shadows without drawing them in water.');
}
console.log('Sibling shadow checks passed: tracks boot positions, ignores specks, stays small.');

{
 const positions=[],bs=vm.createContext({time:100,songbirdReady:true,robinReady:true,songbirdGameSheet:{},robinGameSheet:{},
 inceyEcology:{birdAbsent:b=>b.phase===99},
 illustratedFaunaReady:false,smallWildlifeShadow:(...args)=>positions.push(args),ctx:{save:noop,restore:noop,translate:noop,scale:noop,drawImage:noop}});
 vm.runInContext(sourceRange('function smallWildlifeContact','function smallWildlifeShadow')+sourceRange('function drawBird','// Gentle fictional weather cycle'),bs);
 const bird={x:100,y:200,air:0,phase:1,flock:0,vx:0};
 bs.drawBird(bird);bs.drawBird({...bird,air:.6});bs.drawBird({...bird,phase:99});
 assert.equal(positions.length,2);assert.equal(positions[0][1],201);assert.equal(positions[1][1],201,'flying shadow stays on ground');
 const ground=bs.smallWildlifeContact(...positions[0].slice(2)),air=bs.smallWildlifeContact(...positions[1].slice(2));
 assert.ok(ground.rx<7&&air.alpha<ground.alpha/2&&air.rx>ground.rx);
 assert.match(source,/smallWildlifeShadow\(p\.x,p\.y\+\.5,rat\?\(side\?7:4\.7\):\(side\?4\.7:3\.1\)/);
 assert.match(source,/smallWildlifeShadow\(p\.x,p\.y\+1,Math\.min\(10/);
}
console.log('Small wildlife shadow checks passed: contact scales by species; flying shadow fades on the ground.');

{
 const ops=[],ends=[];
 let night=1;
 const hc=vm.createContext({time:1000,nightStrength:()=>night,seeded:()=>0,ctx:{
  globalAlpha:1,save:noop,restore:noop,beginPath:noop,lineTo:noop,closePath:noop,
  moveTo:(...args)=>ops.push(args),clip:()=>ops.push('clip'),
  createRadialGradient:()=>({addColorStop:noop}),fill:()=>ends.push(1),fillRect:noop,
  quadraticCurveTo:noop}});
 vm.runInContext(sourceRange('const hollowEyeLayouts','function drawForestVariety'),hc);
 assert.equal(hc.hollowEyeBlink(210,5000),0);
 assert.equal(hc.hollowEyeBlink(700,5000),1);
 assert.equal(hc.hollowEyeBlink(4800,5000),1);
 assert.equal(hc.hollowEyeBlink(5210,5000),0);
 assert.ok(hc.hollowEyeBlink(88,5000)<1&&hc.hollowEyeBlink(430,5000)>0);
 for(const index of [1,3]){
  ops.length=0;ends.length=0;
  hc.drawHollowEyes({id:4},index,0,0,100,100);
  const clip=ops.indexOf('clip');
  assert.ok(clip>=0&&ends.length===2);
  assert.ok(ops[clip+2][0]-ops[clip+1][0]>1.8,'eye centers are distinct');
 }
 ops.length=0;hc.time=210;hc.drawHollowEyes({id:4},1,0,0,100,100);
 assert.equal(ops.length,0,'no lingering glow with eyelids closed');
 hc.time=1000;night=0;hc.drawHollowEyes({id:4},1,0,0,100,100);
 assert.equal(ops.length,0,'no eyes during the day');
}
console.log('Tree eye checks passed: glow stays in the hollow, and blinks have a steady open pause.');

{
 const bc=vm.createContext({seeded:()=>0,clamp:(x,a,b)=>Math.min(b,Math.max(a,x))});
 vm.runInContext(sourceRange('const butterflyThoraxes','function drawSpeciesButterfly'),bc);
 const c={x:900,y:700,phase:0},flower={x:950,y:740};
 for(let n=0;n<10500;n+=100)assert.ok(bc.butterflyFlightPoint(c,n,null).y<c.y-25);
 const landed=bc.butterflyFlightPoint(c,7100,flower);
 assert.equal(landed.perched,true);assert.equal(landed.x,flower.x);assert.equal(landed.y,flower.y-22);
 assert.equal(bc.butterflyFlightPoint(c,9500,flower).perched,false);
 assert.deepEqual([0,83,166,249,332].map(t=>bc.butterflyWings(t,0,false)),[2,3,4,3,2]);
 assert.equal(bc.butterflyWings(332,0,true),0);
 const f=bc.butterflyFrame(4,3,1536,1024);
 assert.ok(f.x<771&&f.x+f.w>1053,'open swallowtail wings must fit in the same frame');
 assert.match(source,/dist\(\{x:state.x,y:state.y-28\},butterflyFlightPose\(c,time\)\)/);
}
console.log('Butterfly checks passed: above ground in flight, flower-only perching, stable pose frames and net reach.');

{
 const seen=[],frames=Array.from({length:6},(_,i)=>({w:30,h:22+i,x:0,y:0}));
 const wreckArt={naturalWidth:700,naturalHeight:420};
 const torch=vm.createContext({fireflyMoonLights:[],nordicFlameFrames:frames,nordicPostFrames:[{w:302,h:867},{w:298,h:871},{w:294,h:874},{w:297,h:874}],time:500,nightStrength:()=>1,
  homeInside:false,visitorRoom:false,mountainInside:false,workshopInside:false,frostholdRoom:false,trollStumpInside:false,
  elfGroveClues:()=>[],yardClues:()=>[],seerHearthLit:()=>false,W:900,H:780,cam:{x:500,y:400},worldZoom:()=>1,controlledSibling:'haigen',ruins:{x:-2000,y:-2000},
  landingWreck:wreckArt,landingFacade:()=>wreckArt,landingSite:()=>null,campDistance:x=>x<600?1000:0,
  state:{x:500,y:400,daytime:81,equipped:'hands',structures:[{kind:'trailLantern',x:500,y:400},{kind:'trailLantern',x:550,y:400,lit:false}]},
  document:{createElement:()=>({getContext:()=>mask})},
  ctx:{canvas:{width:900,height:780},save:noop,restore:noop,setTransform:noop,drawImage:noop,fillRect:noop,
   createRadialGradient:(...a)=>{seen.push(a);return {addColorStop:noop};}}});
 const mask={setTransform:noop,clearRect:noop,fillRect:noop,createRadialGradient:()=>({addColorStop:noop})};
 vm.runInContext(sourceRange('const shipHearthArt=','function shipHearth(p)')+sourceRange('const kevLocalLamp=','const kevLampSpots=')+sourceRange('const nordicTorchCups=','function drawNordicTorch')+sourceRange('const moonMask=','const bluePet='),torch);
 const lamp=torch.state.structures[0],out=torch.standaloneTorchNightLights(lamp,500);
 const flame=torch.nordicTorchFlame(lamp,500),mount=torch.nordicTorchMount(lamp);
 assert.ok(Math.abs(out[0][1]-(flame.y+flame.fh*.47))<.001,'halo and drawn flame share a vertical anchor');
 assert.equal(out[0][0],flame.x+flame.fw/2,'halo and drawn flame share a horizontal anchor');
 assert.equal(flame.y+flame.fh,mount.bedY,'flame reaches the fuel bed inside the cup');
 assert.ok(mount.bedY>mount.top+16&&mount.bedY<mount.top+23);
 assert.equal(out[1][1],383);assert.ok(out.every(l=>l[2]<100));
 assert.equal(torch.standaloneTorchNightLights(torch.state.structures[1],500).length,0);
 const post={kind:'trailLantern',x:650,y:400,lit:true,kevLitUntil:173};
 assert.equal(torch.standaloneTorchNightLights(post,500).length,2,'maintained camp lamp burns at dusk');
 torch.state.daytime=173;assert.equal(torch.standaloneTorchNightLights(post,500).length,0,'camp lamp expires at dawn');
 assert.equal(torch.standaloneTorchNightLights(lamp,500).length,2,'ordinary trail lamps retain their behaviour');
 torch.drawMoonlight();assert.equal(seen.length,2,'only lit torch supplies the two local pools');
 torch.nightStrength=()=>0;torch.drawMoonlight();assert.equal(seen.length,2,'no daytime torch contribution');
 const ship={x:500,y:400,hearth:{x:500,y:632,lit:true}};
 const hearthLight=torch.shipHearthGlow(ship);
 assert.ok(Math.abs(hearthLight.x-605)<.001&&Math.abs(hearthLight.y-455.2)<.001,
  'wreck hearth light belongs over the painted ring, not the stored stair anchor');
 assert.equal(ship.hearth.y,632,'does not move the saved hearth anchor');
 assert.equal(torch.shipHearthGlow({...ship,restored:true}),null,'restored hall has no wreck glow');
 assert.equal(torch.shipHearthGlow({...ship,hearth:{lit:false}}),null,'unlit ring has no glow');
}
console.log('Torch lighting checks passed: unlit stays dark, local flame and ground pools share the night mask.');

{
 const sample={data:new Uint8ClampedArray([224,137,55,255,131,109,83,72,19,42,28,0])},draws=[];
 const fakeCanvas={getContext:()=>({drawImage:noop,getImageData:()=>sample,putImageData:noop})};
 const wc=vm.createContext({document:{createElement:()=>{draws.push(1);return fakeCanvas;}}});
 vm.runInContext(sourceRange('const campPropGrades=','const storedTimberStamps='),wc);
 const sourceImage={naturalWidth:3,naturalHeight:1},out=wc.gradedCampProp(sourceImage,'wood');
 assert.equal(out,fakeCanvas);
 assert.ok(sample.data[0]-sample.data[2]<169&&sample.data[0]>sample.data[1]&&sample.data[1]>sample.data[2]);
 assert.deepEqual([sample.data[3],sample.data[7],sample.data[11]],[255,72,0],'prop transparency unchanged');
 assert.strictEqual(wc.gradedCampProp(sourceImage,'wood'),out);assert.equal(draws.length,1,'grade cached');
 assert.match(source,/drawStoredTimber\(x,y,\(i\*5\+tier\)%6\)/);
 assert.match(source,/gradedCampProp\(im,'food'\),1284\*sx,128\*sy,312\*sx,184\*sy/);
}
console.log('Camp prop checks passed: muted timber, preserved transparency and stock-dependent logs.');

{
 const calls=[],sc=vm.createContext({incaActor:{room:'ship'},incaVisit:null,
  incaRestArt:{naturalWidth:1774,naturalHeight:240},
  performance:{now:()=>670},shipHearth:()=>null,campfireArt:[null,{},{}],fireLoaded:()=>false,
  ellipse:noop,poly:noop,landingWreck:{naturalWidth:1522},
  ctx:{save:noop,restore:noop,translate:noop,scale:noop,transform:noop,fillRect:noop,drawImage:(...a)=>calls.push(a)}});
 vm.runInContext(sourceRange('const shipHearthArt=','function shipHearth(p)')+sourceRange('const longshipStages=','function landingWork(dt){')+
  sourceRange('function incaLyingPlacement','function drawShipRoom'),sc);
 for(const bounds of [[0,0,700,420],[80,60,1060,636]]){
  const [left,top,w,h]=bounds;
  for(let i=0;i<4;i++){
   const [x,y,sw,sh,dx,dy,dw,dh]=sc.incaShipRestPlacement(sc.incaRestArt,i,...bounds);
   assert.equal(sh,222);assert.ok(x>=0&&x+sw<=1774&&y+sh<=240);
   assert.ok(Math.abs((dx+dw/2-left)/w-.478)<1e-8);
   assert.ok(Math.abs((dy+dh*218/222-top)/h-.814)<1e-8,'every frame has the same floor contact');
   assert.ok((dx+dw-left)/w<.55,'pose remains clear of the hearth');
  }
 }
 sc.drawShipContents({},0,0,700,420);assert.equal(calls.length,1,'sleeper renders even when the hearth is absent');
 sc.incaVisit={kind:'ship'};sc.drawShipContents({},0,0,700,420);assert.equal(calls.length,1,'no duplicate sleeper while controlling Inca inside');
 sc.incaVisit=null;sc.incaActor.room='home';sc.drawShipContents({},0,0,700,420);assert.equal(calls.length,1,'not drawn if she sleeps at home');
 assert.equal(sc.longshipStage({restored:true}),3,'legacy restored ship stays completed');
 assert.equal(sc.longshipStage({repairStage:99}),0,'invalid partial stage does not unlock the gallery');
 sc.drawShipContents({repairStage:1},0,0,700,420);assert.equal(calls.length,3,'braced hull renders two textured ribs');
 sc.drawShipContents({repairStage:2},0,0,700,420);assert.equal(calls.length,8,'patched hull adds three textured strakes');
}
console.log('Longship rest checks passed: stable frame alignment, clear of the hearth, no duplicate actor.');
{
 const smooth=(a,b,n)=>{const t=Math.max(0,Math.min(1,(n-a)/(b-a)));return t*t*(3-2*t);},
  material=vm.createContext({coastSmooth:smooth});
 vm.runInContext(sourceRange('function rebirthGradePixels(', 'function rebirthMaterialArt('),material);
 const sample=[171,174,65,255,185,125,72,160,210,41,35,255,83,65,29,0];
 const moss=new Uint8ClampedArray(sample),timber=new Uint8ClampedArray(sample);
 material.rebirthGradePixels(moss,2,2,'foliage');material.rebirthGradePixels(timber,2,2,'timber');
 assert.deepEqual([moss[3],moss[7],moss[11],moss[15]],[255,160,255,0],'identical alpha and silhouette');
 assert.deepEqual([timber[3],timber[7],timber[11],timber[15]],[255,160,255,0]);
 assert.deepEqual(Array.from(moss.slice(12)),sample.slice(12),'transparent edge untouched');
 assert.ok(moss[0]<sample[0]&&moss[2]>sample[2],'leaf yellows shift toward quieter moss');
 assert.ok(timber[4]<sample[4]&&timber[6]>sample[6],'timber keeps form with cooler shadows');
 assert.ok(moss[8]-moss[9]>130&&timber[8]-timber[9]>130,'keep saturated family colour accents');
}
console.log('Rebirth materials: alpha, edge pixels, mint-to-moss foliage and wood accents passed.');
{
 const smooth=(a,b,n)=>{const t=Math.max(0,Math.min(1,(n-a)/(b-a)));return t*t*(3-2*t);},
  actor=vm.createContext({coastSmooth:smooth});
 vm.runInContext(sourceRange('function rebirthGradeCloth(', 'function rebirthDrawApparel('),actor);
 const original=new Uint8ClampedArray(4*8*8);
 for(let i=0;i<original.length;i+=4)original.set([73,66,59,225],i);
 original.set([184,62,47,173],(8*7+4)*4);
 const a=new Uint8ClampedArray(original);
 actor.rebirthGradeCloth(a,8,8);
 assert.deepEqual(a.slice(0,8*4*4),original.slice(0,8*4*4),'head band remains byte-exact');
 for(let i=3;i<a.length;i+=4)assert.equal(a[i],original[i],'shape and antialiased alpha untouched');
 assert.deepEqual(a.slice(-16,-12),original.slice(-16,-12),'strong red insignia unchanged');
 assert.ok(a.at(-4)<original.at(-4)&&a.at(-2)>original.at(-2),'lower armour takes the same cool shadow');
 assert.deepEqual(a.slice(-8,-4),a.slice(-4),'identical cloth yields identical colour across horizontal frame movement');
}
console.log('Rebirth apparel: exact head pixels, silhouettes and consistent armour hue passed.');



{
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),a={x:0,y:0},f={x:5,y:5,lit:true};
 const e={dist:distance,walkingLakeLevel:x=>x<240?1.2:.6,autoStand:x=>x<240,campDanger:()=>false};
 const atDay=ctx.chooseSiblingRestSpot(a,null,f,50,e),atNight=ctx.chooseSiblingRestSpot(a,null,f,110,e);
 assert.equal(atDay.kind,'waterside');assert.ok(atDay.x<=222&&atDay.x>152,'shore is close, but the whole sitting area stays dry');
 assert.equal(atNight.kind,'fireside');assert.ok(distance(atNight,f)>100);
 const cold=ctx.chooseSiblingRestSpot(a,null,{...f,lit:false},110,e);assert.notEqual(cold.kind,'fireside');
 const danger=(x,y)=>x<160&&Math.abs(y)<190;
 const backup=ctx.chooseSiblingRestSpot(a,null,f,110,{...e,campDanger:danger});
 assert.ok(backup&&!danger(backup.x,backup.y));
 assert.equal(ctx.chooseSiblingRestSpot(a,null,f,110,{...e,autoStand:()=>false}),null);
 assert.equal(ctx.siblingRestClear({x:225,y:0},e.autoStand,e.campDanger),false,'reject if a foot falls in water');
 for(const isInca of [false,true]){
  const state={...a,autonomy:true,daytime:110,hunger:90,energy:90,health:100},actor={...a,ready:true},mind={needs:{hunger:90,energy:90,health:100}},l={};
  const steps=[],go=(p)=>{steps.push(p);return false;};
  const env={...e,incaActor:actor,state,incaMind:()=>mind,campsiteFire:()=>f,autoTravel:go,incaWalkTo:go,save:noop};
  const lc=vm.createContext({performance:{now:()=>1000}});
  vm.runInContext(fs.readFileSync('sibling-leisure.js','utf8'),Object.assign(lc,{window:lc}));
  assert.equal(lc.HaigenSiblingLeisure(16,isInca,env,l),true);
  assert.equal(steps[0].kind,'fireside');
 }
}
console.log('Resting spot checks passed: both siblings prefer safe dry banks by day or lit fires after dark.');

{
 const lc=vm.createContext({performance:{now:()=>1000}});
 vm.runInContext(fs.readFileSync('sibling-leisure.js','utf8'),Object.assign(lc,{window:lc}));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const haigen={x:185,y:80,autonomy:true,daytime:110,hunger:90,energy:90,health:100},inca={x:185,y:80,ready:true,moving:true,route:[{}]};
 const fire={x:90,y:0,lit:true},m={needs:{hunger:90,energy:90,health:100}},motion={moving:true},history=[];
 const env={incaActor:inca,state:haigen,incaMind:()=>m,dist,campDanger:()=>false,campsiteFire:()=>fire,
  walkingLakeLevel:()=>1.2,autoStand:()=>true,
  autoTravel:(g,dt,reach)=>{history.push(reach);Object.assign(haigen,{x:g.x,y:g.y});return true;},
  incaWalkTo:(g,dt,reach)=>{history.push(reach);Object.assign(inca,{x:g.x,y:g.y});return true;},
  autoResetNav:noop,think:noop,playerMotion:motion,incaRemember:noop,mindWrite:noop,save:noop};
 const l={};
 assert.equal(lc.HaigenSiblingLeisure(16,false,env,l),true);
 assert.equal(lc.HaigenSiblingLeisure(16,true,env,l),true);
 assert.ok(l.haigenLeisure.seated&&l.incaLeisure.seated);
 assert.ok(dist(l.haigenLeisure.seat,l.incaLeisure.seat)>=118);
 assert.ok(dist(l.haigenLeisure.seat,l.incaLeisure.seat)<165,'still close enough to sit together');
 assert.deepEqual(history,[8,8]);assert.equal(inca.route,null);
 const locked=l.incaLeisure.seat.x;l.haigenLeisure.pose=2;lc.HaigenSiblingLeisure(16,false,env,l);assert.equal(l.haigenLeisure.pose,2,"a sibling joining must not kick her partner into another posture");inca.x+=4;
 lc.HaigenSiblingLeisure(16,true,env,l);assert.equal(l.incaLeisure.seat.x,locked,'seat anchor remains fixed');
 inca.x+=12;assert.equal(lc.HaigenSiblingLeisure(16,true,env,l),false);assert.equal(l.incaLeisure,null,'moving away ends the pose without snapping back');
 assert.match(source,/drawSiblingLeisure\(haigenLeisure\.seat\.x/);
 assert.match(source,/drawSiblingLeisure\(incaLeisure\.seat\.x/);
}
console.log('Shared seat checks passed: separate reserved seats and fixed anchors for both siblings.');

{
 const rc2=vm.createContext({});
 vm.runInContext(sourceRange('function siblingGroundedLeft','const siblingFootprintCache=')+sourceRange('function incaLyingPlacement','function drawIncaShipRest'),rc2);
 for(const mid of [.45,.5,.55]){
  const left=rc2.siblingGroundedLeft(500,100,[{x:mid-.08},{x:mid+.08}]);
  assert.ok(Math.abs(left+mid*100-500)<1e-9,'visible boot midpoint anchors during frame swaps');
 }
 assert.equal(rc2.siblingGroundedLeft(500,100,[{x:.1}]),458,'boot bias is bounded');
 for(let i=0;i<4;i++){
  const [, , , sh,x,y,dw,dh]=rc2.incaLyingPlacement({naturalWidth:1774,naturalHeight:240},i,500,600,95);
  assert.equal(x+dw/2,500);assert.ok(Math.abs(y+dh*218/sh-600)<1e-8);
 }
 assert.match(source,/ctx\.translate\(x,y\+7\);ctx\.rotate\(\.10\);ctx\.drawImage\(haigenSleepFinal,-w\/2,-h\*breath,w,h\*breath\)/);
 assert.match(source,/character\(x,y,'boy',\{dir:'right',moving:false,anim:0\}\)/,'painting shares the grounded standing sprite');
}
console.log('Pose anchor checks passed: boots and breathing stay fixed through pause, sketch and rest.');

{
 const a=vm.createContext({cleanCharacterMatte:noop});
 vm.runInContext(sourceRange('function prepareAmyFrame','amyArt.onload='),a);
 const width=36,height=100,d=new Uint8ClampedArray(width*height*4);
 const patch=(l,t,r,b,c)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++)d.set(c,(y*width+x)*4);};
 patch(11,4,23,62,[75,65,52,255]);patch(13,62,21,91,[39,30,25,255]);
 patch(3,91,32,95,[120,115,108,226]);
 let p={data:d};
 const c={width,height},g={getImageData:()=>p,putImageData:noop};
 const wf=a.prepareAmyFrame(c,g,true);
 assert.equal(wf.y,4);assert.equal(wf.y+wf.h,91,'Amy stands on boots, not baked shading');
 assert.match(source,/const h=178,w=h\*f\.w\/f\.h,feet=siblingFrameFeet/,'Amy preserves the painted pose proportions and boot anchor');
 assert.doesNotMatch(sourceRange('function prepareAmyFrame','const ironsideActor'),/coreRatio|sideIdle\s*:/);
}
console.log('Amy scale checks passed: original pose proportions and grounded boots.');

{
 const raw=fs.readFileSync('ironside-animation.js','utf8'),gaps=[],draws=[];
 const canvas={getContext:()=>({drawImage:(...a)=>gaps.push(a)})};
 const io=vm.createContext({document:{createElement:()=>canvas},ctx:{save:noop,restore:noop,translate:noop,drawImage:(...a)=>draws.push(a)}});
 vm.runInContext(raw.slice(raw.indexOf('function ironsideSolePivot'),raw.indexOf('function loadIronside')),io);
 const w=90,h=110,d=new Uint8ClampedArray(w*h*4);
 for(let y=105;y<h;y++)for(let x=0;x<w;x++)if(x>=15&&x<29||x>=55&&x<70)d[(y*w+x)*4+3]=255;
 const sole=io.ironsideSolePivot(d,w,{x:0,y:0,w,h});
 assert.equal(sole,42.25);
 const frame=io.widenIronsideIdle({c:{},x:0,y:0,w,h,sole});
 assert.equal(frame.h,h);assert.equal(frame.sole,54.25);
 assert.equal(io.ironsideIdleSpan(70,h),1,'cape above the hem is unchanged');
 assert.equal(io.ironsideIdleSpan(h-1,h),1.12);
 assert.equal(gaps.at(-1)[6],109,'sole stays on the same floor row');
 assert.ok(gaps.at(-1)[7]>w,'only bottom stance gets wider');
 assert.match(raw,/i===0\|\|i===3\?widenIronsideIdle\(f\):f/);
 assert.match(raw,/-\(f\.sole\?\?f\.w\/2\)\*h\/f\.h,-h,w,h/);
}
console.log('Ironside stance checks passed: front/back boots set wider around unchanged foot anchor.');

{
 const std={naturalWidth:1920,naturalHeight:330},atlas={naturalWidth:1312,naturalHeight:1199};
 const mock=Object.fromEntries(['front','back','left','right'].flatMap(dir=>[['walk'+dir,std],['stand'+dir,std]]));
 const dv=vm.createContext({dwarfImages:mock,dwarfSecondArt:atlas,dwarfExtraArt:{3:atlas,4:atlas},dwarfVerticalWalks:{"2front":std,"2back":std}});
 vm.runInContext(sourceRange('const dwarfFrames=new WeakMap','function queueEmberDwarves'),dv);
 for(let variant=1;variant<=4;variant++)for(const dir of ['left','right','front','back']){
  const f=dv.dwarfFrameSource({variant,dir,moving:true,gait:31});
  assert.ok(f.image&&f.col>=0&&f.col<f.cols&&f.top<f.bottom);
  assert.ok(dv.dwarfCropRect(f).w>0);
 }
 const side=dv.dwarfFrameSource({variant:3,dir:'left',moving:true,gait:24});
 assert.equal(dv.dwarfCropRect(side).x,662,'left-only authored gutter, not a mirrored right stride');
 assert.equal(dv.dwarfStrideFrame(0),0);assert.equal(dv.dwarfStrideFrame(48),0);
 const first={x:0,y:0,target:{x:180,y:0},path:[{x:180,y:0}],lastTick:0,home:{x:0,y:0},gait:8}, other={x:55,y:0,target:{x:180,y:0}};
 assert.equal(dv.dwarfForgeSpotOpen(first,{x:180,y:0},[first,other],true),false,'forge destination already claimed');
 for(let i=50;i<=600;i+=50)dv.updateEmberDwarf(first,[first,other],i,()=>true,()=>[],()=>0);
 assert.equal(first.x,0);assert.equal(first.gait,8);assert.equal(first.target,null);assert.ok(first.waitUntil>600);
 const free={x:0,y:0,target:{x:180,y:0},path:[{x:180,y:0}],lastTick:0,home:{x:0,y:0}};
 dv.updateEmberDwarf(free,[free],50,()=>true,()=>[],()=>0);
 assert.ok(free.moving&&free.gait===free.x&&free.x>0);assert.equal(free.dir,'right');
}
{
 const vc=vm.createContext({dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),autoStand:(x,y)=>x>=-120&&x<=120&&y>=-120&&y<=120,emberCrewTime:1000,emberCrewTrail:[{x:0,y:0},{x:0,y:-48}]});
 vm.runInContext(sourceRange('function dwarfForgeStepOpen(','const dwarfMindId=')+'\n'+sourceRange('function emberDwarfWalk(','function walkEmberDuty('),vc);
 const guest={id:2,mode:'yard',x:0,y:0},watch={id:3,mode:'approach',leg:1,x:.26,y:.05},other={id:0,mode:'yard',x:90,y:90},group=[guest,watch,other];let walked=0;
 assert.equal(vc.dwarfForgeStepOpen(guest,{x:.1,y:0},group),false,'cannot deepen existing overlap');
 assert.equal(vc.dwarfForgeStepOpen(guest,{x:-2,y:0},group),true,'escape existing overlap despite distant peer');
 assert.equal(vc.dwarfForgeStepOpen(guest,{x:89,y:89},group),false,'cannot create a new overlap');
 for(let n=0;n<100&&Math.hypot(guest.x-watch.x,guest.y-watch.y)<70;n++){const x=guest.x,y=guest.y;assert(vc.emberYardYield(guest,group,50));const step=Math.hypot(x-guest.x,y-guest.y);assert(step<=2.751&&step>0);walked+=step;}
 assert(walked>65&&Math.hypot(guest.x-watch.x,guest.y-watch.y)>=70);
 assert.equal(vc.emberYardYield(guest,group,50),false,'no continuous diversion once clear');
 assert(vc.emberDwarfWalk(watch,{x:0,y:-48},50,group)===false&&watch.y<0,'real stair movement resumes');
 const blocked={id:1,mode:'yard',x:watch.x,y:watch.y};vc.autoStand=()=>false;assert.equal(vc.emberYardYield(blocked,[blocked,watch],50),false,'no wet or solid step');
}
console.log('Dwarf checks passed: authored directions and spacing, blocked gait stops rather than looping, real incremental overlap escape and gate yield.');

const elfTrade=ctx.HaigenElfSeedExchange, elfCrops=['turnips','cabbage','onions','leeks','peas','parsnips'];
const seeds=Object.fromEntries(elfCrops.map(c=>[c,0]));
const elfState={daytime:8,berries:9,gardenSeeds:seeds,elfSeedTrades:{'0:elder':1}};
const trader={name:'male',i:0}, firstQuote=elfTrade.offer(elfState,elfCrops,trader);
assert.equal(elfTrade.commit(elfState,elfCrops,trader,firstQuote,'parsnips'),false);
seeds.turnips=Number.MAX_SAFE_INTEGER;
assert.equal(elfTrade.commit(elfState,elfCrops,trader,firstQuote,'turnips'),false);
seeds.turnips=0;elfState.berries=2;
assert.equal(elfTrade.commit(elfState,elfCrops,trader,firstQuote,'turnips'),false);
assert.equal(seeds.turnips,0);assert.equal(elfState.elfSeedTrades['0:male'],undefined);
elfState.berries=9;
assert.equal(elfTrade.commit(elfState,elfCrops,trader,firstQuote,'turnips'),true);
assert.equal(elfTrade.commit(elfState,elfCrops,trader,firstQuote,'onions'),false);
assert.equal(elfState.berries,6);assert.equal(seeds.turnips,1);assert.equal(seeds.onions,0);
assert.equal(elfTrade.food(elfState,'male'),3);assert.equal(elfTrade.food(elfState,'elder'),0);
const roundTrip=JSON.parse(JSON.stringify(elfState));
const secondQuote=elfTrade.offer(roundTrip,elfCrops,trader);
assert.equal(elfTrade.commit(roundTrip,elfCrops,trader,secondQuote,'onions'),true);
assert.equal(elfTrade.commit(roundTrip,elfCrops,trader,elfTrade.offer(roundTrip,elfCrops,trader),'turnips'),false);
assert.equal(roundTrip.berries,3);assert.equal(roundTrip.elfSeedTrades['0:elder'],1);
roundTrip.daytime=181;
assert.equal(elfTrade.commit(roundTrip,elfCrops,trader,secondQuote,'onions'),false);
assert.equal(elfTrade.commit(roundTrip,elfCrops,trader,elfTrade.offer(roundTrip,elfCrops,trader),'cabbage'),true);
assert.equal(roundTrip.berries,0);assert.equal(roundTrip.gardenSeeds.cabbage,1);
assert.equal(elfTrade.food(roundTrip,'male'),9);roundTrip.daytime=365;roundTrip.berries=10;roundTrip.gardenSeeds={...seeds};
const full=elfTrade.offer(roundTrip,elfCrops,trader);assert.ok(elfTrade.commit(roundTrip,elfCrops,trader,full,full.crops[0]));assert.equal(elfTrade.food(roundTrip,'male'),12);
assert.equal(elfTrade.commit(roundTrip,elfCrops,trader,elfTrade.offer(roundTrip,elfCrops,trader),full.crops[0]),false);assert.equal(roundTrip.berries,7);assert.equal(elfTrade.food(roundTrip,'male'),12);

let elfDay=5, corridorOpen=false, routeCalls=0;
ctx.Image=class {};
const elfOutside=(x,y)=>y>=120&&y<700&&x<=60&&!(x<-45&&x>-135&&y<190)&&
 (!corridorOpen?!(x<-135&&x>-210&&y<390):true);
const roomGeometry=vm.createContext({});
vm.runInContext(sourceRange('function caveContains(', '// Foot-level boundary traced')+
 '\n'+sourceRange('function trollRoomWalkable(', 'function enterTrollRoom('),roomGeometry);
const elves=ctx.HaigenElves({ctx:{},cleanCharacterMatte(){},getStump:()=>({x:0,y:0}),getDaytime:()=>elfDay,
 trollRoomWalkable:roomGeometry.trollRoomWalkable,trollFacing:()=> 'down',stand:elfOutside,woodland:(x,y)=>x<0&&y>185,
 awakeningRoute(goal,reach,elf){
  routeCalls++;if(!corridorOpen)return [];
  return [{x:elf.x,y:240},{x:goal.x,y:240},goal];
 }});
const routeElf=elves.elfResidents[0];let sawWalk=false;
for(let k=0;k<770;k++){
 if(k===320)corridorOpen=true;
 elves.updateElves(50);if(routeElf.room==='woods'){assert(elfOutside(routeElf.x,routeElf.y));sawWalk||=routeElf.walking;}
}
assert(sawWalk);assert(routeCalls>=2);assert.equal(routeElf.activity,'collecting seeds');assert(routeElf.x<-200);
elfDay=90;
// Give the return router waypoints with clearance around the obstacle.
const originalReturn=elves.updateElves;
for(let k=0;k<600;k++)originalReturn(50);
assert.equal(routeElf.room,'stump');assert.equal(routeElf.activity,'home');
elfDay=185;let returnedToWork=false;for(let k=0;k<650;k++){elves.updateElves(50);returnedToWork||=routeElf.activity==='collecting seeds';}
assert.ok(returnedToWork,'the next day includes physical seed work, not a fixed end-of-sample pose');
console.log('Elf checks passed: daylight outing, blocked-route retry, safe return, and one atomic seed trade per fresh quote.');

// Exercise the real modal handler, including an old node's retained callback.
{
 const vendor={room:'woods',activity:'collecting seeds',name:'male',i:0,x:10,y:10,profile:{role:'Trail scout',trait:'curious',verb:'checking the trail'},reason:'I want to learn about this patch'};
 const shopState={x:10,y:10,daytime:5,berries:9,gardenSeeds:{...seeds},elfSeedTrades:{'x:bad':1,'-9:male':2}};
 let buttons=[],next,markup,shown=true,writes=0;
 const modal={querySelectorAll:()=>buttons},overlay={classList:{contains:()=>shown}};
 const shop=vm.createContext({activeElfExchange:null,state:shopState,controlledSibling:'haigen',homeInside:false,visitorRoom:false,
  trollStumpInside:false,mountainInside:false,frostholdRoom:false,workshopInside:false,worldEditorActive:false,
  elfResidents:[vendor],residentAI:require('../family-resident-ai.js'),residentBook:{actors:{'elf-male':{needs:{food:73,energy:85,knowledge:42},memory:[{tag:'goodGathering'}]}}},gardenCrops:elfCrops,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),window:{HaigenElfSeedExchange:elfTrade},
  safeText:String,save(){writes++;},notify(){},$:id=>({modalBody:modal,overlay,elfTradeAgain:next})[id],
  open(html){
   for(const b of buttons)b.isConnected=false;
   if(next)next.isConnected=false;
   markup=html;shown=true;
   buttons=Array.from(html.matchAll(/data-elfseed="([^"]+)"/g),m=>({dataset:{elfseed:m[1]},isConnected:true}));
   next=html.includes('id="elfTradeAgain"')?{isConnected:true}:null;
  }});
 vm.runInContext(sourceRange('function canMeetSeedElf(', 'function speakToWanderer('),shop);
 assert(shop.speakToSeedElf());
 assert.match(markup,/Trail scout · curious/);assert.match(markup,/I want to learn about this patch/);assert.match(markup,/Food 73% · Energy 85% · Curiosity 58% · 1 remembered/);
 const stale=buttons[0];stale.onclick();stale.onclick();assert.equal(writes,1);assert.equal(shopState.berries,6);assert.equal(elfTrade.food(shopState,'male'),3);
 assert.equal(shopState.elfSeedTrades['-9:male'],undefined);assert.equal(shopState.elfSeedTrades['x:bad'],undefined);
 assert.match(markup,/Choose another exchange/);next.onclick();
 const atDusk=buttons[0];shopState.daytime=185;atDusk.onclick();assert.equal(writes,1);
 shop.window.__haigenLastSaveError='Storage full';buttons[0].onclick();assert.equal(writes,2);assert.match(markup,/could not save/);
 next.onclick();vendor.activity='returning';buttons[0].onclick();assert.equal(writes,2);assert.match(markup,/No berries were spent/);
}

{
 const a={x:30,y:20,ready:true},p={x:50,y:20},camp={x:0,y:20};
 let reset=0,stop=0,unsafe=false,pathBlocked=false;
 const notes=[],walks=[],party=ctx.HaigenCampCompanion();
 const data={follower:a,leader:p,camp,now:0,outside:true,manualInca:false,fit:true,canReturn:true,busy:false,
  safe:()=>!unsafe,walkable:q=>q.y===20,campSpot:()=>({x:60,y:20})};
 const move={reset(){reset++;},stop(){stop++;},say:x=>notes.push(x),
  walk(q){walks.push({x:q.x,y:q.y});if(!pathBlocked)a.x+=Math.sign(q.x-a.x)*Math.min(4,Math.abs(q.x-a.x));}};
 const tick=(dt=50)=>{data.now+=dt;return party.tick(data,move);};
 data.fit=false;assert.match(party.unavailable(data),/healing/);assert.equal(party.invite(data,move),false);
 data.fit=true;assert.equal(party.invite(data,move),true);assert.equal(party.invite(data,move),false);
 assert(tick());assert(stop>0);assert.equal(walks.length,0);
 for(let i=0;i<90;i++){p.x+=3;tick();}
 assert.equal(party.phase,'following');assert(a.x>90,'Inca followed Haigen');assert(p.x-a.x>=82);
 assert(walks.every(q=>q.y===20));
 assert(party.dismiss(data,move));assert.equal(party.dismiss(data,move),false);
 assert.equal(party.phase,'returning');assert(!notes.includes('Inca is back at camp.'));
 for(let i=0;i<150&&party.phase!=='idle';i++)tick();
 assert.equal(party.phase,'idle');assert(notes.includes('Inca is back at camp.'));
 p.x=120;assert(party.invite(data,move));data.outside=false;tick();
 assert.notEqual(party.phase,'following');assert(notes.some(x=>x.includes('stays on land')));
 data.outside=true;p.x=a.x;assert.equal(party.phase,'idle');
 assert(party.invite(data,move));data.manualInca=true;assert.equal(tick(),false);
 assert.equal(party.phase,'idle');assert(notes.some(x=>x.includes('controlling Inca')));
 data.manualInca=false;assert(party.invite(data,move));pathBlocked=true;
 for(let i=0;i<440&&party.phase==='following';i++){if(i<70)p.x+=3;tick();}
 assert.equal(party.phase,'returning');assert(notes.some(x=>x.includes('lost the trail')));
 unsafe=true;assert.equal(tick(),false);assert.equal(party.phase,'idle');assert(reset>3);
 assert.match(source,/actor\.residentRouteKey\?null:actor===incaActor\?incaMind\(\)\.routeMemory/);
 console.log('Companion checks passed: eligibility, no overlap, return without a teleport, blocked trail, danger and immediate manual control.');
}

{
 const state={autonomy:true,daytime:14,x:20,y:20,health:100,energy:100,hunger:100,berries:0};
 const a={x:40,y:20,ready:true},m={needs:{energy:100,hunger:100,health:100},memories:[],inventory:{}};
 const notes=[],effects=[],live={sharedEncounterCheck:0,autoPause:0};
 const lessons=vm.createContext({state,Date});
 vm.runInContext(sourceRange('function fieldBook(', 'function shareFieldLessons('),lessons);
 let unsafe=false;
 const props={state,dist:(u,v)=>Math.hypot(u.x-v.x,u.y-v.y),nightStrength:()=>0,playerMotion:{},
  think:line=>notes.push(line),incaRemember:(mind,line)=>{mind.thought=line;effects.push(line);},mindWrite:line=>effects.push(line),
  save(){},campDanger:()=>unsafe,sharedCampNeeds:()=>[]};
 const tick=(ms=1000)=>ctx.HaigenSharedEncounter(ms,a,m,props,live);
 assert.equal(lessons.recordSharedBerryDiscovery({x:NaN,y:0}),false);
 assert.equal(state.sharedBerryDiscoveries,undefined);
 assert.equal(lessons.recordSharedBerryDiscovery({x:310,y:132}),true);
 assert.equal(lessons.recordSharedBerryDiscovery({x:311,y:133}),false);
 assert.equal(state.sharedBerryDiscoveries.length,1);
 assert.equal(state.fieldKnowledge.inca[0].source,'experience');
 assert.equal(state.fieldKnowledge.haigen[0].source,'experience');
 assert(tick());assert(tick());assert.match(notes.at(-1),/berry patch/);
 assert.equal(effects.length,0);assert.equal(state.sharedSiblingBond.berryDiscoveriesSpoken,undefined);
 unsafe=true;assert.equal(tick(),false);assert.equal(effects.length,0);
 unsafe=false;state.daytime+=13;assert(tick());assert(tick());assert(tick(4200));
 assert.match(m.thought,/marked it in my notes/);
 assert.equal(state.sharedSiblingBond.berryDiscoveriesSpoken.length,1);
 assert.equal(state.sharedSiblingBond.berryDiscoveriesSpoken[0],state.sharedBerryDiscoveries[0].key);
 assert.equal(effects.length,2);
 for(let i=0;i<4&&live.siblingTalk;i++)tick(4200);
 state.daytime+=13;assert(tick());
 assert.doesNotMatch(Array.from(live.siblingTalk.lines,line=>line[1]).join(' '),/berry patch/);
 console.log('Shared expedition discovery checks passed: a real new patch, no duplicate note, interrupted dialogue is retried and only counted when spoken.');
}

// Knowledge is only acquired from the authored stone catalogue or a sibling who already knows it.
{
 const learners={x:0,y:0,runeCuriosity:80,runeQuestions:[{topic:'a question'}],
  ancestralKnowledge:{haigen:{odin:{text:'Legacy placeholder prose',source:'Knowledge Stone'},unknown:{text:'Not a lesson'}},inca:{}}};
 const inca={x:1000,y:0,ready:true}; let writes=0;
 const lore=vm.createContext({state:learners,incaActor:inca,ruins:{x:0,y:0},incaVisit:false,homeInside:false,visitorRoom:false,trollStumpInside:false,
  mountainInside:false,frostholdRoom:false,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),incaMind:()=>({}),incaRemember(){writes++;},mindWrite(){writes++;},save(){}});
 vm.runInContext(source.slice(source.indexOf('const ancestralLore=['),source.indexOf('function runeResearchPanel()'))+'\nthis.testLore={stoneTeachings,learnLore,studyStone};',lore);
 const {stoneTeachings,learnLore,studyStone}=lore.testLore;
 const old=stoneTeachings('haigen');assert.equal(old.length,1);assert.equal(old[0].topic,'Odin');
 assert.match(old[0].text,/Huginn and Muninn/);assert.equal(old[0].source,'Knowledge Stone');
 assert.equal(studyStone('inca'),false,'the study actor must actually reach the stone');
 assert.equal(learnLore('inca','unknown','haigen'),false);assert.equal(learnLore('inca','thor','haigen'),false);
 assert.equal(learnLore('inca','odin','remote'),false);assert.equal(writes,0);
 assert.equal(learnLore('inca','odin','haigen'),true);assert.equal(learnLore('inca','odin','haigen'),false);
 assert.equal(stoneTeachings('inca')[0].source,'Taught by Haigen');
 inca.x=40;inca.room='inside';assert.equal(studyStone('inca'),false);inca.room=null;
 assert.equal(studyStone('inca'),true);assert.equal(learners.runeCuriosity,80);
 for(let i=0;i<22;i++)assert.equal(studyStone('haigen'),true);
 assert.equal(studyStone('haigen'),false);assert.equal(stoneTeachings('haigen').length,23);
 assert.equal(stoneTeachings('haigen').filter(e=>e.kind==='realm lore').length,9);
 lore.state=JSON.parse(JSON.stringify(learners));
 assert.equal(studyStone('haigen'),false,'the same lessons cannot be relearned after reload');
 assert.equal(stoneTeachings('inca').length,2);
 assert.equal(learners.ancestralKnowledge.haigen.unknown.text,'Not a lesson','legacy saves remain intact');
 console.log('Knowledge Stone: curated texts, correct actor/range, trusted sources, sharing and reload passed.');
}

// Raven approval/refusal is a one-time decision on a stable, actor-owned request.
{
 const rc=vm.createContext({});
 vm.runInContext(source.slice(source.indexOf('const ravenActors='),source.indexOf('let ravenFlight=null;'))+
  '\nthis.raven={beginRavenPrayer,decideRavenPrayer,takeRavenReply,classifyRavenArchive,readRavenArchive};',rc);
 const {beginRavenPrayer:begin,decideRavenPrayer:decide,takeRavenReply:take,classifyRavenArchive:classify,readRavenArchive:read}=rc.raven;
 let d={inbox:[],outbox:[]};
 const h=begin(d,'haigen','Shall I look after our wood?', 'wood',1),i=begin(d,'inca','May I study?', 'study',1);
 assert.notEqual(h.id,i.id);assert.equal(h.sender,'Haigen');assert.equal(i.sender,'Inca');
 assert.equal(begin(d,'inca','duplicate', 'study',2),null);
 assert.equal(decide(d,h.id,'approved','',2),false,'cannot answer a prayer still in flight');
 d=JSON.parse(JSON.stringify(d));d.outbox.reverse();d.outbox.forEach(m=>m.status='pending');
 assert.equal(decide(d,h.id,'approved','  Mind the dark.  ',3),true);
 assert.equal(decide(d,h.id,'denied','stale button',4),false);
 assert.equal(decide(d,i.id,'denied','Stay here.',4),true);
 assert.equal(decide(d,'missing','approved','',4),false);
 assert.equal(d.inbox.length,2);
 assert.equal(d.inbox[0].recipient,'Haigen');assert.match(d.inbox[0].text,/Mind the dark\.$/);
 assert.equal(d.inbox[1].recipient,'Inca');assert.equal(d.inbox[1].verdict,'denied');
 assert.equal(take(d,'inca',5),null,'reply not actionable before landing');
 d=JSON.parse(JSON.stringify(d));d.inbox.forEach(m=>m.status='waiting');
 assert.equal(take(d,'inca',5).requestId,i.id);assert.equal(take(d,'inca',6),null);
 assert.equal(take(d,'haigen',6).requestId,h.id);
 d=JSON.parse(JSON.stringify(d));assert.equal(take(d,'haigen',7),null);
 assert.equal(decide(d,h.id,'approved','after reload',7),false);
 d.outbox.push({id:'obsolete-1',sender:'Inca',status:'pending',action:'study'});
 assert.equal(decide(d,'obsolete-1','approved','',8),true);
 assert.equal(d.inbox.at(-1).actorId,'inca');
 const archive={inbox:[],outbox:[
  {id:'valid',actorId:'haigen',sender:'Haigen',status:'pending',action:'guidance'},
  {id:'old',sender:'Inca',status:'pending',action:'study'},
  {id:'dup',actorId:'haigen',status:'pending',action:'food'},
  {id:'dup',actorId:'haigen',status:'pending',action:'food'},
  {id:'not-request',sender:'Haigen',status:'thought',text:'I wonder...'},
  {id:'invalid',actorId:'haigen',status:'pending',action:'unknown'},
  {id:'missing',status:'pending',action:'food'},
  {id:'conflict',actorId:'inca',sender:'Haigen',status:'pending',action:'study'},
  {id:'closed',actorId:'inca',status:'denied',action:'study'},
  null
 ]};
 const saved=JSON.stringify(archive),snapshot=classify(archive);
 assert.equal(JSON.stringify(archive),saved);
 assert.deepEqual(Array.from(snapshot.pending,m=>m.id),['valid','old']);
 assert.deepEqual(Array.from(snapshot.decided,m=>m.id),['closed']);
 assert.equal(snapshot.other.length,6);
 assert.deepEqual(JSON.parse(JSON.stringify(read(null))),{inbox:[],outbox:[]});
 for(const id of ['dup','not-request','invalid','missing','conflict','closed'])assert.equal(decide(archive,id,'approved','',9),false,id);
 assert.equal(JSON.stringify(archive),saved);
 assert.equal(decide(archive,'old','approved','',10),true,'identifiable legacy request retained');
 console.log('Raven archive separation: read-only classification, duplicate/invalid/ambiguous rows cannot be approved, valid legacy preserved.');
 console.log('Raven requests: actor-owned stable IDs, persisted flight/answers, stale click rejection, one delivery and legacy saves passed.');
}

// Huginn uses an actor's actual present need, independent of unrelated stale thought.
{
 let now=180001,live=true,thought='We should collect wood.',saves=0,notices=[];
 const d={inbox:[],outbox:[],lastBy:{},lastPrayer:{Haigen:thought,Inca:thought}};
 const h={autonomy:true,x:2019,y:1663,hunger:28,energy:95,health:100};
 const i={x:2019,y:1663,ready:true},m={needs:{hunger:100,energy:100,health:100},thought};
 const c=vm.createContext({ravenData:()=>d,state:h,incaMind:()=>m,incaActor:i,homeInside:false,visitorRoom:false,mountainInside:false,frostholdRoom:false,trollStumpInside:false,incaVisit:false,ravenPerch:{x:2019,y:1663},dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),fieldRavenActor:id=>live?(id==='haigen'?h:i):null,autoThought:()=>thought,mindWish:()=>['wood','May I build a wood store?'],loreKnown:()=>false,loreBook:()=>({}),notify:t=>notices.push(t),save(){saves++;},Date:{now:()=>now},siblingMemoryAnswer:()=>null,incaRemember(){},mindWrite(){},livingAdvice(){},think(){}});
 vm.runInContext(source.slice(source.indexOf('const ravenActors='),source.indexOf('// Field notes are separate from Huginn'))+'\nthis.r={ravenTick,currentRavenConcern,beginRavenPrayer,decideRavenPrayer,validRavenConcern};',c);
 const {ravenTick:tick,currentRavenConcern:concern,beginRavenPrayer:begin,decideRavenPrayer:decide,validRavenConcern:valid}=c.r;
 const plain=v=>JSON.parse(JSON.stringify(v));
 assert.deepEqual(plain(concern(h)),{kind:'food',value:28});
 assert.equal(concern({health:65,energy:45,hunger:55}),null);
 assert.equal(concern({health:NaN,energy:-1,hunger:'0'}),null);
 assert.deepEqual(plain(concern({health:5,hunger:40,energy:20})),{kind:'healing',value:5});
 assert.equal(valid({kind:'food',value:55}),null);
 tick();assert.equal(d.outbox.length,1);const first=d.outbox[0];
 assert.equal(first.action,'guidance');assert.equal(first.actorId,'haigen');assert.deepEqual(plain(first.concern),{kind:'food',value:28});assert.match(first.text,/hungry/);
 h.hunger=100;now+=13001;tick();assert.equal(first.status,'pending');assert.equal(d.outbox.length,1);assert.match(notices.at(-1),/Haigen/);
 h.hunger=20;now+=180001;tick();assert.equal(d.outbox.length,1,'one outstanding concern per actor');
 h.hunger=100;m.needs.energy=21;m.thought='The gods answered: Be safe.';i.x+=400;tick();assert.equal(d.outbox.length,1,'out-of-range cannot send');
 i.x-=400;i.napping=true;tick();assert.equal(d.outbox.length,1,'asleep cannot send');
 i.napping=false;live=false;tick();assert.equal(d.outbox.length,1,'actors outside the shared realm cannot send');
 live=true;tick();const second=d.outbox[1];assert.equal(second.actorId,'inca');assert.deepEqual(plain(second.concern),{kind:'rest',value:21});assert.match(second.text,/weary/);
 now+=13001;tick();assert.equal(second.status,'pending');assert.equal(decide(d,second.id,'denied','Rest at home.',now),true);
 now+=13001;tick();now+=13001;tick();assert.equal(d.outbox.length,2,'cooldown remains in effect after the response');
 assert.equal(d.inbox.at(-1).status,'read');assert.equal(h.divineGoals,undefined);
 m.needs.energy=100;h.hunger=100;h.health=100;assert.equal(decide(d,first.id,'approved','Eat at camp.',now),true);tick();now+=13001;tick();
 assert.equal(h.divineGoals,undefined,'guidance does not create or grant a material goal');
 assert.equal(d.outbox[0].concern.value,28,'historical value stays fixed after recovery');
 thought='I would like to build.';now+=180001;tick();const third=d.outbox[2];assert.equal(third.actorId,'haigen');assert.equal(third.action,'wood');assert.equal(third.concern,undefined);
 assert.equal(begin({inbox:[],outbox:[]},'haigen','forged concern','guidance',now,{kind:'food',value:'0'}).concern,undefined);
 console.log('Huginn current needs: stale and answered thoughts, both actors, actual food/rest/healing urgency, dry-world reach/awake gates, cooldown, one outstanding prayer, truthful immutable history and existing healthy wish passed.');
}

// Einar's keepsake handover and staged repair are recoverable from legacy saves.
{
 const workshopState={x:2649,y:2123,stone:15};
 let wood=30,spent=0; const notes=[];
 const einarBrain=require("../einar-world-routine");
 const legacy=vm.createContext({state:workshopState,EINAR_WORKSHOP_SITE:{x:2738,y:2006},EINAR_POUCH_SITE:{x:2649,y:2123},einarBrain,einarState:einarBrain.restore(),workshopInside:false,homeInside:false,visitorRoom:false,mountainInside:false,trollStumpInside:false,frostholdRoom:false,
  recordDigPatch(){},memory(s){notes.push(s);},notify(){},save(){},open(){},renderHotbar(){},
  availableCampWood(){return wood;},spendCampWood(n){wood-=n;spent+=n;},startToolSwing(){},soundEffect(){}});
 const plan=source.match(/var checkedWorkshopPlan;\nfunction workshopPlan\(\)\{[\s\S]*?\n\}/)?.[0];
 assert.ok(plan,'workshop state normalizer exists');
 vm.runInContext(plan+'\n'+source.slice(source.indexOf('function findEinarPouch(){'),source.indexOf('function campfireAt('))+
  '\nthis.quest={workshopPlan,findEinarPouch,talkEinar,repairWorkshop};',legacy);
 const {workshopPlan,findEinarPouch,talkEinar,repairWorkshop}=legacy.quest;
 assert.equal(findEinarPouch(),false);talkEinar();
 workshopState.x=700;assert.equal(findEinarPouch(),false);workshopState.x=2649;
 assert.equal(findEinarPouch(),true);assert.equal(findEinarPouch(),false);
 workshopState.workshopPlan=JSON.parse(JSON.stringify(workshopPlan()));talkEinar();
 let p=workshopPlan();assert.equal(p.hammer,true);assert.equal(p.blueprint,true);assert.equal(p.departed,true);
 assert.equal(notes.filter(n=>n.includes('entrusted')).length,1);
 repairWorkshop();assert.equal(p.repairStage,0,'cannot repair from the keepsake site');
 Object.assign(workshopState,{x:p.x,y:p.y+10});repairWorkshop();assert.equal(p.repairStage,1);assert.equal(spent,0);
 workshopState.workshopPlan={...p,repairStage:'1',departed:undefined};p=workshopPlan();
 assert.equal(p.departed,true);
 legacy.homeInside=true;repairWorkshop();assert.equal(p.repairStage,1);
 legacy.homeInside=false;workshopState.stone=9;repairWorkshop();assert.equal(spent,0);
 workshopState.stone=15;repairWorkshop();repairWorkshop();assert.equal(p.built,true);
 assert.equal(p.repairStage,3);assert.equal(workshopState.stone,0);assert.equal(spent,30);
 repairWorkshop();assert.equal(spent,30);
 workshopState.workshopPlan={built:true};p=workshopPlan();assert.equal(p.repairStage,3);assert.equal(p.hammer,true);assert.equal(p.x,2738);
 workshopState.workshopPlan={pouch:true,metEinar:true,repairStage:55};p=workshopPlan();assert.equal(p.built,false);assert.equal(p.repairStage,0);
 console.log('Einar quest: keepsake order and search radius, one-time rewards, room/distance/cost gates and legacy stages passed.');
}

// Dormant Gloamjaw can be revealed by Collect only, never by movement or ordinary tools.
{
 const bossSource=fs.readFileSync('gloamjaw-v128.js','utf8');
 const bossData={hp:180,defeated:false,emerged:false}, player={x:0,y:110,equipped:'axe',tools:{bow:1},arrows:2};
 let saves=0,wakes=[],collapsed=false;
 const C=vm.createContext({window:{},data:bossData,state:player,x:0,y:0,bossPos:{x:0,y:0},
  combat:{lastShot:0,lastMelee:0,arrows:[]},dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
  gloamAwaken(reason){wakes.push(reason);},finish(){throw Error('unexpected defeat');},
  P:{snapshot:()=>({time:1000,dir:'right',collapsed}),canArchery:()=>!collapsed,archeryOrigin:()=>({x:41,y:-53}),beasts:[],regionalWildlife:[],notify(){},save(){saves++;},soundEffect(){},startHaigenAction(){}}});
 const start=bossSource.indexOf('let lastGloamHitAt='),end=bossSource.indexOf('function update(dt)');
 vm.runInContext(bossSource.slice(start,end)+'\nthis.bloom={disturbBloom,useTool,damageBoss,combat,advanceArchery};',C);
 assert.equal(C.bloom.disturbBloom(),false,'Collect outside flower reach should not awaken it');
 player.y=0;assert.equal(C.bloom.useTool(),false);assert.equal(C.bloom.damageBoss(50),false);
 player.equipped='bow';assert.equal(C.bloom.useTool(),true);assert.equal(player.arrows,2);
 C.bloom.advanceArchery(100,{time:1100});assert.equal(player.arrows,2);
 assert.equal(C.bloom.combat.arrows.length,0,'wind-up must not launch early');
 C.bloom.advanceArchery(265,{time:1365});assert.equal(player.arrows,1);
 assert.equal(C.bloom.combat.arrows[0].x,41);assert.equal(C.bloom.combat.arrows[0].y,-53);
 assert.ok(C.bloom.combat.arrows[0].vx>0);assert.equal(bossData.hp,180);
 assert.deepEqual(wakes,[]);collapsed=true;assert.equal(C.bloom.disturbBloom(),false);collapsed=false;
 const before=saves;assert.equal(C.bloom.disturbBloom(),true);assert.equal(C.bloom.disturbBloom(),false);
 assert.deepEqual(wakes,['disturbed']);assert.equal(saves,before+1);
 player.equipped='axe';assert.equal(C.bloom.useTool(),true);assert.equal(bossData.hp,176);
 assert.equal((source.match(/window\.__gloamAddon\?\.disturbBloom\?\.\(\)/g)||[]).length,1);
 console.log('Gloamjaw: only nearby Collect emerges; ordinary tools and projectiles cannot reveal or injure the disguise.');
}

// Recover an interrupted lake crossing at its correct departure dock, not at camp.
{
 const boat={a:{x:110,y:0},b:{x:-10,y:0},ready:true};
 const player={raftBuilt:true,raftBerth:'shore',raftDock:{x:104,y:9,dx:-1,dy:0,berth:'shore'},raftAfloat:false,autonomy:false,x:104,y:9,siblingInviteDelayMs:72000};
 const lakeLevel=(x,y)=>x>=100?1+(x-100)*.01:.9;
 const onLakeIsland=(x,y)=>x<=0;
 let saved,blocked=false,boats=0;
 const CT=vm.createContext({state:player,lakeLevel,onLakeIsland,interruptedRaft:null,raft:boat,raftEnds:()=>boat,time:1000,clamp:(v,l,h)=>Math.max(l,Math.min(h,v)),
  homeInside:false,visitorRoom:false,worldEditorActive:false,blockedBySolid:()=>blocked,notify(){},raftRipple(){boats++;},save(){},
  normalizeFoodInventory(){},saveAlfheimVisit(){},stumpPositionReady:false,skiffDeparture:null,window:{__haigenWorldReady:true},haigenSaveBaseline:null,haigenSaveConflict:false,localStorage:{getItem(){return saved?JSON.stringify(saved):null;},setItem(k,v){saved=JSON.parse(v);}}});
 const boot=source.slice(source.indexOf('function resumeAtRaftShore(){'),source.indexOf('const dunesFerryRoute='));
 const controls=source.slice(source.indexOf('function raftMooring('),source.indexOf('function drawRaft(){'));
 const rowing=source.slice(source.indexOf('const raftStrokeLength='),source.indexOf('function raftRipple('));
 assert.match(rowing,/function raftSetRower/);
 const saver=source.slice(source.indexOf('function save(){'),source.indexOf('setInterval(save,5000)')).replace('function save(){','function snapshotSave(){');
 const lending=source.slice(source.indexOf('const sharedRaftCrew='),source.indexOf('function sharedRaftAfloat('));
 assert.match(lending,/function sharedRaftActorRide/);
 const invitationClock=source.slice(source.indexOf('function siblingInviteDelay(value)'),source.indexOf('const chosenCampCompanion='));
 assert.match(invitationClock,/nextSiblingInvite=time\+siblingInviteDelay/);
 vm.runInContext(lending+rowing+boot+controls+invitationClock+saver+'\nthis.boatTest={raftMooring,raftWalkBoard,raftMove,resumeAtRaftShore,snapshotSave};',CT);
 const api=CT.boatTest;
 assert.equal(api.resumeAtRaftShore(),true);
 player.familyRaftRides={main:{who:'inca',x:110,y:0,from:'shore',phase:'approach',progress:0,deck:0}};
 assert.equal(api.raftWalkBoard(-1,0),false,'walk-on cannot take Inca’s reserved hull');
 delete player.familyRaftRides;
 assert.equal(api.raftWalkBoard(1,0),false,'a step inland should not board');
 assert.equal(api.raftWalkBoard(-1,0),true);
 api.raftMove(50,-1,0);assert.equal(player.x,92);assert.equal(boat.stroke,12);assert.equal(boat.facing,-1);
 api.snapshotSave();assert.deepEqual(saved.raftResume,{x:104,y:9,berth:'shore'});assert.equal(saved.raftAfloat,false);assert.equal(saved.siblingInviteDelayMs,72000);
 for(let i=0;i<12&&player.raftAfloat;i++)api.raftMove(50,-1,0);
 assert.equal(player.raftBerth,'island');assert.equal(player.raftAfloat,false);
 assert.equal(player.raftDock.x,player.x);assert.equal(player.raftDock.y,9);
 assert.equal(api.resumeAtRaftShore(),true);assert.equal(api.raftWalkBoard(1,0),true);
 api.raftMove(50,1,0);CT.time+=2000;api.snapshotSave();
 assert.deepEqual(saved.raftResume,{x:player.raftDock.x,y:9,berth:'island'});assert.equal(saved.siblingInviteDelayMs,70000);
 assert.equal(api.resumeAtRaftShore(),false,'open water is not a safe resume position');
 blocked=true;assert.equal(api.raftMooring(boat),boat.b,'ensure blocked stored docks fall back to the authored dock');
 // Load the actual saved island-departure snapshot and finish the return leg.
 blocked=false;Object.assign(player,saved,{autonomy:false});
 CT.interruptedRaft=player.raftResume;delete player.raftResume;
 assert.equal(api.resumeAtRaftShore(),true);
 assert.equal(player.raftAfloat,false);
 assert.equal(api.raftWalkBoard(-1,0),false,'walking inland on the island should not board');
 assert.equal(api.raftWalkBoard(1,0),true);
 for(let i=0;i<20&&player.raftAfloat;i++)api.raftMove(50,1,0);
 assert.equal(player.raftBerth,'shore');assert.equal(player.raftAfloat,false);
 assert.ok(lakeLevel(player.x,player.y)>1.02,'the return lands on dry mainland');
 api.snapshotSave();assert.equal(saved.raftBerth,'shore');assert.equal(saved.raftResume,undefined);
 Object.assign(player,saved);CT.interruptedRaft=null;
 assert.equal(api.resumeAtRaftShore(),true);
 console.log('Raft: both walk-on directions and landings, dry reload at either departure, and return crossing after recovery passed.');
}

// World touch guards must be scoped to the two controls, and one extra finger must not stop movement.
{
 const capture=new Set(),signals={},stick={style:{}};
 const surface={addEventListener(name,on,opts){signals[name]={on,opts};},
  setPointerCapture(id){capture.add(id);},hasPointerCapture(id){return capture.has(id);},releasePointerCapture(id){capture.delete(id);}};
 const M=vm.createContext({observedSibling:null,$:k=>k==='joy'?surface:stick,joy:{x:0,y:0},joyMove:e=>{M.joy={x:e.x,y:0};}});
 vm.runInContext(source.slice(source.indexOf("const j=$('joy');"),source.indexOf('function typingInField'))+'\nthis.releaseStick=release;',M);
 let prevented=0;const evt=(pointerId,x)=>({pointerId,x,button:0,cancelable:true,preventDefault(){prevented++;}});
 assert.equal(signals.touchstart.opts.passive,false);assert.equal(signals.touchmove.opts.passive,false);
 signals.touchstart.on(evt(1,0));signals.touchmove.on(evt(1,1));assert.equal(prevented,2);
 signals.pointerdown.on(evt(1,.8));assert.equal(M.joy.x,.8);
 signals.pointerdown.on(evt(2,-.9));signals.pointermove.on(evt(2,-1));signals.pointerup.on(evt(2,0));
 assert.equal(M.joy.x,.8);assert.ok(capture.has(1));
 signals.pointermove.on(evt(1,.5));assert.equal(M.joy.x,.5);
 signals.pointercancel.on(evt(1,0));assert.equal(M.joy.x,0);assert.equal(capture.size,0);
 signals.pointerdown.on(evt(3,.4));M.releaseStick();assert.equal(M.joy.x,0);assert.equal(capture.size,0);
 M.observedSibling='inca';signals.pointerdown.on(evt(4,.9));assert.equal(M.joy.x,0);assert.equal(capture.size,0);
 assert.match(source,/gameCanvas.addEventListener\('touchmove',preventSurfaceScroll,\{passive:false\}\)/);
 assert.doesNotMatch(html,/html,body\{[^}]*touch-action:none/);
 console.log('Touch surfaces: canvas/joystick capture without page gestures, second finger ignored, cancel and blur release.');
}

// Standard Xbox-style mapping: one action per press, never a world action on menu exit.
{
 const pad={connected:true,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]};
 let showing=false,maps=0,closed=0,collects=0,swings=0,looks=0,dismisses=0,clueNear=true;
 const clue={style:{display:'none'}};
 const C=vm.createContext({observedSibling:null,navigator:{getGamepads:()=>[pad]},performance:{now:()=>0},
  menuOpen:()=>showing,showMap(){showing=true;maps++;},close(){showing=false;closed++;},
  $:()=>null,navigateMenu(){},focusChoice(){},viewSince:null,viewOpened:false,menuDirection:0,gamepadStartHeld:false,gamepadBHeld:false,menuAHeld:false,journalYHeld:false,
  gamepadXHeld:false,gamepadRTHeld:false,state:{autonomy:false},controlledSibling:'haigen',emberRoom:null,mountainInside:false,
  landingClueSeen:false,landingClueCard:clue,landingClueContext:()=>clueNear,
  openLandingClueLook(){looks++;},dismissLandingClue(){dismisses++;},
  interact(){collects++;},useTool(){swings++;}});
 C.getGameplayPad=()=>Array.from(C.navigator.getGamepads()).find(p=>p&&p.connected);
 vm.runInContext(source.slice(source.indexOf('function handleLandingCluePad('),source.indexOf('function openLandingClueLook('))+
  source.slice(source.indexOf('function menuController(){'),source.indexOf('function call(){',source.indexOf('function checkActions(')))+'\nthis.ctrl={menuController,checkActions};',C);
 const frame=()=>{const was=showing;C.ctrl.menuController();if(was||showing)C.ctrl.checkActions(true);if(!showing)C.ctrl.checkActions();};
 const key=(k,v)=>{pad.buttons[k].pressed=v;frame();};
 key(9,true);frame();assert.equal(maps,1);key(9,false);
 clue.style.display='block';
 key(2,true);pad.buttons[7].value=.8;key(1,true);frame();assert.equal(closed,1);
 assert.equal(dismisses,0,'B used to close the map cannot dismiss the landing clue');
 key(1,false);
 key(1,true);frame();assert.equal(dismisses,1,'fresh B dismisses once');key(1,false);
 clueNear=false;
 key(0,true);assert.equal(looks,0,'A revalidates the active clue context');
 clueNear=true;frame();assert.equal(looks,0,'holding A cannot auto-accept a newly valid clue');
 key(0,false);key(0,true);frame();assert.equal(looks,1,'fresh A investigates once');
 key(0,false);clue.style.display='none';
 assert.equal(collects,0);assert.equal(swings,0);
 key(2,false);pad.buttons[7].value=0;frame();
 key(2,true);frame();assert.equal(collects,1);
 pad.buttons[7].value=.4;frame();assert.equal(swings,0);
 pad.buttons[7].value=.8;frame();frame();assert.equal(swings,1);
 pad.buttons[7].value=0;key(2,false);
 C.mountainInside=true;
 pad.buttons[7].value=.8;key(2,true);
 assert.equal(swings,1,'inside the troll cave triggers cannot swing world tools');
 assert.equal(collects,2,'Interact still reaches the cave gameplay handler');
 C.observedSibling='inca';C.mountainInside=false;pad.buttons[7].value=0;key(2,false);pad.buttons[7].value=.8;key(2,true);assert.equal(collects,2);assert.equal(swings,1);
 assert.match(source,/menuWasOpen\|\|menuOpen\(\)\)checkActions\(true\)/);
 console.log('Xbox-standard input: Start, B, X and RT edges, trigger threshold, and no world actions on menu close.');
}

{
 const C=vm.createContext({look:{x:0,y:0},rightStickFollowing:false,cameraDetached:true,cameraReleaseAt:800});
 vm.runInContext(source.slice(source.indexOf('function updateRightStickCamera('),source.indexOf("const gameCanvas="))+'\nthis.stick=updateRightStickCamera;',C);
 assert.equal(C.stick(100,{axes:[0,0,.12,0]},true),false);assert.equal(C.cameraDetached,true);
 assert.equal(C.stick(100,{axes:[0,0,.75,-.5]},true),true);assert.equal(C.cameraDetached,false);
 assert.equal(C.rightStickFollowing,true);assert.equal(C.cameraReleaseAt,-Infinity);
 assert.ok(C.look.x>90&&C.look.y<-45);
 for(let i=0;i<30;i++)C.stick(50,null,true);assert.ok(Math.abs(C.look.x)<.1);
 C.stick(50,{axes:[0,0,.9,0]},false);assert.equal(C.look.x,0);assert.equal(C.rightStickFollowing,false);
 console.log('Right stick: deadzone, pan resumes camera tracking, release decays and touch pan takes priority.');
}

// Cover a larger viewport without traversing more than the browser-world render budget.
{
 const Z=vm.createContext({W:1024,H:768,baseCameraScale:()=>1,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),trollStumpInside:false,cameraViewportChanged:null});
 vm.runInContext(source.slice(source.indexOf('const GAMEPLAY_VIEW_BUDGET'),source.indexOf('// V318/V426: live coordinates'))+
  '\nthis.z={setCameraZoom,worldZoom,gameplayZoomLimits};',Z);
 const z=Z.z;
 assert.equal(z.worldZoom(),1);z.setCameraZoom(.0001);assert.equal(z.worldZoom(),.75);
 z.setCameraZoom(100);assert.equal(z.worldZoom(),2.4);
 z.setCameraZoom(.2);Z.W=2560;Z.H=1440;Z.cameraViewportChanged();
 assert.ok(Math.abs(Z.W*Z.H/z.worldZoom()**2-2200000)<1);
 z.setCameraZoom(NaN);assert.ok(Number.isFinite(z.worldZoom()));
 Z.trollStumpInside=true;const before=z.worldZoom();z.setCameraZoom(2);assert.equal(z.worldZoom(),before);
 assert.match(source,/cameraViewportChanged\?\.\(\);/);
 assert.match(source,/function showMap\(\)\{[\s\S]*?islandOverview\(\)/);
 console.log('Camera zoom: bounded on both axes, reclamped after resize, keeps a separate overview.');
}

require("./ember-forge.cjs");
require("./landmark-nameplates.cjs");
require("./ember-crew.cjs");
require("./einar-world-routine.cjs");
require("./wanderer-market-routine.cjs");
require("./frosthold-keep-art.cjs");
require("./ember-commons.cjs");
require("./ember-trade.cjs");
require("./alfheim-terrace.cjs");
require("./family-story.cjs");
require("./live/save-corruption-214.cjs");
require("./sibling-dialogue-reload.cjs");
require("./lake-depths.cjs");

require("./great-lake-wildlife.cjs");
require("./sibling-sleep.cjs");

require("./great-lake-balance.cjs");

require('./kev-torch-night.cjs');

require('./field-raven.cjs');
require('./woodland-firefly-glow.cjs');

require('./mam-pot-duty.cjs');

require('./mam-recipe-book.cjs');
require('./mam-dinner-horn.cjs');

require('./live/landing-tracks-state.cjs');

require('./mothlight-hideaway.cjs');

require("./world-music.cjs");
require("./world-effects.cjs");
require("./indoor-footsteps.cjs");
require("./rod-ripple.cjs");
require("./rebirth-detail-culling.cjs");

require("./building-foundations.cjs");
require("./roof-preview.cjs");

require("./southern-river.cjs");

require("./woodland-paint-viewport.cjs");

require("./interior-art-loader.cjs");

require("./cavern-camera-exit.cjs");

require("./lake-query-exact.cjs");

require("./inca-family-priority.cjs");

require("./nanny-reserve-negotiation.cjs");

require('./decision-trace.cjs');

require('./bounded-world-notices.cjs');

require('./niko-region-custody.cjs');
