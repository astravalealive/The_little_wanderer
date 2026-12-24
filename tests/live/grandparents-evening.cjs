'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8918/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const proof=`
window.eveningQA={
 ready:()=>!!grandparents.sites&&!!campsiteFire()&&Object.values(grandArt).every(i=>i.complete&&i.naturalWidth>0),
 run(){
  pageSuspended=true;
  try{
   const f=campsiteFire(),G=grandparents,ids=['kev','nanny'],day=3;
   const give=(phase)=>{state.daytime=day*180+phase;};
   const go=()=>{time+=100;state.residentClock+=100;grandparents.tick(100,state.residentClock);};
   const snapshot=()=>ids.map(id=>{
    const a=grandBook.actors[id],r=G.runtime[id];
    return {id,x:a.x,y:a.y,pose:r.pose,task:r.task?.kind,mode:r.hearth?.mode,indoor:grandIsIndoors(id)};
   });
   give(97);
   // Keep daily meal and construction behaviour real elsewhere; the fixture
   // starts after a genuine supper on a built camp with a full fire.
   grandBook.meal.slot=day*2+1;grandBook.meal.phase='closed';grandBook.meal.portions=0;state.food=2;
   Object.assign(f,{lit:true,loaded:true,fuel:1000});
   state.wood=state.twigs=state.stone=0;
   const start={};
   for(const id of ids){
    const p=G.sites[id+'Seat'],a=grandBook.actors[id],r=G.runtime[id];
    const candidates=[[0,78],[-80,38],[68,58],[76,-15],[-70,-20]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy}));
    const q=candidates.find(q=>grandStand(q.x,q.y)&&!campDanger(q.x,q.y));
    if(!q)throw Error('Missing nearby dry approach for '+id);
    Object.assign(a,q,{food:92,energy:77});
    Object.assign(r,{pose:'idle',task:null,retry:0});
    start[id]={...q};
   }
   const modes=Object.fromEntries(ids.map(id=>[id,new Set()])),steps=Object.fromEntries(ids.map(id=>[id,0]));
   let previous=snapshot(),tale=null,maxStep=0;const drinksPainted={kev:0,nanny:0};
   for(let i=0;i<210;i++){
    go();const current=snapshot();
    for(const [k,a] of current.entries()){
     const step=dist(a,previous[k]);maxStep=Math.max(maxStep,step);steps[a.id]+=step;
     if(a.mode)modes[a.id].add(a.mode);
     const r=G.runtime[a.id];
     if(a.mode==='drink'&&r.hearth.age>=1500&&!drinksPainted[a.id]){
      const fill=ctx.createLinearGradient;
      ctx.createLinearGradient=function(...args){drinksPainted[a.id]++;return fill.apply(this,args);};
      try{drawGrand(a.id);}finally{ctx.createLinearGradient=fill;}
     }
    }
    if(!tale){const next=campTalkChoose(campTalkRoster());if(next?.key==='hearth-story')tale=next;}
    previous=current;
   }
   const circle=snapshot();
   give(120);
   let lateStep=0,lateWalk=0;
   for(let i=0;i<900;i++){
    const before=snapshot();go();
    const after=snapshot();
    for(const [k,a] of after.entries()){
     const step=dist(a,before[k]);lateStep=Math.max(lateStep,step);lateWalk+=step;
    }
    if(after.every(a=>a.indoor))break;
   }
   const late=snapshot();
   give(128);const stale=campTalkChoose(campTalkRoster());
   return {drinksPainted,modes:Object.fromEntries(ids.map(id=>[id,[...modes[id]]])),circle,late,steps,tale,maxStep,lateStep,lateWalk,staleStory:stale?.key==='hearth-story',fire:f.lit,
    doors:ids.map(grandHomeIndoor),save:writeGameSave(false)};
  }finally{pageSuspended=false;}
 }
};
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  const seeded={worldLayout:3000,x:1600,y:2020,daytime:3*180+81,autonomy:false,campTier:2,campClearingDone:true,arrows:9,wood:0,twigs:0,stone:0,
   food:2,health:95,energy:92,hunger:83,structures:[{kind:'campfire',x:1522,y:1833,loaded:true,lit:true,fuel:1200}],
   grandparents:{version:1,chair:true,chairAt:{x:1664,y:1879},house:{x:304,y:-480,stage:3},garden:{paid:2,purse:0},actors:{kev:{x:1380,y:1879,food:83,energy:92},nanny:{x:1664,y:1879,food:80,energy:88}}}};
  await p.addInitScript(x=>{if(!sessionStorage.eveningSeed){localStorage.setItem('wandererV127PreviewSave',JSON.stringify(x));sessionStorage.eveningSeed='yes';}},seeded);
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,proof+k)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.eveningQA?.ready(),undefined,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const q=await p.evaluate(()=>eveningQA.run());console.log(width,height,JSON.stringify(q));
  assert.ok(q.modes.kev.includes('story')&&q.modes.kev.includes('nap')&&q.modes.kev.includes('drink'));
  assert.ok(q.modes.nanny.includes('listen')&&q.modes.nanny.includes('drink'));
  assert.ok(q.drinksPainted.kev>0&&q.drinksPainted.nanny>0,'Both actual sitting sprites draw their tankard');
  assert.ok(q.tale?.turns?.length===2&&q.circle.every(x=>!x.indoor&&x.task==='social'));
  assert.ok(q.steps.kev>40&&q.steps.nanny>40&&q.maxStep<17&&q.lateStep<20&&q.lateWalk>3000);
  assert.deepEqual(q.late.map(x=>[x.x,x.y,x.indoor]),q.doors.map(x=>[x.x,x.y,true]));
  assert.ok(q.late.every(x=>x.pose==='rest')&&q.fire&&!q.staleStory&&q.save);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>['kev','nanny'].map(id=>{
   const s=JSON.parse(localStorage.getItem('wandererV127PreviewSave')).grandparents.actors[id];return [s.x,s.y];
  })),q.doors.map(x=>[x.x,x.y]));
  assert.deepEqual(errors,[]);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
