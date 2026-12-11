'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const fixture=require('../fixtures/sibling-camp-save.json');
const url=new URL(process.env.GAME_PROFILE_URL);
assert.equal(url.hostname,'127.0.0.1','Disposable local test only');
const out=process.env.TWILIGHT_DIR;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 if(out)fs.mkdirSync(out,{recursive:true});
 try{for(const [width,height,reduced] of [[393,668,false],[844,390,true],[1024,768,false]]){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:reduced?'reduce':'no-preference'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errors.push(m.text()));
  await p.addInitScript(b=>localStorage.setItem('wandererV127PreviewSave',JSON.stringify(b)),fixture);
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),key=' window.__v127Bridge={';
   assert.equal(s.split(key).length,2);
   await r.fulfill({response,body:s.replace(",ctx=cv.getContext('2d');",";let ctx=cv.getContext('2d');").replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(key,`
     const airOriginal=drawTwilightLakeAir;
     let airOff=false;
     drawTwilightLakeAir=(zoom)=>{if(!airOff)airOriginal(zoom);};
     let airSurface=null;
     window.twilightQA={
      place(x,y,phase){
       pageSuspended=true;
       Object.assign(cam,{x,y});
       cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();cameraReleaseAt=-Infinity;
       Object.assign(state,{autonomy:false,resting:false,daytime:phase});
       Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
       controlledSibling='haigen';
      },
      raw(phase,t,classic=false,rain=0){
       airSurface??=document.createElement('canvas');
       const vw=airSurface.width=600,vh=airSurface.height=420,g=airSurface.getContext('2d',{willReadFrequently:true});
       const saved=[rebirthWoodlandMode,state.weather.rain,state.daytime,time];
       try{
        if(classic)rebirthWoodlandMode=false;
        Object.assign(state.weather,{rain});state.daytime=phase;time=t;
        const zoom=worldZoom(),sx=W/zoom/vw,sy=H/zoom/vh,l=cam.x-sx*vw/2,top=cam.y-sy*vh/2;
        g.setTransform(1/sx,0,0,1/sy,-l/sx,-top/sy);
        const original=ctx,expected=g.getTransform();
        ctx=g;
        try{airOriginal(zoom);}finally{ctx=original;}
        const transform=g.getTransform(),pass=transform.toString()===expected.toString()&&g.globalAlpha===1;
        const rgba=g.getImageData(0,0,vw,vh).data;
        let sum=0,count=0,land=0,peak=0,checksum=2166136261;
        for(let j=0;j<vh;j++)for(let i=0;i<vw;i++){
         const a=rgba[(j*vw+i)*4+3];
         if(!a)continue;
         count++;sum+=a;peak=Math.max(a,peak);
         if(a>1&&lakeLevel(l+(i+.5)*sx,top+(j+.5)*sy)>=1)land++;
         checksum=Math.imul(checksum^(a+Math.imul(i+j*vw,13)),16777619);
        }
        return {sum,count,land,peak,checksum,pass,ready:!!twilightLakeAirArt};
       }finally{[rebirthWoodlandMode,state.weather.rain,state.daytime,time]=saved;}
      },
      warm(){for(let i=0;i<52;i++){time=15000+i*80;draw();if(twilightLakeAirArt&&time-twilightLakeAirArt.born>720)return true;}return false;},
      frame(t,off){
       airOff=off;time=t;draw();drawMoonlight();
       return cv.toDataURL('image/png').split(',')[1];
      }
     };
   `+key)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.twilightQA,null,{timeout:65000});
  assert(await p.evaluate(()=>{twilightQA.place(330,1110,171);return twilightQA.warm();}));
  const res=await p.evaluate(()=>{
   const f=(phase,t,classic,rain)=>twilightQA.raw(phase,t,classic,rain);
   return {day:f(45,30000),dark:f(134,30000),reset:f(180,30000),dusk:f(81,30000),dawn:f(171,30000),
    shifted:f(171,34000),classic:f(171,30000,true),rain:f(171,30000,false,1),
    early:f(73,30000),late:f(179,30000)};
  });
  assert(res.dawn.ready&&res.dawn.pass&&res.dawn.count>1000&&res.dawn.peak<=85,JSON.stringify(res));
  assert(res.dawn.sum>res.dusk.sum&&res.dusk.sum>res.rain.sum*2);
  assert.equal(res.dawn.land+res.dusk.land+res.shifted.land,0,'Never drifts onto land');
  assert.equal(res.day.count+res.dark.count+res.reset.count+res.classic.count,0);
  assert(res.early.sum<res.dusk.sum*.25&&res.late.sum<res.dawn.sum*.25);
  assert.equal(res.dawn.checksum===res.shifted.checksum,reduced,'Reduced-motion air stays absolutely still');
  await p.evaluate(()=>twilightQA.place(1455,1555,171));
  assert.equal((await p.evaluate(()=>twilightQA.raw(171,30000))).count,0,'Camp stays clear');
  console.log(JSON.stringify({width,height,reduced,...res}));
  if(out){
   for(const [scene,x,y,phase] of [['dawn',390,1130,171],['dusk',390,1130,81],['east-bank',680,1210,171]]){
    await p.evaluate(([x,y,phase])=>twilightQA.place(x,y,phase),[x,y,phase]);
    for(const [name,off] of [['on',false],['off',true]]){
     const png=await p.evaluate(off=>twilightQA.frame(30000,off),off);
     fs.writeFileSync(out+'/'+width+'-'+scene+'-'+name+'.png',Buffer.from(png,'base64'));
    }
   }
   if(width===393){
    await p.evaluate(()=>twilightQA.place(390,1130,171));
    for(let i=0;i<80;i++){
     const png=await p.evaluate(t=>twilightQA.frame(t,false),30000+i*80);
     fs.writeFileSync(out+'/motion-'+String(i).padStart(3,'0')+'.png',Buffer.from(png,'base64'));
    }
   }
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
