'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const {exactHabitat}=require('./habitat-transform.cjs');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8930/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const out=process.env.REBIRTH_QA_OUT;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
 const a=[];
 for(const [w,h] of [[844,390],[1024,768]]){
  const page=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   assert.equal(createHash('sha256').update(source).digest('hex'),'c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5');
   const {base,trial}=exactHabitat(source);
   const make=(f)=>`
   function(ctx,W,H,cam,Z,motion){
    const worldZoom=()=>Z,haigenReducedMotion={matches:motion};
    function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
    ${f}
    drawLakeHabitat();
   }`;
   await r.fulfill({response,body:source.replace(mark,`
    window.habitatQA={
     run(viewpoints){
      const baseline=${make(base)},candidate=${make(trial)};
      const originalRain=state.weather.rain,originalTime=time;
      const c=document.createElement('canvas');c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
      const g=c.getContext('2d',{willReadFrequently:true});
      let count=0;
      for(const k of ['fill','stroke']){
       const f=g[k];g[k]=function(...args){count++;return Reflect.apply(f,this,args);};
      }
      let baselineCalls=0,candidateCalls=0,scenes=0,diff=0,maxDelta=0,pixels=0,stateMismatches=0,minRetained=1;
      const paint=(what,p,z,t,alpha,motion,year)=> {
       state.weather.rain=year;time=t;g.resetTransform();g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);
       if(alpha<1){g.fillStyle='#43657e';g.fillRect(0,0,c.width,c.height);}
       g.globalAlpha=alpha;g.strokeStyle='#aa9980';g.fillStyle='#5c624b';g.lineWidth=1;g.lineCap='butt';
       g.setTransform(z*dpr,0,0,z*dpr,(W/2-p.x*z)*dpr,(H/2-p.y*z)*dpr);
       count=0;what(g,W,H,p,z,motion);
       const stats={count,fill:g.fillStyle,stroke:g.strokeStyle,width:g.lineWidth,cap:g.lineCap,alpha:g.globalAlpha};
       // Observe the current native path without adding a new path.
       g.save();g.strokeStyle='#fdf3bb';g.lineWidth=2.4;g.stroke();g.restore();
       return {stats,data:g.getImageData(0,0,c.width,c.height).data};
      };
      const z=worldZoom();
      try{
       for(const [j,p] of viewpoints.entries())for(const variant of [0,1,2]){
        const t=1750+j*1611,alpha=variant===1?.78:1,motion=variant===2,year=variant===1?1:0,Z=z*[1,1.17,.82][variant];
        const x=paint(baseline,p,Z,t,alpha,motion,year),y=paint(candidate,p,Z,t,alpha,motion,year);
        const {count:k,...q}=x.stats,{count:l,...v}=y.stats;
        if(JSON.stringify(q)!==JSON.stringify(v))stateMismatches++;
        baselineCalls+=k;candidateCalls+=l;minRetained=Math.min(minRetained,l/k);
        for(let n=0;n<x.data.length;n++)if(x.data[n]!==y.data[n]){
         diff++;maxDelta=Math.max(maxDelta,Math.abs(x.data[n]-y.data[n]));
        }
        scenes++;pixels+=x.data.length/4;
       }
      }finally{state.weather.rain=originalRain;time=originalTime;}
      return {scenes,pixels,diff,maxDelta,stateMismatches,baselineCalls,candidateCalls,minRetained};
     }
    };
   `+mark)});
  });
  const u=new URL(url);u.searchParams.set('rebirth','woodland');await page.goto(u.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.habitatQA,undefined,{timeout:60000});
  let viewpoints=[{x:1590.25,y:1650.25},{x:1440.75,y:1433.63},{x:1311.25,y:1300.75},{x:1221.375,y:1160.75},{x:1155.25,y:1030.75},{x:1300.125,y:1835.375},{x:2100.5,y:1090.125},{x:1984.875,y:1905.25}];
  if(process.env.REBIRTH_BASE_PATH){
   const rows=JSON.parse(fs.readFileSync(process.env.REBIRTH_BASE_PATH+'/'+w+'-pass1-clear.json','utf8')).samples.filter(x=>x[0]!=='parked'&&x[11]>.2);
   viewpoints=[...viewpoints,...Array.from({length:5},(_,i)=>{const r=rows[Math.floor((rows.length-1)*i/4)];return {x:r[9]+.25,y:r[10]+.375};})];
  }
  const result=await page.evaluate(v=>window.habitatQA.run(v),viewpoints);
  a.push({w,h,viewpoints,result}); console.log(JSON.stringify({w,h,result}));
  if(process.env.STRICT) assert.equal(result.diff,0,JSON.stringify(result));assert.equal(result.stateMismatches,0,JSON.stringify(result));
  await page.close();
 }
 console.log(JSON.stringify(a));if(out)fs.writeFileSync(out,JSON.stringify(a)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
