'use strict';
const assert=require('node:assert/strict'),pw=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8942/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
const baseline=process.env.GROVE_BASELINE==='1';
const wk=process.env.GROVE_WEBKIT==='1',fullMode=process.env.GROVE_FULL==='1';
const hook=`
window.groveArtQA={
 view(z=1.05){
  pageSuspended=false;close();releaseMovement();state.autonomy=false;state.campClearingDone=true;
  state.daytime=649*180+130;state.x=1540;state.y=1406;state.energy=99;
  cameraDetached=true;chartSurvey=true;cameraZoom=z;cam.x=2156;cam.y=564;cameraLastPanAt=performance.now();
  draw();
 },
 trace(){
  const out=[],before=ctx.drawImage,oldEllipse=typeof approvedRunestoneCanvas==='undefined'?null:!!approvedRunestoneCanvas;
  ctx.drawImage=function(im,...args){
   if(im===approvedRunestoneCanvas)out.push({kind:'stone-full',args});
   if(typeof sacredGrovePreview!=='undefined'&&im===sacredGrovePreview)out.push({kind:'atlas',args});
   if(sacredGroveImages?.includes(im))out.push({kind:'tree-full',i:sacredGroveImages.indexOf(im),args});
   if(im===wolfFangGuardianAtlas)out.push({kind:'fenrir',args});
   return before.call(this,im,...args);
  };
  try{draw();}finally{ctx.drawImage=before;}
  return {view:{x:cam.x,y:cam.y},stoneFull:oldEllipse,preview:typeof sacredGrovePreviewReady==='function'&&sacredGrovePreviewReady(),wolf:wolfFangGuardianReady,
   fullTrees:sacredGroveImages?.map(i=>!!i?.naturalWidth),calls:out,
   rects:typeof sacredGrovePreviewRects==='undefined'?[]:sacredGrovePreviewRects,positions:sacredGroveTrees.map(t=>({x:t.x,y:t.y,i:t.i,h:t.h}))};
 }
};
`;
(async()=>{
 const browser=await (wk?pw.webkit:pw.chromium).launch(wk?{headless:true}:{headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 try{for(const [width,height] of [[390,844],[1024,768]].filter(([w])=>!process.env.GROVE_WIDTH||w===+process.env.GROVE_WIDTH)){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));let previewRequests=0,wolfRequests=0,blocked=0;
  await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
  await p.route(/\/haigen-engine-v588\.js\?/,async r=>{const response=await r.fetch(),s=await response.text(),mark=' window.__v127Bridge={';assert.equal(s.split(mark).length,2);await r.fulfill({response,body:s.replace(mark,hook+mark)});});
  await p.route(/(?:grove-preview-380\.webp|ancient_tree_0\d\.png|ancient-grove-tree-\d+-380\.webp|849BC9B3-539E-482E-B763-C845385422D2\.png|knowledge-stone-clear-380\.webp|wolf-fang-guardian-atlas-199\.webp)/,r=>{
   const u=r.request().url();
   if(fullMode)return r.continue();
   if(u.includes('grove-preview-380'))return ++previewRequests===1?r.abort():r.continue();
   if(u.includes('wolf-fang-guardian'))return ++wolfRequests===1&&!baseline?r.abort():r.continue();
   if(baseline&&u.includes('ancient_tree_01.png'))return r.continue();
   blocked++;return r.abort();
  });
  const version=p.waitForResponse(r=>r.url().includes('/haigen-version.json?t=')&&r.ok(),{timeout:30000});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.groveArtQA,null,{timeout:90000});
  await (await version).finished();
  const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});
  await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,null,{timeout:65000});
  await p.evaluate(z=>groveArtQA.view(z),fullMode?2.4:1.05);
  if(fullMode){
   await p.waitForFunction(()=>{const v=groveArtQA.trace();return v.stoneFull&&v.wolf&&v.calls.some(c=>c.kind==='tree-full');},null,{timeout:40000});
   const exact=await p.evaluate(()=>groveArtQA.trace());const full=exact.calls.filter(c=>c.kind==='tree-full');
   assert.ok(full.every(c=>exact.positions.some(t=>t.i===c.i&&Math.abs(c.args[0]+c.args[2]/2-t.x)<.01&&Math.abs(c.args[1]+c.args[3]-t.y)<.01&&Math.abs(c.args[3]-t.h)<.01)));
   console.log('FULL',width,JSON.stringify({stone:exact.stoneFull,wolf:exact.wolf,fullVariants:[...new Set(full.map(c=>c.i))]}));assert.deepEqual(errors,[]);await p.close();continue;
  }
  if(baseline){
   await p.waitForFunction(()=>groveArtQA.trace().fullTrees?.[0]===true,null,{timeout:30000});
   const r=await p.evaluate(()=>groveArtQA.trace()),trees=r.calls.filter(c=>c.kind==='tree-full');
   console.log('BASELINE',width,JSON.stringify({missing:!r.stoneFull,treeCount:trees.length,variants:[...new Set(trees.map(c=>c.i))],blocked}));
   assert.equal(r.stoneFull,false);assert.ok(trees.length>4);assert.equal(new Set(trees.map(c=>c.i)).size,1);
   await p.close();continue;
  }
  await p.waitForFunction(()=>groveArtQA.trace().preview&&groveArtQA.trace().wolf,null,{timeout:35000});
  const r=await p.evaluate(()=>groveArtQA.trace()),atlas=r.calls.filter(c=>c.kind==='atlas');
  const index=c=>r.rects.findIndex(a=>c.args[0]===a[0]&&c.args[1]===a[1]&&c.args[2]===a[2]&&c.args[3]===a[3]);
  const variants=[...new Set(atlas.map(index).filter(i=>i>=0&&i<5))],stone=atlas.find(c=>index(c)===5);
  const trees=atlas.filter(c=>index(c)>=0&&index(c)<5);
  const geometry=trees.every(c=>r.positions.some(t=>t.i===index(c)&&Math.abs(c.args[4]+c.args[6]/2-t.x)<.01&&Math.abs(c.args[5]+c.args[7]-t.y)<.01&&Math.abs(c.args[7]-t.h)<.01));
  console.log('RECOVERY',width,JSON.stringify({previewRequests,wolfRequests,blocked,variants,stone:!!stone,geometry,stoneFull:r.stoneFull,wolf:r.wolf,treeCalls:trees.length}));
  assert.ok(previewRequests>=2&&wolfRequests>=2&&blocked>=1);
  assert.ok(variants.length>=4&&stone&&geometry&&r.wolf);assert.equal(r.stoneFull,false);
  assert.deepEqual(errors,[]);
  if(process.env.GROVE_SCREENSHOT)await p.screenshot({path:process.env.GROVE_SCREENSHOT+'-'+width+'.png'});
  // At close zoom the high-resolution variant requests can fail too; the
  // matching preview remains drawable rather than substituting a different tree.
  const before=blocked;await p.evaluate(()=>groveArtQA.view(2.4));
  await p.waitForFunction(()=>groveArtQA.trace().calls.some(c=>c.kind==='atlas'),null,{timeout:10000});
  await p.waitForTimeout(700);const close=await p.evaluate(()=>groveArtQA.trace());
  assert.ok(blocked>before,JSON.stringify({before,blocked}));assert.ok(close.calls.some(c=>c.kind==='atlas'&&index(c)===5));assert.deepEqual(errors,[]);
  console.log('CLOSE RECOVERY',width,blocked-before);
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
