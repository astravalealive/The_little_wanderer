const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const original=fs.readFileSync(process.env.BASE_ENGINE,'utf8');
const old=original.slice(original.indexOf('function drawLakeHabitat(){'),original.indexOf('// V274: permanent mountain-fed river')).replace('function drawLakeHabitat(){','function qaOriginalHabitat(){');
(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
 await r.fulfill({response,body:s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(m,old+`
 window.habitatQA=()=>{
  const cases=[[1455,1555,.91],[863,1105,1.16],[810,1012,1.7],[1180.77,1515.36,2.2],[-398,-608,1],[995,930,.8]];
  const render=(f,x,y,s)=>{
   const prev={...cam},zoom=cameraZoom;Object.assign(cam,{x,y});cameraZoom=s;
   ctx.save();ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);ctx.clearRect(0,0,W,H);
   ctx.translate(W*.5,H*.5);const z=worldZoom();ctx.scale(z,z);ctx.translate(-x,-y);
   let drawCalls=0;const fill=ctx.fill,stroke=ctx.stroke;
   ctx.fill=function(...args){drawCalls++;return fill.apply(this,args);};
   ctx.stroke=function(...args){drawCalls++;return stroke.apply(this,args);};
   try{f();}finally{ctx.fill=fill;ctx.stroke=stroke;}
   const visible=[ctx.fillStyle,ctx.strokeStyle,ctx.lineWidth,ctx.lineCap,ctx.globalAlpha];
   ctx.restore();Object.assign(cam,prev);cameraZoom=zoom;return {data:ctx.getImageData(0,0,cv.width,cv.height).data,visible,drawCalls};
  };
  const output=[];
  for(const a of cases){
    const before=render(qaOriginalHabitat,...a),after=render(drawLakeHabitat,...a);
    let changed=0,painted=0;for(let i=0;i<after.data.length;i+=4){if(after.data[i+3])painted++;for(let k=0;k<4;k++)if(before.data[i+k]!==after.data[i+k])changed++}
    output.push({view:a,changed,painted,beforeCalls:before.drawCalls,afterCalls:after.drawCalls,pixels:after.data.length/4,styleEqual:JSON.stringify(before.visible)===JSON.stringify(after.visible)});
  }
  const oldMode=rebirthWoodlandMode;rebirthWoodlandMode=false;
  const legacy=render(drawLakeHabitat,...cases[0]),ref=render(qaOriginalHabitat,...cases[0]);
  rebirthWoodlandMode=oldMode;
  const prev={...cam};Object.assign(cam,{x:863,y:1105});ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.translate(W*.5,H*.5);ctx.scale(worldZoom(),worldZoom());ctx.translate(-cam.x,-cam.y);
  const runs=[];
  for(const label of ['original','culled','culled','original']){
    const f=label==='culled'?drawLakeHabitat:qaOriginalHabitat,theStart=performance.now();
    for(let j=0;j<6;j++)f();
    runs.push([label,(performance.now()-theStart)/6]);
  }ctx.restore();Object.assign(cam,prev);
  return {output,classic:legacy.data.every((v,i)=>v===ref.data[i]),runs,bedCount:lakeReedBeds.length};
 };
 `+m)});});
 const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');await p.goto(url.href);await p.waitForFunction(()=>window.__haigenWorldReady&&window.habitatQA,undefined,{timeout:65000});
 const result=await p.evaluate(()=>habitatQA());console.log(JSON.stringify({width,height,...result}));
 assert.ok(result.output.every(a=>a.changed===0&&a.styleEqual&&a.afterCalls<=a.beforeCalls));assert.ok(result.output.some(a=>a.painted>1000&&a.afterCalls<a.beforeCalls*.45));assert.ok(result.classic);assert.deepEqual(errors,[]);await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
