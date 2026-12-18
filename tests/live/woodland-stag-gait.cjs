'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8891/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const resp=await r.fetch(),src=await resp.text(),anchor=' window.__v127Bridge={';
  assert.equal(src.split(anchor).length,2);
  await r.fulfill({response:resp,body:src.replace(anchor,`
    window.stagGaitQA={
     verify(){
      pageSuspended=true;time=5000;cam.x=601;cam.y=863;
      const raw=document.createElement('canvas');raw.width=576;raw.height=76;
      const g=raw.getContext('2d');g.drawImage(wildlifeMotionSheet,0,13*76,576,76,0,0,576,76);
      const sheet=prepareWoodlandStagCels(),c=sheet.getContext('2d');
      const A=g.getImageData(0,0,576,76).data,B=c.getImageData(0,0,576,76).data;
      const bottom=[],drop=[0,1,1,1,3,1];let removed=0,changed=0;
      for(let j=0;j<6;j++){
       let support=-1;
       for(let y=0;y<76;y++)for(let x=0;x<96;x++){
        const was=(y*576+j*96+x)*4;
        const now=((y+drop[j])*576+j*96+x)*4;
        if(B[was+3])support=Math.max(support,y);
        if(!A[was+3])continue;
        if(y+drop[j]>=76||!B[now+3]){removed++;continue;}
        if([0,1,2,3].some(k=>A[was+k]!==B[now+k]))changed++;
       }
       bottom.push(support);
      }
      const input=[],transform=[],originalDraw=ctx.drawImage,originalScale=ctx.scale,originalTranslate=ctx.translate;
      ctx.drawImage=function(im,...args){if(im===sheet)input.push(args);return originalDraw.call(this,im,...args);};
      ctx.scale=function(...args){transform.push(['scale',...args]);return originalScale.call(this,...args);};
      ctx.translate=function(...args){transform.push(['shift',...args]);return originalTranslate.call(this,...args);};
      const traces=[];
      const d={x:662,y:830,face:1,placed:true,gait:0,walking:true,scaredUntil:0,alertUntil:0};
      woodlandDeer.splice(0,woodlandDeer.length,d);
      try{
       for(const face of [1,-1])for(const flee of [false,true]){
        d.face=face;d.scaredUntil=flee?8000:0;
        for(let j=0;j<6;j++){
         input.length=transform.length=0;d.gait=((flee?100:156)*j+.25)/150;
         drawWoodlandDeer();
         traces.push({face,flee,j,cel:input[0],transforms:transform.slice()});
        }
       }
       input.length=0;d.walking=false;d.scaredUntil=9000;d.gait=45;drawWoodlandDeer();
       const stationary=input[0]?.[0];
       const seen=new Set();let moved=0,wet=0;
       Object.assign(state,{x:705.39,y:941.17,daytime:54,autonomy:false});
       incaActor.ready=false;workshopPlan().departed=true;Object.assign(companions[1],{x:2400,y:2100});
       Object.assign(d,{x:661,y:834,homeX:661,homeY:834,targetX:661,targetY:834,phase:0,gait:0,pause:0,scaredUntil:0,alertUntil:0});
       for(let k=0;k<48;k++){
        const before={x:d.x,y:d.y};time+=50;updateWoodlandDeer(50);
        moved+=dist(before,d);if(!woodlandDeerDry(d.x,d.y))wet++;
        input.length=0;drawWoodlandDeer();
        if(d.walking&&input[0])seen.add(input[0][0]/96);
       }
       const contact=document.createElement('canvas');contact.width=576;contact.height=76;
       contact.getContext('2d').drawImage(sheet,0,0);
       return {bottom,removed,changed,stationary,traces,moved,wet,seen:[...seen],contact:contact.toDataURL('image/png')};
      }finally{ctx.drawImage=originalDraw;ctx.scale=originalScale;ctx.translate=originalTranslate;}
     }
    };
  `+anchor)});
 });
 await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__wildlifeMotionReady&&window.stagGaitQA,null,{timeout:70000});
 const g=await p.evaluate(()=>stagGaitQA.verify());
 assert.deepEqual(g.bottom,[75,75,75,75,75,75]);assert.equal(g.removed,98);assert.equal(g.changed,0);assert.equal(g.stationary,0);
 assert.equal(g.traces.length,24);
 assert.equal(g.wet,0);assert.ok(g.moved>90&&g.seen.length===6,JSON.stringify({moved:g.moved,seen:g.seen}));
 for(const v of g.traces){
  assert.equal(v.cel[0],v.j*96);
  assert.deepEqual(v.cel.slice(1,4),[0,96,76]);
  assert.deepEqual(v.transforms,[['shift',662,836],['scale',v.face,1]]);
 }
 if(process.env.STAG_CAPTURE)fs.writeFileSync(process.env.STAG_CAPTURE+'/'+width+'-stag-six-cels.png',Buffer.from(g.contact.split(',')[1],'base64'));
 assert.deepEqual(errors,[]);console.log(width,height,'six connected cels, 98 detached pixels gone, fixed hoof anchor; actual dry retreat',Math.round(g.moved),g.seen);
 await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
