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
 const fixture=await p.evaluate(()=>fieldCompanionQA.setup());await p.getByRole('button',{name:'Ask Inca',exact:true}).tap();await p.locator('#companionInvite').tap();
 const start=async()=>{const r=await p.evaluate(()=>{fieldCompanionQA.depart();fieldCompanionQA.step();return fieldCompanionQA.read()});assert.equal(r.phase,'following');assert.equal(r.field,fixture.resource,'real field target');return r;};
 const checkCancel=async(kind,action)=>{const before=await start();const input=await p.evaluate(action);const after=await p.evaluate(()=>{fieldCompanionQA.step();return fieldCompanionQA.read()});assert.equal(after.field,null,kind);assert.equal(after.private,before.private);assert.equal(after.resourceAt,before.resourceAt);assert.equal(after.leaderAt,before.leaderAt);assert.equal(after.shared,before.shared);return {kind,before,input,after};};
 const checks=[];
 checks.push(await checkCancel('marked source',()=>fieldCompanionQA.mark(false)));
 checks.push(await checkCancel('actual marked team order',()=>fieldCompanionQA.mark(true)));
 checks.push(await checkCancel('leader approaches',()=>fieldCompanionQA.approach()));
 checks.push(await checkCancel('needs take priority',()=>fieldCompanionQA.low()));
 checks.push(await checkCancel('detour expires',()=>fieldCompanionQA.expired()));
 console.log('PASS separate companion detour cancels for actual mark/order, player approach, lower needs, expiry',width,height);
 const beforePlayer=await start(),player=await p.evaluate(()=>fieldCompanionQA.collectLeader());assert.ok(player.ok);assert.equal(player.shared,beforePlayer.shared+3);const afterPlayer=await p.evaluate(()=>{fieldCompanionQA.step();return fieldCompanionQA.read()});assert.equal(afterPlayer.field,null);assert.equal(afterPlayer.private,beforePlayer.private);assert.equal(afterPlayer.resourceAt,player.resourceAt);assert.equal(afterPlayer.shared,player.shared);await p.evaluate(()=>fieldCompanionQA.restoreFixtureAfterLeader());
 console.log('PASS actual leader picks reserved source first, no double award',width,height);
 const dangerBefore=await start();assert.equal(await p.evaluate(()=>fieldCompanionQA.danger(true)),true);const danger=await p.evaluate(()=>{fieldCompanionQA.step();return fieldCompanionQA.read()});assert.equal(danger.field,null);assert.notEqual(danger.phase,'following');assert.equal(danger.private,dangerBefore.private);assert.equal(danger.resourceAt,dangerBefore.resourceAt);await p.evaluate(()=>fieldCompanionQA.danger(false));
 await invite();
 const handBefore=await start();await p.getByRole('button',{name:'Control Inca',exact:true}).tap();const hand=await p.evaluate(()=>fieldCompanionQA.manual());assert.equal(hand.selected,'inca');assert.equal(hand.phase,'idle');assert.equal(hand.field,null);assert.equal(hand.private,handBefore.private);assert.equal(hand.resourceAt,handBefore.resourceAt);
 console.log('PASS actual danger and trusted control takeover cancel field work',width,height);
 await p.getByRole('button',{name:'Control Haigen',exact:true}).tap();await invite();
 const before=await p.evaluate(()=>{fieldCompanionQA.depart();return fieldCompanionQA.read()});assert.equal(before.phase,'following');await p.evaluate(()=>{for(let n=0;n<180;n++)fieldCompanionQA.step();});const after=await p.evaluate(()=>fieldCompanionQA.read());assert.equal(after.private,before.private+2);assert.ok(after.resourceAt>before.resourceAt);assert.equal(after.leaderAt,before.leaderAt);assert.equal(after.shared,before.shared);assert.ok(Math.hypot(after.pos.x-before.pos.x,after.pos.y-before.pos.y)>25);assert.equal(after.field,null);assert.deepEqual(after.savedPos,{...after.pos,room:null});
 const repeated=await p.evaluate(()=>{for(let n=0;n<180;n++)fieldCompanionQA.step();return fieldCompanionQA.read()});assert.equal(repeated.private,after.private);assert.equal(repeated.resourceAt,after.resourceAt);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.fieldCompanionQA,{},{timeout:60000});const loaded=await p.evaluate(({id,other})=>fieldCompanionQA.loaded(id,other),{id:fixture.resource,other:fixture.leader});assert.equal(loaded.phase,'idle');assert.equal(loaded.field,null);for(const k of ['private','shared','resourceAt','leaderAt'])assert.equal(loaded[k],after[k],k+' reload');assert.deepEqual(loaded.savedPos,after.savedPos);assert.deepEqual(errors,[]);
 rows.push({width,height,fixture,before,after,repeated,loaded,checks,player,afterPlayer,danger,hand,errors});
 console.log('PASS actual separate finite harvest, real movement, repeated update and ordinary reload',width,height,JSON.stringify({fixture,before,after,repeated,loaded}));await p.close();
}if(process.env.PROOF_OUTPUT)fs.writeFileSync(process.env.PROOF_OUTPUT,JSON.stringify(rows,null,2))}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
