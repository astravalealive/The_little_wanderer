'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
   await r.fulfill({response:a,body:s.replace(k,`
    const loadedResidentMinds=structuredClone(residentBook.actors);
    window.brianMindQA={
     init(){
      pageSuspended=true;state.autonomy=false;state.daytime=434*180+50;state.campClearingDone=true;state.weather.rain=0;
      const f=campsiteFire();if(f)Object.assign(f,{lit:true,loaded:true,fuel:1000});else state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:1000});
      grandparents.tick(1,state.residentClock);
      jagerBook().phase='bonded';jager.appearance=-Infinity;
      state.jager.phase='bonded';residentLoreBackoff.brian=state.residentClock+360000;delete residentLoreRuns.brian;
      return residentBook.actors.brian.kind;
     },
     setup(pos,{food=83,energy=88,phase=50,inside=false}={}){
      state.daytime=434*180+phase;
      Object.assign(brianActor,pos,{ready:true,inside,dir:'down',moving:false,wait:0,path:[]});
      Object.assign(residentBook.actors.brian.needs,{food,energy,knowledge:75,company:80});
      residentBook.actors.brian.decisionAt=null;
      Object.assign(brianVoyageState(),{phase:'moored',port:inside?'home':'camp',progress:0,deck:0});
      Object.assign(brianVoyageRoute,{path:[],retry:0,mealPath:[],mealRetry:0,mealHold:0});
      brianJourney=null;brianTrail=null;brianCompanion=null;brianMindTrip=null;
      Object.assign(brianMindRuntime,{restMs:0,probe:0,retry:0,noise:null,alarm:null,alarmRetry:0,dogSeenAfter:0,patrol:null});
      endHeadSeat('brian');releaseBrianEveningGuest();
      residentLoreBackoff.brian=state.residentClock+360000;delete residentLoreRuns.brian;
      grandBook.meal.phase='waiting';grandBook.meal.portions=0;grandBook.meal.served=[];
     },
     tick(n=1){for(let i=0;i<n;i++){time+=50;state.residentClock+=50;tickBrian(50);}},
     meal(){
      const at=dinnerSpot('brian');if(!at)return {found:false};
      this.setup(at,{food:30,energy:80,phase:70});const m=grandBook.meal;
      Object.assign(m,{slot:869,phase:'ready',portions:3,served:[],ingredients:[],dish:'garden stew'});
      this.tick(2);
      return {found:true,portions:m.portions,served:m.served.filter(x=>x==='brian').length,food:residentBook.actors.brian.needs.food,last:residentBook.actors.brian.lastAction};
     },
     ration(){
      const at=dinnerSpot('brian');if(!at)return {found:false};
      this.setup(at,{food:18,energy:80});state.food=3;
      this.tick(8);const m=residentBook.actors.brian;
      return {found:true,stock:state.food,food:m.needs.food,last:m.lastAction,target:m.lastTarget};
     },
     rest(){
      this.setup(brianHomeFoot,{food:80,energy:20,phase:130,inside:true});
      const pos={x:brianActor.x,y:brianActor.y};this.tick(190);
      return {inside:brianActor.inside,stationary:dist(pos,brianActor)<.01,energy:residentBook.actors.brian.needs.energy,last:residentBook.actors.brian.lastAction};
     },
     empty(){
      const at=dinnerSpot('brian');this.setup(at,{food:18,energy:80});state.food=2;
      const prior={...state.harvestedAt};for(const row of objects)if(row.type==='bush'&&dist(row,at)<400)state.harvestedAt[row.id]=Date.now();
      this.tick(30);const food=residentBook.actors.brian.needs.food;state.harvestedAt=prior;
      return {food,stock:state.food,sought:brianMindTrip?.kind==='eat'};
     },
     forage(){
      let pair=null;
      search:for(const bush of objects.filter(o=>o.type==='bush'&&dist(o,cottage)<720&&!state.removed.includes(o.id)&&!worldEditorHidden.has(o.id)&&canPlaceScenery(o)&&!campsiteProtected(o))){
       delete state.harvestedAt[bush.id];
       for(const [dx,dy] of [[110,0],[-110,0],[0,110],[0,-110]]){
        const at={x:bush.x+dx,y:bush.y+dy};
        if(!brianFoodGround(at.x,at.y)||campDistance(at.x,at.y)>=700||campDanger(at.x,at.y))continue;
        const goal=residentWildFoodSites(at,cottage).find(p=>p.foodId===bush.id&&brianFoodGround(p.x,p.y)&&!farmProtected(p.x,p.y)&&grandMindClear(at,p));
        if(goal&&dist(at,goal)>40){pair={bush,at,goal};break search;}
       }
      }
      if(!pair)return {found:false};
      this.setup(pair.at,{food:18,energy:80});state.food=2;
      const before=new Set(Object.keys(state.harvestedAt));let walk=0,dry=true,sought=false;
      for(let i=0;i<500;i++){const old={...brianActor};this.tick();walk+=dist(old,brianActor);dry&&=brianDry(brianActor.x,brianActor.y);
       sought||=brianMindTrip?.kind==='eat';if(residentBook.actors.brian.needs.food>45)break;
      }
      const fresh=Object.keys(state.harvestedAt).filter(id=>!before.has(id));
      return {found:true,sought,walk,dry,food:residentBook.actors.brian.needs.food,harvest:fresh.length,memory:residentBook.actors.brian.memory.some(e=>e.tag==='goodGathering'&&e.via==='firsthand')};
     },
     hearing(){
      let pair=null;
      outer:for(let x=firstFire.x-290;x<firstFire.x+250;x+=24)for(let y=firstFire.y-200;y<firstFire.y+245;y+=24){
       const at={x,y},rock={id:996001,type:'rock',x:x+100,y,size:1},player={x:x+136,y};
       const approx=elfInvestigate({x:Math.round((x+115)/32)*32,y:Math.round(y/32)*32});
       if(!approx||!brianStand(x,y)||!brianDry(rock.x,rock.y)||!autoStand(player.x,player.y)||!brianStand(approx.x,approx.y)||campDanger(x,y)||campDanger(rock.x,rock.y)||!grandMindClear(at,rock)||!grandMindClear(at,approx)||dist(at,approx)<48)continue;
       pair={at,rock,player};break outer;
      }
      if(!pair)return {found:false};
      this.setup(pair.at,{food:82,energy:85});const m=residentBook.actors.brian;m.needs.knowledge=10;m.decisionAt=null;
      Object.assign(state,pair.player);state.tools.pickaxe=Math.max(1,state.tools.pickaxe||0);delete state.boulderHits[pair.rock.id];soundMode=0;
      const hit=breakBoulder(pair.rock,'haigen');let walk=0,dry=true,sought=false;
      for(let i=0;i<400;i++){const old={...brianActor};this.tick();walk+=dist(old,brianActor);dry&&=brianDry(brianActor.x,brianActor.y);
       sought||=brianMindTrip?.kind==='scout';if(sought&&!brianMindTrip)break;
      }
      return {found:true,hit,sought,walk,dry,heard:m.memory.some(e=>e.tag==='heardNoise'&&e.via==='firsthand'),singleHit:state.boulderHits[pair.rock.id]===1};
     },
     alarm(){
      let pair=null;
      search:for(let x=firstFire.x-340;x<firstFire.x+340;x+=26)for(let y=firstFire.y-300;y<firstFire.y+360;y+=26){
       const a={x,y};
       if(!brianAlarmGround(x,y))continue;
       for(let i=0;i<8;i++){
        const theta=i*Math.PI/4,at=d=>({x:x+Math.cos(theta)*d,y:y+Math.sin(theta)*d});
        const dog=at(100),enemy=at(122),end=at(515);
        const guess=elfInvestigate({x:Math.round(at(115).x/32)*32,y:Math.round(at(115).y/32)*32});
        if(!guess||!brianAlarmLine(a,guess)||!brianAlarmGround(guess.x,guess.y)||!jagerLand(dog.x,dog.y)||!jagerLand(enemy.x,enemy.y)||!jagerLine(dog,enemy)||!grandMindClear(a,dog)||
          !familyFordLine(enemy,end,(x,y)=>jagerLand(x,y))||!wildlifeLandStep(enemy,end.x,end.y)||campDanger(dog.x,dog.y))continue;
        pair={a,dog,enemy,end,guess};break search;
       }
      }
      if(!pair)return {found:false,why:'dry alarm site'};
      this.setup(pair.a,{food:90,energy:94});
      const m=residentBook.actors.brian;m.needs.knowledge=90;m.needs.health=95;m.needs.company=90;
      state.residentClock+=35000;soundMode=0;
      Object.assign(state,{x:cottage.x,y:cottage.y,resting:false});controlledSibling='haigen';
      const hostile=regionalWildlife.find(e=>animalAlive(e)&&hostileWildlife(e));if(!hostile)return {found:false,why:'hostile'};
      const orig={...hostile},oldDog=structuredClone(state.jager);
      state.jager={version:1,phase:'bonded',x:pair.dog.x,y:pair.dog.y};
      Object.assign(jager,pair.dog,{ready:true,water:false,indoors:false,moving:false,guardUntil:0,appearance:-Infinity,scan:0,enemy:null,activity:'heel',scent:null,sniffUntil:0});
      jagerEscortRoute=[];jagerEscortRetry=0;
      Object.assign(hostile,pair.enemy,{targetX:pair.end.x,targetY:pair.end.y,homeX:pair.end.x,homeY:pair.end.y,pause:0,windupMs:280,lungeMs:515,residentRepelledUntil:0});
      tickJager(50);
      const repelled=hostile.residentRepelledUntil>time&&hostile.windupMs===0&&hostile.lungeMs===0;
      const sound=residentSenses.hear({listener:'brian',space:'midgard',...pair.a,now:state.residentClock}).find(e=>e.kind==='animalAlarm');
      const remote=residentSenses.hear({listener:'brian',space:'midgard',x:pair.a.x-700,y:pair.a.y,now:state.residentClock}).every(e=>e.kind!=='animalAlarm');
      const otherRealm=residentSenses.hear({listener:'brian',space:'alfheim',...pair.a,now:state.residentClock}).every(e=>e.kind!=='animalAlarm');
      // The same real local sound is not heard from an interior.
      const tagsBefore=m.memory.length;brianActor.inside=true;brianMindTick(brianActor,50);
      const indoorsDenied=m.memory.length===tagsBefore&&!brianMindRuntime.alarm;
      brianActor.inside=false;brianMindTick(brianActor,50);
      const heard=m.memory.some(e=>e.tag==='heardAlarm'&&e.author==='brian'&&e.via==='firsthand'),seen=m.memory.some(e=>e.tag==='dogAlertSeen'&&e.author==='brian'&&e.via==='firsthand');
      const noUnsafe=!brianMindLeisure(brianActor,50)&&!brianMindTrip;
      let retreat=0,cleared=false;
      for(let i=0;i<700;i++){
       const old={x:hostile.x,y:hostile.y};time+=50;state.residentClock+=50;
       updateRegionalWildlife(50);retreat+=dist(old,hostile);
       if(!campDanger(pair.a.x,pair.a.y)&&brianAlarmLine(pair.a,pair.guess)){cleared=true;break;}
      }
      let walk=0,dry=true,sought=false,maxStep=0;
      if(cleared)for(let i=0;i<320;i++){
       const old={x:brianActor.x,y:brianActor.y};this.tick();const step=dist(old,brianActor);walk+=step;maxStep=Math.max(maxStep,step);
       sought||=brianMindTrip?.kind==='alarm';dry&&=brianDry(brianActor.x,brianActor.y)&&!campDanger(brianActor.x,brianActor.y);
       if(m.memory.some(e=>e.tag==='alarmChecked'&&e.via==='firsthand'))break;
      }
      const checked=m.memory.find(e=>e.tag==='alarmChecked'&&e.via==='firsthand')||null;
      const result={found:true,repelled,heard,seen,noUnsafe,remote,otherRealm,indoorsDenied,speed:hostile.speed,anonymous:!!sound&&!sound.actor&&!('x' in sound)&&!('y' in sound),muted:soundMode===0,retreat,cleared,walk,sought,dry,maxStep,checked,goal:pair.guess,elapsed:state.residentClock,expires:brianMindRuntime.alarm?.expires,hostile:[hostile.x,hostile.y],brian:[brianActor.x,brianActor.y]};
      Object.assign(hostile,orig);state.jager=oldDog;return result;
     },
     social(){
      let pair=null;
      outer:for(let x=firstFire.x-290;x<firstFire.x+250;x+=25)for(let y=firstFire.y-230;y<firstFire.y+240;y+=25){
       const p={x,y},q={x:x+180,y};
       if(!brianStand(x,y)||!grandStand(q.x,q.y)||campDanger(x,y)||campDanger(q.x,q.y)||!grandMindClear(p,q)||Array.from({length:7},(_,i)=>({x:x+i*25,y})).some(t=>!brianDry(t.x,t.y)))continue;
       pair={p,q};break outer;
      }
      if(!pair)return {found:false};
      const kev=grandBook.actors.kev,rt=grandparents.runtime.kev;
      this.setup(pair.p,{food:82,energy:87});Object.assign(kev,pair.q,{food:90,energy:88});Object.assign(rt,{pose:'idle',task:null,retry:0});
      // Existing real torch action produces the firsthand report. Disposable
      // lamp is reachable, no unobserved knowledge is inserted.
      const post=Array.from({length:16},(_,i)=>({kind:'trailLantern',id:'brian-qa-post',x:kev.x+45*Math.cos(i*Math.PI/8),y:kev.y+45*Math.sin(i*Math.PI/8),lit:false,kevPost:true,kevBurns:0})).find(p=>kevCampLamp(p)&&!campDanger(p.x,p.y));
      if(!post)return {found:false,why:'lamp'};
      state.structures.push(post);state.daytime=434*180+88;
      const job={kind:'light',p:post,key:'qa-brian-post',goal:kev};const result=kevDoGroundJob(kev,job,state.residentClock);
      if(!result||!post.lit)return {found:false,why:'no torch operation'};
      grandMindOutcome('kev',kev,'grounds',job);state.daytime=434*180+50;
      const m=residentBook.actors.brian;m.needs.company=5;m.decisionAt=null;
      const before=m.relationships.kev??50,remote=brianMindShare(brianActor,{id:'kev',a:kev});
      let walk=0,sought=false,dry=true;
      for(let i=0;i<450;i++){const old={...brianActor};this.tick();walk+=dist(old,brianActor);dry&&=brianDry(brianActor.x,brianActor.y);
       sought||=brianMindTrip?.kind==='socialize';if(m.memory.some(e=>e.tag==='torchLit'&&e.author==='kev'&&e.via==='conversation'))break;
      }
      return {found:true,walk,sought,dry,remote,before,trust:m.relationships.kev,learned:m.memory.some(e=>e.tag==='torchLit'&&e.author==='kev'&&e.via==='conversation')};
     },
     persist(){return writeGameSave(true)},snapshot(){return structuredClone(residentBook.actors);},loaded(){return loadedResidentMinds;}
    };
   `+k)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.brianMindQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.equal(await p.evaluate(()=>brianMindQA.init()),'brian');
  const meal=await p.evaluate(()=>brianMindQA.meal());assert.ok(meal.found&&meal.portions===2&&meal.served===1&&meal.food>61&&meal.last==='eat',JSON.stringify(meal));
  const ration=await p.evaluate(()=>brianMindQA.ration());assert.ok(ration.found&&ration.stock===2&&ration.food>57&&ration.last==='eat'&&ration.target==='camp-ration',JSON.stringify(ration));
  const rest=await p.evaluate(()=>brianMindQA.rest());assert.ok(rest.inside&&rest.stationary&&rest.energy>53&&rest.last==='rest',JSON.stringify(rest));
  const empty=await p.evaluate(()=>brianMindQA.empty());assert.ok(empty.food<=18&&empty.stock===2&&!empty.sought,JSON.stringify(empty));
  const forage=await p.evaluate(()=>brianMindQA.forage());assert.ok(forage.found&&forage.sought&&forage.walk>20&&forage.dry&&forage.food>45&&forage.harvest===1&&forage.memory,JSON.stringify(forage));
  const hearing=await p.evaluate(()=>brianMindQA.hearing());assert.ok(hearing.found&&hearing.hit&&hearing.sought&&hearing.walk>20&&hearing.dry&&hearing.heard&&hearing.singleHit,JSON.stringify(hearing));
  const alarm=await p.evaluate(()=>brianMindQA.alarm());console.log('ALARM',width,JSON.stringify(alarm));assert.ok(alarm.found&&alarm.repelled&&alarm.heard&&alarm.seen&&alarm.noUnsafe&&alarm.remote&&alarm.otherRealm&&alarm.indoorsDenied&&alarm.anonymous&&alarm.muted&&alarm.retreat>300&&alarm.cleared&&alarm.walk>35&&alarm.sought&&alarm.dry&&alarm.maxStep<4.4&&alarm.checked,JSON.stringify(alarm));
  const social=await p.evaluate(()=>brianMindQA.social());assert.ok(social.found&&social.walk>5&&social.sought&&social.dry&&!social.remote&&social.learned&&social.trust>social.before,JSON.stringify(social));
  const before=await p.evaluate(()=>({ok:brianMindQA.persist(),actor:brianMindQA.snapshot()}));assert.ok(before.ok);
  await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await p.evaluate(()=>brianMindQA.loaded());
  assert.deepEqual(Object.keys(loaded),Object.keys(before.actor));for(const [id,m] of Object.entries(before.actor)){assert.deepEqual(loaded[id].needs,m.needs,id);assert.deepEqual(loaded[id].memory,m.memory,id);}assert.deepEqual(errors,[]);
  console.log('PASS',width,height,JSON.stringify({meal,ration,rest,empty,forage,hearing,social}));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
