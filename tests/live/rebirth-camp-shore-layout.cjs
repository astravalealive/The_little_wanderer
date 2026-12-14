'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8966/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
url.searchParams.set('rebirth','woodland');
const bridge=' window.__v127Bridge={';
const setting=' const campLayout=nearCampBank?rebirthCampReedLayout():null;';
const test=`
 window.campShoreQA=()=>{
  const control=[[1355.54,1786.31,.56],[1430.125,1644.275,.91]];
  const elsewhere=[[820,620,2.2],[2400,3450,1.4]];
  const result=[];
  const saved={...cam},oldZoom=cameraZoom,oldRe=rebirthWoodlandMode;
  let count;
  const run=(p,enabled,re)=>{
   Object.assign(cam,{x:p[0],y:p[1]});cameraZoom=p[2];rebirthWoodlandMode=re;window.campReedQABaseline=!enabled;
   ctx.save();
   ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
   ctx.fillStyle='#44777e';ctx.fillRect(0,0,W,H);
   ctx.translate(W/2,H/2);ctx.scale(worldZoom(),worldZoom());ctx.translate(-cam.x,-cam.y);
   const fill=ctx.fill,stroke=ctx.stroke,rect=ctx.fillRect;
   count=0;
   ctx.fill=function(...a){count++;return fill.apply(this,a);};
   ctx.stroke=function(...a){count++;return stroke.apply(this,a);};
   ctx.fillRect=function(...a){count++;return rect.apply(this,a);};
   let style;
   try{drawLakeHabitat();style=[ctx.fillStyle,ctx.strokeStyle,ctx.lineCap,ctx.lineWidth,ctx.globalAlpha].join('|');}
   finally{ctx.fill=fill;ctx.stroke=stroke;ctx.fillRect=rect;ctx.restore();}
   return {count,rgba:ctx.getImageData(0,0,cv.width,cv.height).data,style};
  };
  try{
   for(const [name,views,style] of [['camp',control,true],['elsewhere',elsewhere,true],['classic',control,false]]){
    for(const p of views){
     const a=run(p,false,style),b=run(p,true,style);
     let n=0;for(let i=0;i<a.rgba.length;i+=4)if(a.rgba[i]!==b.rgba[i]||a.rgba[i+1]!==b.rgba[i+1]||a.rgba[i+2]!==b.rgba[i+2])n++;
     result.push({name,p,pixels:a.rgba.length/4,changed:n,submissions:[a.count,b.count],styleEqual:a.style===b.style});
    }
   }
  }finally{
   Object.assign(cam,saved);cameraZoom=oldZoom;rebirthWoodlandMode=oldRe;window.campReedQABaseline=false;
  }
  return result;
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,deviceScaleFactor] of [[844,390,1],[390,844,2],[1024,768,2]]){
   const p=await b.newPage({viewport:{width,height},deviceScaleFactor,isMobile:true,hasTouch:true});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text();
    assert.equal(s.split(bridge).length,2);assert.equal(s.split(setting).length,2);
    await r.fulfill({response,body:s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=')
     .replace(setting,setting.replace('nearCampBank?','nearCampBank&&!window.campReedQABaseline?')).replace(bridge,test+bridge)});
   });
   await p.goto(url.href);await p.waitForFunction(()=>window.__haigenWorldReady&&window.campShoreQA,undefined,{timeout:65000});
   const results=await p.evaluate(()=>window.campShoreQA());
   console.log(JSON.stringify({viewport:[width,height,deviceScaleFactor],results}));
   assert.equal(results.length,6);
   for(const f of results){
    assert.ok(f.styleEqual,JSON.stringify(f));
    if(f.name==='camp')assert.ok(f.changed>100&&f.submissions[1]<f.submissions[0]*.65,JSON.stringify(f));
    else assert.ok(!f.changed&&f.submissions[1]===f.submissions[0],JSON.stringify(f));
   }
   assert.deepEqual(errors,[]);await p.context().close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
