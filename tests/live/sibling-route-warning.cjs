'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const errors=[],key='wandererV127PreviewSave';
  async function setup(seed){
  const page=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true});
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await page.addInitScript(({origin,key,seed})=>{
   if(location.origin!==origin||sessionStorage.getItem('routeSeeded'))return;
   sessionStorage.setItem('routeSeeded','1');localStorage.setItem(key,JSON.stringify(seed));
  },{origin:url.origin,key,seed});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.warningQA={
     quiet(){
      state.autonomy=false;state.resting=false;controlledSibling='haigen';
      state.energy=94;state.hunger=93;state.health=95;state.playerInstruction=null;
      Object.assign(incaActor,{ready:true,napping:false,room:null,moving:false,activity:null,target:null});
      Object.assign(incaMind().needs,{hunger:90,energy:90,health:95});
     },
     note(){return {hers:fieldBook('inca').filter(v=>v.kind===siblingRouteMemory.kind),his:fieldBook('haigen').filter(v=>v.kind===siblingRouteMemory.kind)};},
     within(a,b){return Math.hypot(a.x-b.x,a.y-b.y);},
     clearance(path,origin,centre){
      let best=Infinity,prior=origin;
      for(const p of path){
       const n=Math.max(1,Math.ceil(dist(p,prior)/8));for(let i=0;i<=n;i++)best=Math.min(best,this.within(centre,{x:prior.x+(p.x-prior.x)*i/n,y:prior.y+(p.y-prior.y)*i/n}));
       prior=p;
      }
      return best;
     },
     meetingSpot(){
      const p=[{x:cottage.x,y:cottage.y+220},{x:cottage.x+225,y:cottage.y+130},{x:cottage.x-240,y:cottage.y}].find(p=>
       autoStand(p.x,p.y)&&incaLand(p.x+26,p.y)&&!campDanger(p.x,p.y)&&
       dist({x:p.x+26,y:p.y},firstIronsideClue.anchor)>600);
      if(!p)throw Error('No dry camp meeting point away from the clue');
      return p;
     },
     stageCampInca(spot){
      const position={x:spot.x+26,y:spot.y,room:null};
      Object.assign(incaActor,position,{activity:null,target:null,route:null,moving:false});
      incaMind().position=position;
      return position;
     },
     fixture(){
      this.quiet();state.daytime=62;
      const starts=[[2408,1960],[2464,1960],[2408,1848],[2464,1848],[2352,1960],[2464,1848],[2576,2240],[2688,2016],[2968,2016],[2352,1288],[3136,1792],[3136,2128],[3584,2240],[3920,2128],[4200,2408]];
      for(const [x,y] of starts)for(const [dx,dy] of [[560,0],[0,560],[560,112],[112,560]]){
       const origin={x,y},target={x:x+dx,y:y+dy},centre={x:x+dx*.5,y:y+dy*.5};
       if(![origin,target,centre].every(p=>autoStand(p.x,p.y))||dist(centre,cottage)<540)continue;
       state.x=x;state.y=y;awakeningRoutes.clear();
       const path=awakeningRoute(target,45);
       if(!path.length||dist(path.at(-1),target)>46||this.clearance(path,origin,centre)>64)continue;
       const clue=firstIronsideClue.anchor,radius=firstIronsideClue.radius;
       if(this.clearance(path,origin,clue)<radius+10)continue;
       // Preflight both paths against the current map. Nothing from this
       // temporary planner probe survives into the sibling's real diary.
       const book=fieldBook('haigen'),previous=book.slice();
       let warned;
       try{
        siblingRouteMemory.observe(book,{...centre,animal:'wolf',place:'the woodland trail'},62);
        state.daytime=185;awakeningRoutes.clear();
        warned=awakeningRoute(target,45);
       }finally{book.splice(0,book.length,...previous);state.daytime=62;awakeningRoutes.clear();}
       if(!warned.length||dist(warned.at(-1),target)>46||
          this.clearance(warned,origin,clue)>radius-10||
          this.clearance(warned,origin,centre)<=this.clearance(path,origin,centre)+38)continue;
       // Stage a wild visitor. Wolf Fang is an ally and no longer a trail hazard.
       const wolf={id:900002,type:'wolf',...centre};
       regionalWildlife.push(wolf);
       try{
        Object.assign(incaActor,{x:centre.x-20,y:centre.y,ready:true});
        controlledSibling='inca';incaTrailChecked=-Infinity;tickInca(32);
       }finally{controlledSibling='haigen';regionalWildlife.pop();}
       const {hers,his}=this.note();if(hers.length!==1||his.length)throw Error(JSON.stringify({hers,his}));
       // The observation is real. The subsequent camera/reload interval is
       // not part of Inca's outing; use the same dry camp premise in both saves.
       this.stageCampInca(this.meetingSpot());
       save();
       return {origin,target,centre,path,baseline:this.clearance(path,origin,centre)};
      }
      throw Error('No meaningful baseline route');
     },
     meet(day,interrupt){
      this.quiet();state.daytime=day;siblingTalk=null;sharedEncounterCheck=0;
      const spot=this.meetingSpot();
      Object.assign(state,spot);
      const meetingPosition=this.stageCampInca(spot);
      state.autonomy=true;
      sharedEncounter(1050,incaActor,incaMind());
      sharedEncounter(32,incaActor,incaMind());
      const before=this.note(),opener=autoBubble;
      if(interrupt)state.autonomy=false;
      sharedEncounter(4250,incaActor,incaMind());
      const after=this.note(),spoken=incaMind().thought;
      state.autonomy=false;save();
      return {before,after,opener,spoken,meetingPosition};
     },
     manual(f){
      this.quiet();state.daytime=185;Object.assign(state,f.origin);
      for(let i=0;i<72&&dist(state,f.centre)>20;i++){
       const h=dist(state,f.centre);
       joy.x=(f.centre.x-state.x)/h;joy.y=(f.centre.y-state.y)/h;
       update(32);
      }
      joy.x=joy.y=0;
      return {distance:dist(state,f.centre),day:state.daytime,autonomy:state.autonomy};
     },
     clueStatus(){
      return {haigen:firstIronsideClue.has(state.ironsideTrailClue,'haigen'),inca:firstIronsideClue.has(state.ironsideTrailClue,'inca'),
       fate:siblingMemoryAnswer('haigen','Where is Dad?'),
       answer:siblingMemoryAnswer('haigen','What did the strap tell you about Dad?'),
       stage:state.story.stage,stock:[state.wood,state.stone,state.food]};
     },
     viewClue(){
      this.quiet();state.daytime=40;const p=firstIronsideClue.anchor;
      cam.x=p.x;cam.y=p.y;cameraLastPanAt=performance.now();cameraDetached=true;
      return autoStand(p.x,p.y);
     },
     journal(){storyJournal();},
     refine(f){
      this.quiet();state.daytime=296;
      const before=this.note(),other=JSON.stringify(before.hers),stock=[state.wood,state.stone,state.food];
      const old=before.his.find(e=>e.source==='inca');if(!old)throw Error('Expected attributed warning');
      const wolf={id:900003,type:'wolf',x:old.x,y:old.y};regionalWildlife.push(wolf);
      try{
       state.x=cottage.x;state.y=cottage.y+220;haigenTrailChecked=-Infinity;
       const distant=haigenNoticeTrailHazard();
       const points=[{x:old.x-22,y:old.y},{x:old.x+22,y:old.y},{x:old.x,y:old.y-22},{x:old.x,y:old.y+22}];
       const p=points.find(q=>autoStand(q.x,q.y));if(!p)throw Error('No actual dry near sight point');
       Object.assign(state,p);state.resting=true;haigenTrailChecked=-Infinity;
       const sleeping=haigenNoticeTrailHazard();state.resting=false;
       haigenTrailChecked=-Infinity;const visible=woodlandSightFrom(state,{day:210,night:155}).sees(wolf);
       const observed=haigenNoticeTrailHazard();const after=this.note();
       save();return {distant,sleeping,visible,observed,after,otherUnchanged:JSON.stringify(after.hers)===other,
        stockUnchanged:JSON.stringify([state.wood,state.stone,state.food])===JSON.stringify(stock),position:{x:state.x,y:state.y}};
      }finally{regionalWildlife.pop();}
     },
     travel(f,day){
      this.quiet();state.daytime=day;
      autoResetNav();autoRouteRetryAt=0;loopAvoid.clear();blockedAutoGoals.clear();awakeningRoutes.clear();
      Object.assign(state,f.origin);
      const path=awakeningRoute(f.target,45);
      const clearance=this.clearance(path,f.origin,f.centre);
      let min=Infinity,arrived=false;
      for(let i=0;i<900;i++){
       // The test steps navigation directly, without the usual frame loop.
       // Give collision retries the elapsed time they have during real play.
       time+=32;
       if(autoTravel(f.target,32,45,.14)){arrived=true;break;}
       tickIronsideTrailClue();
       min=Math.min(min,dist(state,f.centre));
      }
      return {path,clearance,min,arrived,answer:siblingMemoryAnswer('haigen','Do you remember a warning about wolves?')};
     }
    };
   `+mark)});
  });
  return page;
  }
  const page=await setup({...base,daytime:62});
  const ready=p=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.warningQA,null,{timeout:65000});
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});await ready(page);};
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready(page);
  const f=await page.evaluate(()=>warningQA.fixture());
  const beforeClue=await page.evaluate(()=>warningQA.clueStatus());
  assert.equal(beforeClue.haigen,false);assert.equal(beforeClue.inca,false);
  assert.match(beforeClue.fate,/I don’t know where he is/);
  assert.equal(await page.evaluate(()=>warningQA.viewClue()),true);
  await page.waitForTimeout(330);
  const afterPan=await page.evaluate(()=>warningQA.clueStatus());
  assert.equal(afterPan.haigen,false,'panning must not discover the clue');
  assert.equal(afterPan.inca,false,'the scout is back at camp before the opposing routes');
  if(process.env.IRONSIDE_CLUE_SHOT)await page.screenshot({path:process.env.IRONSIDE_CLUE_SHOT});
  console.log('Firsthand observation',f);
  await reload();
  const alone=await page.evaluate(()=>warningQA.note());
  assert.equal(alone.hers[0].source,'experience');assert.equal(alone.his.length,0);
  const interrupted=await page.evaluate(()=>warningQA.meet(68,true));
  assert.match(interrupted.opener,/trails/);assert.equal(interrupted.after.his.length,0);
  const told=await page.evaluate(()=>warningQA.meet(72,false));
  assert.equal(told.before.his.length,0);assert.equal(told.after.his[0].source,'inca');assert.match(told.spoken,/I saw a wolf/);
  // Same saved world, time, actor and outing. Isolate the structured warning
  // in a separate browser storage context; don't compare two different days.
  const withWarning=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const withoutWarning=structuredClone(withWarning);
  assert.deepEqual(withWarning.incaMind.position,told.meetingPosition,'the compared saves place Inca at the meeting site');
  const entries=withoutWarning.fieldKnowledge.haigen;
  withoutWarning.fieldKnowledge.haigen=entries.filter(e=>e.kind!=='route-danger');
  assert.equal(entries.length-withoutWarning.fieldKnowledge.haigen.length,1);
  assert.equal(withWarning.ironsideTrailClue?.haigen===true,false);
  assert.equal(withWarning.ironsideTrailClue?.inca===true,false,'the two routes must begin without either sibling knowing the clue');
  const directPage=await setup(withoutWarning);
  await directPage.goto(url.href,{waitUntil:'domcontentloaded'});await ready(directPage);
  const direct=await directPage.evaluate(f=>warningQA.travel(f,185),f);
  const directClue=await directPage.evaluate(()=>warningQA.clueStatus());
  assert.ok(direct.arrived&&direct.min<=f.baseline+12,JSON.stringify(direct));
  assert.equal(directClue.haigen,false);
  assert.equal(directClue.inca,false);
  assert.match(directClue.fate,/I don’t know where he is/);
  await directPage.evaluate(()=>warningQA.journal());
  assert.equal(await directPage.getByText('The torn pack strap',{exact:true}).count(),0);
  await directPage.close();

  await reload();
  const detour=await page.evaluate(f=>warningQA.travel(f,185),f);
  console.log('Next day actual travel',detour);
  assert.ok(detour.arrived&&detour.min>direct.min+38,JSON.stringify({f,direct,detour}));
  console.log('Matched saved routes: without warning',direct.min,'with warning',detour.min);
  assert.match(detour.answer,/Inca saw a wolf/);
  const afterClue=await page.evaluate(()=>warningQA.clueStatus());
  assert.equal(afterClue.haigen,true);assert.equal(afterClue.inca,false);
  assert.equal(afterClue.stage,beforeClue.stage);assert.equal(afterClue.stage,directClue.stage);
  assert.deepEqual(afterClue.stock,beforeClue.stock);assert.deepEqual(afterClue.stock,directClue.stock);
  assert.match(afterClue.answer,/Two copper stitches/);
  assert.match(afterClue.fate,/I don’t know where he is/);
  await reload();
  assert.equal((await page.evaluate(()=>warningQA.clueStatus())).haigen,true);
  await page.evaluate(()=>warningQA.journal());
  assert.equal(await page.getByText('The torn pack strap',{exact:true}).count(),1);
  await page.locator('#closeBtn').click();
  console.log('PASS: camera-only rejected; the detour discovered the visible clue; reload has one journal entry and no quest-stage, inventory or fate progression.');
  const manual=await page.evaluate(f=>warningQA.manual(f),f);
  assert.ok(!manual.autonomy&&manual.distance<55,JSON.stringify(manual));
  const stale=await page.evaluate(f=>warningQA.travel(f,295),f);
  assert.ok(stale.arrived&&stale.min<detour.min-30,JSON.stringify({detour,stale}));
  const refined=await page.evaluate(f=>warningQA.refine(f),f);
  console.log('Actual firsthand warning refinement',refined);
  assert.equal(refined.distant,false);assert.equal(refined.sleeping,false);
  assert.equal(refined.visible,true);assert.equal(refined.observed,true);
  assert.ok(refined.otherUnchanged&&refined.stockUnchanged);
  assert.ok(refined.after.his.some(e=>e.source==='experience'&&e.observed===296));
  await reload();assert.ok((await page.evaluate(()=>warningQA.note())).his.some(e=>e.source==='experience'&&e.observed===296));
  assert.deepEqual(errors,[]);
  console.log('PASS: real wolf observation, private book, interrupted talk, attributed camp warning, reload, next-day movement detour and stale warning recovery.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
