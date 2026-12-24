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
    const loadedGrandMinds=Object.fromEntries(['kev','nanny'].map(id=>[id,structuredClone(residentBook.actors[id])]));
    window.grandMindQA={
     init(){
      pageSuspended=true;state.daytime=434*180+50;state.weather.rain=0;state.autonomy=false;state.campClearingDone=true;
      const f=campsiteFire();if(f)Object.assign(f,{lit:true,loaded:true,fuel:1000});else state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:1000});
      grandparents.tick(1,state.residentClock);const sites=grandparents.sites;
      grandBook.chair=true;grandBook.chairAt={...sites.chair};
      for(const id of ['kev','nanny']){Object.assign(grandBook.actors[id],sites[id+'Seat'],{food:80,energy:80});Object.assign(grandparents.runtime[id],{task:null,pose:'idle',retry:0,roamAfter:null});}
      return ['kev','nanny'].map(id=>residentBook.actors[id].kind);
     },
     tick(n){for(let i=0;i<n;i++){time+=50;state.residentClock+=50;grandparents.tick(50,state.residentClock);}},
     needs(){
      const a=grandBook.actors.kev,m=residentBook.actors.kev;state.campClearingDone=false;grandBook.meal.phase='waiting';grandBook.meal.portions=0;
      Object.assign(grandparents.runtime.kev,{task:{kind:'carve',goal:{x:a.x,y:a.y},elapsed:0},retry:0,pose:'idle'});
      const before=a.food;this.tick(1);return {food:a.food,mirror:m.needs.food,delta:before-a.food,knowledge:m.needs.knowledge};
     },
     torch(){
      state.campClearingDone=true;state.daytime=434*180+88;state.wood=0;state.stone=0;state.twigs=0;
      const a=grandBook.actors.kev;let chosen=null;
      for(const [x,y] of kevLampSpots.flat()){
       const q={x,y,id:'qa-grands-torch',kind:'trailLantern',lit:false,kevPost:true,kevBurns:0};
       if(!kevCampLamp(q)||campDanger(x,y))continue;
       const goal=kevGroundApproach(a,q);if(goal&&dist(a,goal)<410){chosen={p:q,goal};break;}
      }
      if(!chosen)return {found:false};
      state.structures.push(chosen.p);Object.assign(a,{...chosen.goal,food:82,energy:83});Object.assign(grandparents.runtime.kev,{task:null,retry:0,pose:'idle'});
      kevGroundScanAt=0;const prev=state.wood;for(let i=0;i<350&&!chosen.p.lit;i++)this.tick(1);
      return {found:true,lit:chosen.p.lit,burns:chosen.p.kevBurns,wood:state.wood===prev,memory:residentBook.actors.kev.memory.some(e=>e.tag==='torchLit'&&e.via==='firsthand'&&dist(e.location,chosen.p)<2)};
     },
     eat(){
      const a=grandBook.actors.nanny,m=residentBook.actors.nanny;state.daytime=434*180+50;state.food=4;grandBook.meal.phase='waiting';grandBook.meal.portions=0;
      const home=grandparents.sites.nanny;Object.assign(a,home,{food:30,energy:80});Object.assign(grandparents.runtime.nanny,{task:{kind:'eat',goal:home,elapsed:1750},retry:0,pose:'idle'});
      this.tick(2);return {food:a.food,mirror:m.needs.food,stock:state.food,last:m.lastAction};
     },
     cook(){
      const a=grandBook.actors.nanny,goal=grandparents.sites.stirAt||grandparents.sites.cook;
      state.daytime=435*180+66;state.emberCookset='installed';state.food=0;
      const meal=grandBook.meal;Object.assign(meal,{phase:'waiting',slot:871,portions:0,served:[],stash:{berries:0,fish:0,rawMeat:0,eggs:0,vegetables:3,mushrooms:0},left:0});
      Object.assign(a,goal,{food:90,energy:88});Object.assign(grandparents.runtime.nanny,{task:{kind:'cook',goal,elapsed:0},retry:0,pose:'idle'});
      for(let i=0;i<1100&&meal.phase!=='ready';i++)this.tick(1);
      return {phase:meal.phase,remaining:meal.left,task:grandparents.runtime.nanny.task,portions:meal.portions,veg:meal.stash.vegetables,memory:residentBook.actors.nanny.memory.some(e=>e.tag==='mealPrepared'&&e.via==='firsthand')};
     },
     hearing(){
      const a=grandBook.actors.nanny,m=residentBook.actors.nanny;let pair=null;
      search:for(const rock of objects.filter(o=>o.type==='rock'&&!state.removed.includes(o.id)&&dist(o,grandparents.sites.nannySeat)<540&&!campsiteProtected(o)&&!campDanger(o.x,o.y)))for(const [dx,dy] of [[100,0],[-100,0],[0,100],[0,-100]]){
       const at={x:rock.x+dx,y:rock.y+dy};
       if(!grandStand(at.x,at.y)||campDanger(at.x,at.y)||!grandMindClear(at,rock)||farmProtected(at.x,at.y))continue;
       const player=[[36,0],[-36,0],[0,36],[0,-36]].map(([x,y])=>({x:rock.x+x,y:rock.y+y})).find(q=>autoStand(q.x,q.y));
       if(!player)continue;const bearing=Math.atan2(rock.y-at.y,rock.x-at.x),approx=elfInvestigate({x:Math.round((at.x+Math.cos(bearing)*115)/32)*32,y:Math.round((at.y+Math.sin(bearing)*115)/32)*32});if(!approx||dist(approx,grandparents.sites.nannySeat)>480||!grandStand(approx.x,approx.y)||farmProtected(approx.x,approx.y)||!grandMindClear(at,approx)||dist(at,approx)<48)continue;pair={rock,at,player};break search;
      }
      // Some disposable worlds have no natural rock within Nanny's normal camp
      // walking boundary. Use a test-only placed rock on verified dry ground,
      // still exercising the real pickaxe operation, never a synthetic sound.
      if(!pair){
       const base=grandparents.sites.nannySeat;
       outer:for(let x=base.x-200;x<base.x+220;x+=24)for(let y=base.y-160;y<base.y+220;y+=24){
        const at={x,y},rock={id:995999,type:'rock',x:x+100,y,size:1};
        const approx=elfInvestigate({x:Math.round((at.x+115)/32)*32,y:Math.round(at.y/32)*32});
        const player={x:x+136,y};
        if(!approx||!grandStand(at.x,at.y)||!grandStand(rock.x,rock.y)||!autoStand(player.x,player.y)||!grandStand(approx.x,approx.y)||farmProtected(at.x,at.y)||farmProtected(approx.x,approx.y)||campDanger(at.x,at.y)||campDanger(rock.x,rock.y)||!grandMindClear(at,rock)||!grandMindClear(at,approx)||dist(at,approx)<48||dist(approx,base)>420)continue;
        pair={rock,at,player,fixture:true};break outer;
       }
      }
      if(!pair)return {found:false};
      state.daytime=435*180+50;state.campClearingDone=false;state.food=0;grandBook.meal.phase='waiting';grandBook.meal.portions=0;
      Object.assign(a,pair.at,{food:85,energy:88});Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0,roamAfter:0});
      m.needs.knowledge=10;m.needs.company=90;m.decisionAt=null;grandMindRuntime.nanny.probe=0;
      Object.assign(state,pair.player);state.tools.pickaxe=Math.max(1,state.tools.pickaxe||0);delete state.boulderHits[pair.rock.id];soundMode=0;
      const hit=breakBoulder(pair.rock,'haigen');
      let sought=false,walked=0,dry=true;
      for(let i=0;i<300;i++){
       const old={...a};this.tick(1);walked+=dist(old,a);dry&&=grandStand(a.x,a.y);
       sought||=grandparents.runtime.nanny.task?.goal?.mindPurpose==='sound';
       if(sought&&!grandparents.runtime.nanny.task)break;
      }
      return {found:true,fixture:!!pair.fixture,hit,sought,walked,dry,heard:m.memory.some(e=>e.tag==='heardNoise'&&e.via==='firsthand'),singleHit:state.boulderHits[pair.rock.id]===1};
     },
     social(){
      const a=grandBook.actors.nanny,b=grandBook.actors.kev,m=residentBook.actors.nanny;let pair=null;
      outer:for(let x=firstFire.x-260;x<firstFire.x+250;x+=25)for(let y=firstFire.y-220;y<firstFire.y+240;y+=25){
       const p={x,y},q={x:x+180,y};
       if(!grandStand(x,y)||!grandStand(q.x,q.y)||campDanger(x,y)||campDanger(q.x,q.y)||!grandMindClear(p,q)||Array.from({length:7},(_,i)=>({x:x+i*25,y})).some(t=>!grandStand(t.x,t.y)||farmProtected(t.x,t.y)))continue;
       pair={p,q};break outer;
      }
      if(!pair)return {found:false};
      state.campClearingDone=false;state.daytime=435*180+55;state.food=0;grandBook.meal.phase='waiting';grandBook.meal.portions=0;
      Object.assign(a,pair.p,{food:85,energy:87});Object.assign(b,pair.q,{food:85,energy:87});
      Object.assign(grandparents.runtime.nanny,{task:null,pose:'idle',retry:0,roamAfter:0});
      Object.assign(grandparents.runtime.kev,{task:{kind:'carve',goal:pair.q,elapsed:0},pose:'idle',retry:0,roamAfter:Infinity});
      m.needs.company=5;m.needs.knowledge=80;m.decisionAt=null;
      const before=m.relationships.kev??50,remote=grandMindShare('nanny',a,'kev',b);
      let walked=0,sought=false,dry=true;
      for(let i=0;i<350;i++){
       const old={...a};this.tick(1);walked+=dist(old,a);dry&&=grandStand(a.x,a.y);
       sought||=grandparents.runtime.nanny.task?.goal?.mindPurpose==='company';
       if(m.memory.some(e=>e.tag==='torchLit'&&e.author==='kev'&&e.via==='conversation'))break;
      }
      return {found:true,sought,walked,dry,remote,before,trust:m.relationships.kev,learned:m.memory.some(e=>e.tag==='torchLit'&&e.author==='kev'&&e.via==='conversation')};
     },
     persist(){return writeGameSave(true);},snapshot(){return Object.fromEntries(['kev','nanny'].map(id=>[id,structuredClone(residentBook.actors[id])]));},loaded(){return loadedGrandMinds;}
    };
   `+k)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.grandMindQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>grandMindQA.init()),['grand-kev','grand-nanny']);
  const needs=await p.evaluate(()=>grandMindQA.needs());assert.ok(needs.food===needs.mirror&&Math.abs(needs.delta-.00125)<.000001,JSON.stringify(needs));
  const torch=await p.evaluate(()=>grandMindQA.torch());assert.ok(torch.found&&torch.lit&&torch.burns===1&&torch.wood&&torch.memory,JSON.stringify(torch));
  const eat=await p.evaluate(()=>grandMindQA.eat());assert.ok(eat.food>69&&Math.abs(eat.food-eat.mirror)<.002&&eat.stock===3&&eat.last==='eat',JSON.stringify(eat));
  const cook=await p.evaluate(()=>grandMindQA.cook());assert.ok(cook.phase==='ready'&&cook.portions===3&&cook.veg===0&&cook.memory,JSON.stringify(cook));
  const hearing=await p.evaluate(()=>grandMindQA.hearing());assert.ok(hearing.found&&hearing.hit&&hearing.sought&&hearing.walked>5&&hearing.dry&&hearing.heard&&hearing.singleHit,JSON.stringify(hearing));
  const social=await p.evaluate(()=>grandMindQA.social());assert.ok(social.found&&social.sought&&social.walked>5&&social.dry&&!social.remote&&social.learned&&social.trust>social.before,JSON.stringify(social));
  const original=await p.evaluate(()=>({ok:grandMindQA.persist(),actors:grandMindQA.snapshot()}));assert.ok(original.ok);
  await p.reload({waitUntil:'domcontentloaded'});await ready();const saved=await p.evaluate(()=>grandMindQA.loaded());
  for(const [id,a] of Object.entries(original.actors)){assert.deepEqual(saved[id].needs,a.needs);assert.deepEqual(saved[id].memory,a.memory);}
  assert.deepEqual(errors,[]);console.log('PASS',width,height,JSON.stringify({needs,torch,eat,cook,hearing,social}));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
