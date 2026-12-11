'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=require('../fixtures/sibling-camp-save.json');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:9022/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 for(const [width,height,mode] of [[393,668,'phone'],[1024,768,'low-motion-tablet']]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:mode==='phone'?'no-preference':'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errors.push(m.text()));
  await p.addInitScript(base=>{if(!sessionStorage.snowfixture){localStorage.setItem('wandererV127PreviewSave',JSON.stringify({...base,daytime:35}));sessionStorage.snowfixture=1;}},base);
  if(process.env.JSZIP_FILE)await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);
   await r.fulfill({response,body:s.replace(mark,`
    window.snowQA={
      ready(){return northernWild&&northWildView;},
      stage(){
       let start=null;
       for(let y=-3230;y<-2600&&!start;y+=33)for(let x=3150;x<3750&&!start;x+=25){
        const points=Array.from({length:22},(_,i)=>[x+i*13,y]);
        if(points.every(([x,y])=>northFoot(x,y)&&rebirthFootSurface(x,y)?.kind==='snow'&&!campDanger(x,y)))start={x,y};
       }
       if(!start)return null;
       setAutonomy(false,true);Object.assign(state,{...start,resting:false,raftAfloat:false,skiffAtSea:false});
       Object.assign(state.weather,{mode:'clear',elapsed:0,rain:0,wetness:0,until:95000});
       focusGameSiblingCamera(state);return start;
      },
      sample(x,y){return rebirthFootSurface(x,y)?.kind||null;},
      nature(){
       const out={prey:northernWild?.prey.prey(NORTH_RANGE).length,walkers:northWildView?.walkers.length};
       const a=rebirthSnowContacts.filter(p=>!p.lead);
       return {...out,forms:[...new Set(a.map(p=>p.shape))],count:a.length};
      },
      world(){return {x:state.x,y:state.y,xCam:cam.x,yCam:cam.y,snow:rebirthSnowContacts.filter(p=>p.lead).map(p=>[p.x,p.y,p.born,p.shape]),wet:rebirthFootContacts.length};},
      northAdvance(){
       Object.assign(cam,{x:3720,y:-2910});cameraDetached=true;chartSurvey=true;cameraLastPanAt=performance.now();
       for(let i=0;i<600;i++){time+=32;tickNorthernWild(32);if(i%2===0){
        const rows=[];drawNorthernWild(rows,worldZoom());for(const r of rows)r.draw();
       }}
       return this.nature();
      },
      ages(){
       const saved=rebirthSnowContacts.slice(),t=time,oldX=cam.x,oldY=cam.y;
       const row=saved.filter(p=>p.lead).slice(-7);if(row.length<6)return null;
       const sample=(gap)=>{
        rebirthSnowContacts.splice(0,rebirthSnowContacts.length,...row.map(p=>({...p,born:t-gap})));
        const w=340,h=120;
        ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
        cam.x=row[0].x;cam.y=row[0].y;ctx.translate(28,60);ctx.translate(-cam.x,-cam.y);
        try{drawRebirthSnow(1);const px=ctx.getImageData(0,0,w,h).data;let sum=0,paint=0;for(let i=3;i<px.length;i+=4){sum+=px[i];if(px[i])paint++;}return {sum,paint};}
        finally{ctx.restore();cam.x=oldX;cam.y=oldY;}
       };
       try{return [0,15000,23000,34000,45500,49000].map(sample);}
       finally{rebirthSnowContacts.splice(0,rebirthSnowContacts.length,...saved);}
      },
      budgets(){
       const old=rebirthSnowContacts.slice(),t=time;
       try{
        rebirthSnowContacts.length=0;stepRebirthSnow(t);
        for(let i=0;i<260;i++)rebirthRememberSnow({born:t,lead:true});
        for(let i=0;i<780;i++)rebirthRememberSnow({born:t,lead:false});
        const n=rebirthSnowContacts.length,lead=rebirthSnowContacts.filter(p=>p.lead).length;
        stepRebirthSnow(t+rebirthSnowLife+1);return {n,lead,expired:rebirthSnowContacts.length};
       }finally{rebirthSnowContacts.splice(0,rebirthSnowContacts.length,...old);stepRebirthSnow(t);}
      }
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.snowQA&&snowQA.ready(),null,{timeout:65000});
  const start=await p.evaluate(()=>snowQA.stage());assert.ok(start,'dry and dangerous obstacles excluded');
  assert.equal(await p.evaluate(()=>snowQA.sample(1500,1500)),null);
  assert.equal(await p.evaluate(()=>snowQA.sample(-178,-354)),'splash','river contact is still a splash');
  assert.equal(await p.evaluate(()=>snowQA.sample(225,1525)),null,'no tracks on deep water');
  const j=await p.locator('#joy').boundingBox(),c=await p.context().newCDPSession(p),x=j.x+j.width*.5,y=j.y+j.height*.5;
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+j.width*.44,y,id:1}]});
  try{await p.waitForFunction(()=>snowQA.world().snow.length>=7,null,{timeout:22000});}
  finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  if(process.env.SNOW_CAPTURE)await p.screenshot({path:process.env.SNOW_CAPTURE+'-'+mode+'.png'});
  const stood=await p.evaluate(()=>snowQA.world());assert.ok(stood.x-start.x>165&&stood.snow.every(x=>x[3]==='boot'),JSON.stringify(stood));
  const side=new Set(stood.snow.map(p=>Math.sign(p[1]-start.y)));assert.equal(side.size,2);
  await p.waitForTimeout(600);
  const still=await p.evaluate(()=>snowQA.world());assert.equal(still.snow.length,stood.snow.length,'no idle prints');
  const ages=await p.evaluate(()=>snowQA.ages());assert.ok(ages,JSON.stringify(still));
  assert.ok(ages[0].paint>200&&ages[0].sum===ages[1].sum&&ages[1].sum===ages[2].sum&&ages[3].sum<ages[2].sum&&ages[4].sum>0&&ages[4].sum<ages[3].sum&&ages[5].paint===0,JSON.stringify(ages));
  const budget=await p.evaluate(()=>snowQA.budgets());assert.ok(budget.n<=420&&budget.lead===260&&budget.expired===0,JSON.stringify(budget));
  const nature=await p.evaluate(()=>snowQA.northAdvance());assert.ok(nature.prey>15&&nature.forms.includes('paw')&&nature.forms.includes('hoof'),JSON.stringify(nature));
  assert.deepEqual(errors,[]);console.log(mode,JSON.stringify({start,boots:still.snow.length,ages,budget,nature}));
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
