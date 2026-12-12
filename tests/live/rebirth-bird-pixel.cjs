'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`
 window.birdPaintQA={
  ready:()=>songbirdReady&&robinReady&&illustratedFaunaReady,
  compare(){
   const poses=[
    [860.6,1070.22,1.12,.33,2.2],[1081.9,1312.19,1.28,.71,1.7],
    [1455.4,1555.53,.91,.2,-1.4],[675.1,1126.2,1.1,-.7,.5]];
   const old={...cam},zoom=cameraZoom,clock=time;
   const out=[];
   try{
    time=43663.875;
    for(const [x,y,s,offsetX,offsetY] of poses){
     Object.assign(cam,{x,y});cameraZoom=s;
     const z=worldZoom(),hw=W/2/z,hh=H/2/z;
     const x0=x-hw-offsetX/z,x1=x+hw-offsetX/z,y0=y-hh-offsetY/z,y1=y+hh-offsetY/z;
     const make=(x,y,air,vx,flock)=>({x,y,air,vx,flock,phase:0,pecking:true});
     const height=air=>air*(72+Math.sin(time*.003)*11);
     const tests=[
      ['west',[make(x0-6,y,.0,-2,0)],true,1],
      ['east',[make(x1+5,y+22,.76,2,1)],true,1],
      ['north',[make(x,y0+height(.76)+31,.76,-2,1)],true,1],
      ['south',[make(x,y1+height(.76)+8,.76,2,0)],true,1],
      ['no paint',[make(x0-400,y,0,-2,0),make(x,y0-400,.9,2,1),make(x1+300,y,.2,-2,1)],false,0],
      ['hidden',[{...make(x,y,0,-2,0),hiddenUntil:time+10}],false,0],
      // Real woodland birds from the same window used by the sort queue.
      ['real',birds.filter(b=>islandDepth(b.x,b.y)>50&&Math.abs(b.x-x)<1100&&Math.abs(b.y-y)<900)]
     ];
     // Partially visible ground shadow, with an airborne sprite completely above it.
     tests.push(['shadow',[make(x,y0+1,.4,-2,1)],true,0]);
     const paint=(actors,cull,fallback=false)=>{
      ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.clearRect(0,0,W,H);
      ctx.translate(W/2+offsetX,H/2+offsetY);ctx.scale(z,z);ctx.translate(-x,-y);
      const view=cull?rebirthRenderBounds(ctx,2):null;
      let calls=0;const raw=ctx.drawImage,song=songbirdReady,robin=robinReady;
      if(fallback)songbirdReady=robinReady=false;
      ctx.drawImage=function(img,...args){
       if(img===songbirdGameSheet||img===robinGameSheet)calls++;
       return raw.call(this,img,...args);
      };
      let end;
      try{
       for(const actor of actors)drawBird(actor,view);
       end=JSON.stringify([ctx.getTransform().toString(),ctx.imageSmoothingEnabled,ctx.globalAlpha,ctx.globalCompositeOperation,ctx.fillStyle,ctx.strokeStyle,ctx.lineWidth]);
      }finally{ctx.drawImage=raw;songbirdReady=song;robinReady=robin;ctx.restore();}
      const rgba=ctx.getImageData(0,0,cv.width,cv.height).data;
      return {rgba,calls,end,painted:rgba.some((v,i)=>i%4===3&&v>0)};
     };
     for(const [name,actors,painted,calls] of tests){
      const a=paint(actors,false),b=paint(actors,true);
      out.push({name,painted,calls,actual:b.painted,pixels:a.rgba.every((v,i)=>v===b.rgba[i]),state:a.end===b.end,from:a.calls,to:b.calls});
     }
     const fallback=[make(x,y,.76,-2,1)];
     const a=paint(fallback,false,true),b=paint(fallback,true,true);
     out.push({name:'fallback',painted:true,actual:b.painted,pixels:a.rgba.every((v,i)=>v===b.rgba[i]),state:a.end===b.end,from:a.calls,to:b.calls});
    }
   }finally{Object.assign(cam,old);cameraZoom=zoom;time=clock;}
   return out;
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,probe+mark)});});
  const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');
  assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.birdPaintQA?.ready(),null,{timeout:65000});
  const results=await p.evaluate(()=>birdPaintQA.compare());
  console.log(JSON.stringify({width,height,results}));
  for(const r of results){
   assert.ok(r.pixels&&r.state&&r.to<=r.from,JSON.stringify(r));
   if(r.painted!==undefined)assert.equal(r.actual,r.painted,JSON.stringify(r));
   if(r.calls!==undefined)assert.equal(r.to,r.calls,JSON.stringify(r));
  }
  assert.ok(results.some(r=>r.name==='real'&&r.to<r.from),'no genuine woodland bird submissions avoided');
  assert.deepEqual(errors,[]);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
