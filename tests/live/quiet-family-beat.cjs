'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8794/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FAMILY_BEAT_WIDTH||w===+process.env.FAMILY_BEAT_WIDTH))for(const outcome of ['accepted','skipped'].filter(x=>!process.env.FAMILY_BEAT_OUTCOME||x===process.env.FAMILY_BEAT_OUTCOME)){
 const who=width===390?'haigen':'inca',peer=who==='haigen'?'inca':'haigen';
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const legacy=process.env.FAMILY_LEGACY_SAVE?fs.readFileSync(process.env.FAMILY_LEGACY_SAVE,'utf8'):null;
 if(legacy){const v=JSON.parse(legacy);assert.ok(v.frostholdWaymarkNotes&&!v.quietFamilyBeat);await p.addInitScript(raw=>{if(!localStorage.getItem('wandererV127PreviewSave'))localStorage.setItem('wandererV127PreviewSave',raw)},legacy);}
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));await r.fulfill({response,body:raw.replace(mark,`
 window.familyBeatQA={
   actor(w){return w==='inca'?incaActor:state;},
   dry(q){return autoStand(q.x,q.y)&&incaLand(q.x,q.y)&&familyWadeDepth(q.x,q.y)<=.000001&&!campDanger(q.x,q.y);},
   setup(w,mode='near'){
    close();idleTime=0;controlledSibling=w;cameraDetached=false;chartSurvey=false;cameraReleaseAt=-Infinity;incaVisit=null;
    state.campClearingDone=true;state.daytime=180*20+60;state.autonomy=false;state.resting=false;state.familyAmyMeet={haigen:w==='haigen',inca:w==='inca'};
    state.ironsideTrailClue={haigen:false,inca:false};
    if(!campsiteFire())state.structures.push({kind:'campfire',x:firstFire.x,y:firstFire.y,loaded:true,lit:true,fuel:1200});
    const fire=campsiteFire();Object.assign(fire,{loaded:true,lit:mode!=='unlit',fuel:1200});
    const a=this.actor(w),o=this.actor(w==='inca'?'haigen':'inca');
    const peer={x:1647,y:1833},to={x:1617.7555553898724,y:1913.3484512108173},from={x:1595.8662662170295,y:1973.4887789411155};
    const pts=Array.from({length:25},(_,i)=>({x:from.x+(to.x-from.x)*i/24,y:from.y+(to.y-from.y)*i/24}));if(!pts.every(q=>this.dry(q))||!this.dry(peer)||!grandMindClear(peer,to))throw Error('Actual hearth geometry not safe');
    Object.assign(incaActor,{ready:true,room:null,napping:false,resting:false,foodPause:120000,wait:120000,activity:null,target:null,moving:false});
    Object.assign(a,mode==='approach'?from:to);Object.assign(o,mode==='absent'?{x:500,y:740}:peer);
    if(mode==='unintroduced')state.familyAmyMeet[w]=false;
    if(mode==='remote'){Object.assign(cam,{x:1522,y:1833});cameraDetached=true;chartSurvey=true;}else focusGameSiblingCamera(a);
    incaMind().position={x:incaActor.x,y:incaActor.y,room:null};
    return {peer,to,from,dry:pts.length,mode};
   },
   saveBlocked(v){window.__haigenSaveWriteBlocked=v;},
   peerMove(w,away){const a=this.actor(w==='inca'?'haigen':'inca');Object.assign(a,away?{x:500,y:740}:{x:1647,y:1833});return this.read(w);},
   dangerProbe(w){const hostile=regionalWildlife.find(a=>hostileWildlife(a)&&animalAlive(a));if(!hostile)throw Error('No real hostile actor for disposable probe');const old={x:hostile.x,y:hostile.y};try{Object.assign(hostile,{x:state.x+110,y:state.y});return {danger:campDanger(state.x,state.y),available:quietFamilyBeatAvailable(w)};}finally{Object.assign(hostile,old);}},
   read(w){const a=this.actor(w),o=this.actor(w==='inca'?'haigen':'inca'),f=campsiteFire();return {selected:controlledSibling,available:quietFamilyBeatAvailable(w),record:quietFamilyBeatRecord()||null,verb:actionButtonState().verb,x:a.x,y:a.y,gap:dist(a,o),fireGap:dist(a,f),peerFireGap:dist(o,f),dry:this.dry(a)&&this.dry(o),stage:state.story.stage,retired:state.story.oldStreamQuestRetired,clue:state.ironsideTrailClue,truth:siblingMemoryAnswer(w,'Where is Dad?'),stock:[state.wood,state.stone,state.food,state.fish,state.berries],journal:quietFamilyBeatJournal(),waymarks:state.frostholdWaymarkNotes||null};}
 };`+mark)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.familyBeatQA,null,{timeout:90000});
 const read=()=>p.evaluate(w=>familyBeatQA.read(w),who);
 for(const mode of ['absent','unlit','remote','unintroduced']){await p.evaluate(([w,m])=>familyBeatQA.setup(w,m),[who,mode]);const q=await read();assert.equal(q.available,false,mode);assert.equal(q.record,null);assert.equal(q.journal,'');}
 if(legacy){const old=await read();assert.equal(old.record,null);assert.deepEqual(old.waymarks,JSON.parse(legacy).frostholdWaymarkNotes);}
 await p.evaluate(w=>familyBeatQA.setup(w,'near'),who);assert.deepEqual(await p.evaluate(w=>familyBeatQA.dangerProbe(w),who),{danger:true,available:false});
 const plan=await p.evaluate(w=>familyBeatQA.setup(w,'approach'),who),before=await read();assert.ok(before.gap>105&&!before.available&&plan.dry===25);
 const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox(),center={x:box.x+box.width/2,y:box.y+box.height/2},dx=plan.to.x-plan.from.x,dy=plan.to.y-plan.from.y,d=Math.hypot(dx,dy);
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});try{await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+38*dx/d,y:center.y+38*dy/d}]});await p.waitForFunction(w=>familyBeatQA.read(w).available,who,{timeout:25000});}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 const approached=await read();assert.ok(approached.dry&&approached.gap<=105&&approached.fireGap<=155&&Math.hypot(approached.x-plan.from.x,approached.y-plan.from.y)>30);
 async function openMoment(){
  const a=await read();assert.equal(a.verb,who==='haigen'?'Ask Inca':'Quiet moment');
  await p.locator('#interactBtn').tap();
  if(who==='haigen'){await p.locator('#quietFamilyOffer').waitFor({state:'visible',timeout:12000});await p.locator('#quietFamilyOffer').tap();}
  await p.locator('#quietFamilyAccept').waitFor({state:'visible',timeout:12000});
 }
 await openMoment();await p.locator('#closeBtn').tap();assert.equal((await read()).record,null);assert.equal((await read()).available,true);
 if(outcome==='accepted'){
  await openMoment();const stale=await p.evaluate(w=>familyBeatQA.peerMove(w,true),who);assert.equal(stale.available,false);
  await p.locator('#quietFamilyAccept').tap();await p.locator('#quietFamilyAccept').waitFor({state:'hidden'});assert.equal((await read()).record,null);
  const returned=await p.evaluate(w=>familyBeatQA.peerMove(w,false),who);assert.equal(returned.available,true);
 }
 await openMoment();
 if(outcome==='accepted'){
  await p.evaluate(()=>familyBeatQA.saveBlocked(true));
  try{await p.locator('#quietFamilyAccept').tap();assert.equal((await read()).record,null);assert.ok(await p.locator('#quietFamilyAccept').isVisible());}
  finally{await p.evaluate(()=>familyBeatQA.saveBlocked(false));}
 }
 if(process.env.FAMILY_BEAT_SCREENSHOTS)await p.screenshot({path:process.env.FAMILY_BEAT_SCREENSHOTS+'/'+width+'-'+outcome+'-choice.png',timeout:60000});
 const commitBefore=await read();
 await p.locator(outcome==='accepted'?'#quietFamilyAccept':'#quietFamilySkip').tap();
 await p.waitForFunction(w=>familyBeatQA.read(w).record!==null,who,{timeout:12000});
 const chosen=await read();assert.equal(chosen.record.outcome,outcome);assert.equal(chosen.record.by,who);assert.equal(chosen.available,false);assert.equal(chosen.stage,before.stage);assert.equal(chosen.retired,before.retired);assert.deepEqual(chosen.clue,before.clue);assert.equal(chosen.truth,before.truth);assert.deepEqual(chosen.stock,commitBefore.stock);assert.deepEqual(chosen.waymarks,before.waymarks);
 if(outcome==='accepted'){assert.match(await p.locator('#modalBody').innerText(),/I miss Dad/);assert.match(chosen.journal,/keep looking/);await p.locator('#closeBtn').tap();}else {assert.equal(chosen.journal,'');assert.equal(chosen.record.haigen,undefined);}
 if(who==='haigen'){
  assert.equal((await read()).verb,'Ask Inca');await p.locator('#interactBtn').tap();
  await p.locator('#companionCueHeading').waitFor({state:'visible'});assert.equal(await p.locator('#quietFamilyOffer').count(),0);await p.locator('#closeBtn').tap();
 }
 await p.locator('[data-action=journalBtn]').tap();await p.locator('#discoveryJournal').waitFor({state:'visible'});
 assert.equal(await p.locator('#quietFamilyBeatJournal').count(),outcome==='accepted'?1:0);await p.locator('#closeBtn').tap();
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.familyBeatQA,null,{timeout:90000});
 const after=await read();assert.deepEqual(after.record,chosen.record);assert.equal(after.available,false);assert.equal(after.journal,chosen.journal);assert.equal(after.stage,before.stage);assert.equal(after.truth,before.truth);assert.deepEqual(after.clue,before.clue);assert.deepEqual(after.waymarks,before.waymarks);
 await p.locator('[data-action=journalBtn]').tap();await p.locator('#discoveryJournal').waitFor({state:'visible'});
 assert.equal(await p.locator('#quietFamilyBeatJournal').count(),outcome==='accepted'?1:0);await p.locator('#closeBtn').tap();
 await p.getByRole('button',{name:'Open Inca’s journal',exact:true}).tap();await p.locator('#modalBody').getByRole('heading',{name:'Inca’s Journal'}).waitFor({state:'visible'});
 assert.equal(await p.locator('#modalBody #quietFamilyBeatJournal').count(),outcome==='accepted'?1:0);await p.locator('#closeBtn').tap();
 assert.deepEqual(errors,[]);console.log('PASS actual optional quiet family moment '+width+'x'+height+' '+who+' '+outcome+' '+JSON.stringify({before,approached,chosen,after}));await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
