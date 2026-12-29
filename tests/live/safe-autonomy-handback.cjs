'use strict';const assert=require('node:assert/strict'),{chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});try{
for(const [width,height] of (process.env.HANDBACK_PHONE_ONLY==='1'?[[390,844]]:[[390,844],[1024,768]])){const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{const pad={id:'qa',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[pad];window.rawPad=(axis,button=-1)=>{pad.axes[0]=axis;pad.buttons.forEach((x,i)=>{x.pressed=i===button;x.value=i===button?1:0});};});
await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),marker=' window.__v127Bridge={';assert.equal(raw.split(marker).length,2);await r.fulfill({response,body:raw.replace(marker,`
window.handoffQA={
 state(){return {auto:state.autonomy,idle:idleTime,h:{x:state.x,y:state.y},pause:autoPause,wet:familyWadeDepth(state.x,state.y),dry:incaLand(state.x,state.y),room:visitorRoom,controller:controlledSibling,stocks:[state.berries,state.wood,state.food],sw:haigenMind.controlSwitches,legal:haigenHandbackAllowed(),home:homeInside};},
 fixture(mode='dry'){pageSuspended=true;stopPassiveObservation(false);close();stopFieldRoute();stopNikoOrder();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.resting=false;state.daytime=40;state.hunger=94;state.energy=95;state.health=100;state.poisonMs=0;homeInside=false;autonomousHomeVisit=false;cameraDetached=false;chartSurvey=false;haigenKnock=null;visitorRoom=null;state.playerInstruction=null;state.autoFreeJob=null;Object.assign(state,{x:1800,y:1050,equipped:'hands',raftAfloat:false,skiffAtSea:false});state.divineGoals={};autoPause=0;autoRouteRetryAt=0;autoResetNav();rawPad(0);sampleGamepad();padNeedsNeutral=false;
 if(mode==='wet'){let wet=null;for(let a=0;a<Math.PI*2&&!wet;a+=.12)for(let f of [1,.99,.95,.9,.85]){const q=lakeEdgePoint(a,f);if(q&&familyWadeDepth(q.x,q.y)>.02&&familyWadeDepth(q.x,q.y)<.7){wet=q;break;}}if(!wet)throw Error('No wet fixture');state.x=wet.x;state.y=wet.y;}
 if(mode==='visitor')visitorRoom='stump';
 if(mode==='home'){state.campTier=Math.max(2,state.campTier);stepIntoHome(cottage.x+35,cottage.y+3);}
 idleTime=14990;return this.state();},
 tick(){sampleGamepad();update(40);return this.state();},
 tool(){useTool();return this.state();},
 enable(){setAutonomy(true,false,false);return this.state();},
 neutralGate(){padNeedsNeutral=true;return this.state();},
 idle(){idleTime=14990;return this.state();}
};
`+marker)});});
await p.goto('http://127.0.0.1:8765/haigen.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.handoffQA,undefined,{timeout:90000});

const a=()=>p.evaluate(()=>handoffQA.state()),fixture=(x='dry')=>p.evaluate(mode=>handoffQA.fixture(mode),x),tick=()=>p.evaluate(()=>handoffQA.tick());
let x=await fixture(),y=await tick();assert.equal(x.legal,true);assert.equal(y.auto,true);assert.equal(y.sw,x.sw+1);assert.deepEqual(y.stocks,x.stocks);assert.deepEqual(y.h,x.h);assert.ok(y.pause>0);
console.log('PASS legal dry idle handback uses existing planner once',width,height);
x=await fixture('wet');assert.ok(x.wet>.02&&!x.dry&&!x.legal);y=await tick();assert.equal(y.auto,false);assert.equal(y.idle,0);assert.equal(y.sw,x.sw);assert.deepEqual(y.stocks,x.stocks);assert.deepEqual(y.h,x.h);await p.getByRole('button',{name:'Control Inca',exact:true}).tap();assert.equal((await a()).controller,'haigen');
x=await fixture('visitor');assert.equal(x.legal,false);y=await p.evaluate(()=>handoffQA.enable());assert.equal(y.auto,false);assert.equal(y.sw,x.sw);assert.equal(y.room,'stump');
x=await fixture('home');assert.equal(x.legal,true,JSON.stringify(x));y=await p.evaluate(()=>handoffQA.enable());assert.equal(y.auto,true);assert.equal(y.home,true);
console.log('PASS actual wet shore, visitor custody and supported own home',width,height);
x=await fixture();let mid=await p.evaluate(()=>handoffQA.tool());assert.equal(mid.idle,0);y=await tick();assert.equal(y.auto,false);assert.ok(y.idle<100);assert.equal(y.sw,x.sw);
x=await fixture();await p.evaluate(()=>rawPad(0,7));y=await tick();assert.equal(y.auto,false);assert.equal(y.idle,0);assert.equal(y.sw,x.sw);
x=await fixture();await p.evaluate(()=>{rawPad(.8);handoffQA.neutralGate()});y=await tick();assert.equal(y.auto,false);assert.equal(y.idle,0);assert.equal(y.sw,x.sw);assert.deepEqual(y.h,x.h);await p.evaluate(()=>rawPad(0));await tick();await p.evaluate(()=>handoffQA.idle());y=await tick();assert.equal(y.auto,true);assert.equal(y.sw,x.sw+1);
console.log('PASS direct tool, held RT, neutral-gated axis and genuine release',width,height);
await p.keyboard.down('ArrowRight');const before=await a();y=await tick();await p.keyboard.up('ArrowRight');assert.equal(y.auto,false);assert.ok(y.h.x>before.h.x);assert.equal(y.sw,before.sw+1);assert.deepEqual(errors,[]);console.log('PASS same-update trusted manual input takes authority',width,height);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
