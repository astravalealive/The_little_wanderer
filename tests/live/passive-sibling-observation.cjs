'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
try{for(const [width,height] of (process.env.WATCH_TABLET_ONLY==='1'?[[1024,768]]:process.env.WATCH_PHONE_ONLY==='1'?[[390,844]]:[[390,844],[1024,768]])){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];p.setDefaultNavigationTimeout(90000);
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text())});
 await p.addInitScript(()=>{const pad={id:'watch QA',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[pad];window.watchPad=(x,buttons=[])=>{pad.axes[0]=x;for(let i=0;i<17;i++){pad.buttons[i].pressed=buttons.includes(i);pad.buttons[i].value=buttons.includes(i)?1:0;}};});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),marker=' window.__v127Bridge={';assert.equal(raw.split(marker).length,2);
 await r.fulfill({response,body:raw.replace(marker,`
 window.watchQA={
  state(){return {observed:observedSibling,who:controlledSibling,auto:state.autonomy,h:{x:state.x,y:state.y},i:{x:incaActor.x,y:incaActor.y},cam:{...cam},chart:chartSurvey,detached:cameraDetached,zoom:cameraZoom,route:!!fieldRouteAssist,selection:!!teamSelection,equipped:state.equipped,stocks:[state.wood,state.stone,state.berries,state.food,state.eggs,state.vegetables],food:state.hunger,rest:state.resting,marker:state.playtestMarker||null,sw:haigenMind.controlSwitches,home:homeInside,incaRoom:incaActor.room,thought:haigenMind.lastGoal,incaThought:incaMind().thought,incaGoal:incaActor.berryGoal?.id??incaActor.target?.id??null,haigenGoal:hungerTarget?.id??null,dry:[incaLand(state.x,state.y),incaLand(incaActor.x,incaActor.y)],min:WORLD_MIN,span:WORLD_SPAN,controlActor:chartActor()===state?'haigen':'inca'};},
  fixture(who='haigen'){pageSuspended=true;stopPassiveObservation(false);close();stopFieldRoute();stopNikoOrder();releaseMovement();controlledSibling=who;state.autonomy=who==='inca';autoPause=60000;state.resting=false;state.daytime=40;state.hunger=85;state.energy=85;state.health=100;homeInside=false;autonomousHomeVisit=false;cameraDetached=false;chartSurvey=false;haigenKnock=null;idleTime=0;teamSelection=null;state.playerInstruction=null;
   Object.assign(state,{x:1800,y:1050,wood:14,stone:40,berries:30,food:16,eggs:4,vegetables:3,equipped:'hands'});Object.assign(incaActor,{x:1720,y:1050,ready:true,room:null,napping:false,nightRest:false,target:null,activity:null});incaMindRestored=true;focusGameSiblingCamera(fieldRouteActor(who));sampleGamepad();syncObservationHud();return this.state();},
  freeze(){autoPause=60000;return this.state();},
  tick(inca=false){sampleGamepad();menuController();if(!menuOpen()){update(40);if(inca)tickInca(40);}syncObservationHud();return this.state();},
  direct(){interact();useTool();equipTool('axe');call();return this.state();},
  hunger(){autoPause=0;autoRouteRetryAt=0;hungerSearchAt=0;hungerTarget=null;hungerRouteAge=0;state.hungerSeeking=false;state.hunger=25;state.energy=90;state.health=100;Object.assign(state,{food:0,berries:0,eggs:0,vegetables:0,mushrooms:0,rawMeat:0,fish:0,gardenTier:0});atelier.purse=0;state.playerInstruction=null;autoResetNav();autoDestination=null;incaMindRestored=true;const m=incaMind();Object.assign(m.needs,{hunger:25,energy:90,health:100});m.inventory.berries=0;Object.assign(incaActor,{activity:null,target:null,route:null,wait:0,berryGoal:null,foodPause:0,nextBerrySearch:0,napping:false,nightRest:false});return {state:this.state(),haigenGoal:haigenForageTarget('bush',true),incaGoal:chooseIncaBerryGoal(incaActor,m)};},
  indoor(){homeInside=true;autonomousHomeVisit=false;return this.state();},
  backgroundHome(){state.campTier=Math.max(2,state.campTier);const g=homeExteriorGeometry(displayedHouseTier());stepIntoHome(cottage.x+35,cottage.y+3);return {state:this.state(),door:{x:g.doorX,y:g.stepY+25}};},
  save(){save();return this.state();}
 };
 `+marker)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.watchQA,undefined,{timeout:90000});await ready();
 const state=()=>p.evaluate(()=>watchQA.state()),fixture=(who='haigen')=>p.evaluate(w=>watchQA.fixture(w),who);
 const mini=p.getByRole('button',{name:'Open world map'}),watch=async who=>{await mini.tap();await p.locator('#mapObserve').tap();await p.locator(who==='inca'?'#watchInca':'#watchHaigen').tap();const q=await state();assert.equal(q.observed,who,JSON.stringify(q));assert.equal(q.who,'haigen');assert.equal(q.auto,true);assert.equal(q.controlActor,'haigen','camera cannot impersonate Inca in gameplay');return q;};
 const map=p.locator('#worldMap'),mapTap=async target=>{const r=await map.boundingBox(),q=await state();assert.ok(r);await p.touchscreen.tap(r.x+(target.x-q.min)/q.span*r.width,r.y+(target.y-q.min)/q.span*r.height);};
 let r=await fixture(),a=await watch('inca');assert.deepEqual(a.h,r.h);assert.deepEqual(a.i,r.i);assert.deepEqual(a.cam,a.i);assert.equal(a.route,false);
 assert.equal(await p.locator('#passiveObservationBar').isVisible(),true);assert.match(await p.locator('#passiveObservationLabel').textContent(),/Watching Inca/);assert.equal(await p.locator('#joy').isVisible(),false);assert.equal(await p.locator('#interactBtn').isVisible(),false);assert.equal(await p.locator('#useBtn').isVisible(),false);assert.equal(await p.getByRole('button',{name:'Control Haigen',exact:true}).getAttribute('aria-pressed'),'false');assert.equal(await p.getByRole('button',{name:'Control Inca',exact:true}).getAttribute('aria-pressed'),'false');
 a=await p.evaluate(()=>watchQA.freeze());await p.evaluate(()=>watchPad(0));await p.evaluate(()=>watchQA.tick());await p.keyboard.down('ArrowRight');await p.keyboard.press('Space');await p.evaluate(()=>watchPad(.95,[2,4,7,8]));let b=await p.evaluate(()=>watchQA.tick());
 // Actual raw pad, key/action and direct button/handler attempts cannot take over.
 for(const id of ['eatBtn','restBtn','useBtn','interactBtn','modeBtn','callBtn'])await p.evaluate(id=>document.getElementById(id)?.click(),id);
 await p.evaluate(()=>watchQA.direct());let c=await state();assert.equal(c.observed,'inca');assert.equal(c.auto,true);assert.deepEqual(c.h,a.h);assert.deepEqual(c.i,a.i);assert.deepEqual(c.stocks,a.stocks);assert.equal(c.equipped,a.equipped);assert.equal(c.marker,a.marker);assert.equal(c.route,false);assert.equal(c.selection,false);
 await p.keyboard.up('ArrowRight');await p.evaluate(()=>watchPad(0));await p.evaluate(()=>watchQA.tick());console.log('PASS actual watch authority, keyboard/controller/direct actions, protected supplies',width,height);
 // Map selection is camera-only in watch mode; return focuses the watched sibling.
 await mini.tap();assert.equal(await p.locator('#mapAssistRoute').isDisabled(),true);await mapTap({x:2700,y:1050});b=await state();assert.equal(b.observed,'inca');assert.equal(b.chart,true,JSON.stringify({b,overlay:await p.locator('#overlay').evaluate(e=>e.classList.contains('open')),hint:await p.locator('#chartHint').textContent().catch(()=>null),map:await map.boundingBox()}));assert.equal(b.route,false);assert.deepEqual(b.h,c.h);assert.deepEqual(b.i,c.i);
 await mini.tap();await p.locator('#mapReturnBtn').tap();b=await state();assert.deepEqual(b.cam,b.i);assert.equal(b.chart,false);
 // Trusted drag uses the existing camera panning, not direct gameplay taps.
 const canvas=p.locator('#game'),box=await canvas.boundingBox();assert.ok(box);const x=box.x+box.width*.66,y=box.y+box.height*.5,cdp=await p.context().newCDPSession(p);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-75,y:y+20}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
 c=await state();assert.ok(dist(c.cam,b.cam)>10);assert.equal(c.detached,true);assert.deepEqual(c.h,b.h);assert.deepEqual(c.i,b.i);
 await p.touchscreen.tap(x,y);assert.equal((await state()).selection,false);assert.equal(await p.locator('#overlay').evaluate(e=>e.classList.contains('open')),false);
 let h=await watch('haigen');assert.equal(h.sw,a.sw,'watch target switch cannot reset autonomous planner');assert.deepEqual(h.cam,h.h);
 console.log('PASS watch target changes, real camera pan, map-only scouting',width,height);
 // Two actual hungry siblings choose and physically approach genuine resources,
 // with the camera switch and no injected movement or player order.
 await fixture();await watch('inca');const g=await p.evaluate(()=>watchQA.hunger());assert.ok(g.haigenGoal&&g.incaGoal,JSON.stringify(g));let end=g.state,movedH=0,movedI=0;
 for(let k=0;k<100;k++){end=await p.evaluate(()=>watchQA.tick(true));movedH=Math.max(movedH,dist(g.state.h,end.h));movedI=Math.max(movedI,dist(g.state.i,end.i));if(movedH>12&&movedI>12)break;}
 assert.equal(end.observed,'inca');assert.equal(end.auto,true);assert.equal(end.who,'haigen');assert.ok(movedH>12&&movedI>12,JSON.stringify({g,end,movedH,movedI}));assert.ok(end.dry.every(Boolean));assert.equal(end.haigenGoal,g.haigenGoal.id);assert.equal(end.incaGoal,g.incaGoal.id);assert.equal(end.route,false);assert.equal(end.selection,false);
 console.log('PASS both actual autonomous siblings move for genuine needs during watch',width,height,JSON.stringify({movedH,movedI,haigenGoal:end.thought,haigenTarget:end.haigenGoal,incaGoal:end.incaThought,incaTarget:end.incaGoal,actualTargets:[g.haigenGoal?.id,g.incaGoal?.id]}));
 // Explicit trusted portrait takeover clears held input and grants one controller.
 await fixture();await watch('haigen');await p.evaluate(()=>watchQA.freeze());await p.keyboard.down('ArrowLeft');await p.evaluate(()=>watchPad(-.8));await p.getByRole('button',{name:'Control Inca',exact:true}).tap();b=await state();assert.equal(b.observed,null);assert.equal(b.who,'inca');assert.equal(b.auto,true);await p.evaluate(()=>watchQA.tick(true));c=await state();assert.deepEqual(c.i,b.i,'held input must not cross observation handoff');await p.keyboard.up('ArrowLeft');await p.evaluate(()=>watchPad(0));await p.evaluate(()=>watchQA.tick(true));await p.keyboard.down('ArrowRight');b=await p.evaluate(()=>watchQA.tick(true));await p.keyboard.up('ArrowRight');assert.ok(b.i.x>c.i.x+1);
 await fixture('inca');await watch('haigen');await p.getByRole('button',{name:'Control Haigen',exact:true}).tap();b=await state();assert.equal(b.observed,null);assert.equal(b.who,'haigen');assert.equal(b.auto,false);
 assert.equal(await p.locator('#passiveObservationBar').isVisible(),false);assert.equal(await p.locator('#joy').isVisible(),true);
 console.log('PASS trusted portrait handoff, held input neutral, fresh manual control',width,height);
 // Refuse starting an observer from a manually owned interior; a background
 // autonomous home visit during watch does not open a second scene.
 await fixture();await p.evaluate(()=>watchQA.indoor());await mini.tap();await p.locator('#mapObserve').tap();await p.locator('#watchInca').tap();assert.equal((await state()).observed,null);await p.locator('#closeBtn').tap();
 await fixture();await watch('inca');await p.evaluate(()=>watchQA.freeze());const home=await p.evaluate(()=>watchQA.backgroundHome());assert.equal(home.state.observed,'inca');assert.equal(home.state.home,true);b=await p.evaluate(()=>watchQA.tick());assert.equal(b.observed,'inca');assert.equal(b.auto,true);assert.ok(dist(b.cam,b.i)<20&&dist(b.cam,b.h)>80&&!b.detached,JSON.stringify({home,b}));await p.locator('#passiveObservationStop').tap();assert.equal((await state()).observed,null);assert.equal((await state()).auto,true);
 await fixture();await watch('inca');await p.evaluate(()=>watchQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();b=await state();assert.equal(b.observed,null,'watch is session-only');assert.equal(b.route,false);assert.equal(await p.locator('#passiveObservationBar').isVisible(),false);assert.deepEqual(errors,[]);
 console.log('PASS safe scene guard, autonomous indoor observation and ordinary reload',width,height);
 await p.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
