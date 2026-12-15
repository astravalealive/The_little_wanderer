'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const before=fs.readFileSync(process.env.REBIRTH_BASELINE,'utf8');
const addr=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8963/haigen.html');
assert.equal(addr.hostname,'127.0.0.1');
const slice=s=>s.slice(s.indexOf('function paintRebirthUnderstory('),s.indexOf('// Original woodland assets share'));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXE,args:['--no-sandbox']});
try {
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';
  assert.equal(s.split(mark).length,2);assert.ok(slice(s).includes('damp=run*'));
  await r.fulfill({response,body:s.replace(mark,slice(before).replace('function paintRebirthUnderstory(','function baselineUnderstory(')+`
  window.bankQA=()=>{
   // Capture the exact 97x97 paint lattice used by cached floor chunks.
   const stats={changed:0,alpha:0,outside:0,peak:0,edge:0,warm:0,cool:0};
   const grab=(fn,x,y)=>{let a=null;fn({drawImage:(c)=>{a=c.getContext('2d').getImageData(0,0,97,97).data}},x,y,512);return a;};
   const next=new Map();
   for(let iy=0;iy<=4;iy++)for(let ix=0;ix<=4;ix++){
    const x0=ix*512,y0=iy*512,key=ix+','+iy,a=grab(baselineUnderstory,x0,y0),b=grab(paintRebirthUnderstory,x0,y0);
    if(!a&&!b)continue;if(!a||!b)throw Error('Mismatched culling');
    next.set(key,b);
    for(let j=0;j<97;j++)for(let i=0;i<97;i++){
     const x=x0+i*512/96,y=y0+j*512/96,k=(j*97+i)*4;
     if(a[k+3]!==b[k+3])stats.alpha++;
     const d=[0,1,2].map(h=>b[k+h]-a[k+h]);
     if(d.every(v=>v===0))continue;
     stats.changed++;
     stats.peak=Math.max(stats.peak,...d.map(Math.abs));
     if(x<=550||x>=1320||y<=720||y>=1660)stats.outside++;
     if(d[0]>4&&d[2]<0)stats.warm++;
     if(d[0]<-4&&d[2]>4)stats.cool++;
    }
   }
   for(let iy=0;iy<=4;iy++)for(let ix=0;ix<=4;ix++){
    const a=next.get(ix+','+iy),r=next.get((ix+1)+','+iy),d=next.get(ix+','+(iy+1));if(!a)continue;
    for(let j=0;j<97;j++)for(let h=0;h<4;h++){
     if(r&&a[(j*97+96)*4+h]!==r[(j*97)*4+h])stats.edge++;
     if(d&&a[(96*97+j)*4+h]!==d[j*4+h])stats.edge++;
    }
   }
   return stats;
  };
  `+mark)});
 });
 for(const mode of ['woodland','classic']){
  addr.searchParams.set('rebirth',mode);
  await p.goto(addr.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.bankQA,undefined,{timeout:60000});
  const q=await p.evaluate(()=>bankQA());console.log(mode,q);
  assert.equal(q.outside+q.alpha+q.edge,0);
  if(mode==='classic')assert.equal(q.changed,0);
  else assert.ok(q.changed>4000&&q.cool>300&&q.warm>100);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
