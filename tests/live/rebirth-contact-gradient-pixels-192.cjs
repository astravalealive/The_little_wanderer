'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {exactShadow}=require('./gradient-transform.cjs');
const opts=exactShadow(fs.readFileSync(process.argv[2]||'haigen-engine-v588.js','utf8'));
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 const page=await browser.newPage();
 const result=await page.evaluate(({base,variant})=>{
  const fn=text=>new Function('getter', 'const resolve=()=>getter();'+text.replace(/\bctx\b/g,'resolve()')+'return actorContactShadow;');
  const art=(alpha,shadow,offsetSwap=false)=>{
   const results=[];
   let ctx;
   const draw=fn(shadow)(()=>ctx);
   for(const dpr of [1,2,3])for(const [zoom,cameraX,cameraY] of [[.57,20.1,4.9],[.95,129.6,95.53],[1.85,-25.15,-32.2],[.33,11,9]])for(const rotated of [false,true]){
    const c=document.createElement('canvas');c.width=184*dpr;c.height=136*dpr;ctx=c.getContext('2d',{alpha});
    ctx.clearRect(0,0,c.width,c.height);
    for(let i=0;i<3;i++){ctx.fillStyle=['#6a8250','#625143','#3f6c73'][i];ctx.fillRect(i*c.width/3,0,c.width/3,c.height*.8);}
    const sequence=Array.from({length:27},(_,i)=>({
     x:((i*31.8)%176-cameraX)/zoom,y:((i*17.4)%122-cameraY)/zoom,
     w:[25,48,92,9,23,3,40,57,76][i%9],dir:['down','left','up','right'][i%4],
     m:i%3!==0,anim:171.23+i*73,pose:['low','animal','stand'][i%3]
    }));
    for(const [i,a] of sequence.entries()){
     ctx.save();ctx.setTransform(zoom*dpr,0,0,zoom*dpr,cameraX*dpr,cameraY*dpr);
     if(rotated)ctx.rotate((i%4-1.1)*.19);
     if(i%7===0)ctx.scale(-1,1);
     ctx.globalAlpha=[1,.73,.57,.15][i%4];
     if(i%5===0){ctx.beginPath();ctx.rect(a.x-13,a.y-2,24,6);ctx.clip();}
     draw(a.x,a.y,a.w,a.dir,a.m,a.anim,a.pose);
     ctx.restore();
    }
    // Test same-context reuse after a canvas reset; the second pad is drawn under a different CTM.
    if(offsetSwap){c.width=c.width;ctx=c.getContext('2d',{alpha});ctx.scale(dpr,dpr);draw(43,48,48,'left',true,520,'animal');}
    results.push(ctx.getImageData(0,0,c.width,c.height).data);
   }
   return results;
  };
  let scenes=0,channels=0,pixels=0,maxDelta=0,different=0;
  for(const alpha of [true,false])for(const reset of [false,true]){
   const a=art(alpha,base,reset),b=art(alpha,variant,reset);
   for(let i=0;i<a.length;i++){
    scenes++;channels+=a[i].length;pixels+=a[i].length/4;
    for(let j=0;j<a[i].length;j++)if(a[i][j]!==b[i][j]){
     different++;maxDelta=Math.max(maxDelta,Math.abs(a[i][j]-b[i][j]));
    }
   }
  }
  return {scenes,pixels,channels,different,maxDelta};
 },opts);
 console.log(JSON.stringify(result));assert.equal(result.different,0,'exact pixels at every sample');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
