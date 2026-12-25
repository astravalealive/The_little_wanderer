'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8980/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message)});
await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
const source=s.replace('function drawGameFeelCombat(p,f){','function drawGameFeelCombat(p,f){window.combatFrames??=[];if(window.combatFrames.length<200)window.combatFrames.push({f,incoming:p.incoming,heavy:p.heavy});');
await r.fulfill({response:res,body:source.replace(k,`
let combatTarget=null,combatSpot=null;
function combatDry(x,y){return !blockedBySolid(x,y,true)&&familyWadeDepth(x,y)===0}
function combatCamera(x,y){cam.x=x;cam.y=y;cameraDetached=false;chartSurvey=false;setCameraZoom(1)}
window.combatQA={
 read(){const t=combatTarget,a=haigenVisualAction;return {serial:gameFeelSerial,frames:window.combatFrames||[],slots:gameFeelPool.filter(q=>q.end>performance.now()&&q.material==='combat').map(q=>({incoming:q.incoming,heavy:q.heavy,ux:q.ux,uy:q.uy,x:q.x,y:q.y})),health:state.health,hp:t?animalHp(t):null,alive:t?animalAlive(t):null,drops:state.meatDrops.length,dead:t?state.defeatedWildlife[animalId(t)]||null:null,pose:a&&gameFeelHeldAction===a?[.49,.5,.55,.8,1].map(f=>gameFeelActionProgress(a,f)):null,knock:!!haigenKnock,savedFX:Object.keys(state).some(k=>/gamefeel|combatFX/i.test(k))};},
 prep(){close();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.resting=false;idleTime=0;state.daytime=55;state.campClearingDone=true;state.health=100;state.energy=100;state.hunger=100;state.poisonMs=0;state.lastHitAt=time;haigenKnock=null;for(const q of gameFeelPool)q.end=-Infinity;window.combatFrames=[];},
 setup(hp=4){
  this.prep();combatTarget=regionalWildlife.find(a=>a.type==='snake')||regionalWildlife.find(a=>hostileWildlife(a)&&wildlifeMeat[a.type]>0);if(!combatTarget)throw Error('No existing eligible wildlife');
  let spot;
  for(let y=1050;y<2400&&!spot;y+=80)for(let x=1800;x<3250&&!spot;x+=80){
   if(!combatDry(x,y)||!combatDry(x+53,y)||!Array.from({length:15},(_,i)=>combatDry(x-6*(i+1),y)).every(Boolean))continue;
   if([...beasts,...regionalWildlife].some(a=>a!==combatTarget&&animalAlive(a)&&dist(a,{x,y})<160))continue;
   if(dist({x,y},ruins)<220||campDistance(x,y)<450)continue;spot={x,y};
  }
  if(!spot)throw Error('No dry combat fixture');
  combatSpot=spot;Object.assign(state,spot);combatCamera(spot.x,spot.y);Object.assign(combatTarget,{x:spot.x+53,y:spot.y,homeX:spot.x+53,homeY:spot.y,pause:5000,mode:'patrol'});
  const id=animalId(combatTarget);delete state.defeatedWildlife[id];state.wildlifeHp[id]=hp;state.equipped='axe';state.tools.axe=1;playerMotion.dir='right';return {id,spot,...this.read()};
 },
 auto(){const b=this.setup();state.autonomy=true;autoDefenseNextAt=0;const first=autoDefendSelf(),after=this.read(),second=autoDefendSelf();state.autonomy=false;return {b,first,second,after,cooldown:autoDefenseNextAt-time};},
 reposition(){Object.assign(state,combatSpot);Object.assign(combatTarget,{x:combatSpot.x+53,y:combatSpot.y,pause:5000});},
 reject(){const s=gameFeelSerial,ally=beasts.find(campAnimalAlly);const dead=hurtAnimal(combatTarget,3),friendly=hurtAnimal(ally,3),allyHit=takeDamage(10,'ally',false,ally);return {dead,friendly,allyHit,delta:gameFeelSerial-s};},
 incoming(kind){
  this.prep();let point,source;
  if(kind==='wall'){const p=woodlandGuardPost;point={x:p.x,y:p.y+90};source={x:point.x,y:point.y+35};}
  else if(kind==='water'){
   outer:for(let i=0;i<100;i++){const t=i*Math.PI*2/100,dx=Math.cos(t),dy=Math.sin(t);
    for(let r=0.9;r<1.5;r+=.008){const q={x:pond.x+pond.rx*r*dx,y:pond.y+pond.ry*r*dy},d=Math.hypot(q.x-pond.x,q.y-pond.y),ux=(pond.x-q.x)/d,uy=(pond.y-q.y)/d;
     if(!combatDry(q.x,q.y)||onJetty(q.x,q.y))continue;
     let wetAt=0,clear=true;for(let j=1;j<=22;j++){const x=q.x+ux*j*4,y=q.y+uy*j*4;if(blockedBySolid(x,y,true)){clear=false;break;}if(familyWadeDepth(x,y)>.005){wetAt=j*4;break;}}
     if(clear&&wetAt>=8&&wetAt<75){point=q;source={x:q.x-ux*35,y:q.y-uy*35};break outer;}
    }
   }
  }else{point=combatSpot;source={x:point.x+35,y:point.y};}
  if(!point||!combatDry(point.x,point.y))throw Error('No safe '+kind+' recoil fixture');
  // Replay the prior endpoint-only wading resolver on the same coordinate,
  // without moving the live fixture. This demonstrates the original dry-to-wet regression.
  const dx=point.x-source.x,dy=point.y-source.y,d=Math.hypot(dx,dy)||1;let prev={...point},remaining=310,priorDepth=0;
  while(remaining>0){const step=Math.min(50,remaining),speed=.38*(.45+.55*remaining/310);prev=resolveSolidMovement(prev.x,prev.y,prev.x+dx/d*step*speed,prev.y+dy/d*step*speed,true);priorDepth=Math.max(priorDepth,familyWadeDepth(prev.x,prev.y));remaining-=step;}
  Object.assign(state,point);combatCamera(point.x,point.y);state.lastHitAt=time-2000;
  const before=this.read(),accepted=takeDamage(17,'A test contact',false,source),after=this.read(),rejected=takeDamage(17,'A test contact',false,source);
  let n=0,maxDepth=familyWadeDepth(state.x,state.y),solid=false,track=[{x:state.x,y:state.y}];while(haigenKnock&&n++<20){stepHaigenKnock(50);maxDepth=Math.max(maxDepth,familyWadeDepth(state.x,state.y));solid||=blockedBySolid(state.x,state.y,true);track.push({x:state.x,y:state.y});}
  return {kind,before,after,accepted,rejected,final:this.read(),distance:dist(point,state),maxDepth,priorDepth,solid,track};
 },
 stress(){const before=JSON.stringify([state.health,state.wildlifeHp,state.defeatedWildlife,state.meatDrops]);for(let i=0;i<50;i++)gameFeelCombat(state,combatTarget,false);return {slots:gameFeelPool.length,active:gameFeelPool.filter(q=>q.end>performance.now()).length,unchanged:before===JSON.stringify([state.health,state.wildlifeHp,state.defeatedWildlife,state.meatDrops])}},
 saved(id){return {dead:!!state.defeatedWildlife[id],drops:state.meatDrops.length,slots:gameFeelPool.filter(q=>q.end>performance.now()).length}}
};
`+k)});});
await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.combatQA,undefined,{timeout:120000});
const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
const init=await p.evaluate(()=>combatQA.setup());await p.locator('#useBtn').tap();const first=await p.evaluate(()=>combatQA.read());console.log('HIT',width,JSON.stringify({init,first}));assert.equal(first.hp,1);assert.equal(first.serial,init.serial+1);assert.equal(first.drops,init.drops);assert.ok(first.pose&&first.pose[0]===.49&&first.pose[1]===.5&&first.pose[2]===.5&&first.pose[3]>.5);assert.equal(first.slots[0].incoming,false);
await p.waitForFunction(()=>combatQA.read().frames.some(f=>f.f>.12&&f.f<.75),undefined,{timeout:5000});if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'combat-'+width+'.png')});await p.evaluate(()=>combatQA.reposition());await p.locator('#useBtn').tap();const killed=await p.evaluate(()=>combatQA.read());assert.equal(killed.alive,false);assert.equal(killed.drops,init.drops+1);assert.equal(killed.serial,first.serial+1);assert.equal(killed.slots.at(-1).heavy,true);assert.deepEqual(await p.evaluate(()=>combatQA.reject()),{dead:false,friendly:false,allyHit:false,delta:0});console.log('KILL',width,JSON.stringify(killed));
for(const kind of ['clear','wall','water']){const r=await p.evaluate(k=>combatQA.incoming(k),kind);console.log('RECOIL',width,JSON.stringify(r));assert.equal(r.accepted,true);assert.equal(r.rejected,false);assert.equal(r.after.health,83);assert.equal(r.final.health,83);assert.equal(r.after.serial,r.before.serial+1);assert.equal(r.final.serial,r.after.serial);assert.equal(r.final.knock,false);assert.equal(r.solid,false);assert.equal(r.maxDepth,0);if(kind==='clear')assert.ok(r.distance>60&&r.distance<115);else assert.ok(r.distance<75);if(kind==='water')assert.ok(r.priorDepth>.005,JSON.stringify(r));}
const auto=await p.evaluate(()=>combatQA.auto());assert.equal(auto.first,true);assert.equal(auto.second,false);assert.equal(auto.after.hp,1);assert.equal(auto.after.serial,auto.b.serial+1);assert.equal(auto.cooldown,1000);console.log('AUTO DEFENCE',width,JSON.stringify(auto));
const stress=await p.evaluate(()=>{combatQA.setup();return combatQA.stress()});assert.deepEqual(stress,{slots:8,active:8,unchanged:true});
await p.emulateMedia({reducedMotion:'reduce'});const reduced=await p.evaluate(()=>combatQA.setup());await p.locator('#useBtn').tap();const low=await p.evaluate(()=>combatQA.read());assert.equal(low.hp,1);assert.equal(low.serial,reduced.serial);assert.equal(low.slots.length,0);assert.equal(low.pose,null);const r=await p.evaluate(()=>combatQA.incoming('water'));assert.equal(r.after.health,83);assert.equal(r.after.serial,r.before.serial);assert.equal(r.maxDepth,0);
await p.emulateMedia({reducedMotion:'no-preference'});const last=await p.evaluate(()=>combatQA.setup(3));await p.locator('#useBtn').tap();const death=await p.evaluate(()=>combatQA.read());assert.equal(death.alive,false);assert.equal(death.drops,last.drops+1);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.combatQA,undefined,{timeout:120000});const saved=await p.evaluate(id=>combatQA.saved(id),last.id);assert.equal(saved.dead,true);assert.equal(saved.drops,death.drops);assert.equal(saved.slots,0);assert.deepEqual(errors,[]);console.log('REDUCED / SAVE',width,saved);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
