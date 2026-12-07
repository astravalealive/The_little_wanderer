'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','disposable profile only');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
   const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
   page.setDefaultTimeout(20000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async route=>{
    const response=await route.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
    assert.ok(s.includes(mark));
    await route.fulfill({response,body:s.replace(mark,`window.glassQA={
     toolbox(){state.tools.axe=Math.max(1,state.tools.axe);state.autonomy=false;renderHotbar();},
     speak(){think('The world stays visible behind these words.',9000,true);updateHaigenSpeech();notify('The notice stays legible without blocking touch.');},
    };`+mark)});
   });
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.glassQA,null,{timeout:60000});
   await page.evaluate(()=>glassQA.toolbox());
   const hands=page.locator('#hotbar [data-equip="hands"]'),palm=hands.locator('svg');
   const gear=page.locator('#v127Gear'),icon=gear.locator('svg');
   for(const [button,art] of [[hands,palm],[gear,icon]]){
    const b=await button.boundingBox(),a=await art.boundingBox();
    assert.ok(a.width>=23&&a.height>=23&&a.x>=b.x&&a.x+a.width<=b.x+b.width&&a.y>=b.y&&a.y+a.height<=b.y+b.height);
    assert.equal(await art.getAttribute('aria-hidden'),'true','art does not replace the named button');
   }
   assert.equal(await icon.locator('path[transform^="rotate("]').count(),8);
   assert.equal(await palm.locator('path').count(),4);
   await page.locator('#hotbar [data-equip="axe"]').tap();
   await assertClass(page,'#hotbar [data-equip="axe"]','selected');
   await hands.tap();
   await assertClass(page,'#hotbar [data-equip="hands"]','selected');
   assert.equal(await hands.getAttribute('aria-label'),'Equip Hands');
   const glass=async(selector,min,max,pseudo=null)=>{
    const surface=await page.locator(selector).evaluate((el,pseudo)=>{
     const c=getComputedStyle(el,pseudo);
     return {bg:c.backgroundColor,opacity:c.opacity,color:c.color};
    },pseudo);
    const alpha=Number(surface.bg.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/)?.[1]);
    assert.ok(alpha>=min&&alpha<=max&&Number(surface.opacity)>.99,selector+' '+JSON.stringify(surface));
   };
   await glass('#interactBtn',.65,.83);await glass('#useBtn',.65,.83);
   await gear.tap();assert.equal(await gear.getAttribute('aria-expanded'),'true');
   await glass('#v127Settings',.6,.75);
   if(process.env.GLASS_OUT){fs.mkdirSync(process.env.GLASS_OUT,{recursive:true});await page.screenshot({path:process.env.GLASS_OUT+'/'+viewport.width+'-settings.png',scale:'css'});}
   await page.locator('#v127CloseSettings').tap();assert.equal(await gear.getAttribute('aria-expanded'),'false');
   for(const sel of ['.v127-utility[data-action="journalBtn"]','.v127-utility[data-action="packBtn"]','.v127-utility[data-action="mapBtn"]','[aria-label="Huginn messages"]']){
    await page.locator(sel).tap();
    await page.locator('#overlay.open .modal').waitFor({state:'visible'});
    await glass('#overlay.open',.1,.25);
    await glass('#overlay.open .modal',.6,.75);
    await page.locator('#closeBtn').tap();
    await page.locator('#overlay').waitFor({state:'hidden'});
   }
   await page.waitForFunction(()=>!document.querySelector('.mobile-menu[open],#v127Settings.open,#overlay.open'));
   await page.evaluate(()=>glassQA.speak());
   await page.locator('#toast.show').waitFor();
   await page.waitForTimeout(300);
   await glass('#toast',.66,.8);
   await glass('#haigenSpeech',.6,.75);
   await glass('#haigenSpeech',.6,.75,'::after');
   if(process.env.GLASS_OUT)await page.screenshot({path:process.env.GLASS_OUT+'/'+viewport.width+'-world.png',scale:'css'});
   assert.deepEqual(errors,[]);
   console.log(viewport.width+'×'+viewport.height+' Hands tool selection, settings, notes, backpack, map, ravens, notices and speech verified');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function assertClass(page,selector,cls){
 await page.waitForFunction(([sel,c])=>document.querySelector(sel)?.classList.contains(c),[selector,cls],{timeout:3500});
}
