'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8972/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),err=[];
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/world rendering error/.test(m.text()))err.push(m.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),script=await res.text(),mark=' window.__v127Bridge={';assert.equal(script.split(mark).length,2);
   await r.fulfill({response:res,body:script.replace(mark,`
    function surveyPixels(x,y){const e=gameCanvas.getBoundingClientRect(),z=worldZoom();
     return [e.left+(W/2+(x-cam.x)*z)*e.width/W,e.top+(H/2+(y-cam.y)*z)*e.height/H];}
    window.placementSurveyQA={
     prepare(){state.autonomy=false;state.resting=false;state.devKitEnabled=true;state.daytime=55;tickAmy=()=>{};tickInca=()=>{};tickBrian=()=>{};grandparents.tick=()=>{};},
     sources(){return buildingSurveySources().map(o=>[o.id,o.x,o.y]);},
     read(){
      const d=buildingSurvey;if(!d)return null;
      return {target:d.source.id,actual:[d.source.x,d.source.y],candidate:[d.candidate.x,d.candidate.y],focused:[cam.x,cam.y],
       visible:!chartIndoors()&&cameraDetached&&chartSurvey,
       door:authoredTownDoorTap(d.source.x,d.source.y-45)?.id,
       siblings:[state.x,state.y,incaActor.x,incaActor.y],
       legacyLayout:localStorage.getItem(worldEditorStorageKey),reason:d.rejected};
     },
     options(){
      const q=buildingSurvey.candidate;
      return [['north',0,-32],['east',32,0],['south',0,32],['west',-32,0]]
       .map(([name,x,y])=>({name,x,y,why:buildingSurveyCheck({...q,x:q.x+x,y:q.y+y})}));
     },
     rejects(){
      const d=buildingSurvey.source,g=saltwickArt.homeSpec(d);
      const wet=buildingSurveyCheck({...d,x:120,y:120});
      const overlaps=buildingSurveySources().filter(o=>o.id!==d.id).map(o=>buildingSurveyCheck({...d,x:o.x,y:o.y}));
      return {wet,overlaps,spec:!!g};
     },
     actualDoor(){
      const o=buildingSurveySources().find(o=>o.id===280012);
      if(!incaLand(o.x,o.y+39))throw Error('Actual door is not on dry ground');
      Object.assign(state,{x:o.x,y:o.y+39,autonomy:false,resting:false});
      Object.assign(incaActor,{x:o.x-160,y:o.y+180});controlledSibling='haigen';
      focusGameSiblingCamera(state);return surveyPixels(o.x,o.y-42);
     },
     indoors(){return stockhouseVisit&&visitorBuilding?.id===280012;},
     persist(){return writeGameSave(true);}
    };
   `+mark)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.placementSurveyQA,null,{timeout:60000});
  const read=()=>p.evaluate(()=>placementSurveyQA.read());
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await p.evaluate(()=>placementSurveyQA.prepare());
  const sources=await p.evaluate(()=>placementSurveyQA.sources());assert.ok(sources.length>=11,JSON.stringify(sources));
  const open=async()=>{
   await p.locator('#v127Gear').tap();const more=p.locator('.v127-advanced');
   if(!await more.evaluate(e=>e.open))await more.locator('summary').tap();
   await p.getByRole('button',{name:'Developer testing'}).tap();
   await p.getByRole('button',{name:'Building previews',exact:true}).tap();
   await p.getByRole('button',{name:'Building placement survey',exact:true}).tap();
   await p.getByRole('button',{name:'Åsa’s cottage',exact:true}).tap();
  };
  await open();
  const start=await read();assert.equal(start.target,280012);assert.equal(start.door,280012);assert.equal(start.visible,true);
  const options=await p.evaluate(()=>placementSurveyQA.options());
  const ok=options.find(o=>!o.why);assert.ok(ok,JSON.stringify(options));
  const reject=await p.evaluate(()=>placementSurveyQA.rejects());assert.ok(reject.spec);
  assert.match(reject.wet,/water or unsafe/);assert.ok(reject.overlaps.some(v=>/Too close/.test(v)));
  const box=p.getByRole('region',{name:'Building placement survey'});
  await box.getByRole('button',{name:'Move preview '+ok.name}).tap();
  const adjusted=await read();
  assert.deepEqual(adjusted.candidate,[start.actual[0]+ok.x,start.actual[1]+ok.y]);
  assert.equal(adjusted.door,280012);assert.deepEqual(adjusted.siblings,start.siblings);
  assert.equal(adjusted.legacyLayout,start.legacyLayout);assert.equal(await box.getByRole('status').innerText(),'Dry foundation and approach. Still a preview.');
  if(process.env.SURVEY_QA_OUT)await p.screenshot({path:process.env.SURVEY_QA_OUT+'/survey-'+width+'x'+height+'.png'});
  // Reaching a wall or shore must retain the last accepted proposal.
  let denied=null;
  for(let i=0;i<25;i++){
   const prev=await read();
   await box.getByRole('button',{name:'Move preview '+ok.name}).tap();
   denied=await read();
   if(denied.reason){assert.deepEqual(denied.candidate,prev.candidate);break;}
  }
  assert.ok(denied?.reason);
  assert.deepEqual(await p.evaluate(()=>placementSurveyQA.sources()),sources);
  await box.getByRole('button',{name:'Reset',exact:true}).tap();
  assert.deepEqual((await read()).candidate,start.actual);
  await box.getByRole('button',{name:'Move preview '+ok.name}).tap();
  assert.equal(await p.evaluate(()=>placementSurveyQA.persist()),true);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal(await read(),null);
  assert.deepEqual(await p.evaluate(()=>placementSurveyQA.sources()),sources);
  await open();await box.getByRole('button',{name:'Done',exact:true}).tap();
  assert.equal(await read(),null);
  const [x,y]=await p.evaluate(()=>placementSurveyQA.actualDoor());
  assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'game',JSON.stringify({width,x,y}));
  await p.touchscreen.tap(x,y);await p.waitForFunction(()=>placementSurveyQA.indoors(),null,{timeout:15000});
  assert.deepEqual(err,[]);
  console.log('PASS actual touch, dry nudge, rejected edge, unchanged anchors, reset/reload and real original door',width,height,sources.length);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
