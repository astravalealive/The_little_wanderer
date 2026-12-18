'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:8772/haigen.html';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{
  for(const who of ['haigen','inca']){
   const viewport=who==='haigen'?{width:393,height:740}:{width:1024,height:768};
   const page=await browser.newPage({viewport,deviceScaleFactor:1,hasTouch:true,isMobile:true});
   const errors=[],artRequests=[];page.on('pageerror',e=>errors.push(e.message));
   const isStump=r=>new URL(r.url()).pathname.endsWith('/assets/Stump.png');
   page.on('request',r=>{if(isStump(r))artRequests.push(r.url());});
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
    const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
    assert.ok(body.includes(mark));
    await r.fulfill({response,body:body.replace(mark,`
     const stopGuide=stopNikoOrder;
     stopNikoOrder=(message)=>{window.lastNikoStop={message,nico:{x:nico.x,y:nico.y},actor:{x:nikoActor().x,y:nikoActor().y},phase:nikoOrder?.phase,dist:dist(nico,nikoActor()),age:nikoOrder?.age};return stopGuide(message);};
     window.terraceQA={
      outdoor(who){
       const a=nikoActor(who),start={x:2660,y:2370};
       trollStumpInside=false;inTreasureCave=false;visitorRoom=null;incaVisit=null;
       state.daytime=40;state.autonomy=false;state.resting=false;
       const pad=elfBranchPassable();
       const home=[start,...[16,40,72].flatMap(r=>Array.from({length:8},(_,i)=>({x:start.x+Math.cos(i*Math.PI/4)*r,y:start.y+Math.sin(i*Math.PI/4)*r})))].find(p=>nikoLand(p)&&!campDanger(p.x,p.y));
       if(!home)return {pad,home:null};
       const feet=[[-51,0],[51,0],[0,51],[0,-51]].map(([dx,dy])=>({x:home.x+dx,y:home.y+dy})).find(p=>nikoLand(p)&&nikoDryLine(p,home));
       if(!feet)return {pad,home,feet:null};
       Object.assign(a,{...feet,ready:true,room:null,nightRest:false,napping:false,target:null,route:null});
       Object.assign(nico,{...home,ready:true,wait:99999,target:null});
       nicoAction('idle');focusGameSiblingCamera(feet);
       return {home,feet,pad,label:nikoActionLabel(),closed:!enterWoodlandAlfheim()&&!nikoExteriorGate()};
      },
      catchTest(){
       const a=nikoActor(),out={x:a.x,y:a.y},npc={x:nico.x,y:nico.y},prior=nikoOrder;Object.assign(a,{x:2794.07627254714,y:2381.3708240130763});
       Object.assign(nico,{x:2881.637467504307,y:2348.362532495693});
       const q={realm:'alfheim',who:'inca',phase:'lead',assist:true,age:0,trail:[{x:nico.x,y:nico.y}],followLeg:0};
       const threat=campDanger;nikoOrder=q;campDanger=()=>false;
       let trace=[];
       try{for(let i=0;i<600&&dist(a,nico)>57;i++){
        q.age+=50;const [x,y]=nikoGuideVector('inca',0,0),p={x:a.x+x*7,y:a.y+y*7};
        if(i%30===0)trace.push({i,a:{x:a.x,y:a.y},d:dist(a,nico),vec:[x,y],p,ok:nikoLand(p),route:q.catchRoute?.slice(0,3),found:q.catchSearch?.scanned,retry:q.catchRetry});
        if(nikoLand(p))Object.assign(a,p);
       }
       return {passed:dist(a,nico)<=57,d:dist(a,nico),trace};
       }finally{campDanger=threat;Object.assign(a,out);Object.assign(nico,npc);nikoOrder=prior;}
      },
      march(){
       const a=nikoActor();let travelled=0,followed=0;
       for(let i=0;i<2800&&nikoOrder&&nikoOrder.phase!=='open';i++){
        const prev={x:nico.x,y:nico.y};tickNikoOrder(50);travelled+=dist(prev,nico);
        const [x,y]=nikoGuideVector(controlledSibling,0,0),p={x:a.x+x*7,y:a.y+y*7};
        if(nikoLand(p)){followed+=dist(a,p);Object.assign(a,p);}
       }
       focusGameSiblingCamera(a);
       return {stop:window.lastNikoStop,travelled,followed,open:!!nikoExteriorGate(),phase:nikoOrder?.phase,gate:{...ELF_BRANCH_GATE},prompt:nikoActionLabel()};
      },
      approachGate(){
       const a=nikoActor(),g=ELF_BRANCH_GATE;
       for(let i=0;i<20&&dist(a,g)>53;i++){
        const n=dist(a,g),p={x:a.x+(g.x-a.x)*5/n,y:a.y+(g.y-a.y)*5/n};
        if(!nikoLand(p))break;Object.assign(a,p);
       }
       focusGameSiblingCamera(a);return {label:nikoActionLabel(),x:a.x,y:a.y,g};
      },
      gateTap(){
       const g=ELF_BRANCH_GATE,r=gameCanvas.getBoundingClientRect(),z=worldZoom();
       return {x:r.x+(W/2+(g.x-cam.x)*z)*r.width/W,y:r.y+(H/2+(g.y-42-cam.y)*z)*r.height/H};
      },
      expiry(){
       const q=nikoOrder,save=q.expiresAt;q.expiresAt=Date.now()-1;
       const closed=!enterWoodlandAlfheim()&&!nikoExteriorGate();q.expiresAt=save;
       return closed;
      },
      legacy(who){
       const stump=abandonedTrollStump,entry={x:stump.x,y:stump.y-stump.height*.30+24};
       state.alfheimVisit={...alfheimAPI.begin(who),entry};
       restoreAlfheimVisit();
       const restored=alfheimVisit?.who===who&&!alfheimVisit?.source;
       leaveAlfheim();
       return {restored,stump:trollStumpInside||visitorRoom==='stump'};
      },
      recall(who,q){return siblingMemoryAnswer(who,q);},
      outside(who){
       const a=abandonedTrollStump;
       const p={x:a.x,y:a.y-a.height*.30+23};state.daytime=40;trollDoorCooldown=0;
       if(who==='haigen'){Object.assign(state,p,{autonomy:false,resting:false});}
       else{Object.assign(incaActor,p,{ready:true,doorWait:0,room:null});incaMindRestored=true;}
       focusGameSiblingCamera(p);
      },
      roomWalk(points){
       for(const [x,y] of points){
        for(let i=0;i<500;i++){
         const p=controlledSibling==='inca'?incaVisit:trollRoomPlayer;
         if(!p)return false;
         const dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy);
         if(n<.003)break;
         const scale=Math.min(12,n/.00027);
         joy={x:dx/n,y:dy/n};
         if(controlledSibling==='inca')tickIncaVisit(joy.x,joy.y,scale);else update(scale);
        }
        const p=controlledSibling==='inca'?incaVisit:trollRoomPlayer;
        if(!p||Math.hypot(x-p.x,y-p.y)>.004){joy={x:0,y:0};return p;}
       }
       joy={x:0,y:0};return true;
      },
      walk(points){
       for(const [x,y] of points){
        for(let i=0;i<300;i++){
         const p=alfheimVisit;if(!p)return false;
         const dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy);
         if(n<.5)break;
         joy={x:dx/n,y:dy/n};updateAlfheim(Math.min(22,n/.105));
        }
        if(!alfheimVisit||Math.hypot(alfheimVisit.x-x,alfheimVisit.y-y)>.5){joy={x:0,y:0};return alfheimVisit;}
       }
       joy={x:0,y:0};return true;
      },
      exitOneStepAtATime(){
       // Drive the actual terrace movement loop, but release within the same
       // tick that crosses the portal so Midgard doesn't inherit extra test
       // movement while Playwright is waiting for its next browser frame.
       const out=alfheimVisit,w=out.who,entry={...out.entry};
       const validEntry=nikoLand(entry)&&!incaDoorAt(entry)&&!campDanger(entry.x,entry.y);
       try{for(let i=0;i<120&&alfheimVisit;i++){joy={x:0,y:1};updateAlfheim(16);}}finally{joy={x:0,y:0};}
       const a=nikoActor(w),point={x:a.x,y:a.y};
       return {entry,validEntry,dry:nikoLand(point)&&!incaDoorAt(point),point,stillInside:!!alfheimVisit};
      },
      savedRoom:()=>({state:state.alfheimVisit,raw:JSON.parse(localStorage.getItem('wandererV127PreviewSave')||'{}').alfheimVisit,error:window.__haigenLastSaveError}),
      room:()=>alfheimStumpVisit&&({who:alfheimStumpVisit.who,vault:inTreasureCave||visitorRoom==='vault'}),
      leaveStump(){if(controlledSibling==='inca')finishIncaVisit();else leaveTrollRoom();},
      data:()=>({p:alfheimVisit?{...alfheimVisit}:null,inside:trollStumpInside||visitorRoom==='stump',who:controlledSibling,haigen:{x:state.x,y:state.y},inca:{x:incaActor.x,y:incaActor.y},learned:state.alfheimLightleaf,positions:{state:state.stumpPosition,inca:state.incaMind?.position},canvas:!!alfheimScene}),
      art:()=>abandonedTrollStumpImage.naturalWidth>0,
      stumpDraw(){
       const original=ctx.drawImage, seen=[];
       ctx.drawImage=function(image,...args){if(image===abandonedTrollStumpImage)seen.push(args);return original.call(this,image,...args);};
       try{drawAlfheim();}finally{ctx.drawImage=original;}
       const a=alfheimAPI.stump;
       return {seen,expected:[a.x-69,a.y-89,138,94]};
      },
      save
     };
    `+mark)});
   });
   const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.terraceQA,undefined,{timeout:45000});
   const get=()=>page.evaluate(()=>terraceQA.data());
   await page.goto(url,{waitUntil:'domcontentloaded'});await ready();
   assert.equal(artRequests.length,0,'ordinary boot does not request the terrace stump');
   if(who==='inca'){await page.getByRole('button',{name:'Control Inca'}).tap();await page.waitForFunction(()=>terraceQA.data().who==='inca');}
   const fixture=await page.evaluate(w=>terraceQA.outdoor(w),who);
   if(who==='inca'){const recovered=await page.evaluate(()=>terraceQA.catchTest());assert.ok(recovered.passed,JSON.stringify(recovered));}
   assert.ok(fixture.pad&&fixture.feet&&fixture.closed,JSON.stringify(fixture));
   assert.equal(fixture.label,"Speak to Niko",JSON.stringify(fixture));
   await page.waitForFunction(()=>document.querySelector('#interactBtn')?.getAttribute('aria-label')==='Speak to Niko');
   await page.locator('#interactBtn').tap();
   assert.equal(artRequests.length,0,'conversation alone does not request terrace art');
   const stumpResponse=page.waitForResponse(isStump,{timeout:30000});
   await page.locator('#nikoAlfheim').tap();
   const art=await stumpResponse;
   assert.equal(art.status(),200);
   const artBytes=await art.body();
   assert.equal(artBytes.length,2072215);
   assert.equal(createHash('sha256').update(artBytes).digest('hex'),'1401bf4de417d9f4bea659c20583103b77e5d7bb9672a34067bbf73c1c0aee24');
   await page.waitForFunction(()=>terraceQA.art());
   const walk=await page.evaluate(()=>terraceQA.march());
   assert.ok(walk.open&&walk.travelled>950&&walk.followed>850,JSON.stringify(walk));
   const near=await page.evaluate(()=>terraceQA.approachGate());
   assert.equal(near.label,'Enter Álfheim',JSON.stringify({walk,near}));
   assert.equal(await page.evaluate(()=>terraceQA.expiry()),true);
   if(process.env.TERRACE_CAPTURE)await page.screenshot({path:process.env.TERRACE_CAPTURE+'-'+who+'-woodland.png'});
   const target=await page.evaluate(()=>terraceQA.gateTap());
   await page.touchscreen.tap(target.x,target.y);
   await page.waitForFunction(()=>terraceQA.data().p?.realm==='alfheim');
   const before=await get();
   const artDraw=await page.evaluate(()=>terraceQA.stumpDraw());
   assert.deepEqual(artDraw.seen,[artDraw.expected],'original stump drawn exactly once at the established anchor');
   assert.equal(artRequests.length,1,'entering does not request the atlas a second time');
   assert.equal(before.p.source,'woodland');assert.equal(before.p.who,who);
   assert.equal(await page.evaluate(()=>terraceQA.walk([[244,245],[279,240],[311,254],[321,257]])),true);
   await page.waitForFunction(()=>document.querySelector('#interactBtn')?.getAttribute('aria-label')==='Enter Great Stump');
   if(process.env.TERRACE_CAPTURE)await page.screenshot({path:process.env.TERRACE_CAPTURE+'-'+who+'-stump-realm.png'});
   await page.locator('#interactBtn').tap();
   await page.waitForFunction(w=>terraceQA.room()?.who===w,who);
   const saved=await page.evaluate(()=>{terraceQA.save();return terraceQA.savedRoom();});
   assert.ok(saved.raw?.stump,JSON.stringify(saved));
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   const restored=await page.evaluate(()=>({room:terraceQA.room(),saved:terraceQA.savedRoom(),view:terraceQA.data()}));
   assert.equal(restored.room?.who,who,JSON.stringify(restored));
   await page.evaluate(()=>terraceQA.leaveStump());
   assert.equal((await get()).p.who,who);
   assert.equal(await page.evaluate(()=>terraceQA.walk([[311,254],[279,240],[244,245],[235,267]])),true);

   if(process.env.TERRACE_CAPTURE)await page.screenshot({path:process.env.TERRACE_CAPTURE+'-'+who+'-gate.png'});
   const route=[[232,246],[251,224],[244,197],[238,181],[226,133],[222,108],[260,111],[293,108],[326,109],[343,113]];
   assert.equal(await page.evaluate(route=>terraceQA.walk(route),route),true);
   await page.locator('#interactBtn').tap();
   await page.waitForFunction(w=>terraceQA.data().learned?.[w]===true,who);
   const walking=await get();
   if(process.env.TERRACE_CAPTURE)await page.screenshot({path:process.env.TERRACE_CAPTURE+'-'+who+'-lightleaf.png'});
   await page.evaluate(()=>terraceQA.save());
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   await page.waitForFunction(()=>terraceQA.art());
   const resumed=await get();assert.equal(resumed.who,who);assert.equal(resumed.learned[who],true);
   assert.match(await page.evaluate(w=>terraceQA.recall(w,'What did you learn about Lightleaf?'),who),/In Álfheim.*clear water/);
   assert.match(await page.evaluate(w=>terraceQA.recall(w,'What do you know about Lightleaf?'),who==='inca'?'haigen':'inca'),/don’t remember/);
   assert.equal(resumed.p.x,walking.p.x);assert.equal(resumed.p.y,walking.p.y);
   assert.equal(await page.getByRole('button',{name:'Control '+(who==='haigen'?'Haigen':'Inca')}).getAttribute('aria-pressed'),'true');
   assert.equal(resumed.p.source,'woodland');assert.deepEqual(resumed[who],before.p.entry);
   assert.equal(await page.evaluate(route=>terraceQA.walk(route),route.slice(0,-1).reverse().concat([[235,267]])),true);
   const exit=await page.evaluate(()=>terraceQA.exitOneStepAtATime());
   assert.ok(!exit.stillInside&&exit.dry,JSON.stringify(exit));
   assert.deepEqual(exit.entry,before.p.entry);
   assert.ok(Math.hypot(exit.point.x-exit.entry.x,exit.point.y-exit.entry.y)<=(exit.validEntry ? .001 : 110),JSON.stringify(exit));
   const exited=await get();assert.equal(exited.canvas,false);assert.equal(exited.who,who);
   await page.evaluate(()=>terraceQA.save());
   const beforeNormalReload=artRequests.length;
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   assert.equal(artRequests.length,beforeNormalReload,'outdoor reload still does not request terrace art');
   const returned=await get();assert.equal(returned.p,null);assert.equal(returned.inside,false);
   // A normal outdoor reload resumes control as Haigen, not the last selected sibling.
   // The visitor's dry arrival still persists across that reload.
   const landing=who==='inca'?returned.positions.inca:returned.haigen;
   assert.ok(landing&&Math.hypot(landing.x-exit.point.x,landing.y-exit.point.y)<=12,JSON.stringify(landing));
   assert.deepEqual(await page.evaluate(w=>terraceQA.legacy(w),who),{restored:true,stump:true},'Older saves still return to the stump');
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS '+who+': closed stump, Niko-only activation, timed woodland arch, actual tap, physical bridge, lesson, reload and dry return.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
