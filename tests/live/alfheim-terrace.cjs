'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.env.GAME_PROFILE_URL||'http://127.0.0.1:8772/haigen.html';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 try{
  for(const who of ['haigen','inca']){
   const viewport=who==='haigen'?{width:393,height:740}:{width:1024,height:768};
   const page=await browser.newPage({viewport,deviceScaleFactor:1,hasTouch:true,isMobile:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
   await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
    const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
    assert.ok(body.includes(mark));
    await r.fulfill({response,body:body.replace(mark,`
     window.terraceQA={
      recall(who,q){return siblingMemoryAnswer(who,q);},
      outside(who){
       const a=abandonedTrollStump;
       const p={x:a.x,y:a.y-a.height*.30+23};state.daytime=40;trollDoorCooldown=0;
       if(who==='haigen'){Object.assign(state,p,{autonomy:false,resting:false});}
       else{Object.assign(incaActor,p,{ready:true,doorWait:0,room:null});incaMindRestored=true;}
       focusGameSiblingCamera(p);
      },
      roomWalk(points){
       for(const [x,y] of points){
        for(let i=0;i<500;i++){
         const p=controlledSibling==='inca'?incaVisit:trollRoomPlayer;
         if(!p)return false;
         const dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy);
         if(n<.003)break;
         const scale=Math.min(12,n/.00027);
         joy={x:dx/n,y:dy/n};
         if(controlledSibling==='inca')tickIncaVisit(joy.x,joy.y,scale);else update(scale);
        }
        const p=controlledSibling==='inca'?incaVisit:trollRoomPlayer;
        if(!p||Math.hypot(x-p.x,y-p.y)>.004){joy={x:0,y:0};return p;}
       }
       joy={x:0,y:0};return true;
      },
      walk(points){
       for(const [x,y] of points){
        for(let i=0;i<300;i++){
         const p=alfheimVisit;if(!p)return false;
         const dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy);
         if(n<.5)break;
         joy={x:dx/n,y:dy/n};updateAlfheim(Math.min(22,n/.105));
        }
        if(!alfheimVisit||Math.hypot(alfheimVisit.x-x,alfheimVisit.y-y)>.5){joy={x:0,y:0};return alfheimVisit;}
       }
       joy={x:0,y:0};return true;
      },
      data:()=>({p:alfheimVisit?{...alfheimVisit}:null,inside:trollStumpInside||visitorRoom==='stump',who:controlledSibling,haigen:{x:state.x,y:state.y},inca:{x:incaActor.x,y:incaActor.y},learned:state.alfheimLightleaf,positions:{state:state.stumpPosition,inca:state.incaMind?.position},canvas:!!alfheimScene}),
      save
     };
    `+mark)});
   });
   const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.terraceQA,undefined,{timeout:45000});
   const get=()=>page.evaluate(()=>terraceQA.data());
   await page.goto(url,{waitUntil:'domcontentloaded'});await ready();
   if(who==='inca'){await page.getByRole('button',{name:'Control Inca'}).tap();await page.waitForFunction(()=>terraceQA.data().who==='inca');}
   await page.evaluate(w=>terraceQA.outside(w),who);
   await page.keyboard.down('ArrowUp');await page.waitForFunction(()=>terraceQA.data().inside);await page.keyboard.up('ArrowUp');
   const before=await get();
   const staged=await page.evaluate(()=>terraceQA.roomWalk([[.50,.81],[.485,.795],[.369,.79],[.285,.776],[.266,.758]]));
   assert.equal(staged,true,JSON.stringify(staged));
   if(process.env.TERRACE_CAPTURE)await page.screenshot({path:process.env.TERRACE_CAPTURE+'-'+who+'-stump.png'});
   await page.keyboard.down('ArrowLeft');await page.waitForFunction(()=>terraceQA.data().p?.realm==='alfheim');await page.keyboard.up('ArrowLeft');
   assert.equal((await get()).p.who,who);
   if(process.env.TERRACE_CAPTURE)await page.screenshot({path:process.env.TERRACE_CAPTURE+'-'+who+'-gate.png'});
   const route=[[232,246],[251,224],[244,197],[238,181],[226,133],[222,108],[260,111],[293,108],[326,109],[343,113]];
   assert.equal(await page.evaluate(route=>terraceQA.walk(route),route),true);
   await page.locator('#interactBtn').tap();
   await page.waitForFunction(w=>terraceQA.data().learned?.[w]===true,who);
   const walking=await get();
   if(process.env.TERRACE_CAPTURE)await page.screenshot({path:process.env.TERRACE_CAPTURE+'-'+who+'-lightleaf.png'});
   await page.evaluate(()=>terraceQA.save());
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   const resumed=await get();assert.equal(resumed.who,who);assert.equal(resumed.learned[who],true);
   assert.match(await page.evaluate(w=>terraceQA.recall(w,'What did you learn about Lightleaf?'),who),/In Álfheim.*clear water/);
   assert.match(await page.evaluate(w=>terraceQA.recall(w,'What do you know about Lightleaf?'),who==='inca'?'haigen':'inca'),/don’t remember/);
   assert.equal(resumed.p.x,walking.p.x);assert.equal(resumed.p.y,walking.p.y);
   assert.equal(await page.getByRole('button',{name:'Control '+(who==='haigen'?'Haigen':'Inca')}).getAttribute('aria-pressed'),'true');
   assert.deepEqual(resumed[who],before[who]);
   assert.equal(await page.evaluate(route=>terraceQA.walk(route),route.slice(0,-1).reverse().concat([[235,267]])),true);
   await page.keyboard.down('ArrowDown');await page.waitForFunction(()=>terraceQA.data().inside&&!terraceQA.data().p);await page.keyboard.up('ArrowDown');
   const exited=await get();assert.equal(exited.canvas,false);assert.equal(exited.who,who);assert.deepEqual(exited[who],before[who]);
   await page.evaluate(()=>terraceQA.save());
   await page.reload({waitUntil:'domcontentloaded'});await ready();
   const returned=await get();assert.equal(returned.p,null);assert.equal(returned.inside,true);assert.equal(returned.who,who);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('PASS '+who+': Great Stump entry, walk-on crossing, physical bridge, touch observation, room reload and foot return with background released.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
