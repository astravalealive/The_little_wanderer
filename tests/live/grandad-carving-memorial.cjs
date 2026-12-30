'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8791/haigen.html');
assert.equal(url.hostname,'127.0.0.1','isolated test only');
const candidate=process.env.MEMORIAL_BASELINE!=='1';
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FROST_WIDTH||w===+process.env.FROST_WIDTH)){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
 await r.fulfill({response,body:raw.replace(mark,`
 window.memorialQA={
  stage(who){
   if(controlledSibling!==who||chartIndoors())throw Error('Fixture must start outdoors and selected');
   const a=who==='inca'?incaActor:state,p=ruins;
   const route=Array.from({length:24},(_,i)=>(i+6)*Math.PI/12).map(t=>{
    const point=r=>({x:p.x+Math.cos(t)*r,y:p.y+Math.sin(t)*r});
    return {from:point(248),to:point(145),samples:Array.from({length:21},(_,j)=>point(248-103*j/20))};
   }).find(r=>r.samples.every(q=>autoStand(q.x,q.y)&&incaLand(q.x,q.y)&&!campDanger(q.x,q.y)));
   if(!route)throw Error('No dry local stone approach');
   state.autonomy=false;state.resting=false;
   Object.assign(a,route.from);a.moving=false;a.napping=false;if(who==='inca')incaMind().position={...route.from,room:null};
   focusGameSiblingCamera(a);cameraDetached=false;chartSurvey=false;
   return {from:route.from,to:route.to,stone:{...p}};
  },
  remote(who){
   const a=who==='inca'?incaActor:state;
   const point=[{x:ruins.x,y:ruins.y+350},{x:ruins.x-350,y:ruins.y},{x:ruins.x+350,y:ruins.y}].find(q=>incaLand(q.x,q.y)&&autoStand(q.x,q.y)&&!campDanger(q.x,q.y));
   if(!point)throw Error('No dry far stone view fixture');
   Object.assign(a,point);if(who==='inca')incaMind().position={...point,room:null};Object.assign(cam,{x:ruins.x,y:ruins.y});cameraDetached=true;chartSurvey=true;
   return this.read();
  },
  read(){
   const who=controlledSibling,a=who==='inca'?incaActor:state;
   const flags=id=>({memorial:state.stoneMemorial?.[id]??null,
      notes:id==='haigen'?(state.diaryEntries||[]).filter(e=>e.type==='reflection'&&/Grandad.s stone/.test(e.text)).map(e=>e.text):incaMind().memories.filter(e=>e.kind==='reflection'&&/Grandad.s stone/.test(e.thought)).map(e=>e.thought),
      father:siblingMemoryAnswer(id,'Where is Dad?'),strap:firstIronsideClue.has(state.ironsideTrailClue,id),ledger:frostholdLedgerHas(id),amy:state.familyAmyMeet?.[id]===true});
   return {who,x:a.x,y:a.y,stone:{...ruins},dist:dist(a,ruins),dry:incaLand(a.x,a.y),near:stoneWithinReach(who),modal:document.getElementById('overlay').classList.contains('open'),haigen:flags('haigen'),inca:flags('inca'),stage:state.story.stage,retired:state.story.oldStreamQuestRetired};
  }
 };
 `+mark)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.memorialQA,null,{timeout:90000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const read=()=>p.evaluate(()=>memorialQA.read()),start=await read(),order=width===390?['inca','haigen']:['haigen','inca'];
 assert.equal(start.haigen.memorial,null);assert.equal(start.inca.memorial,null);const results=[];
 for(const who of order){
  const peer=who==='inca'?'haigen':'inca';
  if((await read()).who!==who)await p.getByRole('button',{name:'Control '+(who==='inca'?'Inca':'Haigen'),exact:true}).tap();
  await p.waitForFunction(w=>memorialQA.read().who===w,who,{timeout:30000});
  const before=await read(),remote=await p.evaluate(w=>memorialQA.remote(w),who);assert.ok(remote.dist>210&&!remote.near&&remote.dry);await p.waitForTimeout(700);assert.equal((await read())[who].memorial,null);
  const remoteRect=await p.locator('#game').boundingBox();if(remoteRect){
   const x=remoteRect.x+remoteRect.width/2,y=remoteRect.y+remoteRect.height/2,hit=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]);
   if(hit==='game'){await p.touchscreen.tap(x,y);assert.equal((await read()).modal,false,'camera-only stone tap cannot start a memorial');}
  }
  const setup=await p.evaluate(w=>memorialQA.stage(w),who),far=await read();assert.ok(!far.near&&far.dist>210&&far.dry);
  const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox();assert.ok(box);const center={x:box.x+box.width/2,y:box.y+box.height/2},dx=setup.to.x-setup.from.x,dy=setup.to.y-setup.from.y,d=Math.hypot(dx,dy),pos={x:center.x+dx/d*38,y:center.y+dy/d*38};
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
  try{await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pos]});await p.waitForFunction(()=>memorialQA.read().dist<166,null,{timeout:18000});}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  const near=await read();assert.ok(near.near&&near.dry&&near.dist<175&&Math.hypot(near.x-setup.from.x,near.y-setup.from.y)>65);
  assert.equal(near[who].memorial,null);
  const rune=p.locator('#runeKnowledgeBtn');
  if(await rune.isVisible())await rune.tap({timeout:12000});else await p.locator('#interactBtn').tap({timeout:12000});
  const body=p.locator('#modalBody');assert.match(await body.textContent(),/Knowledge Stone/);
  if(candidate){assert.match(await body.locator('#stoneMemorialCarving').textContent(),/tree within a circle.*two facing ravens/i);assert.equal(await body.locator('#stoneMemorialMeaning').count(),0);await p.waitForFunction(()=>{const i=document.querySelector('#stoneMemorialCarving img');return i?.complete&&i.naturalWidth>0&&i.src.includes('knowledge-stone-clear-380.webp');},null,{timeout:20000});}
  else assert.equal(await body.locator('#stoneMemorialCarving').count(),0,'baseline existing reflection has no dedicated carving interpretation');
  await p.locator('#reflectGrandad').tap();const after=await read();assert.ok(after[who].memorial);assert.equal(after[who].notes.length,1);assert.deepEqual(after[peer],before[peer]);assert.equal(after.stage,start.stage);assert.equal(after.retired,start.retired);assert.equal(after[who].father,before[who].father);
  if(candidate){const meaning=await body.locator('#stoneMemorialMeaning').textContent();assert.match(meaning,/woke.*wreck.*Grandad.*beneath.*Niko.*glow/s);assert.match(meaning,who==='haigen'?/roots.*Grandad.*branches/s:/ravens.*Haigen.*memory/s);
   if(process.env.MEMORIAL_SCREENSHOTS){await body.locator('#stoneMemorialMeaning').scrollIntoViewIfNeeded();const fs=require('node:fs'),dir=process.env.MEMORIAL_SCREENSHOTS;fs.mkdirSync(dir,{recursive:true});const {data}=await c.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});const png=Buffer.from(data,'base64');assert.ok(png.length>1000);fs.writeFileSync(dir+'/'+width+'-'+who+'-memorial.png',png);}
 }
  await p.locator('#reflectGrandad').tap();const repeated=await read();assert.deepEqual(repeated[who].memorial,after[who].memorial);assert.equal(repeated[who].notes.length,1);await p.locator('#closeBtn').tap();
  results.push({who,walk:Math.hypot(near.x-setup.from.x,near.y-setup.from.y),remote:remote.dist,memorial:after[who].memorial,notes:after[who].notes,peer:after[peer]});
 }
 const disk=await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')));for(const who of order)assert.ok(disk.stoneMemorial?.[who]);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const after=await read();for(const who of order){assert.ok(after[who].memorial);assert.equal(after[who].notes.length,1);assert.equal(after[who].father,start[who].father);}
 if(candidate){
  for(const who of order){
   if((await read()).who!==who)await p.getByRole('button',{name:'Control '+(who==='inca'?'Inca':'Haigen'),exact:true}).tap();
   await p.waitForFunction(w=>memorialQA.read().who===w,who,{timeout:30000});
   let q=await read();
   if(!q.near||!q.dry){
    const setup=await p.evaluate(w=>memorialQA.stage(w),who);
    const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox();assert.ok(box);const center={x:box.x+box.width/2,y:box.y+box.height/2},dx=setup.to.x-setup.from.x,dy=setup.to.y-setup.from.y,d=Math.hypot(dx,dy);
    await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
    try{await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+dx/d*38,y:center.y+dy/d*38}]});await p.waitForFunction(()=>memorialQA.read().dist<166,null,{timeout:18000});}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
    q=await read();
   }
   assert.ok(q.near&&q.dry,'reopen only from actual dry local reach');
   const rune=p.locator('#runeKnowledgeBtn');if(await rune.isVisible())await rune.tap({timeout:12000});else await p.locator('#interactBtn').tap({timeout:12000});
   const meaning=await p.locator('#modalBody #stoneMemorialMeaning').textContent();
   assert.match(meaning,who==='haigen'?/roots.*Grandad.*branches/s:/ravens.*Haigen.*memory/s);
   assert.deepEqual((await read())[who].memorial,q[who].memorial);assert.equal((await read())[who].notes.length,1);await p.locator('#closeBtn').tap();
  }
 }
 assert.deepEqual(errors,[]);console.log('PASS '+(candidate?'actual personal carving scene':'actual existing daily memorial baseline')+' '+width+'x'+height,JSON.stringify({order,results,after}));await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
