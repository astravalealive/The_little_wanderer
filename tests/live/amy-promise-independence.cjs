'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8791/haigen.html');
assert.equal(url.hostname,'127.0.0.1','isolated test only');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FROST_WIDTH||w===+process.env.FROST_WIDTH)){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
 await r.fulfill({response,body:raw.replace(mark,`
 window.amyPromiseQA={
  stage(who){
   if(controlledSibling!==who||chartIndoors()||!amyActor.ready)throw Error('Fixture not active outdoors');
   const a=who==='inca'?incaActor:state,p=amyActor;
   const route=Array.from({length:24},(_,i)=>i*Math.PI/12).map(t=>{
    const point=r=>({x:p.x+Math.cos(t)*r,y:p.y+Math.sin(t)*r});
    return {from:point(96),to:point(25),samples:Array.from({length:16},(_,j)=>point(96-71*j/15))};
   }).find(r=>r.samples.every(q=>autoStand(q.x,q.y)&&incaLand(q.x,q.y)&&!campDanger(q.x,q.y)));
   if(!route)throw Error('No dry local Amy approach');
   // Only place the selected sibling at the dry local fixture start. Amy keeps her actual position; pause her movement so input tests are repeatable.
   state.autonomy=false;state.resting=false;amyActor.wait=15000;
   Object.assign(a,route.from);a.moving=false;a.napping=false;if(who==='inca')incaMind().position={...route.from,room:null};
   focusGameSiblingCamera(a);cameraDetached=false;chartSurvey=false;
   return {from:route.from,to:route.to,amy:{x:p.x,y:p.y}};
  },
  read(){
   const who=controlledSibling,a=who==='inca'?incaActor:state;
   const flags=id=>({met:state.familyAmyMeet?.[id]===true,answer:siblingMemoryAnswer(id,'Who is Amy?'),
      notes:id==='haigen'?(state.diaryEntries||[]).filter(e=>e.type==='story'&&/Amy asked me.*help us look for Dad/.test(e.text)).length:incaMind().memories.filter(e=>e.kind==='story'&&/Amy asked me.*help us look for Dad/.test(e.thought)).length});
   return {who,x:a.x,y:a.y,amy:{x:amyActor.x,y:amyActor.y},dist:dist(a,amyActor),dry:incaLand(a.x,a.y),near:amyIntroductionAvailable(),haigen:flags('haigen'),inca:flags('inca'),stage:state.story.stage,retired:state.story.oldStreamQuestRetired};
  }
 };
 `+mark)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.amyPromiseQA?.read().amy.x!=null,null,{timeout:90000});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
 const read=()=>p.evaluate(()=>amyPromiseQA.read()),start=await read(),order=width===390?['inca','haigen']:['haigen','inca'];
 assert.ok(!start.haigen.met&&!start.inca.met);for(const id of order){assert.match(start[id].answer,/haven’t met Amy yet/);assert.equal(start[id].notes,0);}
 const results=[];
 for(const who of order){
  const peer=who==='inca'?'haigen':'inca';
  if((await read()).who!==who)await p.getByRole('button',{name:'Control '+(who==='inca'?'Inca':'Haigen'),exact:true}).tap();
  await p.waitForFunction(w=>amyPromiseQA.read().who===w,who,{timeout:30000});
  const before=await read(),setup=await p.evaluate(w=>amyPromiseQA.stage(w),who);const far=await read();assert.equal(far.near,false);assert.ok(far.dist>90&&far.dry&&!far[who].met);await p.waitForTimeout(250);assert.equal((await read())[who].met,false);
  const c=await p.context().newCDPSession(p),box=await p.locator('#joy').boundingBox();assert.ok(box);const center={x:box.x+box.width/2,y:box.y+box.height/2},dx=setup.to.x-setup.from.x,dy=setup.to.y-setup.from.y,d=Math.hypot(dx,dy),pos={x:center.x+dx/d*38,y:center.y+dy/d*38};
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});
  try{await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pos]});await p.waitForFunction(()=>amyPromiseQA.read().near,null,{timeout:18000});}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  const near=await read();assert.ok(near.near&&near.dry&&near.dist<=46&&Math.hypot(near.x-setup.from.x,near.y-setup.from.y)>40);assert.ok(!near[who].met&&near[who].notes===0);
  await p.getByRole('button',{name:'Speak to Amy',exact:true}).tap({timeout:12000});
  assert.match(await p.locator('#modalBody').textContent(),/help me grow it again.*help you look for your father/s);
  const after=await read();assert.equal(after[who].met,true);assert.equal(after[who].notes,1);assert.match(after[who].answer,/regrow the lost forest.*look for Dad/);
  assert.deepEqual(after[peer],before[peer]);assert.equal(after.stage,start.stage);assert.equal(after.retired,start.retired);await p.locator('#closeBtn').tap();
  results.push({who,from:setup.from,to:[near.x,near.y],distance:near.dist,after:after[who],peer:after[peer]});
 }
 const disk=await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')));assert.equal(disk.familyAmyMeet.haigen,true);assert.equal(disk.familyAmyMeet.inca,true);
 await p.reload({waitUntil:'domcontentloaded'});await ready();const after=await read();for(const who of order){assert.ok(after[who].met);assert.equal(after[who].notes,1);assert.match(after[who].answer,/regrow the lost forest.*look for Dad/);}assert.deepEqual(errors,[]);console.log('PASS actual independent Amy promise '+width+'x'+height,JSON.stringify({order,results,after}));await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
