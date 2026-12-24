'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8921/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const proof=`
window.brianEveningQA={
 ready:()=>!!grandparents.sites&&!!campsiteFire()&&headBrianArt.naturalWidth,
 run(){
  pageSuspended=true;
  try{
   const a=brianActor,f=campsiteFire(),go=()=>{
    const before={x:a.x,y:a.y};time+=50;state.residentClock+=50;tickBrian(50);return dist(a,before);
   };
   const phase=(p)=>{state.daytime=12*180+p;};
   const seats=campGuestSeats();if(!seats.length)throw Error('No placed spare chair or log');
   const choose=()=>seats.find(p=>p.kind==='chair')||seats[0];
   const nearest=choose(),starts=[[0,84],[-90,33],[72,-13],[90,49],[-66,-67]].map(([dx,dy])=>({x:nearest.x+dx,y:nearest.y+dy}));
   const start=starts.find(p=>brianDry(p.x,p.y)&&campDoorDryLine(p,nearest)&&dist(p,f)<330);
   if(!start)throw Error('Missing dry Brian approach');
   phase(101);
   state.autonomy=false;state.collapse=0;controlledSibling='haigen';
   // The fixture positions both siblings on outdoor seats. On slow boot
   // the camera may already have opened the nearby home: reset that view too.
   homeInside=false;
   const late=choose();
   const clear=(p)=>{Object.assign(a,{...p,ready:true,inside:false,path:[],wait:100,steps:0});brianJourney=null;brianTrail=null;releaseBrianEveningGuest();brianEveningGuest.retry=0;};
   clear(start);
   Object.assign(state,nearest);campGuestOccupants.haigen=nearest;
   if(seats.length>1){
    const other=seats.find(p=>p!==nearest);
    controlledSibling='inca';Object.assign(incaActor,{...other,ready:true,room:null});campGuestOccupants.inca=other;
   }
   Object.assign(grandBook.meal,{phase:'ready',portions:0,served:['brian']});
   state.jager={version:1,phase:'bonded'};
   state.brianLakeVoyage={port:'home',phase:'moored',progress:0,deck:0};
   const actuallyOccupied=seats.filter(p=>!brianSeatAvailable(p)).length;
   tickBrianEveningGuest(a,50);
   const noClaim= !brianEveningGuest.seat;
   delete campGuestOccupants.haigen;delete campGuestOccupants.inca;controlledSibling='haigen';Object.assign(state,{x:1600,y:2020});clear(start);
   let max=0,travel=0;
   for(let i=0;i<250&&!brianEveningSeatView();i++){const moved=go();travel+=moved;max=Math.max(max,moved);}
   const view=brianEveningSeatView();
   const stopped=view&&dist(a,view.seat)<=7&&!a.moving&&a.dir==='down';
   for(let i=0;i<180;i++)go();
   const drinking=brianEveningSeatView();
   const art=Object.values(grandparents.sites.guestSeats).includes(view?.seat)&&headBrianArt.naturalWidth>0;
   let hornPainted=0;
   if(drinking?.drinkAge>=0){
    const grad=ctx.createLinearGradient,ox=cam.x,oy=cam.y;
    cam.x=drinking.seat.x;cam.y=drinking.seat.y;
    ctx.createLinearGradient=function(...args){hornPainted++;return grad.apply(this,args);};
    try{const draws=[];queueCampGuestSeats(draws,worldZoom());for(const v of draws)v.draw();}
    finally{ctx.createLinearGradient=grad;cam.x=ox;cam.y=oy;}
   }
   const noPlayerOverwrite=!!view&&!availableGuest('haigen',{...view.seat},view.seat);
   phase(108);
   const releaseAtCutoff=!brianEveningSeatView();
   const movedAtCutoff=go(),released=!brianEveningGuest.seat;
   let homeWalk=movedAtCutoff,largestExit=movedAtCutoff;
   for(let i=0;i<1500&&!a.inside;i++){const moved=go();homeWalk+=moved;largestExit=Math.max(largestExit,moved);}
   return {seats:seats.length,actuallyOccupied,noClaim,view,stopped,drinking,art,hornPainted,noPlayerOverwrite,max,travel,
    releaseAtCutoff,released,homeWalk,largestExit,inside:a.inside,homeGap:dist(a,brianHomeFoot),pos:{x:a.x,y:a.y},oldFire:f.lit};
  }finally{pageSuspended=false;}
 }
};
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Haigen world rendering error'))errors.push(m.text());});
  await p.addInitScript(s=>localStorage.setItem('wandererV127PreviewSave',JSON.stringify(s)),{
   worldLayout:3000,x:1600,y:2020,daytime:12*180+81,autonomy:false,campTier:2,campClearingDone:true,
   wood:0,food:2,health:95,energy:92,hunger:83,structures:[{kind:'campfire',x:1522,y:1833,loaded:true,lit:true,fuel:1200}],
   uncleBrian:{x:1430,y:1990,inside:false,dir:'down',index:0},
   grandparents:{version:1,chair:true,chairAt:{x:1664,y:1879},house:{x:304,y:-480,stage:3},garden:{paid:2,purse:0}}
  });
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,proof+k)});});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.brianEveningQA?.ready(),undefined,{timeout:65000});
  const q=await p.evaluate(()=>brianEveningQA.run());console.log(width,height,JSON.stringify(q));
  assert.equal(q.actuallyOccupied,q.seats);assert.ok(q.noClaim);
  assert.ok(q.stopped&&q.drinking?.drinkAge>=0&&q.art&&q.hornPainted>0&&q.noPlayerOverwrite&&q.travel>50&&q.max<8);
  assert.ok(q.releaseAtCutoff&&q.released&&q.homeWalk>2000&&q.largestExit<8&&q.inside&&q.homeGap<14&&q.oldFire);
  assert.deepEqual(errors,[]);await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
