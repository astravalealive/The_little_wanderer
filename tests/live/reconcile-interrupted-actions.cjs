'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});try{
for(const [width,height]of [[390,844],[1024,768]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.equal(raw.split(mark).length,2);await r.fulfill({response,body:raw.replace(mark,`
 let exactTree=null,oldTradeButton=null,staleSeed=null;
 window.reconcileQA={
  setup(){pageSuspended=true;close();releaseMovement();state.daytime=45;state.resting=false;state.autonomy=false;state.playerInstruction=null;controlledSibling='haigen';observedSibling=null;homeInside=false;visitorRoom=null;state.campClearingDone=true;state.teamOrders=[];teamSelection=null;state.tools.axe=1;state.wood=0;
   const tree=objects.find(o=>o.type==='tree'&&!state.removed.includes(o.id)&&!campsiteProtected(o)&&autoStand(o.x+65,o.y)&&dist(o,cottage)>650&&dist(o,cottage)<1400);if(!tree)throw Error('No actual tree');exactTree=tree;Object.assign(state,{x:tree.x+65,y:tree.y});return this.snapshot();},
  snapshot(){return {selected:controlledSibling,auto:state.autonomy,wood:state.wood,tree:exactTree?.id,removed:!!exactTree&&state.removed.includes(exactTree.id),stamp:exactTree?state.harvestedAt[exactTree.id]||0:0,gold:atelier.purse,wGold:wandererKit.gold,food:state.food,wMeals:wandererKit.meals,seed:state.gardenSeeds[gardenCrops[0]],menu:menuOpen()};},
  staleTree(){const first=harvest(exactTree);const before=this.snapshot(),proficiency=siblingPracticalSkills('inca').woodcraft;const repeated=harvest(exactTree,'inca');return {first,before,repeated,after:this.snapshot(),proficiency,afterProficiency:siblingPracticalSkills('inca').woodcraft};},
  tradePrep(){close();state.autonomy=false;controlledSibling='haigen';observedSibling=null;homeInside=false;visitorRoom=null;const spot=wandererMarket.stops.stall;Object.assign(wanderer,spot,{ready:true,wait:90000,target:null,action:'idle'});Object.assign(state,{x:spot.x,y:spot.y+45,food:0});atelier.purse=30;wandererKit.gold=20;wandererKit.meals=5;state.gardenSeeds[gardenCrops[0]]=0;wandererShop();oldTradeButton=$('modalBody').querySelector('[data-wanderer="b0"]');staleSeed=$('modalBody').querySelector('[data-wseed]');return this.snapshot();},
  stalePurchase(){const before=this.snapshot();oldTradeButton.click();return {connected:oldTradeButton.isConnected,before,after:this.snapshot()};},
  closeThenSeed(){const b=$('modalBody').querySelector('[data-wseed]');close();const before=this.snapshot();b.click();return {before,after:this.snapshot()};},
  portraitStale(){controlledSibling='haigen';wandererShop();const b=$('modalBody').querySelector('[data-wanderer="b0"]');close();controlledSibling='inca';const before=this.snapshot();b.click();return {before,after:this.snapshot()};},
  reloadSnapshot(id){pageSuspended=true;return {...this.snapshot(),removedId:state.removed.includes(id),depletion:state.harvestedAt[id]||0}}
 };
`+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.reconcileQA,undefined,{timeout:65000});
 const tree=await p.evaluate(()=>{reconcileQA.setup();return reconcileQA.staleTree()});assert.ok(tree.first&&tree.before.removed);assert.equal(tree.repeated,false);assert.deepEqual(tree.after,tree.before);assert.equal(tree.proficiency,tree.afterProficiency);
 console.log('PASS exact depleted tree claim is idempotent',width,height,tree.before.tree);
 const before=await p.evaluate(()=>reconcileQA.tradePrep());const buy=p.locator('[data-wanderer="b0"]');await buy.tap();const paid=await p.evaluate(()=>reconcileQA.snapshot());assert.equal(paid.food,before.food+1);assert.equal(paid.gold,before.gold-3);assert.equal(paid.wGold,before.wGold+3);assert.equal(paid.wMeals,before.wMeals-1);
 const replay=await p.evaluate(()=>reconcileQA.stalePurchase());assert.equal(replay.connected,false);assert.deepEqual(replay.after,replay.before);
 await buy.tap();const fresh=await p.evaluate(()=>reconcileQA.snapshot());assert.equal(fresh.food,paid.food+1);assert.equal(fresh.gold,paid.gold-3);assert.equal(fresh.wMeals,paid.wMeals-1);
 console.log('PASS stale rendered trade refusal, fresh trusted purchase once',width,height);
 await p.locator('[data-wseed]').first().tap();const seed=await p.evaluate(()=>reconcileQA.snapshot());assert.equal(seed.seed,fresh.seed+1);assert.equal(seed.gold,fresh.gold-2);
 const closed=await p.evaluate(()=>reconcileQA.closeThenSeed());assert.equal(closed.before.menu,false);assert.deepEqual(closed.after,closed.before);
 const portrait=await p.evaluate(()=>reconcileQA.portraitStale());assert.equal(portrait.before.selected,'inca');assert.deepEqual(portrait.after,portrait.before);
 console.log('PASS closed seed and wrong sibling stale trade blocked',width,height);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.reconcileQA,undefined,{timeout:65000});const loaded=await p.evaluate(id=>reconcileQA.reloadSnapshot(id),tree.before.tree);
 for(const k of ['gold','wGold','food','wMeals','seed'])assert.equal(loaded[k],seed[k],k+' reload');assert.equal(loaded.removedId,true);assert.equal(loaded.depletion,tree.before.stamp);
 assert.deepEqual(errors,[]);console.log('PASS exact depleted resource and settled trade ordinary reload',width,height);await p.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
