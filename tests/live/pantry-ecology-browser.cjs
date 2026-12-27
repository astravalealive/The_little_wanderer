'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8768/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
 const loadedPantry=structuredClone(state.pantryEcology||null);
 window.pantryQA={
  read(){return {food:state.food,fish:state.fish,rawMeat:state.rawMeat,berries:state.berries,vegetables:state.vegetables,eggs:state.eggs,wood:state.wood,ledger:structuredClone(state.pantryEcology),cottage,store:foodStore};},
  init(){pageSuspended=true;state.autonomy=false;initFoodStore();state.daytime=620*180+32;state.weather.rain=0;
   Object.assign(state,{food:20,fish:20,rawMeat:20,berries:20,vegetables:20,eggs:20,wood:700});state.pantryEcology=null;pantryLedger=null;syncPantryStock();return this.read();},
  advance(days){for(let i=0;i<days*pantryEcology.DAY/100;i++)tickPantryEcology(100);return this.read()},
  rodent(cat=false){
   const rod=campRodents.find(p=>p.storeId===0);if(!rod)return {missing:true};
   for(const p of campRodents)p.hiddenUntil=p===rod?0:time+1e9;
   Object.assign(rod,{homeAngle:0,storeApproach:null,fleeUntil:0,nextTheft:time-1,routeSample:null});
   const goal=rodentPantryApproach(rod);
   const starts=Array.from({length:24},(_,i)=>rodentOutsidePoint(i*Math.PI/12,180)).filter(q=>q&&dist(q,cottage)>950&&dist(q,goal)>70&&dist(q,goal)<260&&[.2,.4,.6,.8,1].every(f=>autoStand(q.x+(goal.x-q.x)*f,q.y+(goal.y-q.y)*f)&&!wildlifeLandBlocked(q.x+(goal.x-q.x)*f,q.y+(goal.y-q.y)*f)));
   if(!goal||!starts.length)return {noRoute:true,goal,store:foodStore,dist:dist(foodStore,cottage)};
   Object.assign(rod,starts[0]);bluePet.ready=true;bluePet.sheltered=!cat;Object.assign(bluePet,cat?{x:goal.x,y:goal.y}:{x:cottage.x,y:cottage.y});
   const before=state.vegetables;let length=0,max=0,dry=true,fled=false;
   for(let i=0;i<(cat?300:1200)&&state.vegetables===before;i++){
    const old={x:rod.x,y:rod.y};time+=50;tickCampRodents(50);const m=dist(old,rod);length+=m;max=Math.max(max,m);dry&&=autoStand(rod.x,rod.y)&&!wildlifeLandBlocked(rod.x,rod.y);fled||=rod.fleeUntil>time;
    if(cat&&dist(rod,goal)>300)break;
   }
   return {length,max,dry,fled,before,after:state.vegetables,goal,start:starts[0],end:{x:rod.x,y:rod.y},distance:dist(rod,foodStore),ledger:structuredClone(state.pantryEcology)};
  },
  nanny(){const a=grandBook.actors.nanny,m=residentBook.actors.nanny,before=m.memory.length;
   const out=inspectPantryLoss(a);const q=[65,80,92].map(y=>({x:foodStore.x,y:foodStore.y+y})).find(q=>grandStand(q.x,q.y)&&!campDanger(q.x,q.y));if(!q)return {missing:true};
   Object.assign(a,q);grandparents.runtime.nanny.pose='idle';
   const got=inspectPantryLoss(a),again=inspectPantryLoss(a);return {out,got,again,before,after:m.memory.length,proof:m.memory.find(v=>v.tag==='pantryLoss'&&v.author==='nanny'&&v.via==='firsthand')};},
  store(){const q={x:foodStore.x,y:foodStore.y+80};Object.assign(state,q);controlledSibling='haigen';cameraDetached=false;focusGameSiblingCamera(state);return openFoodStore();},
  saveProof(){save();return this.read();},loaded:()=>loadedPantry,freeze(){pageSuspended=true;state.autonomy=false;return this.read()}
 };
 `+k)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.pantryQA,null,{timeout:65000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const old=await p.evaluate(()=>pantryQA.init());assert.equal(old.ledger.clock,0);assert.equal(old.fish,20);
 const one=await p.evaluate(()=>pantryQA.advance(1));assert.equal(one.rawMeat,20);assert.equal(one.fish,20);
 const two=await p.evaluate(()=>pantryQA.advance(1));console.log('FRESHNESS',width,JSON.stringify(two));assert.equal(two.rawMeat,15);assert.equal(two.fish,20);assert.equal(two.wood,700);
 const raid=await p.evaluate(()=>pantryQA.rodent());console.log('RAID',width,JSON.stringify(raid));assert.ok(!raid.noRoute&&raid.length>70&&raid.dry&&raid.max<2&&raid.after===raid.before-1);
 const saved=await p.evaluate(()=>pantryQA.saveProof());assert.equal(saved.ledger.raids,1);
 await p.reload({waitUntil:'domcontentloaded'});await ready();
 const reloaded=await p.evaluate(()=>({read:pantryQA.freeze(),loaded:pantryQA.loaded()}));assert.equal(reloaded.loaded.raids,1);assert.equal(reloaded.read.vegetables,saved.vegetables);
 const repeat=await p.evaluate(()=>pantryQA.rodent());assert.equal(repeat.after,repeat.before);
 const cat=await p.evaluate(()=>{pantryQA.advance(1);return pantryQA.rodent(true)});console.log('CAT',width,JSON.stringify(cat));assert.equal(cat.after,cat.before);assert.ok(cat.fled);
 const nanny=await p.evaluate(()=>pantryQA.nanny());console.log('NANNY',width,JSON.stringify(nanny));assert.ok(!nanny.out&&nanny.got&&!nanny.again&&nanny.proof);
 assert.ok(await p.evaluate(()=>pantryQA.store()));
 await p.getByRole('heading',{name:'Camp food store'}).waitFor();
 assert.match(await p.locator('#modalBody').innerText(),/Recent store losses/);assert.match(await p.locator('#modalBody').innerText(),/Spoilage|Pests/);
 assert.deepEqual(errors,[]);await p.close();
 console.log('PASS',width,'active-time spoilage, real rodent approach, protected cooldown, reload, readable stock');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
