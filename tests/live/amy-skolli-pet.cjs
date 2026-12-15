'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8940/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const fixture=require('../fixtures/sibling-camp-save.json');
const key='wandererV127PreviewSave';
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await p.addInitScript(({key,fixture})=>{if(!sessionStorage.getItem('skolliScenario')){localStorage.setItem(key,JSON.stringify(fixture));sessionStorage.setItem('skolliScenario','1');}},{key,fixture});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch();let s=await response.text();const mark=' window.__v127Bridge={';
   assert.equal(s.split(mark).length,2);
   const restore='fox.x=amyFoxSave.x;fox.y=amyFoxSave.y;';
   assert.equal(s.split(restore).length,2);
   s=s.replace(restore,restore+'window.foxRestoredQA={x:fox.x,y:fox.y};');
   await r.fulfill({response,body:s.replace(mark,`
    window.foxQA={
     position(){const c=companions[1];return {x:c.x,y:c.y,mode:c.mode,ready:c.amyPetPositionReady,saved:{...amyFoxSave}};},
     run(){
      pageSuspended=true;state.autonomy=false;state.daytime=54;state.rescuePending=false;
      delete state.lakeRescuePassenger;
      for(const beast of beasts)beast.mode='retreating';
      const c=companions[1],a=amyActor,h=amyHome();
      const opts=[];
      for(let y=-250;y<=260;y+=26)for(let x=-250;x<=270;x+=26){
       const q={x:h.x+x,y:h.y+y};if(wolfFangLand(q.x,q.y)&&amyCanStand(q.x,q.y))opts.push(q);
      }
      let trip=null;
      for(const start of opts){const fox={x:start.x-60,y:start.y+30};if(!wolfFangLand(fox.x,fox.y))continue;
       const end=opts.find(q=>dist(q,start)>240&&dist(q,start)<305&&amyDryLine(start,q)&&wildlifeLandStep(fox,q.x+54,q.y+29)&&wolfFangLand(q.x+54,q.y+29));
       if(end){trip={start,end,fox};break;}
      }
      if(!trip)throw Error('No dry Amy route near camp');
      Object.assign(a,{...trip.start,ready:true,dir:'right',anim:0,moving:false});
      Object.assign(c,{...trip.fox,mode:'watching',target:null,gift:null,amyPetPositionReady:true});
      Object.assign(amyTrip,{path:null,goal:null});
      const oldWolf={...wolfFangSave},oldFriend=state.friends.skolli;
      let travel=0,max=0,dry=true,foxGait=false;
      for(let i=0;i<230;i++){const prior={x:c.x,y:c.y};time+=40;amyWalk(trip.end,40);tickWoodlandCompanions(40);
       const d=dist(c,prior);travel+=d;max=Math.max(max,d);if(d>.05){dry&&=wolfFangLand(c.x,c.y);foxGait||=c.moving&&c.mode==='following';}
      }
      const first={travel,max,dry,foxGait,amyDistance:dist(a,trip.end),foxDistance:dist(c,a),type:c.kind,sameActor:companions.filter(x=>x.kind==='fox').length===1,unchangedWolf:JSON.stringify(oldWolf)===JSON.stringify(wolfFangSave),friend:state.friends.skolli===oldFriend};
      state.wood=13;
      save();
      journal();
      return {...first,position:{x:c.x,y:c.y},saved:{...amyFoxSave},text:document.getElementById('modalBody').textContent};
     },
     rescue(){
      const c=companions[1];state.lakeRescuePassenger='fox';tickWoodlandCompanions(40);
      const same=c.x===state.x&&c.y===state.y&&rescuePassenger()===c;
      delete state.lakeRescuePassenger;return same;
     }
    };
   `+mark)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.foxQA,null,{timeout:95000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const out=await p.evaluate(()=>foxQA.run());console.log(width,JSON.stringify({...out,text:undefined}));
  assert.ok(out.travel>140&&out.max<=6.1&&out.dry&&out.foxGait);
  assert.ok(out.amyDistance<20&&out.foxDistance<115);
  assert.ok(out.sameActor&&out.unchangedWolf&&out.friend&&out.type==='fox');
  assert.deepEqual(out.position,out.saved);assert.match(out.text,/Skölli \(Amy’s pet\) friendship/);
  const snap=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.deepEqual(snap.amyFox,out.saved);assert.equal(snap.wood,13);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  await p.waitForFunction(()=>foxQA.position().ready,null,{timeout:30000});
  const restored=await p.evaluate(()=>window.foxRestoredQA);
  assert.deepEqual(restored,out.saved);
  assert.equal(await p.evaluate(()=>foxQA.rescue()),true);
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
