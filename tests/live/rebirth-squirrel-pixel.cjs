'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`
 window.squirrelQA={
  ready:()=>illustratedFaunaReady&&wildlifeMotionReady,
  compare(){
   const now=time, out=[];
   const boxes=[{x:1250.33,y:1584.7,z:1.17},{x:960.41,y:820.24,z:1.3},{x:802.85,y:1052.35,z:.95}];
   const make=(x,y,squirrelMode,squirrelFacing,squirrelHeight=0,phase=0)=>({kind:'squirrel',x,y,squirrelMode,squirrelFacing,squirrelHeight,squirrelSteps:4,phase,squirrelTree:squirrelHeight>0});
   try{
    time=44004.5;
    for(const {x,y,z} of boxes){
     const hw=W/2/z,hh=H/2/z,l=x-hw,t=y-hh,r=x+hw,b=y+hh;
     const cases=[
      ['left',[make(l-4,y,'climb','left',30)],true,1],
      ['right',[make(r+3,y,'descend','right',12)],true,1],
      ['top',[make(x,t+28,'perch','up',27)],true,1],
      ['bottom',[make(x,b+23,'flee','down',0)],true,1],
      ['within',[make(x,y,'forage','right'),make(x+60,y+60,'watch','left')],true,2],
      ['outside',[make(l-155,y,'climb','left',42),make(x,t-155,'scamper','right'),make(r+150,b+150,'forage','right')],false,0],
      ['fallback',[make(x,y,'forage','right'),make(r+150,y,'forage','right')],true,0],
      ['real',woodlandCritters.filter(o=>o.kind==='squirrel'&&islandDepth(o.x,o.y)>80&&Math.abs(o.x-x)<1150&&Math.abs(o.y-y)<900)]
     ];
     const draw=(actors,cull,fallback)=>{
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
      ctx.setTransform(cv.width/W,0,0,cv.height/H,cv.width/2+.12,cv.height/2+.28);ctx.scale(z,z);ctx.translate(-x,-y);
      let sprites=0,restores=0;const raw=ctx.drawImage,restore=ctx.restore,ready=illustratedFaunaReady;
      if(fallback)illustratedFaunaReady=false;
      ctx.drawImage=function(im,...args){if(im===illustratedFaunaAtlas||im===wildlifeMotionSheet)sprites++;return raw.call(this,im,...args);};
      ctx.restore=function(){restores++;return restore.call(this);};
      let end;
      try{
       const view=cull?rebirthRenderBounds(ctx,2):null;
       for(const a of actors)drawWoodlandCritter(a,view);
       end=JSON.stringify([ctx.getTransform().toString(),ctx.globalAlpha,ctx.globalCompositeOperation,ctx.fillStyle,ctx.lineWidth,ctx.imageSmoothingEnabled,window.__lastSquirrelAnimation]);
      }finally{ctx.drawImage=raw;ctx.restore=restore;illustratedFaunaReady=ready;ctx.restore();}
      const rgba=ctx.getImageData(0,0,cv.width,cv.height).data;
      return {rgba,sprites,restores,end,ink:rgba.some((v,i)=>i%4===3&&v)};
     };
     for(const [label,actors,ink,sprites] of cases){
      const a=draw(actors,false,label==='fallback'),b=draw(actors,true,label==='fallback');
      out.push({label,ink,sprites,actualInk:b.ink,a:a.sprites,b:b.sprites,restore:[a.restores,b.restores],exact:a.rgba.every((v,i)=>v===b.rgba[i]),state:a.end===b.end});
     }
    }
   }finally{time=now;}
   return out;
  }
 };
`;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errs.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),src=await res.text(),m=' window.__v127Bridge={';assert.equal(src.split(m).length,2);await r.fulfill({response:res,body:src.replace(m,probe+m)});});
  const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.squirrelQA?.ready(),null,{timeout:65000});
  const result=await p.evaluate(()=>squirrelQA.compare());
  console.log(JSON.stringify({width,height,result}));
  for(const r of result){
   assert.ok(r.exact&&r.state&&r.b<=r.a&&r.restore[1]<=r.restore[0],JSON.stringify(r));
   if(r.ink!==undefined)assert.equal(r.actualInk,r.ink,JSON.stringify(r));
   if(r.sprites!==undefined)assert.equal(r.b,r.sprites,JSON.stringify(r));
   if(r.label==='fallback')assert.deepEqual(r.restore,[4,4],'both fallback sprite paths run');
  }
  assert.ok(result.some(r=>r.label==='real'&&r.b<r.a),'actual woodland draw queue exercised');
  assert.deepEqual(errs,[]);
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
