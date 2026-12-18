'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1','test with disposable saves');
const raw=fs.readFileSync(require('node:path').join(__dirname,'../../haigen-engine-v588.js'),'utf8');
assert.ok(!raw.includes('A9964C61-7114-4277-A835-3C3A4A72E343.png')&&!raw.includes("assets/coop-woodland.png"),'no active old tower or coop');
assert.ok(!raw.includes('const w=85+tier*12,h=73+tier*12'),'no flat coop fallback');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height] of [[390,844],[1024,768]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:width>400?'reduce':'no-preference'}),paths=[],errors=[];
   p.on('request',r=>paths.push(r.url()));p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/lookout-weathered.webp?*',r=>r.request().url().includes('retry=1')?r.continue():r.abort());
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const a=await r.fetch(),s=await a.text(),key=' window.__v127Bridge={';assert.equal(s.split(key).length,2);
    await r.fulfill({response:a,body:s.replace(key,`
     window.woodlandStyleQA={
      pixel(p){const b=gameCanvas.getBoundingClientRect(),z=worldZoom();
       return {x:b.left+(W/2+(p.x-cam.x)*z)*b.width/W,y:b.top+(H/2+(p.y-cam.y)*z)*b.height/H};
      },
      init(){
       pageSuspended=true;state.autonomy=false;state.resting=false;state.campClearingDone=true;
       state.weather.mode='clear';state.weather.wetness=0;state.weather.rain=0;
       state.structures=state.structures.filter(s=>s.kind!=='campfire');
       state.structures.push({kind:'campfire',x:1522,y:1833,lit:false,loaded:true,fuel:100});
       state.coopTier=2;state.haigenLookout={x:1120,y:870,feature:'Shelter',visits:2};
       state.emberCookset='installed';grandparents.tick(0,state.residentClock);
       cameraDetached=true;cameraZoom=.82;cameraLastPanAt=performance.now();
       const box=nannyBoxPoint(),a=Array.from({length:12},(_,i)=>({x:box.x+55*Math.cos(i*Math.PI/6),y:box.y+55*Math.sin(i*Math.PI/6)}))
        .find(p=>grandStand(p.x,p.y)&&!campDanger(p.x,p.y));
       if(!a)throw Error('No dry point to read the real book');
       Object.assign(state,a);
       return {box,lookout:state.haigenLookout,coop:coopSize(2)};
      },
      day(){
       Object.assign(cam,{x:1031,y:845});
       state.daytime=423*180+43;draw();drawMoonlight();
       return {ready:lookoutTowerArt.complete&&lookoutTowerArt.naturalWidth,coop:woodlandCoopArt.naturalWidth,
        anchor:coopEntrance(),lookout:state.haigenLookout};
      },
      night(){
       Object.assign(cam,{x:1753,y:1863});state.daytime=423*180+151;time=4620;
       cameraDetached=true;draw();
       const w=gameCanvas.width,h=gameCanvas.height,z=worldZoom();
       const scaleX=w/W,scaleY=h/H;
       const q=fireflyMoonLights.filter(a=>dist({x:a[0],y:a[1]},cam)<180);
       const points=q.map(a=>({x:Math.round(w/2+(a[0]-cam.x)*z*scaleX),y:Math.round(h/2+(a[1]-cam.y)*z*scaleY)}))
         .filter(a=>a.x>20&&a.x<w-20&&a.y>20&&a.y<h-20);
       const get=a=>ctx.getImageData(a.x-4,a.y-4,9,9).data;
       const luma=p=>.213*p[0]+.715*p[1]+.072*p[2];
       const average=p=>{let l=0;for(let i=0;i<p.length;i+=4)l+=luma(p.subarray(i,i+3));return l/(p.length/4);};
       const unlit=ctx.getImageData(0,0,w,h),queue=fireflyMoonLights.splice(0);
       drawMoonlight();const old=points.map(get);
       ctx.putImageData(unlit,0,0);fireflyMoonLights.push(...queue);drawMoonlight();
       const gain=points.map((a,i)=>{const c=get(a),d=old[i];let peak=0;
        for(let j=0;j<c.length;j+=4)peak=Math.max(peak,luma(c.subarray(j,j+3))-luma(d.subarray(j,j+3)));
        return {average:average(c)-average(d),peak};
       });
       const book=nannyBoxPoint(),tap=this.pixel({x:book.x,y:book.y-35});
       return {gain,lights:queue.length,book,tap,within:queue.every(q=>q[2]<=19)};
      },
      async palette(){
       const score=async(archived,current,w,h)=>{
        const img=new Image();img.src=archived;await img.decode();
        const c=document.createElement('canvas');c.width=w;c.height=h;
        const g=c.getContext('2d',{willReadFrequently:true});
        const read=im=>{g.clearRect(0,0,w,h);g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data;};
        const before=read(img),after=read(current),a=[],b=[];let n=0,shared=0;
        for(let i=0;i<before.length;i+=4){
         const old=before[i+3]>=150,newArt=after[i+3]>=150;
         if(old||newArt)n++;
         if(!old||!newArt)continue;
         shared++;const r=before[i],g=before[i+1],blue=before[i+2];
         if(r<=g+7||g<=blue+10||r<81)continue;
         for(const [v,out] of [[before,a],[after,b]]){
          const high=Math.max(v[i],v[i+1],v[i+2]),low=Math.min(v[i],v[i+1],v[i+2]);
          if(high)out.push((high-low)/high);
         }
        }
        const median=l=>(l.sort((a,b)=>a-b),l[Math.floor(l.length/2)]);
        return {coverage:shared/n,before:median(a),after:median(b),sample:a.length};
       };
       return [await score('A9964C61-7114-4277-A835-3C3A4A72E343.png',lookoutTowerArt,320,480),
        await score('assets/coop-woodland.png',woodlandCoopArt,220,171)];
      },
      saved(){save();return [state.haigenLookout.x,state.haigenLookout.y,state.coopTier];},
      read(){return [state.haigenLookout?.x,state.haigenLookout?.y,state.coopTier];}
     };
    `+key)});
   });
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.woodlandStyleQA,null,{timeout:65000,polling:200});
   await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
   assert.ok(!paths.some(x=>x.includes('lookout-weathered')),'empty camp does not download the unbuilt lookout');
   const state=await p.evaluate(()=>woodlandStyleQA.init());
   assert.deepEqual(state.coop,{w:215,h:215*(171/220)},'coop size and tap aspect are unchanged');
   await p.waitForFunction(()=>woodlandStyleQA.day().ready===640&&woodlandStyleQA.day().coop===220,null,{timeout:20000,polling:200});
   assert.deepEqual((await p.evaluate(()=>woodlandStyleQA.day())).lookout,state.lookout);
   assert.equal(paths.filter(s=>s.includes('lookout-weathered')).length,2,'one retry loads the same approved palette after an asset failure');
   assert.ok(!paths.some(s=>s.includes('A9964C61')||s.includes('coop-woodland.png')));
   if(process.env.STYLE_QA_OUT)await p.screenshot({path:process.env.STYLE_QA_OUT+'/wreck-'+width+'.png'});
   const n=await p.evaluate(()=>woodlandStyleQA.night());console.log(width,n);
   assert.ok(n.within&&n.lights>0&&n.lights<=24&&n.gain.length>0,JSON.stringify(n));
   assert.ok(n.gain.some(d=>d.average>=5&&d.peak>=17),'night compositing must retain visible firefly light: '+JSON.stringify(n));
   if(process.env.STYLE_QA_OUT)await p.screenshot({path:process.env.STYLE_QA_OUT+'/camp-night-'+width+'.png'});
   await p.touchscreen.tap(n.tap.x,n.tap.y);
   await p.locator('#overlay.open h2').getByText(/recipe book/i).waitFor({timeout:4000});
   await p.locator('#overlay .close').tap();
   const saved=await p.evaluate(()=>woodlandStyleQA.saved());await p.reload({waitUntil:'domcontentloaded'});await ready();
   assert.deepEqual(await p.evaluate(()=>woodlandStyleQA.read()),saved);
   if(width===390){
    // Read historical source images only here, after the runtime request audit.
    await p.waitForFunction(()=>woodlandStyleQA.day().ready===640&&woodlandStyleQA.day().coop===220,null,{timeout:20000,polling:200});
    const stats=await p.evaluate(()=>woodlandStyleQA.palette());
    assert.ok(stats.every(v=>v.sample>1000&&v.coverage>=.99&&v.before-v.after>=.18),JSON.stringify(stats));
    console.log('PASS muted amber timber with intact visible grounding',stats);
   }
   assert.deepEqual(errors,[]);
   console.log('PASS intact props, deferred lookout retry, bounded final night glow, physical recipe-book tap and legacy save anchors',width,height);
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
