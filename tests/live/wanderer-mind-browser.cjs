'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8808/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedTraveler={mind:structuredClone(residentBook.actors.wanderer),kit:structuredClone(wandererKit),position:structuredClone(state.wandererPosition),learner:structuredClone(residentBook.actors.haigen.memory)};
 window.travelerQA={
  m:residentBook.actors.wanderer,
  setup(phase,pos,kit={}){
   pageSuspended=true;state.autonomy=false;state.daytime=440*180+phase;
   state.weather.rain=0;controlledSibling='haigen';
   Object.assign(state,{x:1520,y:1452});state.wandererPosition={x:pos.x,y:pos.y};
   Object.assign(wanderer,{x:pos.x,y:pos.y,ready:true,action:'idle',greetAgain:999999,greeting:0,tradeWait:999999,target:null,waypoints:[],marketStop:'',wait:0,mealPoseUntil:0,dayMealHold:0,scoutCheck:0,campCheck:0,campSite:null});
   Object.assign(wandererKit,wandererMarket.provision({version:1,food:90,sleep:90,...kit}));
   Object.assign(wandererMindRun,{trip:null,retry:0,probe:0,shareAfter:0,foodProbe:0,socialProbe:0,restProbe:0,noise:null});
   this.m.needs.knowledge=95;this.m.needs.company=95;wandererCampFailed.clear();
  },
  tick(){state.residentClock+=50;time+=50;updateWanderer(50);},
  walk(max,stop){let length=0,was={x:wanderer.x,y:wanderer.y};this.lastDry=true;for(let i=0;i<max;i++){this.tick();const moved=dist(was,wanderer);length+=moved;was={x:wanderer.x,y:wanderer.y};if(moved>.05)this.lastDry&&=wandererDry(was.x,was.y);if(stop())break;}return length;},
  trail(){
   this.setup(62,wandererMarket.stops.westBend);
   const length=this.walk(1700,()=>state.wandererTrailNews?.day===440&&state.wandererTrailNews.side==='west');
   return {length,news:state.wandererTrailNews,dry:this.lastDry&&wandererDry(wanderer.x,wanderer.y),far:dist(wanderer,wandererMarket.stops.stall),fact:this.m.memory.some(e=>e.tag==='dryPath'&&e.via==='firsthand')};
  },
  trade(){
   this.setup(48,wandererMarket.stops.stall,{meals:1,gold:24});
   Object.assign(state,{x:wanderer.x+10,y:wanderer.y,food:0});atelier.purse=10;
   const before=[atelier.purse,wandererKit.gold,state.food,wandererKit.meals];
   const bought=wandererTrade('food',1,3,true),after=[atelier.purse,wandererKit.gold,state.food,wandererKit.meals],again=wandererTrade('food',1,3,true);
   const noReplay=JSON.stringify(after)===JSON.stringify([atelier.purse,wandererKit.gold,state.food,wandererKit.meals]);
   const sold=wandererTrade('food',1,3,false),final=[atelier.purse,wandererKit.gold,state.food,wandererKit.meals];
   return {before,bought,after,again,noReplay,sold,final,fact:this.m.memory.some(e=>e.tag==='wandererTrade')};
  },
  hunger(){
   const local=objects.filter(o=>o.type==='bush'&&dist(o,wandererMarket.stops.stall)<480&&berryReady(o)&&!landingClear(o)&&!campsiteProtected(o)&&canPlaceScenery(o)&&!worldEditorHidden.has(o.id)&&!campDanger(o.x,o.y));
   let start=null,food=null;
   for(const o of local){for(const [dx,dy] of [[90,0],[-90,0],[0,90],[0,-90],[120,0],[-120,0]]){
    const q={x:o.x+dx,y:o.y+dy};if(!wandererDry(q.x,q.y)||campDanger(q.x,q.y)||!grandMindClear(q,o)||local.some(b=>dist(b,q)<78))continue;
    const found=residentWildFoodSites(q).find(g=>g.foodId===o.id&&wandererDry(g.x,g.y)&&grandMindClear(q,g));
    if(found){start=q;food=o;break;}
   }if(start)break;}
   if(!start)return {missing:true};
   this.setup(48,start,{food:18,meals:0,berries:0,wood:4});
   const playerBerries=state.berries,old={...state.harvestedAt},clock=state.residentClock;
   const length=this.walk(1500,()=>wandererKit.food>35);
   const actual=objects.filter(o=>o.type==='bush'&&state.harvestedAt[o.id]>0&&state.harvestedAt[o.id]!==old[o.id]&&!berryReady(o));
   const eaten=actual.some(o=>this.m.memory.some(e=>e.tag==='goodGathering'&&e.at>=clock&&dist(e.location,o)<50));
   return {length,eaten,food:wandererKit.food,berries:wandererKit.berries,playerUnchanged:state.berries===playerBerries,sync:this.m.needs.food===wandererKit.food,firsthand:this.m.memory.find(e=>e.tag==='goodGathering'&&e.at>=clock),actual:actual.map(o=>o.id)};
  },
  scarce(){
   this.setup(48,wandererMarket.stops.stall,{food:18,meals:0,berries:0,wood:4});
   for(const o of objects)if(o.type==='bush'&&dist(o,wanderer)<650)state.harvestedAt[o.id]=Date.now();
   this.walk(100,()=>false);
   return {food:wandererKit.food,meals:wandererKit.meals,berries:wandererKit.berries};
  },
  meal(){
   this.setup(48,wandererMarket.stops.stall,{food:18,meals:1,berries:0});
   this.tick();const food=wandererKit.food,pose=wanderer.action,meals=wandererKit.meals,stamp=wandererKit.mealDay;
   this.walk(50,()=>false);
   return {food,pose,meals,stamp,after:wandererKit.food,afterMeals:wandererKit.meals};
  },
  rest(){
   this.setup(48,wandererMarket.stops.stall,{sleep:18,food:85});
   const length=this.walk(3600,()=>wanderer.action==='sleep'&&wandererKit.sleep>=58);
   const result={length,energy:wandererKit.sleep,pose:wanderer.action,near:Math.min(...wandererMarket.camps(state.daytime).map(k=>dist(wanderer,wandererMarket.stops[k]))),far:dist(wanderer,wandererMarket.stops.stall),dry:this.lastDry,sync:this.m.needs.energy===wandererKit.sleep};
   result.resumed=this.walk(100,()=>wanderer.action==='walk');return result;
  },
  artReady(){return wandererArt.naturalWidth>0&&wandererSleepArt.naturalWidth>0;},
  night(){
   this.setup(156,wandererMarket.stops.rest,{sleep:30,food:85,wood:2,meals:1,litDay:440,camp:{key:'campWest',day:440,until:440*180+167,warmAt:0}});
   // Old saved camp position: do not teleport or move the old burning fire.
   wanderer.ready=false;const original={x:state.wandererPosition.x,y:state.wandererPosition.y};
   this.tick();const migrated=!wandererKit.camp&&dist(wanderer,original)<5,wood=wandererKit.wood;
   const walk=this.walk(2200,()=>wanderer.action==='sleep'&&!!wandererKit.camp);
   const first={walk,dry:this.lastDry,site:wandererKit.camp?.key,far:dist(wanderer,wandererMarket.stops.stall),wood:wandererKit.wood,energy:wandererKit.sleep};
   const a={x:wanderer.x,y:wanderer.y},call=[],oldDraw=ctx.drawImage;
   ctx.drawImage=function(...args){if(args[0]===wandererSleepArt||args[0]===wandererArt)call.push({sleep:args[0]===wandererSleepArt,coords:args.slice(1)});return oldDraw.apply(this,args);};
   ctx.save();ctx.setTransform(1,0,0,1,0,0);drawWanderer();ctx.restore();ctx.drawImage=oldDraw;
   const paint=call.find(e=>e.sleep);
   const photo={x:wanderer.x,y:wanderer.y};
   state.daytime=441*180+156;wandererKit.camp=null;wandererKit.sleep=35;wandererKit.food=85;wandererKit.wood=2;wandererKit.meals=1;wanderer.campSite='';wanderer.campCheck=0;
   Object.assign(wanderer,{...wandererMarket.stops.lane,action:'idle',target:null,waypoints:[],wait:0,marketStop:''});
   const walk2=this.walk(2200,()=>wanderer.action==='sleep'&&!!wandererKit.camp);
   const second={walk:walk2,dry:this.lastDry,site:wandererKit.camp?.key,far:dist(wanderer,wandererMarket.stops.stall),wood:wandererKit.wood,energy:wandererKit.sleep,flame:wandererMarket.flame(wandererKit,state.daytime)};
   const prior={x:wanderer.x,y:wanderer.y};state.daytime=441*180+172;
   const departed=this.walk(2400,()=>dist(wanderer,wandererMarket.stops.stall)<3);
   return {migrated,wood,first,second,paint,photo,departed,dawnDry:this.lastDry,returned:dist(wanderer,wandererMarket.stops.stall),left:dist(prior,wanderer)};
  },
  preview(){
   const q=wandererMarket.stops.campWest;Object.assign(wanderer,q,{ready:true,action:'sleep'});Object.assign(state,{x:q.x-150,y:q.y+64});cam.x=q.x-30;cam.y=q.y+10;cameraZoom=2;state.daytime=48;draw();return {x:q.x,y:q.y};
  },
  hear(){
   const pool=objects.filter(o=>o.type==='rock'&&!state.removed.includes(o.id)&&dist(o,wandererMarket.stops.lane)<400&&!campDanger(o.x,o.y));
   let rock=null,at=null,player=null;
   for(const o of pool){for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100],[70,70],[-70,-70]]){
    const q={x:o.x+dx,y:o.y+dy};
    if(!wandererDry(q.x,q.y)||campDanger(q.x,q.y)||!grandMindClear(q,o))continue;
    const pp=[{x:o.x+36,y:o.y},{x:o.x-36,y:o.y},{x:o.x,y:o.y+36},{x:o.x,y:o.y-36}].find(q=>autoStand(q.x,q.y));
    if(pp){rock=o;at=q;player=pp;break;}
   }if(rock)break;}
   if(!rock)return {missing:true};
   this.setup(48,at);this.m.needs.knowledge=35;
   Object.assign(state,player);state.tools.pickaxe=Math.max(1,state.tools.pickaxe||0);delete state.boulderHits[rock.id];soundMode=0;
   const hit=breakBoulder(rock,'haigen'),after=state.boulderHits[rock.id],distance=dist(wanderer,rock),clock=state.residentClock;
   this.tick();const trip=wandererMindRun.trip?.kind,goal=wandererMindRun.trip?.goal;
   const length=this.walk(900,()=>!wandererMindRun.trip);
   return {hit,after,soundMode,trip,goal,length,heard:this.m.memory.find(e=>e.tag==='heardNoise'&&e.at>=clock),found:this.m.memory.some(e=>e.tag==='dryPath'&&e.at>=clock&&goal&&dist(e.location,goal)<5),distance,oneHit:state.boulderHits[rock.id]===after};
  },
  share(){
   this.setup(48,wandererMarket.stops.stall);Object.assign(state,{x:wanderer.x+12,y:wanderer.y+12});
   const result=wandererMindShare({id:'haigen',a:state}),fact=residentBook.actors.haigen.memory.find(e=>e.source==='wanderer'&&e.via==='conversation');
   Object.assign(state,{x:wanderer.x+600,y:wanderer.y+600});
   const remote=wandererMindShare({id:'haigen',a:state});return {result,fact,remote};
  },
  craftLesson(){
   const learner=residentBook.actors.haigen,tag='craftTimberSource',clock=state.residentClock;
   learner.memory=learner.memory.filter(e=>e.tag!==tag);this.m.memory=this.m.memory.filter(e=>e.tag!==tag);
   const logs=woodlandDetails.filter(o=>looseWoodReady(o)&&canPlaceScenery(o)&&!landingClear(o)&&!campsiteProtected(o)&&!campDanger(o.x,o.y));
   let fixture=null;
   const opts=[[40,0],[-40,0],[0,40],[0,-40],[28,28],[-28,28],[28,-28],[-28,-28]];
   for(const o of logs.filter(o=>dist(o,wandererMarket.stops.stall)<1800)){
    const at=opts.map(([x,y])=>({x:o.x+x,y:o.y+y})).find(q=>wandererRouteStand(q.x,q.y)&&!campDanger(q.x,q.y)&&grandMindClear(q,o)&&
     woodlandDetails.find(v=>v.kind==='log'&&dist(v,q)<59&&looseWoodReady(v)&&canPlaceScenery(v)&&!landingClear(v)&&!campsiteProtected(v))===o);
    if(!at)continue;
    const meet=opts.map(([x,y])=>({x:at.x+x,y:at.y+y})).find(q=>autoStand(q.x,q.y)&&!campDanger(q.x,q.y)&&grandMindClear(at,q));
    if(!meet)continue;
    for(const radius of [115,145,175,205])for(let i=0;i<8;i++){
     const a=i*Math.PI/4,start={x:o.x+Math.cos(a)*radius,y:o.y+Math.sin(a)*radius};
     if(!autoStand(start.x,start.y)||campDanger(start.x,start.y))continue;
     Object.assign(state,start);
     const base=autoTimberTarget()?.log;
     if(!base||base===o||dist(start,o)>dist(start,base)+90||!autoLearnedTimberReach(o))continue;
     fixture={o,at,meet,start,base:base.seed};break;
    }if(fixture)break;
   }
   if(!fixture)return {missing:true,logs:logs.length};
   const {o,at,meet,start}=fixture;
   this.setup(48,at,{food:90,sleep:90,berries:4,wood:0});
   Object.assign(state,meet,{wood:0,twigs:3});
   const oldWood=state.wood,oldTwigs=state.twigs,oldGold=atelier.purse,teacherBefore=wandererKit.wood;
   const before=looseWoodReady(o);state.residentClock+=1200;wandererForage();
   const truth=this.m.memory.find(e=>e.tag===tag&&e.location?.x===Math.round(o.x)&&e.location?.y===Math.round(o.y));
   const harvested=before&&!looseWoodReady(o),teacherAfter=wandererKit.wood;
   Object.assign(state,{x:at.x+600,y:at.y+600});
   const remote=!wandererMindShare({id:'haigen',a:state})&&!residentAI.craftTimberKnown(residentBook,'haigen',o,state.residentClock);
   Object.assign(state,meet);const shared=wandererMindShare({id:'haigen',a:state});
   const fact=learner.memory.find(e=>e.tag===tag);
   Object.assign(state,start);
   const depleted=autoTimberTarget()?.log!==o;
   state.looseWoodTaken[o.seed]=Date.now()-21*60000;state.residentClock+=21*60000;
   const ready=looseWoodReady(o),saved=learner.memory.slice();
   learner.memory=learner.memory.filter(e=>e.tag!==tag);const baseline=autoTimberTarget()?.log?.seed;learner.memory=saved;
   const chosen=autoTimberTarget(),now=state.residentClock;
   state.residentClock=(fact?.at||now)+residentAI.tags[tag].ttl+1;const expired=autoTimberTarget()?.log?.seed;
   state.residentClock=now;
   Object.assign(state,{x:o.x+450,y:o.y+450});const distant=!autoLearnedTimberReach(o);Object.assign(state,start);
   const enemy=[...beasts,...regionalWildlife].find(a=>animalAlive(a)&&hostileWildlife(a));
   let dangerRejected=false;
   if(enemy){const prior={x:enemy.x,y:enemy.y};Object.assign(enemy,{x:o.x,y:o.y});
    dangerRejected=campDanger(o.x,o.y)&&!autoLearnedTimberReach(o)&&autoTimberTarget()?.learned===false;Object.assign(enemy,prior);}
   state.autonomy=true;autoPause=0;autoResetNav();let walked=0,max=0,dry=true,steps=0,prior={...start},selected=true;
   for(;steps<260&&looseWoodReady(o);steps++){
    state.residentClock+=50;time+=50;selected&&=autoTimberTarget()?.log===o;
    autoGatherWood(50);const next={x:state.x,y:state.y},stride=dist(prior,next);walked+=stride;max=Math.max(max,stride);dry&&=autoStand(next.x,next.y);prior=next;
    if(state.wood>oldWood)break;
   }
   state.autonomy=false;
   return {fixture:{seed:o.seed,x:o.x,y:o.y,baseline:fixture.base,start,teacher:at},truth,harvested,teacherBefore,teacherAfter,shared,fact,remote,depleted,ready,baseline,known:chosen?.log?.seed,learned:chosen?.learned,expired,distant,dangerRejected,walked,max,dry,steps,selected,picked:!looseWoodReady(o),
    wood:state.wood-oldWood,twigs:state.twigs-oldTwigs,stockConserved:atelier.purse===oldGold&&wandererKit.wood===teacherAfter,clock};
  },
  saveProof(){wandererMindSync();save();return {mind:structuredClone(this.m),kit:structuredClone(wandererKit),position:structuredClone(state.wandererPosition),learner:structuredClone(residentBook.actors.haigen.memory)};},loaded:()=>loadedTraveler
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.travelerQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();await p.waitForFunction(()=>travelerQA.artReady(),null,{timeout:35000});
 const r=await p.evaluate(()=>{const a=travelerQA;return {trail:a.trail(),trade:a.trade(),hunger:a.hunger(),scarce:a.scarce(),meal:a.meal(),rest:a.rest(),night:a.night(),hear:a.hear(),share:a.share(),craftLesson:a.craftLesson(),saved:a.saveProof()};});
 console.log('PROOF',width,height,JSON.stringify({...r,saved:undefined}));
 assert.ok(r.trail.length>350&&r.trail.far>440&&r.trail.news?.side==='west'&&r.trail.dry&&r.trail.fact);
 assert.deepEqual(r.trade.before,[10,24,0,1]);assert.deepEqual(r.trade.after,[7,27,1,0]);assert.ok(r.trade.bought&&!r.trade.again&&r.trade.noReplay&&r.trade.sold&&r.trade.fact);assert.deepEqual(r.trade.final,r.trade.before);
 assert.ok(r.hunger.length>10&&r.hunger.eaten&&r.hunger.food>35&&r.hunger.playerUnchanged&&r.hunger.sync);
 assert.ok(r.scarce.food<=18&&r.scarce.meals===0&&r.scarce.berries===0);
 assert.ok(r.meal.food>55&&r.meal.pose==='eat'&&r.meal.meals===0&&r.meal.stamp===440&&r.meal.after<=r.meal.food&&r.meal.afterMeals===0);
 assert.ok(r.rest.length>440&&r.rest.energy>=58&&r.rest.pose==='sleep'&&r.rest.near<3&&r.rest.far>440&&r.rest.dry&&r.rest.sync&&r.rest.resumed>0);
 assert.ok(r.night.migrated&&r.night.first.walk>440&&r.night.first.dry&&r.night.first.far>440&&r.night.first.wood===r.night.wood);
 assert.ok(r.night.second.walk>400&&r.night.second.dry&&r.night.second.far>440&&r.night.second.site!==r.night.first.site&&r.night.second.flame&&r.night.second.wood===1);
 assert.ok(r.night.paint?.coords[2]>=140&&r.night.paint.coords[3]>50&&r.night.paint.coords[3]<75);
 assert.ok(r.night.departed>440&&r.night.dawnDry&&r.night.returned<3&&r.night.left>440);
 assert.ok(r.hear.hit&&r.hear.after===1&&r.hear.soundMode===0&&r.hear.oneHit&&r.hear.heard?.tag==='heardNoise'&&r.hear.distance>70&&r.hear.trip==='scout'&&r.hear.length>10&&r.hear.found);
 assert.ok(r.share.result&&r.share.fact&&!r.share.remote);
 const c=r.craftLesson;console.log('TRADER TIMBER LESSON',width,JSON.stringify(c));
 assert.ok(!c.missing&&c.truth?.author==='wanderer'&&c.truth?.via==='firsthand'&&c.harvested&&c.teacherAfter-c.teacherBefore===2);
 assert.ok(c.shared&&c.fact?.source==='wanderer'&&c.fact?.via==='conversation'&&c.fact.at===c.truth.at&&c.remote&&c.depleted&&c.ready);
 assert.equal(c.baseline,c.fixture.baseline);assert.notEqual(c.baseline,c.fixture.seed);assert.equal(c.known,c.fixture.seed);assert.ok(c.learned&&c.distant&&c.dangerRejected);assert.equal(c.expired,c.baseline);
 assert.ok(c.selected&&c.picked&&c.walked>10&&c.max<=6.1&&c.dry&&c.steps>1&&c.wood===2&&c.twigs===1&&c.stockConserved);

 await p.reload({waitUntil:'domcontentloaded',timeout:120000});await ready();const loaded=await p.evaluate(()=>travelerQA.loaded());
 const stable=({decision,decisionAt,...m})=>m;assert.deepEqual(stable(loaded.mind),stable(r.saved.mind));assert.deepEqual(loaded.kit,r.saved.kit);assert.deepEqual(loaded.position,r.saved.position);assert.deepEqual(loaded.learner,r.saved.learner);assert.deepEqual(errors,[]);
 if(process.env.WANDERER_PREVIEW){await p.evaluate(()=>travelerQA.preview());await p.screenshot({path:process.env.WANDERER_PREVIEW+'-'+width+'.png'});}
 console.log('PASS',width,height,'traveller physical route, personal kit, food trade, local hearing, sharing, reload');await p.close();
 }}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
