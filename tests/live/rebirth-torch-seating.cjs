'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8941/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [w,h] of [[390,844],[1024,768]]){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),source=await response.text(),mark=' window.__v127Bridge={';assert.equal(source.split(mark).length,2);
   await r.fulfill({response,body:source.replace(mark,`
    window.torchFitQA={
     ready:()=>nordicFlameFrames.length===6&&nordicPostFrames.length===4,
     run(){
      state.daytime=105;
      const poses=[];
      let preview;
      for(let i=0;i<4;i++){
       const s={x:1610+i,y:1750,kind:'trailLantern',lit:true,kevLitUntil:150};
       const m=nordicTorchMount(s);
       for(let t=0;t<750;t+=125){
        const f=nordicTorchFlame(s,t,m),light=standaloneTorchNightLights(s,t)[0];
        poses.push({first:i,atlas:m.seed%4,base:[f.x+f.fw/2,f.y+f.fh],mouth:[m.fireX,m.bedY],
         zone:[m.top,m.top+132],light:light.slice(0,2),mid:[f.x+f.fw/2,f.y+f.fh*.47]});
       }
       const images=[],clips=[];
       const draw=ctx.drawImage,clip=ctx.clip;
       ctx.drawImage=function(im,...args){if(im===nordicFlames||im===nordicPosts)images.push(im===nordicFlames?'flame':'post');return draw.call(this,im,...args);};
       ctx.clip=function(...a){clips.push(1);return clip.call(this,...a);};
       ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.translate(55+85*i-s.x,158-s.y);
       drawNordicTorch(s);
       ctx.restore();ctx.drawImage=draw;ctx.clip=clip;
       s.damaged=true;
       const original=ctx.drawImage,off=[];
       ctx.drawImage=function(im,...a){if(im===nordicFlames||im===nordicPosts)off.push(im===nordicFlames?'flame':'post');};
       try{drawNordicTorch(s);}finally{ctx.drawImage=original;}
       poses.push({images,off,clips,offLight:standaloneTorchNightLights(s,0)});
      }
      if(${JSON.stringify(!!process.env.REBIRTH_QA_OUT)}){
       const c=document.createElement('canvas');c.width=360;c.height=164;
       c.getContext('2d').drawImage(ctx.canvas,0,0,360,164,0,0,360,164);
       preview=c.toDataURL('image/png');
      }
      return {poses,preview};
     }
    };
   `+mark)});
  });
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__v127UIReady&&torchFitQA.ready(),undefined,{timeout:55000});
  const {poses,preview}=await p.evaluate(()=>torchFitQA.run());
  const all=poses.filter(x=>x.mouth);
  assert.equal(all.length,24);assert.equal(new Set(all.map(x=>x.atlas)).size,4);
  for(const v of all){assert.ok(Math.hypot(v.base[0]-v.mouth[0],v.base[1]-v.mouth[1])<.001);assert.ok(v.mouth[1]-v.zone[0]>16&&v.mouth[1]-v.zone[0]<23);assert.deepEqual(v.light,v.mid);}
  for(const v of poses.filter(x=>x.images)){
   assert.deepEqual(v.images,['post','flame','post']);assert.equal(v.clips.length,2);
   assert.deepEqual(v.off,['post']);assert.deepEqual(v.offLight,[]);
  }
  if(preview)fs.writeFileSync(process.env.REBIRTH_QA_OUT+'/seated-'+w+'.png',Buffer.from(preview.split(',')[1],'base64'));
  assert.deepEqual(errors,[]);
  console.log('PASS all four torch cups, every flame frame, actual drawing order and extinguished torch',w,h);
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
