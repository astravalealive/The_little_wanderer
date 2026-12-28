'use strict';
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {mkdir}=require('node:fs/promises');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const capture=process.env.COOP_CAPTURE, key='wandererV127PreviewSave';
const fallback=process.env.COOP_FALLBACK==='1',decline=process.env.COOP_DECLINE==='1',legacy=process.env.COOP_LEGACY==='1',designFail=process.env.COOP_DESIGN_FAIL==='1';
const baseline=process.env.COOP_BASELINE==='1';
const fixture={worldLayout:3000,devKitEnabled:false,devKitWelcomeGranted:true,x:1098,y:1312,daytime:47,autonomy:false,campTier:2,campClearingDone:true,coopTier:0,henCount:0,woodStorageTier:0,woodStored:0,wood:13,stone:3,twigs:3,hunger:98,health:100,energy:99,food:15,lastSavedAt:Date.now()};
const hook=`
window.coopArtQA={
 state(){return {project:state.lifeProject?{...state.lifeProject}:null,proposal:state.residentCoopProposal??null,supplies:typeof residentCoopSupplies==='function'?residentCoopSupplies():null,tier:state.coopTier,wood:state.wood,stone:state.stone,twigs:state.twigs,henCount:state.henCount,hens:chickens.length,done:state.lifeProjectsDone.includes('coop'),steps:state.autoSteps};},
 art(){return {requested:typeof coopConstructionArt!=='undefined'&&!!coopConstructionArt,failed:typeof coopConstructionArt!=='undefined'&&!!coopConstructionArt?.complete&&!coopConstructionArt.naturalWidth,ready:typeof coopConstructionArt!=='undefined'&&!!coopConstructionArt?.complete&&coopConstructionArt.naturalWidth>0};},
 survey(){const p=coopPlot,site=typeof residentCoopPile==='function'?residentCoopPile():{x:p.x+88,y:p.y+40},start=[{x:site.x+120,y:site.y+55},{x:site.x+80,y:site.y+45},{x:site.x,y:site.y+115}].find(q=>incaLand(q.x,q.y)&&campDoorDryLine(q,site));return {p,site,start,dry:!!start&&incaLand(site.x,site.y),entrance:coopEntrance(),whole:typeof residentCoopSiteSafe==='function'?residentCoopSiteSafe():true};},
 view(offscreen=false){cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;setCameraZoom(1);cam.x=coopPlot.x+(offscreen?600:0);cam.y=coopPlot.y-30;},
 paint(){
  const original=drawLifeConstruction,im=ctx.drawImage,oval=ellipse,rect=ctx.strokeRect,label=ctx.fillText;
  const g={frames:[],legacyOvals:0,legacyRects:0,labels:[],restored:true};
  drawLifeConstruction=function(p,fg){
   if(p.kind!=='coop')return original(p,fg);
   const t=String(ctx.getTransform()),s=ctx.imageSmoothingEnabled;
   ctx.drawImage=function(i,...args){if(typeof coopConstructionArt!=='undefined'&&i===coopConstructionArt)g.frames.push(args);return im.call(this,i,...args);};
   ellipse=function(...args){if(args[2]===83||args[2]===68)g.legacyOvals++;return oval(...args);};
   ctx.strokeRect=function(...args){g.legacyRects++;return rect.call(this,...args);};
   ctx.fillText=function(...args){g.labels.push(args);return label.call(this,...args);};
   try{return original(p,fg);}finally{g.restored&&=String(ctx.getTransform())===t&&ctx.imageSmoothingEnabled===s;ctx.drawImage=im;ellipse=oval;ctx.strokeRect=rect;ctx.fillText=label;}
  };
  try{draw();return g;}finally{drawLifeConstruction=original;}
 },
 step(first=false){controlledSibling='haigen';state.autonomy=true;state.playerInstruction=null;state.hunger=98;state.daytime=47;state.health=100;state.energy=99;
  if(first){const s=this.survey().start;state.x=s.x;state.y=s.y;autoResetNav();}
  let ticks=0,walked=0,dry=true;const before=this.state(),stage=state.lifeProject?.stage??0;
  for(let i=0;i<240;i++){const a={x:state.x,y:state.y};if(!lifeProjectTick(50))break;ticks++;walked+=dist(a,state);dry&&=incaLand(state.x,state.y);if(state.coopTier||state.lifeProject?.stage>stage)break;}
  state.autonomy=false;return {before,after:this.state(),ticks,walked,dry};
 },
 choose(old=false){controlledSibling='haigen';state.autonomy=true;state.playerInstruction=null;state.hunger=98;state.daytime=47;state.health=100;state.energy=99;const start=this.survey().start;Object.assign(state,start);autoResetNav();let walked=0,dry=true;if(old){if(typeof lifeChoose==='function')lifeChoose();else{state.lifeProject={kind:'coop',stage:0,work:0};save();}}else for(let i=0;i<240&&!state.residentCoopProposal;i++){const p={x:state.x,y:state.y};if(!lifeProjectTick(50))break;walked+=dist(state,p);dry&&=incaLand(state.x,state.y);}state.autonomy=false;return {...this.state(),walked,dry};},
 pile(which='pile'){const p=which==='coop'?coopPlot:residentCoopPile();state.autonomy=false;Object.assign(state,{x:p.x+40,y:p.y+28});cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;setCameraZoom(1);cam.x=p.x;cam.y=p.y;draw();const b=gameCanvas.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};},
 stock(n){state.wood=n;},writeDenied(flag){if(flag){window.actualSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='wandererV127PreviewSave')throw Error('fixture write failure');return window.actualSet.call(this,k,v);};}else Storage.prototype.setItem=window.actualSet;},

 finishArt(){const p=coopPlot,g=coopSize(1),original=ctx.drawImage,frames=[];ctx.drawImage=function(i,...args){if(i===woodlandCoopArt)frames.push(args);return original.call(this,i,...args);};try{draw();return {frames,g,entrance:coopEntrance(),dry:incaLand(coopEntrance().x,coopEntrance().y)};}finally{ctx.drawImage=original;}}
};
`;
(async()=>{
 if(capture)await mkdir(capture,{recursive:true});
 const webkit=process.env.COOP_WEBKIT==='1';
 const b=await (webkit?pw.webkit:pw.chromium).launch(webkit?{headless:true}:{headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height,dpr] of [[390,844,3],[1024,768,2]].filter(([w])=>!process.env.COOP_WIDTH||w===+process.env.COOP_WIDTH)){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));let requests=0;
  p.on('request',r=>{if(r.url().includes('coop-build-stages.webp'))requests++;});
  await p.addInitScript(({fixture,key,origin})=>{if(location.origin===origin&&!sessionStorage.coopFixture){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.coopFixture='1';}},{fixture,key,origin:url.origin});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route(/\/haigen-engine-v588\.js\?/,async r=>{const response=await r.fetch(),s=await response.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response,body:s.replace(k,hook+k)});});
  if(fallback)await p.route('**/coop-build-stages.webp?*',r=>r.abort());
  if(designFail)await p.route('**/coop-weathered.webp?*',r=>r.abort());
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.coopArtQA,null,{timeout:120000});
  // Wait for the real scheduled version read to finish before a later reload.
  // WPE otherwise reports a canceled in-flight fetch as an access-control error.
  const load=async(reload=false)=>{
   const read=p.waitForResponse(r=>r.url().includes('/haigen-version.json?t=')&&r.ok(),{timeout:30000});
   await (reload?p.reload({waitUntil:'domcontentloaded'}):p.goto(url.href,{waitUntil:'domcontentloaded'}));
   await ready();const response=await read;assert.equal(await response.finished(),null);const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden||getComputedStyle(document.getElementById('woodlandOpening')).pointerEvents==='none',null,{timeout:65000});
  };
  const reload=()=>load(true);
  const values=()=>p.evaluate(()=>coopArtQA.state());
  await load();
  const survey=await p.evaluate(()=>coopArtQA.survey());assert.equal(survey.dry,true,JSON.stringify(survey));
  assert.equal((await values()).project,null);assert.equal(requests,0);
  // New natural construction must first become an actual walked proposal.
  // Legacy mode separately preserves an already-active preapproval save.
  const selected=await p.evaluate(old=>{coopArtQA.view(true);return coopArtQA.choose(old);},baseline||legacy);
  if(!baseline&&!legacy){
   assert.ok(survey.whole&&selected.dry&&selected.walked>40,JSON.stringify({survey,selected}));assert.equal(selected.proposal,'offered');assert.equal(selected.project,null);assert.deepEqual([selected.wood,selected.stone,selected.twigs,selected.hens],[13,3,3,0]);assert.deepEqual(selected.supplies,{wood:6,stone:3,twigs:2});assert.equal(requests,0);
   await reload();assert.equal((await values()).proposal,'offered');assert.equal((await values()).project,null);
   const tap=async which=>{const pt=await p.evaluate(which=>coopArtQA.pile(which),which);await p.touchscreen.tap(pt.x,pt.y);};await tap('pile');await p.getByRole('heading',{name:'Haigen’s chicken coop proposal',exact:true}).waitFor();if(designFail){await p.waitForFunction(()=>document.getElementById('residentCoopMessage')?.textContent.includes('did not load'));assert.ok(await p.getByRole('button',{name:'Approve build'}).isDisabled());await p.getByRole('button',{name:'Close preview'}).tap();const a=await values();assert.deepEqual([a.proposal,a.project,a.wood,a.stone,a.twigs],['offered',null,13,3,3]);assert.deepEqual(errors,[]);console.log('DESIGN FAILED Safely',width,JSON.stringify(a));await p.close();continue;}await p.waitForFunction(()=>document.querySelector('#residentCoopDesign')?.naturalWidth>0);if(capture)await p.screenshot({path:capture+'/'+width+'-proposal.png'});
   if(decline){await p.getByRole('button',{name:'Decline',exact:true}).tap();await reload();const a=await values();assert.deepEqual([a.proposal,a.project,a.wood,a.stone,a.twigs,a.hens],['declined',null,13,3,3,0]);assert.equal(a.supplies,null);assert.equal((await p.evaluate(()=>coopArtQA.choose(false))).proposal,'declined');console.log('DECLINE',width,JSON.stringify(a));await p.close();continue;}
   await p.evaluate(()=>coopArtQA.stock(12));await p.getByRole('button',{name:'Approve build'}).tap();assert.match(await p.locator('#residentCoopMessage').innerText(),/7 wood/);assert.equal((await values()).proposal,'offered');
   await p.evaluate(()=>{coopArtQA.stock(13);coopArtQA.writeDenied(true)});await p.getByRole('button',{name:'Approve build'}).tap();assert.match(await p.locator('#residentCoopMessage').innerText(),/No materials/);assert.deepEqual([(await values()).wood,(await values()).stone,(await values()).twigs,(await values()).project],[13,3,3,null]);await p.evaluate(()=>coopArtQA.writeDenied(false));
   await p.getByRole('button',{name:'Approve build'}).tap();const approved=await values();assert.deepEqual([approved.proposal,approved.wood,approved.stone,approved.twigs,approved.project.stage,approved.hens],['approved',7,0,1,0,0]);assert.equal(approved.project.residentProposal,true);await reload();assert.equal((await values()).proposal,'approved');
   await tap('pile');await p.getByRole('heading',{name:'Haigen’s chicken coop · approved work',exact:true}).waitFor();assert.match(await p.locator('#modalBody').innerText(),/6 wood, 3 stone and 2 twigs remaining/);await p.getByRole('button',{name:'Close progress'}).tap();
   await tap('coop');await p.getByRole('heading',{name:'Chicken Coop',exact:true}).waitFor();assert.equal(await p.getByRole('button',{name:'Build coop · 6 wood, 3 stone, 2 twigs',exact:true}).count(),0,'cannot debit a second time');await p.getByRole('button',{name:'Close panel'}).tap();
   console.log('APPROVED',width,JSON.stringify({selected,approved}));
  }
  assert.equal((await values()).project.stage,0);
  if(!baseline&&(legacy||decline)){await p.waitForTimeout(250);assert.equal(requests,0);assert.equal((await p.evaluate(()=>coopArtQA.art())).requested,false);}
  const stagePaint=async stage=>{
   await p.evaluate(()=>coopArtQA.view());if(!baseline)await p.waitForFunction(()=>coopArtQA.art().ready,null,{timeout:10000});
   const result=await p.evaluate(()=>coopArtQA.paint());console.log('STAGE',width,stage,JSON.stringify(result));
   if(baseline){assert.ok(result.legacyOvals>0&&result.legacyRects>0);return;}
   const w=180,h=w*171/220,plot=survey.p,expected=[stage*440,0,440,342,plot.x+Math.round(-w/2),plot.y+Math.round(15-h),w,h];
   assert.deepEqual(result.frames,[expected]);assert.equal(result.legacyOvals,0);assert.equal(result.legacyRects,0);assert.equal(result.restored,true);
   assert.deepEqual(result.labels,[[['Footings','Timber frame','Finishing work'][stage],plot.x,plot.y-[76,135,135][stage]]]);
  };
  if(fallback){
   await p.evaluate(()=>coopArtQA.view());
   await p.waitForFunction(()=>coopArtQA.art().failed,null,{timeout:10000});
   const noArt=await p.evaluate(()=>coopArtQA.paint());
   assert.deepEqual([noArt.frames,noArt.legacyOvals,noArt.legacyRects,noArt.restored],[[],0,0,true]);
   assert.equal(noArt.labels[0][0],'Footings');
   console.log('BLOCKED ATLAS: no obsolete art; real first stage remains.',width);
   await p.unroute('**/coop-build-stages.webp?*');await reload();
  }
  const costs=[[2,1,0],[3,1,1],[1,1,1]];
  for(let stage=0;stage<3;stage++){
   await stagePaint(stage);
   if(capture)await p.screenshot({path:capture+'/'+width+'-stage-'+stage+'.png'});
   const q=await p.evaluate(first=>coopArtQA.step(first),stage===0);
   console.log('WORK',width,stage,JSON.stringify(q));
   assert.equal(q.dry,true);assert.ok(q.ticks>=48);if(stage===0)assert.ok(q.walked>20);
   assert.deepEqual([q.before.wood-q.after.wood,q.before.stone-q.after.stone,q.before.twigs-q.after.twigs],baseline||legacy?costs[stage]:[0,0,0]);
   if(!baseline&&!legacy&&stage<2)assert.deepEqual(q.after.supplies,stage===0?{wood:4,stone:2,twigs:2}:{wood:1,stone:1,twigs:1});
   if(stage<2){assert.equal(q.after.project.stage,stage+1);assert.equal(q.after.tier,0);assert.equal(q.after.hens,0);}
   else{assert.equal(q.after.project,null);assert.equal(q.after.tier,1);assert.equal(q.after.henCount,2);assert.equal(q.after.hens,2);assert.equal(q.after.done,true);if(!baseline&&!legacy){assert.equal(q.after.proposal,'built');assert.equal(q.after.supplies,null);assert.deepEqual([q.after.wood,q.after.stone,q.after.twigs],[7,0,1]);}}
   await reload();const after=await values();assert.deepEqual([after.project?.stage??null,after.tier,after.henCount],[stage<2?stage+1:null,stage<2?0:1,stage<2?0:2]);
  }
  await p.evaluate(()=>coopArtQA.view());await p.waitForTimeout(500);
  const finished=await p.evaluate(()=>coopArtQA.finishArt());assert.deepEqual(finished.frames,[[-90,Math.round(15-180*171/220),180,180*171/220]]);assert.equal(finished.dry,true);
  assert.deepEqual(finished.entrance,survey.entrance);assert.deepEqual(errors,[]);console.log('FINISHED',width,JSON.stringify(finished));if(capture)await p.screenshot({path:capture+'/'+width+'-finished.png'});await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
