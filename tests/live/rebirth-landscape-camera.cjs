'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8918/haigen.html');assert.equal(url.hostname,'127.0.0.1');
const out=process.env.REBIRTH_QA_OUT;if(out)fs.mkdirSync(out,{recursive:true});
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of (process.env.REBIRTH_FRAMING_ONLY?[[844,390],[667,375]]:[[844,390],[667,375],[390,844],[1024,768]])){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   const observed=source.replace('const rebirthWoodlandMode=', 'let rebirthWoodlandMode=')
    .replace('function drawGrand(id){','function drawGrand(id){window.qaGrandPose?.(id,grandparents.runtime[id].pose);')
    .replace('function drawGrandFurniture(id,p,kind){','function drawGrandFurniture(id,p,kind){window.qaGrandFurniture?.(id,p,kind);');
   await r.fulfill({response,body:observed.replace(mark,`
    window.campQA={
     ready(){return !!nannyChairArt.naturalWidth&&!!grandArt.rest.naturalWidth&&!!grandparents.sites&&!!landingWreck.naturalWidth;},
     place(){
      const p={x:cottage.x+90,y:cottage.y+150};if(!autoStand(p.x,p.y))throw Error('Camp start blocked');
      Object.assign(state,{...p,autonomy:false,resting:false,daytime:55});focusGameSiblingCamera(state);
      return p;
     },
     stools(built){
      const sites=grandparents.sites,n=grandBook.actors.nanny,k=grandBook.actors.kev;
      const rN=grandparents.runtime.nanny,rK=grandparents.runtime.kev;
      grandBook.chair=built;grandBook.chairAt={...sites.nannySeat};
      Object.assign(n,sites.nannySeat);Object.assign(k,sites.kevSeat);rN.pose=rK.pose='sit';
      const drawAt=(mode)=>{
       const old=rebirthWoodlandMode;rebirthWoodlandMode=mode;
       const sequence=[],blits=[],fn=ctx.drawImage;
       window.qaGrandFurniture=(id,p,kind)=>sequence.push([id,kind,p.x,p.y]);
       window.qaGrandPose=(id,pose)=>sequence.push([id,pose]);
       ctx.drawImage=function(source,...args){
        const variant=[...rebirthStoolCanvases].find(([,c])=>source===c)?.[0];
        if(variant)blits.push([variant,...args]);
        if(source===nannyChairArt)blits.push(['chair',...args]);
        return fn.call(this,source,...args);
       };
       try{draw();}finally{window.qaGrandFurniture=window.qaGrandPose=null;ctx.drawImage=fn;rebirthWoodlandMode=old;}
       return {sequence,blits};
      };
      return {old:drawAt(false),rebirth:drawAt(true),pos:{nanny:[n.x,n.y],kev:[k.x,k.y]},built:grandBook.chair};
     },
     frameStart(who,enabled){
      rebirthWoodlandMode=enabled;controlledSibling=who;
      const p={x:cottage.x+90,y:cottage.y+150},a=who==='inca'?incaActor:state;
      Object.assign(a,p);if(who==='inca'){a.ready=true;a.room=null;}
      state.autonomy=false;state.resting=false;state.daytime=55;
      focusGameSiblingCamera(a);return this.frameRead();
     },
     frameRead(){
      const a=controlledSibling==='inca'?incaActor:state;
      const root=gameCanvas.getBoundingClientRect(),stick=$('joy').getBoundingClientRect(),z=worldZoom();
      const feet=root.top+(H/2+(a.y-cam.y)*z)*root.height/H;
      const x=root.left+(W/2+(a.x-cam.x)*z)*root.width/W;
      const overlaps=(node)=>{if(!node||node.style.visibility!=='visible')return false;const b=node.getBoundingClientRect();return feet>=b.top&&feet-64*z<=b.bottom&&x+12>=b.left&&x-12<=b.right;};
      return {feet,x,gap:stick.top-feet,stick:[stick.left,stick.top,stick.width,stick.height],
       pos:[a.x,a.y],speech:[overlaps($('haigenSpeech')),overlaps($('incaSpeech'))],
       lift:rebirthLandscapeLift(a,z,Math.min(48,H*.07)/z),cam:[cam.x,cam.y],detached:cameraDetached};
     },
     frameSettled(){
      const a=controlledSibling==='inca'?incaActor:state,z=Math.max(.01,worldZoom());
      const bandX=Math.min(64,W*.08)/z,bandY=Math.min(48,H*.07)/z;
      const portraitLift=presentationPortraitFraming()?Math.min(110,H*.075)/z:0;
      const focusY=a.y-portraitLift+rebirthLandscapeLift(a,z,bandY);
      return !cameraDetached&&Math.abs(cam.x-a.x)<=bandX+.35&&Math.abs(cam.y-focusY)<=bandY+.35;
     },
     frameSpeech(){
      if(controlledSibling==='inca'){
       state.incaMind.thought='I want to see what lies beyond here.';
       incaSpeechLast='';incaSpeechRepeat=0;updateIncaSpeech();
      }else{
       const previous=state.autonomy;state.autonomy=true;
       autoBubble='I should follow the trail down to the wreck and look around.';
       autoBubbleTimer=5000;
       try{updateHaigenSpeech();}finally{state.autonomy=previous;}
      }
      const id=controlledSibling==='inca'?'incaSpeech':'haigenSpeech',el=$(id);
      return {visibility:el?.style.visibility||null,actorOverlap:this.frameRead().speech[controlledSibling==='inca'?1:0]};
     },
     frameReset(){rebirthWoodlandMode=true;controlledSibling='haigen';},
     markers(kind,active){
      const p=kind==='coop'?coopPlot:jettyPlot;
      const offsets=[[146,0],[-146,0],[140,50],[140,-50],[-140,50],[-140,-50],[126,80],[126,-80],[-126,80],[-126,-80]];
      const proximity=offsets.map(([x,y])=>({x:p.x+x,y:p.y+y})).find(q=>autoStand(q.x,q.y));
      if(!proximity)throw Error('No dry spot near '+kind);
      const old=rebirthWoodlandMode;
      Object.assign(state,{...proximity,autonomy:false,resting:false,daytime:55});
      focusGameSiblingCamera(state);
      cameraLastPanAt=performance.now();
      // NPCs can start a project before this check runs. Sample both labels
      // explicitly without running a simulation tick or touching saved work.
      const project=state.lifeProject;
      try{
       state.lifeProject=active?{kind}:null;
       return [false,true].map(mode=>{
        rebirthWoodlandMode=mode;worldActionPrompt=null;
        ctx.save();
        try{
         ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,160,126);ctx.translate(80-p.x,62-p.y);
         drawHomesteadPlotGround(p);
        }finally{ctx.restore();}
        const rgba=ctx.getImageData(0,0,160,126).data;let occupied=0;
        for(let i=3;i<rgba.length;i+=4)if(rgba[i]>24)occupied++;
        const alpha=rgba[(62*160+80)*4+3];
        return {alpha,occupied,offer:worldActionPrompt?.text};
       });
      }finally{state.lifeProject=project;rebirthWoodlandMode=old;draw();}
     },
     markerTap(kind){
      const p=kind==='coop'?coopPlot:jettyPlot,r=gameCanvas.getBoundingClientRect(),z=worldZoom();
      return [r.left+(W/2+(p.x-cam.x)*z)*r.width/W,r.top+(H/2+(p.y-cam.y)*z)*r.height/H];
     },
     budget(){return ['wood','woodStored','twigs','stone','coopTier','jettyBuilt','raftBuilt'].map(k=>state[k]);},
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
  const ready=async()=>{
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&campQA?.ready(),undefined,{timeout:65000});
   // The opening overlay can still own taps during its fade, including on a save reload.
   await page.locator('#woodlandOpening').waitFor({state:'hidden',timeout:12000});
  };
  await ready();
  const landscape=width>height&&width<=960&&height<=480;
  for(const who of ['haigen','inca']){
   const samples=[];
   for(const mode of [false,true]){
    await page.evaluate(([a,b])=>campQA.frameStart(a,b),[who,mode]);
    if(landscape&&mode)await page.waitForFunction(()=>campQA.frameRead().gap>=8,undefined,{timeout:5000});
    // Wait on real camera convergence, not a wall-clock sleep during cold art decode.
    await page.waitForFunction(()=>campQA.frameSettled(),undefined,{timeout:15000});
    const f=await page.evaluate(()=>campQA.frameRead());samples.push(f);
    if(landscape&&mode){
     const speech=await page.evaluate(()=>campQA.frameSpeech());
     assert.deepEqual(speech,{visibility:'visible',actorOverlap:false});
     console.log('PASS visible thought clears its speaker',width,height,who);
    }
    if(out&&landscape)await page.screenshot({path:path.join(out,width+'x'+height+'-'+who+'-'+(mode?'rebirth':'classic')+'.png')});
   }
   const [base,rb]=samples;
   assert.deepEqual(rb.stick,base.stick);assert.deepEqual(rb.pos,base.pos);
   if(landscape){assert.ok(rb.gap>=8&&rb.feet<base.feet-12,JSON.stringify(samples));assert.ok(!rb.speech.some(Boolean),JSON.stringify(rb));}
   else assert.ok(Math.abs(rb.feet-base.feet)<1.5&&rb.lift===0,JSON.stringify(samples));
   console.log('PASS camera-only clearance',width,height,who,base.gap.toFixed(1),rb.gap.toFixed(1),JSON.stringify(rb.speech));
  }
  await page.evaluate(()=>campQA.frameReset());
  if(width===667||process.env.REBIRTH_FRAMING_ONLY){assert.deepEqual(errors,[]);await page.close();continue;}
  for(const [kind,title] of [['coop','Chicken Coop'],['jetty','Fishing Jetty']]){
   for(const active of [false,true]){
    const [classic,rebirth]=await page.evaluate(([k,a])=>campQA.markers(k,a),[kind,active]);
    assert.equal(classic.alpha,255);assert.equal(rebirth.alpha,0);assert.ok(rebirth.occupied>90&&rebirth.occupied<classic.occupied/3);
    assert.equal(rebirth.offer,active?'Work site: '+title:title+' · Build');
    assert.equal(classic.offer,rebirth.offer);
    console.log('PASS unchanged plot prompt',width,height,kind,active?'active project':'available build',classic.occupied,rebirth.occupied);
   }
   const budget=await page.evaluate(()=>campQA.budget());
   const target=await page.evaluate(k=>campQA.markerTap(k),kind);
   assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,target),'game');
   await page.touchscreen.tap(...target);
   await page.locator('#modalBody h2').getByText(title,{exact:true}).waitFor({state:'visible',timeout:5500});
   assert.deepEqual(await page.evaluate(()=>campQA.budget()),budget);
   await page.locator('#closeBtn').tap();
   console.log('PASS unchanged touch target & budget',width,height,kind);
  }
  await page.evaluate(()=>campQA.place());
  const snap=async(t)=>{if(out)await page.screenshot({path:path.join(out,width+'x'+height+'-'+t+'.png')});};
  const proof=(p,built)=>{
   assert.deepEqual(p.old.sequence,p.rebirth.sequence);
   const {sequence,blits}=p.rebirth;
   for(const id of ['kev','nanny']){
    const kind=id==='nanny'&&built?'chair':'stool',i=sequence.findIndex(v=>v[0]===id&&v[1]===kind),j=sequence.findIndex(v=>v[0]===id&&v[1]==='sit');
    assert.ok(i>=0&&j>i,JSON.stringify(sequence));
    assert.deepEqual(sequence[i].slice(2),p.pos[id]);
    if(kind==='stool')assert.ok(blits.some(v=>v[0]===id&&v[1]===-37&&v[2]===-49),JSON.stringify(blits));
   }
   assert.equal(blits.some(v=>v[0]==='chair'),built);
   assert.equal(p.old.blits.some(v=>v[0]==='nanny'||v[0]==='kev'),false);
   assert.equal(blits.some(v=>v[0]==='nanny'),!built);
  };
  proof(await page.evaluate(()=>campQA.stools(false)),false);await snap('camp-stools');
  proof(await page.evaluate(()=>campQA.stools(true)),true);await snap('camp-built-chair');
  const plan=await page.evaluate(()=>campQA.route());assert.ok(dist(plan.start,plan.end)>370&&plan.route.length>=2,JSON.stringify(plan));
  const cdp=await page.context().newCDPSession(page),box=await page.locator('#joy').boundingBox();
  const j={x:box.x+box.width/2,y:box.y+box.height/2,r:box.width*.42};
  const contact=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
  const read=()=>page.evaluate(()=>campQA.read());
  let previous=plan.start,travel=0;
  for(const [leg,target] of plan.route.entries()){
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
   if(leg===Math.floor(plan.route.length/2))await snap('woodland-trail');
  }
  assert.ok(travel>370);await snap('wreck-approach');
  const tap=async name=>{const pos=await page.evaluate(k=>campQA.tap(k),name);assert.ok(pos?.every(Number.isFinite));assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,pos),'game');await page.touchscreen.tap(...pos);};
  await tap('entry');
  await page.waitForFunction(()=>campQA.read().indoors==='ship',undefined,{timeout:9000});assert.equal((await read()).who,'haigen');await snap('wreck-inside');
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal((await read()).indoors,'ship');await page.waitForFunction(()=>campQA.tap('exit'));
  await tap('exit');const back=await read();assert.ok(back.dry&&!back.indoors);await snap('wreck-return');
  assert.deepEqual(errors,[]);console.log('PASS',width,height,'furniture anchors and sit order; continuous dry touch walk',Math.round(travel),'world units',plan.route.length,'legs; real wreck stairs, reload, dry return');
  await page.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
