'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8798/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
   await r.fulfill({response:a,body:s.replace(k,`
    const loadedVolvaRoster=structuredClone(residentBook.actors);
    window.volvaMindQA={
     init(){
      pageSuspended=true;state.autonomy=false;homeInside=false;state.daytime=437*180+55;state.weather.rain=0;
      state.seerGrove=seerGroveAPI.clean(null);
      const a=seerGrove.actor,m=residentBook.actors.volva;
      Object.assign(a,seerGroveAPI.home,{task:null,path:null,wait:0,work:0,seated:false,walking:false,stalled:0});
      Object.assign(m.needs,{food:91,energy:90,health:98,knowledge:76,company:84,mana:100});
      Object.assign(volvaMindRuntime,{probe:0,foodRetry:0,shareAfter:0,restMs:0,optionalRetry:0,noise:null});
      return {kind:m.kind,home:{x:a.x,y:a.y},dry:autoStand(a.x,a.y)};
     },
     setup(at,{food=90,energy=90,mana=100,knowledge=75,company=85}={}){
      const a=seerGrove.actor,m=residentBook.actors.volva;
      Object.assign(a,at,{task:null,path:null,wait:0,work:0,seated:false,walking:false,stalled:0});
      Object.assign(m.needs,{food,energy,mana,knowledge,company,health:98});
      Object.assign(volvaMindRuntime,{probe:0,foodRetry:0,shareAfter:0,restMs:0,optionalRetry:0,noise:null});
      state.weather.rain=0;state.daytime=437*180+55;return m;
     },
     tick(n=1){for(let i=0;i<n;i++){time+=50;state.residentClock+=50;seerGrove.tick(50,state.daytime);}},
     plant(){
      const a=seerGrove.actor,m=residentBook.actors.volva;
      let walk=0,dry=true;
      for(let i=0;i<1200&&state.seerGrove.plants.every(p=>!p);i++){const old={...a};this.tick();walk+=dist(old,a);dry&&=autoStand(a.x,a.y);}
      const count=state.seerGrove.plants.filter(Boolean).length,mana=m.needs.mana;
      this.tick(260);
      return {count,after:state.seerGrove.plants.filter(Boolean).length,mana,walk,dry,memory:m.memory.some(e=>e.tag==='groveSeeded'&&e.via==='firsthand')};
     },
     rest(){
      const a=seerGrove.actor,m=this.setup(seerGroveAPI.home,{energy:18,mana:20,food:90});
      let walk=0,sat=false,dry=true;
      for(let i=0;i<650&&m.needs.energy<48;i++){const old={...a};this.tick();walk+=dist(old,a);dry&&=autoStand(a.x,a.y);sat||=a.seated;}
      return {sat,walk,dry,energy:m.needs.energy,mana:m.needs.mana,last:m.lastAction,seatGap:dist(a,seerGroveAPI.hearthSeat)};
     },
     emptyAndRain(){
      const a=seerGrove.actor,m=this.setup(seerGroveAPI.home,{food:17,energy:80,mana:80});state.seerGrove.lastWork=437;
      const marks={...state.harvestedAt};
      for(const row of objects)if(row.type==='bush'&&dist(row,a)<420)state.harvestedAt[row.id]=Date.now();
      this.tick(30);const empty={food:m.needs.food,foodTrip:a.task?.key==='eat'};state.harvestedAt=marks;
      this.setup(seerGroveAPI.home,{food:90,energy:85,mana:90});state.daytime=438*180+55;state.weather.rain=.95;
      const before=JSON.stringify(state.seerGrove.plants);this.tick(150);
      const rain={unchanged:before===JSON.stringify(state.seerGrove.plants),task:a.task?.key,seated:a.seated};
      state.weather.rain=0;return {empty,rain};
     },
     forage(){
      let pair=null;const home=seerGroveAPI.home;
      search:for(const bush of objects.filter(o=>o.type==='bush'&&dist(o,home)<400&&!state.removed.includes(o.id)&&!worldEditorHidden.has(o.id)&&canPlaceScenery(o))){
       delete state.harvestedAt[bush.id];
       for(const [dx,dy] of [[95,0],[-95,0],[0,95],[0,-95]]){
        const at={x:bush.x+dx,y:bush.y+dy};if(!autoStand(at.x,at.y)||campDanger(at.x,at.y))continue;
        const goal=residentWildFoodSites(at).find(p=>p.foodId===bush.id&&dist(p,home)<420&&grandMindClear(at,p));if(goal&&dist(at,goal)>40){pair={at,bush};break search;}
       }
      }
      if(!pair)return {found:false};
      const m=this.setup(pair.at,{food:18,energy:80,mana:80});state.seerGrove.lastWork=437;
      const before=new Set(Object.keys(state.harvestedAt));let walk=0,dry=true,sought=false;
      for(let i=0;i<650;i++){const old={...seerGrove.actor};this.tick();walk+=dist(old,seerGrove.actor);dry&&=autoStand(seerGrove.actor.x,seerGrove.actor.y);sought||=seerGrove.actor.task?.key==='eat';if(m.needs.food>45)break;}
      return {found:true,sought,walk,dry,food:m.needs.food,harvest:Object.keys(state.harvestedAt).filter(id=>!before.has(id)).length,memory:m.memory.some(e=>e.tag==='goodGathering'&&e.via==='firsthand')};
     },
     hearing(){
      let pair=null;const h=seerGroveAPI.home;
      outer:for(let x=h.x-210;x<h.x+200;x+=24)for(let y=h.y-180;y<h.y+190;y+=24){
       const at={x,y},rock={id:996007,type:'rock',x:x+100,y,size:1},player={x:x+136,y};
       const approx=elfInvestigate({x:Math.round((x+115)/32)*32,y:Math.round(y/32)*32});
       if(!approx||!autoStand(x,y)||!autoStand(rock.x,rock.y)||!autoStand(player.x,player.y)||campDanger(x,y)||!grandMindClear(at,rock)||!grandMindClear(at,approx)||dist(at,approx)<48||dist(h,approx)>390)continue;
       pair={at,rock,player};break outer;
      }
      if(!pair)return {found:false};
      const m=this.setup(pair.at,{food:85,energy:85,mana:80,knowledge:12});state.seerGrove.lastWork=437;
      Object.assign(state,pair.player);state.tools.pickaxe=Math.max(1,state.tools.pickaxe||0);delete state.boulderHits[pair.rock.id];soundMode=0;
      const hit=breakBoulder(pair.rock,'haigen');let walk=0,dry=true,sought=false;
      for(let i=0;i<400;i++){const old={...seerGrove.actor};this.tick();walk+=dist(old,seerGrove.actor);dry&&=autoStand(seerGrove.actor.x,seerGrove.actor.y);sought||=seerGrove.actor.task?.key==='investigate';if(sought&&!seerGrove.actor.task)break;}
      return {found:true,hit,sought,walk,dry,heard:m.memory.some(e=>e.tag==='heardNoise'&&e.via==='firsthand'),singleHit:state.boulderHits[pair.rock.id]===1};
     },
     talk(){
      const a=seerGrove.actor,h=seerGroveAPI.home,m=this.setup(h,{knowledge:75,company:45});
      state.seerGrove.heard.haigen=[];controlledSibling='haigen';homeInside=false;state.autonomy=false;state.resting=false;
      const p=[[36,0],[-36,0],[0,36],[0,-36]].map(([dx,dy])=>({x:a.x+dx,y:a.y+dy})).find(p=>autoStand(p.x,p.y)&&!campDanger(p.x,p.y));
      if(!p)return {found:false};Object.assign(state,p);cam.x=a.x;cam.y=a.y;
      return {found:speakToSeer(),knowledge:m.needs.knowledge};
     },
     told(){return {heard:state.seerGrove.heard.haigen,teacher:residentBook.actors.volva.memory.some(e=>e.tag==='seerLore'&&e.via==='firsthand'),who:residentBook.actors.haigen.memory.some(e=>e.tag==='seerLore'&&e.author==='volva'&&e.via==='conversation'),knowledge:residentBook.actors.volva.needs.knowledge,trust:residentBook.actors.haigen.relationships.volva};},
     persist(){close();return writeGameSave(true);},snapshot(){return {actors:structuredClone(residentBook.actors),grove:structuredClone(state.seerGrove)}},loaded(){return {actors:loadedVolvaRoster,grove:structuredClone(state.seerGrove)};}
    };
   `+k)});});
  const ready=async()=>{await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.volvaMindQA,null,{timeout:65000});await p.waitForFunction(()=>{const o=document.getElementById('woodlandOpening');return !o||o.hidden||getComputedStyle(o).pointerEvents==='none';},null,{timeout:60000});};
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const init=await p.evaluate(()=>volvaMindQA.init());assert.ok(init.kind==='volva'&&init.dry,JSON.stringify(init));
  const plant=await p.evaluate(()=>volvaMindQA.plant());assert.ok(plant.count===1&&plant.after===1&&plant.mana===94&&plant.walk>20&&plant.dry&&plant.memory,JSON.stringify(plant));
  const rest=await p.evaluate(()=>volvaMindQA.rest());assert.ok(rest.sat&&rest.walk>10&&rest.dry&&rest.energy>48&&rest.mana===44&&rest.last==='rest'&&rest.seatGap<9,JSON.stringify(rest));
  const limits=await p.evaluate(()=>volvaMindQA.emptyAndRain());assert.ok(limits.empty.food<=17&&!limits.empty.foodTrip&&limits.rain.unchanged&&limits.rain.task==='rest'&&limits.rain.seated,JSON.stringify(limits));
  const forage=await p.evaluate(()=>volvaMindQA.forage());assert.ok(forage.found&&forage.sought&&forage.walk>20&&forage.dry&&forage.food>45&&forage.harvest===1&&forage.memory,JSON.stringify(forage));
  const hearing=await p.evaluate(()=>volvaMindQA.hearing());assert.ok(hearing.found&&hearing.hit&&hearing.sought&&hearing.walk>20&&hearing.dry&&hearing.heard&&hearing.singleHit,JSON.stringify(hearing));
  const before=await p.evaluate(()=>volvaMindQA.talk());assert.ok(before.found);
  await p.locator('[data-seer-topic="tales"]').tap();await p.locator('[data-seer-topic="thor"]').tap();
  assert.equal(await p.getByRole('heading',{name:'The Völva',exact:true}).count(),1);
  const told=await p.evaluate(()=>volvaMindQA.told());assert.ok(told.heard.includes('thor')&&told.teacher&&told.who&&told.knowledge===before.knowledge&&told.trust>50,JSON.stringify(told));
  const saved=await p.evaluate(()=>({ok:volvaMindQA.persist(),value:volvaMindQA.snapshot()}));assert.ok(saved.ok);
  await p.reload({waitUntil:'domcontentloaded'});await ready();const loaded=await p.evaluate(()=>volvaMindQA.loaded());assert.deepEqual(loaded.grove,saved.value.grove);
  for(const [id,m] of Object.entries(saved.value.actors)){assert.deepEqual(loaded.actors[id].needs,m.needs,id);assert.deepEqual(loaded.actors[id].memory,m.memory,id);}
  assert.deepEqual(errors,[]);console.log('PASS',width,height,JSON.stringify({init,plant,rest,limits,forage,hearing,told}));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
