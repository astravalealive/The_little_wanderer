'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:393,height:668},deviceScaleFactor:1,hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',x=>{if(x.type()==='error'&&x.text().includes('Haigen world rendering error'))errors.push(x.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.ok(source.includes(mark));
   await r.fulfill({response,body:source.replace(mark,`
    let labelNow=null;
    const normalStroke=ctx.strokeText.bind(ctx);
    ctx.strokeText=(t,x,y,w)=>{if(worldNameCandidates().some(q=>q[1]===t))labelNow={t,x,y,opacity:ctx.globalAlpha};return normalStroke(t,x,y,w);};
    const renderLandmark=drawWorldLandmarkName;
    drawWorldLandmarkName=(dt,now)=>{labelNow=null;renderLandmark(dt,now);};
    window.nameQA={
     draw:()=>labelNow,
     go(key,dy,who='haigen'){
      const m=worldNameCandidates().find(a=>a[0]===key);if(!m)return null;
      controlledSibling=who;
      if(who==='inca'){incaActor.x=m[2];incaActor.y=m[3]+dy;incaActor.ready=true;incaActor.room=null;}
      else{state.x=m[2];state.y=m[3]+dy;}
      cam.x=m[2];cam.y=m[3]+dy;cameraDetached=false;look.x=0;look.y=0;
      state.autonomy=false;state.resting=false;
      return {x:m[2],y:m[3]+dy};
     },
     remote(){cam.x=artCart.x;cam.y=artCart.y;cameraDetached=true;look.x=0;look.y=0;},
     actor(){return {x:state.x,y:state.y};},
     hud(){return getWorldNameHud(performance.now());}
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.nameQA,undefined,{timeout:45000});
  const start=await page.evaluate(()=>nameQA.go('inca-art',153));
  await page.waitForTimeout(300);
  assert.notEqual(await page.evaluate(()=>nameQA.draw()?.t),'Inca’s Art Stall');
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(()=>nameQA.draw()?.t==='Inca’s Art Stall',undefined,{timeout:12000});
  await page.keyboard.up('ArrowUp');
  assert.ok((await page.evaluate(()=>nameQA.actor())).y<start.y-15);
  await page.waitForFunction(()=>nameQA.draw()?.opacity===1);
  const label=await page.evaluate(()=>({label:nameQA.draw(),hud:nameQA.hud()}));
  assert.ok(!label.hud.some(h=>label.label.x>=h.left&&label.label.x<=h.right&&label.label.y>=h.top&&label.label.y<=h.bottom),JSON.stringify(label));
  if(process.env.LANDMARK_QA_IMAGE)await page.screenshot({path:process.env.LANDMARK_QA_IMAGE,timeout:45000});
  await page.evaluate(()=>nameQA.go('inca-art',420));
  await page.waitForFunction(()=>!nameQA.draw(),undefined,{timeout:6500});
  await page.evaluate(()=>nameQA.remote());
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(()=>nameQA.draw()),null,'panning without walking does not name the stall');
  for(const [id,dy,who,title] of [['knowledge',90,'inca','Knowledge Stone'],['crossing-1',105,'haigen','Stoneward Bridge'],['saltwick-slip',125,'haigen','Saltwick Slipway'],['riverwatch',85,'haigen','Riverwatch Lighthouse']]){
   await page.evaluate(([k,d,a])=>nameQA.go(k,d,a),[id,dy,who]);
   await page.waitForFunction(t=>nameQA.draw()?.t===t,title,{timeout:9000});
  }
  await page.keyboard.press('m');await page.waitForFunction(()=>nameQA.draw()===null);
  assert.deepEqual(errors,[]);
  console.log('PASS: approach the art stall, fade and remote-pan suppression, Inca’s viewpoint, bridge, slip, lighthouse and overlay hiding.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
