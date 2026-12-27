'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8988/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const wk=process.env.BROWSER==='webkit';
 const browser=await (wk?webkit:chromium).launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:wk?{}:{channel:'chrome'}),...(wk?{}:{args:['--no-sandbox']})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),marker=' window.__v127Bridge={';assert.equal(source.split(marker).length,2);
   const init='b.x=p.x;b.y=p.y;b.companionReady=true;wolfFangSave.x=p.x;wolfFangSave.y=p.y;';
   assert.equal(source.split(init).length,2);
   const hook=`
    window.wolfRoutineQA={
     ready(){return !!window.wolfRoutineLoaded&&wolfFangGuardianReady;},
     initial(){return window.wolfRoutineLoaded;},
     observe(){
      state.autonomy=false;state.daytime=362*180+58;Object.assign(state,{x:1333,y:1803});
      Object.assign(cam,{x:2100,y:468});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();
      const w=beasts.find(isWolfFang),post=wolfFangStonePost();Object.assign(w,post,{guardRoutine:null,guardTarget:null,cooldown:0});
      return post;
     },
     observed(start){const w=beasts.find(isWolfFang);return dist(w,start)>37&&w.mode==='patrol'&&wolfFangGuardianFrame(w).pose==='walk';},
     run(){
      pageSuspended=true;state.autonomy=false;
      const w=beasts.find(isWolfFang),post=wolfFangStonePost();
      const status=()=>({x:w.x,y:w.y,mode:w.mode,pose:wolfFangGuardianFrame(w).pose,loop:w.guardRoutine?.leg,rest:w.guardRoutine?.rest?.fire?'fire':w.guardRoutine?.rest?'stone':null});
      const clean=()=>{Object.assign(w,post,{guardRoutine:null,guardTarget:null,guardStrikeAt:undefined,guardMealMs:0,guardScanAt:0,cooldown:0,route:[],routeGoal:null});};
      let walked=0,maxStep=0,minDry=true;
      const step=()=>{
       const old={x:w.x,y:w.y};time+=50;w.anim+=50;w.cooldown=Math.max(0,w.cooldown-50);
       updateWolfFang(w,50);
       const d=dist(w,old);walked+=d;maxStep=Math.max(maxStep,d);
       if(d>.01)minDry&&=wolfFangLand(w.x,w.y);
      };
      const until=(condition,limit)=>{for(let i=0;i<limit;i++){step();if(condition())return i+1;}return 0;};
      const locations=[],marks=new Set();let lastMarkTime=-Infinity,spaced=true,fromWalk=true,dryMarks=true,deferred=true;
      let rendered=false,maxCurrent=0;
      rebirthFootContacts.length=0;state.daytime=58;clean();
      const inspectTracks=()=>{
       const active=rebirthFootContacts.filter(p=>p.wolfFangTrace);
       maxCurrent=Math.max(maxCurrent,active.filter(p=>time>=p.born).length);
       const fresh=active.filter(p=>!marks.has(p));
       if(fresh.length){
        spaced&&=fresh.length===2&&time-lastMarkTime>=6800;
        fromWalk&&=w.mode==='patrol'&&fresh.every(p=>dist(p,w)<18);
        dryMarks&&=fresh.every(p=>wolfFangClearStation(p.x,p.y)&&dist(p,ruins)<255);
        deferred&&=fresh.every(p=>Math.abs(p.born-time-3400)<.000001);lastMarkTime=time;
        fresh.forEach(p=>marks.add(p));
       }
       const there=active.find(p=>time-p.born>=100&&time-p.born<rebirthDampLife&&dist(w,p)>55);
       if(!rendered&&there){
        Object.assign(cam,{x:there.x,y:there.y});cameraZoom=1;cameraDetached=true;
        const px=Math.floor(gameCanvas.width/2)-12,py=Math.floor(gameCanvas.height/2)-12;
        draw();const a=ctx.getImageData(px,py,24,24).data;
        const trace=rebirthFootContacts.splice(rebirthFootContacts.indexOf(there),1)[0];
        draw();const b=ctx.getImageData(px,py,24,24).data;rebirthFootContacts.push(trace);
        rendered=a.some((v,i)=>v!==b[i]);
       }
       stepRebirthFootContacts(time);
      };
      for(let i=0;i<1320;i++){
       step();inspectTracks();if(i%52===0&&w.mode==='watching')locations.push(status());
      }
      const keys=new Set(locations.map(o=>Math.round(o.x/25)+','+Math.round(o.y/25)));
      const daily={walked,maxStep,minDry,locations,unique:keys.size,within:locations.every(p=>dist(p,ruins)<285),wake:status()};
      const trail={count:marks.size,spaced,fromWalk,dryMarks,deferred,maxCurrent,rendered};
      state.daytime=133;clean();
      const ticks=until(()=>w.mode==='sleeping',620),stone=status(),bedProof=stone.y>ruins.y+65&&Math.abs(stone.x-ruins.x)>74;
      const target=[[-33,0],[33,0],[0,37],[0,-35]].map(([x,y])=>({x:w.x+x,y:w.y+y})).find(p=>wolfFangLand(p.x,p.y)&&dist(p,ruins)<=220);
      if(!target)throw Error('No dry threat next to the stone bed');
      const resident={...target,type:'visitor',id:913700,windupMs:5,lungeMs:0};
      regionalWildlife.push(resident);w.guardScanAt=0;step();regionalWildlife.pop();
      const leavesVisitorsAlone=w.mode==='sleeping'&&!resident.residentRepelledUntil;
      const hostile={...target,type:'wolf',id:913701,windupMs:50,lungeMs:30};
      regionalWildlife.push(hostile);w.guardScanAt=0;step();regionalWildlife.pop();
      const awake=w.mode==='confronting'&&wolfFangGuardianFrame(w).pose==='strike'&&hostile.residentRepelledUntil>time&&hostile.windupMs===0&&hostile.lungeMs===0;
      const fire=campsiteFire()||{kind:'campfire',...firstFire};
      if(!state.structures.includes(fire))state.structures.push(fire);
      fire.lit=true;fire.fuel=10;
      state.daytime=180+133;clean();
      const fireStart={x:w.x,y:w.y};const preceding=walked;
      const fireTicks=until(()=>w.mode==='sleeping'&&!!w.guardRoutine?.rest,950);
      const warm=status(),byFire=dist(w,fire),warmWalk=walked-preceding;
      fire.lit=false;
      const stillGuarding=dist(w,ruins)<=255;state.daytime=58;const wakeAtDawn=until(()=>w.mode!=='sleeping',4);const back=until(()=>dist(w,post)<20,1400);
      const returned=status();const saved={x:w.x,y:w.y};save();
      time+=16000;stepRebirthFootContacts(time);trail.expired=!rebirthFootContacts.some(p=>p.wolfFangTrace);
      return {daily,trail,ticks,stone,bedProof,leavesVisitorsAlone,awake,fire:{fireTicks,byFire,warmWalk,warm,stillGuarding,wakeAtDawn,back,returned,start:fireStart},minDry,maxStep,saved,count:beasts.filter(isWolfFang).length};
     }
    };
   `;
   await r.fulfill({response,body:source.replace(init,init+'window.wolfRoutineLoaded={x:b.x,y:b.y};').replace(marker,hook+marker)});
  });
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.wolfRoutineQA?.ready(),null,{timeout:65000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const start=await page.evaluate(()=>wolfRoutineQA.observe());
  await page.waitForFunction(p=>wolfRoutineQA.observed(p),start,{timeout:23000});
  const data=await page.evaluate(()=>wolfRoutineQA.run());
  console.log(width,JSON.stringify(data));
  assert.ok(data.daily.unique>=3&&data.daily.walked>=400&&data.daily.within&&data.minDry&&data.maxStep<=10.01,JSON.stringify(data.daily));
  assert.ok(data.ticks&&data.stone.mode==='sleeping'&&data.stone.rest==='stone'&&data.bedProof&&data.leavesVisitorsAlone&&data.awake);
  assert.ok(data.fire.fireTicks&&data.fire.warm.rest==='stone'&&data.fire.warm.pose==='sleep'&&data.fire.stillGuarding&&data.fire.wakeAtDawn&&data.fire.warmWalk<400,JSON.stringify(data.fire));
  assert.equal(data.count,1);
  assert.ok(data.trail.count>=4&&data.trail.count<=20&&data.trail.maxCurrent<=4,JSON.stringify(data.trail));
  for(const key of ['spaced','fromWalk','dryMarks','deferred','rendered','expired'])assert.equal(data.trail[key],true,key+': '+JSON.stringify(data.trail));
  await page.reload({waitUntil:'domcontentloaded'});await ready();assert.deepEqual(await page.evaluate(()=>wolfRoutineQA.initial()),data.saved);
  assert.deepEqual(errors,[]);
  console.log('PASS Wolf Fang patrol and chosen Stone/fire beds, no teleport, safe reload',width,height);
  await page.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});

