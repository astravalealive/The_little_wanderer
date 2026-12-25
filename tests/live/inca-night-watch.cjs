'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8885/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(src.split(mark).length,2);
   await r.fulfill({response,body:src.replace("if(!$('overlay').classList.contains('open')){const t=measure","if(sessionStorage.getItem('watchQA.reload')!=='1'&&!$('overlay').classList.contains('open')){const t=measure").replace(mark,`
    window.watchQA={
     setup(energy=92,resting=true){
      pageSuspended=true;state.daytime=434*180+104;time=32000;
      Object.assign(state,{resting,autonomy:false,food:12,playerInstruction:null,divineGoals:{},skiffAtSea:false,raftAfloat:false});
      controlledSibling='haigen';homeInside=false;incaStudy=null;incaMindRestored=true;
      for(const id of ['nanny','kev'])grandparents.runtime[id].pose='idle';
      incaNightWatch=null;incaNightWatchDay=-1;delete incaMind().nightWatchDuty;delete incaMind().lastNightWatchDay;
      const opts=(center,rad)=>Array.from({length:24},(_,i)=>({x:center.x+Math.cos(i*Math.PI/12)*rad,y:center.y+Math.sin(i*Math.PI/12)*rad}));
      const h=opts(firstFire,145).find(s=>autoStand(s.x,s.y)&&!campDanger(s.x,s.y)&&
       opts(s,130).some(q=>incaLand(q.x,q.y)&&!campDanger(q.x,q.y)&&incaWatchLine(s,q)));
      if(!h)throw new Error('No clear night camp');
      const a=opts(h,130).find(q=>incaLand(q.x,q.y)&&!campDanger(q.x,q.y)&&incaWatchLine(h,q));
      Object.assign(state,h);Object.assign(incaActor,a,{ready:true,activity:null,room:null,napping:false,nightRest:false,wait:0,foodPause:0,bedTravel:0});
      Object.assign(incaMind().needs,{energy,health:100,hunger:93});Object.assign(cam,{x:(a.x+h.x)/2,y:(a.y+h.y)/2});cameraDetached=true;
      return this.snapshot();
     },
     snapshot(){
      const a=incaActor;
      return {x:a.x,y:a.y,dir:a.dir,watch:!!incaNightWatch,active:!a.room&&!a.napping&&!a.nightRest,
       sleeping:!!a.room||!!a.napping||!!a.nightRest,served:incaNightWatch?.legs||0,resting:state.resting,thought:incaMind().thought,
       day:incaMind().lastNightWatchDay??null,duty:incaMind().nightWatchDuty?JSON.parse(JSON.stringify(incaMind().nightWatchDuty)):null,clock:state.residentClock,position:incaMind().position,
       memories:incaMind().memories.filter(m=>m.kind==='night-watch').length,energy:incaMind().needs.energy,dry:incaLand(a.x,a.y),warned:!!incaNightWatch?.from};
     },
     tick(n){
      let distance=0,max=0,dry=true;
      for(let i=0;i<n;i++){const q={x:incaActor.x,y:incaActor.y};time+=50;state.residentClock+=50;tickInca(50);
       if(!incaActor.room){const step=dist(q,incaActor);distance+=step;max=Math.max(max,step);dry&&=incaLand(incaActor.x,incaActor.y);}
      }
      return {...this.snapshot(),distance,max,dry};
     },
     scare(ally=false,hidden=false){
      const a=incaActor;
      const b=Array.from({length:24},(_,i)=>({type:'wolf',id:9964152,x:a.x+Math.cos(i*Math.PI/12)*94,y:a.y+Math.sin(i*Math.PI/12)*94,campAlly:ally}))
       .find(b=>{
        if(dist(state,b)>205)return false;
        const p={x:a.x,y:a.y,dir:trollFacing(b.x-a.x,b.y-a.y)};
        return woodlandSightFrom(p,{night:180}).sees(b);
       });
      if(!b)throw Error('No real night line of sight');
      a.dir=hidden?trollFacing(a.x-b.x,a.y-b.y):trollFacing(b.x-a.x,b.y-a.y);
      regionalWildlife.push(b);
      try{const before=dist(a,b),alarm=this.tick(1),after=this.tick(hidden?1:15);return {alarm,after,away:dist(a,b)-before};}
      finally{regionalWildlife.pop();}
     },
     tired(){incaMind().needs.energy=25;return this.tick(740);},
     control(){controlledSibling='inca';keys.d=true;try{return this.tick(10);}finally{keys.d=false;}},
     persist(){sessionStorage.setItem('watchQA.reload','1');if(!writeGameSave(true))throw Error(window.__haigenLastSaveError);return this.snapshot();},
     resume(resting=true){
      pageSuspended=true;sessionStorage.removeItem('watchQA.reload');
      // Haigen deliberately wakes during the existing save migration. A new
      // rest command can leave the same night-watch eligible; no fictional
      // sleeper is persisted. Other fixture activity remains neutral.
      state.resting=resting;controlledSibling='haigen';state.autonomy=false;
      for(const id of ['nanny','kev'])grandparents.runtime[id].pose='idle';
      return this.tick(1);
     },
     again(){controlledSibling='haigen';state.resting=true;return this.tick(1);},
     next(){state.daytime+=180;incaMind().needs.energy=92;return this.tick(1);},
     expire(){state.residentClock=incaMind().nightWatchDuty.until;return this.tick(1);},
     badDuty(){
      const m=incaMind();incaNightWatch=null;incaNightWatchDay=-1;
      m.nightWatchDuty.legs=99;return this.tick(1);
     },
     noSleepers(){
      incaNightWatch=null;incaNightWatchDay=-1;state.resting=false;
      return this.tick(1);
     },
     render(){draw();}
    };
   `+mark)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.watchQA,null,{timeout:65000});
  await p.evaluate(()=>watchQA.setup());
  const walks=await p.evaluate(()=>watchQA.tick(100));
  assert.ok(walks.watch&&walks.resting&&walks.active&&walks.distance>120&&walks.dry&&walks.max<8,JSON.stringify(walks));
  assert.match(walks.thought,/quiet round/);
  if(process.env.WATCH_OUT){
   await p.evaluate(()=>watchQA.render());await p.screenshot({path:process.env.WATCH_OUT+'/watch-'+width+'.png'});
  }
  const saved=await p.evaluate(()=>{watchQA.tick(1);return watchQA.persist()});
  assert.ok(saved.duty&&saved.day===434&&saved.duty.day===434&&saved.duty.until>saved.clock&&saved.duty.legs>0&&saved.duty.legs<4&&saved.duty.goal,JSON.stringify(saved));
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.watchQA,null,{timeout:65000});
  const reloaded=await p.evaluate(()=>watchQA.snapshot());
  assert.deepEqual(reloaded.duty,saved.duty);assert.equal(reloaded.day,saved.day);
  assert.deepEqual(reloaded.position,saved.position);
  const resumed=await p.evaluate(()=>watchQA.resume());
  console.log('RESUME',width,JSON.stringify({day:saved.day,deadline:saved.duty.until,legs:saved.duty.legs,step:Math.hypot(resumed.x-saved.position.x,resumed.y-saved.position.y),goal:resumed.duty?.goal}));
  assert.ok(resumed.watch&&resumed.dry&&Math.hypot(resumed.x-saved.position.x,resumed.y-saved.position.y)<8&&resumed.duty.until===saved.duty.until&&resumed.duty.legs===saved.duty.legs,JSON.stringify(resumed));
  assert.deepEqual(resumed.duty.goal,saved.duty.goal);
  const control=await p.evaluate(()=>watchQA.control());
  assert.equal(control.watch,false);assert.ok(control.distance>4&&control.active,JSON.stringify(control));
  assert.equal(control.duty,null);assert.equal(control.day,saved.day);
  const sameNight=await p.evaluate(()=>watchQA.again());assert.equal(sameNight.watch,false);
  await p.evaluate(()=>watchQA.persist());
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.watchQA,null,{timeout:65000});
  assert.equal((await p.evaluate(()=>watchQA.resume())).watch,false);
  const nextNight=await p.evaluate(()=>watchQA.next());assert.ok(nextNight.watch&&nextNight.day===435,JSON.stringify(nextNight));
  await p.evaluate(()=>{watchQA.setup();watchQA.tick(100);});
  const expired=await p.evaluate(()=>watchQA.expire());assert.equal(expired.watch,false);assert.equal(expired.duty,null);assert.equal(expired.day,434);
  assert.ok(expired.memories>saved.memories);
  await p.evaluate(()=>{watchQA.setup();watchQA.tick(45);});
  const malformed=await p.evaluate(()=>watchQA.badDuty());assert.equal(malformed.watch,false);assert.equal(malformed.duty,null);
  assert.equal(malformed.day,434);
  await p.evaluate(()=>{watchQA.setup();watchQA.tick(45);});
  const noSleepers=await p.evaluate(()=>watchQA.noSleepers());assert.equal(noSleepers.watch,false);assert.equal(noSleepers.duty,null);
  assert.equal(noSleepers.day,434);
  await p.evaluate(()=>{watchQA.setup();watchQA.tick(45);});
  const tired=await p.evaluate(()=>watchQA.tired());
  assert.equal(tired.watch,false);assert.ok(tired.sleeping,JSON.stringify(tired));
  await p.evaluate(()=>{watchQA.setup();watchQA.tick(45);});
  const ally=await p.evaluate(()=>watchQA.scare(true));
  assert.ok(ally.alarm.resting&&!ally.alarm.warned);
  await p.evaluate(()=>{watchQA.setup();watchQA.tick(45);});
  const hidden=await p.evaluate(()=>watchQA.scare(false,true));
  assert.ok(hidden.alarm.resting&&!hidden.alarm.warned,JSON.stringify(hidden));
  await p.evaluate(()=>{watchQA.setup();watchQA.tick(45);});
  const hazard=await p.evaluate(()=>watchQA.scare());
  assert.ok(hazard.alarm.warned&&!hazard.alarm.resting&&hazard.alarm.distance===0,JSON.stringify(hazard));
  assert.ok(hazard.away>30&&hazard.after.dry,JSON.stringify(hazard));assert.match(hazard.alarm.thought,/I saw a wolf/);
  await p.evaluate(()=>watchQA.setup(96,false));
  assert.equal((await p.evaluate(()=>watchQA.tick(1))).watch,false);
  assert.deepEqual(errors,[]);
  console.log('Inca night watch:',width,height,JSON.stringify({walked:walks.distance,manual:control.distance,bed:tired.sleeping,alert:hazard.alarm.thought,retreated:hazard.away}));
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
