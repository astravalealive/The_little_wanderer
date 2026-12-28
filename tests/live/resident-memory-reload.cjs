/* Regression: a malformed JSON fact must not prevent the actual saved world booting. */
'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8996/haigen.html');assert.equal(base.hostname,'127.0.0.1');
const key='wandererV127PreviewSave';
const a={tag:'dryPath',at:1000,author:'amy',source:'amy',via:'firsthand',location:{x:1400,y:1550}},b={tag:'repairNeeded',at:2000,author:'amy',source:'amy',via:'firsthand',location:{x:1700,y:1600}};
const diary=(v,at)=>({...v,home:'amy-home',homeLocation:{x:1500,y:1500},writtenAt:at});
const shared={...b,via:'conversation'};
const now=Date.now();
const fixture={x:994,y:13,daytime:61125,worldLayout:3000,wood:74,stone:17,health:100,devKitWelcomeGranted:true,devKitEnabled:false,autonomy:false,campClearingDone:true,haigenLastVisit:now,lastSavedAt:now,residentClock:2400,
 familyResidents:{version:1,actors:{amy:{needs:{food:45,energy:72,health:94},relationships:{inca:63},memory:[a,{...a,tag:{toString:null}},{...a,tag:['dryPath']},{...b,source:{toString:null}},b],diary:[diary(a,1100),{...diary(a,1300),author:['amy']},{...diary(b,2150),source:{toString:null}},diary(b,2100)]},inca:{needs:{food:68,energy:73,health:93},relationships:{amy:53},memory:[shared]}}}};
const raw=JSON.stringify(fixture);
function check(q){assert.equal(q.wood,74);assert.equal(q.stone,17);const amy=q.familyResidents.actors.amy,inca=q.familyResidents.actors.inca;
 for(const e of [a,b])assert(amy.memory.some(x=>JSON.stringify(x)===JSON.stringify(e)),`missing firsthand ${e.tag}`);
 for(const e of [diary(a,1100),diary(b,2100)])assert(amy.diary.some(x=>JSON.stringify(x)===JSON.stringify(e)),`missing valid diary ${e.tag}`);
 assert(inca.memory.some(x=>JSON.stringify(x)===JSON.stringify(shared)),'other actor retains source and learned fact');
 assert.equal(amy.relationships.inca,63);assert.equal(inca.relationships.amy,53);
 for(const list of [amy.memory,amy.diary])assert(list.every(x=>typeof x.tag==='string'&&typeof x.source==='string'&&typeof x.author==='string'));
}
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 for(const [width,height] of [[390,844],[1024,768]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key,raw})=>{if(!sessionStorage.getItem('residentMemoryQA')){localStorage.setItem(key,raw);sessionStorage.setItem('residentMemoryQA','1');}},{key,raw});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.goto(base.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady,{}, {timeout:90000});
  assert.equal(await page.locator('#worldError').isVisible(),false);assert.equal(await page.evaluate(()=>window.__v127Bridge.snapshot().wood),74);assert.equal(await page.evaluate(()=>window.__v127Bridge.snapshot().day),340);
  const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__haigenTrailsReady,{}, {timeout:90000});
  // Normal autosave or pagehide writes cleaned state, without a fabricated save routine.
  await page.waitForFunction(({key,raw})=>localStorage.getItem(key)!==raw&&typeof JSON.parse(localStorage.getItem(key))?.familyResidents?.actors?.amy?.memory?.[1]?.tag==='string',{key,raw},{timeout:20000});
  const saved=await read();check(saved);
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady,{}, {timeout:90000});check(await read());
  assert.equal(await page.locator('#worldError').isVisible(),false);assert.deepEqual(errors,[]);console.log('PASS actual saved resident boot, two ordinary reloads, valid firsthand/diary/shared facts and inventory preserved:',width);
  await ctx.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
