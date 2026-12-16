'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8918/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const {createHash}=require('node:crypto');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
const dpr=2; const only=process.env.REBIRTH_LAYOUT;

const want='c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5';
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const trials=[[844,390,1,'clear'],[1024,768,1,'rain']];
 try{for(const [width,height,pass,variant='control'] of trials.filter(([width])=>!only||Number(only)===width)){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:dpr});
  await page.addInitScript(seed=>{
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  },0x41628a+pass);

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
     k.rows.push([k.phase,now,frameGap,dt,stepUpdate,stepRender,performance.now()-frameStart,state.x,state.y,cam.x,cam.y,Math.hypot(joy.x,joy.y),k.parts&&k.parts.length===17?k.parts.slice():null,k.calls,!!k.inDraw,state.weather?.mode,state.weather?.rain]);
     k.inDraw=false;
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
   const narrow=(find,name,before=false)=>{
    const a=observed.indexOf('function draw(){'),b=observed.indexOf('const darkness=nightStrength();if(darkness>.005)',a);
    assert.ok(a>0&&b>a);
    const scope=observed.slice(a,b);assert.equal(scope.split(find).length,2,'non-unique draw-only mark: '+find);
    const cue='window.touchClock?.cue('+JSON.stringify(name)+');';
    observed=observed.slice(0,a)+scope.replace(find,before?cue+find:find+cue)+observed.slice(b);
   };
   narrow('drawExpandedTerrain(nightMix);','fen floor');
   narrow('drawFenDetail(nightMix);','biome floor');
   narrow('overhaulBiomeFloor(nightMix);','other floor');
   narrow('drawEmberGround();ctx.save();','land landmarks');
   narrow('sacredGrovePath();path();drawSaltwickGround();','paths & world ground',true);
   narrow('drawCampDecor();drawDigPatches();','camp decor & dig',true);
   const water='drawCampDecor();drawDigPatches();lakeShape();';
   add(water,'drawCampDecor();drawDigPatches();'+tag(2)+'lakeShape();');
   add('ctx.fill();drawLakeBank(zoom);drawLakeDepthWash(zoom);','ctx.fill();'+tag(3)+'drawLakeBank(zoom);'+tag(4)+'drawLakeDepthWash(zoom);'+tag(5));
   add('drawRebirthLakeGlaze(zoom);drawRebirthRushReflections(zoom,nightMix);','drawRebirthLakeGlaze(zoom);'+tag(6)+'drawRebirthRushReflections(zoom,nightMix);'+tag(7));
   add('drawMountainRiver(nightMix);','drawMountainRiver(nightMix);'+tag(8));
   const fishPaint='drawLakeFish();\nif(lakeWaterVisible){drawFishNursery();drawLakeSurfaceLight();ctx.restore();}';
   add(fishPaint,tag(9)+'drawLakeFish();'+tag(10)+'\nif(lakeWaterVisible){drawFishNursery();drawLakeSurfaceLight();ctx.restore();}'+tag(11));
   narrow('drawRebirthInletReflections(zoom);','inlet reflections',true);
   narrow('drawTwilightLakeAir(zoom);','twilight air',true);
   narrow('drawGreatLakeWildlife(zoom);','lake wildlife sprites',true);
   narrow('drawLilyBeds(zoom);','lily pads',true);
   narrow('drawFishingFloat();','fishing float',true);
   narrow('drawLakeHabitat();','lake habitat',true);
   const habitatA=observed.indexOf('function drawLakeHabitat(){'),habitatB=observed.indexOf('// V274: permanent',habitatA);
   assert.ok(habitatA>0&&habitatB>habitatA);
   const habitat=observed.slice(habitatA,habitatB);
   const marked=(original,phrase,name)=>{assert.equal(original.split(phrase).length,2,phrase);return original.replace(phrase,phrase+'window.touchClock?.cue('+JSON.stringify(name)+');');};
   let detail=marked(habitat,'function drawLakeHabitat(){','habitat island');
   detail=marked(detail,'   if(lily){','habitat colony lily accents');
   detail=marked(detail,'    const stalks=3+n%3;','habitat colony stalks');
   detail=marked(detail,' const moving=re&&!haigenReducedMotion?.matches;','habitat animated fringe');
   add(habitat,detail);

   narrow('drawFrogNursery();','frog nursery',true);
   narrow('drawPondMist(nightMix);','pond mist',true);
   add('drawOspreyFamily();\nif(Math.abs(lakeDepthPoint.x-cam.x)',tag(12)+'drawOspreyFamily();\nif(Math.abs(lakeDepthPoint.x-cam.x)');
   const prep='const visible=sceneryInView(cam.x,cam.y,';
   add(prep,tag(13)+prep);
   const depth='drawables.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());if(meadow)';
   add(depth,tag(14)+'drawables.sort((a,b)=>a.y-b.y);'+tag(15)+'drawables.forEach(o=>o.draw());'+tag(16)+'if(meadow)');
   await r.fulfill({response,body:observed.replace(mark,`
    const renderCountMethods=['fill','stroke','fillRect','strokeRect','clip','drawImage','beginPath','ellipse'];
    let probeOld=null;
    function countOriginalRender(){
     if(probeOld)return;
     probeOld=new Map();
     for(const key of renderCountMethods){
      const f=ctx[key];probeOld.set(key,f);
      ctx[key]=function(...args){
       const k=window.touchClock;
       if(k?.inDraw&&k.active&&this===ctx){
        const bucket=k.calls[k.key]||(k.calls[k.key]=Object.create(null));
        bucket[key]=(bucket[key]||0)+1;
       }
       return Reflect.apply(f,this,args);
      };
     }
    }
    window.campQA={
     ready(){return !!nannyChairArt.naturalWidth&&!!grandArt.rest.naturalWidth&&!!grandparents.sites&&!!landingWreck.naturalWidth;},
     place(mode){
      const p={x:cottage.x+90,y:cottage.y+150};if(!autoStand(p.x,p.y))throw Error('Camp start blocked');
      Object.assign(state,{...p,autonomy:false,resting:false,daytime:55});state.weather.mode=mode;state.weather.rain=mode==="rain"?1:0;focusGameSiblingCamera(state);
      return p;
     },
     phase(key){
      if(!window.touchClock?.active){
       countOriginalRender();
       window.touchClock={active:true,phase:key,rows:[],elapsedUpdate:0,elapsedRender:0,parts:null,
        tag(i){if(!this.active)return;if(i===0){this.parts=[];this.inDraw=true;this.calls=Object.create(null);}this.key=String(i);this.parts[i]=performance.now();},
        cue(key){if(this.active&&this.inDraw)this.key=key;}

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
  await ready();await page.evaluate(mode=>campQA.place(mode),variant);
  const plan=await page.evaluate(()=>campQA.route());assert.ok(dist(plan.start,plan.end)>370&&plan.route.length>=2,JSON.stringify(plan));
  const cdp=await page.context().newCDPSession(page),box=await page.locator('#joy').boundingBox();
  const j={x:box.x+box.width/2,y:box.y+box.height/2,r:box.width*.42};
  const contact=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
  const read=()=>page.evaluate(()=>campQA.read());
  await page.waitForTimeout(1600);
  await page.evaluate(()=>campQA.phase('parked'));await page.waitForTimeout(3000);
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
  assert.ok(samples.filter(x=>x[0]==='parked').length>=12&&samples.filter(x=>x[0]!=='parked'&&x[11]>.2).length>=70);
  const result={width,height,pass,variant,travel,dpr,samples};
  if(out)fs.writeFileSync(path.join(out,width+'-pass'+pass+'-'+variant+'.json'),JSON.stringify(result));
  assert.ok(travel>370);
  const tap=async name=>{const pos=await page.evaluate(k=>campQA.tap(k),name);assert.ok(pos?.every(Number.isFinite));assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game');await page.touchscreen.tap(...pos);};
  await tap('entry');
  await page.waitForFunction(()=>campQA.read().indoors==='ship',undefined,{timeout:9000});assert.equal((await read()).who,'haigen');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await read()).indoors,'ship');await page.waitForFunction(()=>campQA.tap('exit'));
  await tap('exit');const back=await read();assert.ok(back.dry&&!back.indoors);
  assert.deepEqual(errors,[]);console.log('PASS',width,height,'pass',pass,variant,'continuous dry touch walk',Math.round(travel),'world units',plan.route.length,'legs; real wreck stairs, reload, dry return');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
