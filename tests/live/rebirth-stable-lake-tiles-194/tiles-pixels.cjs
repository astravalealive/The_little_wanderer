'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const home=path.resolve(__dirname),url=new URL(process.env.REBIRTH_QA_URL);
assert.equal(url.hostname,'127.0.0.1');
const want='a44774bb54307810de487510ceabbd4ccfdac66d72c736a44e86441ed014ab8e';
const src=fs.readFileSync(path.join(home,'stable-canvas-lake-tiles.js'),'utf8');
const {transform}=require('./stable-atlas-transform.cjs');
const out=process.env.REBIRTH_QA_OUT||home;
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
 const results=[];
 try{
  for(const [w,h] of [[844,390],[1024,768]]){
   const p=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2});
   const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.addInitScript({content:'window.__atlasVisualWarm=true;\n'+src});
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
    assert.equal(crypto.createHash('sha256').update(s).digest('hex'),want);
    assert.equal(s.split(mark).length,2);
    const {base,trial}=transform(s);
    const wrap=f=>`function(ctx,W,H,cam,Z,motion){
      const worldZoom=()=>Z,haigenReducedMotion={matches:motion};
      function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
      ${f}
      drawLakeHabitat();
    }`;
    await r.fulfill({response,body:s.replace(mark,`
     window.atlasCompare=function(){
      const native=${wrap(base)},pixi=${wrap(trial)};
      const originalRain=state.weather.rain, originalTime=time;
      const c=document.createElement('canvas');c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
      const g=c.getContext('2d',{willReadFrequently:true});
      const viewpoints=[{x:1590.25,y:1650.25},{x:1440.75,y:1433.63},{x:1311.25,y:1300.75},{x:1221.375,y:1160.75},
         {x:1155.25,y:1030.75},{x:1300.125,y:1835.375},{x:2100.5,y:1090.125},{x:1984.875,y:1905.25}];
      const Z=worldZoom(),out=[],captures=[];
      const paint=(fn,p,zoom,t,rr,motion,wantImage)=>{
       state.weather.rain=rr;time=t;g.resetTransform();g.fillStyle='#405449';g.fillRect(0,0,c.width,c.height);
       g.strokeStyle='#aa9980';g.fillStyle='#5c624b';g.lineWidth=1;g.lineCap='butt';
       g.setTransform(zoom*dpr,0,0,zoom*dpr,(W/2-p.x*zoom)*dpr,(H/2-p.y*zoom)*dpr);
       const before=CachedLakePlants.info().stats.frames;fn(g,W,H,p,zoom,motion);
       const exitState=[g.strokeStyle,g.fillStyle,g.lineWidth,g.lineCap,g.getTransform().toString()];
       // Probe the retained current path without creating a different path.
       g.save();g.strokeStyle='#fdf3bb';g.lineWidth=2.4;g.stroke();g.restore();
       return {state:exitState,image:g.getImageData(0,0,c.width,c.height).data,pixi:CachedLakePlants.info().stats.frames-before,png:wantImage?c.toDataURL():null};
      };
      try{
       for(const [i,p] of viewpoints.entries())for(const mode of [0,1,2]){
        const t=1750+i*1611,rr=mode===1?1:0,mm=mode===2,z=Z*[1,1.17,.82][mode],sample=i===1&&mode===0;
        const x=paint(native,p,z,t,rr,mm,sample),y=paint(pixi,p,z,t,rr,mm,sample);
        let changed=0,over12=0,over32=0,total=0,darkened=0,mask=0,seamOver12=0,seamMask=0;
        const seamX=new Uint8Array(c.width),seamY=new Uint8Array(c.height);
        for(let j=0;j<c.width;j++){const v=((j/dpr-W*.5)/z+p.x)/192;seamX[j]=Math.abs(v-Math.round(v))*192*dpr*z<3;}
        for(let j=0;j<c.height;j++){const v=((j/dpr-H*.5)/z+p.y)/192;seamY[j]=Math.abs(v-Math.round(v))*192*dpr*z<3;}
        for(let k=0;k<x.image.length;k+=4){
         const a=x.image,b=y.image,d=Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]));
         const pp=k/4,near=seamX[pp%c.width]||seamY[Math.floor(pp/c.width)];
         if(a[k]!==64||a[k+1]!==84||a[k+2]!==73){mask++;if(near)seamMask++;}
         if(near&&d>12)seamOver12++;
         if(d)changed++;if(d>12)over12++;if(d>32)over32++;
         if(d>12&&b[k]+b[k+1]+b[k+2]<a[k]+a[k+1]+a[k+2])darkened++;
         total+=d;
        }
        out.push({i,mode,pixels:x.image.length/4,mask,changed,over12,over32,total,darkened,seamMask,seamOver12,pixi:y.pixi,exactState:JSON.stringify(x.state)===JSON.stringify(y.state)});
        if(sample)captures.push(x.png,y.png);
       }
      }finally{state.weather.rain=originalRain;time=originalTime;}
      return {out,captures,info:CachedLakePlants.info(),z:Z};
     };
    `+mark)});
   });
   url.searchParams.set('rebirth','woodland');
   await p.goto(url.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>!!window.__haigenWorldReady&&!!window.atlasCompare,undefined,{timeout:60000});
   const boot=await p.evaluate(()=>CachedLakePlants.info());assert.equal(boot.ready,true,JSON.stringify(boot));
   const result=await p.evaluate(()=>window.atlasCompare());
   const {captures,...data}=result;
   for(const [j,uri] of captures.entries())fs.writeFileSync(path.join(out,`plants-${w}-${j?'pixi':'canvas'}.png`),Buffer.from(uri.split(',')[1],'base64'));
   assert.ok(data.out.filter(r=>r.pixi===1).length>=9,JSON.stringify(data));
   assert.ok(data.out.every(x=>x.exactState),JSON.stringify(data));
   assert.deepEqual(errors,[]);
   results.push({w,h,...data});
   console.log(JSON.stringify({w,h,checks:data.out.length,drawn:data.out.filter(x=>x.pixi).length,changed:data.out.reduce((s,x)=>s+x.changed,0),over12:data.out.reduce((s,x)=>s+x.over12,0),over32:data.out.reduce((s,x)=>s+x.over32,0),info:data.info,z:data.z}));
   await p.close();
  }
  fs.writeFileSync(path.join(out,'tiles-pixels.json'),JSON.stringify(results));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
