const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';await r.fulfill({response:res,body:s.replace(k,`window.gardenQA={
 run(){state.daytime=52;state.autonomy=false;state.campClearingDone=true;state.wood=25;state.stone=8;grandBook.chair=true;
 if(!campsiteFire())state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:1200});
 else Object.assign(campsiteFire(),{lit:true,loaded:true,fuel:1200});
 Object.assign(grandBook.actors.kev,{x:1391,y:1730,energy:99,food:99});
 Object.assign(grandparents.runtime.kev,{task:null,retry:0});
 const tick=()=>{state.residentClock+=100;time+=100;grandparents.tick(100,state.residentClock)};
 for(let i=0;i<1000&&grandBook.house?.stage!==3;i++)tick();
 if(grandBook.house?.stage!==3)return {error:'house build',house:grandBook.house};
 Object.assign(wanderer,{...wandererMarket.stops.lane,ready:true});
 let walked=0,last={...grandBook.actors.kev},paidAt=null;
 for(let i=0;i<1800;i++){tick();const a=grandBook.actors.kev;walked+=dist(a,last);last={...a};if(grandBook.garden.paid&&!paidAt)paidAt={distance:dist(a,wanderer),x:a.x,y:a.y};if(grandBook.garden.stage===1)break;}
 const g=grandBook.garden,planted={...g};if(!g.plot)return {error:'no plant',house:grandBook.house,paidAt,walked,g,actor:grandBook.actors.kev,task:grandparents.runtime.kev.task,goal:kevSeedGoal(grandBook.actors.kev)};
 state.daytime+=180;tick();const middle=g.stage;state.daytime+=180;for(let i=0;i<500&&g.bundle<1;i++)tick();
 const harvest=g.bundle;state.daytime=Math.floor(state.daytime/180)*180+75;let smoke=false;
 for(let i=0;i<500;i++){tick();if(grandparents.runtime.kev.pose==='ritual')smoke=true;if(g.lastRitual===Math.floor(state.daytime/180))break;}
 save();cam.x=g.plot.x;cam.y=g.plot.y;draw();return {walked,paidAt,planted,middle,harvest,smoke,g,art:moonleafArt.complete&&moonleafArt.naturalWidth===768};},
 read(){return grandBook.garden}
 };`+k)})});
 await p.goto('http://127.0.0.1:8765/haigen.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.gardenQA,null,{timeout:65000});
 const r=await p.evaluate(()=>gardenQA.run());console.log(width,height,JSON.stringify(r));assert.ok(!r.error&&r.paidAt.distance<=75&&r.walked>200&&r.planted.stage===1&&r.middle===2&&r.harvest===1&&r.smoke&&r.g.purse===1&&r.g.bundle===0&&r.art);await p.screenshot({path:'/tmp/kev-garden-'+width+'.png'});await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.gardenQA,null,{timeout:65000});assert.equal((await p.evaluate(()=>gardenQA.read())).paid,2);assert.deepEqual(errors,[]);await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
