const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';await r.fulfill({response:res,body:s.replace(k,`window.cookQA={run(){
state.autonomy=false;state.campClearingDone=true;state.x=firstFire.x;state.y=firstFire.y+86;state.daytime=42;state.energy=state.health=state.hunger=100;atelier.purse=4;state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:1200});
beasts.splice(0);regionalWildlife.splice(0);const path=cooksetTrail(false),bad=path.filter(q=>!autoStand(q.x,q.y));orderCooksetJourney();const start=state.playerInstruction?.type;
const traverse=()=>{let max=0;for(let i=0;i<3000&&state.playerInstruction;i++){time+=100;state.energy=state.health=state.hunger=100;cooksetJourneyTick(state.playerInstruction,100);max=Math.max(max,state.playerInstruction?.leg||0);}return {max,x:state.x,y:state.y,goal:state.playerInstruction,thought:haigenMind.thought};};
const outbound=traverse(),target=path.at(-1),dest=dist(state,target)<25;
if(!dest)return {start,bad,outbound,dest,target};
const ledger=state.emberTrade=emberTrade.clean({version:1,active:true,gold:0});const bought=emberTrade.buyCookset(ledger,state,atelier);
orderCooksetJourney();const inbound=traverse();return {start,bad,outbound,dest,target,bought,inbound,installed:state.emberCookset,purse:atelier.purse,gold:ledger.gold};}};`+k)})});
await p.goto('http://127.0.0.1:8765/haigen.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.cookQA,null,{timeout:65000});const out=await p.evaluate(()=>cookQA.run());console.log(JSON.stringify(out));assert.equal(out.start,'ember-cookset');assert.ok(out.dest);assert.equal(out.installed,'installed');assert.equal(out.purse,0);assert.equal(out.gold,4);assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
