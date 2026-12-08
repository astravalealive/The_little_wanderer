'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8787/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  const p=await b.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),body=await response.text(),key=' window.__v127Bridge={';
   assert.equal(body.split(key).length,2);
   await r.fulfill({response,body:body.replace(key,`
    window.northWildQA={
     view(){
      if(!northernWild)return {hold:window.__northernWildHold,loaded:!!northPreyAPI};
      const w=northernWild;
      return {den:w.den,viable:w.host.checkHabitat(NORTH_PACK),counts:w.prey.census(NORTH_RANGE)[0].counts,
       state:wolfEcologyAPI.snapshot(w.pack),host:w.host.snapshot(),frozen:state.daytime,
       frogs:frogs.length,greyfang:animalId(beasts.find(x=>x.name==='Greyfang'))};
     },
     observe(){
      if(!northernWild)throw Error('Northern habitat did not start');
      const t=northSafePoint(northernWild.den.x-120,northernWild.den.y+110)||northernWild.den;
      state.autonomy=false;state.resting=false;controlledSibling='haigen';Object.assign(state,t);cam.x=t.x;cam.y=t.y;
      const hops=new Set(),w=northernWild;
      for(let i=0;i<1600;i++){
       tickNorthernWild(50);
       const a=northWildView.walkers[0];if(a)hops.add(Math.round(a.x)+':'+Math.round(a.y));
       if(w.pack.ledger.kills.deer+w.pack.ledger.kills.hare>0&&northWildView.carcasses.some(c=>c.phase==='cached'))break;
      }
      saveNorthernWild();save();
      return {hops:hops.size,view:this.view()};
     },
     save
    }; `+key)});
  });
  const ready=()=>p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.northWildQA,null,{timeout:65000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await ready();
  const before=await p.evaluate(()=>northWildQA.view());
  assert.ok(before.viable?.viable,JSON.stringify(before));assert.equal(before.counts.deer.adults,14);assert.equal(before.counts.hare.adults,16);
  assert.equal(before.state.wolves.length,2);assert.equal(before.greyfang,'beast:wolf');
  const after=await p.evaluate(()=>northWildQA.observe());
  assert.ok(after.hops>12,JSON.stringify(after));
  const l=after.view.state.ledger,n=after.view.counts;
  assert.ok(l.kills.deer+l.kills.hare>=1,JSON.stringify(after));
  assert.equal(n.deer.adults,14-l.kills.deer);assert.equal(n.hare.adults,16-l.kills.hare);
  assert.ok(n.deer.adults>=6&&n.hare.adults>=8);
  assert.ok(after.view.host.carcasses.some(c=>c.phase==='cached'),JSON.stringify(after));
  assert.equal(after.view.frogs,before.frogs);
  await p.reload({waitUntil:'domcontentloaded'});await ready();
  const saved=await p.evaluate(()=>northWildQA.view());
  assert.deepEqual(saved.counts,after.view.counts);assert.deepEqual(saved.state.ledger,l);
  assert.equal(saved.greyfang,'beast:wolf');assert.deepEqual(errors,[]);
  console.log('PASS Northern real terrain, physical hunt, cached meal, exact prey reserves, reload; frogs and Greyfang unchanged',after.hops,l.kills);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
