'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),path=require('node:path');
const url=new URL(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8980/haigen.html');assert.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'})});try{
for(const [width,height,dpr] of [[390,844,3],[1024,768,2]]){
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message)});
await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));
await p.route('**/haigen-engine-v588.js?*',async r=>{const res=await r.fetch(),s=await res.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);
const source=s.replace('function drawGameFeelDiscovery(p,f){','function drawGameFeelDiscovery(p,f){window.discoveryFrames??=[];if(window.discoveryFrames.length<200)window.discoveryFrames.push({f,x:p.x,y:p.y,colour:p.colour});');
await r.fulfill({response:res,body:source.replace(k,`
let discoveryObject=null;
function discoveryCamera(x,y,offscreen=false){cameraDetached=true;chartSurvey=true;cameraReleaseAt=Infinity;cam.x=x+(offscreen?5000:0);cam.y=y;setCameraZoom(1);}
window.discoveryQA={
 read(){return {serial:gameFeelSerial,frames:window.discoveryFrames||[],slots:gameFeelPool.filter(q=>q.end>performance.now()&&q.material==='discovery').map(q=>({x:q.x,y:q.y,colour:q.colour})),discoveries:[...state.discoveries],herbs:{...state.herbs},flowers:state.flowerFinds,artifacts:state.buriedArtifacts.map(v=>({name:v.name,x:v.x,y:v.y})),stone:state.stone,crystals:state.minerals.crystal||0,removed:discoveryObject?state.removed.includes(discoveryObject.id):false,savedFX:Object.keys(state).some(k=>/gamefeel|discoveryFX|discoveryEffect/i.test(k))};},
 prepare(){close();releaseMovement();controlledSibling='haigen';state.autonomy=false;state.resting=false;idleTime=0;state.daytime=55;state.campClearingDone=true;state.health=100;state.energy=100;state.hunger=100;for(const s of gameFeelPool)s.end=-Infinity;window.discoveryFrames=[];},
 flower(name=null,offscreen=false){
  this.prepare();let selected=null;
  for(const o of objects){if(o.type!=='flower'||state.removed.includes(o.id)||!flowerHasHabitat(o)||!canPlaceScenery(o)||campsiteProtected(o)||campDistance(o.x,o.y)<600||dist(o,ruins)<230||dist(o,trollStumpHome)<350)continue;
   const f=flowerKind(o);if(name?f.name!==name:state.discoveries.includes(f.name))continue;
   const x=o.x,y=o.y+14;if(!autoStand(x,y)||campDanger(x,y)||walkingLakeLevel(x,y)<1.13||islandDepth(x,y)<155)continue;Object.assign(state,{x,y});
   if(closest()?.o!==o)continue;
   if(objects.concat(worldEditorData.placed).some(t=>!worldEditorHidden.has(t.id)&&['mushroom','bush'].includes(t.type)&&canPlaceScenery(t)&&!campsiteProtected(t)&&!state.removed.includes(t.id)&&dist(t,state)<94))continue;
   if(woodlandDetails.some(t=>dist(t,state)<95&&(looseWoodReady(t)||t.kind==='fungi'&&woodlandFungiReady(t)&&!campsiteProtected(t))))continue;
   if(dist(state,einar)<125||dist(state,nico)<150||guardSentryDoorAction()||lodgeDoorAction())continue;selected=o;break;
  }
  if(!selected)throw Error('No eligible isolated flower selection');discoveryObject=selected;discoveryCamera(selected.x,selected.y,offscreen);return {id:selected.id,name:flowerKind(selected).name,colour:flowerKind(selected).color,x:selected.x,y:selected.y,action:actionButtonState().verb,before:this.read()};
 },
 digFixture(tool){
  this.prepare();let target=null;
  for(let y=450;y<2700&&!target;y+=120)for(let x=800;x<3100&&!target;x+=120){const g=terrainAt(x,y),k=tool+':'+Math.floor(x/75)+':'+Math.floor(y/75);
   if(state.excavations[k]||!autoStand(x,y)||campDanger(x,y)||dist({x,y},ruins)<200||dist({x,y},cottage)<500||dist({x,y},trollStumpHome)<300)continue;
   if(tool==='shovel'?(g!=='woodland'||!validDigSpot(x,y)):!['highlands','grove'].includes(g))continue;target={x,y,g};
  }
  if(!target)throw Error('No real excavation fixture');Object.assign(state,{x:target.x,y:target.y});discoveryCamera(target.x,target.y);return {target,before:this.read()};
 },
 dig(tool){
  // Isolate the existing RNG branch to exercise rare and repeat outcomes;
  // no change to production probabilities or the actual digging operation.
  const old=Math.random;Math.random=()=>tool==='shovel'?.01:.995;
  try{digGround(tool);}finally{Math.random=old;}
  return this.read();
 },
 stress(){const before=JSON.stringify([state.discoveries,state.buriedArtifacts,state.herbs,state.minerals,state.stone]);for(let i=0;i<50;i++)gameFeelDiscovery(cam.x,cam.y,'#dfc28b');return {slots:gameFeelPool.length,active:gameFeelPool.filter(q=>q.end>performance.now()).length,unchanged:before===JSON.stringify([state.discoveries,state.buriedArtifacts,state.herbs,state.minerals,state.stone])};}
};
`+k)});});
await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__v127UIReady&&window.discoveryQA,undefined,{timeout:120000});
const skip=p.locator('#woodlandOpeningSkip');if(await skip.isVisible())await skip.tap().catch(()=>{});await p.waitForFunction(()=>document.getElementById('woodlandOpening')?.hidden,undefined,{timeout:120000});
const f=await p.evaluate(()=>discoveryQA.flower());await p.locator('#interactBtn').tap();const found=await p.evaluate(()=>discoveryQA.read());console.log('FLOWER',width,JSON.stringify({f,found}));
assert.equal(found.serial,f.before.serial+1);assert.equal(found.herbs[f.name],(f.before.herbs[f.name]||0)+1);assert.equal(found.flowers,f.before.flowers+1);assert.ok(found.discoveries.includes(f.name)&&found.removed);assert.equal(found.slots[0].colour,f.colour);
await p.waitForFunction(()=>discoveryQA.read().frames.some(f=>f.f>.20&&f.f<.75),undefined,{timeout:5000});
if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'flower-'+width+'.png')});
const repeat=await p.evaluate(n=>discoveryQA.flower(n),f.name);assert.notEqual(repeat.id,f.id);await p.locator('#interactBtn').tap();const repeated=await p.evaluate(()=>discoveryQA.read());assert.equal(repeated.herbs[f.name],found.herbs[f.name]+1);assert.equal(repeated.serial,repeat.before.serial);assert.equal(repeated.slots.length,0);assert.equal(repeated.discoveries.filter(n=>n===f.name).length,1);
const dig=await p.evaluate(()=>{const init=discoveryQA.digFixture('shovel'),first=discoveryQA.dig('shovel'),denied=discoveryQA.dig('shovel');return{init,first,denied}});
console.log('ARTIFACT',width,JSON.stringify(dig));assert.equal(dig.first.artifacts.length,dig.init.before.artifacts.length+1);assert.equal(dig.first.stone,dig.init.before.stone+2);assert.equal(dig.first.serial,dig.init.before.serial+1);assert.equal(dig.denied.artifacts.length,dig.first.artifacts.length);assert.equal(dig.denied.stone,dig.first.stone);assert.equal(dig.denied.serial,dig.first.serial);
await p.waitForFunction(()=>discoveryQA.read().frames.some(f=>f.colour==='#dcb47c'&&f.f>.18&&f.f<.75),undefined,{timeout:5000});if(process.env.PROOF_DIR)await p.screenshot({path:path.join(process.env.PROOF_DIR,'artifact-'+width+'.png')});
const other=await p.evaluate(()=>{const init=discoveryQA.digFixture('shovel'),second=discoveryQA.dig('shovel');return{init,second}});const name=dig.first.artifacts.at(-1).name;assert.equal(other.second.artifacts.at(-1).name,name);assert.equal(other.second.artifacts.length,dig.first.artifacts.length+1);assert.equal(other.second.serial,other.init.before.serial);assert.equal(other.second.discoveries.filter(x=>x===name).length,1);
const crystal=await p.evaluate(()=>{const init=discoveryQA.digFixture('pickaxe'),first=discoveryQA.dig('pickaxe');return{init,first}});assert.equal(crystal.first.crystals,crystal.init.before.crystals+1);assert.equal(crystal.first.serial,crystal.init.before.serial+1);assert.ok(crystal.first.discoveries.includes('Strange crystal'));console.log('CRYSTAL',width,JSON.stringify(crystal));
const crystalRepeat=await p.evaluate(()=>{const init=discoveryQA.digFixture('pickaxe'),second=discoveryQA.dig('pickaxe');return{init,second}});assert.equal(crystalRepeat.second.crystals,crystal.first.crystals+1);assert.equal(crystalRepeat.second.serial,crystalRepeat.init.before.serial);
const off=await p.evaluate(()=>discoveryQA.flower(null,true));await p.locator('#interactBtn').tap();const offscreen=await p.evaluate(()=>discoveryQA.read());assert.ok(offscreen.discoveries.includes(off.name));assert.equal(offscreen.herbs[off.name],(off.before.herbs[off.name]||0)+1);assert.equal(offscreen.serial,off.before.serial);
await p.emulateMedia({reducedMotion:'reduce'});const reduced=await p.evaluate(()=>discoveryQA.flower());await p.locator('#interactBtn').tap();const reducedFound=await p.evaluate(()=>discoveryQA.read());assert.ok(reducedFound.discoveries.includes(reduced.name));assert.equal(reducedFound.herbs[reduced.name],(reduced.before.herbs[reduced.name]||0)+1);assert.equal(reducedFound.serial,reduced.before.serial);
await p.emulateMedia({reducedMotion:'no-preference'});const stress=await p.evaluate(()=>discoveryQA.stress());assert.deepEqual(stress,{slots:8,active:8,unchanged:true});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.discoveryQA,undefined,{timeout:120000});const restored=await p.evaluate(()=>discoveryQA.read());assert.equal(restored.serial,0);assert.equal(restored.slots.length,0);assert.equal(restored.savedFX,false);assert.ok(restored.discoveries.includes(f.name)&&restored.discoveries.includes(name)&&restored.discoveries.includes('Strange crystal'));assert.deepEqual(restored.artifacts,other.second.artifacts);assert.equal(restored.crystals,crystalRepeat.second.crystals);assert.deepEqual(errors,[]);
console.log('REPEAT / OFFSCREEN / REDUCED / RELOAD',width,JSON.stringify({other:other.second.artifacts,crystals:restored.crystals,stress,discoveries:restored.discoveries}));console.log('PASS',width);await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
