'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8995/haigen.html');assert.equal(base.hostname,'127.0.0.1');
const key='wandererV127PreviewSave',badkey='wandererV127CorruptBackup',now=Date.now();
const fixture={x:994,y:13,daytime:61125,worldLayout:3000,wood:74,stone:17,health:100,devKitWelcomeGranted:true,devKitEnabled:false,autonomy:false,campClearingDone:true,haigenLastVisit:now,lastSavedAt:now,campTier:3,structures:[{kind:'campfire',x:1520,y:1490,lit:false}],memories:['Haigen and Inca found the clearing.'],removed:[],discoveries:[]},raw=JSON.stringify(fixture),damaged='retained damaged example';
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(({key,raw,badkey,damaged})=>{if(!sessionStorage.getItem('backupPreviewQA')){localStorage.setItem(key,raw);localStorage.setItem(badkey,damaged);sessionStorage.setItem('backupPreviewQA','1');}window.__previewWrites=[];const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;Storage.prototype.setItem=function(k,v){if(k===key||k===badkey)window.__previewWrites.push({k,v});return set.call(this,k,v);};Storage.prototype.removeItem=function(k){if(k===key||k===badkey)window.__previewWrites.push({k,removed:true});return remove.call(this,k);};},{key,raw,badkey,damaged});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.goto(base.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady,{},{timeout:90000});
  assert.equal(await p.evaluate(()=>__v127Bridge.snapshot().wood),74);
  await p.locator('#v127Gear').tap();await p.locator('#v127Settings details summary').tap();await p.locator('#v127Settings [data-action=helpBtn]').tap();
  await p.locator('#haigenBackupChoose').waitFor({state:'visible'});
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#haigenHelpDownloadBackup').tap()]);const exported=fs.readFileSync(await download.path(),'utf8'),backup=JSON.parse(exported);assert.equal(backup.format,'haigen-save-backup');assert.equal(backup.progress.wood,74);assert.equal(backup.progress.stone,17);assert.equal(backup.saved[badkey],damaged);
  // Preview a genuine export with different, valid-looking cargo and a hostile journal string.
  // It must be summarized, never installed or rendered as HTML.
  const foreign=JSON.parse(exported);foreign.progress.wood=4321;foreign.progress.stone=876;foreign.progress.memories.push('<img src=x onerror="window.__previewInjected=true">');foreign.saved[key]=JSON.stringify(foreign.progress);
  const check=async(buffer,expect)=>{const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#haigenBackupChoose').tap()]);await chooser.setFiles({name:'game-backup.json',mimeType:'application/json',buffer:Buffer.from(buffer)});await p.waitForFunction(expected=>document.querySelector('#haigenBackupPreviewStatus')?.textContent.includes(expected),expect,{timeout:15000});const text=await p.locator('#haigenBackupPreviewStatus').textContent();assert(text.includes('current world is unchanged'));assert.equal(await p.evaluate(()=>__v127Bridge.snapshot().wood),74);assert.equal(await p.evaluate(()=>window.__previewInjected),undefined);return text;};
  await check(exported,'Recognized backup · Day 340');await check(JSON.stringify(foreign),'Wood 4321 · Stone 876');await check(JSON.stringify({...foreign,version:99}),'not a supported');await check('{oops','not valid JSON');await check(JSON.stringify({...foreign,progress:{...foreign.progress,structures:'broken'}}),'invalid core world progress');await check(JSON.stringify(foreign.progress),'not a supported');
  const result=await p.evaluate(({key,badkey})=>({raw:JSON.parse(localStorage.getItem(key)),retained:localStorage.getItem(badkey),writes:__previewWrites}),{key,badkey});assert.equal(result.raw.wood,74);assert.equal(result.raw.stone,17);assert.equal(result.retained,damaged);
  assert(result.writes.every(w=>w.k===key&&!w.removed&&JSON.parse(w.v).wood===74&&JSON.parse(w.v).stone===17),'only ordinary current-world autosaves, no import or backup mutation');
  assert.equal(await p.locator('#worldError').isVisible(),false);assert.deepEqual(errors,[]);console.log('PASS actual '+width+' touch Help download, local genuine preview, foreign 4321/876 summary, four rejections, original 74/17 and retained damaged bytes unchanged.');
  // Same genuine saved world, not a real user's account. An old recovery URL
  // with no usable legacy slots must not replace current progression with defaults.
  const legacy=['wandererV126PreviewSave','wandererV125PreviewSave','wandererV121PreviewSave','wandererTestSave'];
  await p.evaluate(({legacy,broken})=>{for(const k of legacy){if(broken)localStorage.setItem(k,'{damaged legacy');else localStorage.removeItem(k);}},{legacy,broken:width>600});
  const recover=new URL(base.href);recover.searchParams.set('restore','1');await p.goto(recover.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady,{},{timeout:90000});
  assert.equal(await p.evaluate(()=>__v127Bridge.snapshot().wood),74,'recovery without readable older slot retains current wood');
  await p.waitForFunction(k=>window.__previewWrites.some(w=>w.k===k&&!w.removed),key,{timeout:15000}); // actual post-startup save, not a fixed timer assumption.
  const after=await p.evaluate(({key,badkey,legacy})=>({raw:JSON.parse(localStorage.getItem(key)),retained:localStorage.getItem(badkey),old:legacy.map(k=>localStorage.getItem(k)),writes:__previewWrites}),{key,badkey,legacy});
  assert.equal(after.raw.wood,74);assert.equal(after.raw.stone,17);assert.equal(after.retained,damaged);assert.deepEqual(after.old,legacy.map(()=>width>600?'{damaged legacy':null));
  assert(after.writes.some(w=>w.k===key&&!w.removed),'verified an actual post-recovery autosave');assert(after.writes.every(w=>w.k===key&&!w.removed&&JSON.parse(w.v).wood===74&&JSON.parse(w.v).stone===17));
  assert.equal(await p.locator('#worldError').isVisible(),false);assert.deepEqual(errors,[]);console.log('PASS actual '+width+' recovery URL with '+(width>600?'damaged':'missing')+' legacy slots; original progress and retained backup survived startup/autosave.');
  await ctx.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
