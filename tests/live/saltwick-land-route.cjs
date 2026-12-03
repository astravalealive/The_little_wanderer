/* Local route and harbour regression for the canonical game page. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.SALTWICK_QA_OUT||'/tmp/saltwick-route-qa';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await b.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[],bad=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Haigen world rendering error/.test(m.text()))errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';
   assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    window.saltwickQA={
     scene(x,y){
      state.autonomy=false;state.resting=false;state.daytime=48;state.weather.rain=0;state.x=x;state.y=y;
      cam.x=x;cam.y=y;idleTime=0;cameraDetached=true;cameraReleaseAt=-Infinity;cameraLastPanAt=performance.now();
     },
     check(){
      const segments=[];
      for(let i=1;i<saltwickTrail.length;i++){
       const a=saltwickTrail[i-1],b=saltwickTrail[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),failed=[];
       for(let j=0,n=Math.ceil(len/10);j<=n;j++)for(const d of [-8,0,8]){
        const x=a.x+j/n*dx+d*dy/len,y=a.y+j/n*dy-d*dx/len;
        if((!drySceneryGround(x,y,4)||blockedBySolid(x,y))&&failed.length<8)
         failed.push({x:Math.round(x),y:Math.round(y),depth:Math.round(islandDepth(x,y)),building:worldEditorBuildingBlocks(x,y),near:objects.filter(o=>Math.hypot(o.x-x,o.y-y)<80&&solidTypes.has(o.type)&&!saltwickVergeHidden.has(o.id)).map(o=>[o.id,o.type])});
       }
       segments.push({distance:len,checks:3*(Math.ceil(len/10)+1),failed});
      }
      const oldTip=saltwickTrail[0],canvas=document.createElement('canvas');canvas.width=canvas.height=2600;
      const g=canvas.getContext('2d');g.drawImage(paintedTrails,0,0);
      const overlap=g.getImageData(Math.round(oldTip.x/3)-4,Math.round(oldTip.y/3)-4,9,9).data;
      const end=saltwickTrail.at(-1),dock=skiffLanding('saltwick');
      return {segments,trimmed:saltwickVergeHidden.size,drawOverlap:Math.max(...Array.from(overlap).filter((_,i)=>i%4===3)),dockDistance:dock?Math.hypot(end.x-dock.x,end.y-dock.y):Infinity,skiffCourse:skiffCourseClear(),mapLength:saltwickTrail.length};
     },
     walk(indices){
      const a=saltwickTrail[indices[0]],dest=indices.slice(1).map(i=>saltwickTrail[i]);
      this.scene(a.x,a.y);
      let steps=0;
      for(const target of dest){
       for(let n=0;n<620;n++){
        const dx=target.x-state.x,dy=target.y-state.y,d=Math.hypot(dx,dy);
        if(d<6)break;
        joy={x:dx/d,y:dy/d};update(Math.min(34,Math.max(5,2.3*d)));steps++;
       }
       if(Math.hypot(target.x-state.x,target.y-state.y)>=7){joy={x:0,y:0};return {ok:false,steps,at:[state.x,state.y],target};}
      }
      joy={x:0,y:0};return {ok:true,steps,at:[state.x,state.y]};
     }
    };
   `+mark)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.saltwickQA&&window.__v127UIReady,undefined,{timeout:45000});
  const check=await page.evaluate(()=>saltwickQA.check());
  fs.writeFileSync(path.join(out,'route.json'),JSON.stringify(check,null,2));
  assert.ok(check.drawOverlap>100,'new surface meets the painted woodland trail');
  assert.ok(check.dockDistance<85&&check.skiffCourse,'existing Saltwick slip and lighthouse passage preserved');
  assert.ok(check.trimmed>0,'generated obstructions cleared instead of invisible collisions');
  assert.deepEqual(check.segments.flatMap(s=>s.failed),[],'entire route corridor needs dry open footing');
  const walk=await page.evaluate(()=>saltwickQA.walk(Array.from({length:saltwickQA.check().mapLength},(_,i)=>i)));
  assert.ok(walk.ok,JSON.stringify(walk));
  for(const [name,x,y] of [['woodland-junction',699,4190],['downs-lane',1000,5140],['coastal-threshold',1785,6900],['saltwick-yard',1910,7520],['slipway',3290,8280]]){
   await page.evaluate(([x,y])=>saltwickQA.scene(x,y),[x,y]);await page.waitForTimeout(800);
   await page.screenshot({path:path.join(out,name+'.png'),timeout:45000});
  }
  await page.keyboard.press('m');
  await page.waitForSelector('#worldMap');
  await page.screenshot({path:path.join(out,'world-chart.png'),timeout:45000});
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  console.log('PASS',JSON.stringify({meters:Math.round(check.segments.reduce((n,s)=>n+s.distance,0)),checks:check.segments.reduce((n,s)=>n+s.checks,0),trimmed:check.trimmed,walk,chart:true}));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
