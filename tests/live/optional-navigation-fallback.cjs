'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8995/haigen.html');assert.equal(base.hostname,'127.0.0.1');
const key='wandererV127PreviewSave',now=Date.now(),baseline=process.env.BASELINE_OPTIONAL_NAV==='1';
const fixture={x:994,y:13,daytime:61125,worldLayout:3000,wood:74,stone:17,health:100,hunger:90,energy:90,devKitWelcomeGranted:true,devKitEnabled:false,autonomy:false,campClearingDone:true,haigenLastVisit:now,lastSavedAt:now,structures:[],memories:['A dry route was found.'],removed:[],discoveries:[]},raw=JSON.stringify(fixture);
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of (baseline?[[390,844]]:[[390,844],[1024,768]])){
  const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));let intercepted=0;
  await p.addInitScript(({key,raw})=>{if(!sessionStorage.getItem('optionalNavigationQA')){localStorage.setItem(key,raw);sessionStorage.setItem('optionalNavigationQA','1');}window.__trustedJoy=[];for(const t of ['pointerdown','pointerup'])document.addEventListener(t,e=>{if(e.target.closest?.('#joy'))window.__trustedJoy.push({type:t,trusted:e.isTrusted});},true);},{key,raw});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  const pattern='**/experiments/engine-foundations/navigation-watchdog.js*';
  await p.route(pattern,r=>{intercepted++;return width===390?r.abort():r.fulfill({contentType:'application/javascript',body:'window.HaigenNavigationWatchdog={BlockedStepTracker:function(){this.reset=()=>{};this.bump=()=>false;}};'});});
  await p.goto(base.href,{waitUntil:'domcontentloaded'});
  if(baseline){await p.locator('#worldError').waitFor({state:'visible',timeout:90000});const msg=await p.locator('#worldError').textContent();assert.match(msg,/BlockedStepTracker|HaigenNavigationWatchdog/);assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw);assert.equal(await p.evaluate(()=>!!window.__haigenWorldReady),false);assert.equal(intercepted,1);console.log('Reproduced actual P430 boot error on a missing optional script; original raw fixture stayed intact:',msg);await c.close();continue;}
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady,{},{timeout:90000});
  await ready();assert.equal(intercepted,1);assert.equal(await p.locator('#worldError').isVisible(),false);
  const snapshot=()=>p.evaluate(()=>__v127Bridge.snapshot()),initial=await snapshot();assert.equal(initial.wood,74);assert.equal(initial.stone,17);assert.equal(initial.day,340);
  const joystick=await p.locator('#joy').boundingBox();assert(joystick&&joystick.width>30);const cd=await c.newCDPSession(p),cx=joystick.x+joystick.width/2,cy=joystick.y+joystick.height/2;
  async function move(){const before=await snapshot();for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){const x=Math.round(cx+dx*joystick.width*.32),y=Math.round(cy+dy*joystick.height*.32);await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await p.waitForTimeout(450);await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(80);const after=await snapshot(),delta=Math.hypot(after.x-before.x,after.y-before.y);assert(delta<150,'no teleport');if(delta>8)return after;}throw Error('manual joystick did not move character');}
  const moved=await move();assert.equal(moved.wood,74);assert.equal(moved.stone,17);
  // The actual Adventure menu must still hand control back and forth.
  async function toggle(){await p.locator('#v127Gear').tap();await p.locator('#v127Settings [data-action=modeBtn]').tap();}
  await toggle();await p.waitForTimeout(600);assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).autonomy,key),true);
  await toggle();assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).autonomy,key),false);await move();
  const trust=await p.evaluate(()=>__trustedJoy);assert(trust.some(e=>e.type==='pointerdown')&&trust.every(e=>e.trusted));const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(saved.wood,74);assert.equal(saved.stone,17);assert.equal(saved.devKitEnabled,false);
  await p.reload({waitUntil:'domcontentloaded'});await ready();assert.equal(intercepted,2);assert.equal((await snapshot()).wood,74);await move();
  await p.unroute(pattern);await p.reload({waitUntil:'domcontentloaded'});await ready();assert.equal(await p.evaluate(()=>typeof window.HaigenNavigationWatchdog?.NavigationWatchdog),'function');assert.equal((await snapshot()).wood,74);assert.equal(await p.locator('#worldError').isVisible(),false);assert.deepEqual(errors,[]);
  console.log('PASS actual '+width+' touch manual movement with '+(width===390?'missing':'partial')+' optional module, autonomous/manual handoff, saved stock, disabled reload and normal reload.');
  await c.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
