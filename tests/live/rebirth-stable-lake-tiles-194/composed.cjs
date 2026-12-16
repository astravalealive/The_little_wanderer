'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {transform}=require('./stable-atlas-transform.cjs');
const url=new URL(process.env.REBIRTH_QA_URL);assert.equal(url.hostname,'127.0.0.1');
const adapter=fs.readFileSync(path.join(__dirname,'stable-canvas-lake-tiles.js'),'utf8');
const out=process.env.REBIRTH_QA_OUT||__dirname;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 const results=[];
 for(const [w,h] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript({content:'window.__atlasVisualWarm=true;\n'+adapter});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
   assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'a44774bb54307810de487510ceabbd4ccfdac66d72c736a44e86441ed014ab8e');
   const {base,trial}=transform(source);
   const probe=`
    window.fullLakeProbe={
     ready(){return !!landingWreck.naturalWidth&&!!grandArt.rest.naturalWidth;},
     run(){
      const weather={...state.weather},old={x:cam.x,y:cam.y,detached:cameraDetached,day:state.daytime,auto:state.autonomy},random=Math.random;
      const p=landingSite(),v=[{name:'reed pass',x:1285,y:1540,night:false},{name:'wreck in rain',x:p.x-135,y:p.y+205,night:true}];
      const seed=()=>{let k=0x54da1b2;Math.random=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296);};
      const captures=[],observed=[];
      try{
       state.autonomy=false;cameraDetached=true;
       for(const q of v){
        Object.assign(cam,{x:q.x,y:q.y});state.daytime=q.night?130:26;
        Object.assign(state.weather,{mode:q.night?'rain':'clear',rain:q.night?.71:0,wetness:q.night?.45:0});
        window.__habitatOriginalProbe=true;seed();draw();seed();draw();
        const a=ctx.getImageData(0,0,cv.width,cv.height).data;
        seed();draw();const aa=ctx.getImageData(0,0,cv.width,cv.height).data;
        const leftPng=cv.toDataURL();
        window.__habitatOriginalProbe=false;
        const pre=CachedLakePlants.info().stats.frames;seed();draw();seed();draw();
        const bb=ctx.getImageData(0,0,cv.width,cv.height).data,rightPng=cv.toDataURL();
        const count=CachedLakePlants.info().stats.frames-pre;
        let ignored=0,changed=0,over12=0,over32=0,total=0;
        for(let i=0;i<a.length;i+=4){
         if(a[i]!==aa[i]||a[i+1]!==aa[i+1]||a[i+2]!==aa[i+2]||a[i+3]!==aa[i+3]){ignored++;continue;}
         const p=Math.max(Math.abs(bb[i]-aa[i]),Math.abs(bb[i+1]-aa[i+1]),Math.abs(bb[i+2]-aa[i+2]));
         if(p)changed++;if(p>12)over12++;if(p>32)over32++;total+=p;
        }
        observed.push({name:q.name,pixels:a.length/4,ignored,changed,over12,over32,total,rendered:count});
        captures.push(leftPng,rightPng);
        window.__habitatOriginalProbe=true;
       }
      }finally{window.__habitatOriginalProbe=false;Math.random=random;Object.assign(state.weather,weather);Object.assign(cam,{x:old.x,y:old.y});state.daytime=old.day;state.autonomy=old.auto;cameraDetached=old.detached;}
      return {observed,captures};
     }
    };
   `;
   let engine=source.replace(base,trial.replace('const rendered=re&&','const rendered=!window.__habitatOriginalProbe&&re&&'));
   probe.includes('window.fullLakeProbe')||assert.fail('probe missing');
   // A single QA flag forces the exact original paint loops through both controls.
   engine=engine.replace(mark,probe.replace('try{\n       state.autonomy=', 'try{window.__habitatOriginalProbe=true;\n       state.autonomy=')+mark);
   await r.fulfill({response,body:engine});
  });
  const u=new URL(url);u.searchParams.set('rebirth','woodland');await page.goto(u.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.fullLakeProbe?.ready(),undefined,{timeout:65000});
  const {observed,captures}=await page.evaluate(()=>window.fullLakeProbe.run());
  assert.ok(observed[0].rendered>0,JSON.stringify(observed));
  assert.deepEqual(errors,[]);
  for(let i=0;i<captures.length;i++)fs.writeFileSync(path.join(out,'composed-'+w+'-'+i+'.png'),Buffer.from(captures[i].split(',')[1],'base64'));
  results.push({w,h,observed});console.log(JSON.stringify(results.at(-1)));await page.close();
 }
 fs.writeFileSync(path.join(out,'composed.json'),JSON.stringify(results));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
