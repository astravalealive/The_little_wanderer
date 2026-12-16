'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8918/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const {createHash}=require('node:crypto');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
const dpr=2;assert.ok(out,"REBIRTH_QA_OUT trace directory is required.");
const want='c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5';
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,pass] of [[1024,768,1]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:dpr});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   assert.equal(createHash('sha256').update(source).digest('hex'),want,'Use the published Patch 192 engine');
   assert.ok(new URL(r.request().url()).searchParams.get('v')==='sha-'+want.slice(0,12));
   const end=' if(measure){diag.frameMs.push(performance.now()-frameStart);';
   assert.equal(source.split(end).length,2);
   let observed=source.replace(end,`
    if(window.touchClock?.active){
     const k=window.touchClock;
     const stepUpdate=diag.updateMs-k.elapsedUpdate,stepRender=diag.renderMs-k.elapsedRender;
     k.rows.push([k.phase,now,frameGap,dt,stepUpdate,stepRender,performance.now()-frameStart,state.x,state.y,cam.x,cam.y,Math.hypot(joy.x,joy.y),k.parts&&k.parts.length===7?k.parts.slice():null,k.queue,k.heavy]);
     k.queue=null;k.heavy=null;
     k.elapsedUpdate=diag.updateMs;k.elapsedRender=diag.renderMs;
    }
   `+end);
   const add=(find,replacement)=>{
    assert.equal(observed.split(find).length,2,'Missing or duplicate phase boundary: '+find);
    observed=observed.replace(find,replacement);
   };
   const tag=i=>'window.touchClock?.tag('+i+');';
   const drawStart='function draw(){if(frostholdRoom)';
   add(drawStart,'function draw(){'+tag(0)+'if(frostholdRoom)');
   const land='const nightMix=0;ctx.fillStyle=mixColour';
   add(land,tag(1)+land);
   const water='drawCampDecor();drawDigPatches();lakeShape();';
   add(water,'drawCampDecor();drawDigPatches();'+tag(2)+'lakeShape();');
   const prep='const visible=sceneryInView(cam.x,cam.y,';
   add(prep,tag(3)+prep);
   const depth='drawables.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());if(meadow)';
   add("draw:()=>drawSceneryNearHaigen(o)","qg:'scenery:'+o.type,draw:()=>drawSceneryNearHaigen(o)");
   add("draw:()=>drawWoodlandDetail(o)","qg:'detail:'+o.kind,draw:()=>drawWoodlandDetail(o)");
   add("draw:()=>worldEditorSprite(o)","qg:'placed scenery',draw:()=>worldEditorSprite(o)");
   add("draw:()=>drawFrog(f)","qg:'frog',draw:()=>drawFrog(f)");
   add("draw:()=>{if(c===rescuePassenger()){drawIllustratedCompanion(c.x+32,c.y+8,c.kind,c);return}", "qg:'companion:'+c.kind+((Math.abs(c.x-cam.x)>W/(2*zoom)+160||Math.abs(c.y-cam.y)>H/(2*zoom)+160)?':anchor beyond view+160':''),draw:()=>{if(c===rescuePassenger()){drawIllustratedCompanion(c.x+32,c.y+8,c.kind,c);return}");
   add("draw:()=>structure(s)", "qg:'structure:'+s.kind+((Math.abs(s.x-cam.x)>W/(2*zoom)+160||Math.abs(s.y-cam.y)>H/(2*zoom)+160)?':anchor beyond view+160':''),draw:()=>structure(s)");

   add("draw:()=>{drawWildAnimal(a);","qg:'regional wildlife',draw:()=>{drawWildAnimal(a);");
   add("draw:()=>{drawBeast(b);","qg:'beast',draw:()=>{drawBeast(b);");
   add("draw:()=>{drawWoodlandCritter(o,faunaAtlasView);","qg:'woodland critter:'+o.kind,draw:()=>{drawWoodlandCritter(o,faunaAtlasView);");
   add("draw:()=>{drawWildRabbit(p);","qg:'rabbit',draw:()=>{drawWildRabbit(p);");
   add("draw:()=>{drawInca();","qg:'Inca',draw:()=>{drawInca();");
   add("draw:()=>{drawAmy();","qg:'Amy',draw:()=>{drawAmy();");
   add("draw:()=>{drawBlue();","qg:'Blue',draw:()=>{drawBlue();");
   add("draw:()=>{drawNico();","qg:'Niko',draw:()=>{drawNico();");
   add(depth,tag(4)+'drawables.sort((a,b)=>a.y-b.y);'+tag(5)+`
    const qp=window.touchClock;
    if(qp?.active&&qp.phase!=='parked'&&Math.hypot(joy.x,joy.y)>.2&&++qp.seq%3===0){
     const groups=Object.create(null),heavy=[];
     drawables.forEach((o,i)=>{
      const at=performance.now();
      o.draw();
      const ms=performance.now()-at;
      const label=o.qg||(o.draw.name==='draw'?'other':o.draw.name)||'other';
      const g=groups[label]||(groups[label]=[0,0,0,0,0]);
      g[0]++;g[1]+=ms;g[2]=Math.max(g[2],ms);if(ms>=2)g[3]++; if(i<4)g[4]+=ms; if(ms>=3)heavy.push([o,ms,i,at]);
     });
     qp.queue=groups;
     qp.heavy=heavy.map(([o,ms,i,at])=>{
      const name=o.qg||(o.draw.name==='draw'?String(o.draw).slice(0,90):o.draw.name)||'other';
      const id=qp.seq+':'+i+':'+name;
      performance.mark('rwq-b:'+id,{startTime:at});performance.mark('rwq-e:'+id,{startTime:at+ms});
      return [name,ms,i,drawables.length];
     });
    }else drawables.forEach(o=>o.draw());
   `+tag(6)+'if(meadow)');
   await r.fulfill({response,body:observed.replace(mark,`
    window.campQA={
     ready(){return !!nannyChairArt.naturalWidth&&!!grandArt.rest.naturalWidth&&!!grandparents.sites&&!!landingWreck.naturalWidth;},
     place(){
      const p={x:cottage.x+90,y:cottage.y+150};if(!autoStand(p.x,p.y))throw Error('Camp start blocked');
      Object.assign(state,{...p,autonomy:false,resting:false,daytime:55});state.weather.mode="clear";state.weather.rain=0;focusGameSiblingCamera(state);
      return p;
     },
     phase(key){
      if(!window.touchClock?.active){
       window.touchClock={active:true,phase:key,rows:[],seq:0,queue:null,elapsedUpdate:0,elapsedRender:0,parts:null,
        tag(i){if(!this.active)return;if(i===0)this.parts=[];this.parts[i]=performance.now();}
       };
       window.__haigenPerfDiag={enabled:true,lastFrame:0,updateMs:0,renderMs:0,frameMs:[],frameGapMs:[],frames:0,lastPanel:0,renderPanel(){}};
      } else window.touchClock.phase=key;
     },
     clockDone(){const k=window.touchClock;k.active=false;window.__haigenPerfDiag.enabled=false;return k.rows;},
     route(){
      const d=campDoorAdapters().find(d=>d.id==='ship'),foot=campDoorFoot(d);
      const start={x:state.x,y:state.y},end={x:foot.x,y:foot.y+89};
      const is=(x,y)=>autoStand(x,y)&&incaLand(x,y);
      const safe=(x,y)=>is(x,y)&&is(x+10,y)&&is(x-10,y)&&is(x,y+10)&&is(x,y-10);
      const line=(a,b)=>{const s=Math.max(1,Math.ceil(dist(a,b)/11));for(let i=1;i<=s;i++)if(!safe(a.x+(b.x-a.x)*i/s,a.y+(b.y-a.y)*i/s))return false;return true;};
      const pts=[start,end],stride=34,by=new Map();
      for(let y=870;y<=1770;y+=stride)for(let x=788;x<=1940;x+=stride)if(safe(x,y)){by.set(x+','+y,pts.length);pts.push({x,y});}
      const q=[0],parent=new Map([[0,-1]]);
      for(let j=0;j<q.length&&!parent.has(1);j++){
       const i=q[j],a=pts[i],near=i===0?pts.map((b,k)=>dist(a,b)<110?k:-1).filter(k=>k>=0):[1,...[-stride,0,stride].flatMap(dy=>[-stride,0,stride].map(dx=>by.get((a.x+dx)+','+(a.y+dy))))];
       for(const k of near)if(k!==undefined&&!parent.has(k)&&dist(a,pts[k])<110&&line(a,pts[k])){parent.set(k,i);q.push(k);}
      }
      if(!parent.has(1))throw Error('No dry walkthrough route: '+q.length);
      const chain=[];for(let i=1;i>=0;i=parent.get(i))chain.unshift(pts[i]);
      const route=[];let i=0;
      while(i<chain.length-1){let j=chain.length-1;while(j>i+1&&(!line(chain[i],chain[j])||dist(chain[i],chain[j])>255))j--;route.push(chain[j]);i=j;}
      return {start,end,foot,route};
     },
     read(){return {x:state.x,y:state.y,indoors:campDoorRoom?.kind||null,who:campDoorRoom?.who||null,dry:incaLand(state.x,state.y),glaze:!!rebirthLakeGlazeCanvas};},
     tap(where){
      const rr=gameCanvas.getBoundingClientRect(),p=landingSite(),z=worldZoom();
      if(where==='exit'){const d=visitorDoor;return d?[rr.left+(d.x+d.w/2)*rr.width/gameCanvas.width,rr.top+(d.y+d.h/2)*rr.height/gameCanvas.height]:null;}
      return [rr.left+(W/2+(p.x-11-cam.x)*z)*rr.width/W,rr.top+(H/2+(p.y+173-cam.y)*z)*rr.height/H];
     }
    };
   `+mark)});
  });
  const address=new URL(url);address.searchParams.set('rebirth','woodland');
  await page.goto(address.href,{waitUntil:'domcontentloaded'});
  const ready=()=>page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&campQA?.ready(),undefined,{timeout:65000});
  await ready();await page.evaluate(()=>campQA.place());
 
  const plan=await page.evaluate(()=>campQA.route());assert.ok(dist(plan.start,plan.end)>370&&plan.route.length>=2,JSON.stringify(plan));
  const cdp=await page.context().newCDPSession(page),box=await page.locator('#joy').boundingBox();
  const j={x:box.x+box.width/2,y:box.y+box.height/2,r:box.width*.42};
  const contact=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
  const read=()=>page.evaluate(()=>campQA.read());
  await page.waitForTimeout(1600);
  await page.evaluate(()=>campQA.phase('parked'));await page.waitForTimeout(3000);
  const trace=await browser.newBrowserCDPSession();
  const traced=new Promise(resolve=>trace.once('Tracing.tracingComplete',resolve));
  await trace.send('Tracing.start',{categories:'toplevel,blink.user_timing,devtools.timeline,cc,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.frame,skia,disabled-by-default-skia,disabled-by-default-skia.gpu,disabled-by-default-blink.graphics',transferMode:'ReturnAsStream',options:'record-as-much-as-possible'});
  let previous=plan.start,travel=0;
  for(const [leg,target] of plan.route.entries()){
   await page.evaluate(leg=>campQA.phase('leg'+leg),leg);
   await contact('touchStart',j.x,j.y);
   let ok=false;
   try{
    for(let tries=0;tries<160;tries++){
     const p=await read(),err=dist(p,target);assert.ok(p.dry&&!p.indoors,JSON.stringify(p));
     travel+=dist(p,previous);assert.ok(dist(p,previous)<105,JSON.stringify({p,previous}));previous=p;
     if(err<16){ok=true;break;}
     const a=Math.min(.95,Math.max(.32,err/47));
     await contact('touchMove',j.x+(target.x-p.x)/err*j.r*a,j.y+(target.y-p.y)/err*j.r*a);
     await page.waitForTimeout(40);
    }
   }finally{await contact('touchEnd');}
   assert.ok(ok,JSON.stringify({leg,target,previous,plan}));

  }
  const samples=await page.evaluate(()=>campQA.clockDone());
  await trace.send('Tracing.end');const {stream,dataLossOccurred}=await traced;
  assert.ok(stream);assert.ok(!dataLossOccurred,'Tracing buffer must not lose events');
  const f=fs.openSync(path.join(out,width+'-trace.json'),'w');
  try{
   while(true){const chunk=await trace.send('IO.read',{handle:stream,size:1<<20});fs.writeSync(f,chunk.base64Encoded?Buffer.from(chunk.data,'base64'):chunk.data);if(chunk.eof)break;}
  }finally{fs.closeSync(f);await trace.send('IO.close',{handle:stream});await trace.detach();}

  assert.ok(samples.filter(x=>x[0]==='parked').length>=12&&samples.filter(x=>x[0]!=='parked'&&x[11]>.2).length>=70);
  const result={width,height,pass,travel,dpr,samples};
  if(out)fs.writeFileSync(path.join(out,width+'-pass'+pass+'.json'),JSON.stringify(result));
  assert.ok(travel>370);
  const tap=async name=>{const pos=await page.evaluate(k=>campQA.tap(k),name);assert.ok(pos?.every(Number.isFinite));assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game');await page.touchscreen.tap(...pos);};
  await tap('entry');
  await page.waitForFunction(()=>campQA.read().indoors==='ship',undefined,{timeout:9000});assert.equal((await read()).who,'haigen');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await read()).indoors,'ship');await page.waitForFunction(()=>campQA.tap('exit'));
  await tap('exit');const back=await read();assert.ok(back.dry&&!back.indoors);
  assert.deepEqual(errors,[]);console.log('PASS',width,height,'pass',pass,'continuous dry touch walk',Math.round(travel),'world units',plan.route.length,'legs; real wreck stairs, reload, dry return');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
