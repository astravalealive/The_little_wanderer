'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.REBIRTH_QA_URL||'http://127.0.0.1:8996/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  for(const [width,height,mode] of [[390,844,'motion'],[844,390,'motion'],[1024,768,'reduce'],[844,390,'classic']]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:mode==='reduce'?'reduce':'no-preference'}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&m.text().includes('Haigen world rendering error')&&errors.push(m.text()));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),raw=await response.text(),m=' window.__v127Bridge={';
    assert.equal(raw.split(m).length,2);
    const hook='    l.last=now;';assert.equal(raw.split(hook).length,2);
    const s=raw.replace(hook,hook+'window.leafKicks?.push([i,l.x,l.y,l.flight.toX,l.flight.toY,now]);');
    await r.fulfill({response,body:s.replace(m,`
     window.leafKicks=[];
     window.leafQA={
      art:()=>woodlandLeafSprites.length>0,
      stage(){
       let start=null,goal=null,index=-1,aim=null;
       route:for(let j=0;j<rebirthLooseLeafCentres.length;j++){
        const [x,y]=rebirthLooseLeafCentres[j];
        for(const a of [0,Math.PI/3,Math.PI*.8,Math.PI*1.25,Math.PI*1.63]){
         const dx=Math.cos(a),dy=Math.sin(a);
         if(!Array.from({length:24},(_,n)=>autoStand(x+dx*(66-n*6),y+dy*(66-n*6))).every(Boolean))continue;
         start={x:x+dx*65,y:y+dy*65};goal={x:x-dx*65,y:y-dy*65};index=j;aim={x,y};break route;
        }
       }
       if(!start)throw Error('Could not find dry walk through a real leaf pocket');
       Object.assign(state,{...start,autonomy:false,resting:false,daytime:49});
       controlledSibling='haigen';idleTime=0;cameraDetached=false;focusGameSiblingCamera(state);
       // Observe only Haigen for the effort test; the world itself still runs.
       return {start,goal,index,aim};
      },
      read(index){
       const p=rebirthLooseLeafPockets?.[index];
       return {x:state.x,y:state.y,dry:autoStand(state.x,state.y),air:p?.leaves.filter(l=>l.flight).length||0,
        resting:p?.leaves.filter(l=>Math.hypot(l.x-l.rootX,l.y-l.rootY)>1.5).length||0,
        total:rebirthLooseLeafPockets?.reduce((n,x)=>n+x.leaves.length,0)||0,
        maxGrass:rebirthMeadowTufts?.length||0,moving:playerMotion.moving,
        saveKey:Object.keys(state).some(k=>k.startsWith('rebirthLooseLeaf')),
        kicks:window.leafKicks.filter(k=>k[0]===0)};
      }
     };
    `+m)});
   });
   const address=new URL(url);if(mode==='classic')address.searchParams.set('rebirth','classic');else address.searchParams.delete('rebirth');
   const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.__v127UIReady&&window.leafQA?.art(),undefined,{timeout:65000});
   await p.goto(address.href,{waitUntil:'domcontentloaded'});await ready();
   const plan=await p.evaluate(()=>leafQA.stage()),read=()=>p.evaluate(i=>leafQA.read(i),plan.index);
   const idle=await read();await p.waitForTimeout(420);assert.equal((await read()).kicks.length,idle.kicks.length);
   const j=await p.locator('#joy').boundingBox(),cx=j.x+j.width/2,cy=j.y+j.height/2;
   const cdp=await p.context().newCDPSession(p);
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]});
   await touch('touchStart',cx,cy);
   let arrived=false,active=0,peakShift=0;
   try{for(let i=0;i<100;i++){
    const a=await read(),dx=plan.goal.x-a.x,dy=plan.goal.y-a.y,d=Math.hypot(dx,dy);
    assert.ok(a.dry);
    active=Math.max(active,a.air);
    peakShift=Math.max(peakShift,...a.kicks.map(k=>Math.hypot(k[1]-k[3],k[2]-k[4])));
    if(d<16){arrived=true;break;}
    const r=j.width*.39;await touch('touchMove',cx+dx*r/d,cy+dy*r/d);
    await p.waitForTimeout(32);
   }}finally{await touch('touchEnd');}
   assert.ok(arrived,'real touch movement crossed and left the leaf pocket');
   const end=await read();
   await p.waitForTimeout(850);
   const settled=await read();assert.equal(settled.air,0);assert.equal(settled.kicks.length,end.kicks.length);
   if(mode==='motion'){
    assert.ok(active>0&&peakShift>6&&settled.resting>0&&settled.kicks.length>=2,'leaves scatter and settle at new spots');
    assert.ok(settled.total>=32&&settled.total<=45&&settled.maxGrass===119,'bounded density increase');
   }else if(mode==='reduce'){
    assert.ok(settled.total>=32);assert.equal(settled.kicks.length,0);
   }else assert.equal(settled.total+settled.kicks.length,0,'Classic skips the new foliage');
   assert.equal(settled.saveKey,false);
   if(process.env.LEAF_QA_OUT&&width===844&&mode==='motion'){
    fs.mkdirSync(process.env.LEAF_QA_OUT,{recursive:true});await p.screenshot({path:process.env.LEAF_QA_OUT+'/leaves.jpg',quality:90});
   }
   await p.reload({waitUntil:'domcontentloaded'});await ready();
   assert.equal((await read()).kicks.length,0,'scuff motion is never saved');
   assert.deepEqual(errors,[]);
   console.log(width,height,mode,JSON.stringify({air:active,peakShift,settled:settled.resting,tufts:settled.maxGrass,leaves:settled.total,kicks:settled.kicks.length}));
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
