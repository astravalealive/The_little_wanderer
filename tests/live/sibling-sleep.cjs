'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
   r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.sleepQA={
     trial(){
      const hp={x:cottage.x+35,y:cottage.y+27};
      Object.assign(state,hp,{autonomy:true,daytime:115,energy:94,health:100,hunger:90,food:4,resting:false,campTier:1,playerInstruction:null,poisonMs:0,lifeProject:null});
      state.divineGoals={};controlledSibling='haigen';homeInside=false;
      autoPause=0;autoRouteRetryAt=0;autoRecoveryUntil=0;haigenNightCampUntil=haigenNightVentureUntil=0;time=30000;
      incaActor.activity=null;incaActor.napping=false;
      autonomousTick(40);
      const bedtime=state.resting;
      state.energy=100;autonomousTick(40);const staysInBed=state.resting;
      state.daytime=177;autonomousTick(40);const wakes=!state.resting;
      Object.assign(state,hp,{daytime:33,energy:62,resting:false,playerInstruction:null});
      autoPause=0;autonomousTick(40);const usesDay=!state.resting;
      Object.assign(state,hp,{daytime:115,energy:64,resting:false,playerInstruction:{type:'visit',target:'ruins',label:'Visit the runestone'}});
      autoPause=0;autoRouteRetryAt=0;autoRecoveryUntil=0;
      const before=[state.x,state.y];autonomousTick(40);
      const outing=!state.resting&&state.playerInstruction?.target==='ruins'&&(state.x!==before[0]||state.y!==before[1]);
      // The real in-world sibling tick enters the ship or a safe fallback at night.
      state.playerInstruction=null;const ship=landingSite(),door=ship&&shipEntrance(ship),m=incaMind();
      const found=door||{x:cottage.x+120,y:cottage.y+150};
      Object.assign(incaActor,found,{ready:true,room:null,napping:false,nightRest:false,wait:0,bedTravel:0,activity:null});
      Object.assign(m.needs,{energy:90,health:100,hunger:90});incaMindRestored=true;incaStudy=null;
      state.daytime=115;time+=1000;tickInca(40);const incaBeds=!!incaActor.room||!!incaActor.nightRest;
      state.daytime=178;time+=1000;tickInca(40);const incaWakes=!incaActor.room&&!incaActor.nightRest;
      return {bedtime,staysInBed,wakes,usesDay,outing,incaBeds,incaWakes};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.sleepQA,null,{timeout:45000});
  const r=await page.evaluate(()=>sleepQA.trial());
  assert.ok(Object.values(r).every(Boolean),JSON.stringify(r));
  assert.deepEqual(errors,[]);
  console.log('Both siblings settle after dark and wake at dawn; daytime activity and directed night travel continue.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
