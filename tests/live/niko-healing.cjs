'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8980/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message)});
await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
const source=s.replace('function drawGameFeelHealing(p,f){','function drawGameFeelHealing(p,f){window.healFrames??=[];if(window.healFrames.length<300)window.healFrames.push({f,who:p.who,x:p.x,y:p.y});').replace('function drawNikoElementCharge(actor){','function drawNikoElementCharge(actor){if(actor.magic?.element===\'heal\'){window.healCharge??=[];if(window.healCharge.length<200)window.healCharge.push(actor.elapsed);}');
await r.fulfill({response:res,body:source.replace(k,`
window.healQA={
 setup(who='haigen',offscreen=false){
  close();releaseMovement();controlledSibling=who;state.autonomy=false;state.resting=false;idleTime=0;state.daytime=60;state.health=100;incaMind().needs.health=100;
  for(const s of gameFeelPool)s.end=-Infinity;
  let fixture;
  for(let y=1050;y<2600&&!fixture;y+=64)for(let x=2100;x<3600&&!fixture;x+=64){if(nicoGround(x,y)&&autoStand(x+75,y+65)&&incaLand(x+75,y+65)&&autoStand(x+92,y+65)&&incaLand(x+92,y+65)){fixture={x,y}}}
  if(!fixture)throw Error('No clear dry spot');
  Object.assign(nico,{...fixture,ready:true,action:'idle',elapsed:0,spellWait:0,thinkWait:5000,goal:null,route:[],search:null});
  const target={x:fixture.x+75,y:fixture.y+65};
  Object.assign(state,target);Object.assign(incaActor,{...target,x:target.x+(who==='haigen'?250:0),ready:true,room:null,napping:false,moving:false,target:null,route:null,doorWait:0});incaMind().position={x:incaActor.x,y:incaActor.y,room:null};
  if(who==='haigen')state.health=50;else{incaMind().needs.health=50;state.x=target.x+250;}
  state.nicoMind??={mana:100,moths:{},thought:'Idle'};state.nicoMind.mana=100;
  cam.x=target.x+(offscreen?5000:0);cam.y=target.y;cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;setCameraZoom(.85);
  window.healFrames=[];window.healCharge=[];return this.read();
 },
 cast(){const result=nicoThink(0);return {...this.read(),result};},
 read(){const active=gameFeelPool.filter(q=>q.end>performance.now()&&q.material==='heal').map(q=>({who:q.who,x:q.x,y:q.y}));return {haigen:state.health,inca:incaMind().needs.health,mana:state.nicoMind?.mana,wait:nico.spellWait,element:nico.magic?.element,serial:gameFeelSerial,active,frames:window.healFrames||[],charge:window.healCharge||[],ledger:[state.wood,state.stone,state.food,state.meatDrops.length],savedFX:Object.keys(state).some(k=>/gamefeel|healEffect|healFX/i.test(k))};},
 move(who){const a=who==='inca'?incaActor:state,q=resolveSolidMovement(a.x,a.y,a.x+15,a.y);Object.assign(a,q);if(who==='inca')incaMind().position={x:a.x,y:a.y,room:null};return {x:a.x,y:a.y};},
 cancelInca(){incaActor.room='home';const draws=[];queueGameFeelImpacts(draws,()=>true);incaActor.room=null;return this.read()},
 stress(who){const a=who==='inca'?incaActor:state,before=JSON.stringify([state.health,incaMind().needs.health,state.nicoMind.mana]);for(let i=0;i<50;i++)gameFeelHealing(a);return {slots:gameFeelPool.length,active:gameFeelPool.filter(q=>q.end>performance.now()).length,unchanged:before===JSON.stringify([state.health,incaMind().needs.health,state.nicoMind.mana])};}
};
`+k)});});
await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.healQA,undefined,{timeout:120000});
const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
const who=width===390?'haigen':'inca';
const result=await p.evaluate(w=>{const start=healQA.setup(w),first=healQA.cast(),again=healQA.cast();return{start,first,again}},who);
console.log('CAST',width,JSON.stringify(result));assert.equal(result.first.result,true);assert.equal(result.first[who],68);assert.equal(result.first[who==='haigen'?'inca':'haigen'],100);assert.equal(result.first.mana,80);assert.equal(result.first.wait,18000);assert.equal(result.first.element,'heal');assert.equal(result.first.serial,result.start.serial+1);assert.equal(result.first.active.length,1);assert.equal(result.first.active[0].who,who);assert.equal(result.first.savedFX,false);assert.equal(result.again[who],68);assert.equal(result.again.mana,80);assert.equal(result.again.serial,result.first.serial);assert.deepEqual(result.first.ledger,result.start.ledger);
await p.waitForFunction(()=>healQA.read().frames.some(f=>f.f>.15&&f.f<.8),undefined,{timeout:5000});
const moved=await p.evaluate(w=>healQA.move(w),who);
await p.waitForFunction(m=>healQA.read().frames.some(f=>Math.hypot(f.x-m.x,f.y-m.y)<5),moved,{timeout:3000});
const shown=await p.evaluate(()=>healQA.read());assert.ok(shown.charge.some(t=>t<330));console.log('FOLLOW',width,moved,shown.frames.length,shown.charge.length);
if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'heal-'+width+'.png')});
await p.waitForFunction(()=>healQA.read().active.length===0,undefined,{timeout:5000});
const offscreen=await p.evaluate(w=>{const start=healQA.setup(w,true),cast=healQA.cast();return{start,cast}},who);assert.equal(offscreen.cast[who],68);assert.equal(offscreen.cast.mana,80);assert.equal(offscreen.cast.serial,offscreen.start.serial);assert.equal(offscreen.cast.active.length,0);
const stress=await p.evaluate(w=>{healQA.setup(w);return healQA.stress(w)},who);assert.deepEqual(stress,{slots:8,active:8,unchanged:true});
if(who==='inca'){const cancelled=await p.evaluate(()=>healQA.cancelInca());assert.equal(cancelled.active.length,0);}
const saveCast=await p.evaluate(w=>{healQA.setup(w);return healQA.cast()},who);assert.equal(saveCast[who],68);
await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.healQA,undefined,{timeout:120000});const restored=await p.evaluate(()=>healQA.read());assert.equal(restored[who],68);assert.equal(restored.active.length,0);assert.equal(restored.savedFX,false);
await p.emulateMedia({reducedMotion:'reduce'});const reduced=await p.evaluate(w=>{const start=healQA.setup(w),cast=healQA.cast();return{start,cast}},who);
assert.equal(reduced.cast[who],68);assert.equal(reduced.cast.mana,80);assert.equal(reduced.cast.serial,reduced.start.serial);assert.equal(reduced.cast.active.length,0);assert.deepEqual(errors,[]);
console.log('REDUCED / OFFSCREEN / POOL / RELOAD',width,JSON.stringify({offscreen,stress,restored,reduced}));console.log('PASS',width);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
