const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),fs=require('node:fs');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8778/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});const rows=[];try{
for(const [width,height]of [[390,844],[1024,768]]){const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';assert.ok(body.includes(mark));await r.fulfill({response,body:body.replace(mark,`
 let fieldHazard=null,fieldHazardOriginal=null;
 window.fieldCompanionQA={
  setup(){
   pageSuspended=false;const m=incaMind();Object.assign(state,{autonomy:false,daytime:30,resting:false,health:100,energy:95,hunger:95,playerInstruction:null,divineGoals:{}});
   Object.assign(incaActor,{ready:true,room:null,napping:false,nightRest:false,activity:null,route:null,target:null,petSearchAge:0,foodPause:100000,wait:0,dir:'down'});
   Object.assign(m.needs,{energy:95,hunger:95,health:100});m.inventory.berries=0;incaMindRestored=true;incaStudy=null;siblingTalk=null;siblingExpedition=null;incaLeisure=null;haigenLeisure=null;campChoreClaims.clear();controlledSibling='haigen';teamSelection=null;state.teamOrders=[];
   const bushes=sceneryInView(cottage.x,cottage.y,2000,2000).filter(o=>o.type==='bush'&&incaBerryUsable(o,m));let f=null;
   outer:for(const o of bushes)for(let k=0;k<16;k++){
    const angle=k*Math.PI/8,dx=Math.cos(angle),dy=Math.sin(angle),q={x:o.x-dx*95,y:o.y-dy*95},z={x:o.x-dx*42,y:o.y-dy*42},h={x:o.x-dx*170,y:o.y-dy*170};
    if([q,z,h].some(v=>!incaLand(v.x,v.y)||campDanger(v.x,v.y))||!siblingSenseLine(q,z))continue;
    const direction=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
    Object.assign(incaActor,q,{dir:direction});if(!woodlandSightFrom(incaActor,{day:200,night:100}).sees(o))continue;
    const own=bushes.filter(x=>x.id!==o.id&&dist(h,x)<120).sort((a,b)=>dist(h,a)-dist(h,b))[0];if(!own)continue;
    f={o,own,q,z,h,direction};break outer;
   }
   if(!f)throw Error('No exact two-bush outing fixture');
   const camps=[];for(let y=3;y<=10;y++)for(let x=-10;x<=10;x++){const p={x:cottage.x+x*28,y:cottage.y+y*28},q={x:p.x+63,y:p.y+5};if([p,q].every(v=>incaLand(v.x,v.y)&&!campDanger(v.x,v.y)))camps.push({p,q,r:Math.hypot(x,y)});}
   camps.sort((a,b)=>a.r-b.r);if(!camps.length)throw Error('No camp invitation fixture');
   if(dist(camps[0].p,brianHomeFoot)<300)throw Error('Brian fixture not far enough');Object.assign(brianActor,{...brianHomeFoot,inside:true,ready:true,wait:90000,path:[],moving:false});
   Object.assign(state,camps[0].p);Object.assign(incaActor,camps[0].q);cam.x=state.x;cam.y=state.y;window.fieldQA=f;
   return {resource:f.o.id,leader:f.own.id,leaderGap:dist(f.h,f.o),followerGap:dist(f.q,f.o),siblingGap:dist(f.h,f.q)};
  },
  depart(){pageSuspended=true;clearCompanionField(0);companionFieldProbe=0;teamSelection=null;state.teamOrders=[];Object.assign(incaMind().needs,{hunger:95,health:100,energy:95});const f=window.fieldQA;Object.assign(state,f.h);Object.assign(incaActor,f.q,{dir:f.direction});cam.x=f.h.x;cam.y=f.h.y;},
  read(){const f=window.fieldQA,m=incaMind();return {phase:chosenCampCompanion.phase,pos:{x:incaActor.x,y:incaActor.y},distance:dist(incaActor,f.o),private:m.inventory.berries,shared:state.berries,resourceAt:state.harvestedAt[f.o.id]||0,leaderAt:state.harvestedAt[f.own.id]||0,field:companionFieldGoal?.o?.id||null,probe:companionFieldProbe,now:time,available:companionFieldAvailable(f.o),menu:menuOpen(),auto:state.autonomy,needs:m.needs,night:nightStrength(),instruction:state.playerInstruction,selected:controlledSibling,marked:teamSelection?.id??null,orders:state.teamOrders.map(j=>j.ref.id),savedPos:m.position?{...m.position}:null}},
  step(){return tickChosenCompanion(50)},
  cue(){return chosenCampCompanion.cue;},
  menu(){ravenPanel('huginn');},
  elapsed(ms){time+=ms;return tickChosenCompanion(50);},
  nearbyGap(){return dist(state,incaActor);},
  separate(){
   const a=incaActor;
   for(let k=0;k<16;k++){const angle=k*Math.PI/8,p={x:a.x+Math.cos(angle)*180,y:a.y+Math.sin(angle)*180};
    if(incaLand(p.x,p.y)&&!campDanger(p.x,p.y)&&siblingSenseLine(a,p)){Object.assign(state,p);return dist(a,state);}
   }throw Error('No clear regroup approach');
  },
  stale(){incaMind().needs.energy=15;},
  pos(){return {x:incaActor.x,y:incaActor.y};},
  resume(){pageSuspended=false;},

  mark(order=false){const o=window.fieldQA.o;if(!teamTapSelect(o.x,o.y-7)||teamSelection?.id!==o.id)throw Error('Actual berry mark not selected: '+JSON.stringify(teamSelection));if(order){issueTeamOrder();if(!state.teamOrders.some(j=>j.ref.kind==='bush'&&j.ref.id===o.id))throw Error('Actual team order not issued');}return this.read();},
  approach(){const f=window.fieldQA;Object.assign(state,f.z);return this.read();},
  low(){incaMind().needs.hunger=70;return this.read();},
  expired(){companionFieldGoal.expires=time-1;return this.read();},
  collectLeader(){const f=window.fieldQA;Object.assign(state,f.z);const ok=pickBerries(f.o,false);return {ok,...this.read()};},
  restoreFixtureAfterLeader(){const f=window.fieldQA;delete state.harvestedAt[f.o.id];state.berries-=3;this.depart();},
  danger(on){if(!on){if(fieldHazard&&fieldHazardOriginal)Object.assign(fieldHazard,fieldHazardOriginal);fieldHazard=null;fieldHazardOriginal=null;companionSafety.clear();companionSafetyAt=-Infinity;return false;}const v=beasts.find(v=>animalAlive(v)&&hostileWildlife(v))||regionalWildlife.find(v=>animalAlive(v)&&hostileWildlife(v));if(!v)throw Error('No actual dangerous creature');fieldHazard=v;fieldHazardOriginal={x:v.x,y:v.y,homeX:v.homeX,homeY:v.homeY};Object.assign(v,{x:incaActor.x+120,y:incaActor.y,homeX:incaActor.x+120,homeY:incaActor.y});companionSafety.clear();companionSafetyAt=-Infinity;return campDanger(incaActor.x,incaActor.y);},
  manual(){tickInca(50);return this.read();},
  loaded(id,other){pageSuspended=true;const m=incaMind();return {phase:chosenCampCompanion.phase,field:companionFieldGoal?.o?.id??null,private:m.inventory.berries,shared:state.berries,resourceAt:state.harvestedAt[id]||0,leaderAt:state.harvestedAt[other]||0,savedPos:m.position?{...m.position}:null}}

 }; window.__v127Bridge={`)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.fieldCompanionQA,{},{timeout:60000});
 const invite=async()=>{await p.evaluate(()=>fieldCompanionQA.setup());await p.getByRole('button',{name:'Ask Inca',exact:true}).tap();await p.locator('#companionInvite').tap();};

 const fixture=await p.evaluate(()=>fieldCompanionQA.setup());
 await p.getByRole('button',{name:'Ask Inca',exact:true}).tap();
 await p.locator('#companionInvite').tap();
 const field=await p.evaluate(()=>{fieldCompanionQA.depart();fieldCompanionQA.step();return fieldCompanionQA.read();});
 assert.equal(field.field,fixture.resource);await p.evaluate(()=>fieldCompanionQA.menu());
 await p.locator('#companionWait').tap();
 assert.equal(await p.evaluate(()=>fieldCompanionQA.cue()),'wait');
 const startWait=await p.evaluate(()=>{const gap=fieldCompanionQA.separate();return {gap,pos:fieldCompanionQA.pos(),read:fieldCompanionQA.read()};});
 assert.equal(startWait.read.field,null);assert.equal(startWait.read.private,0);
 await p.evaluate(()=>{for(let i=0;i<80;i++)fieldCompanionQA.elapsed(50);});
 assert.deepEqual(await p.evaluate(()=>fieldCompanionQA.pos()),startWait.pos);
 assert.equal(await p.evaluate(()=>fieldCompanionQA.cue()),'wait');
 await p.evaluate(()=>fieldCompanionQA.menu());await p.locator('#companionRegroup').tap();
 assert.equal(await p.evaluate(()=>fieldCompanionQA.cue()),'regroup');
 const moved=await p.evaluate(()=>{for(let i=0;i<140&&fieldCompanionQA.cue();i++)fieldCompanionQA.elapsed(50);
  return {cue:fieldCompanionQA.cue(),gap:fieldCompanionQA.nearbyGap(),pos:fieldCompanionQA.pos(),read:fieldCompanionQA.read()};});
 assert.equal(moved.cue,null);assert.ok(moved.gap<=75.01,'actual physical regroup gap '+moved.gap);
 assert.ok(Math.hypot(moved.pos.x-startWait.pos.x,moved.pos.y-startWait.pos.y)>80);
 assert.equal(moved.read.private,0);
 console.log('PASS trusted wait cancels actual field task, physical regroup and no duplicate pickup',width,height,JSON.stringify({startWait,moved}));
 await p.evaluate(()=>fieldCompanionQA.menu());await p.locator('#companionWait').tap();
 assert.equal(await p.evaluate(()=>fieldCompanionQA.cue()),'wait');
 await p.evaluate(()=>fieldCompanionQA.elapsed(15001));
 assert.equal(await p.evaluate(()=>fieldCompanionQA.cue()),null);
 assert.equal((await p.evaluate(()=>fieldCompanionQA.read())).phase,'following');
 // A previously rendered button must not issue an invalid cue after a needs change.
 await p.evaluate(()=>fieldCompanionQA.menu());await p.evaluate(()=>fieldCompanionQA.stale());
 await p.locator('#companionWait').tap();
 assert.equal(await p.evaluate(()=>fieldCompanionQA.cue()),null);
 await p.locator('#closeBtn').tap();
 await p.evaluate(()=>fieldCompanionQA.step());
 assert.notEqual((await p.evaluate(()=>fieldCompanionQA.read())).phase,'following');
 console.log('PASS wait expiry and stale needs cue do not hold the companion',width,height);
 // Trusted fresh control and a new invitation, then retreat clears wait and follows existing return routine.
 await p.getByRole('button',{name:'Control Inca',exact:true}).tap();await p.evaluate(()=>fieldCompanionQA.manual());
 await p.getByRole('button',{name:'Control Haigen',exact:true}).tap();await invite();
 await p.evaluate(()=>fieldCompanionQA.menu());await p.locator('#companionWait').tap();
 await p.evaluate(()=>fieldCompanionQA.menu());await p.locator('#companionDismiss').tap();
 const retreat=await p.evaluate(()=>({cue:fieldCompanionQA.cue(),read:fieldCompanionQA.read()}));
 assert.equal(retreat.cue,null);assert.equal(retreat.read.phase,'returning');
 await p.waitForFunction(()=>fieldCompanionQA.read().phase==='idle',{}, {timeout:15000});
 assert.deepEqual(errors,[]);
 console.log('PASS trusted retreat clears wait and returns through existing routine',width,height);
 rows.push({width,height,fixture,startWait,moved,retreat,errors});await p.close();
}if(process.env.PROOF_OUTPUT)fs.writeFileSync(process.env.PROOF_OUTPUT,JSON.stringify(rows,null,2))}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
