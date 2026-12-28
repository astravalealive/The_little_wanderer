'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8902/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const hook=`
 window.civicSurveyQA={
  prepare(){state.autonomy=false;state.resting=false;state.devKitEnabled=true;state.daytime=55;pageSuspended=true;},
  sources(){return buildingSurveySources().map(o=>({id:o.id,x:o.x,y:o.y,w:buildingSurveySpec(o).w,civic:!!saltwickArt.townSpec(o)}));},
  read(){const d=buildingSurvey;if(!d)return null;const g=buildingSurveySpec(d.candidate,d.source),b=buildingFoundationBox(d.candidate,g);
   return {id:d.source.id,source:[d.source.x,d.source.y],candidate:[d.candidate.x,d.candidate.y],width:g.w,box:b,reason:d.rejected,legacy:localStorage.getItem(worldEditorStorageKey),player:[state.x,state.y],inca:[incaActor.x,incaActor.y],productionSpec:!!saltwickArt.townSpec(d.source),candidateDirectSpec:!!saltwickArt.townSpec(d.candidate)};},
  options(){const d=buildingSurvey,p=d.candidate;return [['north',0,-32],['east',32,0],['south',0,32],['west',-32,0]].map(([name,x,y])=>({name,dx:x,dy:y,reason:buildingSurveyCheck({...p,x:p.x+x,y:p.y+y},d.source)}));},
  wetProof(){
   const o=worldEditorBuiltinBuildings.find(p=>p.id===280009),g=saltwickArt.townSpec(o);
   for(let y=1050;y<=2050;y+=40)for(let x=750;x<=1800;x+=15){
    const p={...o,x,y},small=buildingDryFoundation(p),full=buildingDryFoundation(p,g);
    if(drySceneryGround(x,y,16)&&!small&&full){return {x,y,small,full,check:buildingSurveyCheck(p,o),width:g.w,source:[o.x,o.y]};}
   }return null;
  },
  ghostPaint(){draw();const d=buildingSurvey,src=d.source,g=buildingSurveySpec(d.candidate,src),calls=[],raw=ctx.drawImage,before=String(ctx.getTransform());
   ctx.drawImage=function(im,...a){if(/saltwick-buildings|saltwick-services/.test(im?.src||''))calls.push({a,transform:String(ctx.getTransform())});return raw.call(this,im,...a);};
   try{drawBuildingSurvey();}finally{ctx.drawImage=raw;}return {calls,restored:String(ctx.getTransform())===before,width:g.w,source:[src.x,src.y]};},
  paintReady(){const src=worldEditorBuiltinBuildings.find(p=>p.id===280009),raw=ctx.drawImage;let ok=false;ctx.drawImage=function(im,...a){if(/saltwick-buildings/.test(im?.src||''))ok=true;return raw.call(this,im,...a);};try{saltwickArt.building(ctx,src,time);}finally{ctx.drawImage=raw;}return ok;},
  save(){return writeGameSave(true);}
 };
`;
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,hook+mark)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.civicSurveyQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  await p.waitForFunction(()=>civicSurveyQA.paintReady(),null,{timeout:65000});await p.evaluate(()=>civicSurveyQA.prepare());
  const sources=await p.evaluate(()=>civicSurveyQA.sources());assert.equal(sources.length,23);assert.equal(sources.filter(o=>o.civic).length,12);
  const proof=await p.evaluate(()=>civicSurveyQA.wetProof());assert.ok(proof,'Need real dry-centre/wet-adult-footprint counterexample');assert.equal(proof.small,'');assert.match(proof.full,/water or unsafe/);assert.match(proof.check,/water or unsafe/);
  const open=async()=>{await p.locator('#v127Gear').tap();const more=p.locator('.v127-advanced');if(!await more.evaluate(e=>e.open))await more.locator('summary').tap();await p.getByRole('button',{name:'Developer testing'}).tap();await p.getByRole('button',{name:'Building previews',exact:true}).tap();await p.getByRole('button',{name:'Building placement survey',exact:true}).tap();await p.getByRole('button',{name:'Saltwick boat shed',exact:true}).tap();};
  await open();const start=await p.evaluate(()=>civicSurveyQA.read());assert.equal(start.id,280009);assert.equal(start.width,430);assert.ok(start.productionSpec);
  const options=await p.evaluate(()=>civicSurveyQA.options()),ok=options.find(q=>!q.reason);assert.ok(ok,JSON.stringify(options));
  const panel=p.getByRole('region',{name:'Building placement survey'});await panel.getByRole('button',{name:'Move preview '+ok.name}).tap();
  const moved=await p.evaluate(()=>civicSurveyQA.read());assert.deepEqual(moved.candidate,[start.source[0]+ok.dx,start.source[1]+ok.dy]);assert.equal(moved.width,430);assert.equal(moved.candidateDirectSpec,false);assert.equal(moved.productionSpec,true);assert.equal(moved.box.right-moved.box.left,start.box.right-start.box.left);
  assert.deepEqual(moved.source,start.source);assert.deepEqual(moved.player,start.player);assert.deepEqual(moved.inca,start.inca);assert.equal(moved.legacy,start.legacy);
  const art=await p.evaluate(()=>civicSurveyQA.ghostPaint());assert.ok(art.restored);assert.ok(art.calls.some(c=>c.a.at(-2)===430&&c.a.at(-1)===430),JSON.stringify(art));
  if(process.env.SURVEY_QA_OUT)await p.screenshot({path:process.env.SURVEY_QA_OUT+'/civic-ghost-'+width+'.png'});
  assert.equal(await panel.getByRole('link',{name:'Test move in a copy'}).count(),0,'unsupported civic rehearsal must not offer fake link');
  await panel.getByRole('button',{name:'Reset',exact:true}).tap();assert.deepEqual((await p.evaluate(()=>civicSurveyQA.read())).candidate,start.source);
  await panel.getByRole('button',{name:'Move preview '+ok.name}).tap();assert.equal(await p.evaluate(()=>civicSurveyQA.save()),true);
  await p.reload({waitUntil:'domcontentloaded'});await ready();assert.equal(await p.evaluate(()=>civicSurveyQA.read()),null);assert.deepEqual(await p.evaluate(()=>civicSurveyQA.sources()),sources);assert.deepEqual(errors,[]);
  console.log('PASS',width,height,JSON.stringify({proof,options,moved,art}));await p.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
