'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8773/haigen.html');
assert.equal(root.hostname,'127.0.0.1','Use an isolated save');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{
  const res=await r.fetch(),s=await res.text(),mark=' window.__v127Bridge={';assert.ok(s.includes(mark));
  await r.fulfill({response:res,body:s.replace(mark,`
   window.steerQA={
    stage(){
     for(let dx=0;dx<240;dx+=8)for(let dy=0;dy<220;dy+=8){
      const x=firstFire.x+155+dx,y=firstFire.y-158+dy;
      let safe=true;for(let a=0;a<96;a+=6)if(blockedBySolid(x+a,y)||!drySceneryGround(x+a,y,4)){safe=false;break;}
      if(!safe)continue;
      state.x=cam.x=x;state.y=cam.y=y;state.autonomy=false;state.resting=false;idleTime=0;
      cameraLastPanAt=performance.now();return x;
     }
     throw Error('No dry clearing for touch steering.');
    },
    read(){return {x:state.x,joyX:joy.x};}
   };
  `+mark)});
 });
 await page.addInitScript(()=>{if(!localStorage.getItem('haigen.phoneSteeringHand'))localStorage.setItem('haigen.phoneSteeringHand','right');});
 const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.steerQA,null,{timeout:60000});
 await page.goto(root.href,{waitUntil:'domcontentloaded'});await ready();
 const joy=page.locator('#joy'),gear=page.locator('#v127Gear'),option=page.locator('#v127SteeringHand');
 const box=async node=>{const b=await node.boundingBox();assert.ok(b);return b;};
 const disjoint=(a,b)=>a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height<=b.y||b.y+b.height<=a.y;
 const centre=async()=>{const j=await box(joy),width=await page.evaluate(()=>innerWidth);assert.ok(Math.abs(j.x+j.width/2-width/2)<=1,JSON.stringify({j,width}));};
 const choose=async(expected)=>{
  await gear.tap();await option.tap();assert.equal(await option.innerText(),'Stick: '+expected);
  await page.locator('#v127CloseSettings').tap();
 };
 await centre(); // Old saved right position must not silently override the new default.
 const cdp=await page.context().newCDPSession(page);
 const audit=async(width,height)=>{
  await page.setViewportSize({width,height});
  await centre();
  const j=await box(joy),a=await box(page.locator('#interactBtn')),u=await box(page.locator('#useBtn'));
  const nav=await box(page.locator('.v127-utilities')),g=await box(gear),h=await box(page.locator('.hotbar'));
  assert.ok(j.x+j.width<=width&&j.y+j.height<=height);
  for(const n of [a,u]){
   const gap=n.x-(j.x+j.width);
   assert.ok(gap>=5&&gap<=16&&n.x+n.width<=width&&n.height>=44,JSON.stringify({j,n,width,gap}));
   assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('button')?.id,{x:n.x+n.width/2,y:n.y+n.height/2}),n===a?'interactBtn':'useBtn');
  }
  assert.ok(disjoint(a,u));
  const gearHit=await page.evaluate(({x,y})=>document.elementsFromPoint(x,y).slice(0,5).map(el=>({button:el.closest('button')?.id,tag:el.tagName,id:el.id,cls:el.getAttribute('class')})),{x:g.x+g.width/2,y:g.y+g.height/2});
  assert.equal(gearHit[0]?.button,'v127Gear',JSON.stringify({width,height,g,gearHit}));
  for(const n of [j,a,u])for(const [key,other] of [['hotbar',h],['gear',g],['utility',nav]])assert.ok(disjoint(n,other),key+' overlaps thumb controls '+JSON.stringify({n,other,width,height}));
  const movedFrom=await page.evaluate(()=>steerQA.stage());
  const x=j.x+j.width/2,y=j.y+j.height/2,id=1;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id}]});
  try{
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+j.width*.38,y,id}]});
   await page.waitForFunction(start=>steerQA.read().x>=start+32,movedFrom,{timeout:3500});
  }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  await page.waitForFunction(()=>steerQA.read().joyX===0);
  console.log(width+'×'+height+': centred stick and clear action targets; unblocked real touch steer and release');
 };
 await audit(390,844);
 await audit(320,568);await audit(844,390);await audit(667,375);await audit(568,320);
 await page.setViewportSize({width:390,height:844});
 await choose('right');assert.ok((await box(joy)).x>260);
 await page.reload({waitUntil:'domcontentloaded'});await ready();assert.ok((await box(joy)).x>260);
 await choose('left');assert.ok((await box(joy)).x<35);
 await choose('centre');await centre();
 await page.reload({waitUntil:'domcontentloaded'});await ready();await centre();
 await page.setViewportSize({width:1024,height:768});
 await page.waitForFunction(()=>document.querySelector('#joy').getBoundingClientRect().left<35);
 await gear.tap();assert.equal(await option.isVisible(),false,'tablet menu should not show a phone-only setting');await page.locator('#v127CloseSettings').tap();
 await page.setViewportSize({width:390,height:844});await centre();
 assert.equal(await page.evaluate(()=>localStorage.getItem('haigen.phoneSteeringPosition')),'centre');
 assert.deepEqual(errors,[]);
 console.log('Centre is the phone default even with a legacy side setting; all choices and reload work; tablet stays unchanged.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
