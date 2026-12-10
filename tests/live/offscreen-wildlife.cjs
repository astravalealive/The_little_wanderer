'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','instrument only a disposable local game');

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({
   path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  const replace=(s,a,b)=>{assert.ok(s.includes(a),'instrumentation marker moved: '+a);return s.replace(a,b);};
  await page.route('**/wildlife-frogs-birds.js?*',async r=>{
   const response=await r.fetch();
   let js=await response.text();
   js=replace(js,'const nearCamera=Math.abs(b.x-cam.x)', 'const nearCamera=window.offscreenQA?.force||Math.abs(b.x-cam.x)');
   js=replace(js,'const step=Math.min(elapsed,nearPlayer||nearCamera||nearCompanion?50:150)/1000;',
    'const step=Math.min(elapsed,nearPlayer||nearCamera||nearCompanion?50:150)/1000; window.offscreenQA?.sample(b,step*1000);');
   await r.fulfill({response,body:js});
  });
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch();
   let js=await response.text();
   js=replace(js,' const near=fullRate||',' const near=window.offscreenQA?.force||fullRate||');
   js=replace(js,'wildlifeUpdateDebt.set(a,0);return near?Math.min(elapsed,50):elapsed;',
    'wildlifeUpdateDebt.set(a,0);const step=near?Math.min(elapsed,50):elapsed; window.offscreenQA?.sample(a,step);return step;');
   js=replace(js,' const flying=b.air>.04,landing',' window.offscreenQA?.rendered(b);\n const flying=b.air>.04,landing');
   js=replace(js,"draw:()=>{worldFaunaDraw('stag',a.x,a.y,a.face<0?", "draw:()=>{window.offscreenQA?.rendered(a);worldFaunaDraw('stag',a.x,a.y,a.face<0?");
   const mark=' window.__v127Bridge={';
   js=replace(js,mark,`
    window.offscreenQA={
     force:false, focus:null, steps:null, renders:0,
     sample(a,dt){if(this.steps&&a===this.focus)this.steps.push(dt);},
     rendered(a){if(a===this.focus)this.renders++;},
     restore(target,snapshot){for(const key of Object.keys(target))if(!(key in snapshot))delete target[key];Object.assign(target,snapshot);},
     check(){
      const originalCamera={...cam},baseTime=time,actors=[...woodlandDeer,...regionalWildlife,...birds];
      const baseline=structuredClone(actors);
      const oldPlans=[...birdFlockPlans];
      const reset=()=>{actors.forEach((a,i)=>{this.restore(a,structuredClone(baseline[i]));wildlifeUpdateDebt.delete(a);birdUpdateDebt.delete(a);});
       birdFlockPlans.clear();for(const [k,v] of oldPlans)birdFlockPlans.set(k,v);time=baseTime;Object.assign(cam,originalCamera);};
      const step=dt=>{time+=dt;updateRegionalWildlife(dt);updateBirds(dt);};
      const far=a=> (Math.abs(a.x-state.x)>1250||Math.abs(a.y-state.y)>1250)&&
        companions.every(c=>Math.abs(a.x-c.x)>500||Math.abs(a.y-c.y)>500)&&
        islandDepth(a.x,a.y)>100;
      const candidates=[woodlandDeer.find(a=>a.placed&&far(a)&&time>a.scaredUntil&&time>a.alertUntil),
       birds.find(a=>a.birdReady&&far(a)&&!a.hiddenUntil)];
      if(candidates.some(a=>!a))throw Error('No eligible existing deer and songbird '+JSON.stringify({candidates:candidates.map(Boolean),state:[state.x,state.y],deer:woodlandDeer.map(a=>[a.x,a.y,a.placed,islandDepth(a.x,a.y),a.alertUntil]),birds:birds.length}));
      const detail=[];
      try{
       for(const [i,a] of candidates.entries()){
        reset();this.focus=a;
        cam.x=state.x+(a.x<state.x?850:-850);cam.y=state.y+(a.y<state.y?850:-850);
        const initial={x:a.x,y:a.y};
        const ticks=()=>{
         this.steps=[];step(16);return this.steps[0]||0;
        };
        const farSteps=Array.from({length:60},ticks);
        // The camera can move independently of Haigen. Position it on the existing
        // animal mid-cycle and keep the same world clock/debt.
        cam.x=a.x;cam.y=a.y;this.renders=0;
        const nearSteps=Array.from({length:20},ticks);
        draw();
        detail.push({kind:i===0?'deer':'songbird',position:initial,farSteps,nearSteps,drawCalls:this.renders});
        this.focus=null;this.steps=null;
       }
       const samples=[];
       const bench=force=>{
        reset();cam.x=state.x;cam.y=state.y;this.force=force;
        const start=performance.now();
        for(let i=0;i<180;i++)step(16);
        return (performance.now()-start)/180;
       };
       bench(false);bench(true);
       for(let i=0;i<7;i++){
        let deferred,full;
        if(i%2){full=bench(true);deferred=bench(false);}else{deferred=bench(false);full=bench(true);}
        samples.push({deferred,full});
       }
       return {detail,samples,actors:{birds:birds.length,deer:woodlandDeer.length,regional:regionalWildlife.length}};
      }finally{this.focus=null;this.steps=null;this.force=false;reset();}
     }
    };
   `+mark);
   await r.fulfill({response,body:js});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.offscreenQA,null,{timeout:65000});
  await page.waitForTimeout(550);
  const report=await page.evaluate(()=>offscreenQA.check());
  for(const {kind,farSteps,nearSteps,drawCalls} of report.detail){
   const hits=farSteps.filter(Boolean);
   assert.ok(hits.length>=6&&hits.length<=12,kind+': offscreen must keep moving, but not run at frame rate');
   assert.ok(hits.every(dt=>dt>=100&&dt<=125),kind+': bounded timestep while offscreen');
   assert.ok(nearSteps[0]>=16&&nearSteps[0]<=50,kind+': first near step is immediate and bounded');
   assert.ok(nearSteps.slice(1).every(dt=>dt===16),kind+': every subsequent visible frame updates');
   assert.ok(drawCalls>=1,kind+': selected animal must be drawn in viewport');
   console.log(kind,{far:hits.length,allFar:farSteps.length,firstNear:nearSteps[0],allNear:nearSteps.length,drawCalls});
  }
  assert.deepEqual(errors,[]);
  const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
  const deferred=median(report.samples.map(p=>p.deferred)),full=median(report.samples.map(p=>p.full));
  console.log('Isolated wildlife simulation CPU per 16 ms game step, not FPS:',{deferred,full,batch:report.actors,samples:report.samples});
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
