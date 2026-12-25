'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8790/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.equal(raw.split(mark).length,2);
  await r.fulfill({response,body:raw.replace(mark,`
  const jagerSavedAtBoot=state.jager?{...state.jager}:null;
  window.jagerQA={
   artReady:()=>jagerArt.complete&&jagerArt.naturalWidth===768,
   start(){
    pageSuspended=true;state.autonomy=false;state.daytime=53;state.campClearingDone=true;state.campTier=5;
    delete state.jager;Object.assign(brianActor,{x:1532,y:1932,ready:true,inside:false,path:[],wait:0});
    return {ready:jagerArt.naturalWidth,at:{x:brianActor.x,y:brianActor.y}};
   },
   move(){
    const a=brianActor;let max=0,total=0,steps=0,dry=true;
    for(let i=0;i<1800&&state.jager?.phase!=='bonded';i++){
     const q={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickBrian(50);tickJager(50);
     const d=dist(q,a);max=Math.max(max,d);total+=d;if(d>.01){steps++;dry&&=jagerLand(a.x,a.y);}
    }
    return {max,total,steps,dry,gap:dist(a,ruins),at:{x:a.x,y:a.y},dog:{...state.jager},watch:jagerStoneWatch,goal:jagerStoneGoal};
   },
   fight(){
    const a=brianActor,old={x:jager.x,y:jager.y};time+=2250;
    const hostile=regionalWildlife.find(x=>hostileWildlife(x)&&animalAlive(x));if(!hostile)throw Error('No valid hostile');
    const ally=beasts.find(x=>campAnimalAlly(x)&&animalAlive(x));if(!ally)throw Error('No valid ally');
    Object.assign(hostile,{x:jager.x,y:jager.y+17,windupMs:210,lungeMs:550,residentRepelledUntil:0});
    Object.assign(ally,{x:jager.x,y:jager.y-10,windupMs:47,lungeMs:71,residentRepelledUntil:0});
    cam.x=jager.x;cam.y=jager.y;cameraDetached=true;setCameraZoom(.9);for(const q of gameFeelPool)q.end=-Infinity;impactCameraPulse=null;const serial=gameFeelSerial,ledger=[state.health,state.rawMeat,state.meatDrops.length];
    tickJager(50);const guarded=jager.guardUntil>time,repelled=hostile.residentRepelledUntil>time;
    const physical=hostile.windupMs===0&&hostile.lungeMs===0,untouched=ally.windupMs===47&&ally.lungeMs===71;
    const slot=gameFeelPool.find(q=>q.material==='repel'&&q.end>performance.now()),fx={delta:gameFeelSerial-serial,at:slot?{x:slot.x,y:slot.y}:null,target:{x:hostile.x,y:hostile.y},pulse:!!impactCameraPulse,unchanged:ledger.every((v,i)=>v===[state.health,state.rawMeat,state.meatDrops.length][i])};
    const battleRow=jager.guardUntil>time?1:0;time+=10300;hostile.x+=1700;tickJager(50);
    const normal=jager.guardUntil<=time;save();
    return {guarded,repelled,physical,untouched,normal,battleRow,fx,old,now:{x:jager.x,y:jager.y},saved:{...state.jager}};
   },
   follow(){
    const origin={x:jager.x,y:jager.y},a=brianActor;let far=0,max=0,progress=0,dry=true;
    for(let i=0;i<170;i++){
     const prev={x:jager.x,y:jager.y};time+=50;state.residentClock+=50;tickBrian(50);tickJager(50);
     const d=dist(jager,prev);max=Math.max(max,d);progress+=d;
     if(i>25)far=Math.max(far,dist(jager,a));if(d>.01)dry&&=jagerLand(jager.x,jager.y);
    }
    save();return {far,max,progress,net:dist(origin,jager),dry,saved:{...state.jager}};
   },
   restore(){pageSuspended=true;return {incoming:jagerSavedAtBoot,current:{...state.jager}};},
   frame(){pageSuspended=true;cam.x=ruins.x;cam.y=ruins.y+100;draw();return true;}
  };
 `+mark)});
 });
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.jagerQA&&window.__haigenWorldReady,null,{timeout:65000});
 await p.waitForFunction(()=>window.jagerQA.artReady(),null,{timeout:30000});const init=await p.evaluate(()=>jagerQA.start());assert.equal(init.ready,768);
 const m=await p.evaluate(()=>jagerQA.move());console.log('STONE WALK',JSON.stringify(m));
 assert.equal(m.dog.phase,'bonded');assert.ok(m.max<8&&m.total>900&&m.steps>80&&m.dry&&m.gap<150);
 if(process.env.JAGER_SCREEN){await p.evaluate(()=>jagerQA.frame());await p.screenshot({path:process.env.JAGER_SCREEN});}
 const f=await p.evaluate(()=>jagerQA.fight());console.log('GUARD',JSON.stringify(f));assert.ok(f.guarded&&f.repelled&&f.physical&&f.untouched&&f.normal&&f.battleRow===1);assert.equal(f.fx.delta,1);assert.deepEqual(f.fx.at,f.fx.target);assert.equal(f.fx.pulse,false);assert.equal(f.fx.unchanged,true);
 const escort=await p.evaluate(()=>jagerQA.follow());console.log('ESCORT',JSON.stringify(escort));assert.ok(escort.progress>200&&escort.net>100&&escort.max<12&&escort.dry);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.jagerQA&&window.__haigenWorldReady);
 const v=await p.evaluate(()=>jagerQA.restore());assert.deepEqual(v.incoming,escort.saved);assert.equal(v.current.phase,'bonded');assert.deepEqual(errors,[]);
 console.log('PASS actual Brian walk, one saved Jager, threat-only reversible guard and reload');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
