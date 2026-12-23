/* Original southern river; disposable localhost browser, never a player save. */
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const gameURL=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8795/haigen.html');assert.equal(gameURL.hostname,'127.0.0.1');gameURL.searchParams.set('coords','1');
const river=require('../../southern-river.js'),src=fs.readFileSync(require('node:path').join(__dirname,'../../haigen-engine-v588.js'),'utf8'),marker='requestAnimationFrame(frame);/* Clean Slate';
const b=river.bridges[0],q=river.centreAt(4120),drop=river.centreAt(4200),torch=river.centreAt(4400);
const key='wandererV127PreviewSave',layoutKey='haigenWorldEditorLayoutV1',backupKey='haigenSouthernRiverPreUpdateV1';
const hooks=`window.__riverMigration=southernRiverStatus;window.__riverCheck=()=>{
 pageSuspended=true;state.autonomy=false;
 const result=window.__riverMigration;
 return {result,active:southernRiverTerrainReady,fish:fishableWaterAt(-1960,4120),pos:{x:state.x,y:state.y},inca:state.incaMind?.position,wood:state.wood,iron:state.minerals.iron,removed:state.removed,stoneDrops:state.stoneDrops,fallen:state.fallen,torch:state.structures.find(s=>s.testTag==='torch'),layout:worldEditorData.placed,scene:objects.filter(o=>southernRiver.depth(o.x,o.y)<12&&!worldEditorHidden.has(o.id)).map(o=>o.id),bridge:southernRiver.bridges.map(b=>Array.from({length:Math.ceil(b.half*2/4)+1},(_,i)=>-b.half+Math.min(b.half*2,i*4)).every(d=>autoStand(b.x+d*b.ux,b.y+d*b.uy))),deep:southernRiver.bridges.map(b=>{const w=southernRiver.centreAt(b.y+130);return blockedBySolid(w.x,w.y,true)&&!incaWadeStand(w.x,w.y)&&wildlifeLandBlocked(w.x,w.y)})};
};window.__riverSave=()=>writeGameSave(true);`;
let payload={x:q.x,y:q.y,worldLayout:3000,wood:17,stone:11,minerals:{iron:7},removed:[6664],structures:[{kind:'trailLantern',x:torch.x,y:torch.y,lit:true,kevPost:true,testTag:'torch'}],stoneDrops:[{id:77777,amount:3,x:drop.x,y:drop.y}],fallen:[{kind:'log',id:4444,x:drop.x+5,y:drop.y+50}],memories:['Synthetic old save retained'],autonomy:false,campClearingDone:true};
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const test of ['fresh','old','layout-conflict','quota-fail']) {
 const p=await browser.newPage({viewport:test==='old'?{width:390,height:844}:{width:1024,height:768},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
 await p.route('**/haigen-engine-v588.js?*',r=>r.fulfill({body:(test==='layout-conflict'?src.replace('const worldLayoutEditingPaused=true;','const worldLayoutEditingPaused=false;'):src).replace(marker,hooks+'\n'+marker),contentType:'application/javascript'}));
 await p.addInitScript(({test,key,layoutKey,backupKey,payload,q})=>{
 if(sessionStorage.getItem('fixture'))return;sessionStorage.setItem('fixture','1');
 if(test!=='fresh')localStorage.setItem(key,JSON.stringify(payload));
 if(test==='layout-conflict')localStorage.setItem(layoutKey,JSON.stringify({format:'haigen-world-layout',version:1,placed:[{id:30001,type:'hamlet-house',x:q.x+180,y:q.y,size:1}],moves:{},hidden:[]}));
 if(test==='quota-fail'){const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===backupKey)throw new DOMException('fixture quota','QuotaExceededError');return orig.call(this,k,v);}}
 },{test,key,layoutKey,backupKey,payload,q});
 await p.goto(gameURL.href,{waitUntil:'domcontentloaded',timeout:45000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.__riverCheck,undefined,{timeout:85000});
 const out=await p.evaluate(()=>window.__riverCheck());console.log(test,JSON.stringify(out));assert.deepEqual(errors,[]);
 if(test==='fresh'||test==='old'){
 assert(out.active,JSON.stringify(out.result));assert(out.bridge.every(Boolean));assert(out.deep.every(Boolean));assert.equal(out.scene.length,0);
 if(test==='fresh'){assert(await p.evaluate(()=>window.__riverSave()));const base=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);payload={...base,...payload,devKitWelcomeGranted:true,lastSavedAt:Date.now(),harvestedAt:{...base.harvestedAt,6664:Date.now()},memories:base.memories.concat('Synthetic old save retained'),incaMind:{...base.incaMind,position:{x:q.x,y:q.y+20,room:null}}};}
 if(test==='old'){
 assert.equal(out.wood,17);assert.equal(out.iron,7);assert(out.removed.includes(6664));assert.equal(out.stoneDrops[0].amount,3);assert.equal(out.torch.testTag,'torch');assert(river.depth(out.pos.x,out.pos.y)>18);assert(river.depth(out.stoneDrops[0].x,out.stoneDrops[0].y)>20);assert(river.depth(out.torch.x,out.torch.y)>60);
 assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).game,backupKey),JSON.stringify(payload));assert(await p.evaluate(()=>window.__riverSave()));
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__riverCheck,undefined,{timeout:85000});
 const after=await p.evaluate(()=>window.__riverCheck());console.log('reload',JSON.stringify(after));assert(after.active);assert.deepEqual(after.pos,out.pos);assert.deepEqual(after.stoneDrops,out.stoneDrops);assert.equal(after.wood,17);assert.equal(after.iron,7);assert.deepEqual(after.torch,out.torch);
 }}
 else {assert(!out.active);assert.equal(out.wood,17);assert.equal(out.iron,7);assert.equal(out.stoneDrops[0].x,payload.stoneDrops[0].x);assert.equal(out.torch.x,payload.structures[0].x);assert.equal(await p.evaluate(k=>localStorage.getItem(k),backupKey),null);if(test==='layout-conflict'){assert.equal(out.layout[0].id,30001);assert.equal(out.layout[0].x,q.x+180);}}
 await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
