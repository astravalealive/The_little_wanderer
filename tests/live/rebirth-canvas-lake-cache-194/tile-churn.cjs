'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const url=new URL(process.env.REBIRTH_QA_URL);assert.equal(url.hostname,'127.0.0.1');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const out=process.env.REBIRTH_QA_OUT||__dirname;
const input=process.env.LAKE_ROUTE_INPUT||path.join(__dirname,'tile-route');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
 const results=[];
 for(const [w,h] of [[844,390],[1024,768]]){
  const rows=JSON.parse(fs.readFileSync(path.join(input,w+'-pass1-atlas.json'))).samples;
  const page=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),s=await response.text(),m=' window.__v127Bridge={';assert.equal(s.split(m).length,2);
   assert.equal(crypto.createHash('sha256').update(s).digest('hex'),'a44774bb54307810de487510ceabbd4ccfdac66d72c736a44e86441ed014ab8e');
   await r.fulfill({response,body:s.replace(m,`
    window.tileChurn=(frames)=>{
     if(!rebirthWoodlandMode)throw Error('wrong art mode');
     const z=worldZoom(),xl=W/(2*z),yl=H/(2*z),tileSize=192,pad=4,cap=18;
     if(!rebirthHabitatBeds)rebirthHabitatBeds=new Array(lakeReedBeds.length);
     const camp=rebirthCampReedLayout(),gather=useCamp=>{
      const beds=[];
      for(let row=0;row<lakeReedBeds.length;row++){
       const p=lakeReedBeds[row],colony=row%4===0?12:9,values=cachedRebirthHabitatBed(p,row,colony);
       for(let n=0;n<colony;n++){
        const j=n*3;if(!values[j+2]||(useCamp&&camp[row]&&!camp[row][n]))continue;
        beds.push({id:row+':'+n,n,x:values[j],y:values[j+1],p});
       }
      }
      return beds;
     };
     const pre=[gather(false),gather(true)],stats={},variants=['currentPrefix','completeCurrent','completeStable'];
     for(const k of variants)stats[k]={total:0,newTiles:0,changedSupport:0,evicted:0,drawFallback:0,tileVisits:0,usedKeys:new Set(),cache:new Map()};
     let pointCoverage=0,visibleOmissions=0,campFrames=0,lastMode=null,modeSwitches=0;
     for(const frame of frames){
      const x=frame[9],y=frame[10],left=x-xl,right=x+xl,top=y-yl,bottom=y+yl,hw=xl+96,hh=yl+96;
      const mode=x+hw>780&&x-hw<1650&&y+hh>1390&&y-hh<2250?1:0;
      campFrames+=mode;if(lastMode!==null&&lastMode!==mode)modeSwitches++;lastMode=mode;
      const stable=pre[mode],full=stable.filter(p=>Math.abs(p.p.x-x)<=hw&&Math.abs(p.p.y-y)<=hh);
      const seen=new Set(full.map(p=>p.id));
      for(const p of stable)if(p.x+24>=left&&p.x-24<=right&&p.y+13>=top&&p.y-51<=bottom){
       pointCoverage++;if(!seen.has(p.id))visibleOmissions++;
      }
      for(const [i,k] of variants.entries()){
       const selected=i===0?full.slice(0,-1):i===1?full:stable,lists=new Map();
       const loX=Math.floor(left/tileSize),hiX=Math.floor(right/tileSize),loY=Math.floor(top/tileSize),hiY=Math.floor(bottom/tileSize);
       for(const r of selected){
        const x0=Math.max(loX,Math.floor((r.x-24-pad)/tileSize)),x1=Math.min(hiX,Math.floor((r.x+24+pad)/tileSize));
        const y0=Math.max(loY,Math.floor((r.y-51-pad)/tileSize)),y1=Math.min(hiY,Math.floor((r.y+13+pad)/tileSize));
        for(let tx=x0;tx<=x1;tx++)for(let ty=y0;ty<=y1;ty++){
         const key=tx+':'+ty;const list=lists.get(key)||[];list.push(r.id);lists.set(key,list);
        }
       }
       const q=stats[k];let built=0,missing=0;
       for(const [key,list] of lists){
        q.tileVisits++;q.usedKeys.add(key);
        const sig=list.join(',');
        if(q.cache.get(key)!==sig){
         if(built>=2){missing++;continue;}
         q.total++;built++;if(q.cache.has(key))q.changedSupport++;else q.newTiles++;
        }
        q.cache.delete(key);q.cache.set(key,sig);
       }
       while(q.cache.size>cap){q.cache.delete(q.cache.keys().next().value);q.evicted++;}
       q.drawFallback+=Number(missing>0);
      }
     }
     for(const o of Object.values(stats)){o.distinctKeys=o.usedKeys.size;delete o.usedKeys;delete o.cache;}
     return {frameCount:frames.length,z,pointCoverage,visibleOmissions,campFrames,modeSwitches,stats};
    };
   `+m)});
  });
  const u=new URL(url);u.searchParams.set('rebirth','woodland');await page.goto(u.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.tileChurn,null,{timeout:65000});
  const result=await page.evaluate(r=>tileChurn(r),rows);
  assert.ok(result.pointCoverage>500&&result.frameCount>150,JSON.stringify(result));
  results.push({w,h,...result});console.log(JSON.stringify(results.at(-1)));
  await page.close();
 }
 fs.writeFileSync(path.join(out,'tile-churn.json'),JSON.stringify(results));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
