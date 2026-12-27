'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8772/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [w,h] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),m=' window.__v127Bridge={';
   assert.equal(source.split(m).length,2);
   await r.fulfill({response,body:source.replace(m,`
    // A page autosave runs every five seconds, even with the fixture's world
    // clock paused. Arm the fault for the actual verified transaction, never
    // for an unrelated background save. Still fail the genuine storage write
    // and restore the native method even if the transaction throws.
    const qaCommitRaw=commitHaigenSaveRaw;
    let qaFailureArmed=false,qaFailureHits=0;
    commitHaigenSaveRaw=function(payload,verify){
     if(!qaFailureArmed||verify!==true)return qaCommitRaw(payload,verify);
     const original=Storage.prototype.setItem;
     Storage.prototype.setItem=function(key,value){
      if(key==='wandererV127PreviewSave'){
       qaFailureArmed=false;qaFailureHits++;
       throw Error('disposable save failure');
      }
      return original.call(this,key,value);
     };
     try{return qaCommitRaw(payload,verify);}finally{Storage.prototype.setItem=original;}
    };
    window.daveVisitQA={
     setup(){
      // This fixture advances the real crew by explicit ticks. Do not let the
      // visible frame run that same clock or move the camera between touch samples.
      pageSuspended=true;
      Object.assign(state,{daytime:41,food:4,vegetables:6,rawMeat:3,fish:3,autonomy:false,resting:false,campClearingDone:true});
      state.emberTrade={...emberTrade.clean(null),active:true,gold:8};
      state.emberForgeWork=emberForge.clean(null);
      Object.assign(state.emberForgeWork,{ore:0,bars:0});
      atelier.purse=4;emberCrew.provisions=0;Object.assign(emberKitchen,emberKitchenAPI.clean(null));
      Object.assign(state.emberCampVisit,emberCampAPI.restore(null,emberCampRoute));
      state.emberSupply.kind='idle';
      state.pantryEcology=null;pantryLedger=null;state.pantryAuxiliary=null;auxPantryInitialized=false;for(const k of auxPantryKeys)delete auxPantryRuntime[k];
      syncPantryStock();syncAuxPantries();
      const d=emberCrew.people[2];
      Object.assign(d,{mode:'work',elapsed:0,leg:-1,hunger:20,fatigue:3});
      return {roster:emberCrew.people.map(d=>d.name),length:emberCampRoute.total,
       blocked:emberCampRoute.spans.flatMap(s=>Array.from({length:Math.ceil(s.len/2)+1},(_,i)=>i/Math.ceil(s.len/2)).map(t=>[s.a.x+t*s.dx,s.a.y+t*s.dy]).filter(([x,y])=>!autoStand(x,y))).slice(0,15)};
     },
     age(days){for(let i=0;i<days*pantryEcology.DAY/100;i++)tickPantryEcology(100);return this.read();},
     prepareCook(){const c=emberKitchenRooms();controlledSibling='haigen';emberGateCooldown=0;emberEnter(emberInteriorAPI.gates.great,false,'haigen');[emberRoom.x,emberRoom.y]=c.cook.at(-1);emberPan=null;emberCrew.provisions=2;emberKitchen.animal=1;emberKitchenAPI.stock(emberKitchen,emberCrew,'fish');syncAuxPantries();this.age(2);return openEmberKitchen(emberShopTarget());},
     forceSaveFailure(){qaFailureArmed=true;qaFailureHits=0;},
     autosaveWhileArmed(){return {saved:save(),armed:qaFailureArmed,hits:qaFailureHits};},
     injectedFailure(){return {armed:qaFailureArmed,hits:qaFailureHits};},
     nextGuest(visits){
      this.setup();state.emberCampVisit.visits=visits;
      for(const d of emberCrew.people)Object.assign(d,{mode:'work',elapsed:d.id===3?12000:0,leg:-1,hunger:20,fatigue:3,campNav:null});
     },
     run(to,id=2){
      pageSuspended=true;
      let walked=0,steps=0,max=0,minDry=true;
      while(state.emberCampVisit.kind!==to&&steps++<4300){
       const d=emberCrew.people[id],active=d.mode==='supply',prev={x:d.x,y:d.y};
       tickEmberCrew(50);
       if(active&&d.mode==='supply'){
        const stride=dist(prev,d);walked+=stride;max=Math.max(max,stride);minDry&&=autoStand(d.x,d.y);
       }
      }
      state.daytime=92; // no other visit may begin during assertions
      return {walked,steps,max,minDry,...this.read(id)};
     },
     read(id=2){
      const q=state.emberCampVisit,d=emberCrew.people[id],l=state.emberTrade;
      return {kind:q.kind,id:q.id,cargo:q.cargo,packed:q.bought,arrived:q.delivered,
       paid:q.paid,gold:l?.gold,purse:atelier.purse,food:state.food,veg:state.vegetables,meat:state.rawMeat,fish:state.fish,stock:emberCrew.provisions,ingredients:{...emberKitchen.stock},x:d.x,y:d.y,
       visitMode:d.mode,copies:emberCrew.people.filter(a=>a.id===id).length,inside:emberForge.insideCrew(emberCrew,state.emberForgeWork).some(a=>a.id===id),
       saltwick:state.emberSupply.kind,age:pantryEcology.status(syncPantryStock(),'vegetables'),cargoAge:pantryEcology.status(auxPantry('emberPaidCargo').book,'vegetables'),shelfAge:pantryEcology.status(auxPantry('emberShelf').book,'vegetables'),fishAge:pantryEcology.status(auxPantry('emberShelf').book,'fish'),clock:pantryLedger.clock,batch:emberKitchen.batch,animal:emberKitchen.animal};
     },
     approach(id=2){
      const d=emberCrew.people[id];state.x=d.x+37;state.y=d.y+24;focusGameSiblingCamera(state);
      pageSuspended=true;cam.x=d.x;cam.y=d.y-25;draw();
      return actionButtonState().verb;
     },
     target(id=2){
      const d=emberCrew.people[id],r=gameCanvas.getBoundingClientRect(),z=worldZoom(),f=dwarfCachedFrame(dwarfFrameSource(d));
      // A different resident can walk in front of the visitor during real
      // startup (Nanny's foreground hit correctly opens her check-in).
      // Tap an actual opaque, unobstructed pixel of the guest instead.
      if(!f)throw Error('Visitor art not ready');
      const height=105,width=height*f.w/f.h,top=d.y-height+5,left=d.x-width/2;
      const chairs=[headSeatPoint(),...campGuestSeats()].filter(Boolean);
      for(const dy of [-55,-35,-75,-17,-90])for(const dx of [0,8,-8,16,-16,23,-23]){
       const x=d.x+dx,y=d.y+dy,px=Math.floor(f.l+(x-left)/width*f.w),py=Math.floor(f.t+(y-top)/height*f.h);
       if(px<f.l||px>=f.l+f.w||py<f.t||py>=f.t+f.h||f.c.getContext('2d').getImageData(px,py,1,1).data[3]<128)continue;
       if(campCheckInHits.some(h=>Math.abs(x-h.x)<=h.halfW&&y>=h.y-h.height&&y<=h.y+4)||
        chairs.some(p=>Math.abs(x-p.x)<(p.kind==='log'?61:53)&&y>=p.y-(p.kind==='log'?44:p.kind==='chair'?111:158)&&y<=p.y+9))continue;
       const at={x:r.left+(W/2+(x-cam.x)*z)*r.width/W,y:r.top+(H/2+(y-cam.y)*z)*r.height/H};
       if(document.elementFromPoint(at.x,at.y)===gameCanvas)return {...at,dx,dy};
      }
      throw Error('No exposed visitor sprite pixel at the trade fixture');
     }
    };`+m)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=async()=>{
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.daveVisitQA,undefined,{timeout:50000});
   // World readiness occurs before the real Knowledge Stone loading fade completes.
   // Keep the real frame running until the canvas can receive touch.
   await p.waitForFunction(()=>{const opening=document.getElementById('woodlandOpening');return !opening||opening.hidden||getComputedStyle(opening).pointerEvents==='none';},undefined,{timeout:60000});
  };
  await ready();
  const setup=await p.evaluate(()=>daveVisitQA.setup());assert.equal(setup.roster[2],'Dave Ironroot');
  assert.ok(setup.length>4000);assert.deepEqual(setup.blocked,[]);
  const aged=await p.evaluate(()=>daveVisitQA.age(6));assert.equal(aged.veg,6);assert.equal(aged.age.oldest,6);
  const there=await p.evaluate(()=>daveVisitQA.run('visiting'));console.log('arrival',w,there);
  assert.equal(there.kind,'visiting');assert.equal(there.id,2);assert.equal(there.copies,1);assert.equal(there.inside,false);
  assert.ok(there.minDry&&there.max<5.51&&there.walked>=setup.length-6);assert.equal(there.stock,0);
  assert.equal(await p.evaluate(()=>daveVisitQA.approach()),'Trade for provisions');
  const q=await p.evaluate(()=>daveVisitQA.target());
  const firstHits=await p.evaluate(({x,y})=>document.elementsFromPoint(x,y).slice(0,5).map(e=>({tag:e.tagName,id:e.id,cls:e.className,text:e.innerText?.slice(0,130),outer:e.outerHTML?.slice(0,180)})),q);
  if(firstHits[0]?.id!=='game'){console.log('DAVE TAP BLOCKED',q,firstHits);if(process.env.DAVE_QA_OUT)await p.screenshot({path:process.env.DAVE_QA_OUT+'/blocked-dave.png'});}
  assert.equal(firstHits[0]?.id,'game');await p.touchscreen.tap(q.x,q.y);
  await p.getByRole('heading',{name:'Dave Ironroot · Visiting First Clearing'}).waitFor({timeout:4000});
  assert.equal(await p.locator('[data-ember-camp-ingredient]').count(),1);
  const beforeFailed=await p.evaluate(()=>daveVisitQA.read());
  await p.evaluate(()=>daveVisitQA.forceSaveFailure());
  assert.deepEqual(await p.evaluate(()=>daveVisitQA.autosaveWhileArmed()),{saved:true,armed:true,hits:0});
  await p.getByRole('button',{name:'Sell a vegetable · 2 gold'}).tap();
  await p.getByText('Couldn’t save the trade. No ingredient was taken.').waitFor();
  assert.deepEqual(await p.evaluate(()=>daveVisitQA.injectedFailure()),{armed:false,hits:1});
  const failed=await p.evaluate(()=>daveVisitQA.read());assert.deepEqual([failed.veg,failed.purse,failed.gold,failed.cargo,failed.age,failed.cargoAge],[beforeFailed.veg,beforeFailed.purse,beforeFailed.gold,beforeFailed.cargo,beforeFailed.age,beforeFailed.cargoAge]);
  await p.getByRole('button',{name:'Sell a vegetable · 2 gold'}).tap();
  const sold=await p.evaluate(()=>daveVisitQA.read());
  assert.deepEqual([sold.veg,sold.purse,sold.gold,sold.cargo,sold.stock,sold.arrived,sold.packed,sold.paid],[5,6,6,1,0,0,1,2]);assert.equal(sold.cargoAge.oldest,6);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const resumed=await p.evaluate(()=>daveVisitQA.read());
  assert.deepEqual([resumed.kind,resumed.id,resumed.veg,resumed.purse,resumed.cargo,resumed.stock,resumed.cargoAge.oldest],['visiting',2,5,6,1,0,6]);
  const transit=await p.evaluate(()=>daveVisitQA.age(1));assert.equal(transit.cargo,1);assert.equal(transit.cargoAge.oldest,7);assert.equal(transit.veg,4);
  const home=await p.evaluate(()=>daveVisitQA.run('idle'));console.log('return',w,home);
  assert.equal(home.kind,'idle');assert.equal(home.visitMode,'yard');assert.equal(home.stock,0);assert.equal(home.ingredients.vegetables,1);assert.equal(home.cargo,0);
  assert.ok(home.minDry&&home.max<5.51&&home.walked>=setup.length-6);
  assert.deepEqual([home.veg,home.purse,home.gold,home.arrived,home.shelfAge.oldest,home.shelfAge.atRisk],[4,6,6,1,7,1]);
  const lost=await p.evaluate(()=>daveVisitQA.age(1));assert.equal(lost.ingredients.vegetables,0);assert.equal(lost.stock,0);assert.equal(lost.animal,0);assert.equal(lost.purse,6);assert.equal(lost.gold,6);
  assert.ok(await p.evaluate(()=>daveVisitQA.prepareCook()));
  await p.getByRole('heading',{name:'Forge cookpot'}).waitFor();assert.match(await p.locator('#modalBody').innerText(),/2d \/ 2.5d/);
  const oldFish=await p.evaluate(()=>daveVisitQA.read());assert.equal(oldFish.fishAge.oldest,2);assert.equal(oldFish.ingredients.fish,1);
  await p.evaluate(()=>daveVisitQA.forceSaveFailure());
  assert.deepEqual(await p.evaluate(()=>daveVisitQA.autosaveWhileArmed()),{saved:true,armed:true,hits:0});
  await p.getByRole('button',{name:'Cook fish stew'}).tap();await p.getByText('Couldn’t save. No ingredient was used.').waitFor();
  assert.deepEqual(await p.evaluate(()=>daveVisitQA.injectedFailure()),{armed:false,hits:1});
  const failedCook=await p.evaluate(()=>daveVisitQA.read());assert.equal(failedCook.ingredients.fish,1);assert.deepEqual(failedCook.fishAge,oldFish.fishAge);assert.equal(failedCook.batch,null);
  await p.getByRole('button',{name:'Cook fish stew'}).tap();const inPot=await p.evaluate(()=>daveVisitQA.read());assert.equal(inPot.batch.key,'fish');assert.equal(inPot.ingredients.fish,0);
  const later=await p.evaluate(()=>daveVisitQA.age(2));assert.deepEqual(later.batch,inPot.batch);assert.equal(later.stock,2);assert.equal(later.animal,1);
  assert.deepEqual(errors,[]);
  console.log('PASS real Dave paid trade, rollback, aged cargo return, raw shelf loss and gold conservation',w,h);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

