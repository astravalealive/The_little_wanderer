const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE||'/usr/bin/chromium'});try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';await r.fulfill({response:res,body:s.replace(k,`window.cookQA={run(){
state.autonomy=false;state.campClearingDone=true;state.x=firstFire.x;state.y=firstFire.y+86;state.daytime=42;state.energy=state.health=state.hunger=100;atelier.purse=3;state.structures.push({...firstFire,kind:'campfire',lit:true,loaded:true,fuel:1200});
beasts.splice(0);regionalWildlife.splice(0);state.playerInstruction=null;state.autoFreeJob=null;autoDestination=null;learnedJourney=null;
Object.assign(grandBook.actors.nanny,{x:state.x+16,y:state.y});grandparents.tick(40,state.residentClock);const requested=!!state.familyCooksetRequest;
const manual=!volunteerCookset();state.autonomy=true;const noFunds=!volunteerCookset();atelier.purse=4;state.playerInstruction={type:'story'};const protectsStory=!volunteerCookset()&&state.playerInstruction.type==='story';state.playerInstruction=null;const accepted=volunteerCookset();
let inside=false,paidInside=false,returning=false,furthest=0;
for(let i=0;i<6500&&state.playerInstruction;i++){
 time+=100;state.energy=state.health=state.hunger=100;
 if(emberRoom){inside=true;familyCooksetInterior(emberRoom,100);if(state.emberCookset==='carried'&&emberRoom)paidInside=true;}
 else{cooksetJourneyTick(state.playerInstruction,100);returning||=state.playerInstruction?.returning===true;}
 furthest=Math.max(furthest,state.x);
}
return {requested,manual,noFunds,protectsStory,accepted,inside,paidInside,returning,furthest,goal:state.playerInstruction,installed:state.emberCookset,purse:atelier.purse,gold:state.emberTrade?.gold,atCamp:dist(state,firstFire)<112,requestGone:!state.familyCooksetRequest};}};`+k)})});
await p.goto('http://127.0.0.1:8765/haigen.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.cookQA,null,{timeout:65000});const out=await p.evaluate(()=>cookQA.run());console.log(JSON.stringify(out));for(const key of ['requested','manual','noFunds','protectsStory','accepted','inside','paidInside','returning','atCamp','requestGone'])assert.equal(out[key],true,key);assert.ok(out.furthest>6800);assert.equal(out.installed,'installed');assert.equal(out.purse,0);assert.equal(out.gold,4);assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
