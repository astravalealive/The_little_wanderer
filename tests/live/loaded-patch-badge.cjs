'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const manifest=require('../../haigen-version.json');
const endpoint=new URL(process.env.BADGE_QA_URL||'http://127.0.0.1:9688/haigen.html');
assert.equal(endpoint.hostname,'127.0.0.1','Use a disposable loopback checkout');
const out=process.env.BADGE_QA_OUT;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,missing] of [[390,844,false],[844,390,false],[1024,768,false],[390,844,true]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   if(missing)await page.route('**/haigen.html?*',async r=>{
    const response=await r.fetch();
    const html=(await response.text()).replace(/<meta name="haigen-revision" content="\d+">/,'');
    await r.fulfill({response,body:html});
   });
   let polls=0;
   await page.route('**/haigen-version.json?*',async r=>{
    polls++;await r.fulfill({json:{...manifest,revision:manifest.revision+8}});
   });
   const u=new URL(endpoint);
   u.searchParams.set('patch','99999');
   if(width===1024)u.searchParams.set('rebirth','classic');
   await page.goto(u.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady,null,{timeout:65000});
   const expected=missing?'V'+manifest.build:'P'+manifest.revision;
   const badge=page.locator('#devVersion');
   assert.equal(await badge.textContent(),expected);
   assert.equal(await badge.getAttribute('aria-label'),missing?'Game build V'+manifest.build:'Loaded game patch '+manifest.revision+' (V'+manifest.build+')');
   assert.ok((await page.title()).includes('V'+manifest.build));
   assert.equal(await page.locator('#hudBuildBadge').textContent(),'V'+manifest.build);
   const geo=await badge.evaluate(e=>{
    const box=()=>{const q=e.getBoundingClientRect();return {right:q.right,bottom:q.bottom,width:q.width,height:q.height};};
    const current=box(), saved=e.textContent;
    e.textContent=document.getElementById('hudBuildBadge').textContent;const savedBuild=box();e.textContent=saved;
    return {current,savedBuild,viewport:[innerWidth,innerHeight],pointer:getComputedStyle(e).pointerEvents};
   });
   assert.ok(geo.current.width<=geo.savedBuild.width+2&&geo.current.height===geo.savedBuild.height,JSON.stringify(geo));
   assert.ok(geo.current.right<=geo.viewport[0]&&geo.current.bottom<=geo.viewport[1],JSON.stringify(geo));
   assert.equal(geo.pointer,'none');
   await page.waitForFunction(()=>document.getElementById('updateBanner').classList.contains('show'),null,{timeout:22000});
   assert.ok(polls>=1);
   assert.equal(await badge.textContent(),expected,'A newer available patch is not the loaded patch');
   await page.locator('#laterUpdateBtn').tap();
   assert.equal(await badge.textContent(),expected);
   assert.ok(await badge.isVisible());
   if(out)await page.screenshot({path:path.join(out,width+'x'+height+(missing?'-legacy':'-loaded')+'.png')});
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({width,height,missing,label:expected,geo,polls}));
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
