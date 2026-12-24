'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),candidate=fs.readFileSync(path.join(root,'v127-ornate-ui.js'),'utf8');
// Reference: canonical P337 minimap, before caching.
const orig="function referenceMinimap(state,now){\n if(now<lastMini)return;lastMini=now+1300;\n const cv=$('v127MiniCanvas'),g=cv.getContext('2d'),cells=28,unit=cv.width/cells,at=state.mapFocus||state;\n for(let row=0;row<cells;row++)for(let col=0;col<cells;col++){\n  const wx=at.x+(col+.5-cells/2)*2*radius/cells;\n  const wy=at.y+(row+.5-cells/2)*2*radius/cells;\n  let rgb=[75,115,75];\n  try{rgb=engine.terrain(wx,wy)}catch(e){}\n  g.fillStyle=Array.isArray(rgb)?'rgb('+rgb.slice(0,3).map(n=>Math.max(0,Math.min(255,Math.round(n)))).join(',')+')':'#5e8863';\n  g.fillRect(col*unit,row*unit,Math.ceil(unit),Math.ceil(unit));\n }\n const hx=56+(1500-at.x)/radius*56,hy=56+(1500-at.y)/radius*56;\n if(hx>0&&hy>0&&hx<112&&hy<112){g.fillStyle='#211c18';g.fillRect(hx-4,hy-4,8,8);g.fillStyle='#ffdb8e';g.fillRect(hx-3,hy-3,6,6)}\n const discovered=window.__gloamQA?.();\n if(discovered?.discovered){const bx=56+(discovered.position.x-at.x)/radius*56,by=56+(discovered.position.y-at.y)/radius*56;\n  if(bx>3&&bx<109&&by>3&&by<109){g.beginPath();g.arc(bx,by,4,0,Math.PI*2);g.fillStyle=discovered.defeated?'#667b62':'#ab5484';g.fill();g.strokeStyle='#f4deb6';g.lineWidth=1;g.stroke();}}\n g.beginPath();g.moveTo(56,45);g.lineTo(48,64);g.lineTo(56,60);g.lineTo(64,64);g.closePath();g.fillStyle='#fff4da';g.fill();g.strokeStyle='#21211d';g.lineWidth=1.5;g.stroke();\n}\n";
const harness=`
${orig}
window.mapExactQA=()=>{
 const cv=$('v127MiniCanvas'),g=cv.getContext('2d',{willReadFrequently:true}),snap=engine.snapshot(),terrain=engine.terrain,formerBoss=window.__gloamQA,oldRadius=radius;
 let calls=0,mode='normal';const wrapped=(x,y)=>{calls++;if(mode==='error'&&calls===7)throw Error('test terrain failure');return terrain(x,y)};
 engine.terrain=wrapped;
 // Fixture marker uses real marker renderer; no game state, boss or resources are changed.
 let marker={discovered:true,defeated:false,position:{x:snap.x+77,y:snap.y+94}};window.__gloamQA=()=>marker;
 const runs=[],pixels=()=>Array.from(g.getImageData(0,0,cv.width,cv.height).data);
 const run=(fn,s)=>{lastMini=0;calls=0;const t=performance.now();fn(s,performance.now());return {ms:performance.now()-t,calls,pixels:pixels()}};
 const compare=(name,s,expectedCalls)=>{
  const a=run(referenceMinimap,s),b=run(minimap,s);
  if(a.pixels.length!==b.pixels.length||a.pixels.some((v,i)=>v!==b.pixels[i]))throw Error('pixel mismatch '+name);
  if(a.calls!==784||b.calls!==expectedCalls)throw Error('wrong sample count '+name+': '+a.calls+'/'+b.calls);
  runs.push({name,baseMs:a.ms,nextMs:b.ms,calls:[a.calls,b.calls],pixels:a.pixels.length/4});
 };
 try{
  miniGroundKey=null;
  compare('cold exact centre',snap,784);
  for(let n=0;n<10;n++)compare('unchanged '+n,snap,0);
  marker={...marker,defeated:true};compare('boss changes live',snap,0);
  marker={...marker,position:{x:snap.x-91,y:snap.y-55}};compare('boss moves',snap,0);
  marker={...marker,discovered:false};compare('boss undiscovered',snap,0);
  radius=oldRadius*.72;compare('zoom',snap,784);compare('zoom stationary',snap,0);
  compare('move by fraction',{...snap,x:snap.x+.125},784);
  compare('same fractional centre',{...snap,x:snap.x+.125},0);
  compare('other sibling focus',{...snap,mapFocus:{x:-1123,y:4494}},784);
  compare('other sibling focus stationary',{...snap,mapFocus:{x:-1123,y:4494}},0);
  compare('coast',{...snap,mapFocus:{x:7300,y:6500}},784);
  compare('coast stationary',{...snap,mapFocus:{x:7300,y:6500}},0);
  compare('return to sibling',snap,784);
  // Refresh on changing backing dimensions. Both paths redraw original exact cells.
  cv.width=cv.height=140;compare('resize',snap,784);compare('resize cache',snap,0);
  cv.width=cv.height=112;compare('resize back',snap,784);
  // A recoverable sampling error must not cache.
  miniGroundKey=null;mode='error';compare('failed sample',snap,784);
  mode='normal';compare('retry sample same centre',snap,784);compare('retried cache',snap,0);
  // Keep exact source function identity in cache key.
  engine.terrain=(x,y)=>wrapped(x,y);compare('changed sampler identity',snap,784);compare('replacement cache',snap,0);
  return runs;
 }finally{engine.terrain=terrain;window.__gloamQA=formerBoss;radius=oldRadius;cv.width=cv.height=112;miniGroundKey=null;lastMini=0;}
};
window.mapExactState=()=>({state:engine.snapshot(),radius,lastMini,key:miniGroundKey?.slice(0,5)||null});
`;
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),headless:true,args:['--no-sandbox']});try{
 for(const [width,height,dpr] of [[844,390,2],[390,844,3],[1024,768,2]]){
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  const z=process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js');
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:z,contentType:'application/javascript'}));
  await p.route('**/v127-ornate-ui.js?*',r=>{const k='const valeMapPalette=';assert.equal(candidate.split(k).length,2);return r.fulfill({contentType:'application/javascript',body:candidate.replace(k,harness+k)})});
  await p.goto((process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html')+'?qa=1',{waitUntil:'domcontentloaded',timeout:120000});
  await p.waitForFunction(()=>window.mapExactQA&&window.__v127UIReady,undefined,{timeout:120000});
  const rows=await p.evaluate(()=>window.mapExactQA());
  const cold=rows.filter(r=>r.calls[1]===784),saved=rows.filter(r=>r.calls[1]===0);
  const mean=(arr,key)=>arr.reduce((s,r)=>s+r[key],0)/arr.length;
  let output={width,height,dpr,caseCount:rows.length,pixels:rows.reduce((s,r)=>s+r.pixels,0),terrainCalls:[rows.length*784,cold.length*784],cached:[mean(saved,'baseMs'),mean(saved,'nextMs')],recomputed:[mean(cold,'baseMs'),mean(cold,'nextMs')],rows};
  // Genuine buttons; check updated cache dimensions and radius after both zoom actions.
  const opening=p.locator('#woodlandOpeningSkip');if(await opening.isVisible())await opening.tap().catch(()=>{});
  await p.waitForFunction(()=>window.__haigenWorldReady&&document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
  const initial=await p.evaluate(()=>window.mapExactState());
  await p.locator('#v127ZoomIn').tap();await p.waitForFunction(r=>window.mapExactState().radius<r&&window.mapExactState().key?.[2]===window.mapExactState().radius,initial.radius,{timeout:20000});
  const zoomed=await p.evaluate(()=>window.mapExactState());await p.locator('#v127ZoomOut').tap();
  await p.waitForFunction(r=>window.mapExactState().radius>r&&window.mapExactState().key?.[2]===window.mapExactState().radius,zoomed.radius,{timeout:20000});
  output.zoomRadii=[initial.radius,zoomed.radius,(await p.evaluate(()=>window.mapExactState())).radius];
  if(process.env.MINIMAP_SCREENSHOTS)await p.locator('.v127-mini').screenshot({path:path.join(process.env.MINIMAP_SCREENSHOTS,`minimap-${width}x${height}.png`)});console.log(JSON.stringify(output));assert.deepEqual(errors,[]);await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
