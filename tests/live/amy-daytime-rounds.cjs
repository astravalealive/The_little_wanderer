'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8927/haigen.html');
assert.equal(u.hostname,'127.0.0.1');
(async()=>{
 const b=process.env.WEBKIT_EXE?await webkit.launch({executablePath:process.env.WEBKIT_EXE}):await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=process.env.AMY_ENGINE?fs.readFileSync(process.env.AMY_ENGINE,'utf8'):await response.text(),marker=' window.__v127Bridge={';assert.equal(s.split(marker).length,2);
   await r.fulfill({response,body:s.replace(marker,`
    window.amyDayQA={
     chairArt(){loadHeadSeatArt();return !!headAmyArt.naturalWidth;},
     setup(){
      pageSuspended=true;
      state.autonomy=false;state.daytime=50;state.campClearingDone=true;
      let f=campsiteFire();if(!f){f={kind:'campfire',...firstFire};state.structures.push(f);}
      Object.assign(f,{lit:true,loaded:true,fuel:900});
      for(const beast of [...beasts,...regionalWildlife])if(hostileWildlife(beast))beast.residentRepelledUntil=time+600000;
      const box=nannyBoxPoint(),chair=headSeatPoint(),a=amyActor,h=amyHome();
      if(!box||!chair||!h)throw Error('Camp fixture lacks box or chair');
      Object.assign(state,{x:h.x,y:h.y+140,wood:14,food:20});
      Object.assign(brianActor,{ready:false});ironsideActor.ready=false;
      delete headSeatCooldown.amy;headSeatSession=null;
      const p=[chair,h,...Array.from({length:32},(_,i)=>({x:chair.x+75*Math.cos(i*Math.PI/16),y:chair.y+75*Math.sin(i*Math.PI/16)}))]
       .find(p=>amyCanStand(p.x,p.y)&&!campDanger(p.x,p.y)&&dist(p,chair)<218&&dist(p,box)>115&&amyDryLine(p,box));
      if(!p)throw Error('No dry route from camp seating to the box');
      Object.assign(a,p,{ready:true,wait:0,moving:false,room:null});
      Object.assign(residentBook.actors.amy.needs,{food:86,energy:92,health:96});
      Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,holdUntil:0,scoutAfter:0,completes:0});
      state.amyLodging.position={x:a.x,y:a.y};state.amyLodging.berries=5;
      Object.assign(grandparents.meal.m,{phase:'waiting',slot:-1,portions:0});
      grandparents.meal.m.stash.berries=0;
      const stock=()=>({bag:state.amyLodging.berries,box:grandparents.meal.m.stash.berries,food:state.food,wood:state.wood});
      const run=(until,ticks)=>{
       let dis=0,first=null,seated=false,dry=true;
       for(let i=0;i<ticks;i++){
        const q={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickAmy(50);
        first??=amyTrip.action;seated||=headSeatSession?.who==='amy';
        const moved=dist(q,a);dis+=moved;if(moved>.05)dry&&=amyCanStand(a.x,a.y);
        if(until())break;
       }
       return {dis,first,seated,dry};
      };
      const readyBefore=stock(),delivery=run(()=>stock().box===3,360),delivered=stock();
      const ledger=grandparents.meal.m.contributions.filter(x=>x.id==='amy'&&x.key==='berries');
      const beforeScout={x:a.x,y:a.y};
      grandparents.meal.m.phase='cooking';state.amyLodging.berries=6;state.removed=[];
      Object.assign(amyTrip,{action:null,goal:null,path:null,retry:0,scoutAfter:0,holdUntil:0,completes:0});
      const chosen=amyScoutTarget(a,h),scout=run(()=>residentBook.actors.amy.lastTarget==='woodland',450);
      const scoutMemory=residentBook.actors.amy.memory.find(e=>e.tag==='dryPath');
      const final={x:a.x,y:a.y};
      const walkedBack=run(()=>dist(a,h)<27&&residentBook.actors.amy.diary.some(e=>e.tag==='dryPath'),390);
      const diary=residentBook.actors.amy.diary.some(e=>e.tag==='dryPath');
      state.daytime=135;state.amyLodging.berries=5;grandparents.meal.m.phase='waiting';
      Object.assign(amyTrip,{action:null,goal:null,path:null,completes:0,retry:0});
      const night=run(()=>false,50);
      return {readyBefore,delivery,delivered,ledger,chosen,scout,scoutMemory,lastDist:dist(final,beforeScout),final,walkedBack,diary,night,nightStock:stock()};
     }
    };
   `+marker)});
  });
  await p.goto(u.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.amyDayQA,null,{timeout:60000});
  await p.waitForFunction(()=>amyDayQA.chairArt());
  const v=await p.evaluate(()=>amyDayQA.setup());
  console.log(width,JSON.stringify(v));
  assert.equal(v.delivery.first,'deliver');assert.ok(v.delivery.dry&&!v.delivery.seated&&v.delivery.dis>95);
  assert.deepEqual(v.readyBefore,{bag:5,box:0,food:20,wood:14});
  assert.deepEqual(v.delivered,{bag:2,box:3,food:20,wood:14});
  assert.deepEqual(v.ledger,[{id:'amy',key:'berries',count:3}]);
  assert.ok(v.chosen&&v.scout.dry&&!v.scout.seated&&v.lastDist>78&&v.scoutMemory?.tag==='dryPath');
  assert.ok(v.walkedBack.dry&&v.diary,'new firsthand path appears in her diary after the real return');
  assert.ok(['rest','shelter'].includes(v.night.first));assert.equal(v.nightStock.box,3);
  assert.deepEqual(errors,[]);
  console.log('PASS Amy chooses useful work over the chair, conserves gathered berries, and scouts a real dry route',width,height);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
