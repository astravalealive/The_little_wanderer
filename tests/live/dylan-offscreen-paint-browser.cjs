'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8966/haigen.html');assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
const legacy=require('../fixtures/woodland-paint-p333.cjs').dylan;
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768],[844,390]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
 await r.fulfill({response:a,body:s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(k,legacy+`
 window.dylanPaintQA={
  ready:()=>adultDylanReady&&approvedDylanReady,
  proof(){
   const out=[],w=ctx.canvas.width,h=ctx.canvas.height,origAdult=adultDylanReady,origMode=rebirthWoodlandMode,z=.71,x=1500,y=1600;
   const cases=[['center',x,y,'down','wandering'],['left',x,y,'left','foraging'],['back',x,y,'up','resting'],['right',x,y,'right','pouncing'],
    ['left-out',x-w/2/z-130,y,'left','wandering'],['right-out',x+w/2/z+130,y,'right','foraging'],['above-out',x,y-h/2/z-130,'up','pouncing'],
    ['below-out',x,y+h/2/z+160,'down','resting'],['partial-right',x+w/2/z+15,y,'left','foraging'],
    ['partial-bottom',x,y+h/2/z+23,'right','wandering'],['shadow-edge',x-w/2/z-130,y,'left','wandering'],
    ['rotated',x-w/2/z-130,y,'left','wandering'],['blend',x-w/2/z-130,y,'left','wandering'],
    ['classic',x-w/2/z-130,y,'left','wandering'],['fallback-out',x-w/2/z-130,y,'left','wandering'],['fallback-center',x,y,'left','wandering']];
   const draw=(test,fast)=>{
    const [name,px,py,dir,mode]=test;adultDylanReady=!name.startsWith('fallback');rebirthWoodlandMode=name!=='classic';
    const m={dir,mode,moving:!['resting','wandering'].includes(mode),anim:963,vx:2,vy:0};
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#496b4b';ctx.fillRect(0,0,w,h);
    ctx.setTransform(z,name==='rotated'?.03:0,0,z,w/2-x*z+.13,h/2-y*z-.27);
    ctx.globalAlpha=.81;ctx.imageSmoothingEnabled=true;
    if(name==='shadow-edge'){ctx.shadowBlur=18;ctx.shadowOffsetX=120;ctx.shadowColor='#ffcc6688';}
    if(name==='blend')ctx.globalCompositeOperation='multiply';
    let saves=0,blits=0;const sa=ctx.save,di=ctx.drawImage;
    delete window.__v125DylanLastFrame;
    ctx.save=function(...a){saves++;return sa.apply(this,a);};ctx.drawImage=function(...a){blits++;return di.apply(this,a);};
    let ok;try{ok=(fast?drawApprovedDylan:qaDylanOld)(px,py,m);}finally{ctx.save=sa;ctx.drawImage=di;}
    const styles=[ctx.globalAlpha,ctx.imageSmoothingEnabled,ctx.globalCompositeOperation,ctx.getTransform().a,ctx.getTransform().b,ctx.shadowBlur];
    ctx.restore();return {pixels:ctx.getImageData(0,0,w,h).data,ok,saves,blits,styles,frame:window.__v125DylanLastFrame??null};
   };
   try{for(const v of cases){const a=draw(v,false),b=draw(v,true);let diff=0;for(let i=0;i<a.pixels.length;i+=4)if(a.pixels[i]!==b.pixels[i]||a.pixels[i+1]!==b.pixels[i+1]||a.pixels[i+2]!==b.pixels[i+2]||a.pixels[i+3]!==b.pixels[i+3])diff++;
    out.push({name:v[0],pixels:a.pixels.length/4,diff,ok:[a.ok,b.ok],blits:[a.blits,b.blits],saves:[a.saves,b.saves],styleEqual:JSON.stringify(a.styles)===JSON.stringify(b.styles),frameEqual:JSON.stringify(a.frame)===JSON.stringify(b.frame)});
   }}finally{adultDylanReady=origAdult;rebirthWoodlandMode=origMode;}
   return out;
  }
 };
 `+k)});});
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.dylanPaintQA?.ready(),null,{timeout:65000});
 const data=await p.evaluate(()=>dylanPaintQA.proof());console.log('PIXELS',JSON.stringify({width,height,data}));assert.ok(data.every(x=>x.diff===0&&x.ok.every(Boolean)&&x.styleEqual&&x.frameEqual));for(const name of ['left-out','right-out','above-out','below-out','fallback-out']){const v=data.find(x=>x.name===name);assert.ok(v.blits[0]>0&&v.blits[1]===0&&v.saves[1]===0,name);}for(const name of ['center','left','back','right','partial-right','partial-bottom','shadow-edge','rotated','blend','classic','fallback-center']){const v=data.find(x=>x.name===name);assert.deepEqual(v.blits,[v.blits[0],v.blits[0]],name);}
 assert.deepEqual(errors,[]);console.log('PASS',width,height);await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
