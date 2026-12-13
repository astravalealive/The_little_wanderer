'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {createHash}=require('node:crypto');
const {chromium}=require('playwright-core');
const root=new URL(process.env.TRIAL_URL||'http://127.0.0.1:8974/haigen.html');
assert.equal(root.hostname,'127.0.0.1');
const hash=b=>createHash('sha256').update(b).digest('hex');
const engineHash=hash(fs.readFileSync('haigen-engine-v588.js'));
function optionalHook(source){
 const begin=source.indexOf('function drawSpeciesButterfly(c,pose){'),end=source.indexOf('// Per-sprite coordinates',begin);
 assert.ok(begin>=0&&end>begin);
 const from=source.slice(begin,end).trim();
 const legacy=from.replace('drawSpeciesButterfly(c,pose)','trialButterflyBaseline(c,pose,g)').replace(/\bctx\b/g,'g');
 const first='g.save();g.translate(pose.x,pose.y);g.rotate(pose.bank);g.imageSmoothingEnabled=true;';
 const next='g.drawImage(im,f.x,f.y,f.w,f.h,f.dx,f.dy,f.w*f.sx,f.h*f.sy);g.restore();return true;';
 assert.ok(legacy.includes(first)&&legacy.includes(next));
 const trial=legacy.replace('trialButterflyBaseline','trialButterflyCandidate').replace(first,
  'const matrix=g.getTransform(),smoothing=g.imageSmoothingEnabled;try{g.translate(pose.x,pose.y);g.rotate(pose.bank);g.imageSmoothingEnabled=true;').replace(next,
  'g.drawImage(im,f.x,f.y,f.w,f.h,f.dx,f.dy,f.w*f.sx,f.h*f.sy);}finally{g.setTransform(matrix);g.imageSmoothingEnabled=smoothing;}return true;');
 const geom=`let trialCache=null,trialCacheW=0,trialCacheH=0;
 function trialButterflyFrame(row,col,w,h){
  if(!trialCache||trialCacheW!==w||trialCacheH!==h){trialCacheW=w;trialCacheH=h;trialCache=new Array(30);}
  const i=row*6+col;let f=trialCache[i];
  if(!f){
   f=butterflyFrame(row,col,w,h);
   f.radius=Math.max(Math.abs(f.dx),Math.abs(f.dx+f.w*f.sx))+Math.max(Math.abs(f.dy),Math.abs(f.dy+f.h*f.sy))+2;
   trialCache[i]=f;
  }
  return f;
 }`+legacy.replace('trialButterflyBaseline','trialButterflyGeometry').replace('butterflyFrame(row,col,','trialButterflyFrame(row,col,')
   .replace(/radius=Math.max[^;]+;/,'radius=f.radius;');
 return {legacy,trial,geom};
}
module.exports={optionalHook};
const checks=`
 window.butterflyTrialQA={
 ready(){return butterflySpeciesAtlas.complete&&butterflySpeciesAtlas.naturalWidth>0;},
 compare(){
  const zoom=worldZoom(),cx=cam.x,cy=cam.y,n=W/2,m=H/2,vars=['imageSmoothingEnabled','imageSmoothingQuality','globalAlpha','globalCompositeOperation','filter','shadowBlur'];
  const mk=observe=>{const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const g=canvas.getContext('2d',observe?{willReadFrequently:true}:undefined);return g;};
  const a=mk(true),b=mk(true),d=mk(true);
  const setup=(g,i,bg)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.globalAlpha=1;
   if(bg){g.fillStyle='#35544f';g.fillRect(0,0,W,H);}
   g.setTransform(zoom,0,0,zoom,n-cx*zoom+.25,m-cy*zoom+.25);g.imageSmoothingEnabled=i%2===0;g.imageSmoothingQuality=i%3===0?'high':'low';g.globalAlpha=i%2===0?.62:.95;
   g.globalCompositeOperation=i%3===0?'source-over':'destination-over';g.shadowColor='rgba(23,20,15,.48)';g.shadowBlur=i%3===0?3:0;
   g.filter='none';
  };
  const state=g=>JSON.stringify([g.getTransform().toJSON(),...vars.map(x=>g[x])]);
  const positions=[[0,0],[n-5,0],[-n+4,0],[0,m-9],[0,-m+8],[n+135,0],[-n-145,0]];
  let comparisons=0,changed=0,blank=0;
  for(let i=0;i<16;i++)for(let j=0;j<positions.length;j++){
    const [px,py]=positions[j],pose={x:cx+px/zoom,y:cy+py/zoom,bank:(i-7)*.017,perched:i%5===0};
    const c={phase:i*13+5};setup(a,i,false);setup(b,i,false);setup(d,i,false);const stamp=state(a);
    a.save();b.save();d.save();
    if(i%2===0){a.beginPath();a.rect(cx-n/zoom,cy-m/zoom,W/zoom,H/zoom*.78);a.clip();b.beginPath();b.rect(cx-n/zoom,cy-m/zoom,W/zoom,H/zoom*.78);b.clip();d.beginPath();d.rect(cx-n/zoom,cy-m/zoom,W/zoom,H/zoom*.78);d.clip();}
    const ra=trialButterflyBaseline(c,pose,a),rb=trialButterflyCandidate(c,pose,b),rd=trialButterflyGeometry(c,pose,d);
    if(ra!==rb||ra!==rd||state(a)!==stamp||state(b)!==stamp||state(d)!==stamp)throw Error('Canvas state mismatch '+[i,j]);
    const x=a.getImageData(0,0,W,H).data,y=b.getImageData(0,0,W,H).data,z=d.getImageData(0,0,W,H).data;
    let ink=false;
    for(let k=0;k<x.length;k++){if(x[k]!==y[k]||x[k]!==z[k])throw Error('Pixel mismatch '+[i,j,k]);if(k%4===3&&x[k])ink=true;}
    if(ink)changed++;else blank++;comparisons++;a.restore();b.restore();d.restore();
  }
  const g=mk(false),bench=[];
  for(let r=0;r<10;r++)for(const v of ([r%3,(r+1)%3,(r+2)%3])){
   setup(g,1,true);g.globalCompositeOperation='source-over';
   const f=[trialButterflyBaseline,trialButterflyCandidate,trialButterflyGeometry][v];
   const start=performance.now();
   for(let i=0;i<550;i++){
    const k=i%18;f({phase:k*17.2},{x:cx+Math.sin(k*.7)*110,y:cy+Math.cos(k*.6)*72,perched:i%11===0,bank:.12*Math.sin(k)},g);
   }
   // Force actual completion in this isolated microbenchmark. Not gameplay FPS.
   g.getImageData(n|0,m|0,1,1);
   bench.push({v,ms:performance.now()-start});
  }
  return {comparisons,changed,blank,pixels:comparisons*W*H,bench};
 }
 };`;
if(require.main===module)(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height,mode] of [[390,844,'woodland'],[844,390,'woodland'],[1024,768,'woodland'],[844,390,'classic'],[844,390,'reduce']]){
 const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:mode==='reduce'?'reduce':'no-preference'});const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&e.text().includes('Haigen world rendering error'))errors.push(e.text());});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',async r=>{const f=await r.fetch(),s=await f.text();assert.equal(hash(s),engineHash);const i=optionalHook(s);const needle=' window.__v127Bridge={';assert.equal(s.split(needle).length,2);await r.fulfill({response:f,body:s.replace(needle,'\n'+i.legacy+'\n'+i.trial+'\n'+i.geom+'\n'+checks+needle)});});
 root.searchParams.set('rebirth',mode==='classic'?'classic':'woodland');
 await p.goto(root.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.butterflyTrialQA?.ready(),undefined,{timeout:65000});
 const s=await p.evaluate(()=>butterflyTrialQA.compare());assert.equal(s.comparisons,112);assert.ok(s.changed>=40&&s.blank>=20,JSON.stringify(s));assert.deepEqual(errors,[]);console.log(JSON.stringify({width,height,mode,engineHash,...s}));await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
