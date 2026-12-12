'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const probe=`
 window.contourQA={
  run(){
   function oldShape(scale,g){
    const pts=[];
    for(let i=0;i<192;i++){
     const a=i*Math.PI*2/192,r=lakeRadius(a)*scale;
     pts.push([pond.x+Math.cos(a)*pond.rx*r,pond.y+Math.sin(a)*pond.ry*r]);
    }
    if(g.beginPath)g.beginPath();
    const last=pts[pts.length-1],first=pts[0];
    g.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
    for(let i=0;i<pts.length;i++){
     const p=pts[i],q=pts[(i+1)%pts.length];
     g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);
    }
    g.closePath();
   }
   const scales=[1,.73,lakeDeepArt.edge,.982,1.055];
   const counts=()=>{let n=0;return {g:{beginPath(){},moveTo(){},closePath(){},quadraticCurveTo(){n++;}},get:()=>n};};
   const c=counts();
   const prior=[...lakeContourPoints];
   const a=document.createElement('canvas'),b=document.createElement('canvas');
   a.width=b.width=cv.width;a.height=b.height=cv.height;
   const ga=a.getContext('2d',{willReadFrequently:true}),gb=b.getContext('2d',{willReadFrequently:true});
   let calls=0;const raw=lakeRadius;lakeRadius=(angle)=>{calls++;return raw(angle);};
   try{
    lakeContourPoints.clear();
    for(const s of scales)lakeShape(s,c.g);
    const cold=calls;
    for(let i=0;i<30;i++)for(const s of scales)lakeShape(s,c.g);
    const warm=calls-cold;
    for(let i=0;i<20;i++)lakeShape(.013+i*.002,c.g);
    const bounded=lakeContourPoints.size;
    const cases=[];
    for(const [x,y,z] of [[1388.3,1545.8,1.12],[978.25,806.5,.94],[225.125,1280.5,.45]]){
     for(const scale of scales)for(const makePath of [false,true]){
      const paint=(g,f)=>{
       g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);
       g.setTransform(cv.width/W,0,0,cv.height/H,cv.width/2+.25,cv.height/2-.75);
       g.scale(z,z);g.translate(-x,-y);
       g.fillStyle='#3ca5c7';g.strokeStyle='#3b647d';g.lineWidth=2.3;
       if(makePath){const path=new Path2D();f(scale,path);g.clip(path);g.fillRect(x-W/z,y-H/z,2*W/z,2*H/z);}
       else{f(scale,g);g.fill();g.stroke();}
       g.restore();return g.getImageData(0,0,cv.width,cv.height).data;
      };
      const older=paint(ga,oldShape),newer=paint(gb,lakeShape);
      const ink=newer.some((v,i)=>i%4===3&&v!==0);
      cases.push({scale,view:[x,y,z],makePath,ink,exact:older.every((v,i)=>v===newer[i])});
     }
    }
    return {cold,warm,bounded,cases};
   }finally{lakeRadius=raw;lakeContourPoints.clear();for(const [k,v] of prior)lakeContourPoints.set(k,v);}
  }
 };
`;
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,probe+mark)});});
  const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8962/haigen.html');assert.equal(url.hostname,'127.0.0.1');
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.contourQA,null,{timeout:65000});
  const r=await p.evaluate(()=>contourQA.run());
  console.log(JSON.stringify({width,height,...r}));
  assert.equal(r.cold,192*5);assert.equal(r.warm,0);assert.equal(r.bounded,8);
  assert.ok(r.cases.every(x=>x.exact),'A contour or World/Canvas stencil changed a pixel');
  assert.ok(r.cases.some(x=>x.ink&&x.makePath)&&r.cases.some(x=>x.ink&&!x.makePath));
  assert.deepEqual(errors,[]);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
