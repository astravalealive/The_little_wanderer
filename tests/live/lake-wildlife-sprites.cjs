'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
  ...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const page=await browser.newPage({viewport:{width:680,height:340}});
  await page.setContent('<style>body{margin:0;background:#18382f}</style><canvas width="680" height="340"></canvas>');
  await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'../../great-lake-wildlife.js'),'utf8')});
  const result=await page.evaluate(()=>{
   const art=[];
   const paint=window.HaigenLakeWildlife.paintFactory((w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;art.push(c);return c;
   });
   const c=document.querySelector('canvas'),ctx=c.getContext('2d');
   ctx.fillStyle='#284d45';ctx.fillRect(0,0,c.width,c.height);
   ctx.fillStyle='#9fba9c';ctx.font='600 15px system-ui';
   ctx.fillText('Eurasian beaver',23,33);ctx.fillText('European otter',23,140);ctx.fillText('In motion / feeding',23,248);
   for(let i=0;i<4;i++){
    const x=83+i*160,y=69;
    paint.swimming(ctx,{x,y,heading:0,kit:i===3,twig:i===2},'beaver',210*i);
    paint.swimming(ctx,{x,y:176,heading:0,mode:i===3?'eat':'surface'},'otter',155*i);
   }
   paint.swimming(ctx,{x:84,y:292,heading:-.46,twig:true},'beaver',220);
   paint.swimming(ctx,{x:242,y:292,heading:2.7,kit:true},'beaver',470);
   paint.swimming(ctx,{x:401,y:292,heading:.22,mode:'dive'},'otter',350);
   paint.swimming(ctx,{x:560,y:292,heading:-.40,mode:'eat'},'otter',390);
   // A single centre anchor is used for every frame. No clipping or matte.
   const frames=art.map(c=>{
    const g=c.getContext('2d'),pixels=g.getImageData(0,0,c.width,c.height).data;
    let l=c.width,r=-1,t=c.height,b=-1,h=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
     const i=(y*c.width+x)*4;
     if(!pixels[i+3])continue;
     l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
     h=(Math.imul(h,31)+x*11+y*7+pixels[i])|0;
    }
    return {w:c.width,h:c.height,l,r,t,b,hash:h};
   });
   return {frames,cache:art.length};
  });
  assert.equal(result.cache,7,'three frames per swimmer and one separate feeding pose');
  assert.equal(new Set(result.frames.map(p=>p.hash)).size,7);
  for(const f of result.frames)assert.ok(f.l>=2&&f.t>=2&&f.r<f.w-2&&f.b<f.h-2,JSON.stringify(f));
  const heights=w=>result.frames.filter(f=>f.w===w).map(f=>f.b-f.t+1);
  assert.ok(Math.min(...heights(100))>Math.max(...heights(108))+4,'beaver remains visibly deeper-bodied');
  if(process.env.LAKE_SPRITE_SHEET)await page.screenshot({path:process.env.LAKE_SPRITE_SHEET});
  console.log('PASS wildlife sprites: seven distinct cached frames, clear margins and different silhouettes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
