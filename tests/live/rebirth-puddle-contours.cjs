'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8996/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errors.push(m.text()));
 await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await page.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),key=' window.__v127Bridge={';assert.equal(s.split(key).length,2);
  await r.fulfill({response:res,body:s.replace(key,`
   window.puddleEdgeQA=()=>{
    const prior={...state.weather};
    const layer=document.createElement('canvas');
    layer.width=layer.height=304;
    const oracle=layer.getContext('2d',{willReadFrequently:true});
    const results=[];
    try{
     for(const [mode,elapsed,wetness] of [['rain',33000,1],['rain',19500,.9],['clear',0,.71]]){
      Object.assign(state.weather,{mode,elapsed,wetness});
      for(const p of rebirthRainHollows){
       const [x,y,rx,ry,k]=p, m=rebirthPuddleSize(p,rebirthPuddleRise()),r=rx*Math.sqrt(m),h=ry*Math.sqrt(m);
       if(m<=.035)continue;
       // Independently rasterize the very same painted water body at high
       // resolution. Ignore antialiased edges; the decorative silt isn't water.
       oracle.setTransform(1,0,0,1,0,0);oracle.clearRect(0,0,304,304);
       oracle.setTransform(120,0,0,120,152.5,152.5);
       oracle.fillStyle='#fff';oracle.fill(rebirthRainContours[k]);
       const pixels=oracle.getImageData(0,0,304,304).data;
       const alpha=(i,j)=>pixels[(j*304+i)*4+3];
       const report={mode,k,checked:0,mismatch:0,dryInOldCircle:0,waterOutsideOldCircle:0,actualFeet:[false,false],witnesses:[]};
       for(let j=17;j<290;j+=5)for(let i=17;i<290;i+=5){
        const v=alpha(i,j);
        if(v!==0&&v!==255||[[i-2,j],[i+2,j],[i,j-2],[i,j+2]].some(([a,b])=>alpha(a,b)!==v))continue;
        const px=(i-152)/120,py=(j-152)/120,wx=x+px*r,wy=y+py*h;
        const drawn=v===255,got=!!rebirthPuddleAt(wx,wy),was=px*px+py*py<=.63;
        report.checked++;if(got!==drawn)report.mismatch++;
        const type=!drawn&&was?0:drawn&&!was?1:-1;
        if(type<0)continue;
        report[type===0?'dryInOldCircle':'waterOutsideOldCircle']++;
        if(!report.actualFeet[type]&&mode==='rain'&&elapsed===33000){
         const model=rebirthFootSurface(wx,wy);
         if(drawn===!!model?.puddle){
          const pool=rebirthFootContacts.slice();
          // A 8-unit horizontal stride with a known left boot land at wx,wy.
          const track={side:1};
          rebirthFootTrack(track,{x:wx-8,y:wy+5.2*.83},true,8,1000);
          rebirthFootTrack(track,{x:wx,y:wy+5.2*.83},true,8,1050);
          const event=rebirthFootContacts.slice(pool.length).find(p=>p.puddle);
          report.actualFeet[type]=drawn?!!event:!event;
          if(report.actualFeet[type])report.witnesses.push({x:wx,y:wy,drawn,oldSplash:was,newSplash:!!event});
          rebirthFootContacts.splice(0,rebirthFootContacts.length,...pool);
         }
        }
       }
       results.push(report);
      }
     }
     Object.assign(state.weather,{mode:'clear',wetness:0});
     const fullyDry=rebirthRainHollows.every(([x,y])=>!rebirthPuddleAt(x,y));
     return {results,fullyDry};
    }finally{Object.assign(state.weather,prior);}
   };
  `+key)});});
 await page.goto(url.href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__haigenWorldReady&&window.puddleEdgeQA,null,{timeout:65000});
 const result=await page.evaluate(()=>puddleEdgeQA());
 const rows=result.results, sum=k=>rows.reduce((a,b)=>a+b[k],0);
 console.log(JSON.stringify({tested:sum('checked'),mismatch:sum('mismatch'),oldDry:sum('dryInOldCircle'),oldMiss:sum('waterOutsideOldCircle'),witnesses:rows.flatMap(x=>x.witnesses).slice(0,6),phases:rows.length,dry:result.fullyDry}));
 assert.ok(result.fullyDry&&rows.length>=12&&sum('checked')>25000);
 assert.ok(sum('dryInOldCircle')>50&&sum('waterOutsideOldCircle')>50);
 if(process.env.PUDDLE_OLD)assert.ok(sum('mismatch')>100);
 else{assert.equal(sum('mismatch'),0);assert.ok(rows.some(x=>x.actualFeet[0])&&rows.some(x=>x.actualFeet[1]),'boot tracks respect both dry notches and wet lobes');}
 assert.deepEqual(errors,[]);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
