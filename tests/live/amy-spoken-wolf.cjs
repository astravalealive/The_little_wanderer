'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),src=await response.text(),anchor=' window.__v127Bridge={';
   assert.equal(src.split(anchor).length,2);
   await r.fulfill({response,body:src.replace(anchor,`
   window.amyWarnQA={
    stage(who){
     state.autonomy=false;state.daytime=54;state.resting=false;state.familyAmyMeet={[who]:true};controlledSibling=who;
     const a=nikoActor(who),home=amyHome(),wolf={type:'wolf',id:903012,x:home.x+235,y:home.y};
     const canHear=p=>who==='inca'?incaLand(p.x,p.y):autoStand(p.x,p.y);
     const visible=[...Array(48)].map((_,i)=>{
      const t=(i%16)*Math.PI/8,r=[135,102,67][Math.floor(i/16)];
      const x=wolf.x-Math.cos(t)*r,y=wolf.y-Math.sin(t)*r;return {x,y,dir:trollFacing(wolf.x-x,wolf.y-y)};
     }).find(p=>amyCanStand(p.x,p.y)&&woodlandSightFrom(p,{day:195,night:113}).sees(wolf));
     if(!visible)throw Error('No genuine sightline to wolf on this bank');
     // Start this six-second age fixture on a whole millisecond. The resident\n     // book stores integer stamps; real browser frame intervals can be fractional.\n     const old=state.residentClock=Math.ceil(state.residentClock);
     Object.assign(amyActor,visible,{ready:true,room:null,wait:0});
     Object.assign(residentBook.actors.amy.needs,{food:90,energy:90,health:95});
     const book=residentBook.actors.amy;book.memory=book.memory.filter(x=>x.tag!=='wolfTrail');
     const other=residentBook.actors[who];other.memory=other.memory.filter(x=>x.tag!=='wolfTrail');
     fieldBook(who).splice(0,fieldBook(who).length,...fieldBook(who).filter(x=>x.kind!==siblingRouteMemory.kind));
     regionalWildlife.push(wolf);
     try{amyInspectWood(amyActor);}finally{regionalWildlife.pop();}
     const stop=[...Array(36)].map((_,i)=>{
      const t=i*Math.PI/18;return {x:home.x+Math.cos(t)*115,y:home.y+Math.sin(t)*115};
     }).find(p=>amyCanStand(p.x,p.y)&&!campDanger(p.x,p.y)&&[[24,0],[-24,0],[0,24],[0,-24]].some(([dx,dy])=>canHear({x:p.x+dx,y:p.y+dy})&&amyDryLine(p,{x:p.x+dx,y:p.y+dy})));
     if(!stop)throw Error('No safe place to meet away from the diary');
     const close=[[24,0],[-24,0],[0,24],[0,-24]].map(([dx,dy])=>({x:stop.x+dx,y:stop.y+dy})).find(p=>canHear(p)&&amyDryLine(stop,p));
     Object.assign(amyActor,stop);Object.assign(amyTrip,{action:null,completes:0,goal:null,path:null,observeAt:old+60000,holdUntil:0,retry:old+60000});
     amyRefuge.goal=null;Object.assign(a,{x:close.x,y:close.y,ready:true,moving:false,room:null,napping:false});
     if(who==='inca')incaMindRestored=true;
     focusGameSiblingCamera(a);playerMotion.moving=false;state.residentClock=old+6000;state.daytime+=.9;
     const known=book.memory.find(e=>e.tag==='wolfTrail'&&e.via==='firsthand');
     const out={x:a.x,y:a.y};a.x+=600;
     const distanceBlocks=amyShareWolfWarning(who,54)===null;Object.assign(a,out);
     const daylight=state.daytime;
     if(who==='haigen')amyOfferWolfWarning();else talkAmyAgain();
     const talkText=who==='haigen'?amyWolfVoice?.text:document.getElementById('modalBody')?.innerText;
     const hit=fieldBook(who).filter(e=>e.source==='amy-conversation');
     const duplicate=amyShareWolfWarning(who,54)===null;
     const entry=residentBook.actors[who].memory.find(e=>e.tag==='wolfTrail'&&e.via==='conversation');
     save();
     return {known,hit,entry,talkText,distanceBlocks,duplicate,daylight,place:close};
    },
    proof(){
     const book=fieldBook('haigen'),saved=book.slice(),clue=saved.find(e=>e.source==='amy-conversation');
     state.autonomy=false;state.resting=false;controlledSibling='haigen';
     const base=saved.filter(e=>e!==clue),p0={x:state.x,y:state.y};
     const walk=(from,to,aware)=>{
      Object.assign(state,from);autoResetNav();autoRouteRetryAt=0;loopAvoid.clear();blockedAutoGoals.clear();awakeningRoutes.clear();
      book.splice(0,book.length,...(aware?saved:base));
      let min=dist(state,clue),arrived=false,walked=0,dry=true;
      for(let i=0;i<850;i++){
       const old={x:state.x,y:state.y};time+=32;
       const done=autoTravel(to,32,25,.14);
       dry&&=autoStand(state.x,state.y);walked+=dist(state,old);min=Math.min(min,dist(state,clue));
       if(done){arrived=dist(state,to)<=29;break;}
      }
      return {min:Math.round(min),arrived,dry,walked:Math.round(walked)};
     };
     try{
      for(const radius of [280,336,392])for(let i=0;i<12;i++){
       const t=i*Math.PI/6,dx=Math.cos(t)*radius,dy=Math.sin(t)*radius;
       const from={x:clue.x-dx,y:clue.y-dy},to={x:clue.x+dx,y:clue.y+dy};
       if(!autoStand(from.x,from.y)||!autoStand(to.x,to.y))continue;
       book.splice(0,book.length,...base);awakeningRoutes.clear();
       const b=awakeningRoute(to,25,from);
       if(!b?.length||dist(b.at(-1),to)>25||!b.some(x=>dist(x,clue)<130))continue;
       const control=walk(from,to,false),aware=walk(from,to,true);
       if(control.arrived&&aware.arrived&&control.dry&&aware.dry&&control.min<130&&aware.min>control.min+40)return {control,aware};
      }
      return null;
     }finally{book.splice(0,book.length,...saved);Object.assign(state,p0);awakeningRoutes.clear();}
    },
    reload(who){return fieldBook(who).filter(e=>e.source==='amy-conversation');}
   };`+anchor)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.amyWarnQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const s=await p.evaluate(who=>amyWarnQA.stage(who),who);
  assert.ok(s.known&&s.distanceBlocks&&s.duplicate,JSON.stringify(s));
  assert.match(s.talkText,/I saw a wolf on the woodland trail/);
  assert.equal(s.hit.length,1);assert.equal(s.entry.author,'amy');assert.equal(s.entry.at,s.known.at);
  assert.ok(Math.abs(s.hit[0].observed-(s.daylight-.9))<1e-6);
  if(who==='haigen'){
   const proof=await p.evaluate(()=>amyWarnQA.proof());
   assert.ok(proof,JSON.stringify(s));console.log('Physical dry route review:',proof);
  }
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(who=>amyWarnQA.reload(who),who),s.hit);assert.deepEqual(errors,[]);
  console.log(width,height,who,'heard actual firsthand warning once and kept source after reload');
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
