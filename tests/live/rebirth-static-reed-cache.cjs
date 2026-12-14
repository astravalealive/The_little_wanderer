'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');

function hook(source,renderer='raster'){
 assert.ok(['raster','vector'].includes(renderer));
 const begin=' // V268: sheltered reed sanctuary';
 const end=' // Continuous eastern bank fringe';
 const l=source.indexOf(begin),r=source.indexOf(end,l);
 assert.ok(l>0&&r>l&&source.lastIndexOf(begin)===l);
 const original=source.slice(l,r);
 function replace(s,a,b){assert.equal(s.split(a).length,2,a);return s.replace(a,b);}
 const bake=replace(original,
  'for(let z=0;z<lakeReedBeds.length;z++){',
  'for(const z of indices){').replace('  if(outside?.(p))continue;','')
  .replaceAll('ctx.','g.').replaceAll('ellipse(','testOval(g,');
 const support=80,size=256;
 const render=renderer==='vector'?'testVectorReeds':'testStaticReeds';
 const vectorCode=renderer==='vector'?require('./rebirth-static-reed-vector-hook.cjs'):'';
 const code=`
 function testOval(g,x,y,rx,ry,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
 }
 function testBake(g,indices){${bake}}
 function testDirect(outside){${original}}
 let testReedOn=false,testReedScale=2,testReedBins=null;
 const testReedTiles=new Map(),testReedStats={hits:0,misses:0,coldMs:0,evictions:0};
 function testReedKey(x,y){return x+','+y;}
 function testReedIndex(){
  const bins=new Map();
  for(let i=0;i<lakeReedBeds.length;i++){
   const p=lakeReedBeds[i];
   for(let y=Math.floor((p.y-${support})/${size});y<=Math.floor((p.y+${support})/${size});y++)
    for(let x=Math.floor((p.x-${support})/${size});x<=Math.floor((p.x+${support})/${size});x++){
     const key=testReedKey(x,y);
     if(!bins.has(key))bins.set(key,[]);
     bins.get(key).push(i);
    }
  }
  return bins;
 }
 function testStaticReeds(){
  if(!testReedBins)testReedBins=testReedIndex();
  const z=worldZoom(),left=cam.x-W/(2*z),right=cam.x+W/(2*z),top=cam.y-H/(2*z),bottom=cam.y+H/(2*z);
  ctx.save();ctx.imageSmoothingEnabled=true;
  for(let y=Math.floor(top/${size});y<=Math.floor(bottom/${size});y++)
   for(let x=Math.floor(left/${size});x<=Math.floor(right/${size});x++){
    const at=testReedKey(x,y),indices=testReedBins.get(at);
    if(!indices)continue;
    const key=at+'|'+ctx.lineCap+'|'+ctx.lineJoin+'|'+ctx.miterLimit;
    let tile=testReedTiles.get(key);
    if(tile){testReedStats.hits++;testReedTiles.delete(key);}
    else{
     const t=performance.now(),gcv=document.createElement('canvas'),s=testReedScale;
     gcv.width=gcv.height=${size}*s;
     const g=gcv.getContext('2d');
     g.setTransform(s,0,0,s,-x*${size}*s,-y*${size}*s);
     g.lineCap=ctx.lineCap;g.lineJoin=ctx.lineJoin;g.miterLimit=ctx.miterLimit;
     testBake(g,indices);tile=gcv;testReedStats.coldMs+=performance.now()-t;testReedStats.misses++;
    }
    testReedTiles.set(key,tile);
    if(testReedTiles.size>18){testReedStats.evictions++;testReedTiles.delete(testReedTiles.keys().next().value);}
    ctx.drawImage(tile,x*${size},y*${size},${size},${size});
   }
  ctx.restore();
 }
 ${vectorCode}
 window.qaReedToggle=(on,scale)=>{
  if(scale&&scale!==testReedScale){testReedTiles.clear();testReedScale=scale;}
  testReedOn=!!on;idleTime=0;
 };
 window.qaReedStats=()=>({...testReedStats,tiles:testReedTiles.size});
 window.qaReedPixels=(views,scale)=>{
  window.qaReedToggle(false,scale);
  const results=[];
  for(const [x,y,factor] of views){
   const prev={...cam},zoom=cameraZoom;
   Object.assign(cam,{x,y});cameraZoom=factor;
   const z=worldZoom(),bounds=[W/(2*z)+96,H/(2*z)+96];
   function draw(candidate){
    ctx.save();
    ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
    ctx.fillStyle='#44787b';ctx.fillRect(0,0,W,H);
    ctx.translate(W*.5,H*.5);ctx.scale(z,z);ctx.translate(-x,-y);
    ctx.lineCap='round';ctx.lineJoin='miter';
    if(candidate)${render}();
    else testDirect(p=>Math.abs(p.x-x)>bounds[0]||Math.abs(p.y-y)>bounds[1]);
    ctx.restore();
    return ctx.getImageData(0,0,cv.width,cv.height);
   }
   const a=draw(false),b=draw(true),counts=[0,0,0,0],seams=[0,0];
   let painted=0,err=0,peak=0,missing=0;
   for(let i=0;i<a.data.length;i+=4){
    const p=i/4,worldX=x+((p%a.width+.5)*W/a.width-W*.5)/z,worldY=y+((Math.floor(p/a.width)+.5)*H/a.height-H*.5)/z;
    const seam=Math.min(Math.abs(worldX-Math.round(worldX/${size})*${size}),Math.abs(worldY-Math.round(worldY/${size})*${size}))<2.5;
    const v=a.data[i]!==68||a.data[i+1]!==120||a.data[i+2]!==123;
    if(v)painted++;
    if(v&&b.data[i]===68&&b.data[i+1]===120&&b.data[i+2]===123)missing++;
    const d=Math.max(Math.abs(a.data[i]-b.data[i]),Math.abs(a.data[i+1]-b.data[i+1]),Math.abs(a.data[i+2]-b.data[i+2]));
    if(d>0)counts[0]++;if(d>8)counts[1]++;if(d>20)counts[2]++;if(d>40)counts[3]++;
    if(d>20&&seam)seams[0]++;if(v&&seam)seams[1]++;
    err+=d;peak=Math.max(peak,d);
   }
   results.push({view:[x,y,factor],size:[a.width,a.height],counts,seams,painted,err,peak,missing});
   Object.assign(cam,prev);cameraZoom=zoom;
  }
  return {scale,results,...window.qaReedStats()};
 };
 `;
 const bridge=' window.__v127Bridge={';
 assert.equal(source.split(bridge).length,2);
 return (source.slice(0,l)+
  ' if(testReedOn&&re&&rebirthLastEastReed>=0&&ctx.globalAlpha===1&&ctx.globalCompositeOperation==="source-over"&&!ctx.getLineDash().length){'+render+'();}else{\n'+original+'}\n'+source.slice(r))
  .replace(bridge,code+bridge);
}
module.exports={hook};

if(require.main===module){
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
 const root=path.resolve(__dirname,'../..');
 const sha=b=>createHash('sha256').update(b).digest('hex');
 const full=fs.readFileSync(path.join(root,'haigen-engine-v588.js'));
 const renderer=process.env.REED_RENDERER||'raster';
 const source=hook(full.toString(),renderer);
 const output=process.env.OUT_DIR;
 const url=new URL(process.env.REBIRTH_URL||'http://127.0.0.1:8962/haigen.html');
 assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('rebirth','woodland');
 (async()=>{
  const views=[[1355.5379561387363,1786.3053648773823,.56],[1365.37,1793.52,.56],[1430.125,1644.275,.91],[1455,1555,.91],[1180.77,1515.36,2.2],[863,1105,1.16]];
  const records=[];
  const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});
  try{
   for(const [width,height,deviceScaleFactor] of [[844,390,1],[390,844,2],[1024,768,2]]){
    const p=await b.newPage({viewport:{width,height},deviceScaleFactor,hasTouch:true,isMobile:true});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
    await p.route('**/haigen-engine-v588.js?*',async r=>{
     const res=await r.fetch();assert.equal(sha(await res.body()),sha(full));await r.fulfill({response:res,body:source});
    });
    await p.goto(url.href);await p.waitForFunction(()=>window.__haigenWorldReady&&window.qaReedPixels,undefined,{timeout:65000});
    for(const scale of renderer==='vector'?[2]:[2,3]){
     const result=await p.evaluate(([v,s])=>window.qaReedPixels(v,s),[views,scale]);
     records.push({layout:[width,height,deviceScaleFactor],renderer,...result});
     console.log(JSON.stringify(records.at(-1)));
    }
    assert.deepEqual(errors,[]);await p.context().close();
   }
  }finally{await b.close();}
  if(output){fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'pixels.json'),JSON.stringify(records,null,2));}
 })().catch(e=>{console.error(e);process.exitCode=1;});
}
