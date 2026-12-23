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
    const loadedDwarves=Object.fromEntries(Object.entries(structuredClone(residentBook.actors)).filter(([id])=>id.startsWith('dwarf-')));
    window.dwarfMindQA={
     init(){
      pageSuspended=true;state.daytime=434*180+33;state.autonomy=false;state.weather.rain=0;
      const profiles=emberCrew.people.map(d=>dwarfMind(d).kind);
      const decisions=emberCrew.people.map(d=>residentAI.decide(residentBook,dwarfMindId(d),{now:state.residentClock,enabled:true,available:['scout','patrol']}));
      return {profiles,decisions};
     },
     tick(n){for(let i=0;i<n;i++){time+=50;state.residentClock+=50;tickEmberCrew(50);}},
     quiet(){
      state.emberTrade=emberTrade.clean(null);state.emberCampVisit=emberCampAPI.restore(null,emberCampRoute);state.emberSupply=restoreEmberSupply(null);
      emberKitchen.stock={vegetables:0,rawMeat:0,fish:0};emberKitchen.batch=null;emberKitchen.animal=0;
      for(const d of emberCrew.people){Object.assign(d,{mode:'work',elapsed:12000,hunger:10,fatigue:10,quarters:'east-living-1'});dwarfMindSync(d);}
     },
     forge(){
      this.quiet();const work=state.emberForgeWork=emberForge.clean({version:1,ore:0,bars:0,completed:0,phase:'rack',elapsed:emberForge.phases.rack.ms-25});
      emberCrew.provisions=8;this.tick(1);
      return {bars:work.bars,completed:work.completed,minds:emberCrew.people.map(d=>({id:dwarfMindId(d),memory:dwarfMind(d).memory,food:dwarfMind(d).needs.food,real:100-d.hunger}))};
     },
     hearing(){
      this.quiet();soundMode=0;
      const work=state.emberForgeWork=emberForge.clean({version:1,ore:0,bars:0,completed:0,phase:'heat',elapsed:emberForge.phases.heat.ms-25});
      this.tick(1);
      const indoors=emberForge.insideCrew(emberCrew,work,emberKitchenRooms());
      const actual=indoors.filter(p=>p.id!==0).map(p=>({id:p.id,distance:dist(p,{x:661,y:332}),heard:residentSenses.hear({listener:dwarfMindId(emberCrew.people[p.id]),space:'ember-forge',x:p.x,y:p.y,now:state.residentClock})}));
      for(const p of indoors)if(p.id!==0)dwarfListen(emberCrew.people[p.id],p,'ember-forge');
      const indoorHeard=emberCrew.people.slice(1).some(d=>dwarfMind(d).memory.some(m=>m.tag==='heardNoise'));
      const cross=residentSenses.hear({listener:'haigen',space:'midgard',x:661,y:332,now:state.residentClock}).length;
      return {phase:work.phase,actual:actual.map(a=>({id:a.id,distance:a.distance,heard:a.heard.some(h=>h.kind==='forging'&&h.actor===undefined)})),indoorHeard,cross};
     },
     outdoorHearing(){
      const d=emberCrew.people[1],m=dwarfMind(d),home=d.home;
      let pair=null;
      search:for(const rock of objects.filter(o=>o.type==='rock'&&!state.removed.includes(o.id)&&!campDanger(o.x,o.y)).sort((a,b)=>dist(a,home)-dist(b,home)).slice(0,120))for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100]]){
       const at={x:rock.x+dx,y:rock.y+dy};
       if(!autoStand(at.x,at.y)||campDanger(at.x,at.y)||[.25,.5,.75].some(f=>blockedBySolid(at.x+(rock.x-at.x)*f,at.y+(rock.y-at.y)*f)))continue;
       const player=[[36,0],[-36,0],[0,36],[0,-36]].map(([x,y])=>({x:rock.x+x,y:rock.y+y})).find(p=>autoStand(p.x,p.y));
       if(player){pair={rock,at,player};break search;}
      }
      if(!pair)return {found:false};
      const {rock,at,player}=pair;
      Object.assign(d,at,{mode:'yard',target:null,path:[],waitUntil:0,lastTick:emberCrewTime,home:at,hunger:10,fatigue:10,lastHeard:null,soundRetry:0,heardAfter:0});
      m.needs.knowledge=15;m.needs.company=80;m.decisionAt=null;
      Object.assign(state,player);state.tools.pickaxe=Math.max(1,state.tools.pickaxe||0);delete state.boulderHits[rock.id];soundMode=0;
      const hit=breakBoulder(rock,'haigen');let sought=false,walk=0,dry=true;
      for(let i=0;i<900;i++){
       const old={x:d.x,y:d.y};emberCrewTime+=50;state.residentClock+=50;time+=50;
       updateEmberDwarf(d,[d],emberCrewTime,autoStand,awakeningRoute,()=>.5);
       sought||=d.target?.mindGoal==='sound';walk+=dist(old,d);dry&&=autoStand(d.x,d.y);
       if(sought&&!d.target)break;
      }
      return {found:true,hit,sought,walk,dry,heard:m.memory.some(x=>x.tag==='heardNoise'&&x.via==='firsthand'),singleHit:state.boulderHits[rock.id]===1};
     },
     meal(){
      this.quiet();state.emberForgeWork=emberForge.clean({version:1,ore:0,bars:0,completed:0,phase:'idle',elapsed:0});
      const d=emberCrew.people[2],m=dwarfMind(d),q=emberForge.quartersPaths(emberKitchenRooms(),d.id);
      if(!q)return {found:false};
      emberCrew.provisions=2;emberKitchen.animal=1;
      Object.assign(d,{mode:'toMeal',elapsed:q.ms.toMeal-25,hunger:75,fatigue:20,quarters:'east-living-1'});
      this.tick(1);const entered=d.mode==='meal',debit=emberCrew.provisions,animal=emberKitchen.animal;
      for(let i=0;i<180&&d.mode==='meal';i++)this.tick(1);
      const after={food:m.needs.food,hunger:d.hunger,last:m.lastAction};
      // Only an animal portion remains. Dave must not magically eat it.
      Object.assign(d,{mode:'toMeal',elapsed:q.ms.toMeal-25,hunger:75,fatigue:20});
      this.tick(1);const veganRefused=d.mode!=='meal'&&emberCrew.provisions===1&&emberKitchen.animal===1&&d.hunger===75;
      return {found:true,entered,debit,animal,after,veganRefused};
     },
     rest(){
      const d=emberCrew.people[1],m=dwarfMind(d),q=emberForge.quartersPaths(emberKitchenRooms(),d.id);
      if(!q)return {found:false};
      Object.assign(d,{mode:'toBed',elapsed:q.ms.toBed-25,hunger:20,fatigue:85,quarters:'east-living-1'});
      this.tick(1);const entered=d.mode==='sleep';
      for(let i=0;i<320&&d.mode==='sleep';i++)this.tick(1);
      return {found:true,entered,energy:m.needs.energy,fatigue:d.fatigue,last:m.lastAction};
     },
     trade(){
      const all=emberCrew.people;state.emberCampVisit=emberCampAPI.restore(null,emberCampRoute);state.emberSupply=restoreEmberSupply(null);
      state.daytime=434*180+33;state.campClearingDone=true;
      state.emberTrade=emberTrade.clean({version:1,active:true,gold:12});
      emberCrew.provisions=0;emberKitchen.stock={vegetables:0,rawMeat:0,fish:0};emberKitchen.animal=0;emberKitchen.batch=null;
      for(const d of all){Object.assign(d,{mode:'yard',hunger:25,fatigue:10});dwarfMindSync(d);}
      const preferred=emberCampCandidate()?.id;all[2].fatigue=50;all[0].fatigue=3;
      const chosen=emberCampCandidate()?.id;
      const before=state.emberTrade.gold;
      tickEmberCampVisitor(50);
      const started={kind:state.emberCampVisit.kind,id:state.emberCampVisit.id,scarcity:dwarfMind(all[chosen]).memory.some(m=>m.tag==='mealScarce')};
      const noDebit=state.emberTrade.gold===before;
      state.emberCampVisit=emberCampAPI.restore(null,emberCampRoute);for(const d of all)d.fatigue=70;
      return {preferred,chosen,started,noDebit,noFit:emberCampCandidate()===undefined};
     },
     social(){
      this.quiet();
      const q=emberCrew.people[0],d=emberCrew.people[2],m=dwarfMind(d),home=q.home;
      // Find a real dry yard pair 150-260 units apart with enough separation.
      let pair=null;
      for(const [dx,dy] of [[0,0],[90,50],[-70,40],[50,-90],[0,150]]){
       const a={x:home.x+dx,y:home.y+dy};if(!autoStand(a.x,a.y))continue;
       for(const [sx,sy] of [[220,0],[-220,0],[0,220],[0,-220],[160,160],[-160,-160]]){
        const c={x:a.x+sx,y:a.y+sy};
        if(autoStand(c.x,c.y)&&[.25,.5,.75].every(f=>!blockedBySolid(c.x+(a.x-c.x)*f,c.y+(a.y-c.y)*f))){pair=[a,c];break;}
       }if(pair)break;
      }
      if(!pair)return {found:false};
      Object.assign(q,pair[0],{mode:'yard',target:null,path:[],waitUntil:emberCrewTime+100000});Object.assign(d,pair[1],{mode:'yard',target:null,path:[],waitUntil:0,lastTick:emberCrewTime,home:pair[1],socialRetry:0});
      m.needs.company=5;m.needs.knowledge=35;m.decisionAt=null;
      const before=m.relationships['dwarf-brokkr']??50,remote=m.memory.some(x=>x.author==='dwarf-brokkr');
      let sought=false,walk=0,dry=true;
      for(let i=0;i<1400;i++){
       let old={x:d.x,y:d.y};emberCrewTime+=50;state.residentClock+=50;time+=50;
       updateEmberDwarf(d,[d,q],emberCrewTime,autoStand,awakeningRoute,()=>.5);
       sought||=d.target?.peer===q.id;walk+=dist(old,d);dry&&=autoStand(d.x,d.y);
       if(m.memory.some(x=>x.author==='dwarf-brokkr'&&x.via==='conversation'))break;
      }
      return {found:true,sought,walk,dry,before,remote,trust:m.relationships['dwarf-brokkr'],learned:m.memory.some(x=>x.author==='dwarf-brokkr'&&x.source==='dwarf-brokkr'&&x.via==='conversation')};
     },
     persist(){return writeGameSave(true);},snapshot(){return Object.fromEntries(emberCrew.people.map(d=>[dwarfMindId(d),structuredClone(dwarfMind(d))]));},saved(){return loadedDwarves;}
    };
   `+k)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.dwarfMindQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const init=await p.evaluate(()=>dwarfMindQA.init());assert.equal(new Set(init.profiles).size,4);assert.ok(new Set(init.decisions).size>=2,JSON.stringify(init));
  const forge=await p.evaluate(()=>dwarfMindQA.forge());assert.equal(forge.bars,1);assert.equal(forge.completed,1);assert.ok(forge.minds.slice(0,3).every(m=>m.memory.some(x=>x.tag==='barFinished'&&x.via==='firsthand')&&m.food===m.real));
  const hearing=await p.evaluate(()=>dwarfMindQA.hearing());assert.ok(hearing.phase==='hammer'&&hearing.actual.some(x=>x.heard)&&hearing.indoorHeard&&hearing.cross===0,JSON.stringify(hearing));
  const outdoorHearing=await p.evaluate(()=>dwarfMindQA.outdoorHearing());assert.ok(outdoorHearing.found&&outdoorHearing.hit&&outdoorHearing.sought&&outdoorHearing.walk>5&&outdoorHearing.dry&&outdoorHearing.heard&&outdoorHearing.singleHit,JSON.stringify(outdoorHearing));
  const meals=await p.evaluate(()=>dwarfMindQA.meal());assert.ok(meals.found&&meals.entered&&meals.debit===1&&meals.animal===1&&meals.after.food===95&&meals.after.hunger===5&&meals.after.last==='eat'&&meals.veganRefused,JSON.stringify(meals));
  const rest=await p.evaluate(()=>dwarfMindQA.rest());assert.ok(rest.found&&rest.entered&&rest.energy===96&&rest.fatigue===4&&rest.last==='rest',JSON.stringify(rest));
  const trade=await p.evaluate(()=>dwarfMindQA.trade());assert.ok(trade.preferred===2&&trade.chosen!==2&&trade.started.kind==='assemble'&&trade.started.id===trade.chosen&&trade.started.scarcity&&trade.noDebit&&trade.noFit,JSON.stringify(trade));
  const social=await p.evaluate(()=>dwarfMindQA.social());assert.ok(social.found&&social.sought&&social.walk>5&&social.dry&&!social.remote&&social.trust>social.before&&social.learned,JSON.stringify(social));
  const original=await p.evaluate(()=>({ok:dwarfMindQA.persist(),actors:dwarfMindQA.snapshot()}));assert.ok(original.ok);
  await p.reload({waitUntil:'domcontentloaded'});await ready();const saved=await p.evaluate(()=>dwarfMindQA.saved());
  for(const [id,a] of Object.entries(original.actors)){assert.deepEqual(saved[id].needs,a.needs);assert.deepEqual(saved[id].memory,a.memory);}
  assert.deepEqual(errors,[]);console.log('PASS',width,height,'distinct dwarf minds, one physical forge completion, canonical meal/rest, vegan preference, real shortage selection, local knowledge and saved book',JSON.stringify({init,forge,hearing,outdoorHearing,meals,rest,trade,social}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
