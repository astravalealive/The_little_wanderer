'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:9644/haigen.html';
assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  const hooks=[
   ['krakkle-v407.js','  window.__krakkle={',`window.testTurnCrab=active=>{s.mode=active?'stun':'hidden';s.x=active?state.x+108:-2500;s.y=active?state.y:7750;s.hp=320;s.timer=0;lastHit=-Infinity;}`],
   ['swamp-bosses-v420.js','window.__swampBosses={',`window.testTurnToad=active=>{const b=bosses[1];b.phase=active?'stunned':'hidden';b.clock=0;b.hp=230;b.x=active?state.x-100:-2200;b.y=active?state.y:2150;hitAt=-1e9;}`],
   ['thrummaw-v148.js','window.__thrummaw={',`window.testTurnWorm=active=>{s.phase=active?'battle':'defeated';s.hp=240;s.cool=-1e9;s.enemy=-1e6;}`]
  ];
  for(const [file,marker,insert] of hooks)await page.route('**/'+file+'?*',async r=>{
   const response=await r.fetch();let s=await response.text();assert.ok(s.includes(marker));
   if(file==='thrummaw-v148.js')s=s.replace('X=9000,Y=7200','X=1585,Y=1200');
   await r.fulfill({response,body:s.replace(marker,insert+';\n'+marker)});
  });
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__gloamFXQA?.().loaded&&window.testTurnWorm);
  for(const [test,heading,amount,cost] of [['crab','right',60,1],['toad','left',23,0],['worm','down',35,1]]){
   await page.evaluate(test=>{
    const p=window.__gloamPort,s=p.state;
    s.autonomy=false;s.resting=false;s.x=1585;s.y=1081;s.tools.crossbow=3;s.arrows=12;
    window.testTurnCrab(test==='crab');window.testTurnToad(test==='toad');window.testTurnWorm(test==='worm');
    p.renderHotbar();
   },test);
   await page.locator('#hotbar [data-equip="crossbow"]').tap();
   const old=await page.evaluate(()=>window.__gloamAddon.snapshot().lastArcheryRelease?.time??-1);
   const stat=()=>page.evaluate(test=>{
    const release=window.__gloamAddon.snapshot().lastArcheryRelease,
      hp=test==='crab'?window.__krakkle.snapshot().hp:test==='toad'?window.__swampBosses.snapshot().find(b=>b.id==='grumgullet').hp:window.__thrummaw.snapshot().hp;
    const shot=window.__gloamFxInput.combat.arrows.find(a=>a.visualOnly);
    return {release,hp,shot,arrows:window.__gloamPort.state.arrows};
   },test);
   const initial=await stat();
   await page.locator('#useBtn').tap();
   await page.waitForFunction(time=>window.__gloamAddon.snapshot().lastArcheryRelease?.time>time,old);
   const result=await stat();
   assert.equal(result.release.special,true);assert.equal(result.release.dir,heading);
   assert.equal(result.hp,initial.hp-amount);assert.equal(result.arrows,12-cost);
   // Wait through projectile travel: the existing hit cannot be applied twice.
   await page.waitForFunction(()=>!window.__gloamAddon.archeryPose()&&!window.__gloamFxInput.combat.arrows.some(a=>a.visualOnly));
   assert.equal((await stat()).hp,result.hp);assert.equal((await stat()).arrows,result.arrows);
  }
  assert.deepEqual(errors,[]);
  console.log('Krakkle, Grumgullet and Thrummaw retain their existing damage and ammo behavior; visible release travels once.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
