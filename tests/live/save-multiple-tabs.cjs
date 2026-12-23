'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
   const open=async()=>{const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.saveQA,null,{timeout:60000});return p;};
   await context.addInitScript(()=>{
    if(localStorage.getItem('wandererV127PreviewSave')===null)
     localStorage.setItem('wandererV127PreviewSave',JSON.stringify({wood:42,structures:[],memories:['Héri stays exactly as written.',null,7,'A second true memory.']}));
   });
   await context.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await context.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
    assert.ok(s.includes(mark));
    // Keep each browser tab idle for an exact conflict test. The real reader,
    // writer, pagehide handler and recovery UI are not replaced.
    await r.fulfill({response,body:s.replace('setInterval(save,5000);','').replace(mark,`
      window.saveQA={
       get(){return {wood:state.wood,memories:state.memories,conflicted:haigenSaveConflict};},
       save(wood){state.wood=wood;return writeGameSave(true);},
       current(){return JSON.parse(localStorage.getItem('wandererV127PreviewSave'));},
       baseline(){return haigenSaveBaseline;},
       // Pause world simulation (including genuine NPC outcomes that may save)
       // only in this conflict fixture. Keep the real writer and recovery UI.
       freeze(){pageSuspended=true;return writeGameSave(true);}
      };
    `+mark)});
   });
   const b=await open();
   assert.equal(await b.evaluate(()=>saveQA.freeze()),true,'freeze and snapshot real initial owner before peer reads');
   // A second real same-origin tab runs the exact game save transport without
   // drawing a second full landscape; CI's headless memory is not device RAM.
   const a=await context.newPage();
   const source=await (await b.request.get(new URL('./haigen-engine-v588.js',url).href)).text();
   const read=source.slice(source.indexOf(' function readHaigenSave('),source.indexOf(' let haigenSaveBaseline,'));
   const write=source.slice(source.indexOf('function writeGameSave(verify){'),source.indexOf('function gameSaveSnapshot(){'));
   assert.ok(read.includes('return data')&&write.includes('commitHaigenSaveRaw'));
   await a.route('**/save-transport-peer',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><script>
     let haigenSaveBaseline,haigenSaveConflict=false;
     ${read}
     const state=readHaigenSave(localStorage,false,raw=>{haigenSaveBaseline=raw});
     function gameSaveSnapshot(){return state;}
     window.__haigenWorldReady=true; // This fixture stands in for an already-rendered peer.
     ${write}
     window.saveQA={
      get(){return state;},save(wood){state.wood=wood;return writeGameSave(true);},
      current(){return JSON.parse(localStorage.getItem('wandererV127PreviewSave'));},baseline(){return haigenSaveBaseline;}
     };
   </script>`}));
   await a.goto(new URL('./save-transport-peer',url).href);
   for(const tab of [a,b]){
    const v=await tab.evaluate(()=>saveQA.get());assert.equal(v.wood,42);
    assert.ok(v.memories.includes('Héri stays exactly as written.'));
    assert.ok(v.memories.includes('A second true memory.'));
    assert.ok(v.memories.every(m=>typeof m==='string'));
   }
   assert.equal(await a.evaluate(()=>saveQA.baseline()),await b.evaluate(()=>saveQA.baseline()));
   assert.equal(await a.evaluate(()=>saveQA.save(71)),true);
   assert.equal(await a.evaluate(()=>saveQA.save(72)),true,'same tab can repeatedly save');
   // The lightweight peer deliberately bypasses the modern tab-owner lease.
   // Check the legacy comparison after its newer bytes reach the renderer;
   // the separate save-owner-lock suite covers concurrent current game tabs.
   await b.waitForFunction(()=>saveQA.current()?.wood===72,null,{timeout:10000});
   assert.notEqual(JSON.parse(await b.evaluate(()=>saveQA.baseline())).wood,72);
   assert.equal(await b.evaluate(()=>saveQA.save(99)),false,'stale tab cannot overwrite visible newer bytes');
   assert.equal((await a.evaluate(()=>saveQA.current())).wood,72);
   await b.getByText('This tab has stopped saving',{exact:false}).waitFor();
   const reload=b.waitForNavigation({waitUntil:'domcontentloaded'});
   await b.getByRole('button',{name:'Back up and load newer save',exact:true}).tap();
   await reload;await b.waitForFunction(()=>window.__haigenWorldReady&&window.saveQA,null,{timeout:60000});
   assert.equal((await b.evaluate(()=>saveQA.get())).wood,72);
   assert.equal(await b.evaluate(()=>JSON.parse(sessionStorage.getItem('haigenConflictRecovery')).progress.wood),99);
   await b.getByRole('button',{name:'Download earlier progress',exact:true}).waitFor();
   const [dl]=await Promise.all([b.waitForEvent('download'),b.getByRole('button',{name:'Download earlier progress',exact:true}).tap()]);
   assert.equal(dl.suggestedFilename(),'haigens-world-backup.json');
   assert.equal((await b.evaluate(()=>saveQA.current())).wood,72);
   assert.deepEqual(errors,[]);
   console.log('PASS alternate-tab overwrite blocked, malformed memories repaired, correct recovery downloaded',width,height);
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
