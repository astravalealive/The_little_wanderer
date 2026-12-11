'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:9108/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const selectors='#joy,#interactBtn,#useBtn,.hotbar,.v127-head,.v127-period,.v127-mini,.v127-utilities,.v127-gear';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[844,390],[667,375]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:width===667?'reduce':'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await page.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),key=' window.__v127Bridge={';
    assert.equal(s.split(key).length,2);
    await r.fulfill({response,body:s.replace(key,`
     window.speechQA={
      setup(who,wide){
       const z=worldZoom(),a=who==='inca'?incaActor:state,other=who==='inca'?state:incaActor;
       cam.x=875;cam.y=870;cameraDetached=false;chartSurvey=false;
       Object.assign(a,{x:cam.x+W*(who==='inca'?.414:.11)/z,y:cam.y+H*.13/z});
       Object.assign(other,{x:cam.x+W*.06/z,y:cam.y-H*.05/z});
       state.autonomy=who==='haigen';controlledSibling='haigen';
       incaActor.ready=true;incaActor.room=null;
       const stale=$(who==='inca'?'haigenSpeech':'incaSpeech');if(stale)stale.style.visibility='hidden';
       const msg=wide?'I explored a new part of the woodland. The lakeside path brought me past the camp and up to the wreck on the bank.':'I explored a new part of the woodland.';
       if(who==='inca'){state.incaMind.thought=msg;incaSpeechLast='';incaSpeechRepeat=0;updateIncaSpeech();}
       else{autoBubble=msg;autoBubbleTimer=5000;updateHaigenSpeech();}
       const bubble=$(who==='inca'?'incaSpeech':'haigenSpeech');
       const controls=[...document.querySelectorAll(${JSON.stringify(selectors)})].filter(el=>getComputedStyle(el).visibility!=='hidden').map(el=>[el.id||el.className,el.getBoundingClientRect()]).filter(([,r])=>r.width>0&&r.height>0);
       const overlap=(l,t,r,b)=>controls.filter(([,o])=>l<o.right&&r>o.left&&t<o.bottom&&b>o.top).map(([id])=>id);
       const rect=bubble.getBoundingClientRect(),px=(a.x-cam.x)*z+W/2,py=(a.y-cam.y)*z+H/2;
       const half=bubble.offsetWidth/2,pr=clamp(29*z+11,27,58),oldX=px-half-pr,oldY=clamp(py-8,bubble.offsetHeight+16,H-115);
       const old=overlap(oldX-half,oldY-bubble.offsetHeight,oldX+half,oldY);
       return {strength:rebirthLandscapeStrength(a),old,overlap:overlap(rect.left,rect.top,rect.right,rect.bottom+7),visible:getComputedStyle(bubble).visibility,text:bubble.textContent,room:oldX};
      }
     };
    `+key)});
   });
   url.searchParams.set('rebirth','woodland');
   await page.goto(url.href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.speechQA&&document.body.classList.contains('v127-steer-centre'),undefined,{timeout:65000});
   for(const [who,long] of [['inca',false],['haigen',true]]){
    const p=await page.evaluate(([who,long])=>speechQA.setup(who,long),[who,long]);
    console.log(JSON.stringify({width,height,who,long,...p}));
    assert(p.strength>0&&p.text.startsWith('I explored'));
    if(who==='inca')assert(p.old.includes('interactBtn'),'The previous fallback should hit Interact at the recorded landing');
    // The smaller layout has no open rectangle for the long thought. Keep
    // the text intact, but don't draw it underneath another control.
    if(width===667&&long)assert.equal(p.visible,'hidden');
    else {assert.equal(p.visible,'visible');assert.deepEqual(p.overlap,[]);}
    if(process.env.SPEECH_DIR){fs.mkdirSync(process.env.SPEECH_DIR,{recursive:true});await page.screenshot({path:process.env.SPEECH_DIR+'/'+width+'-'+who+'.png'});}
   }
   assert.deepEqual(errors,[]);await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
