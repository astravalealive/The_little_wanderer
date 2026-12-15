'use strict';
const assert=require('node:assert/strict'), path=require('node:path'), fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const [root,out]=process.argv.slice(2).map(x=>path.resolve(x));
const files=['assets/dylan_adult_rabbit_8x8_transparent.png','assets/merchant/merchant-complete.png'];
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.CHROMIUM_EXE});
 try{
  const page=await browser.newPage();
  await page.route('http://127.0.0.1:8999/**',async route=>{
   const pathname=new URL(route.request().url()).pathname;
   if(pathname==='/')return route.fulfill({body:'<!doctype html><title>Isolated atlas verification</title>',contentType:'text/html'});
   const i=Number(pathname[1]), ext=pathname.slice(2);
   if(i>=files.length||!['.png','.webp'].includes(ext))return route.abort();
   const f=files[i], full=ext==='.png'?path.join(root,f):path.join(out,path.basename(f,'.png')+'.lossless.webp');
   return route.fulfill({path:full,contentType:ext==='.png'?'image/png':'image/webp'});
  });
  await page.goto('http://127.0.0.1:8999/');
  const pairs=await page.evaluate(async count=>{
   async function source(url,background){
    const im=new Image();im.src=url;await im.decode();
    const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
    const g=c.getContext('2d',{willReadFrequently:true});if(background){g.fillStyle=background;g.fillRect(0,0,c.width,c.height);}g.drawImage(im,0,0);
    const a=g.getImageData(0,0,c.width,c.height).data;
    return {w:c.width,h:c.height,data:a};
   }
   async function sha(a){
    const h=new Uint8Array(await crypto.subtle.digest('SHA-256',a));
    return Array.from(h,x=>x.toString(16).padStart(2,'0')).join('');
   }
   function assertDimensions(a,b){if(a.w!==b.w||a.h!==b.h)throw Error('Atlas dimensions changed');}
   const all=[];
   for(let i=0;i<count;i++){
    const a=await source('/'+i+'.png'),b=await source('/'+i+'.webp');
    assertDimensions(a,b);
    let changed=0, opaqueChanged=0, fullyTransparentChanged=0, alphaChanged=0, maxChannelDelta=0;
    for(let j=0;j+3<a.data.length;j+=4){
     const max=Math.max(...[0,1,2,3].map(k=>Math.abs(a.data[j+k]-b.data[j+k])));
     if(a.data[j+3]!==b.data[j+3])alphaChanged++;
     if(max){changed++;if(a.data[j+3]===255&&b.data[j+3]===255)opaqueChanged++;if(a.data[j+3]===0&&b.data[j+3]===0)fullyTransparentChanged++;maxChannelDelta=Math.max(maxChannelDelta,max);}
    }
    const composites={};
    for(const bg of ['#20382d','#b6ad94']){
     const c=await source('/'+i+'.png',bg),d=await source('/'+i+'.webp',bg);
     assertDimensions(c,d);
     let n=0, worst=0;for(let j=0;j<c.data.length;j+=4){
      const max=Math.max(...[0,1,2,3].map(k=>Math.abs(c.data[j+k]-d.data[j+k])));
      if(max)n++;worst=Math.max(worst,max);
     }
     composites[bg]={pixelsChanged:n,maxChannelDelta:worst};
    }
    all.push({w:a.w,h:a.h,pixels:a.w*a.h,changed,opaqueChanged,fullyTransparentChanged,alphaChanged,maxChannelDelta,composites,original:await sha(a.data),candidate:await sha(b.data),dimensionsMatch:true});
   }
   return all;
  },files.length);
  assert.equal(pairs.length,files.length);
  for(let i=0;i<pairs.length;i++){const src=files[i], alt=path.basename(src,'.png')+'.lossless.webp';console.log(JSON.stringify({...pairs[i],asset:src,srcBytes:fs.statSync(path.join(root,src)).size,variantBytes:fs.statSync(path.join(out,alt)).size}));}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
