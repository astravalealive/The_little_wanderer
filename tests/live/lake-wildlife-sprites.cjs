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
  assert.equal(result.cache,11,'seven source poses and exactly four cached underwater otter silhouettes');
  assert.equal(new Set(result.frames.map(p=>p.hash)).size,11);
  for(const f of result.frames)assert.ok(f.l>=2&&f.t>=2&&f.r<f.w-2&&f.b<f.h-2,JSON.stringify(f));
  const heights=w=>result.frames.filter(f=>f.w===w).map(f=>f.b-f.t+1);
  assert.ok(Math.min(...heights(100))>Math.max(...heights(108))+4,'beaver remains visibly deeper-bodied');
  const source='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'../../assets/great-lake-swimmers.png')).toString('base64');
  const checks=await page.evaluate(async source=>{
   const atlas=new Image();atlas.src=source;await atlas.decode();
   const c=document.querySelector('canvas'),ctx=c.getContext('2d');
   ctx.fillStyle='#213f38';ctx.fillRect(0,0,c.width,c.height);
   ctx.fillStyle='#c8d7bb';ctx.font='600 16px system-ui';
   ctx.fillText('Eurasian beaver',25,38);ctx.fillText('European otter',25,173);
   ctx.fillText('Swimming',56,134);ctx.fillText('Extended stroke',270,134);ctx.fillText('Young beaver',504,134);
   ctx.fillText('Swimming',56,277);ctx.fillText('Extended stroke',270,277);ctx.fillText('With a fish',504,277);
   const canvas=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o;};
   const pixels=canvas(360,116).getContext('2d');pixels.drawImage(atlas,0,0);
   const regions=[];
   for(let i=0;i<6;i++){
    const x=i%3*120,y=Math.floor(i/3)*58,r=pixels.getImageData(x,y,120,58).data;
    let l=120,h=-1,top=58,bottom=-1,opaque=0;
    for(let row=0;row<58;row++)for(let col=0;col<120;col++){
     if(r[(row*120+col)*4+3]===0)continue;
     l=Math.min(l,col);h=Math.max(h,col);top=Math.min(top,row);bottom=Math.max(bottom,row);opaque++;
    }
    regions.push({l,h,top,bottom,opaque});
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(atlas,x,y,120,58,25+i%3*220,38+Math.floor(i/3)*140,168,81.2);
    ctx.restore();
   }
   return {regions,width:atlas.naturalWidth,height:atlas.naturalHeight};
  },source);
  assert.equal(checks.width,360);assert.equal(checks.height,116);
  for(const f of checks.regions)assert.ok(f.opaque>600&&f.l>=2&&f.h<118&&f.top>=2&&f.bottom<56,JSON.stringify(f));
  assert.ok(checks.regions[2].opaque<checks.regions[0].opaque*.75,'the kit must stay smaller');
  const beaverSheet='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'../../assets/great-lake-beaver-directions.png')).toString('base64');
  const directional=await page.evaluate(async source=>{
   const a=new Image();a.src=source;await a.decode();
   const canvas=document.createElement('canvas');canvas.width=a.naturalWidth;canvas.height=a.naturalHeight;
   const g=canvas.getContext('2d');g.drawImage(a,0,0);
   const cells=[];
   for(let row=0;row<4;row++)for(let col=0;col<3;col++){
    const data=g.getImageData(col*104,row*94,104,94).data;
    let n=0,border=0,hash=0;
    for(let y=0;y<94;y++)for(let x=0;x<104;x++){
     const i=(y*104+x)*4;if(!data[i+3])continue;
     n++;if(x<4||y<4||x>=100||y>=90)border++;
     hash=(Math.imul(hash,31)+data[i]+x*11+y*17)|0;
    }
    cells.push({n,border,hash});
   }
   return {width:a.naturalWidth,height:a.naturalHeight,cells};
  },beaverSheet);
  assert.equal(directional.width,312);assert.equal(directional.height,376);
  assert.ok(directional.cells.every(f=>f.n>1000&&f.border===0));
  assert.equal(new Set(directional.cells.map(f=>f.hash)).size,12,'all six direction/gait pairs have two different poses');
  const otterSheet='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'../../assets/great-lake-otter-directions.png')).toString('base64');
  const otterAtlas=await page.evaluate(async source=>{
   const a=new Image();a.src=source;await a.decode();
   const c=document.createElement('canvas');c.width=a.naturalWidth;c.height=a.naturalHeight;
   const g=c.getContext('2d');g.drawImage(a,0,0);
   const cells=[];
   for(let row=0;row<4;row++)for(let col=0;col<3;col++){
    const d=g.getImageData(col*112,row*92,112,92).data;
    let n=0,border=0,h=0;
    for(let y=0;y<92;y++)for(let x=0;x<112;x++){
     const i=(y*112+x)*4;if(!d[i+3])continue;
     n++;if(x<4||x>=108||y<4||y>=88)border++;
     h=(Math.imul(h,31)+d[i]+x*11+y*17)|0;
    }
    cells.push({n,border,h});
   }
   return {w:c.width,h:c.height,cells};
  },otterSheet);
  assert.equal(otterAtlas.w,336);assert.equal(otterAtlas.h,368);
  for(const [i,f] of otterAtlas.cells.entries()){
   assert.equal(f.border,0);
   if(i===1||i===4)assert.equal(f.n,0,'side swim/catch uses the previous approved atlas');
   else assert.ok(f.n>1000,JSON.stringify(f));
  }
  assert.equal(new Set(otterAtlas.cells.filter(f=>f.n).map(f=>f.h)).size,10);
  if(process.env.LAKE_SPRITE_SHEET)await page.screenshot({path:process.env.LAKE_SPRITE_SHEET});
  console.log('PASS wildlife sprites: seven source poses and four tinted masks, clear margins and different silhouettes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
