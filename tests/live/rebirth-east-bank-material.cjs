'use strict';
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const previous=fs.readFileSync(process.env.BASE_ENGINE,'utf8');
const snap=previous.slice(previous.indexOf('function paintLakeBankTile('),previous.indexOf('function drawLakeBank('));
A.ok(snap.startsWith('function paintLakeBankTile'));
const ref=snap.replace('function paintLakeBankTile','function originalEastBankTile');
const target=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');A.equal(target.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
try{for(const [width,height] of [[390,844],[844,390],[1024,768]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:width===844?'reduce':'no-preference'}),errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{
  const response=await r.fetch(),raw=await response.text(),key=' window.__v127Bridge={';A.ok(raw.includes(key));
  await r.fulfill({response,body:raw.replace('const rebirthWoodlandMode=','let rebirthWoodlandMode=').replace(key,ref+`
   window.eastBankQA=()=>{
    const report=[];let probes=0;
    const on=buildLakeBankArt(),shingle=on.seeds.filter(s=>s.shingle);
    rebirthWoodlandMode=false;const off=buildLakeBankArt();rebirthWoodlandMode=true;
    const diff=(a,b,minRow=0)=>{
     const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     const x=pixels(a),y=pixels(b);let d=0,outside=0;
     for(let i=minRow*a.width*4;i<x.length;i+=4)if(x[i]!==y[i]||x[i+1]!==y[i+1]||x[i+2]!==y[i+2]||x[i+3]!==y[i+3])d++;
     return d;
    };
    // The old habitat lookup scans only east of the pond datum. The
    // painted east edge in the north bend can lie west of that datum.
    function paintedEast(y){
     let best=-Infinity;
     for(let i=0;i<on.rim.length;i++){
      const a=on.rim[i],b=on.rim[(i+1)%on.rim.length];
      if(y>=Math.min(a.y,b.y)&&y<=Math.max(a.y,b.y)&&a.y!==b.y)best=Math.max(best,a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y));
     }
     return Number.isFinite(best)?{x:best,y}:null;
    }
    const locations=[['east-high',paintedEast(940),true],['east-low',paintedEast(1190),true],
     ['nursery',paintedEast(1640),false],['north beyond pocket',on.rim.reduce((a,b)=>a.y<b.y?a:b),false],
     ['west',lakeEdgePoint(3.15,1),false]];
    for(const [name,point,changed] of locations){
     const y=Math.floor(point.y/shoreTileSpan),x=Math.floor(point.x/shoreTileSpan),key=x+','+y;
     const spec=on.keys.get(key),base=off.keys.get(key);if(!spec||!base)throw Error('Missing tile '+name);
     const original=originalEastBankTile(x,y,base);
     const newTile=paintLakeBankTile(x,y,spec);
     rebirthWoodlandMode=false;const classic=paintLakeBankTile(x,y,base);rebirthWoodlandMode=true;
     report.push({name,x,y,changed,updated:diff(original,newTile,name==='nursery'?Math.ceil((1600-y*shoreTileSpan)/2)+1:0),classic:diff(original,classic)});
    }
    for(let y=690;y<=1600;y+=11){
     const p=paintedEast(y);if(!p)continue;
     for(const dx of [-35,-20,-8,-2,2,8,20,35]){
      const x=p.x+dx,fields=()=>[lakeLevel(x,y),walkingLakeLevel(x,y),fishableWaterAt(x,y),safeLakeShallows(x,y),blockedBySolid(x,y)];
      const now=fields();rebirthWoodlandMode=false;const classic=fields();rebirthWoodlandMode=true;
      if(JSON.stringify(now)!==JSON.stringify(classic))throw Error('Visual choice changed footing at '+[x,y]);
      probes++;
     }
    }
    return {report,probes,shingle:shingle.length,valid:shingle.every(v=>v.y>674&&v.y<1582&&(lakeLevel(v.x,v.y)<1)===v.water)};
   };
  `+key)});
 });
 await p.goto(target.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.eastBankQA,undefined,{timeout:60000});
 const q=await p.evaluate(()=>eastBankQA());console.log(JSON.stringify({width,height,...q}));
 A.ok(q.valid&&q.shingle>=15&&q.shingle<120);
 A.ok(q.probes>=500);
 for(const r of q.report){A.equal(r.classic,0,r.name+' Classic');if(r.changed)A.ok(r.updated>35,r.name+' art should change');else A.equal(r.updated,0,r.name+' unchanged');}
 A.deepEqual(errors,[]);await p.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
