'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8798/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]]){
  const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  // Exercise the previous shipped atlas on the real new-art failure path.
  await page.route('**/wolf-fang-guardian-atlas-199.webp?*',r=>r.abort());
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=process.env.CANDIDATE_JS?fs.readFileSync(process.env.CANDIDATE_JS,'utf8'):await response.text(),marker=' window.__v127Bridge={';
   assert.equal(s.split(marker).length,2);
   await r.fulfill({response,body:s.replace(marker,`
    window.guardianStyleQA={
     ready:()=>greyfangAtlasReady&&!!wolfFangCoat,
     compare(){
      const g=wolfFangCoat.getContext('2d'),c=document.createElement('canvas');c.width=840;c.height=420;
      const h=c.getContext('2d');h.drawImage(greyfangAtlas,0,0);
      let alphaDrift=0,total=0,avgRatio=0,contrast=0;
      for(let row=0;row<4;row++)for(let col=0;col<8;col++){
       const a=h.getImageData(col*105,row*105,105,105).data,b=g.getImageData(col*105,row*105,105,105).data;
       let l1=0,l2=0,count=0,low=255,high=0;
       for(let i=0;i<a.length;i+=4){
        if(a[i+3]!==b[i+3])alphaDrift++;
        if(a[i+3]<245)continue;
        const intensity=(b[i]+b[i+1]+b[i+2])/3;
        l1+=(a[i]+a[i+1]+a[i+2])/3;l2+=intensity;count++;low=Math.min(low,intensity);high=Math.max(high,intensity);
       }
       if(count>50&&l2<l1)total++;
       avgRatio+=l2/l1/32;contrast+=high-low;
      }
      const old=ctx.drawImage,calls=[];let body;
      const wolf=beasts.find(isWolfFang);
      ctx.drawImage=(asset,...args)=>{calls.push({isNew:asset===wolfFangCoat,args});};
      try{
       for(const dir of ['right','left','down','up'])drawGreyfangAtlas({...wolf,dir,mode:'confronting',anim:120});
       for(const dir of ['right','left','down','up'])drawGreyfangAtlas({...wolf,dir,mode:'guardianCharge',anim:600});
       const before=calls.length;
       drawBeast({...wolf,identity:'wild-qa',name:'Wild wolf',mode:'patrol',anim:20});
       body={wildUsesGuardian:calls.slice(before).some(c=>c.isNew),poses:calls.slice(0,8),x:wolf.x,y:wolf.y};
      }finally{ctx.drawImage=old;}
      return {alphaDrift,total,avgRatio,contrast,...body,count:beasts.filter(isWolfFang).length,ally:campAnimalAlly(wolf)};
     },
     focus(dir){const w=beasts.find(isWolfFang);state.autonomy=false;state.resting=false;state.daytime=22;w.dir=dir;w.mode='watching';cam.x=w.x+36;cam.y=w.y+12;cameraDetached=true;chartSurvey=true;},
    };
   `+marker)});
  });
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.guardianStyleQA?.ready(),null,{timeout:45000});
  const v=await page.evaluate(()=>guardianStyleQA.compare());
  assert.equal(v.alphaDrift,0);assert.equal(v.total,32);
  assert.ok(v.avgRatio>.35&&v.avgRatio<.62,JSON.stringify(v));
  assert.ok(v.contrast>32*24&&v.ally&&v.count===1&&!v.wildUsesGuardian,JSON.stringify(v));
  assert.equal(v.poses.map(c=>c.args[1]).join(','),'0,105,210,315,0,105,210,315');
  assert.ok(v.poses.every(c=>c.isNew&&Math.abs(c.args[6]-140.4)<.01&&c.args[7]===135&&Math.abs((c.args[5]+130)-(v.y+5))<=.51),JSON.stringify(v));
  await page.evaluate(()=>guardianStyleQA.focus('down'));
  if(process.env.WOLF_SCREEN_DIR)await page.screenshot({path:process.env.WOLF_SCREEN_DIR+'/wolf-'+width+'.png'});
  assert.deepEqual(errors,[]);
  console.log('PASS',width,height,'all 32 darker poses preserve alpha, four facing anchors stable; named guardian only; luminance ratio',v.avgRatio.toFixed(2));
  await page.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
