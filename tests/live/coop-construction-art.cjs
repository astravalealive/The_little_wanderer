'use strict';
const assert=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {mkdir}=require('node:fs/promises');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const capture=process.env.COOP_CAPTURE, key='wandererV127PreviewSave';
const fallback=process.env.COOP_FALLBACK==='1';
const baseline=process.env.COOP_BASELINE==='1';
const fixture={worldLayout:3000,x:1098,y:1312,daytime:47,autonomy:false,campTier:2,campClearingDone:true,coopTier:0,henCount:0,woodStorageTier:0,woodStored:0,wood:6,stone:3,twigs:2,hunger:98,health:100,energy:99,food:15,lastSavedAt:Date.now()};
const hook=`
window.coopArtQA={
 state(){return {project:state.lifeProject?{...state.lifeProject}:null,tier:state.coopTier,wood:state.wood,stone:state.stone,twigs:state.twigs,henCount:state.henCount,hens:chickens.length,done:state.lifeProjectsDone.includes('coop'),steps:state.autoSteps};},
 art(){return {requested:typeof coopConstructionArt!=='undefined'&&!!coopConstructionArt,failed:typeof coopConstructionArt!=='undefined'&&!!coopConstructionArt?.complete&&!coopConstructionArt.naturalWidth,ready:typeof coopConstructionArt!=='undefined'&&!!coopConstructionArt?.complete&&coopConstructionArt.naturalWidth>0};},
 survey(){const p=coopPlot,site={x:p.x+88,y:p.y+40},start={x:site.x+80,y:site.y+45};return {p,site,start,dry:incaLand(site.x,site.y)&&incaLand(start.x,start.y)&&campDoorDryLine(start,site),entrance:coopEntrance()};},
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
 choose(){controlledSibling='haigen';state.autonomy=true;state.playerInstruction=null;lifeChoose();state.autonomy=false;return this.state();},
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
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.coopArtQA,null,{timeout:120000});
  // Wait for the real scheduled version read to finish before a later reload.
  // WPE otherwise reports a canceled in-flight fetch as an access-control error.
  const load=async(reload=false)=>{
   const read=p.waitForResponse(r=>r.url().includes('/haigen-version.json?t=')&&r.ok(),{timeout:30000});
   await (reload?p.reload({waitUntil:'domcontentloaded'}):p.goto(url.href,{waitUntil:'domcontentloaded'}));
   await ready();const response=await read;assert.equal(await response.finished(),null);
  };
  const reload=()=>load(true);
  const values=()=>p.evaluate(()=>coopArtQA.state());
  await load();
  const survey=await p.evaluate(()=>coopArtQA.survey());assert.equal(survey.dry,true,JSON.stringify(survey));
  assert.equal((await values()).project,null);assert.equal(requests,0);
  // Natural choice uses existing tutorial planning, rather than assigning stages.
  await p.evaluate(()=>{coopArtQA.view(true);coopArtQA.choose();});
  assert.equal((await values()).project.stage,0);
  if(!baseline){await p.waitForTimeout(250);assert.equal(requests,0);assert.equal((await p.evaluate(()=>coopArtQA.art())).requested,false);}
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
   assert.deepEqual([q.before.wood-q.after.wood,q.before.stone-q.after.stone,q.before.twigs-q.after.twigs],costs[stage]);
   if(stage<2){assert.equal(q.after.project.stage,stage+1);assert.equal(q.after.tier,0);assert.equal(q.after.hens,0);}
   else{assert.equal(q.after.project,null);assert.equal(q.after.tier,1);assert.equal(q.after.henCount,2);assert.equal(q.after.hens,2);assert.equal(q.after.done,true);}
   await reload();const after=await values();assert.deepEqual([after.project?.stage??null,after.tier,after.henCount],[stage<2?stage+1:null,stage<2?0:1,stage<2?0:2]);
  }
  await p.evaluate(()=>coopArtQA.view());await p.waitForTimeout(500);
  const finished=await p.evaluate(()=>coopArtQA.finishArt());assert.deepEqual(finished.frames,[[-90,Math.round(15-180*171/220),180,180*171/220]]);assert.equal(finished.dry,true);
  assert.deepEqual(finished.entrance,survey.entrance);assert.deepEqual(errors,[]);console.log('FINISHED',width,JSON.stringify(finished));if(capture)await p.screenshot({path:capture+'/'+width+'-finished.png'});await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
