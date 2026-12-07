'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8766/haigen.html');
assert.equal(url.hostname,'127.0.0.1');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});
 const sizes=process.env.FROST_ONE?[[390,844]]:[[390,844],[1024,768],[844,390]];
 try{for(const [width,height] of sizes){
  const page=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if(process.env.JSZIP_FILE)await page.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE,contentType:'application/javascript'}));
  await page.route('**/haigen-engine-v588.js?*',async r=>{
   const response=await r.fetch(),raw=await response.text(),mark=' window.__v127Bridge={';assert.ok(raw.includes(mark));
   await r.fulfill({response,body:raw.replace(mark,`
    window.frostQA={
     ready:()=>frostholdArtReady(),
     room:()=>frostholdRoom?.id??'outside',
     start(){const p=frostholdWorld(768,1090);state.autonomy=false;state.resting=false;
      state.x=cam.x=p.x;state.y=cam.y=p.y;controlledSibling='haigen';},
     outdoors(points){
      try{for(const [u,v] of points){
       const p=frostholdWorld(u,v);
       for(let i=0;i<400&&dist(state,p)>5;i++){
        const dx=p.x-state.x,dy=p.y-state.y,d=Math.hypot(dx,dy),s=Math.min(1,d/9);
        joy.x=dx/d*s;joy.y=dy/d*s;update(32);
        if(frostholdRoom)return this.room();
       }
       if(dist(state,p)>5)return {want:[u,v],at:frostholdPixel(state.x,state.y)};
      }return this.room();}finally{joy.x=joy.y=0;}
     },
     walk(points){
      try{for(const [x,y,end] of points){
       for(let i=0;i<230;i++){
        if(!frostholdRoom||end&&this.room()===end)break;
        const dx=x-frostholdRoom.x,dy=y-frostholdRoom.y,d=Math.hypot(dx,dy);
        if(d<.8)break;
        joy.x=dx/d;joy.y=dy/d;updateFrostholdRoom(Math.min(36,d/.12));
       }
       if(end?this.room()!==end:!frostholdRoom||Math.hypot(frostholdRoom.x-x,frostholdRoom.y-y)>1)
        return {want:[x,y,end],room:this.room(),at:[frostholdRoom?.x,frostholdRoom?.y]};
      }return this.room();}finally{joy.x=joy.y=0;}
     },
     art(){
      silenceWorldToast();drawFrostholdKeep();const first=frostholdKeepCanvas;drawFrostholdKeep();
      const g=first.getContext('2d'),col=(x,y)=>Array.from(g.getImageData(x,y,1,1).data).slice(0,3);
      const a=g.getImageData(0,0,first.width,first.height).data, colors=new Set();
      for(let i=0;i<a.length;i+=344)colors.add(a[i]+256*a[i+1]+65536*a[i+2]);
      const v=frostholdKeepArt.view(W,H),left=frostholdRoomScreenLeft(v.left);
      const target=(x,y)=>document.elementFromPoint(left+x*v.z,v.top+y*v.z)?.id;
      const clear=[target(frostholdRoom.x,frostholdRoom.y-23),target(240,391)];
      return {clear,reuse:first===frostholdKeepCanvas,colors:colors.size,stone:col(130,211),runner:col(241,190),stair:col(239,278),
       window:col(69,27),furniture:col(234,73),po:frostholdKeepArt.focus(frostholdRoom,frostholdInteriorLinks.keep),size:[W,H],view:frostholdKeepArt.view(W,H),hotbar:$('hotbar').getBoundingClientRect().top};
     },
     ledger(){
      return {seen:['haigen','inca'].map(frostholdLedgerHas),notes:['haigen','inca'].map(w=>siblingMemoryAnswer(w,'What did you read in the salvage ledger?')),journal:ironsideTrailJournal(),stored:JSON.parse(localStorage.getItem('wandererV127PreviewSave')||'{}').frostholdLedgerSeen};
     },
     setStrap(who){state.ironsideTrailClue={...state.ironsideTrailClue,[who]:true};},
     inca(){
      const d=frostholdArtDoors.find(d=>d.id==='keep');
      Object.assign(incaActor,{x:d.x,y:d.y,ready:true,doorWait:0,room:null});controlledSibling='inca';
      return beginIncaVisit();
     }
    };
   `+mark)});});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostQA?.ready(),null,{timeout:55000});
  const gate=await page.evaluate(()=>{frostQA.start();return frostQA.outdoors([[768,1026],[768,925],[768,845],[768,790]])});
  assert.equal(gate,'gatehouse');
  assert.equal(await page.evaluate(()=>frostQA.walk([[240,368,'outside']])),'outside');
  const keep=await page.evaluate(()=>frostQA.outdoors([[797,830],[797,685],[797,639],[890,638],[890,534],[768,478],[768,293]]));
  assert.equal(keep,'keep',JSON.stringify(keep));
  const art=await page.evaluate(()=>frostQA.art());
  assert.ok(art.reuse&&art.colors>400,'cached layered new keep art was drawn');
  assert.ok(art.window[2]>art.stair[2]);assert.notDeepEqual(art.stone,art.runner);
  assert.equal(art.po,'Out to the courtyard');
  assert.deepEqual(art.clear,['game','game'],'the dock leaves both character and door caption visible');
  assert.ok(art.view.bottom<=art.hotbar-6,JSON.stringify(art),'entire doorway caption clears the real hotbar');
  if(process.env.FROST_OUT){fs.mkdirSync(process.env.FROST_OUT,{recursive:true});await page.screenshot({path:path.join(process.env.FROST_OUT,`keep-${width}.png`)});}
  const before=await page.evaluate(()=>frostQA.ledger());
  assert.deepEqual(before.seen,[false,false]);assert.equal(before.journal,'');
  assert.equal(await page.evaluate(()=>frostQA.walk([[311,340],[311,126],[240,126]])),'keep');
  assert.deepEqual((await page.evaluate(()=>frostQA.ledger())).seen,[false,false],'approaching the table records nothing');
  await page.locator('#interactBtn').tap();
  const first=await page.evaluate(()=>frostQA.ledger());
  assert.deepEqual(first.seen,[true,false]);assert.deepEqual(first.stored,{haigen:true,inca:false});
  assert.match(first.notes[0],/two chests and a torn sail/);assert.match(first.notes[1],/haven’t read/);
  assert.match(first.journal,/Frosthold discoveries/);assert.doesNotMatch(first.journal,/Dad/);
  await page.locator('#interactBtn').tap();
  assert.deepEqual(await page.evaluate(()=>frostQA.ledger()),first,'rereading does not add another entry');
  await page.evaluate(()=>{frostQA.setStrap('haigen');frostQA.setStrap('inca')});
  const connection=await page.evaluate(()=>frostQA.ledger());
  assert.match(connection.notes[0],/Dad’s strap turned up inland/);
  assert.match(connection.notes[1],/haven’t read/);
  assert.equal((connection.journal.match(/Frosthold salvage ledger/g)||[]).length,1);
  assert.equal(await page.evaluate(()=>frostQA.walk([[311,126],[311,340],[240,340]])),'keep');
  const side=await page.evaluate(()=>frostQA.walk([[110,319],[145,48,'royal'],[240,368,'keep'],[145,126],[335,126],[335,48,'tower'],[240,368,'keep'],[335,145],[282,312],[240,312]]));
  assert.equal(side,'keep',JSON.stringify(side));
  const stairs=await page.evaluate(()=>frostQA.art());assert.equal(stairs.po,'Down to the dungeon');
  await page.locator('#interactBtn').tap();
  assert.equal(await page.evaluate(()=>frostQA.room()),'dungeon');
  const back=await page.evaluate(()=>frostQA.walk([[240,55,'cells'],[240,55,'crypt'],[240,368,'cells'],[240,368,'dungeon'],[240,368,'keep'],[240,368,'outside']]));
  assert.equal(back,'outside',JSON.stringify(back));
  assert.equal(await page.evaluate(()=>frostQA.inca()),true);
  assert.equal(await page.evaluate(()=>frostQA.room()),'keep');
  assert.doesNotMatch((await page.evaluate(()=>frostQA.ledger())).journal,/Frosthold salvage ledger/);
  assert.equal(await page.evaluate(()=>frostQA.walk([[311,340],[311,126],[240,126]])),'keep');
  await page.locator('#interactBtn').tap();
  const both=await page.evaluate(()=>frostQA.ledger());
  assert.deepEqual(both.stored,{haigen:true,inca:true});
  assert.match(both.notes[1],/strap could have come inland/);assert.notEqual(both.notes[0],both.notes[1]);
  assert.match(both.journal,/ledger names no one/);
  assert.equal(await page.evaluate(()=>frostQA.walk([[311,126],[311,340],[240,340],[240,368,'outside']])),'outside');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.frostQA?.ready(),null,{timeout:55000});
  const reloaded=await page.evaluate(()=>frostQA.ledger());
  assert.deepEqual(reloaded.seen,[true,true]);assert.deepEqual(reloaded.notes,both.notes);
  assert.deepEqual(errors,[]);
  console.log('PASS Frosthold',JSON.stringify({width,height,art,gate,keep,back,inca:true}));
  await page.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
