'use strict';
const assert=require('node:assert/strict'),pw=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const baseline=process.env.FORAGE_BASELINE==='1';
const hook=`
let forageFixture=null;
window.forageQA={
 setup(){
  pageSuspended=true;close();releaseMovement();controlledSibling='haigen';
  state.autonomy=false;state.daytime=47;state.resting=false;state.playerInstruction=null;state.campClearingDone=true;state.campTier=2;state.gardenTier=0;state.coopTier=0;state.woodStorageTier=0;
  Object.assign(state,{food:0,fish:0,fishRoast:null,rawMeat:0,eggs:0,vegetables:0,mushrooms:0,berries:0,hunger:41,health:100,energy:98,divineGoals:{},teamOrders:[]});
  state.fieldKnowledge={haigen:[],inca:[]};haigenMind.habits.dangers={};haigenMind.courage=50;haigenMind.curiosity=50;
  siblingTalk=null;siblingExpedition=null;haigenLeisure=null;incaLeisure=null;nextSiblingInvite=time+180000;autoPause=0;autoDestination=null;autoWaypoint=null;autoIgnore.clear();hungerTarget=null;hungerSearchAt=0;hungerRouteAge=0;state.hungerSeeking=false;autoResetNav();
  const safe=o=>o.type==='bush'&&teamSceneryOK(o)&&!landingClear(o)&&berryReady(o)&&!campDanger(o.x,o.y);
  const near=objects.filter(o=>safe(o)&&dist(o,cottage)>450&&dist(o,cottage)<1000);
  let pick=null;
  for(const hidden of near){for(let k=0;k<16;k++){
   const q={x:hidden.x+95*Math.cos(k*Math.PI/8),y:hidden.y+95*Math.sin(k*Math.PI/8)};
   if(!autoStand(q.x,q.y)||campDanger(q.x,q.y)||!siblingSenseLine(q,hidden))continue;
   Object.assign(state,q);if(autoTarget('bush')!==hidden)continue;
   const others=near.filter(v=>v!==hidden&&dist(q,v)>96&&dist(q,v)<260&&siblingSenseLine(q,v));
   const ranked=objects.filter(o=>o!==hidden&&safe(o)&&dist(q,o)<1900).sort((a,b)=>mindTargetScore(a)-mindTargetScore(b));
   const real=ranked[0];if(!real||!others.includes(real))continue;
   pick={q,hidden,real};break;
  }if(pick)break;}
  if(!pick)throw Error('No genuine reachable forage pair');
  forageFixture=pick;worldEditorHidden.add(pick.hidden.id);
  const r=pick.real;fieldBook('haigen').push({key:'berries:'+Math.round(r.x/120)+':'+Math.round(r.y/120),kind:'berries',x:r.x-1,y:r.y,detail:'old location',source:'inca',at:1});
  // Suppress unrelated resident side chores in the disposable fixture only.
  incaActor.ready=false;amyActor.ready=false;state.autonomy=true;autoPause=0;autoResetNav();pageSuspended=false;
  return {hidden:{id:pick.hidden.id,x:pick.hidden.x,y:pick.hidden.y},real:{id:r.id,x:r.x,y:r.y},start:pick.q,actualTarget:autoTarget('bush')?.id};
 },
 read(){const p=forageFixture;return {berries:state.berries,goal:hungerTarget?.id,actor:{x:state.x,y:state.y},dry:autoStand(state.x,state.y),field:structuredClone(fieldBook('haigen')),inca:structuredClone(fieldBook('inca')),hidden:p?state.harvestedAt[p.hidden.id]||0:null,real:p?state.harvestedAt[p.real.id]||0:null,thought:autoJobLabel,hunger:state.hunger};},
 freeze(){pageSuspended=true;state.autonomy=false;save();return this.read();},
 stored(){return {berries:state.berries,field:structuredClone(fieldBook('haigen')),inca:structuredClone(fieldBook('inca'))};},
 memoryChoice(x,y){
  pageSuspended=true;state.autonomy=false;const known=fieldBook('haigen').find(e=>e.kind==='berries'&&e.source==='experience');
  const remembered=objects.find(o=>o.type==='bush'&&o.x===known.x&&o.y===known.y);
  if(!remembered)throw Error('Remembered real bush missing: '+JSON.stringify({known,near:objects.filter(o=>o.type==='bush'&&dist(o,known)<120).map(o=>({id:o.id,x:o.x,y:o.y}))}));
  state.harvestedAt[remembered.id]=Date.now()-46000;worldEditorHidden.delete(remembered.id);
  const before=fieldBook('haigen').slice();let result=null;
  const usable=o=>o.type==='bush'&&o!==remembered&&teamSceneryOK(o)&&!landingClear(o)&&berryReady(o)&&!campDanger(o.x,o.y);
  for(const rival of sceneryInView(remembered.x,remembered.y,300,300).filter(usable)){
   for(let t=.08;t<.48;t+=.04){
    const a={x:rival.x+(remembered.x-rival.x)*t,y:rival.y+(remembered.y-rival.y)*t};
    if(!autoStand(a.x,a.y)||campDanger(a.x,a.y))continue;
    Object.assign(state,a);state.fieldKnowledge.haigen=before.filter(e=>e!==known);const unknown=autoTarget('bush');
    state.fieldKnowledge.haigen=before;const familiar=autoTarget('bush');
    if(unknown?.id===rival.id&&familiar?.id===remembered.id){
     state.harvestedAt[remembered.id]=Date.now();const depleted=autoTarget('bush');
     state.harvestedAt[remembered.id]=Date.now()-46000;worldEditorHidden.add(remembered.id);const concealed=autoTarget('bush');worldEditorHidden.delete(remembered.id);
     result={unknown:unknown.id,familiar:familiar.id,remembered:remembered.id,rival:rival.id,depleted:depleted?.id,concealed:concealed?.id};break;
    }
   }if(result)break;
  }
  return result;
 },
 reloadChoice(){
  pageSuspended=true;state.autonomy=false;
  const known=fieldBook('haigen').find(e=>e.kind==='berries'&&e.source==='experience');
  const source=objects.find(o=>o.type==='bush'&&o.x===known.x&&o.y===known.y);
  if(!source){const next=autoTarget('bush');return {realSourcePresent:false,invented:next?.x===known.x&&next?.y===known.y};}
  const choice=this.memoryChoice();return {realSourcePresent:true,...choice};
 },
 retarget(){
  pageSuspended=true;state.autonomy=false;
  const known=fieldBook('haigen').find(e=>e.kind==='berries'&&e.source==='experience');
  const remembered=objects.find(o=>o.type==='bush'&&o.x===known.x&&o.y===known.y);
  state.harvestedAt[remembered.id]=Date.now()-46000;worldEditorHidden.delete(remembered.id);
  Object.assign(state,{food:0,fish:0,fishRoast:null,rawMeat:0,eggs:0,vegetables:0,mushrooms:0,berries:0,hunger:41,health:100,energy:98});
  let start=null;
  // Isolate the specific mid-route cancellation: a second ripe bush within
  // harvest reach can legitimately be picked on the very next tick. Require
  // an actual alternate but keep it outside immediate reach, so zero stock
  // still proves neither source was picked during these two movement ticks.
  for(const radius of [105,125,145,170,195]){
   for(let k=0;k<24;k++){
    const q={x:remembered.x+radius*Math.cos(k*Math.PI/12),y:remembered.y+radius*Math.sin(k*Math.PI/12)};
    if(!autoStand(q.x,q.y)||campDanger(q.x,q.y)||!siblingSenseLine(q,remembered))continue;
    Object.assign(state,q);if(haigenForageTarget('bush',true)!==remembered)continue;
    worldEditorHidden.add(remembered.id);
    const alternate=haigenForageTarget('bush',true)||haigenForageTarget('mushroom',true);
    worldEditorHidden.delete(remembered.id);
    if(alternate&&dist(q,alternate)>100){start=q;break;}
   }
   if(start)break;
  }
  if(!start)throw Error('No safe remembered-bush approach with a walking-distance alternate');
  hungerTarget=null;hungerSearchAt=0;hungerRouteAge=0;state.hungerSeeking=false;autoPause=0;autoRouteRetryAt=0;autoResetNav();
  hungerDrive(50);const first=hungerTarget?.id,prior=state.harvestedAt[remembered.id];worldEditorHidden.add(remembered.id);
  hungerDrive(50);const after=hungerTarget?.id,still=state.harvestedAt[remembered.id]===prior;worldEditorHidden.delete(remembered.id);
  const threat=[...beasts,...regionalWildlife].find(o=>animalAlive(o)&&hostileWildlife(o));let danger=null;
  if(threat){const p={x:threat.x,y:threat.y};Object.assign(threat,{x:remembered.x,y:remembered.y});
   try{danger={unsafe:!haigenForageValid(remembered),selected:haigenForageTarget('bush')?.id??null};}finally{Object.assign(threat,p);}
  }
  return {remembered:remembered.id,first,after:after??null,still,berries:state.berries,danger};
 },
 medicine(kind){
  pageSuspended=true;state.autonomy=false;const k=haigenForageKinds[kind];let target=null,start=null;
  for(const o of sceneryInView(state.x,state.y,950,950).filter(o=>o.type===kind&&haigenForageValid(o))){
   for(let i=0;i<16;i++){
    const q={x:o.x+100*Math.cos(i*Math.PI/8),y:o.y+100*Math.sin(i*Math.PI/8)};
    if(!autoStand(q.x,q.y)||campDanger(q.x,q.y)||!siblingSenseLine(q,o))continue;
    Object.assign(state,q);if(autoTarget(kind)===o){target=o;start=q;break;}
   }if(target)break;
  }
  if(!target)throw Error('No real safe '+kind+' approach');
  livingTarget=null;livingTargetAge=0;livingScanAt=0;autoPause=0;autoRouteRetryAt=0;autoResetNav();
  const prev=state.harvestedAt[target.id]||0,stock=[state.flowerFinds,state.mushrooms,state.medicinalMushrooms];
  let steps=0,walk=0,dry=true;
  for(let i=0;i<240;i++){const a={x:state.x,y:state.y};livingForage(kind,50);walk+=dist(a,state);dry&&=autoStand(state.x,state.y);steps++;if((state.harvestedAt[target.id]||0)>prev)break;}
  return {kind,id:target.id,x:target.x,y:target.y,walk,dry,steps,harvested:(state.harvestedAt[target.id]||0)>prev,fact:fieldBook('haigen').find(e=>e.kind===k&&e.x===target.x&&e.y===target.y),delta:[state.flowerFinds-stock[0],state.mushrooms-stock[1],state.medicinalMushrooms-stock[2]]};
 }
};
`;
(async()=>{const wk=process.env.FORAGE_WEBKIT==='1';const b=await (wk?pw.webkit:pw.chromium).launch(wk?{headless:true}:{headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.FORAGE_WIDTH||w===+process.env.FORAGE_WIDTH)){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route(/\/haigen-engine-v588\.js\?/,async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,hook+mark)});});
 const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.forageQA,null,{timeout:120000});
 const load=async(reload=false)=>{const version=p.waitForResponse(r=>r.url().includes('/haigen-version.json?t=')&&r.ok(),{timeout:30000});await (reload?p.reload({waitUntil:'domcontentloaded'}):p.goto(url.href,{waitUntil:'domcontentloaded'}));await ready();assert.equal(await(await version).finished(),null);};
 await load();const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});
 await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,null,{timeout:65000});
 const setup=await p.evaluate(()=>forageQA.setup());console.log('SETUP',width,JSON.stringify(setup));
 await p.waitForFunction(()=>forageQA.read().berries>=3,null,{timeout:18000});
 const result=await p.evaluate(()=>forageQA.freeze());console.log('HARVEST',width,JSON.stringify(result));
 assert.equal(result.berries,3);assert.equal(result.dry,true);assert.ok(Math.hypot(result.actor.x-setup.start.x,result.actor.y-setup.start.y)>15);
 if(baseline){assert.ok(result.hidden>0);assert.equal(result.real,0);await p.close();continue;}
 assert.equal(result.hidden,0);assert.ok(result.real>0);const facts=result.field.filter(e=>e.kind==='berries');assert.equal(facts.length,1);assert.deepEqual([facts[0].x,facts[0].y,facts[0].source],[setup.real.x,setup.real.y,'experience']);assert.equal(result.inca.some(e=>e.kind==='berries'&&e.x===setup.real.x&&e.y===setup.real.y),false);
 const snapshot=await p.evaluate(()=>localStorage.getItem('wandererV127PreviewSave'));assert.ok(snapshot);
 const choice=await p.evaluate(()=>forageQA.memoryChoice());console.log('CHOICE',width,JSON.stringify(choice));assert.ok(choice);assert.equal(choice.familiar,choice.remembered);assert.equal(choice.unknown,choice.rival);assert.notEqual(choice.depleted,choice.remembered);assert.notEqual(choice.concealed,choice.remembered);
 const retarget=await p.evaluate(()=>forageQA.retarget());console.log('RETARGET',width,JSON.stringify(retarget));assert.equal(retarget.first,retarget.remembered);assert.notEqual(retarget.after,retarget.remembered);assert.equal(retarget.still,true);assert.equal(retarget.berries,0);assert.ok(retarget.danger?.unsafe);assert.notEqual(retarget.danger.selected,retarget.remembered);
 // The choice/retarget scenarios above manipulate only disposable terrain and
 // inventory. Reload the exact real save captured immediately after harvest.
 await p.addInitScript(raw=>{if(location.hostname==='127.0.0.1'&&!sessionStorage.forageRestart){localStorage.setItem('wandererV127PreviewSave',raw);sessionStorage.forageRestart='1';}},snapshot);
 await load(true);const stored=await p.evaluate(()=>forageQA.stored());assert.equal(stored.berries,3);assert.deepEqual(stored.field.filter(e=>e.kind==='berries'),facts);
 const restart=await p.evaluate(()=>forageQA.reloadChoice());console.log('RELOAD',width,JSON.stringify(restart));if(restart.realSourcePresent)assert.equal(restart.familiar,restart.remembered);else assert.equal(restart.invented,false);
 for(const kind of ['flower','mushroom']){const med=await p.evaluate(kind=>forageQA.medicine(kind),kind);console.log('PREPARATION',width,JSON.stringify(med));assert.equal(med.harvested,true);assert.equal(med.dry,true);assert.ok(med.walk>15);assert.equal(med.fact?.source,'experience');if(kind==='flower')assert.deepEqual(med.delta,[1,0,0]);else assert.ok(JSON.stringify(med.delta)===JSON.stringify([0,2,0])||JSON.stringify(med.delta)===JSON.stringify([0,0,1]));}
 assert.deepEqual(errors,[]);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
