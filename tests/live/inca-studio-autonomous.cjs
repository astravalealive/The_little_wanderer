'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const fixture=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const key='wandererV127PreviewSave';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,fixture})=>{if(!sessionStorage.getItem('studioSeed')){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('studioSeed','1');}},{key,fixture});
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=await response.text(),anchor=' window.__v127Bridge={';
   assert.ok(src.includes(anchor));
   await r.fulfill({response,body:src.replace(anchor,`
   window.studioAutonomyQA={
    stage(){
     const a=incaActor,m=incaMind();
     state.autonomy=false;state.daytime=42;controlledSibling='haigen';
     const ship=landingSite();ship.restored=true;ship.repairStage=3;finishSharedHome();
     incaStudioRetry=0;incaArtRetry=0;incaStudioApproach=null;incaArtSource=null;
     const point={x:artSeat.x,y:artSeat.y+10},foot=campDoorFoot(incaEarnedStudioDoor());
     if(!incaLand(point.x,point.y)||!foot)throw Error('No studio path');
     Object.assign(a,point,{ready:true,room:null,napping:false,activity:null,target:null,route:null,dir:'left',moving:false});
     incaMindRestored=true;Object.assign(m.needs,{health:99,hunger:98,energy:90});delete m.artView;delete m.lastPaintedView;
     const lookout=[{x:point.x+35,y:point.y+155},{x:point.x-150,y:point.y+20},{x:point.x,y:point.y-155}].find(p=>incaLand(p.x,p.y)&&!campDanger(p.x,p.y)&&dist(p,artSeat)>105);
     if(!lookout)throw Error('No observation point');
     Object.assign(a,lookout);focusGameSiblingCamera(a);incaArtNextLook=0;incaPaintScene();
     Object.assign(a,point);focusGameSiblingCamera(state);m.position={...point,room:null};
     atelier.works=[{id:100,seed:100,kind:0,artist:'inca',title:'Pinned',price:4,day:1,advertised:true},{id:101,seed:101,kind:0,artist:'inca',title:'Sold',price:4,day:1,buyer:'Orla'},{id:102,seed:102,kind:0,artist:'haigen',title:'Haigen’s',price:4,day:1}];
     atelier.next=103;atelier.studio={walls:[100,0,null]};delete atelier.incaDraft;atelier.incaProgress=0;save();
     return {point,foot,view:m.artView};
    },
    info(){return {owner:controlledSibling,room:campDoorRoom?.kind,pose:campDoorRoom?.studioPose,visit:!!incaStudioVisit,progress:atelier.incaProgress,draft:atelier.incaDraft?.id};},
    step(target){
     const a=incaActor,m=incaMind();
     if(!incaMindRestored)incaThink(0,a);
     let walked=0,maxStep=0,dry=true,walkInside=false,i=0;
     const before=JSON.stringify([state.x,state.y,cam.x,cam.y,controlledSibling,campDoorRoom,state.campDoorVisit??null]);
     for(;i<1400;i++){
      const p={x:a.x,y:a.y};time+=40;
      if(incaStudioVisit){
       incaStudioVisitorTick(40,a,m);
       if(incaStudioVisit?.moving&&incaStudioVisit.phase!=='leave')walkInside=true;
      }else if(!atelier.works.some(w=>w.id===103))incaArtTick(40,a,m,m.needs);
      walked+=dist(p,a);maxStep=Math.max(maxStep,dist(p,a));dry&&=incaLand(a.x,a.y);
      if(target==='partial'&&incaStudioVisit?.phase==='paint'&&atelier.incaProgress>=3200)break;
      if(target==='done'&&!incaStudioVisit&&atelier.works.some(w=>w.id===103))break;
     }
     const after=JSON.stringify([state.x,state.y,cam.x,cam.y,controlledSibling,campDoorRoom,state.campDoorVisit??null]);
     return {i,walked,maxStep,dry,walkInside,untouched:before===after,stage:incaStudioVisit?.phase??null,draft:atelier.incaDraft?.id,progress:atelier.incaProgress,shown:incaStudioShown().map(w=>w?.id??null),works:atelier.works,position:m.position,manualRoom:!!campDoorRoom};
    }
   };`+anchor)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.studioAutonomyQA,null,{timeout:60000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const from=await page.evaluate(()=>studioAutonomyQA.stage());assert.match(from.view?.colours,/^[0-9a-f]{288}$/);
  const partial=await page.evaluate(()=>studioAutonomyQA.step('partial'));
  console.log(width,'walk',partial.i,Math.round(partial.walked),partial.stage,partial.progress);
  assert.ok(partial.i<1400&&partial.walked>300&&partial.maxStep<7&&partial.dry&&partial.walkInside&&partial.untouched,JSON.stringify(partial));
  assert.equal(partial.stage,'paint');assert.equal(partial.draft,103);assert.ok(!partial.manualRoom);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  const done=await page.evaluate(()=>studioAutonomyQA.step('done'));
  console.log(width,'reload and finish',done.i,done.shown,done.position);
  assert.ok(done.i<1350&&done.dry&&done.walkInside&&done.untouched&&!done.manualRoom&&!done.stage&&!done.draft,JSON.stringify(done));
  assert.equal(done.works.filter(w=>w.id===103).length,1);
  assert.equal(done.works.at(-1).artist,'inca');assert.equal(done.works.at(-1).colours,from.view.colours);
  assert.equal(done.works[1].buyer,'Orla');assert.deepEqual(done.shown,[100,null,103]);assert.deepEqual(errors,[]);
  await page.evaluate(()=>{studioAutonomyQA.stage();studioAutonomyQA.step('partial');});
  await page.getByRole('button',{name:'Control Inca',exact:true}).tap();
  const handoff=await page.evaluate(()=>studioAutonomyQA.info());
  assert.equal(handoff.owner,'inca');assert.equal(handoff.room,'hall');assert.equal(handoff.pose,'paint');
  assert.ok(!handoff.visit&&handoff.progress>=3200);assert.equal(handoff.draft,103);assert.deepEqual(errors,[]);
  if(process.env.ART_QA_CAPTURE)await page.screenshot({path:process.env.ART_QA_CAPTURE+'/'+width+'-studio-handoff.png'});
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
