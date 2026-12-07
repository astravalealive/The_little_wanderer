'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const game=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8771/haigen.html');
assert.equal(game.hostname,'127.0.0.1','Use a disposable local origin');
const probe=`
window.mouthQA=()=>{
 const at=(x,y)=>{const d=islandDepth(x,y);return {x,y,d,river:easternRiverDepth(x,y),
  tint:islandTerrainRGB(x,y).map(Math.round),weight:typeof easternMouthWeight==='function'?easternMouthWeight(x,y,d):0};};
 const centres=[];
 for(let y=7250;y<=7510;y+=2)centres.push(at(easternRiverX(y),y));
 const grid=[];
 for(let y=6800;y<=7770;y+=13)for(let x=3860;x<=5020;x+=15)grid.push(at(x,y));
 const foam=[];
 if(typeof easternMouthWeight==='function')for(const d of [-12,0,12]){
  const y=7435,x=easternRiverX(y);
  foam.push([easternMouthWeight(x,y,d),easternMouthWeight(x-165,y,d),easternMouthWeight(x+165,y,d)]);
 }
 return {centres,grid,foam};
};
`;
const delta=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{
  async function sample(baseline){
   const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'text/javascript'}));
   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),src=baseline||await response.text(),m=' window.__v127Bridge={';
    assert.ok(src.includes(m));await r.fulfill({response,body:src.replace(m,probe+m)});
   });
   await p.goto(game.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.__haigenWorldReady&&window.mouthQA,null,{timeout:60000});
   const result=await p.evaluate(()=>mouthQA());assert.deepEqual(errors,[]);await p.close();return result;
  }
  const now=await sample();
  const centre=now.centres.filter(p=>p.d>=-10&&p.d<=135), crossing=centre.filter(p=>Math.abs(p.d)<10);
  assert.ok(crossing.some(p=>p.d<0)&&crossing.some(p=>p.d>0),'True land/water line sampled');
  assert.ok(centre.every(p=>p.river<0&&p.tint[2]>p.tint[0]+42),'Unbroken water colour down the original channel');
  assert.ok(centre.every((p,i)=>i===0||delta(p.tint,centre[i-1].tint)<=6),'No horizontal colour cutoff at d=80 or d=0');
  assert.ok(now.foam.every(([c,l,r])=>c>.84&&l===0&&r===0),'Quiet river throat; waves retained immediately outside');
  assert.ok(now.grid.every(p=>!(p.weight>0&&(p.d<=-44||p.y<7220||p.y>7500||p.x<4220||p.x>4620))),'Paint tightly bounded');
  if(process.env.MOUTH_BASELINE){
   const old=await sample(fs.readFileSync(process.env.MOUTH_BASELINE,'utf8'));
   let equal=0,changed=0,largest=0;
   for(let i=0;i<now.grid.length;i++){
    const p=now.grid[i],q=old.grid[i];
    assert.deepEqual([p.x,p.y,p.d,p.river],[q.x,q.y,q.d,q.river]);
    const diff=delta(p.tint,q.tint);
    if(p.weight===0){assert.equal(diff,0,JSON.stringify(p));equal++;}
    if(diff){changed++;largest=Math.max(diff,largest);}
   }
   assert.ok(changed>90&&largest>65&&equal>5300,JSON.stringify({changed,largest,equal}));
   console.log('PASS exact baseline: '+JSON.stringify({changed,equal,largest}));
  }
  console.log('PASS Eastern River tidal outlet: '+JSON.stringify({points:now.grid.length,centre:centre.length,crossing:crossing.length,foam:now.foam}));
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
