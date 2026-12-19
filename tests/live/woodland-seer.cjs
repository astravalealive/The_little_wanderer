'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[],art=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('grove-keeper.webp'))art.push(r.url());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),src=await res.text(),at=' window.__v127Bridge={';
   assert.equal(src.split(at).length,2);
   await r.fulfill({response:res,body:src.replace(at,`
    const restoredGrove=structuredClone(state.seerGrove);
    window.seerQA={
     reads(){return structuredClone(state.seerGrove);},
     loaded:()=>restoredGrove,
     art:()=>seerAtlas?.naturalWidth||0,
     frame(phase=65){
      pageSuspended=true;state.daytime=Math.floor(state.daytime/180)*180+phase;state.autonomy=false;state.resting=false;
      Object.assign(state,{x:1540,y:1406});Object.assign(cam,seerGroveAPI.home);cameraDetached=true;
      cameraZoom=.83;cameraLastPanAt=performance.now();draw();drawMoonlight();
      return {
       stand:autoStand(seerGroveAPI.home.x,seerGroveAPI.home.y),
       entrance:Array.from({length:23},(_,i)=>autoStand(-1123,4494+i*10)).every(Boolean),
       near:seerNearby(),after:structuredClone(state.seerGrove)
      };
     },
     run(day,n,wet=0){
      state.daytime=day*180+55;state.weather.rain=wet;
      let total=0,max=0,dry=true;
      for(let i=0;i<n;i++){
       const a=seerGrove.actor,x=a.x,y=a.y;time+=50;seerGrove.tick(50,state.daytime);
       const d=Math.hypot(x-a.x,y-a.y);total+=d;max=Math.max(max,d);dry&&=autoStand(a.x,a.y);
      }
      return {total,max,dry,acting:seerGrove.actor.acting,plants:structuredClone(state.seerGrove.plants)};
     },
     standNear(){
      const a=seerGrove.actor;const at=[[0,45],[36,0],[-36,0],[0,-45]].map(([x,y])=>({x:a.x+x,y:a.y+y})).find(p=>autoStand(p.x,p.y));
      if(!at)return false;
      Object.assign(state,at);controlledSibling='haigen';state.weather.rain=0;
      focusGameSiblingCamera(state);draw();drawMoonlight();return seerNearby();
     },
     supplies(){return [state.wood,state.seeds,state.twigs,state.berries,atelier.purse];},
     rendered(){
      const cells=[],old=ctx.drawImage;
      ctx.drawImage=function(im,...a){if(im===seerAtlas)cells.push(a);return old.call(this,im,...a);};
      try{draw();}finally{ctx.drawImage=old;}
      return cells;
     }
    };
   `+at)});});
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.seerQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(art,[],'seer artwork is not loaded at the ordinary spawn');
  const supplies=await p.evaluate(()=>seerQA.supplies());
  const first=await p.evaluate(()=>seerQA.frame());assert.equal(first.near,false);assert.equal(first.stand,true);assert.equal(first.entrance,true);
  assert.equal(first.after.plants.filter(Boolean).length,0);
  await p.waitForFunction(()=>seerQA.art()===2048);const frame=await p.evaluate(()=>seerQA.rendered());assert.equal(frame.length,1);assert.equal(art.length,1);
  if(process.env.SEER_OUT)await p.screenshot({path:process.env.SEER_OUT+'/day-'+width+'.png'});
  const wet=await p.evaluate(()=>seerQA.run(437,520,.93));assert.equal(wet.plants.filter(Boolean).length,0);
  const work=await p.evaluate(()=>seerQA.run(437,1100));assert.equal(work.plants.filter(Boolean).length,1,JSON.stringify(work));assert.ok(work.total>50&&work.max<4&&work.dry,JSON.stringify(work));
  const sameDay=await p.evaluate(()=>seerQA.run(437,900));assert.deepEqual(sameDay.plants,work.plants);
  const grown=await p.evaluate(()=>{let v;for(let day=438;day<=444;day++)v=seerQA.run(day,1100);return v;});
  assert.equal(grown.plants.filter(Boolean).length,6);assert.ok(grown.plants.some(p=>p.stage===2));assert.ok(grown.dry&&grown.max<4);
  const night=await p.evaluate(()=>seerQA.frame(104));assert.equal(night.entrance,true);
  if(process.env.SEER_OUT)await p.screenshot({path:process.env.SEER_OUT+'/night-'+width+'.png'});
  assert.equal(await p.evaluate(()=>seerQA.standNear()),true);
  await p.locator('#interactBtn').tap();
  const modal=p.locator('#modalBody');await modal.getByRole('heading',{name:'The Völva'}).waitFor();
  await modal.getByRole('button',{name:'Tell me about your past'}).tap();assert.match(await modal.innerText(),/learning how to listen/);
  await modal.getByRole('button',{name:'Other god stories'}).tap();
  await modal.getByRole('button',{name:'Thor',exact:true}).tap();
  assert.match(await modal.innerText(),/hammer.*wedding/s);
  await modal.getByRole('button',{name:'Other god stories'}).tap();
  await modal.getByRole('button',{name:'Freyja',exact:true}).tap();
  assert.match(await modal.innerText(),/Fólkvangr/);
  const saved=await p.evaluate(()=>seerQA.reads());assert.deepEqual(saved.heard.haigen,['thor','freyja']);assert.deepEqual(saved.heard.inca,[]);
  assert.doesNotMatch(await modal.innerText(),/I am Odin|my true identity/i);
  assert.deepEqual(await p.evaluate(()=>seerQA.supplies()),supplies);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  assert.deepEqual(await p.evaluate(()=>seerQA.loaded()),saved);
  assert.deepEqual(errors,[]);
  console.log('Verified clearing, first appearance, dry growth, sheltered rain, reachable entrance, touch lore and save',width,height);
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
