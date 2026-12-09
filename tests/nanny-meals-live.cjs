const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
for(const [width,height] of [[390,844],[1024,768]]){
const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:res,body:s.replace(k,`window.mealQA={run(){const m=grandparents.meal;state.daytime=22;state.autonomy=false;
state.structures=[{...firstFire,kind:'campfire',lit:false,loaded:true,fuel:570}];state.berries=0;state.eggs=0;state.mushrooms=0;state.rawMeat=0;state.fish=0;state.vegetables=0;state.amyLodging.berries=7;
m.tick();m.request();const stock=m.deliver('amy','berries',state.amyLodging);const cold=m.canCook();campsiteFire().lit=true;grandparents.tick(100,state.residentClock);
const goal=grandparents.sites.stirAt||grandparents.sites.cook;Object.assign(grandBook.actors.nanny,goal);grandparents.runtime.nanny.task=null;grandparents.runtime.nanny.retry=0;
Object.assign(state,goal,{hunger:52});const tick=()=>{state.residentClock+=100;grandparents.tick(100,state.residentClock)};
for(let i=0;i<15;i++)tick();const stir=grandparents.runtime.nanny.pose;const asked=interactNannyMeal();const shoo=nannyShooUntil>state.residentClock;const early=state.hunger;
for(let i=0;i<90;i++)tick();const ready=m.m.phase;const before=m.m.portions;const served=interactNannyMeal();const after=m.m.portions;save();return {stock,cold,stir,asked,shoo,early,ready,before,served,after,hunger:state.hunger,remaining:state.amyLodging.berries}},read(){return {saved:grandBook.meal.served.includes('haigen'),stock:state.amyLodging.berries}}};`+k)})});
await p.goto(process.env.TEST_URL||'http://127.0.0.1:8877/haigen.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__haigenWorldReady&&window.mealQA,null,{timeout:65000});
const out=await p.evaluate(()=>mealQA.run());console.log(width,height,JSON.stringify(out));assert.equal(out.stock,6);assert.equal(out.cold,false);assert.equal(out.stir,'stir');assert.equal(out.asked,true);assert.equal(out.shoo,true);assert.equal(out.early,52);assert.equal(out.ready,'ready');assert.equal(out.served,true);assert.equal(out.before-1,out.after);assert.equal(out.hunger,84);assert.equal(out.remaining,1);
await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.mealQA,null,{timeout:65000});assert.deepEqual(await p.evaluate(()=>mealQA.read()),{saved:true,stock:1});assert.deepEqual(errors,[]);await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
