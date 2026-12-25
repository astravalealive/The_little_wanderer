'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {PNG}=require(process.env.PNGJS_MODULE||'pngjs');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8765/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const lum=(r,g,b)=>[r,g,b].map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2)
 .reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
const minimum=4.5;
function score(img,box,color){
 const ratios=[];
 const ink=lum(...color);
 for(let y=Math.max(0,Math.ceil(box.top)+2);y<Math.min(img.height,Math.floor(box.bottom)-2);y++)
  for(let x=Math.max(0,Math.ceil(box.left)+1);x<Math.min(img.width,Math.floor(box.right)-1);x++){
   const i=(y*img.width+x)*4,back=lum(img.data[i],img.data[i+1],img.data[i+2]);
   ratios.push((Math.max(ink,back)+.05)/(Math.min(ink,back)+.05));
  }
 assert.ok(ratios.length>0,'text region has visible pixels');
 // The 5th-percentile background pixel is robust to a couple of point details
 // grazing the box, but still detects large portions of unreadable 9px text.
 return ratios.sort((a,b)=>a-b)[Math.floor(ratios.length*.05)];
}
const gearClear=page=>page.evaluate(()=>{
 const gear=document.getElementById('v127Gear').getBoundingClientRect();
 return ['interactBtn','useBtn'].every(id=>{
  const button=document.getElementById(id),r=button.getBoundingClientRect();
  return (r.left>=gear.right||r.right<=gear.left||r.top>=gear.bottom||r.bottom<=gear.top)&&
   button.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 });
});
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const failures=[];
 try {
  for(const size of [{width:390,height:844},{width:1024,height:768}]){
   const page=await browser.newPage({viewport:size,hasTouch:true,isMobile:true,deviceScaleFactor:2}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route(/\/haigen-engine-v588\.js\?/,async r=>{
    const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';
    const gate="if(!$('overlay').classList.contains('open')){const t=measure?";
    assert.ok(source.includes(gate));
    const body=source.replace(gate,"if(!window.hudQAHold&&!$('overlay').classList.contains('open')){const t=measure?");
    assert.ok(body.includes(mark));
    await r.fulfill({response,body:body.replace(mark,`
     window.hudRenderDedupQA=()=>{
      window.hudQAHold=true;
      // Hold the existing simulation exactly as contrast does; exercise
      // normal draw() and the real throttled Inca HUD presenter.
      Object.assign(state,{health:71,energy:83,hunger:72,resting:false,poisonMs:0});
      state.weather.mode='clear';Object.assign(incaMind().needs,{health:75,energy:80,hunger:70,mana:65});
      const drawHud=()=>{draw();incaHudLast=performance.now()-251;updateIncaHud();};
      const ids=['energyMeter','campQuestHud','homesteadHud','restBtn','day','hungerMeter','lifeMeter','lifeFill','resources','regionName','haigenGoldHud','incaGoldHud','incaMeter_health','incaMeter_energy','incaMeter_hunger','incaMeter_mana'];
      const read=()=>Object.fromEntries(ids.map(id=>{const el=$(id);return [id,{text:el.textContent,title:el.title,aria:el.getAttribute('aria-valuenow'),style:el.getAttribute('style'),fill:el.firstChild?.style?.width??null}]}));
      drawHud();const before=read(),observers=new Map(),counts={};
      for(const id of ids){const e=$(id),o=new MutationObserver(()=>{});o.observe(e,{childList:true,attributes:true,characterData:true,subtree:true});observers.set(id,o);counts[id]=0;}
      // Count actual setter calls as well as mutations: Chromium versions
      // differ on whether they optimize an identical element textContent set.
      const watched=new Set(ids.map(id=>$(id))),descriptor=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
      let textWrites=0;
      Object.defineProperty(Node.prototype,'textContent',{...descriptor,set(v){if(watched.has(this)||watched.has(this.parentNode))textWrites++;return descriptor.set.call(this,v);}});
      try{for(let i=0;i<24;i++){
       drawHud();for(const [id,o] of observers)counts[id]+=o.takeRecords().length;
      }}finally{Object.defineProperty(Node.prototype,'textContent',descriptor);}
      const after=read();for(const o of observers.values())o.disconnect();
      Object.assign(state,{health:18,energy:13,hunger:15,resting:true,poisonMs:1000,wood:19});
      state.weather.mode='rain';Object.assign(incaMind().needs,{health:16,energy:17,hunger:18,mana:19});drawHud();
      const critical=read();
      return {before,after,counts,textWrites,groundSlots:draw.groundPatchLayout?.length||0,critical};
     };
     window.hudQASettle=()=>{
      window.hudQAHold=true;
      silenceWorldToast(); // Measure the thought; notices have their own overlap regression.
      // The test measures the ordinary follow-camera HUD, not a stale camera
      // midway through an autonomous approach. Centre the view on the real
      // current actor without moving them, then render the real background.
      if(controlledSibling==='haigen'){cam.x=state.x;cam.y=state.y;cameraDetached=false;draw();}
      think('I can see the clearing from here.',9000,true);
      updateHaigenSpeech();
     };
     window.hudQA=(phase,low)=>{
      Object.assign(state,{daytime:phase,health:low?14:100,hunger:low?16:97,energy:low?14:98,mana:low?2:10,
       autonomy:true,resting:false,directedVenture:null});cameraDetached=false;
      Object.assign(incaMind().needs,{health:low?14:100,hunger:low?16:97,energy:low?14:98,mana:low?2:100});
      think('I can see the clearing from here.',9000,true);updateHaigenSpeech();
      return nightStrength();
     };
    `+mark)});
   });
   await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.hudQA,null,{timeout:45000});
   // Engine readiness precedes the visible opening fade on slower browsers.
   // Test the actual playable HUD only after that overlay has gone away.
   const skip=page.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});
   await page.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:45000});
   await page.waitForFunction(()=>!document.getElementById('toast')?.classList.contains('show'),null,{timeout:14000});
   assert.ok(await gearClear(page),'adventure gear does not cover either action button');
   const selectors=['#v127Day','#v127Root .v127-sibling-badge > .v127-portrait-name','.v127-sibling-gold','.v127-life span','.slot:enabled:not([disabled]) small','.slot:enabled:not([disabled]) .rpg-index','#haigenSpeech'];
   for(const [phase,t,low] of [['day',32,false],['night',140,false],['critical',140,true],['inca-night',140,false]]){
    await page.evaluate(()=>{window.hudQAHold=false;});
    if(phase==='inca-night'){
     const inca=page.getByRole('button',{name:'Control Inca'});
     await inca.tap();
     assert.equal(await inca.getAttribute('aria-pressed'),'true');
     await page.locator('#incaHud').waitFor({state:'visible'});
    }
    const dark=await page.evaluate(([t,low])=>hudQA(t,low),[t,low]);
    assert.equal(dark,t===32?0:1);
    await page.waitForTimeout(450);
    await page.evaluate(()=>hudQASettle());
    const speech=page.locator('#haigenSpeech');
    if(phase!=='inca-night')await speech.waitFor({state:'visible',timeout:3500});
    if(process.env.HUD_CAPTURE_DIR){
     fs.mkdirSync(process.env.HUD_CAPTURE_DIR,{recursive:true});
     await page.screenshot({path:`${process.env.HUD_CAPTURE_DIR}/${size.width}-${phase}.png`,scale:'css'});
    }
    const visibleText=()=>page.evaluate(selectors=>[...document.querySelectorAll(selectors.join(','))].flatMap(el=>{
     const s=getComputedStyle(el);
     if(s.visibility!=='visible'||s.display==='none'||!el.textContent.trim())return [];
     const range=document.createRange();range.selectNodeContents(el);
     if(el.matches('.v127-sibling-gold')&&el.firstChild?.nodeType===Node.TEXT_NODE){
      const digits=el.textContent.search(/\d/);
      if(digits>=0)range.setStart(el.firstChild,digits);
     }
     return [...range.getClientRects()].filter(r=>{
      const hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
      // A horizontally scrolling tray can show part of the next tool as a
      // swipe cue. Do not score its gold rail as the background of clipped
      // text; deliberately scroll that same label into view below and test it.
      const bar=el.closest('.hotbar');
      if(bar){const b=bar.getBoundingClientRect();
       if(r.left<b.left+bar.clientLeft||r.right>b.left+bar.clientLeft+bar.clientWidth)return false;
      }
      return (hit===el||el.contains(hit)||s.pointerEvents==='none')&&r.width>=4&&r.height>=6&&
       r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;
     }).map(r=>({name:el.textContent.trim().slice(0,40),selector:selectors.find(q=>el.matches(q)),
      color:s.color.match(/[\d.]+/g).map(Number),box:r.toJSON()}));
    }),selectors);
    const boxes=await visibleText();
    assert.ok(boxes.some(b=>b.selector==='.slot:enabled:not([disabled]) small'&&b.name==='Hands'),'the leading tool label is fully visible');
    for(const sel of ['#v127Day','#v127Root .v127-sibling-badge > .v127-portrait-name','.v127-life span',...(phase==='inca-night'?[]:['#haigenSpeech'])])
     assert.ok(boxes.some(b=>b.selector===sel),sel+' is visible at '+size.width+' '+phase);
    assert.equal(boxes.filter(b=>b.selector==='.v127-sibling-gold').length,2,'both coin counts clear the clock');
    assert.equal(boxes.filter(b=>b.selector==='.v127-life span').length,4,'all four needs labels have a visible text box');
    const style=await page.addStyleTag({content:selectors.join(',')+'{-webkit-text-fill-color:transparent!important;text-shadow:none!important}'});
    const img=PNG.sync.read(await page.screenshot({scale:'css'}));
    const readings=boxes.map(({box,color,name,selector})=>({name,selector,ratio:score(img,box,color)}));
    if(size.width===390){
     const bar=page.locator('.hotbar');
     await bar.evaluate(el=>{el.scrollLeft=el.scrollWidth;});
     const far=(await visibleText()).filter(b=>b.selector==='.slot:enabled:not([disabled]) small');
     assert.ok(far.some(b=>b.name==='Bow'),JSON.stringify(far));
     const swipeImg=PNG.sync.read(await page.screenshot({scale:'css'}));
     for(const {box,color,name,selector} of far)readings.push({name,selector,ratio:score(swipeImg,box,color)});
     await bar.evaluate(el=>{el.scrollLeft=0;});
    }
    await style.evaluate(el=>el.remove());
    const byGroup=Object.fromEntries(selectors.flatMap(s=>{
     const rows=readings.filter(x=>x.selector===s);
     return rows.length?[[s,Math.min(...rows.map(r=>r.ratio)).toFixed(2)]]:[];
    }));
    console.log('Contrast',size.width,phase,JSON.stringify(byGroup));
    failures.push(...readings.filter(x=>x.ratio<minimum).map(x=>({layout:size.width,phase,...x,ratio:+x.ratio.toFixed(2)})));
   }
   const dedup=await page.evaluate(()=>hudRenderDedupQA());
   assert.deepEqual(dedup.before,dedup.after,'unchanged HUD must retain exact text, styling and accessible values');
   assert.equal(dedup.groundSlots,0,'retired never-painted ground patches must not allocate');
   console.log('HUD unchanged redraws',size.width,JSON.stringify({counts:dedup.counts,textWrites:dedup.textWrites,groundSlots:dedup.groundSlots,critical:dedup.critical.lifeMeter.aria,inca:dedup.critical.incaMeter_health.aria}));
   assert.equal(dedup.textWrites,0,'no identical textContent setter calls even on browsers that suppress mutations');
   for(const [id,count] of Object.entries(dedup.counts))assert.equal(count,0,id+' must not mutate for unchanged values');
   assert.equal(dedup.critical.lifeMeter.aria,'18');
   assert.match(dedup.critical.lifeMeter.text,/18\/100.*POISONED/);
   assert.match(dedup.critical.lifeFill.style,/width: 18%/);
   assert.match(dedup.critical.hungerMeter.text,/15\/100/);
   assert.match(dedup.critical.energyMeter.text,/13\/100.*Resting/);
   assert.match(dedup.critical.restBtn.text,/Wake up/);
   assert.match(dedup.critical.day.title,/Rain falling/);
   assert.match(dedup.critical.homesteadHud.text,/19\//);
   for(const [k,v] of [['health',16],['energy',17],['hunger',18],['mana',19]]){
    const m=dedup.critical['incaMeter_'+k];assert.equal(m.aria,String(v));assert.equal(m.fill,v+'%');
   }

   if(size.width===1024){
    await page.setViewportSize({width:844,height:390});
    await page.waitForFunction(()=>innerWidth===844);
    assert.ok(await gearClear(page),'landscape phone action buttons clear the gear');
   }
   assert.deepEqual(errors,[]);
   await page.close();
  }
  assert.deepEqual(failures,[],'small text must stay legible on composited backgrounds');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
