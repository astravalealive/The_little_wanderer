'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8980/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 const source=s.replace('const t=nikoFrostDrawNow-nikoFrost.born-210-p.i*102;','const t=nikoFrostDrawNow-nikoFrost.born-210-p.i*102; if(t>=0&&t<1350){window.frostFrames??=[];if(window.frostFrames.length<300)window.frostFrames.push({i:p.i,t});}');
 await r.fulfill({response:res,body:source.replace(k,`
 let frostThreat=null;
 window.frostQA={
  setup(hp=7){
   close();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.resting=false;idleTime=0;state.daytime=60;state.health=100;incaMind().needs.health=100;
   frostThreat=regionalWildlife.find(a=>hostileWildlife(a)&&wildlifeMeat[a.kind||a.type]>0)||regionalWildlife.find(hostileWildlife);if(!frostThreat)throw Error('No existing hostile creature');
   let fixture;
   for(let y=1050;y<2600&&!fixture;y+=64)for(let x=2100;x<3600&&!fixture;x+=64){
    if(!nicoGround(x,y)||!nicoGround(x+135,y)||!autoStand(x+75,y+65))continue;
    if(!Array.from({length:16},(_,i)=>8*(i+1)).every(d=>[-8,0,8].every(v=>nikoFrostGround(x+d,y+v))))continue;
    fixture={x,y};
   }if(!fixture)throw Error('No clear real dry fixture');
   Object.assign(nico,{...fixture,ready:true,action:'idle',elapsed:0,spellWait:0,thinkWait:5000,goal:null,route:[],search:null});
   state.x=cam.x=fixture.x+75;state.y=cam.y=fixture.y+65;cameraDetached=false;chartSurvey=false;setCameraZoom(1);
   Object.assign(frostThreat,{x:fixture.x+135,y:fixture.y,homeX:fixture.x+135,homeY:fixture.y,mode:'patrol'});const id=animalId(frostThreat);
   delete state.defeatedWildlife[id];state.wildlifeHp[id]=hp;
   state.nicoMind??={mana:100,moths:{},thought:'Exploring'};state.nicoMind.mana=100;
   window.frostFrames=[];return {id,fixture,kind:frostThreat.kind||frostThreat.type,dropAmount:wildlifeMeat[frostThreat.kind||frostThreat.type]||0,drops:state.meatDrops.length};
  },
  cast(){const result=nicoThink(0);return {result,element:nico.magic?.element,colour:nico.magic?.color,mana:state.nicoMind.mana,wait:nico.spellWait,hp:animalHp(frostThreat),alive:animalAlive(frostThreat),drops:state.meatDrops.length,points:nikoFrost.points.slice(0,nikoFrost.count).map(q=>({i:q.i,x:q.x,y:q.y,clear:nikoFrostGround(q.x,q.y)})),savedFX:Object.keys(state).some(k=>/frost|elemental/i.test(k)&&/fx|effect/i.test(k))};},
  read(){return {frames:window.frostFrames||[],count:nikoFrost.count,mana:state.nicoMind?.mana,id:frostThreat&&animalId(frostThreat),hp:frostThreat&&animalHp(frostThreat),wait:nico.spellWait,deaths:state.defeatedWildlife,drops:state.meatDrops.length};},
  heal(){state.health=50;nico.spellWait=0;state.nicoMind.mana=100;const r=nicoThink(0);return {result:r,hp:state.health,mana:state.nicoMind.mana,element:nico.magic?.element,colour:nico.magic?.color};},
  blocked(){const g=guardDoorFeet();return {guard:g? !nikoFrostGround(g.x,g.y):null,water:!nikoFrostGround(pond.x,pond.y)};},
  blockedRoute(){const g=guardDoorFeet();if(!g)throw Error('No guard entrance');const prev={x:nico.x,y:nico.y};Object.assign(nico,{x:g.x,y:g.y+75});startNikoFrost({x:g.x,y:g.y-65});const points=nikoFrost.points.slice(0,nikoFrost.count).map(q=>({y:q.y,clear:nikoFrostGround(q.x,q.y)}));Object.assign(nico,prev);nikoFrost.count=0;return {door:g.y,points};}
 };`+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostQA,undefined,{timeout:120000});
 const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
 const initial=await p.evaluate(()=>{const init=frostQA.setup();const cast=frostQA.cast();const second=frostQA.cast();return {init,cast,second,blocked:frostQA.blocked()}});console.log('CAST',width,JSON.stringify(initial));const c=initial.cast;
 assert.equal(c.result,true);assert.equal(c.element,'frost');assert.equal(c.mana,72);assert.equal(c.wait,18000);assert.equal(c.hp,4);assert.equal(c.drops,initial.init.drops);assert.equal(c.alive,true);assert.equal(c.savedFX,false);assert.ok(c.points.length>=3&&c.points.length<=5&&c.points.every(q=>q.clear));assert.equal(initial.second.hp,4);assert.equal(initial.second.mana,72);assert.equal(initial.blocked.water,true);assert.equal(initial.blocked.guard,true);
 await p.waitForFunction(()=>frostQA.read().frames.some(f=>f.i>=2&&f.t>=100&&f.t<430),undefined,{timeout:5000});
 if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'frost-'+width+'.png')});
 await p.waitForFunction(()=>frostQA.read().count===0,undefined,{timeout:6000});
 const visible=await p.evaluate(()=>frostQA.read());assert.ok(visible.frames.some(f=>f.t>=430&&f.t<660));assert.ok(visible.frames.some(f=>f.t>=660));console.log('PHASES',width,visible.frames.length,Math.max(...visible.frames.map(f=>f.i)));
 const route=await p.evaluate(()=>frostQA.blockedRoute());assert.ok(route.points.length<5&&route.points.every(q=>q.clear&&q.y>route.door+28));console.log('BLOCKED ROUTE',width,JSON.stringify(route));
 const kill=await p.evaluate(()=>{const init=frostQA.setup(3);const cast=frostQA.cast();return {init,cast,after:frostQA.cast()}});assert.equal(kill.cast.alive,false);assert.equal(kill.cast.mana,72);assert.equal(kill.cast.drops,kill.init.drops+(kill.init.dropAmount>0?1:0));assert.equal(kill.after.drops,kill.cast.drops);console.log('KILL',width,JSON.stringify(kill));
 const savedId=kill.init.id;await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.frostQA,undefined,{timeout:120000});
 const saved=await p.evaluate(()=>frostQA.read());assert.equal(saved.count,0);assert.ok(saved.deaths[savedId]);assert.equal(saved.drops,kill.cast.drops);
 await p.emulateMedia({reducedMotion:'reduce'});const reduced=await p.evaluate(()=>{frostQA.setup();return frostQA.cast()});assert.equal(reduced.points.length,0);assert.equal(reduced.hp,4);assert.equal(reduced.mana,72);
 const heal=await p.evaluate(()=>frostQA.heal());assert.deepEqual(heal,{result:true,hp:68,mana:80,element:undefined,colour:'#8ee9ad'});assert.deepEqual(errors,[]);console.log('REDUCED / HEAL / RELOAD',width,JSON.stringify({reduced,heal,savedCount:saved.count}));await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
