const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=process.env.GAME_PROFILE_URL||'http://127.0.0.1:8776/haigen.html';
const replayEngine=process.env.ACTION_QA_ENGINE;
assert.equal(new URL(root).hostname,'127.0.0.1','local instrumentation only');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [profile,width,height] of [['tablet',1024,768],['phone',390,844]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const reply=await r.fetch(),engine=replayEngine?fs.readFileSync(replayEngine,'utf8'):await reply.text();
   const mark=' window.__v127Bridge={';assert.equal(engine.split(mark).length,2);
   await r.fulfill({response:reply,body:engine.replace(mark,`
 window.campActionSpriteQA={
  stage(level,tool,phase,dir){
   state.clothingLevel=level;state.equipped=tool;state.x=cam.x=1460;state.y=cam.y=1570;
   state.daytime=67;state.autonomy=false;state.energy=state.health=state.hunger=100;
   playerMotion.dir=dir;playerMotion.moving=false;cameraDetached=true;cameraLastPanAt=performance.now();cameraZoom=1;
   window.__haigenSpriteProbe=window.__haigenToolProbe=null;
   if(phase===null)haigenVisualAction=null;
   else haigenVisualAction={kind:tool,start:performance.now()-phase*120000,duration:120000};
  },
  read(){return {sprite:window.__haigenSpriteProbe,tool:window.__haigenToolProbe};}
 };
 `+mark)});
  });
  await p.goto(root,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.campActionSpriteQA,null,{timeout:60000});
  for(const tool of ['axe','shovel']){
   for(const dir of ['down','left','right','up']){
    const name=tool==='axe'?'haigen_level_01_axe_chop':'haigen_level_01_shovel_dig_v2';
    for(const phase of [.07,.34,.62,.86]){
     await p.evaluate(q=>campActionSpriteQA.stage(...q),[1,tool,phase,dir]);
     const frame=Math.floor(phase*4); console.log(profile,"probe",tool,dir,frame);
     await p.waitForFunction(({name,dir,frame})=>{const s=campActionSpriteQA.read().sprite;return s?.source===name&&s.dir===dir&&s.frame===frame&&s.groundedBoots;},{name,dir,frame},{timeout:8000});
    }
   }
  }
  for(const tool of ['axe','shovel']){
   for(const dir of ['down','left','right','up']){
    await p.evaluate(q=>campActionSpriteQA.stage(...q),[2,tool,.61,dir]);
    await p.waitForFunction(({tool,dir})=>{const s=campActionSpriteQA.read();return s.sprite?.source==='haigen_level_02_sprite_sheet'&&s.sprite.gripOverlay===tool&&s.tool?.working&&s.tool.dir===dir;},{tool,dir},{timeout:8000});
    if(process.env.ACTION_QA_OUTPUT&&dir==='right'){
     const target=path.join(process.env.ACTION_QA_OUTPUT,`${profile}-level2-${tool}.png`);
     await p.screenshot({path:target});
    }
   }
  }
  await p.evaluate(()=>campActionSpriteQA.stage(2,'axe',null,'right'));
  await p.waitForFunction(()=>{const s=campActionSpriteQA.read();return s.sprite?.source==='haigen_level_02_sprite_sheet'&&s.sprite.gripOverlay==='axe'&&s.tool?.working===false;},null,{timeout:8000});
  assert.deepEqual(errors,[]);
  console.log(profile+' 32 baked frames with boot anchors, eight upgraded action overlays, stable outfit while holding, and no page errors');
  await p.close();
 }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
