'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8797/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
   await r.fulfill({response:a,body:s.replace(k,`
    const loadedNikoRoster=structuredClone(residentBook.actors);
    window.nikoMindQA={
     init(){
      pageSuspended=true;state.autonomy=false;homeInside=false;state.metNico=true;state.daytime=435*180+42;state.weather.rain=0;
      const h=nikoSandbox.hideaway;h.cargo=null;h.trip=null;h.nextDay=1e6;h.released={};
      if(!nico.ready)placeNico();state.nicoMind={mana:60,moths:{},thought:'Exploring'};
      Object.assign(nico,{followTime:0,spellWait:0,thinkWait:0,wait:0,goal:null,route:[],search:null,action:'idle',elapsed:0});
      Object.assign(nikoMindRuntime,{probe:0,retry:0,shareAfter:0,noise:null});
      nikoMindTrip=null;nikoHideTravel=null;nikoHideArch=null;nikoOrder=null;
      nikoProvisions.berries=0;nikoProvisions.mushrooms=0;
      const m=residentBook.actors.niko;Object.assign(m.needs,{food:80,energy:93,health:97,knowledge:35,company:75});
      const viewers=[[36,0],[-36,0],[0,36],[0,-36]].map(([x,y])=>({x:nico.x+x,y:nico.y+y}));const viewer=viewers.find(p=>nikoGateUsable(p));
      if(viewer)Object.assign(state,viewer);cam.x=nico.x;cam.y=nico.y;
      return {kind:m.kind,placed:!!nico.ready,viewer:!!viewer};
     },
     tradeOpen(){state.berries=12;state.mana=5;nicoStall();return {berries:state.berries,pouch:nikoProvisions.berries,mana:state.mana};},
     tradeResult(){return {berries:state.berries,pouch:nikoProvisions.berries,mana:state.mana,merchantMana:state.nicoMind.mana,memory:residentBook.actors.niko.memory.some(e=>e.tag==='mageTradeFood'&&e.via==='firsthand')};},
     fullPouch(){nikoProvisions.berries=58;nicoStall();return {berries:state.berries,pouch:nikoProvisions.berries};},
     setup(pos,{food=80,energy=84,knowledge=70,company=85,mana=60}={}){
      close();state.daytime=435*180+42;state.nicoMind={mana,moths:{},thought:'Exploring'};
      const h=nikoSandbox.hideaway;h.cargo=null;h.trip=null;h.nextDay=1e6;
      Object.assign(nico,pos,{ready:true,followTime:0,spellWait:0,thinkWait:0,wait:0,goal:null,route:[],search:null,action:'idle',elapsed:0,greeted:false,hoodTime:0});
      cam.x=nico.x;cam.y=nico.y;state.x=nico.x+500;state.y=nico.y+400;Object.assign(incaActor,{ready:false,room:null});
      Object.assign(nikoMindRuntime,{probe:0,retry:0,noise:null});nikoMindTrip=null;nikoHideTravel=null;nikoHideArch=null;nikoOrder=null;
      const m=residentBook.actors.niko;Object.assign(m.needs,{food,energy,knowledge,company,health:97});m.decisionAt=null;return m;
     },
     eat(){
      const at={x:nico.x,y:nico.y},m=this.setup(at,{food:17});
      nikoProvisions.berries=5;nikoProvisions.mushrooms=0;
      const before=nikoProvisions.berries;time+=50;state.residentClock+=50;updateNico(50);tickNikoHideaway(50);
      return {before,pouch:nikoProvisions.berries,food:m.needs.food,last:m.lastAction,nativeMana:state.nicoMind.mana,mirror:m.needs.mana};
     },
     heal(){
      const at={x:nico.x,y:nico.y},m=this.setup(at,{mana:60});
      const viewer=[[55,0],[-55,0],[0,55],[0,-55]].map(([x,y])=>({x:nico.x+x,y:nico.y+y})).find(p=>nikoGateUsable(p));
      if(!viewer)return {found:false};Object.assign(state,viewer,{health:50});nico.spellWait=0;
      const cast=nicoThink(50);return {found:true,cast,health:state.health,mana:state.nicoMind.mana,mirror:m.needs.mana};
     },
     empty(){
      const m=this.setup({x:nico.x,y:nico.y},{food:17,mana:0});nikoProvisions.berries=nikoProvisions.mushrooms=0;
      const stamps={...state.harvestedAt};for(const row of objects)if(row.type==='bush'&&dist(row,nico)<400)state.harvestedAt[row.id]=Date.now();
      for(let i=0;i<30;i++){time+=50;state.residentClock+=50;updateNico(50);tickNikoHideaway(50);}
      state.harvestedAt=stamps;return {food:m.needs.food,pouch:nikoProvisions.berries+nikoProvisions.mushrooms,foodTrip:nikoMindTrip?.kind==='eat'};
     },
     forage(){
      let pair=null;
      search:for(const bush of objects.filter(o=>o.type==='bush'&&dist(o,{x:2660,y:2370})<520&&!state.removed.includes(o.id)&&!worldEditorHidden.has(o.id)&&canPlaceScenery(o)&&!campsiteProtected(o))){
       delete state.harvestedAt[bush.id];
       for(const [dx,dy] of [[110,0],[-110,0],[0,110],[0,-110]]){
        const at={x:bush.x+dx,y:bush.y+dy};if(!nicoGround(at.x,at.y)||campDanger(at.x,at.y))continue;
        const goal=residentWildFoodSites(at).find(p=>p.foodId===bush.id&&nicoGround(p.x,p.y)&&nikoDryLine(at,p,8,true));
        if(goal&&dist(at,goal)>40){pair={bush,at};break search;}
       }
      }
      if(!pair)return {found:false};
      const m=this.setup(pair.at,{food:17,mana:0});nikoProvisions.berries=nikoProvisions.mushrooms=0;
      const before=new Set(Object.keys(state.harvestedAt));let walk=0,dry=true,sought=false;
      for(let i=0;i<500;i++){const old={...nico};time+=50;state.residentClock+=50;updateNico(50);tickNikoHideaway(50);walk+=dist(old,nico);dry&&=nicoGround(nico.x,nico.y);sought||=nikoMindTrip?.kind==='eat';if(m.needs.food>45)break;}
      return {found:true,sought,walk,dry,food:m.needs.food,harvest:Object.keys(state.harvestedAt).filter(id=>!before.has(id)).length,memory:m.memory.some(e=>e.tag==='goodGathering'&&e.via==='firsthand')};
     },
     hearing(){
      let pair=null;
      for(let x=2500;x<2900&&!pair;x+=24)for(let y=2150;y<2600;y+=24){
       const at={x,y},rock={id:996003,type:'rock',x:x+100,y,size:1},player={x:x+136,y};
       const approx=elfInvestigate({x:Math.round((x+115)/32)*32,y:Math.round(y/32)*32});
       if(!approx||!nicoGround(x,y)||!nicoGround(rock.x,rock.y)||!autoStand(player.x,player.y)||!nicoGround(approx.x,approx.y)||campDanger(x,y)||!grandMindClear(at,rock)||!nikoDryLine(at,approx,8,true)||dist(at,approx)<48)continue;
       pair={at,rock,player};break;
      }
      if(!pair)return {found:false};
      const m=this.setup(pair.at,{food:82,energy:85,knowledge:10,mana:0});Object.assign(state,pair.player);state.tools.pickaxe=Math.max(1,state.tools.pickaxe||0);delete state.boulderHits[pair.rock.id];soundMode=0;
      const hit=breakBoulder(pair.rock,'haigen');let walk=0,dry=true,sought=false;
      for(let i=0;i<350;i++){const old={...nico};time+=50;state.residentClock+=50;updateNico(50);tickNikoHideaway(50);walk+=dist(old,nico);dry&&=nicoGround(nico.x,nico.y);sought||=nikoMindTrip?.kind==='scout';if(sought&&!nikoMindTrip)break;}
      return {found:true,hit,sought,walk,dry,heard:m.memory.some(e=>e.tag==='heardNoise'&&e.via==='firsthand'),singleHit:state.boulderHits[pair.rock.id]===1};
     },
     social(){
      let pair=null;
      outer:for(let x=firstFire.x-300;x<firstFire.x+280;x+=24)for(let y=firstFire.y-220;y<firstFire.y+245;y+=24){
       const at={x,y},peer={x:x+145,y},goal={x:x+80,y};
       if(!nicoGround(x,y)||!grandStand(peer.x,peer.y)||!nicoGround(goal.x,goal.y)||campDanger(x,y)||campDanger(peer.x,peer.y)||!grandMindClear(at,peer)||!nikoDryLine(at,goal,8,true))continue;
       pair={at,peer};break outer;
      }
      if(!pair)return {found:false};
      const m=this.setup(pair.at,{food:85,energy:85,knowledge:80,company:5,mana:0}),kev=grandBook.actors.kev,rt=grandparents.runtime.kev;
      Object.assign(kev,pair.peer,{food:92,energy:90});Object.assign(rt,{pose:'idle',task:null,retry:0});state.campClearingDone=true;
      const post=Array.from({length:16},(_,i)=>({kind:'trailLantern',id:'niko-qa-post',x:kev.x+45*Math.cos(i*Math.PI/8),y:kev.y+45*Math.sin(i*Math.PI/8),lit:false,kevPost:true,kevBurns:0})).find(p=>kevCampLamp(p)&&!campDanger(p.x,p.y));
      if(!post)return {found:false,why:'no real lamp site'};
      state.structures.push(post);state.daytime=435*180+88;
      const job={kind:'light',p:post,key:'qa-niko-lamp',goal:kev};const result=kevDoGroundJob(kev,job,state.residentClock);
      if(!result||!post.lit)return {found:false,why:'no completed light'};
      grandMindOutcome('kev',kev,'grounds',job);state.daytime=435*180+42;
      const before=m.relationships.kev??50,remote=nikoMindShare({id:'kev',a:kev});let walk=0,dry=true,sought=false;
      for(let i=0;i<350;i++){const old={...nico};time+=50;state.residentClock+=50;updateNico(50);tickNikoHideaway(50);walk+=dist(old,nico);dry&&=nicoGround(nico.x,nico.y);sought||=nikoMindTrip?.kind==='socialize';if(m.memory.some(e=>e.tag==='torchLit'&&e.author==='kev'&&e.via==='conversation'))break;}
      return {found:true,sought,walk,dry,remote,before,trust:m.relationships.kev,learned:m.memory.some(e=>e.tag==='torchLit'&&e.author==='kev'&&e.via==='conversation')};
     },
     cargo(){
      close();this.setup({x:nico.x,y:nico.y},{energy:20,food:80,mana:60});state.daytime=435*180+145;
      const h=nikoSandbox.hideaway;h.released={};let chosen=null;
      for(const c of woodlandCritters){
       if(c.kind!=='firefly'||c.x<1000||c.x>3300||c.y<1100||c.y>2720)continue;
       for(const [dx,dy] of [[0,0],[24,0],[-24,0],[0,24],[0,-24]]){
        const p={x:c.x+dx,y:c.y+dy};if(!nikoGateUsable(p))continue;
        Object.assign(nico,p,{ready:true,action:'idle',elapsed:0,wait:0});
        const gate=nikoFindHideGate();if(gate&&nicoStudyJar()){chosen={p,gate,cargo:{...h.cargo}};break;}
       }if(chosen)break;
      }
      if(!chosen)return {found:false};
      const source=woodlandCritters.find(w=>nikoWildId(w)===chosen.cargo.id);
      nicoAction('idle');nikoHideProbe=0;
      for(let i=0;i<240&&!nikoAtHideaway();i++){time+=40;state.residentClock+=40;nikoHideOutside(40);}
      const m=residentBook.actors.niko;
      return {found:true,cargo:{...h.cargo},trip:!!h.trip,hidden:!!source&&nikoCritterTransferred(source),walk:dist(nico,chosen.p),studied:m.memory.some(e=>e.tag==='specimenStudied'),crossed:m.memory.some(e=>e.tag==='valeCrossing')};
     },
     releaseAndRest(){
      pageSuspended=true;const h=nikoSandbox.hideaway,m=residentBook.actors.niko,cargo={...h.cargo};const before=m.needs.energy;
      for(let i=0;i<1500&&h.trip&&(h.cargo||h.trip.restMs<9050);i++){time+=50;state.residentClock+=50;tickNikoHideaway(50);}
      const source=woodlandCritters.find(w=>nikoWildId(w)===cargo.id);
      return {cargo:h.cargo,released:h.released[cargo.kind]?.id,current:cargo.id,hidden:!!source&&nikoCritterTransferred(source),before,energy:m.needs.energy,restMs:h.trip?.restMs,releaseMemory:m.memory.some(e=>e.tag==='specimenReleased'),rested:m.lastAction==='rest'};
     },
     fatigueReturn(){
      const h=nikoSandbox.hideaway,m=residentBook.actors.niko;state.daytime+=180;
      for(let i=0;i<900&&h.trip;i++){time+=50;state.residentClock+=50;tickNikoHideaway(50);}
      const dryReturn=!h.trip&&nicoGround(nico.x,nico.y),returnPresence=nikoInMidgard();
      for(let i=0;i<80&&nikoEmergence;i++){time+=50;state.residentClock+=50;updateNico(50);tickNikoHideaway(50);}
      if(!dryReturn||h.trip)return {dryReturn,why:'not out'};
      m.needs.energy=20;h.nextDay=nikoHideDay()+99;nikoHideProbe=0;nicoAction('idle');
      const start={x:nico.x,y:nico.y};
      for(let i=0;i<240&&!h.trip;i++){time+=50;state.residentClock+=50;nikoHideOutside(50);}
      return {dryReturn,returnPresence,trip:!!h.trip,secondAway:!nikoInMidgard(),noCargo:!h.cargo,walk:dist(start,nico),released:Object.keys(h.released).length};
     },
     presence(){
      const h=nikoSandbox.hideaway,original={x:nico.x,y:nico.y},p={x:state.x,y:state.y,health:state.health,hunger:state.hunger,energy:state.energy,resting:state.resting,playerInstruction:state.playerInstruction};
      const prior={target:livingSocialTarget,age:livingSocialAge,retry:livingSocialRetry,pause:autoPause,merchant:wanderer.ready};
      const before=JSON.stringify(livingInner().relationships);
      const safe=[[36,0],[-36,0],[0,36],[0,-36]].map(([x,y])=>({x:firstFire.x+x,y:firstFire.y+y})).find(q=>nikoGateUsable(q));
      if(!safe)throw Error('No dry camp presence fixture');
      try{
       Object.assign(nico,safe);Object.assign(state,safe,{health:95,hunger:85,energy:90,resting:false,playerInstruction:null});
       livingSocialTarget='nico';livingSocialAge=200;livingSocialRetry=0;autoPause=0;wanderer.ready=false;
       const social=livingSocialTick(50),staleCleared=livingSocialTarget===''&&livingSocialAge===0;
       const fresh=livingSocialTick(50);
       return {away:!!h.trip,outdoor:nikoInMidgard(),roster:campTalkRoster().filter(r=>r.id==='niko').length,magic:inceyMagicSafe(),social,staleCleared,fresh,unchanged:before===JSON.stringify(livingInner().relationships),raft:sharedRaftEligible('niko',{a:safe,b:safe},safe)};
      }finally{Object.assign(nico,original);Object.assign(state,p);livingSocialTarget=prior.target;livingSocialAge=prior.age;livingSocialRetry=prior.retry;autoPause=prior.pause;wanderer.ready=prior.merchant;}
     },
     staleRaft(){
      const at={...nikoSandbox.hideaway.trip.anchor};
      state.familyRaftRides={...(state.familyRaftRides||{}),main:{who:'niko',from:'shore',phase:'afloat',progress:.5,deck:0,...at}};
      state.familyRaftVisits={...(state.familyRaftVisits||{}),niko:{kind:'main',port:'island',until:state.residentClock+100000,...at}};
      return {ride:!!sharedRaftRide('main'),visit:!!sharedRaftVisit('niko'),anchor:at,stored:{...state.nicoPosition}};
     },
     reconciled(){
      sharedRaftsHydrate();const h=nikoSandbox.hideaway;
      return {trip:!!h.trip,anchor:h.trip?.anchor,ride:state.familyRaftRides?.main?.who==='niko',visit:!!state.familyRaftVisits?.niko,available:nikoInMidgard(),stored:state.nicoPosition};
     },
     persist(){return writeGameSave(true);},snapshot(){return {actors:structuredClone(residentBook.actors),cargo:structuredClone(nikoSandbox.hideaway),pouch:{...nikoProvisions}};},loaded(){return {actors:loadedNikoRoster,cargo:structuredClone(nikoSandbox.hideaway),pouch:{...nikoProvisions}};}
    };
   `+k)});});
  const ready=async()=>{await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.nikoMindQA,null,{timeout:65000});await p.waitForFunction(()=>{const o=document.getElementById('woodlandOpening');return !o||o.hidden||getComputedStyle(o).pointerEvents==='none';},null,{timeout:60000});};
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const init=await p.evaluate(()=>nikoMindQA.init());assert.ok(init.kind==='niko'&&init.placed&&init.viewer,JSON.stringify(init));
  const trade0=await p.evaluate(()=>nikoMindQA.tradeOpen());
  await p.locator('[data-nico-buy="3"]').tap();
  const trade=await p.evaluate(()=>nikoMindQA.tradeResult());assert.ok(trade.berries===trade0.berries-5&&trade.pouch===trade0.pouch+5&&trade.mana===trade0.mana+3&&trade.merchantMana===60&&trade.memory,JSON.stringify(trade));
  await p.evaluate(()=>nikoMindQA.fullPouch());assert.equal(await p.locator('[data-nico-buy="3"]').isDisabled(),true);assert.match(await p.locator('[data-nico-buy="3"]').textContent(),/Pouch full/);
  const eat=await p.evaluate(()=>nikoMindQA.eat());assert.ok(eat.before===5&&eat.pouch===3&&Math.abs(eat.food-50.998464)<.000001&&eat.last==='eat'&&eat.nativeMana===eat.mirror,JSON.stringify(eat));
  const heal=await p.evaluate(()=>nikoMindQA.heal());assert.ok(heal.found&&heal.cast&&heal.health===68&&heal.mana>40&&heal.mana<41&&heal.mana===heal.mirror,JSON.stringify(heal));
  const empty=await p.evaluate(()=>nikoMindQA.empty());assert.ok(empty.food<=17&&empty.pouch===0&&!empty.foodTrip,JSON.stringify(empty));
  const forage=await p.evaluate(()=>nikoMindQA.forage());assert.ok(forage.found&&forage.sought&&forage.walk>20&&forage.dry&&forage.food>45&&forage.harvest===1&&forage.memory,JSON.stringify(forage));
  const hearing=await p.evaluate(()=>nikoMindQA.hearing());assert.ok(hearing.found&&hearing.hit&&hearing.sought&&hearing.walk>20&&hearing.dry&&hearing.heard&&hearing.singleHit,JSON.stringify(hearing));
  const social=await p.evaluate(()=>nikoMindQA.social());assert.ok(social.found&&social.sought&&social.walk>5&&social.dry&&!social.remote&&social.learned&&social.trust>social.before,JSON.stringify(social));
  const cargo=await p.evaluate(()=>nikoMindQA.cargo());assert.ok(cargo.found&&cargo.trip&&cargo.cargo&&cargo.hidden&&cargo.walk>24&&cargo.studied&&cargo.crossed,JSON.stringify(cargo));
  const presence=await p.evaluate(()=>nikoMindQA.presence());
  assert.deepEqual(presence,{away:true,outdoor:false,roster:0,magic:false,social:false,staleCleared:true,fresh:false,unchanged:true,raft:false});
  const stale=await p.evaluate(()=>nikoMindQA.staleRaft());assert.equal(stale.ride,false);assert.equal(stale.visit,false);
  const saved=await p.evaluate(()=>({ok:nikoMindQA.persist(),value:nikoMindQA.snapshot()}));assert.ok(saved.ok);
  await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await p.evaluate(()=>nikoMindQA.loaded());
  assert.deepEqual(loaded.cargo.cargo,saved.value.cargo.cargo);assert.deepEqual(loaded.pouch,saved.value.pouch);
  const rec=await p.evaluate(()=>nikoMindQA.reconciled());assert.ok(rec.trip&&!rec.ride&&!rec.visit&&!rec.available&&rec.stored.x===stale.stored.x&&rec.stored.y===stale.stored.y,JSON.stringify(rec));
  assert.deepEqual(await p.evaluate(()=>nikoMindQA.presence()),presence);
  for(const [id,m] of Object.entries(saved.value.actors)){assert.deepEqual(loaded.actors[id].needs,m.needs,id);assert.deepEqual(loaded.actors[id].memory,m.memory,id);}
  const rest=await p.evaluate(()=>nikoMindQA.releaseAndRest());assert.ok(!rest.cargo&&rest.released===rest.current&&rest.hidden&&rest.energy>rest.before+35&&rest.restMs>=9000&&rest.releaseMemory&&rest.rested,JSON.stringify(rest));
  const fatigue=await p.evaluate(()=>nikoMindQA.fatigueReturn());assert.ok(fatigue.dryReturn&&fatigue.returnPresence&&fatigue.trip&&fatigue.secondAway&&fatigue.noCargo&&fatigue.walk>24&&fatigue.released===1,JSON.stringify(fatigue));
  assert.deepEqual(errors,[]);console.log('PASS',width,height,JSON.stringify({init,trade,eat,heal,empty,forage,hearing,social,cargo,rest,fatigue}));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
