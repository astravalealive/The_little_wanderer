'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const live=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8976/haigen.html');
assert.equal(live.hostname,'127.0.0.1');
const key='wandererV127PreviewSave';
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const ctx=await b.newContext({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  const seed=JSON.stringify({worldLayout:3000,daytime:8216,x:1518,y:1833,wood:13,autonomy:false,devKitEnabled:true,memories:['Canonical save sentinel']});
  const regular=await ctx.newPage();
  await ctx.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await ctx.route('**/fixture-rehearsal-save',r=>r.fulfill({body:'<!doctype html><meta charset=utf-8><title>Disposable fixture</title>',contentType:'text/html'}));
  await ctx.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),s=await res.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
   await r.fulfill({response:res,body:s.replace(m,`
    const labHouse=()=>worldEditorBuiltinById.get(280012);
    const toScreen=(x,y)=>{const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
     return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];};
    window.rehearsalQA={
     info(){const o=labHouse();return {at:[o.x,o.y],actor:[state.x,state.y],owner:haigenSaveOwner,room:visitorBuilding?.id??null,
      oldDoor:authoredTownDoorTap(1500,6923)?.id??null,newDoor:authoredTownDoorTap(o.x,o.y-42)?.id??null,
      home:saltwickLife.view(saltwickResidents,0,saltwickResolvedLayout()).people.find(a=>a.id==='asa').x,
      out:saltwickLife.view(saltwickResidents,100,saltwickResolvedLayout()).people.find(a=>a.id==='asa').x};},
     track(){const o=labHouse();return toScreen(o.x,o.y-46);},
     leave(){const d=visitorDoor,r=gameCanvas.getBoundingClientRect();return d&&[r.left+(d.x+d.w/2)*r.width/gameCanvas.width,r.top+(d.y+d.h/2)*r.height/gameCanvas.height];},
     save(){
      // All writes here land only in the rehearsal page's temporary map.
      state.wood=37;return writeGameSave(true);
     }
    };
   `+m)});
  });
  await regular.goto(new URL('./fixture-rehearsal-save',live).href);
  await regular.evaluate(([key,value])=>{localStorage.setItem(key,value);sessionStorage.setItem('rehearsal-canonical-session','unchanged');},[key,seed]);
  await regular.addInitScript(()=>{
   if(location.pathname.endsWith('/haigen.html'))window.__haigenSaveWriteBlocked=true;
  });
  await regular.goto(live.href,{waitUntil:'domcontentloaded'});
  const ready=async p=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.rehearsalQA,null,{timeout:60000});
  await ready(regular);
  const normal=await regular.evaluate(()=>rehearsalQA.info());
  assert.deepEqual(normal.at,[1500,6965]);assert.notEqual(normal.owner,'isolated');
  const before=await regular.evaluate(k=>localStorage.getItem(k),key);
  assert.equal(before,seed);
  await regular.locator('#v127Gear').tap();
  const more=regular.locator('.v127-advanced');if(!await more.evaluate(e=>e.open))await more.locator('summary').tap();
  await regular.getByRole('button',{name:'Developer testing'}).tap();
  await regular.getByRole('button',{name:'Building previews',exact:true}).tap();
  await regular.getByRole('button',{name:'Building placement survey',exact:true}).tap();
  await regular.getByRole('button',{name:'Åsa’s cottage',exact:true}).tap();
  const survey=regular.getByRole('region',{name:'Building placement survey'});
  for(let i=0;i<3;i++)await survey.getByRole('button',{name:'Move preview east'}).tap();
  const link=survey.getByRole('link',{name:'Test move in a copy'});
  assert.match(await link.getAttribute('href'),/review=placement&building=280012&dx=96&dy=0$/);
  const [lab]=await Promise.all([ctx.waitForEvent('page'),link.tap()]);
  await ready(lab);
  assert.equal(await lab.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed');
  const moved=await lab.evaluate(()=>rehearsalQA.info());
  assert.deepEqual(moved.at,[1596,6965]);assert.equal(moved.home,1596);assert.equal(moved.oldDoor,null);assert.equal(moved.newDoor,280012);
  assert.equal(moved.owner,'isolated');assert.equal(await lab.evaluate(()=>window.opener),null);
  assert.equal(await lab.evaluate(()=>sessionStorage.getItem('rehearsal-canonical-session')),null);
  const tap=async(p,[x,y])=>{assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'game');await p.touchscreen.tap(x,y);};
  await tap(lab,await lab.evaluate(()=>rehearsalQA.track()));
  await lab.waitForFunction(()=>rehearsalQA.info().room===280012&&rehearsalQA.leave());
  await tap(lab,await lab.evaluate(()=>rehearsalQA.leave()));
  assert.equal(await lab.evaluate(()=>rehearsalQA.save()),true);
  assert.equal(await lab.evaluate(k=>JSON.parse(localStorage.getItem(k)).wood,key),37);
  assert.equal(await regular.evaluate(k=>localStorage.getItem(k),key),before);
  assert.deepEqual((await regular.evaluate(()=>rehearsalQA.info())).at,[1500,6965]);
  await lab.reload();await ready(lab);
  assert.equal(await lab.locator('#placementRehearsalStatus').getAttribute('data-result'),'placed');
  assert.notEqual(await lab.evaluate(k=>JSON.parse(localStorage.getItem(k)).wood,key),37);
  const blocked=new URL(lab.url());blocked.searchParams.set('dx','-96');
  await lab.goto(blocked.href);await ready(lab);
  assert.equal(await lab.locator('#placementRehearsalStatus').getAttribute('data-result'),'rejected');
  assert.deepEqual((await lab.evaluate(()=>rehearsalQA.info())).at,[1500,6965]);
  const malformed=new URL(lab.url());malformed.searchParams.set('dx','21');
  await lab.goto(malformed.href);
  await lab.getByText('This browser could not open an isolated review.',{exact:false}).waitFor();
  assert.equal(await regular.evaluate(k=>localStorage.getItem(k),key),before);
  assert.equal(await regular.evaluate(()=>sessionStorage.getItem('rehearsal-canonical-session')),'unchanged');
  assert.deepEqual(errors,[]);
  console.log('PASS real survey link, safe isolated apply, original same-origin save intact, actual room, reload, and rejection',width,height);
  await ctx.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
