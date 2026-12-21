'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const route=[{x:1230,y:1482},{x:1060,y:1312},{x:890,y:1142},{x:788,y:1006},{x:960,y:821}];
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),capture=process.env.PAD_OUT;
const old=process.env.EXPECT_LEGACY_RECONNECT==='1';
const baseline=process.env.EXPECT_COUCH_BASELINE==='1';
const inspectTracks=process.env.CHECK_LANDING_TRACKS==='1';
const checkPadSound=process.env.CHECK_PAD_SOUND==='1';
(async()=>{
 const layouts=process.env.PAD_LAYOUT
  ?[process.env.PAD_LAYOUT.split('x').map(Number)]
  :[[844,390],[1920,1080]];
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of layouts){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.addInitScript(()=>{
   const pad={id:'Standard fixture',mapping:'standard',index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false,touched:false}))};
   navigator.getGamepads=()=>pad.connected?[pad]:[];
   window.pads={
    axes(x,y){pad.axes[0]=x;pad.axes[1]=y;},
    chartStick(y){pad.axes[3]=y;},
    button(i,down){pad.buttons[i]={value:down?1:0,pressed:down,touched:down};},
    connection(on,event=true){pad.connected=on;if(event)window.dispatchEvent(new Event(on?'gamepadconnected':'gamepaddisconnected'));},
    neutral(){this.axes(0,0);this.chartStick(0);for(let i=0;i<17;i++)this.button(i,false);},
   };
  });
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  if(checkPadSound||(inspectTracks&&width>=1200)){
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),source=await response.text(),tag=' window.__v127Bridge={';
    assert.equal(source.split(tag).length,2);
    // Read Amy's real walking position and request paths, without changing save or world state.
    await r.fulfill({response,body:source.replace(tag,`
     window.soundQA=()=>({mode:soundMode,context:soundCtx?.state??'unset',scheduled:soundTimer!==null});
     window.tracksQA={
      sample:()=>({x:state.x,y:state.y,amy:{x:amyActor.x,y:amyActor.y,ready:amyActor.ready},met:state.familyAmyMeet?.haigen===true,
       inReach:amyIntroductionAvailable(36)||amyFollowUpAvailable(26),stage:state.story.stage}),
      path:goal=>awakeningRoute(goal,22)
     };
    `+tag)});
   });
  }
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  const ready=async(requireAmy=false)=>{
   await p.waitForFunction(amy=>window.__haigenWorldReady&&window.__v127UIReady&&
    window.__v127Bridge?.snapshot()&&(!amy||window.tracksQA?.sample().amy.ready),requireAmy,{timeout:75000});
   await p.locator('#woodlandOpening').waitFor({state:'hidden',timeout:12000});
  };
  await ready();
  const snap=()=>p.evaluate(()=>{const {x,y,scene,equipped}=window.__v127Bridge.snapshot();return{x,y,scene,equipped};});
  const neutral=()=>p.evaluate(()=>pads.neutral());
  const axes=(x,y)=>p.evaluate(([x,y])=>pads.axes(x,y),[x,y]);
  const set=(i,f)=>p.evaluate(([i,f])=>pads.button(i,f),[i,f]);
  const press=async i=>{await set(i,true);await p.waitForTimeout(140);await set(i,false);await p.waitForTimeout(110);};
  const map=p.locator('#worldMap');const shown=()=>map.isVisible();
  const focus=()=>p.locator('#modalBody .pad-choice').first().getAttribute('id');
  await press(2); // The game grants manual control with the world action.
  if(await p.locator('#overlay.open').count())await press(1);
  await p.waitForTimeout(160);
  const start=await snap();
  const metrics=()=>p.evaluate(()=>{
   const size=sel=>parseFloat(getComputedStyle(document.querySelector(sel)).fontSize);
   const inside=(parent,child)=>{
    const outer=document.querySelector(parent).getBoundingClientRect(),inner=document.querySelector(child).getBoundingClientRect();
    return inner.width>0&&inner.height>0&&inner.x>=outer.x-.5&&inner.right<=outer.right+.5&&inner.y>=outer.y-.5&&inner.bottom<=outer.bottom+.5;
   };
   const spacing=['.v127-sibling-hud','.v127-period','#interactBtn','#useBtn','.hotbar'].map(sel=>document.querySelector(sel).getBoundingClientRect());
   const overlap=(a,b)=>a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom;
   return {verb:size('#interactBtn .action-verb'),key:size('#interactBtn kbd'),health:size('.v127-sibling-hud .v127-life span'),day:size('#v127Day'),tool:size('.hotbar .slot.selected small'),
    keyFits:inside('#interactBtn','#interactBtn kbd'),verbFits:inside('#interactBtn','#interactBtn .action-verb'),collisions:spacing.flatMap((a,i)=>spacing.slice(i+1).flatMap((b,j)=>overlap(a,b)?[[i,i+j+1]]:[]))};
  });
  const padHud=await metrics();
  const big=width>=1200&&!old&&!baseline;
  assert.deepEqual([padHud.verb,padHud.key,padHud.health,padHud.day,padHud.tool],big?[21,16,15,20,16]:[12,9,10,15,9]);
  assert.ok(padHud.keyFits&&padHud.verbFits&&!padHud.collisions.length,JSON.stringify(padHud));
  await press(9);await map.waitFor({state:'visible'});
  assert.equal(await focus(),'mapReturnBtn');
  if(checkPadSound){
   const sound=p.locator('#mapSoundMode'), read=()=>p.evaluate(()=>soundQA());
   assert.deepEqual(await read(),{mode:0,context:'unset',scheduled:false},'no audio before an explicit sound choice');
   const baselineSound=process.env.EXPECT_NO_PAD_SOUND==='1';
   if(baselineSound){assert.equal(await sound.count(),0);console.log('Baseline reproduced: the controller map has no sound control.');continue;}
   // This fixture cannot provide native gamepad user activation. Use one trusted,
   // otherwise unbound key in this disposable context to unlock real Web Audio.
   await p.keyboard.press('BracketRight');
   assert.equal(await p.evaluate(()=>navigator.userActivation.hasBeenActive),true);
   await press(13);await press(13);await press(13);
   assert.equal(await focus(),'mapSoundMode');
   assert.equal(await sound.innerText(),'Sound: Off');
   const afterFocus=await snap();
   await set(0,true);
   await p.waitForFunction(()=>soundQA().context==='running'&&soundQA().scheduled);
   await p.waitForTimeout(340);
   assert.equal((await read()).mode,1,'held A changes only one setting');
   assert.equal(await sound.innerText(),'Sound: Ambience');
   await set(0,false);await p.waitForTimeout(100);
   await press(0);assert.equal((await read()).mode,2);
   assert.equal(await sound.innerText(),'Sound: Music + ambience');
   if(capture)await p.screenshot({path:capture+'/controller-sound-'+width+'.png'});
   await press(1);assert.equal(await shown(),false);
   assert.deepEqual(await read(),{mode:2,context:'running',scheduled:true});
   await press(9);assert.equal(await focus(),'mapReturnBtn');
   await press(13);await press(13);await press(13);
   assert.equal(await sound.innerText(),'Sound: Music + ambience');
   await press(0);await p.waitForFunction(()=>soundQA().context==='suspended');
   assert.deepEqual(await read(),{mode:0,context:'suspended',scheduled:false});
   assert.equal(await sound.innerText(),'Sound: Off');
   await p.evaluate(()=>pads.connection(false));await p.waitForFunction(()=>document.getElementById('controllerIndicator').hidden);
   assert.equal(await sound.isVisible(),false,'touch map keeps its usual layout without a connected pad');
   await p.evaluate(()=>pads.connection(true));await p.waitForFunction(()=>!document.getElementById('controllerIndicator').hidden);
   await press(1);assert.equal(await shown(),false);
   assert.ok(d(afterFocus,await snap())<2,'changing sound did not move Haigen');
   await press(9);assert.equal(await focus(),'mapReturnBtn');
   console.log('Sound controls passed at '+width+'×'+height+' with emulated pad and real Web Audio.');
  }
  const mapText=await p.locator('#mapReturnBtn').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  assert.equal(mapText>=18,big);
  await press(13);assert.equal(await focus(),'mapEmberView');
  await press(12);assert.equal(await focus(),'mapReturnBtn');
  const scale=()=>map.evaluate(el=>{const m=getComputedStyle(el).transform;return m==='none'?1:new DOMMatrix(m).a;});
  const stick=y=>p.evaluate(y=>pads.chartStick(y),y);
  if(!old&&!baseline){
   const chartFrame=p.locator('.chart-map-frame'),frame=await chartFrame.boundingBox();
   const mapCheck=()=>map.evaluate(el=>({
    zoom:new DOMMatrix(getComputedStyle(el).transform).a,frame:el.parentElement.getBoundingClientRect().toJSON(),
    overflow:getComputedStyle(el.parentElement).overflow
   }));
   assert.equal(await p.locator('#chartPadHelp').isVisible(),true);
   assert.equal(await scale(),1);
   await stick(-.19);await p.waitForTimeout(210);assert.equal(await scale(),1,'right-stick drift is ignored');
   await stick(-1);await p.waitForFunction(()=>{const t=getComputedStyle(document.getElementById('worldMap')).transform;return t!=='none'&&new DOMMatrix(t).a===2.5;});
   await stick(0);
   const zoomed=await mapCheck();
   assert.equal(zoomed.overflow,'hidden');
   for(const k of ['x','y','width','height'])assert.ok(Math.abs(zoomed.frame[k]-frame[k])<.51,'zoom does not resize the panel');
   assert.equal(await focus(),'mapReturnBtn');
   if(capture)await p.screenshot({path:capture+'/zoom-'+width+'.png'});
   await stick(1);await p.waitForFunction(()=>getComputedStyle(document.getElementById('worldMap')).transform==='none');
   await stick(0);
   assert.equal(await scale(),1);
  }
  if(capture)await p.screenshot({path:capture+'/map-'+width+'.png'});
  await press(0);assert.equal(await shown(),false,'A confirms the return button');
  await press(9);await map.waitFor({state:'visible'});
  if(!old&&!baseline){
   await stick(-1);await p.waitForFunction(()=>{const t=getComputedStyle(document.getElementById('worldMap')).transform;return t!=='none'&&new DOMMatrix(t).a>1.2;});
   await stick(0);
   await press(1);assert.equal(await shown(),false,'B closes the zoomed map');
   await press(9);await map.waitFor({state:'visible'});assert.equal(await scale(),1,'a new chart starts at overview');
  }
  await press(1);assert.equal(await shown(),false,'B closes the chart');
  if(!old&&!baseline){
   const journal=p.locator('#discoveryJournal'),panel=p.locator('#overlay .modal');
   const scroll=()=>panel.evaluate(el=>el.scrollTop);
   const readAt=()=>journal.getByRole('heading',{name:'The Discovery Journal'}).evaluate(el=>el.getBoundingClientRect().top);
   if(process.env.EXPECT_NO_PAD_JOURNAL==='1'){
    await press(3);
    assert.equal(await p.getByRole('heading',{name:/Discovery Journal/}).isVisible(),false);
    console.log('Baseline reproduced: standard Y does not open the Discovery Journal.');continue;
   }
   await press(3);await journal.waitFor({state:'visible'});
   assert.equal(await scroll(),0,'journal opens at the story, not at the diary button');
   assert.ok(await p.locator('#journalPadHelp').isVisible());
   if(big)assert.ok(await journal.locator('p:not(#journalPadHelp)').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize))>=19);
   const titleY=await readAt();if(capture)await p.screenshot({path:capture+'/journal-'+width+'.png'});
   await press(0);assert.equal(await scroll(),0,'A cannot accidentally activate the diary control');
   await set(13,true);await p.waitForFunction(()=>document.querySelector('#overlay .modal').scrollTop>=120);await set(13,false);
   assert.ok(await readAt()<titleY-100);
   await set(12,true);await p.waitForFunction(()=>document.querySelector('#overlay .modal').scrollTop===0);await set(12,false);
   await set(3,true);await journal.waitFor({state:'hidden'});
   await p.waitForTimeout(210);assert.equal(await journal.isVisible(),false,'held Y cannot reopen the journal');
   await set(3,false);await p.waitForTimeout(130);
   await press(3);assert.equal(await scroll(),0);
   await press(1);assert.equal(await journal.isVisible(),false,'B returns to the world');
   await press(9);await map.waitFor({state:'visible'});
   await press(3);assert.ok(await map.isVisible(),'Y leaves another panel intact');
   await press(1);
   await p.evaluate(()=>{pads.connection(false);pads.button(3,true);});await p.waitForTimeout(160);
   await p.evaluate(()=>pads.connection(true));await p.waitForTimeout(210);
   assert.equal(await journal.isVisible(),false,'held Y on reconnect is ignored');
   await set(3,false);await p.waitForTimeout(140);
   await press(3);await journal.waitFor({state:'visible'});
   await press(1);
  }
  const afterMap=await snap();
  assert.ok(d(afterMap,start)<2,JSON.stringify({mapMoved:{start,afterMap}}));
  // Follow the first known dry route leg, then unplug while the left stick is still held.
  const leg=route[0],length=d(afterMap,leg);
  assert.ok(length>30,'starting stretch must leave room to verify movement');
  await axes(.91*(leg.x-afterMap.x)/length,.91*(leg.y-afterMap.y)/length);
  const moved=await p.waitForFunction(from=>{
   const {x,y,scene}=window.__v127Bridge.snapshot();
   const distance=Math.hypot(x-from.x,y-from.y);
   return scene===from.scene&&distance>=8?distance:0;
  },afterMap,{timeout:2500}).then(handle=>handle.jsonValue());
  await p.evaluate(()=>pads.connection(false));
  await p.waitForTimeout(220);const unplugged=await snap();
  await p.waitForTimeout(220);
  const drift=d(unplugged,await snap());
  assert.ok(drift<1,'disconnect does not leave the stick moving: '+drift.toFixed(2)+' units');
  const noPadHud=await metrics();
  assert.equal(noPadHud.verb,12,'unplug restores the standard HUD');
  console.log('Disconnect while moving: '+moved.toFixed(2)+' units before unplug, '+drift.toFixed(2)+' after settling.');
  await p.evaluate(()=>{pads.button(9,true);pads.button(4,true);pads.connection(true);});
  await p.waitForTimeout(320);
  const reconnected=await shown(),afterReconnect=await snap();
  if(old)assert.equal(reconnected,true,'legacy must reproduce the stale held Start command');
  else{
   assert.equal(reconnected,false,'reconnect must not activate an already held button');
   assert.ok(d(unplugged,afterReconnect)<1&&afterReconnect.equipped===unplugged.equipped,'held stick/bumper is ignored across reconnect');
  }
  await neutral();await p.waitForTimeout(130);
  if(reconnected)await press(1);
  // Without a synthetic browser event, a polled disappearance is also acknowledged.
  if(!old){
   await p.evaluate(()=>pads.connection(false,false));await p.waitForTimeout(210);
   const resting=await snap();
   await p.evaluate(()=>{pads.axes(.8,0);pads.button(9,true);pads.connection(true,false);});
   await p.waitForTimeout(250);
   assert.equal(await shown(),false);
   assert.ok(d(resting,await snap())<1,'reconnect without notification gets the same neutral gate');
   await neutral();await p.waitForTimeout(130);
  }
  await press(9);await map.waitFor({state:'visible'});await press(1);assert.equal(await shown(),false);
  let total=0,prev=await snap();
  for(const goal of route){
   let reached=false;
   for(let i=0;i<190;i++){
    const v=await snap(),n=d(v,goal);total+=d(prev,v);prev=v;
    if(n<16){reached=true;break;}
    const gain=Math.min(.97,Math.max(.48,n/48));
    await axes((goal.x-v.x)/n*gain,(goal.y-v.y)/n*gain);await p.waitForTimeout(45);
   }
   assert.ok(reached,JSON.stringify({width,goal,prev,total}));
   await axes(0,0);await p.waitForTimeout(60);
  }
  const end=await snap();
  assert.ok(total>950&&d(end,route.at(-1))<22&&end.scene==='midgard',JSON.stringify({total,end}));
  await p.waitForTimeout(300);assert.ok(d(end,await snap())<1,'neutral stops movement at the landing');
  const clue=p.locator('#landingClue');
  await clue.waitFor({state:'visible'});
  if(capture)await p.screenshot({path:capture+'/landing-'+width+'.png'});
  const clueFont=await clue.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  assert.equal(clueFont,big?19:14);
  if(process.env.CHECK_READING_TIME==='1'){
   await p.waitForTimeout(12000);
   assert.ok(await clue.isVisible(),'unattended clue stays readable until the player acts');
  }
  const actionLabels=clue.locator('kbd');
  if(!old&&!baseline){
   assert.deepEqual(await actionLabels.allTextContents(),['A','B']);
   assert.equal(await actionLabels.first().isVisible(),true);
   await press(9);await map.waitFor({state:'visible'});await press(1);
   await clue.waitFor({state:'visible'}); // B closed the map, not the hidden clue.
   const camera=()=>p.evaluate(()=>{const {cameraX:x,cameraY:y}=window.__gloamPort.snapshot();return{x,y};});
   const before=await camera();
   if(big){
    await press(0);
    await clue.waitFor({state:'hidden'});
    await p.waitForFunction(({x,y})=>{const v=window.__gloamPort.snapshot();return Math.hypot(v.cameraX-x,v.cameraY-y)>20;},before,{timeout:1700});
   }else{
    await press(1);
    await clue.waitFor({state:'hidden'});
    await p.waitForTimeout(230);
    assert.ok(d(before,await camera())<8,'B dismisses without scouting');
   }
   assert.ok(d(end,await snap())<1,'the clue never moves Haigen');
   if(inspectTracks){
    const tracks=await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave'))?.landingTracks);
    if(big)assert.deepEqual(tracks,{haigen:'seen',inca:null},'only Haigen inspected the marks');
    else assert.equal(tracks,undefined,'B dismissed without learning or saving the clue');
   }
  }else if(baseline){
   await press(0);await press(1);
   assert.equal(await clue.isVisible(),true,'previous release ignores A/B in the clue');
  }
  await press(9);await map.waitFor({state:'visible'});await press(1);assert.equal(await shown(),false);
  for(const goal of [...route.slice(0,-1).reverse(),start]){
   let reached=false;
   for(let i=0;i<190;i++){
    const v=await snap(),n=d(v,goal);
    if(n<16){reached=true;break;}
    const gain=Math.min(.97,Math.max(.48,n/48));
    await axes((goal.x-v.x)/n*gain,(goal.y-v.y)/n*gain);await p.waitForTimeout(45);
   }
   assert.ok(reached,JSON.stringify({width,returnGoal:goal,end:await snap()}));
   await axes(0,0);
  }
  assert.ok(d(start,await snap())<22);
  console.log('Real controller-input return to camp passed at '+width+'×'+height);
  if(inspectTracks&&big){
   const journal=p.locator('#discoveryJournal'),note=p.locator('#landingTracksNote'),modal=p.locator('#modalBody');
   const read=()=>p.evaluate(()=>tracksQA.sample());
   const visitAmy=async()=>{
    let plan=[],lastGoal=null,redo=0,stalled=0,last=null;
    try{
     for(let i=0;i<330;i++){
      const v=await read();if(v.inReach)return;
      const g=v.amy;assert.ok(g.ready);
      if(last)stalled=d(last,v)<1.3?stalled+1:0;
      last=v;
      while(plan.length&&d(v,plan[0])<15)plan.shift();
      if(!plan.length||!lastGoal||d(g,lastGoal)>30||stalled>9){
       plan=await p.evaluate(q=>tracksQA.path(q),g);lastGoal=g;stalled=0;redo++;
      }
      const aim=plan[0]||g,n=d(v,aim),gain=Math.max(.42,Math.min(.90,n/40));
      await axes((aim.x-v.x)/Math.max(1,n)*gain,(aim.y-v.y)/Math.max(1,n)*gain);
      await p.waitForTimeout(70);
     }
     throw Error('Controller could not approach Amy: '+JSON.stringify({last,lastGoal,redo}));
    }finally{await axes(0,0);}
   };
   await press(3);await journal.waitFor({state:'visible'});
   assert.match(await note.innerText(),/Tell Amy/);
   await press(1);
   const stage=(await read()).stage;
   await p.reload({waitUntil:'domcontentloaded'});
   await ready(true);
   await press(3);await journal.waitFor({state:'visible'});
   assert.match(await note.innerText(),/Tell Amy/,'first-hand note survives return and reload');
   await press(1);
   let told=false;
   for(let n=0;n<5&&!told;n++){
    await visitAmy();
    await press(2);
    if(!await p.locator('#overlay.open').count())continue;
    if(await p.locator('#amyDiaryTalk').count()){
     await p.waitForSelector('#amyDiaryTalk.pad-choice');
     await press(0);
    }
    told=/look where the marks leave the mud/.test(await modal.innerText());
    if(told&&process.env.CHECK_READING_TIME==='1'){
     await p.waitForTimeout(12000);
     assert.match(await modal.innerText(),/look where the marks leave the mud/,'deliberate dialogue waits for the player');
    }
    if(told&&capture)await p.screenshot({path:capture+'/amy-tracks-'+width+'.png'});
    await press(1);
   }
   assert.ok(told,'real controller talk at Amy acknowledges the tracks');
   assert.equal((await read()).stage,stage,'observing and talking do not advance the main story');
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('wandererV127PreviewSave')).landingTracks),{haigen:'told',inca:null});
   await p.reload({waitUntil:'domcontentloaded'});
   await ready();
   await press(3);await journal.waitFor({state:'visible'});
   assert.match(await note.innerText(),/Amy suggested/,'the received advice survives a second reload');
   console.log('Real gamepad route: personally inspected, remembered after reload, reported in reach to Amy, and advice persisted.');
  }

  if(width===844&&!old&&!baseline){
   await p.evaluate(()=>pads.connection(false));
   await p.waitForFunction(()=>document.getElementById('controllerIndicator').hidden);
   await p.locator('.v127-utility[data-action="journalBtn"]').tap();
   const journal=p.locator('#discoveryJournal');
   await journal.waitFor({state:'visible'});
   assert.equal(await p.locator('#journalPadHelp').isVisible(),false,'controller instructions do not appear in touch play');
   const text='Controller regression test: a real touch diary entry';
   await journal.locator('#diaryText').fill(text);
   await journal.locator('#diarySave').tap();
   await journal.getByText(text,{exact:false}).waitFor({state:'attached'});
   await p.locator('#closeBtn').tap();
   await p.reload({waitUntil:'domcontentloaded'});
   await ready();
   await p.evaluate(()=>pads.connection(false));
   await p.locator('.v127-utility[data-action="journalBtn"]').tap();
   await journal.getByText(text,{exact:false}).waitFor({state:'attached'});
   console.log('Touch diary entry persists on reload; controller hints hidden when disconnected.');
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({width,height,total:+total.toFixed(1),end,padHud,mapText,clueFont,clue:baseline?'ignored':big?'A scouted':'B dismissed',mapFocus:true,reconnectedWithMap:reconnected,run:old?'baseline':'neutral gate'}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
