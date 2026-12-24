/* Real touch entry and actor ownership of Ember and troll cave doors. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8796/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.DOOR_QA_OUT;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height] of (process.env.FIRST_ONLY?[[390,844]]:[[390,844],[844,390],[1024,768]])){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:3}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))errors.push(m.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    window.doorsQA={
     reset(){
      emberRoom=null;delete state.emberVisit;
      if(typeof emberDoorWalk!=='undefined')emberDoorWalk=null;
      if(incaVisit)finishIncaVisit();mountainInside=false;mountainChamber=null;emberGateCooldown=trollDoorCooldown=0;
      state.autonomy=false;state.daytime=48;state.resting=false;cameraDetached=false;
      visitorRoom=null;
     },
     caveArtReady:()=>mountainArt.complete&&!!mountainArt.naturalWidth,
     snapshot(){return {controlledSibling,room:emberRoom?{...emberRoom}:null,approach:typeof emberDoorWalk!=='undefined'?emberDoorWalk?.who||null:null,
      haigen:[state.x,state.y],inca:[incaActor.x,incaActor.y],visit:state.emberVisit||null,
      cave:!!mountainInside,caveOwner:incaVisit?.kind==='mountain'?'inca':mountainInside?'haigen':null,toast:$('toast').textContent};},
     toScreen(x,y){
      const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];
     },
     gateScreen(id,inside=false){
      const g=emberInteriorAPI.gates[id],r=gameCanvas.getBoundingClientRect();
      if(inside){const v=emberView();return [r.left+(v.x+g.inside.x*v.z)*r.width/W,r.top+(v.y+g.inside.y*v.z)*r.height/H];}
      const p=emberInteriorAPI.artPoint(...g.art);return this.toScreen(p.x,p.y-60);
     },
     boot(id,who,caseName){
      this.reset();
      controlledSibling=who;
      const g=emberInteriorAPI.gates[id],p=emberDoorReturn(g),c=emberInteriorAPI.artPoint(...g.art);
      let pos=p;
      if(caseName==='walk'){
       const known=g.approach.map(q=>emberInteriorAPI.artPoint(...q));
       pos=known.reverse().find(q=>!emberInteriorAPI.atApron(q.x,q.y,g)&&q.y>p.y&&dist(q,p)<220&&incaLand(q.x,q.y));
       if(!pos)throw Error('No safe approach fixture '+id);
      }
      if(caseName==='remote')pos=firstFire;
      const off={x:cottage.x+150,y:cottage.y+149};
      Object.assign(state,who==='haigen'?pos:off);
      Object.assign(incaActor,who==='inca'?pos:off,{ready:true,room:null,napping:false,moving:false});
      Object.assign(cam,caseName==='remote'?{x:W<H?7100:7285,y:1900}:pos);
      cameraDetached=caseName==='remote';chartSurvey=caseName==='remote';cameraLastPanAt=performance.now();
      return this.snapshot();
     },
     cave(near){
      this.reset();controlledSibling=near?'inca':'haigen';
      const q=trollStumpHome;
      Object.assign(state,{x:cottage.x+130,y:cottage.y+149});
      Object.assign(incaActor,{x:q.x,y:q.y+9,ready:true,room:null,napping:false,moving:false});
      Object.assign(cam,{x:q.x,y:q.y-24});cameraDetached=!near;cameraLastPanAt=performance.now();
      return this.toScreen(q.x,q.y-115);
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.doorsQA&&window.__v127UIReady,undefined,{timeout:60000});
  await ready();await page.waitForTimeout(500);
  const snap=()=>page.evaluate(()=>doorsQA.snapshot());
  const tapGate=async(id,inside=false)=>{
   const pt=await page.evaluate(([id,inside])=>doorsQA.gateScreen(id,inside),[id,inside]);
   const at=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pt);
   assert.equal(at,'game',JSON.stringify({width,id,inside,pt,at}));
   await page.touchscreen.tap(...pt);
  };
  for(const id of ['great','service']){
   const before=await page.evaluate(id=>doorsQA.boot(id,'inca','near'),id);
   await tapGate(id);
   const after=await snap();
   assert.equal(after.room?.guest,false,JSON.stringify({width,id,after}));
   assert.equal(after.room?.who,'inca');
   assert.deepEqual(after.haigen,before.haigen);
   assert.equal(after.visit?.who,'inca');
   if(out)await page.screenshot({path:path.join(out,'inca-'+width+'-'+id+'.png'),timeout:45000});
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   const restored=await snap();
   assert.equal(await page.getByRole('button',{name:'Control Inca',exact:true}).getAttribute('aria-pressed'),'true');
   assert.equal(restored.controlledSibling,'inca');assert.equal(restored.room?.who,'inca');assert.equal(restored.room?.gate,id);
   assert.deepEqual(restored.haigen,before.haigen,'Haigen world position must survive Inca door reload');
   await tapGate(id,true);
   const left=await snap();assert.equal(left.room,null);assert.equal(left.visit,null);assert.deepEqual(left.haigen,before.haigen);
  }
  const previous=await page.evaluate(()=>doorsQA.boot('great','inca','remote'));
  await tapGate('great');const remote=await snap();
  assert.equal(remote.room?.guest,true);assert.equal(remote.room?.who,null);assert.deepEqual(remote.haigen,previous.haigen);assert.deepEqual(remote.inca,previous.inca);assert.equal(remote.visit,null);
  await tapGate('great',true);
  const walkStart=await page.evaluate(()=>doorsQA.boot('great','inca','walk'));
  await tapGate('great');const walk=await snap();
  assert.equal(walk.room,null,JSON.stringify({width,walk,walkStart}));assert.equal(walk.approach,'inca',JSON.stringify(walk));
  await page.waitForFunction(()=>doorsQA.snapshot().room?.who==='inca',undefined,{timeout:7000});
  const walked=await snap();
  assert.ok(Math.hypot(walked.inca[0]-walkStart.inca[0],walked.inca[1]-walkStart.inca[1])>50);
  assert.deepEqual(walked.haigen,walkStart.haigen);
  await page.evaluate(()=>doorsQA.reset());
  await page.touchscreen.tap(...await page.evaluate(()=>doorsQA.cave(false)));
  const distant=await snap();
  assert.equal(distant.cave,false,JSON.stringify(distant));assert.match(distant.toast,/Walk closer/);
  const cavePt=await page.evaluate(()=>doorsQA.cave(true));
  await page.touchscreen.tap(...cavePt);
  if(!(await snap()).cave){
   await page.waitForFunction(()=>doorsQA.caveArtReady(),null,{timeout:20000});
   await page.touchscreen.tap(...cavePt);
  }
  const cave=await snap();
  assert.equal(cave.caveOwner,'inca',JSON.stringify(cave));assert.deepEqual(cave.haigen,distant.haigen);
  assert.deepEqual(errors,[]);
  console.log('PASS real touch: Inca Great/Ore near→reload→exit; remote guest; on-site walk; troll cave no teleport',width,height);
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
