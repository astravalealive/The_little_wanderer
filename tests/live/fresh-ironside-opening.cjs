'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','Use an isolated origin, never a live save');
assert.equal(url.pathname+url.search,'/haigen.html');
const journalTitle='The torn pack strap';
const saveKey='wandererV127PreviewSave';

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const order of [['strap','amy'],['amy','strap']]){
   const context=await browser.newContext({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   try{
    assert.deepEqual((await context.storageState()).origins,[]);
    const page=await context.newPage(),errors=[],artRequests=new Set();
    const deferredNames=['fish-cooking-stages.png','meat_decay_sprites.png','rotten_meat_flies.png'];
    page.on('request',r=>{const name=new URL(r.url()).pathname.split('/').at(-1);if(deferredNames.includes(name))artRequests.add(name);});
    page.on('pageerror',err=>errors.push(err.message));
    await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
     path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
    await page.route('**/haigen-engine-v588.js?*',async r=>{
     const response=await r.fetch(),js=await response.text(),mark=' window.__v127Bridge={';
     // Observe only actual companion deliveries. These can occur during the long
     // touch walk independently of the story and must not count as a story reward.
     const credit="const gift=c.gift;c.gift=null;c.mode='watching';";
     const receipt="mindEvent('gift',rabbit?'Dylan':'Skölli');";
     assert.equal(js.split(credit).length,2);assert.equal(js.split(receipt).length,2);
     const audited=js.replace(credit,credit+
      "const qaBefore=qaOpeningInventory.map(k=>state[k]||0);")
      .replace(receipt,"qaOpeningInventory.forEach((k,i)=>{qaOpeningGifts[i]+=(state[k]||0)-qaBefore[i];});"+receipt);
     // Keep manual control across test-runner delays without changing story or actors.
     const idle=/if\(idleTime>15000(?=[&)])/g;
     assert.equal((audited.match(idle)||[]).length,1);
     const manual=audited.replace(idle,"if(idleTime>Number.MAX_SAFE_INTEGER");
     assert.ok(manual.includes(mark));
     await r.fulfill({response,body:manual.replace(mark,`
      // Observation plus waypoint planning only: no save, actor or story state is set.
      const qaOpeningInventory=['wood','stone','food','berries','fish','twigs'];
      const qaOpeningGifts=qaOpeningInventory.map(()=>0);
      window.openingQA={
       read:()=>({x:state.x,y:state.y,day:Math.floor(state.daytime/180)+1,stage:state.story.stage,
        retired:state.story.oldStreamQuestRetired,autonomy:state.autonomy,
        amy:{x:amyActor.x,y:amyActor.y,ready:amyActor.ready},
        strap:firstIronsideClue.anchor,observed:firstIronsideClue.has(state.ironsideTrailClue,'haigen'),
        incaObserved:firstIronsideClue.has(state.ironsideTrailClue,'inca'),
        met:state.familyAmyMeet?.haigen===true,incaMet:state.familyAmyMeet?.inca===true,
        warned:fieldBook('haigen').some(v=>v.kind===siblingRouteMemory.kind),
        inventory:qaOpeningInventory.map(k=>state[k]||0),gifts:[...qaOpeningGifts],
        answer:siblingMemoryAnswer('haigen','Where is Dad?')}),
       route:(dest,reach)=>awakeningRoute(dest,reach),
       nearAmy:()=>Math.hypot(state.x-amyActor.x,state.y-amyActor.y)<=25&&!chartIndoors(),
       // Render disposable action fixtures after the source/story checks.
       coldArt:()=>[fishRoastArt,meatDecayArt,rottenFlyAtlas].every(a=>!a.hasAttribute('src')),
       warmArt(){
        const f=state.fishRoast,d={id:'meat-art-fixture',x:state.x,y:state.y,droppedAt:Date.now()-650000};
        try{state.fishRoast={x:state.x,y:state.y,elapsed:15000};drawFishRoast();drawMeatDrop(d);}
        finally{state.fishRoast=f;}
        return [fishRoastArt,meatDecayArt,rottenFlyAtlas].map(a=>a.complete&&a.naturalWidth>0).every(Boolean);
       }
      };
     `+mark)});
    });
    const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&
     window.__v127UIReady&&window.openingQA?.read().amy.ready,null,{timeout:65000});
    const entry=new URL(order[0]==='strap'?'./':'./index.html?activateHaigen=1',url);
    await page.goto(entry.href,{waitUntil:'domcontentloaded'});
    await page.waitForURL(url.href);await ready();
    assert.equal(await page.locator('canvas#game').count(),1);
    assert.equal(await page.locator('canvas#world').count(),0);
    assert.deepEqual([...artRequests],[]);
    assert.equal(await page.evaluate(()=>openingQA.coldArt()),true);
    const read=()=>page.evaluate(()=>openingQA.read());
    if((await read()).autonomy){
     await page.getByRole('button',{name:'Adventure menu'}).tap();
     await page.getByRole('button',{name:/Take control/}).tap();
    }
    const start=await read();
    assert.equal(start.day,1);assert.equal(start.autonomy,false);
    assert.ok(!start.observed&&!start.incaObserved&&!start.met&&!start.incaMet&&!start.warned,JSON.stringify(start));
    console.log('Fresh world',order.join(' then '),[start.x,start.y],start.stage);
    const modal=page.locator('#modalBody');
    const journal=async expected=>{
     await page.getByRole('button',{name:'Journal',exact:true}).tap();
     const text=await modal.innerText();
     assert.equal(text.split(journalTitle).length-1,expected?1:0,text.slice(0,530));
     await page.locator('#closeBtn').tap();
    };
    await journal(false);
    const cdp=await context.newCDPSession(page);
    const box=await page.locator('#joy').boundingBox();
    assert.ok(box,'touch joystick must be visible');
    const centre={x:box.x+box.width/2,y:box.y+box.height/2};
    const send=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    const go=async(kind,reach)=>{
     const begin=await read();
     const until=Date.now()+55000;
     let plan=[],redo=0,last=begin,stalled=0,current,lastGoal=null;
     await send('touchStart',centre);
     try{
      while(Date.now()<until){
       current=await read();const goal=current[kind],left=distance(current,goal);
       if(left<=reach)return {from:[Math.round(begin.x),Math.round(begin.y)],to:[Math.round(current.x),Math.round(current.y)],left:Math.round(left)};
       const travelled=distance(last,current);stalled=travelled<2?stalled+1:0;last=current;
       while(plan.length&&distance(current,plan[0])<15)plan.shift();
       if(!plan.length||stalled>10||!lastGoal||distance(goal,lastGoal)>47){
        plan=await page.evaluate(([g,r])=>openingQA.route(g,r),[goal,Math.max(8,reach-12)]);
        lastGoal=goal;redo+=1;stalled=0;
        if(redo>25)throw Error('Repeated route misses: '+JSON.stringify({kind,plan,current}));
       }
       const next=plan[0]||goal,d=distance(next,current);
       const stride=Math.max(12,Math.min(43,d*.9));
       await send('touchMove',{x:centre.x+(next.x-current.x)*stride/Math.max(1,d),y:centre.y+(next.y-current.y)*stride/Math.max(1,d)});
       await page.waitForTimeout(90);
      }
      throw Error('Touch walk did not arrive: '+JSON.stringify({kind,current,plan}));
     }finally{await send('touchEnd');}
    };
    for(const objective of order){
     if(objective==='strap'){
      const walk=await go('strap',57);
      await page.waitForFunction(()=>openingQA.read().observed);
      await journal(true);
      console.log('Found strap by touch movement',walk);
     }else{
      let spoken=false;
      for(let retry=0;retry<4&&!spoken;retry++){
       const walk=await go('amy',21);
       if(!await page.evaluate(()=>openingQA.nearAmy()))continue;
       const speak=page.getByRole('button',{name:'Speak to Amy',exact:true});
       if(!await speak.isVisible())continue;
       try{await speak.tap({timeout:1800});}
       catch(e){if(e.name==='TimeoutError')continue;throw e;}
       if(await page.locator('#overlay.open').count()){
        const msg=await modal.innerText();
        if(/help me grow it again.*help you look for your father/s.test(msg)){spoken=true;console.log('Heard Amy by touch movement and Speak to Amy',walk)}
        await page.locator('#closeBtn').tap();
       }
      }
      assert.ok(spoken,'Amy must offer her actual promise through the named talk action');
     }
     const now=await read();
     assert.equal(now.observed,objective==='strap'||order[0]==='strap');
     assert.equal(now.met,objective==='amy'||order[0]==='amy');
     assert.ok(!now.incaMet&&!now.warned,'no inferred meeting or required learned warning');
     assert.equal(now.stage,start.stage);assert.equal(now.retired,start.retired);
     assert.equal(now.answer,start.answer);
     assert.deepEqual(now.inventory.map((n,i)=>n-now.gifts[i]),start.inventory.map((n,i)=>n-start.gifts[i]),
      'only separately recorded companion deliveries may change inventory');
    }
    const disk=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
    assert.equal(disk.ironsideTrailClue?.haigen,true);
    assert.equal(disk.familyAmyMeet?.haigen,true);
    const ember='{"memories":[{"text":"Retained old Ember demo save"}]}';
    await page.evaluate(raw=>localStorage.setItem('little-wanderer-v1',raw),ember);
    await page.goto(entry.href,{waitUntil:'domcontentloaded'});
    await page.waitForURL(url.href);await ready();
    assert.equal(await page.evaluate(()=>localStorage.getItem('little-wanderer-v1')),ember);
    assert.equal(await page.evaluate(()=>openingQA.coldArt()),true);
    assert.ok((await read()).met&&(await read()).observed);
    await journal(true);
    assert.deepEqual([...artRequests],[]);
    await page.waitForFunction(()=>openingQA.warmArt(),null,{timeout:8000});
    assert.deepEqual([...artRequests].sort(),[...deferredNames].sort());
    console.log('PASS direct game entry, retained saves and three gameplay-only art requests',entry.pathname);
    assert.deepEqual(errors,[]);
   }finally{await context.close();}
  }
  console.log('PASS fresh Day 1: optional pack strap and Amy conversation work in either order without seeded saves or forced story progression.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
