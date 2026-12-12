'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8776/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const key='wandererV127PreviewSave';
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,acceptDownloads:true}),errors=[];
   await ctx.addInitScript(key=>{
    if(localStorage.getItem(key)===null){
     localStorage.setItem(key,JSON.stringify({wood:42,worldLayout:3000,devKitEnabled:false,structures:[],memories:['Existing memory.']}));
    }
   },key);
   await ctx.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await ctx.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
    assert.ok(source.includes(mark));
    // Freeze only autonomous ticks and periodic autosaves. The app still loads,
    // draws and uses the genuine save, notice, recovery and pagehide actions.
    await r.fulfill({response,body:source.replace('setInterval(save,5000);','').replace(
     "if(!$('overlay').classList.contains('open')){const t=measure",
     "if(!window.saveOwnerQA&&!$('overlay').classList.contains('open')){const t=measure"
    ).replace(mark,`
    window.saveOwnerQA={
     current(){return {status:haigenSaveOwner,wood:state.wood,canReplace:haigenMayReplaceSave()};},
     raw(){return localStorage.getItem('wandererV127PreviewSave');},
     write(wood){state.wood=wood;return writeGameSave(true);},
     // Run the application's reset rather than manually editing storage.
     reset(){removeHaigenSaveAndReload();},
     // Test the callbacks themselves; Chromium CI is not native Safari BFCache.
     history(){dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));}
    };
    `+mark)});
   });
   await ctx.route('**/save-owner-exit',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Exited game</title>'}));
   const ready=p=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.saveOwnerQA,null,{timeout:45000});
   // Two fully loaded canvases, started concurrently, genuinely share the same save.
   const tabs=await Promise.all([ctx.newPage(),ctx.newPage()]);
   for(const p of tabs)p.on('pageerror',e=>errors.push(e.message));
   await Promise.all(tabs.map(p=>p.goto(url.href,{waitUntil:'domcontentloaded'})));
   await Promise.all(tabs.map(ready));
   const views=await Promise.all(tabs.map(p=>p.evaluate(()=>saveOwnerQA.current())));
   assert.deepEqual(views.map(v=>v.status).sort(),['busy','owner']);
   for(const v of views)assert.equal(v.wood,42);
   const [owner,peer]=views[0].status==='owner'?tabs:tabs.slice().reverse();
   await peer.getByText('This tab is read-only.',{exact:false}).waitFor();
   assert.equal(views.find(v=>v.status==='busy').canReplace,false);
   assert.deepEqual(await Promise.all([owner.evaluate(()=>saveOwnerQA.write(70)),peer.evaluate(()=>saveOwnerQA.write(99))]),[true,false]);
   assert.equal(await owner.evaluate(()=>saveOwnerQA.write(71)),true);
   await peer.evaluate(()=>saveOwnerQA.reset());
   assert.equal(JSON.parse(await owner.evaluate(()=>saveOwnerQA.raw())).wood,71);
   // The owner can update/reload normally, while its waiting peer still cannot write.
   await owner.reload({waitUntil:'domcontentloaded'});await ready(owner);
   assert.deepEqual(await owner.evaluate(()=>saveOwnerQA.current()),{status:'owner',wood:71,canReplace:true});
   assert.equal(await owner.evaluate(()=>saveOwnerQA.write(73)),true);
   await owner.goto(new URL('./save-owner-exit',url).href);
   assert.equal(await peer.evaluate(()=>saveOwnerQA.write(101)),false);
   const navigation=peer.waitForNavigation({waitUntil:'domcontentloaded'});
   await peer.getByRole('button',{name:'Reload latest save',exact:true}).tap();
   await navigation;await ready(peer);
   assert.deepEqual(await peer.evaluate(()=>saveOwnerQA.current()),{status:'owner',wood:73,canReplace:true});
   assert.equal(await peer.evaluate(()=>saveOwnerQA.write(75)),true);
   await peer.evaluate(()=>saveOwnerQA.history());
   assert.equal((await peer.evaluate(()=>saveOwnerQA.current())).status,'history');
   assert.equal(await peer.evaluate(()=>saveOwnerQA.write(120)),false);
   await peer.getByText('This tab came back from browser history.',{exact:false}).waitFor();
   assert.equal(JSON.parse(await peer.evaluate(()=>saveOwnerQA.raw())).wood,75);
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log('PASS full game: exclusive live save, read-only reset denied, owner reload, handoff and history callback',width,height);
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
