'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8988/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const saveKey='wandererV127PreviewSave';
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async req=>{
    const response=await req.fetch(),source=await response.text(),marker=' window.__v127Bridge={';
    assert.equal(source.split(marker).length,2);
    await req.fulfill({response,body:source.replace(marker,`
     window.saplingQA={
      quiet(){
       pageSuspended=true;controlledSibling='haigen';state.daytime=36;state.autonomy=false;
       state.campClearingDone=true;state.food=22;state.familyAmyMeet={};
       state.weather.rain=0;
       for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast))beast.residentRepelledUntil=time+600000;
       incaMindRestored=true;incaStudy=null;incaStudyNext=time+60000;
       const a=incaActor,m=incaMind();
       Object.assign(a,{ready:true,room:null,wait:0,foodPause:0,napping:false,nightRest:false,activity:null,route:null,target:null,petSearchAge:0});
       Object.assign(m.needs,{hunger:94,energy:96,health:98});
       Object.assign(residentBook.actors.amy.needs,{food:90,energy:94,health:96});
       Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,holdUntil:0,completes:0});
      },
      clock(){time+=50;state.residentClock+=50;},
      ready(){
       this.quiet();
       const home=amyHome(),a=amyActor;
       Object.assign(a,home,{ready:true,room:null,wait:0});state.amyLodging.position={x:a.x,y:a.y};
       const trees=objects.filter(o=>o.type==='tree'&&dist(o,cottage)<892&&!campsiteProtected(o)&&canPlaceScenery(o))
        .sort((p,q)=>dist(p,home)-dist(q,home));
       let tree,start;const samples={all:trees.length,stands:0,goals:0,direct:0};
       for(const look of trees){
        state.removed=[look.id];state.harvestedAt[look.id]=Date.now()-7200000;
        if(campDanger(look.x,look.y))continue;
        for(const r of [210,175,130]){
         for(let i=0;i<16;i++){
          const q={x:look.x+r*Math.cos(i*Math.PI/8),y:look.y+r*Math.sin(i*Math.PI/8)};
          if(dist(q,cottage)>875||!amyCanStand(q.x,q.y)||campDanger(q.x,q.y))continue;samples.stands++;
          const goal=amyWorkTarget(q,'tend');if(goal)samples.goals++;
          if(goal?.resource===look&&amyDryLine(q,goal)){tree=look;start=q;break;}
         }
         if(start)break;
        }
        if(start)break;
       }
       if(!tree)throw Error('No reachable real regrowth patch '+JSON.stringify(samples));
       Object.assign(a,start);this.reportPoint=start;state.amyLodging.position={...start};
       Object.assign(incaActor,{x:start.x+370,y:start.y});
       state.amyLodging.berries=6;grandparents.meal.m.phase="cooking";
       delete residentLoreRuns.amy;residentLoreBackoff.amy=state.residentClock+60000;
       let travel=0,first=null;
       for(let i=0;i<400;i++){
        const old={x:a.x,y:a.y};
        this.clock();tickAmy(50);first??=amyTrip.action;travel+=dist(old,a);
        if(state.amyLodging.saplingVisit)break;
       }
       return {tree:tree.id,travel,first,waiting:state.amyLodging.saplingVisit?.phase};
      },
      offer(){
       const a=incaActor,m=incaMind(),n=m.needs,amy=amyActor;
       const before=state.amyLodging.saplingVisit?.phase;
       this.clock();saplingProbeAt=0;
       const remote=incaSaplingVisit(50,a,m,n);
       Object.assign(amy,this.reportPoint);
       Object.assign(a,{x:amy.x,y:amy.y,route:null});
       n.hunger=33;this.clock();saplingProbeAt=0;
       const hungry=incaSaplingVisit(50,a,m,n);
       n.hunger=94;controlledSibling='inca';this.clock();saplingProbeAt=0;
       const manual=incaSaplingVisit(50,a,m,n);
       controlledSibling='haigen';saplingProbeAt=0;this.clock();
       tickInca(50);const at=state.amyLodging.saplingVisit?.phase==="checking";
       if(!at){
        const job=state.amyLodging.saplingVisit,tree=objects.find(t=>t.id===job.tree),point=kevGroundApproach(a,tree,incaLand);
        throw Error(JSON.stringify({phase:job.phase,entered:companionOutside(),meet:amyConversationReach('inca',76,false),action:amyTrip.action,dist:dist(a,tree),distCamp:dist(a,cottage),wait:a.wait,food:a.foodPause,pet:a.petSearchAge,
         standing:[a.x,a.y,amyCanStand(a.x,a.y)],resolve:!!point,dry:point&&amyDryLine(a,point),path:point&&amyPathTo(a,point).length,study:!!incaStudy,night:nightStrength(),cut:state.harvestedAt[tree.id],job,orders:state.teamOrders,needs:n}));
       }
       return {before,remote,hungry,manual,at,phase:state.amyLodging.saplingVisit?.phase,note:incaMind().memories.at(-1)?.thought};
      },
      walkAndReport(grown){
       const a=incaActor,m=incaMind(),n=m.needs,amy=amyActor,job=state.amyLodging.saplingVisit;
       if(grown){state.removed=state.removed.filter(id=>id!==job.tree);delete state.harvestedAt[job.tree];}
       // Amy comes back to her bench as in her normal routine, so the scout must return.
       Object.assign(amy,this.reportPoint);
       let travel=0,back=0,steps=0,dry=true,noRemoteReport=true;
       for(let i=0;i<520&&job.phase!=='done';i++){
        const old={x:a.x,y:a.y},phase=job.phase,d=dist(a,amy);
        this.clock();tickInca(50);const delta=dist(old,a);
        if(phase==='checking')travel+=delta;if(phase==='reporting')back+=delta;
        if(delta>.02){steps++;dry&&=incaLand(a.x,a.y);}
        if(phase==='reporting'&&job.phase==='done')noRemoteReport=d<=76.01;
       }
       return {job:{...job},travel,back,steps,dry,noRemoteReport,at:dist(a,amy),
        witness:residentBook.actors.inca.memory.find(v=>v.tag==='saplingChecked'),heard:residentBook.actors.amy.memory.find(v=>v.tag==='saplingChecked'),
        affinity:residentBook.actors.amy.relationships.inca};
      },
      photo(){
       const x=(amyActor.x+incaActor.x)*.5,y=(amyActor.y+incaActor.y)*.5;
       Object.assign(cam,{x,y});cameraDetached=false;look.x=look.y=0;
       draw();updateIncaSpeech();
       return {visible:drawSaplingEncounter(performance.now()),incaThoughtHidden:$('incaSpeech').style.visibility==='hidden'};

      },
      stored(){
       const q=state.amyLodging.saplingVisit;
       return {q,w:residentBook.actors.inca.memory.filter(v=>v.tag==='saplingChecked').length,
        heard:residentBook.actors.amy.memory.filter(v=>v.tag==='saplingChecked').length,
        invalid:normalizeSaplingVisit({...q,tree:'not-id'}),future:normalizeSaplingVisit({...q,started:state.residentClock+1})};
      }
     };
    `+marker)});
   });
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.saplingQA,null,{timeout:65000});
   await ready();
   const start=await p.evaluate(()=>saplingQA.ready());
   console.log(width,'tending',start);
   assert.equal(start.first,'tend');assert.ok(start.travel>50);assert.equal(start.waiting,'waiting');
   const accepted=await p.evaluate(()=>saplingQA.offer());
   assert.deepEqual({...accepted,note:null},{before:'waiting',remote:false,hungry:false,manual:false,at:true,phase:'checking',note:null},JSON.stringify(accepted));
   assert.match(accepted.note,/Amy asked me/);
   const result=await p.evaluate(grown=>saplingQA.walkAndReport(grown),width===1024);
   console.log(width,'checked',JSON.stringify(result));
   assert.equal(result.job.phase,'done');assert.equal(result.job.result,width===1024?'grown':'growing');
   assert.ok(result.travel>30&&result.back>30&&result.steps>18&&result.dry&&result.noRemoteReport);
   assert.equal(result.witness.via,'firsthand');assert.equal(result.heard.via,'conversation');
   assert.equal(result.heard.source,'inca');assert.equal(result.affinity,53);
   if(process.env.QA_OUTPUT){
    assert.deepEqual(await p.evaluate(()=>saplingQA.photo()),{visible:true,incaThoughtHidden:true});
    await p.screenshot({path:process.env.QA_OUTPUT+'/teamwork-'+width+'.png'});
   }
   assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).amyLodging.saplingVisit.phase,saveKey),'done');
   await p.reload({waitUntil:'domcontentloaded'});await ready();
   const saved=await p.evaluate(()=>saplingQA.stored());
   assert.equal(saved.q.phase,'done');assert.deepEqual({...saved,q:null},{q:null,w:1,heard:1,invalid:null,future:null});
   assert.deepEqual(errors,[]);await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
