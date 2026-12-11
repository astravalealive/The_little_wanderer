'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const out=process.env.BASELINE_DIR;
const url=new URL(process.env.GAME_PROFILE_URL);assert.equal(url.hostname,'127.0.0.1');
const fixture=require('../fixtures/sibling-camp-save.json');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 if(out)fs.mkdirSync(out,{recursive:true});
 try{for(const [width,height] of [[393,668],[844,390],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errors.push(m.text()));
  await p.addInitScript(b=>localStorage.setItem('wandererV127PreviewSave',JSON.stringify(b)),fixture);
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),key=' window.__v127Bridge={';
   assert.equal(s.split(key).length,2);
   await r.fulfill({response,body:s.replace('if(repainted&&frostholdSnowArt&&!foreground)', 'if(repainted&&frostholdSnowArt&&!foreground&&!window.qaOldEdge)').replace(key,`
    window.rebirthBaseline={
     place(x,y,phase,name){
      Object.assign(cam,{x,y});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
      Object.assign(state,{autonomy:false,resting:false,daytime:phase});
      Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
      controlledSibling='haigen';cameraZoom=name==='castle-overview'?.33:1;
     },
     warm(){
      const steps=[],j=bakeFrostholdSnowArt();
      let n;
      do{const t=performance.now();n=j.next();steps.push(performance.now()-t);}while(!n.done);
      frostholdSnowArt=n.value;frostholdSnowJob=null;
      const w=frostholdSnowArt.width,h=frostholdSnowArt.height,p=frostholdSnowPad;
      const baseline=document.createElement('canvas');baseline.width=w;baseline.height=h;
      const g=baseline.getContext('2d',{willReadFrequently:true});g.drawImage(frostholdArt,p,p);
      const modern=frostholdSnowArt.getContext('2d');
      const checks=[[455,140,620,750],[710,911,116,112]].map(([u,v,w,h])=>{
       const a=g.getImageData(u+p,v+p,w,h).data,b=modern.getImageData(u+p,v+p,w,h).data;let d=0;
       for(let i=0;i<a.length;i++)if(a[i]!==b[i])d++;
       return d;
      });
      const boundary=modern.getImageData(0,0,w,h).data;
      let exterior=0,cutback=0,border=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
       const value=boundary[(y*w+x)*4+3];
       if(!x||!y||x===w-1||y===h-1)border=Math.max(border,value);
       if((x<p||x>=w-p||y<p||y>=h-p)&&value>24)exterior++;
       if(x===p+15&&y>p+60&&y<p+280&&value<220)cutback++;
      }
      const items=document.createElement('canvas');items.width=w;items.height=h;
      const ornaments=items.getContext('2d',{willReadFrequently:true});paintFrostholdFittings(ornaments);
      const patches=[[636,-44,65,39],[901,-24,62,23],[186,-82,35,81],[1296,-76,37,75]];
      const above=patches.map(([u,v,ww,hh])=>{const rgba=ornaments.getImageData(p+u-ww*.25,p+v,ww,hh).data;let count=0;
       for(let i=3;i<rgba.length;i+=4)if(rgba[i]>150)count++;return count;
      });
      return {checks,exterior,cutback,border,above,max:Math.max(...steps),p95:steps.sort((a,b)=>a-b).at(-4),count:steps.length};
     },
     artReady:()=>frostholdArtReady()&&frostholdArt.currentSrc.includes('frosthold-exterior-rebirth.webp'),
     captured(){
      const t=time,paint=[];pageSuspended=true;
      try{
       for(let i=0;i<5;i++){time=4500+i*16.7;let start=performance.now();draw();drawMoonlight();paint.push(performance.now()-start);}
       return {png:cv.toDataURL('image/png').split(',')[1],ms:paint,zoom:worldZoom(),camera:{...cam}};
      }finally{time=t;pageSuspended=false;}
     }
    };
   `+key)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.rebirthBaseline,null,{timeout:65000});
  await p.waitForFunction(()=>rebirthBaseline.artReady(),null,{timeout:22000});
  const proof=await p.evaluate(()=>rebirthBaseline.warm());
  console.log(JSON.stringify({width,height,...proof}));
  assert.deepEqual(proof.checks,[0,0],'Main castle and southern bridge pixels remain identical');
  assert(proof.above.every(a=>a>25),JSON.stringify(proof));
  assert(proof.exterior>6500&&proof.cutback>80&&proof.border<=1,JSON.stringify(proof));
  for(const [name,x,y,phase] of [['top-left',-1932,-6217,45],['top-right',2000,-6267,45],['right-falls',2035,-5073,45],['castle-overview',0,-4810,45],['gate-road',0,-3660,45],['west-banner',-330,-6440,45],['east-banner',430,-6410,82]]){
   await p.evaluate(([x,y,phase,name])=>rebirthBaseline.place(x,y,phase,name),[x,y,phase,name]);
   if(true)await p.waitForFunction(()=>rebirthBaseline.artReady(),null,{timeout:22000});
   await p.waitForTimeout(450);
   for(const old of [true,false]){
   const {png,ms,zoom,camera}=await p.evaluate(old=>{window.qaOldEdge=old;return rebirthBaseline.captured()},old);
   if(out)fs.writeFileSync(out+'/'+width+'-'+name+'-'+(old?'old':'new')+'.png',Buffer.from(png,'base64'));
   const steady=ms.sort((a,b)=>a-b);
   console.log(JSON.stringify({width,height,name,phase,camera,zoom,medianCPUms:steady[2],maxCPUms:steady.at(-1),old}));
  }
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
