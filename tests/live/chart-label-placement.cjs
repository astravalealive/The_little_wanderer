'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const baseline=process.env.CHART_LEGACY==='1',out=process.env.CHART_LABEL_OUT;
const touches=[[390,844],[844,390],[1024,768],[1920,1080]];
const northern=(a,b)=>[a,b].includes('Frosthold')&&[a,b].some(x=>x!=='Frosthold'&&x.includes('Highlands'));
const clashes=labels=>labels.flatMap((p,i)=>labels.slice(i+1).filter(q=>p.right>q.left&&q.right>p.left&&p.bottom>q.top&&q.bottom>p.top).map(q=>[p.label,q.label]));
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
 try{for(const [width,height] of baseline?[[1920,1080]]:touches){
  const p=await b.newPage({viewport:{width,height},hasTouch:width<1400,isMobile:width<900});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   window.mapLabels=[];
   const original=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(label,x,y,...rest){
    if(this.canvas.id==='worldMap'){
     const m=this.measureText(label),t=this.getTransform();
     const px=x*t.a+t.e,py=y*t.d+t.f;
     window.mapLabels.push({label:String(label),
      left:px-m.actualBoundingBoxLeft,right:px+m.actualBoundingBoxRight,
      top:py-m.actualBoundingBoxAscent,bottom:py+m.actualBoundingBoxDescent,font:this.font});
    }
    return original.call(this,label,x,y,...rest);
   };
  });
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const res=await r.fetch(),src=await res.text(),mark=' window.__v127Bridge={';
   assert.equal(src.split(mark).length,2);
   await r.fulfill({response:res,body:src.replace(mark,`
    window.chartPlaceQA={
     position(f){
      state.autonomy=false;state.resting=false;
      if(f){
       Object.assign(state,{x:WORLD_MIN+f[0]*WORLD_SPAN,y:WORLD_MIN+f[1]*WORLD_SPAN});
       focusGameSiblingCamera(state);
      }
      window.mapLabels=[];
     },
     expected(){return ['Haigen','Frosthold','Great Lake','Elven Root Clearing','Ember Mountain','Stoneback',...expandedRegions.map(r=>r.name)];},
     ship(){state.skiffBerth='saltwick';}
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.chartPlaceQA,null,{timeout:65000});
  const map=p.locator('#worldMap'),locations=baseline?[null]:[null,[.025,.025],[.975,.025],[.025,.975],[.975,.975],[.52,.136],"skiff"];
  const expected=await p.evaluate(()=>chartPlaceQA.expected());
  for(const [i,corner] of locations.entries()){
   await p.evaluate(v=>{chartPlaceQA.position(Array.isArray(v)?v:null);if(v==="skiff")chartPlaceQA.ship();},corner);
   const before=await p.evaluate(()=>window.__v127Bridge.snapshot());
   await p.keyboard.press('m');await map.waitFor({state:'visible'});
   const r=await map.boundingBox();
   assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,JSON.stringify(r));
   const labels=await p.evaluate(()=>window.mapLabels),pairs=clashes(labels);
   assert.deepEqual(labels.map(x=>x.label).sort(),(corner==="skiff"?[...expected,"SKIFF"]:expected.slice()).sort());
   if(baseline)assert.ok(pairs.some(x=>northern(...x)),JSON.stringify(pairs));
   else{
    assert.deepEqual(pairs,[],JSON.stringify({width,corner,labels}));
    assert.ok(labels.every(x=>x.left>=2&&x.top>=2&&x.right<=558&&x.bottom<=558),JSON.stringify({width,corner,labels}));
    assert.ok(labels.find(x=>x.label==='Frosthold').font.includes('16px'));
   }
   if(i===0&&out)await p.screenshot({path:out+'/chart-'+width+'.png'});
   await p.keyboard.press('m');
   assert.equal(await map.isVisible(),false);
   const after=await p.evaluate(()=>window.__v127Bridge.snapshot());
   assert.equal(after.x,before.x);assert.equal(after.y,before.y);
   console.log(JSON.stringify({width,height,fixture:corner??'camp',labels:labels.length,clashes:pairs,legacy:baseline}));
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
