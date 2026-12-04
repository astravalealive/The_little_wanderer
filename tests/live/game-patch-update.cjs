/* A same-engine patch should offer a safe in-place reload from the actual touch UI. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const first=require('../../haigen-version.json');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:393,height:740},hasTouch:true,isMobile:true,acceptDownloads:true});
  let manifest=first,errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/haigen-version.json?*',r=>r.fulfill({json:manifest}));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen.html?*',async r=>{
   const p=new URL(r.request().url()),expected=Number(p.searchParams.get('patch'));
   if(p.searchParams.has('reload')&&p.searchParams.get('preserve')==='1'){
    assert.equal(expected,first.revision+1);
    const response=await r.fetch();const raw=await response.text();
    return r.fulfill({response,body:raw.replace(/<meta name="haigen-revision" content="\d+">/,'<meta name="haigen-revision" content="'+expected+'">')});
   }
   return r.continue();
  });
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(body.includes(mark));
   await r.fulfill({response,body:body.replace(mark,`
    window.patchQA={check:()=>checkForUpdates(),marker:()=>state.berries,mark(){state.berries=47;state.autonomy=false;}};
   `+mark)});
  });
  url.searchParams.set('preserve','1');
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.patchQA,undefined,{timeout:45000});
  await ready();
  const banner=page.locator('#updateBanner');
  const shown=()=>banner.evaluate(el=>el.classList.contains('show'));
  await page.evaluate(()=>patchQA.check());assert.equal(await shown(),false);
  manifest={...first,revision:first.revision-1};await page.evaluate(()=>patchQA.check());assert.equal(await shown(),false);
  manifest={...first,revision:first.revision+1};await page.evaluate(()=>patchQA.check());assert.equal(await shown(),true);
  await page.evaluate(()=>{patchQA.mark();window.__haigenSaveWriteBlocked=true});
  await page.locator('#applyUpdateBtn').tap();assert.equal(new URL(page.url()).searchParams.has('reload'),false);
  const key='wandererV127PreviewSave';
  const old=await page.evaluate(k=>localStorage.getItem(k),key);
  const download=page.waitForEvent('download');
  await page.locator('#updateSaveBackup').tap();
  const file=await download;
  assert.equal(file.suggestedFilename(),'haigens-world-backup.json');
  const backup=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
  assert.equal(backup.format,'haigen-save-backup');
  assert.equal(backup.progress.berries,47,'the backup contains live progress, not only the older autosave');
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),old,'backup does not write storage');
  assert.equal(new URL(page.url()).searchParams.has('reload'),false);
  // A browser can also claim setItem succeeded while failing readback.
  await page.evaluate(k=>{
   window.__haigenSaveWriteBlocked=false;const set=Storage.prototype.setItem;
   window.restoreStorage=()=>{Storage.prototype.setItem=set};
   Storage.prototype.setItem=function(key,value){if(key!==k)return set.call(this,key,value);};
  },key);
  await page.locator('#applyUpdateBtn').tap();
  assert.equal(new URL(page.url()).searchParams.has('reload'),false,'silent write or readback mismatch does not reload');
  assert.equal(await page.locator('#updateSaveBackup').count(),1);
  await page.evaluate(()=>window.restoreStorage());

  await Promise.all([page.waitForURL(p=>p.searchParams.has('reload')),page.locator('#applyUpdateBtn').tap()]);
  await ready();
  assert.equal(new URL(page.url()).searchParams.get('preserve'),'1');
  assert.equal(await page.evaluate(()=>patchQA.marker()),47);
  await page.evaluate(()=>patchQA.check());assert.equal(await shown(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS: same-build patch notice; backup/export without write, no refresh when save is blocked; touch reload preserves the adventure.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
