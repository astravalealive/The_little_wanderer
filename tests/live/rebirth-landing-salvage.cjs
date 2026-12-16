'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=process.env.REBIRTH_QA_URL||'http://127.0.0.1:8936/haigen.html';
const capture=process.env.SALVAGE_CAPTURE;
assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 const page=await b.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);await r.fulfill({response,body:s.replace(m,`
 window.salvageProbe={
  ready(){return !!landingWreck.naturalWidth&&!!landingSite();},
  art(){const p=landingSite(),a=rebirthSalvageArt?.art;const b=rebirthSalvageEdge(p,p.y+286);if(!a||b===null)return {p,b};const d=a.c.getContext('2d').getImageData(0,0,a.c.width,a.c.height).data;let coverage=0,fringe=0;for(let i=3;i<d.length;i+=4){if(d[i]>12)coverage++;if(d[i]>90)fringe++;}const near=[];for(let y=p.y+216;y<=p.y+330;y+=3){const x=rebirthSalvageEdge(p,y);if(x===null)continue;for(let q=x-24;q<=x+23;q+=4){const px=Math.round((q-a.x0)*2),py=Math.round((y-a.y0)*2);if(px>=0&&px<a.c.width&&py>=0&&py<a.c.height)near.push({dry:lakeLevel(q,y)>=1,alpha:d[(py*a.c.width+px)*4+3]});}}return {p,b,coverage,fringe,wetPigment:near.filter(q=>!q.dry&&q.alpha>15).length,dryPigment:near.filter(q=>q.dry&&q.alpha>15).length,size:[a.x0,a.y0,a.w,a.h],end:a.end};},
  cache(){
   const x=cam.x,y=cam.y,z=worldZoom(),drawImage=ctx.drawImage;
   const original=rebirthSalvageArt?.art;
   let paints=0;ctx.drawImage=()=>{paints++;};
   try{for(let i=0;i<5;i++)drawRebirthSalvage(z);const on=paints;cam.x=x+6000;cam.y=y+6000;
    drawRebirthSalvage(z);
    return {rebirth:rebirthWoodlandMode,on,off:paints-on,reused:original===rebirthSalvageArt?.art};
   }finally{ctx.drawImage=drawImage;cam.x=x;cam.y=y;}
  },
  weather(){state.weather.mode='rain';state.weather.rain=.85;state.weather.wetness=.65;state.weather.elapsed=0;state.weather.until=120000;},
  restored(){const p=landingSite();p.restored=true;prepareLandingHall(p);},
  restoredReady(){return !!landingHall.naturalWidth;},
  view(){const p=landingSite();state.autonomy=false;state.daytime=31;cam.x=p.x-270;cam.y=p.y+160;cameraDetached=true;state.weather.mode='clear';state.weather.rain=0;state.weather.until=120000;return {x:cam.x,y:cam.y};}
 };`+m)});});
 await page.goto(url+'?rebirth=woodland',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.salvageProbe?.ready(),undefined,{timeout:65000});
 
 await page.evaluate(()=>salvageProbe.view());
 await page.waitForFunction(()=>salvageProbe.art().coverage>0,undefined,{timeout:20000});
 const d=await page.evaluate(()=>salvageProbe.art());
 assert.ok(d.coverage>5000&&d.wetPigment>15&&d.dryPigment>15,JSON.stringify(d));
 const cache=await page.evaluate(()=>salvageProbe.cache());
 assert.deepEqual(cache,{rebirth:true,on:5,off:0,reused:true});
 console.log(JSON.stringify({...d,cache}));
 if(capture)fs.writeFileSync(capture+'/salvage-coverage.json',JSON.stringify({...d,cache}));
 if(capture)await page.screenshot({path:capture+'/salvage-day-wreck.png'});
 await page.evaluate(()=>salvageProbe.weather());
 await page.waitForTimeout(1700);
 if(capture)await page.screenshot({path:capture+'/salvage-wet-wreck.png'});
 await page.evaluate(()=>salvageProbe.restored());
 await page.waitForFunction(()=>salvageProbe.restoredReady());
 if(capture)await page.screenshot({path:capture+'/salvage-wet-hall.png'});
 await page.goto(url+'?rebirth=classic',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__haigenWorldReady&&window.salvageProbe?.ready(),undefined,{timeout:65000});
 await page.evaluate(()=>salvageProbe.view());
 const classic=await page.evaluate(()=>salvageProbe.cache());
 assert.deepEqual(classic,{rebirth:false,on:0,off:0,reused:true});
 assert.deepEqual(errors,[]);console.log('PASS painted salvage, single cached blit, offscreen skip, restored hall, and Classic exclusion');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
