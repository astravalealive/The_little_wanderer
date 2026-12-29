'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
try{for(const [width,height,who] of [[390,844,'haigen'],[1024,768,'inca']]){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 p.setDefaultNavigationTimeout(90000);
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text())});
 await p.addInitScript(()=>{const pad={id:'route QA',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[pad];window.routePad=x=>pad.axes[0]=x;});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),raw=await response.text(),marker=' window.__v127Bridge={';assert.equal(raw.split(marker).length,2);
 await r.fulfill({response,body:raw.replace(marker,`
 window.routeQA={
  state(){const a=fieldRouteActor(controlledSibling),q=fieldRouteAssist;return {who:controlledSibling,a:{x:a.x,y:a.y},h:{x:state.x,y:state.y},i:{x:incaActor.x,y:incaActor.y},auto:state.autonomy,route:q?{who:q.who,target:{...q.target},path:q.path.map(p=>({...p})),leg:q.leg}:null,dry:fieldRouteStand(a.x,a.y),chart:chartSurvey,stocks:[state.wood,state.stone,state.berries,state.food],idle:idleTime,min:WORLD_MIN,span:WORLD_SPAN};},
  fixture(who){pageSuspended=true;close();stopFieldRoute();releaseMovement();controlledSibling=who;state.autonomy=who==='inca';autoPause=60000;state.resting=false;state.daytime=40;state.hunger=85;state.energy=85;state.health=100;homeInside=false;cameraDetached=false;chartSurvey=false;haigenKnock=null;idleTime=0;
   const a=fieldRouteActor(who),other=fieldRouteActor(who==='inca'?'haigen':'inca');
   Object.assign(a,{x:1800,y:1050,ready:true,room:null,napping:false,nightRest:false});Object.assign(other,{x:1720,y:1050,ready:true,room:null,napping:false,nightRest:false});
   focusGameSiblingCamera(a);sampleGamepad();return this.state();},
  tick(){sampleGamepad();update(40);if(controlledSibling==='inca')tickInca(40);return this.state();},
  unsafePoint(){const a=fieldRouteActor(controlledSibling);for(let y=-500;y<=500;y+=40)for(let x=-500;x<=500;x+=40)if(Math.hypot(x,y)>140&&!fieldRouteStand(a.x+x,a.y+y))return{x:a.x+x,y:a.y+y};return null;},
  blockNext(){const a=fieldRouteActor(controlledSibling),q=fieldRouteAssist;const x=beasts.find(v=>animalAlive(v)&&hostileWildlife(v))||regionalWildlife.find(v=>animalAlive(v)&&hostileWildlife(v));if(!x)throw Error('No existing dangerous creature');Object.assign(x,{x:a.x+120,y:a.y,homeX:a.x+120,homeY:a.y});return campDanger(a.x,a.y);},
  otherAutonomy(){setAutonomy(true,false,false);return this.state();},
  save(){save();return this.state();}
 };
 `+marker)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.routeQA,undefined,{timeout:90000});await ready();
 const state=()=>p.evaluate(()=>routeQA.state());const fixture=()=>p.evaluate(w=>routeQA.fixture(w),who);
 const map=p.locator('#worldMap'),mini=p.getByRole('button',{name:'Open world map'}),routeButton=p.locator('#mapAssistRoute');
 const mapTap=async target=>{const r=await map.boundingBox(),s=await state();assert.ok(r);await p.touchscreen.tap(r.x+(target.x-s.min)/s.span*r.width,r.y+(target.y-s.min)/s.span*r.height);};
 const target={x:1940,y:1050};const openRoute=async()=>{await mini.tap();await routeButton.tap();assert.equal(await routeButton.getAttribute('aria-pressed'),'true');};
 const start=async()=>{await openRoute();await mapTap(target);const r=await state();assert.ok(r.route,JSON.stringify({width,who,r,hint:await p.locator('#chartHint').textContent().catch(()=>null)}));assert.equal(r.route.who,who);assert.ok(r.route.path.length);assert.equal(await map.isVisible(),false);return r;};
 let r=await fixture();await mini.tap();await mapTap(target);let normal=await state();assert.deepEqual(normal.a,r.a);assert.equal(normal.route,null,'default map tap remains camera-only');
 r=await fixture();let a=await start();assert.deepEqual(a.a,r.a);assert.deepEqual(a.stocks,r.stocks);assert.equal(a.chart,false);
 let b=await p.evaluate(()=>routeQA.tick());assert.ok(distance(b.a,a.a)>1&&distance(b.a,a.a)<=7.601);assert.equal(b.dry,true);
 if(who==='haigen')await p.keyboard.down('ArrowLeft');else await p.evaluate(()=>routePad(-.9));
 let c=await p.evaluate(()=>routeQA.tick());assert.equal(c.route,null,'one update cancels assistance');assert.ok(c.a.x<b.a.x-3,'fresh manual input wins in same update');assert.ok(distance(c.a,b.a)<=7.601);
 if(who==='haigen')await p.keyboard.up('ArrowLeft');else await p.evaluate(()=>routePad(0));
 console.log('PASS actual chart route and same-tick manual takeover',width,height,JSON.stringify({who,a,b,c}));
 await fixture();a=await start();
 if(who==='inca'){const independent=await p.evaluate(()=>routeQA.otherAutonomy());assert.ok(independent.route,'Haigen autonomy change cannot cancel Inca route');}
 const joy=await p.locator('#joy').boundingBox();assert.ok(joy);const cdp=await p.context().newCDPSession(p),cx=joy.x+joy.width/2,cy=joy.y+joy.height/2;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx,y:cy}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx-joy.width*.27,y:cy}]});
 b=await p.evaluate(()=>routeQA.tick());assert.equal(b.route,null,'actual joystick cancels in one update');assert.ok(b.a.x<a.a.x-1);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
 await fixture();await start();await p.keyboard.press('Space');assert.equal((await state()).route,null,'direct action cancels assistance');console.log('PASS touch steering and direct action interruption',width,height,who);

 await fixture();a=await start();await p.keyboard.down('ArrowLeft');await p.keyboard.down('ArrowRight');b=await p.evaluate(()=>routeQA.tick());assert.equal(b.route,null,'opposing raw keys still cancel');assert.deepEqual(b.a,a.a);await p.keyboard.up('ArrowLeft');await p.keyboard.up('ArrowRight');
 await fixture();a=await start();const goal=a.route.target;let prev=a,maxStep=0,steps=0;
 for(;steps<120;steps++){let t=await p.evaluate(()=>routeQA.tick());maxStep=Math.max(maxStep,distance(t.a,prev.a));assert.ok(t.dry);prev=t;if(!t.route)break;}
 assert.equal(prev.route,null);assert.ok(distance(prev.a,goal)<=12.01,JSON.stringify({goal,prev,steps}));assert.ok(maxStep<=7.601&&steps>5);console.log('PASS actual safe route arrival',width,height,JSON.stringify({who,goal,at:prev.a,maxStep,steps}));
 r=await fixture();await openRoute();const bad=await p.evaluate(()=>routeQA.unsafePoint());assert.ok(bad);await mapTap(bad);b=await state();assert.equal(b.route,null);assert.deepEqual(b.a,r.a);assert.equal(await map.isVisible(),true);assert.match(await p.locator('#chartHint').textContent(),/dry|safe|blocked|nearby/i);await p.locator('#closeBtn').tap();
 await fixture();a=await start();assert.equal(await p.evaluate(()=>routeQA.blockNext()),true);b=await p.evaluate(()=>routeQA.tick());assert.equal(b.route,null,'actual nearby danger ends assistance');assert.deepEqual(b.a,a.a);
 console.log('PASS unsafe target and actual danger refusal',width,height,who);
 // Fresh context avoids retaining the deliberately placed hostile fixture.
 await p.reload({waitUntil:'domcontentloaded'});await ready();await fixture();a=await start();
 const other=p.getByRole('button',{name:who==='haigen'?'Control Inca':'Control Haigen',exact:true});await other.tap();b=await state();
 assert.equal(b.route,null,'identity handoff cannot inherit route');assert.notEqual(b.who,who);
 await fixture();a=await start();await p.evaluate(()=>routeQA.save());await p.reload({waitUntil:'domcontentloaded'});await ready();b=await state();assert.equal(b.route,null,'route is session-only, not saved');
 console.log('PASS route custody and ordinary reload',width,height,who);
 assert.deepEqual(errors,[]);await p.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
