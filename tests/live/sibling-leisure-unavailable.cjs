'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const u=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:9020/haigen.html');assert.equal(u.hostname,'127.0.0.1');
(async()=>{
 const b=process.env.WEBKIT_EXE?await webkit.launch({executablePath:process.env.WEBKIT_EXE}):await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  let denied=0,drop=true;
  await p.route('**/sibling-leisure.js?*',r=>{if(drop){denied++;return r.abort('failed');}return r.continue();});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
   await r.fulfill({response,body:s.replace(m,`
    window.leisureFailureQA={
     ready:()=>!!cleanHouseArt[2]?.naturalWidth,
     stage(){
      state.campTier=2;state.autonomy=false;state.resting=false;controlledSibling='haigen';
      state.wood=19;state.daytime=40;
      const d=campDoorAdapters().find(o=>o.id==='home'),f=campDoorFoot(d);
      Object.assign(state,f);focusGameSiblingCamera(state);
      const g=homeExteriorGeometry();
      return [g.doorX,(g.doorTop+g.stepY)/2];
     },
     project(x,y){const r=gameCanvas.getBoundingClientRect(),z=worldZoom();return [r.left+(W/2+(x-cam.x)*z)*r.width/W,r.top+(H/2+(y-cam.y)*z)*r.height/H];},
     doorOut(){const d=visitorDoor,r=gameCanvas.getBoundingClientRect();return d&&[r.left+(d.x+d.w/2)*r.width/gameCanvas.width,r.top+(d.y+d.h/2)*r.height/gameCanvas.height];},
     optional(){return [siblingLeisureTick(16,false),siblingLeisureTick(16,true)];},
     room(){return campDoorRoom?.kind||null;},
     stock(){return state.wood;},
     panel(){return document.getElementById('worldError').style.display;}
    };
   `+m)});
  });
  await p.goto(u.href,{waitUntil:'domcontentloaded'});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.leisureFailureQA?.ready(),null,{timeout:60000});
  await ready();assert.equal(denied,1);
  assert.equal(await p.evaluate(()=>typeof window.HaigenSiblingLeisure),'undefined');
  assert.deepEqual(await p.evaluate(()=>leisureFailureQA.optional()),[false,false]);
  const door=await p.evaluate(()=>leisureFailureQA.stage());
  const target=await p.evaluate(([x,y])=>leisureFailureQA.project(x,y),door);
  assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,target),'game');
  await p.touchscreen.tap(...target);
  await p.waitForFunction(()=>leisureFailureQA.room()==='home'&&leisureFailureQA.doorOut());
  await p.touchscreen.tap(...await p.evaluate(()=>leisureFailureQA.doorOut()));
  await p.waitForFunction(()=>!leisureFailureQA.room());
  assert.equal(await p.evaluate(()=>leisureFailureQA.stock()),19);
  assert.equal(await p.evaluate(()=>leisureFailureQA.panel()),'none');
  drop=false;
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal(await p.evaluate(()=>typeof window.HaigenSiblingLeisure),'function');
  assert.equal(await p.evaluate(()=>leisureFailureQA.stock()),19);
  assert.deepEqual(errors,[]);
  console.log('PASS missing sibling leisure: real touch entry/exit, no rendering failure, save retained, script recovers on reload',width,height);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
