'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8955/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const fmt=r=>JSON.stringify(r);
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
    await r.fulfill({response,body:s.replace(mark,`
     window.mamButterflyQA={
      ready:()=>grandArt.rest.naturalWidth&&butterflySpeciesAtlas.naturalWidth&&grandparents.sites,
      run(){
       state.autonomy=false;state.daytime=55;state.weather.rain=0;time=25000;
       for(const b of [...beasts,...regionalWildlife])if(hostileWildlife(b))state.defeatedWildlife[animalId(b)]=Date.now();
       const a=grandBook.actors.nanny,r=grandparents.runtime.nanny;
       const p=grandparents.sites.nannySeat;
       Object.assign(a,p);Object.assign(r,{pose:'sit',hearth:null});Object.assign(state,{x:a.x+240,y:a.y+320});
       nannyGuard.move=null;nannyMealHorn=null;nannyShooUntil=0;
       Object.assign(cam,mamButterflyShoulder());cameraDetached=true;
       for(const zoom of [1.3,1.7,2,2.35]){
        cameraZoom=zoom;mamButterflyNext=0;tickMamButterfly();
        if(mamButterflyVisit)break;
       }
       if(!mamButterflyVisit)throw Error('No real offscreen butterfly was eligible near Mam');
       const startTime=time,visit=mamButterflyVisit,orig=ordinaryButterflyFlightPose(visit.c,time);
       const radius=[orig.x,orig.y];const initial=butterflyFlightPose(visit.c,time),initialOutside=mamButterflyOffscreen(initial);
       const before=woodlandButterflyHomes.length,data=[];let inAir=false,max=0,last=initial;
       for(let i=1;i<=60;i++){
        const now=time+visit.duration*i/60,q=butterflyFlightPose(visit.c,now);
        max=Math.max(max,dist(q,last));last=q;
        inAir||=!mamButterflyOffscreen(q,0)&&!q.perched;
        data.push(q);
       }
       const landed=data.at(-1),at=visit.at+visit.duration;
       const pan=butterflyFlightPose(visit.c,at-800);cam.x+=95;
       const panStill=butterflyFlightPose(visit.c,at-800);cam.x-=95;
       time=at+20;
       const draws=[];queueGrandparents(draws);
       const original=ctx.drawImage;let butterflyDraws=0;
       ctx.drawImage=function(im,...args){if(im===butterflySpeciesAtlas)butterflyDraws++;return original.call(this,im,...args);};
       try{drawWoodlandCritter(visit.c);draws.find(q=>q.y===a.y)?.draw();}finally{ctx.drawImage=original;}
       Object.assign(r,{pose:'walk'});
       tickMamButterfly();const left=butterflyFlightPose(visit.c,time);
       time+=4000;tickMamButterfly();
       const clean=butterflyFlightPose(visit.c,time),native=ordinaryButterflyFlightPose(visit.c,time);
       const n0=woodlandButterflyHomes.filter(c=>!butterflyGone(c)).length;
       const hidden=visit.c;hidden.hiddenUntil=time+15000;
       const temporaryStillCounts=woodlandButterflyHomes.filter(c=>!butterflyGone(c)).length===n0&&!butterflyCanLose(hidden);
       // Set a real frog on the edge of a real flower landing.
       let frogTarget=null;
       for(let i=0;i<52&&!frogTarget;i++){
        time+=233;
        frogTarget=woodlandButterflyHomes.find(c=>{
         if(!butterflyCanLose(c))return false;
         const p=ordinaryButterflyFlightPose(c,time);
         return p.perched;
        });
       }
       if(!frogTarget)throw Error('No real low flower-perched butterfly for frog fixture');
       const prey=ordinaryButterflyFlightPose(frogTarget,time),frog=frogs[0];
       Object.assign(frog,{x:prey.x,y:prey.y+12,habitat:'pond',hopUntil:0,hiddenUntil:0,nextButterflyMeal:0});
       for(const f of frogs.slice(1))f.nextButterflyMeal=time+60000;
       bluePet.ready=false;nextButterflyFood=0;nextButterflyImmigrant=time+60000;
       tickButterflyEcology();
       const frogAte=butterflyGone(frogTarget)&&frog.butterflySnap?.until>time;
       frog.nextButterflyMeal=time+60000;
       let catTarget=null,catAt;
       for(let i=0;i<60&&!catTarget;i++){
        time+=193;
        for(const c of woodlandButterflyHomes){
         if(!butterflyCanLose(c))continue;
         const q=ordinaryButterflyFlightPose(c,time);
         for(const dx of [12,-12]){
          const x=q.x+dx,y=q.y+25;
          if(blueClear(x,y)&&blueClear(q.x,y)){catTarget=c;catAt={x,y};break;}
         }
         if(catTarget)break;
        }
       }
       if(!catTarget)throw Error('No low dry butterfly for cat fixture');
       const meat=state.meatDrops.length;
       Object.assign(bluePet,catAt,{ready:true,prey:null,goal:null,action:null,sheltered:false,petUntil:0,nextButterflyCatch:0,hunger:55});
       nextButterflyFood=0;tickButterflyEcology();
       const catCaught=butterflyGone(catTarget)&&bluePet.action==='pounce'&&bluePet.catchItem?.kind==='butterfly';
       time+=500;tickBlue(50);
       const noMeat=state.meatDrops.length===meat,low=woodlandButterflyHomes.filter(c=>!butterflyGone(c)).length;
       state.daytime=71;cam.x=-400;cam.y=-400;nextButterflyFood=time+99999;
       const notReadyYet=restoreButterflySlot(frogTarget)===false;
       state.daytime=180+60;nextButterflyImmigrant=0;tickButterflyEcology();
       const one=woodlandButterflyHomes.filter(c=>!butterflyGone(c)).length;
       time+=7000;tickButterflyEcology();
       const full=woodlandButterflyHomes.filter(c=>!butterflyGone(c)).length;
       const shot=visit.c;shot.hiddenUntil=0;
       const locals=woodlandButterflyHomes.filter(c=>Math.hypot(c.homeX-shot.homeX,c.homeY-shot.homeY)<620);
       const reserve=Math.max(2,Math.ceil(locals.length*.65)),savedGaps={...butterflyVacancies()};
       for(const c of locals.filter(c=>c!==shot).slice(0,locals.length-reserve))butterflyVacancies(true)[butterflyHomeKey(c)]=state.daytime+20;
       const reserveHolds=!loseWoodlandButterfly(shot)&&!butterflyGone(shot);
       state.butterflyVacancies=savedGaps;
       // Resume with a recorded vacancy at the real off-screen habitat.
       // The earlier live predator tests already exercise creating vacancies;
       // this fixture can use the exact same position as the observed first flight.
       butterflyVacancies(true)[butterflyHomeKey(shot)]=state.daytime+17;
       const vacant=butterflyGone(shot);
       Object.assign(cam,mamButterflyShoulder());r.pose='sit';state.daytime=360+55;time=startTime;mamButterflyDay=-1;
       mamButterflyNext=0;tickMamButterfly();
       const immigrant=vacant&&mamButterflyVisit?.c===shot&&mamButterflyOffscreen(mamButterflyVisit.from)&&!butterflyGone(shot);
       const immigrantProbe={vacant,locals:locals.length,reserve,quiet:mamReadyForButterfly(),target:mamButterflyVisit?.c?.phase||null,phase:shot.phase,
        gone:butterflyGone(shot),outside:mamButterflyOffscreen(ordinaryButterflyFlightPose(shot,time)),eligible:butterflyVacancies()?.[butterflyHomeKey(shot)]??null};
       return {radius,initial,initialOutside,inAir,max,landed,anchor:visit.to,panStable:dist(pan,panStill)===0,butterflyDraws,
        leaveStart:dist(left,landed),ordinaryReturns:dist(clean,native)<.01,temporaryStillCounts,
        frogAte,catCaught,noMeat,n0,low,one,full,before,after:woodlandButterflyHomes.length,notReadyYet,reserveHolds,immigrant,immigrantProbe};
      }
     };
    `+mark)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.mamButterflyQA?.ready(),null,{timeout:60000});
   const v=await p.evaluate(()=>window.mamButterflyQA.run());
   console.log(width,fmt(v));
   assert.ok(v.initialOutside&&v.inAir&&v.max<30&&v.panStable,fmt(v));
   assert.deepEqual([v.initial.x,v.initial.y],v.radius);
   assert.equal(v.landed.perched,true);
   assert.deepEqual([v.landed.x,v.landed.y],[v.anchor.x,v.anchor.y]);
   assert.equal(v.butterflyDraws,1,'shoulder visitor drawn exactly once, over seated Mam');
   assert.equal(v.leaveStart,0);
   assert.ok(v.ordinaryReturns&&v.temporaryStillCounts&&v.frogAte&&v.catCaught&&v.noMeat&&v.notReadyYet&&v.reserveHolds&&v.immigrant,fmt(v));
   assert.deepEqual([v.low,v.one,v.full,v.after],[v.n0-2,v.n0-1,v.n0,v.before]);
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
