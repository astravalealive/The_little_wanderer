const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const original=fs.readFileSync(process.env.BASE_ENGINE,'utf8');
const old=original.slice(original.indexOf('function drawLakeHabitat(){'),original.indexOf('// V274: permanent mountain-fed river')).replace('function drawLakeHabitat(){','function qaOriginalHabitat(){');
(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
 await r.fulfill({response,body:s.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(m,old+`
 window.habitatQA=()=>{
  const cases=[[1320.25,1550.75,.81],[990.31,1310.42,.78],[810,1012,.66],[1180.77,1515.36,1.08]];
  const render=(f,x,y,s)=>{
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
   ctx.translate(W*.5,H*.5);ctx.scale(s,s);ctx.translate(-x,-y);
   f();const visible=[ctx.fillStyle,ctx.strokeStyle,ctx.lineWidth,ctx.lineCap,ctx.globalAlpha];
   ctx.restore();return {data:ctx.getImageData(0,0,W,H).data,visible};
  };
  const output=[];
  for(const a of cases){
    const before=render(qaOriginalHabitat,...a),after=render(drawLakeHabitat,...a);
    let changed=0,painted=0;for(let i=0;i<after.data.length;i+=4){if(after.data[i+3])painted++;for(let k=0;k<4;k++)if(before.data[i+k]!==after.data[i+k])changed++}
    output.push({view:a,changed,painted,pixels:after.data.length/4,styleEqual:JSON.stringify(before.visible)===JSON.stringify(after.visible)});
  }
  const oldMode=rebirthWoodlandMode;rebirthWoodlandMode=false;
  const legacy=render(drawLakeHabitat,...cases[0]),ref=render(qaOriginalHabitat,...cases[0]);
  rebirthWoodlandMode=oldMode;
  const t=performance.now();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.translate(-950,-1050);
  const runs=[];
  for(const label of ['original','cache','cache','original']){
    const f=label==='cache'?drawLakeHabitat:qaOriginalHabitat,theStart=performance.now();
    for(let j=0;j<6;j++)f();
    runs.push([label,(performance.now()-theStart)/6]);
  }ctx.restore();
  return {output,classic:legacy.data.every((v,i)=>v===ref.data[i]),runs,bedCount:lakeReedBeds.length,cacheBytes:rebirthHabitatBeds.reduce((n,a)=>n+a.byteLength,rebirthHabitatEast.byteLength)};
 };
 `+m)});});
 const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');await p.goto(url.href);await p.waitForFunction(()=>window.__haigenWorldReady&&window.habitatQA,undefined,{timeout:65000});
 const result=await p.evaluate(()=>habitatQA());console.log(JSON.stringify(result));
 assert.ok(result.output.every(a=>a.changed===0&&a.styleEqual));assert.ok(result.output.some(a=>a.painted>1000));assert.ok(result.classic);assert.deepEqual(errors,[]);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
