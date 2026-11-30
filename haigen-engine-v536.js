
(()=>{'use strict';const cv=document.getElementById('game'),ctx=cv.getContext('2d');let W=0,H=0,dpr=1;function resize(){
 const bounds=cv.getBoundingClientRect();
 dpr=Math.min(devicePixelRatio||1,2);
 W=bounds.width||innerWidth;H=bounds.height||innerHeight;
 // All world layers render at native device resolution: no whole-frame
 // pixel filter, resampling shimmer or low-resolution text.
 // Only original pixel sprites use nearest-neighbour scaling in rbDrawActor,
 // rbDrawCreature, rbDrawTree, rbDrawRock and rbDrawHouse.
 const targetWidth=Math.max(1,Math.round(W*dpr));
 const targetHeight=Math.max(1,Math.round(H*dpr));
 // ResizeObserver can fire repeatedly without a size change. Assigning canvas
 // dimensions clears its backing store and reallocates the GPU surface.
 if(cv.width!==targetWidth)cv.width=targetWidth;
 if(cv.height!==targetHeight)cv.height=targetHeight;
 ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
 ctx.imageSmoothingEnabled=true;
}addEventListener('resize',resize);if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(cv);resize();const $=id=>document.getElementById(id),rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);const WORLD_MIN=-7500, WORLD=10500, WORLD_SPAN=WORLD-WORLD_MIN;let state;const fresh=()=>({x:1500,y:1500,worldLayout:3000,wood:0,stone:0,berries:0,daytime:0,structures:[],removed:[],memories:['Day 1: Haigen arrived in the woodland clearing with Dylan. Somewhere beyond the trees, Skölli was exploring.'],discoveries:[],friends:{heri:48,skolli:12},quests:{collect:false,home:false,friend:false},steps:0,tools:{axe:0,torch:0},food:0,autonomy:false,autoGoal:"gather",lastSavedAt:0,returnReport:[],autoSteps:0,equipped:'hands',harvestedAt:{},mushrooms:0,herbs:{},potions:0,flowerFinds:0,fallen:[],treeHits:{},twigs:0,leaves:0});// Read save slots independently so damaged preview JSON cannot hide older progress.
 function readHaigenSave(storage,restore){
  const previewKey='wandererV127PreviewSave';
  const keys=restore?[]:[previewKey];
  keys.push('wandererV126PreviewSave','wandererV125PreviewSave','wandererV121PreviewSave','wandererTestSave');
  for(const key of keys){
   let raw;
   try{raw=storage.getItem(key)}catch(_){continue}
   if(!raw)continue;
   try{
    const data=JSON.parse(raw);
    if(data&&typeof data==='object'&&!Array.isArray(data)&&
       (!('structures' in data)||Array.isArray(data.structures))&&
       (!('memories' in data)||Array.isArray(data.memories)))return data;
   }catch(_){}
   if(key===previewKey){
    // Retain the damaged original before a subsequent autosave replaces it.
    try{
     // Never overwrite an earlier damaged save that the user may need.
     if(storage.getItem('wandererV127CorruptBackup'))window.__haigenSaveWriteBlocked=true;
     else storage.setItem('wandererV127CorruptBackup',raw);
    }catch(_){window.__haigenSaveWriteBlocked=true}
   }
  }
  return {};
 }
 const useLiveSnapshot=new URLSearchParams(location.search).get('restore')==='1';
 try{state=Object.assign(fresh(),readHaigenSave(localStorage,useLiveSnapshot))}
 catch(_){state=fresh();window.__haigenSaveWriteBlocked=true}
 if(state.skiffBerth!=='saltwick'&&state.skiffBerth!=='island')delete state.skiffBerth;
 delete state.skiffAtSea;
 state.raftAfloat=false;
 let skiffDeparture=null;
 state.campTier=Math.max(1,Math.min(5,Number(state.campTier)||1));if(state.campTier===0&&state.structures.some(q=>q.kind==='shelter'))state.campTier=1;state.hunger=Math.max(0,Math.min(100,Number.isFinite(state.hunger)?state.hunger:85));state.hungerClock=0;state.energy=Math.max(0,Math.min(100,Number.isFinite(state.energy)?state.energy:85));state.resting=false;state.hairStyle=['waves','curls','short','wild'].includes(state.hairStyle)?state.hairStyle:'waves';state.fun=Math.max(0,Math.min(100,Number.isFinite(state.fun)?state.fun:75));state.activity=Math.max(0,Math.min(100,Number.isFinite(state.activity)?state.activity:65));state.diaryEntries=Array.isArray(state.diaryEntries)?state.diaryEntries:[];state.requests=Array.isArray(state.requests)?state.requests:[];state.health=Math.max(1,Math.min(100,Number.isFinite(state.health)?state.health:100));state.lastHitAt=Number(state.lastHitAt)||0;state.tools=Object.assign({axe:0,torch:0,shovel:0,pickaxe:0,net:0},state.tools||{});state.carriedFrogId=Number.isInteger(state.carriedFrogId)&&state.carriedFrogId>=0&&state.carriedFrogId<22?state.carriedFrogId:-1;state.frogsReleased=Math.max(0,Number(state.frogsReleased)||0);state.butterfliesCaught=Math.max(0,Number(state.butterfliesCaught)||0);state.minerals=Object.assign({clay:0,flint:0,iron:0,copper:0,quartz:0,crystal:0},state.minerals||{});state.excavations=state.excavations||{};state.food=Number(state.food)||0;state.autonomy=!!state.autonomy;state.returnReport=Array.isArray(state.returnReport)?state.returnReport:[];state.autoSteps=Number(state.autoSteps)||0;state.harvestedAt=state.harvestedAt||{};state.mushrooms=Number(state.mushrooms)||0;state.herbs=state.herbs||{};state.potions=Number(state.potions)||0;state.flowerFinds=Number(state.flowerFinds)||0;state.fallen=Array.isArray(state.fallen)?state.fallen:[];state.treeHits=state.treeHits||{};state.boulderHits=state.boulderHits&&typeof state.boulderHits==='object'?state.boulderHits:{};state.stoneDrops=Array.isArray(state.stoneDrops)?state.stoneDrops.filter(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&Number(d.amount)>0).slice(0,300):[];state.autoFreeJob=state.autoFreeJob&&typeof state.autoFreeJob==='object'?state.autoFreeJob:null;state.looseWoodTaken=state.looseWoodTaken&&typeof state.looseWoodTaken==='object'?state.looseWoodTaken:{};state.twigs=Number(state.twigs)||0;state.leaves=Number(state.leaves)||0;state.equipped=state.equipped||'hands';state.memories=state.memories.map(m=>m.replaceAll('Héri','Dylan').replaceAll('Dillon','Dylan').replaceAll('Skolli','Skölli'));if(state.worldLayout!==3000){const shift=p=>{if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;p.x=clamp(1500+(p.x-1420)*.39,WORLD_MIN+55,WORLD-55);p.y=clamp(1500+(p.y-1150)*.39,WORLD_MIN+55,WORLD-55)};shift(state);for(const p of state.structures||[])shift(p);for(const p of state.fallen||[])shift(p);state.worldLayout=3000;try{localStorage.setItem('wandererV127PreviewSave',JSON.stringify(state))}catch(e){}}const seeded=n=>{let x=Math.sin(n*127.1+78.233)*43758.5453;return x-Math.floor(x)};
// The original 4200-unit woodland remains in its exact location for old saves and story quests.
const expandedRegions=[
 {id:'downs',name:'The Open Downs',x:-5500,y:3050,w:8800,h:4100,color:'#b8c77e',animals:['🦬','🐇','🦊']},
 {id:'desert',name:'The Dry Lands',x:5900,y:4200,w:1450,h:1650,color:'#e2c681',animals:['🦂','🦎','🐍']},
 {id:'coast',name:'Saltwick Haven Coast',x:-5500,y:6850,w:10500,h:2450,color:'#efd49c',animals:['🦀','🐢','🕊️']},
 {id:'wasteland',name:'The Ashen Expanse',x:3000,y:1600,w:4100,h:3200,color:'#958b80',animals:['🦅','🐀','🦎']},
 {id:'snow',name:'The Frostbound Highlands',x:-8200,y:-8200,w:19500,h:6650,color:'#dce9e9',animals:['🦌','🐇','🐐']},
 {id:'fen',name:'The Forgotten Swamps',x:-3950,y:-1550,w:2450,h:4750,color:'#698976',animals:['🐸','🦆','🪿']},
 {id:'rainforest',name:'Western Rainforest',x:-6500,y:-1550,w:2550,h:6000,color:'#487c5c',animals:['🐸','🦦','🪿']},
 {id:'eastDunes',name:'Eastern Dunes',x:7450,y:4850,w:3000,h:4750,color:'#dcba7d',animals:['🦂','🦎','🐍']}
];
// The ground and wardrobe sample the same gently curved biome borders.
function biomePosition(x,y){
 return {x:x+220*Math.sin(y/1200),y:y+180*Math.sin(x/950)+75*Math.sin(x/420)};
}
function biomeMargin(r,p){
 return Math.min(p.x-r.x,r.x+r.w-p.x,p.y-r.y,r.y+r.h-p.y);
}
function eastWoodland(x,y){return x>=2800&&y>=950&&y<4900&&x<easternRiverX(y)-easternRiverWidth(y);}
function expandedRegion(x,y){
 if(eastWoodland(x,y))return null;
 const p=biomePosition(x,y);
 return expandedRegions.find(r=>biomeMargin(r,p)>=0)||null;
}
if(islandDepth(state.x,state.y)<-105){state.x=1500;state.y=1500}
const regionWardrobe={downs:'#7b8d51',desert:'#e7c38b',coast:'#6aa9ac',wasteland:'#6f6766',snow:'#d3e5eb',rainforest:'#50725c',eastDunes:'#e7c38b',fen:'#586d56'};
const coastRegion=expandedRegions.find(r=>r.id==='coast');
const wildlifeSpecies={
 downs:['bison','hare','fox'],desert:['lizard','scorpion','snake'],
 coast:['crab','turtle','gull'],wasteland:['raven','rat','lizard'],
 snow:['stag','hare','goat'],rainforest:['frog','heron','otter'],eastDunes:['scorpion','lizard','snake'],fen:['frog','heron','otter']
};
const regionalWildlife=[];
for(let i=0;i<108;i++){
 const r=expandedRegions[i%expandedRegions.length],type=wildlifeSpecies[r.id][Math.floor(i/6)%3];
 let x=r.x+110+seeded(78000+i*7)*(r.w-220),y=r.y+110+seeded(78001+i*7)*(r.h-220);
 if(islandDepth(x,y)<110||expandedRegion(x,y)!==r){const mx=r.x+r.w*.5,my=r.y+r.h*.5;for(let n=0;n<12&&(islandDepth(x,y)<110||expandedRegion(x,y)!==r);n++){x=x*.65+mx*.35;y=y*.65+my*.35}}
 regionalWildlife.push({id:i,region:r.id,type,x,y,homeX:x,homeY:y,targetX:x,targetY:y,
  speed:({bison:11,hare:19,fox:18,lizard:15,scorpion:11,snake:12,crab:9,turtle:7,
   gull:12,raven:13,rat:14,stag:18,goat:14,frog:13,heron:10,otter:16})[type]||12,
  size:(type==='rat'?.64:.88)+seeded(i*23+3)*.28,phase:seeded(i*11+5)*6.28,face:1,gait:0,
  pause:1200+seeded(i*17+8)*4500,scaredUntil:0,walking:false
 });
}
// Unknown wasteland wildlife: peaceful, rare, and confined to the Ashen Expanse.
// Original 108 animal placements stay intact; new IDs begin at 108.
const wasteRegion=expandedRegions.find(r=>r.id==='wasteland');
for(let i=0;i<15;i++){
 const type=['watcher','ashCreeper','scuttleback'][i%3];
 const x=wasteRegion.x+170+seeded(92000+i*31)*(wasteRegion.w-340);
 const y=wasteRegion.y+170+seeded(92001+i*31)*(wasteRegion.h-340);
 if(islandDepth(x,y)<110)continue;
 regionalWildlife.push({
  id:108+i,region:'wasteland',type,x,y,homeX:x,homeY:y,targetX:x,targetY:y,
  speed:type==='watcher'?23:type==='ashCreeper'?9:17,
  size:(type==='watcher'?.8:1)+seeded(92002+i*31)*.2,
  phase:seeded(92003+i*31)*6.28,face:1,gait:0,
  pause:1100+seeded(92004+i*31)*6200,scaredUntil:0,walking:false
 });
}

// Two local encounters. Their discovery names use the existing journal/save system.
const trollHabitats=[
 {name:'Mossroot Troll',x:2350,y:1950,pelt:'#618055',hide:'#9ba576',trim:'#b4d477',
  thought:'That little troll has a whole cushion of moss growing on its back.'},
 {name:'Cinder Troll',x:3500,y:5350,pelt:'#585057',hide:'#93847c',trim:'#efa568',
  thought:'Those orange specks are blinking. There’s a little troll under all that ash!'}
];
const trollSprites=[
 ['     tt  t     ','   ttggtggt    ','  tggggggggt   ','   gghhhhhh    ',' hhhhehhehhhhh ','  hhhhnhhhhhh  ','    hhnnnhh    ','   gggghgggg   ','  hgggggggggh  ',' hh ggggggg hh ',' hh  ggggg  hh '],
 ['   s     s     ','   ss   ss     ','   ssgggss     ','  gghhhhhgg    ',' sshhehhehhss  ','  shhhnnhhhs   ','    hhnnnhh    ','  ssgggggggss  ',' shgggtgggtghs ',' hh ggggggg hh ',' hh  ggggg  hh ']
];
function updateTrolls(dt){} // Legacy encounter spawning retired.
const trollSpriteSize=136;
const ospreyArt=new Image();
ospreyArt.src='./assets/great-lake-ospreys.webp';
const ospreyFlightHistory=[];
function drawOspreySprite(frame,x,y,angle,size){
 if(!ospreyArt.complete||!ospreyArt.naturalWidth)return false;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(ospreyArt,(frame%3)*192,Math.floor(frame/3)*192,192,192,-size/2,-size/2,size,size);
 ctx.restore();return true;
}
const {trollFacing,drawTrollSprite}=window.HaigenTrollSprites(ctx,(...a)=>ellipse(...a));
function drawTroll(t,i){
 const p=t.pos,stride=t.walking?Math.sin(time*.009*(t.scuttleSpeed||1)):0,pixel=2.8;
 if(drawTrollSprite(i,p.x,p.y,trollSpriteSize,t.dir||(t.face<0?'left':'right'),t.walking,time*(t.scuttleSpeed||1)))return;
 ellipse(p.x,p.y+1,18,5,'#26362955');
 ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));ctx.scale(t.face||1,1);
 for(const side of [-1,1]){
  ctx.fillStyle='#53483f';ctx.fillRect(side*7-4,-7+side*stride*2,9,8);
 }
 ctx.translate(-7.5*pixel,-36-Math.abs(stride)*2);
 const colours={g:t.pelt,h:t.hide,t:t.trim,s:'#454348',n:'#796956',e:'#242424'};
 trollSprites[i].forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]!==' '){
  ctx.fillStyle=colours[row[x]];ctx.fillRect(x*pixel,y*pixel,pixel+.2,pixel+.2);
 }});
 ctx.restore();
}

const {regionalLandPoint,wildlifeFacing}=window.HaigenWildlifeNavigation({expandedRegions,clamp,islandDepth:(...a)=>islandDepth(...a),expandedRegion:(...a)=>expandedRegion(...a)});
// Job 22: four fixed, non-persistent woodland deer; existing tundra stags are untouched.
const woodlandDeer=Array.from({length:4},(_,i)=>{
 const x=650+(i%2)*1750+seeded(92200+i)*260,y=680+Math.floor(i/2)*1500+seeded(92210+i)*250;
 return {x,y,homeX:x,homeY:y,targetX:x,targetY:y,phase:i*1.7,face:1,gait:0,
  walking:false,pause:1600+i*900,scaredUntil:0,alertUntil:0};
});
function woodlandDailyPhase(){
 const phase=((state.daytime%180)+180)%180;
 if(nightStrength()>.5)return 3;
 if(phase>=173||phase<45)return 0;
 return phase<83?1:2;
}
const wildlifeUpdateDebt=new WeakMap();
function wildlifeBudget(a,dt,fullRate){
 const z=worldZoom();
 const near=fullRate||(Math.abs(a.x-state.x)<1200&&Math.abs(a.y-state.y)<1200)||(Math.abs(a.x-cam.x)<W/(2*z)+400&&Math.abs(a.y-cam.y)<H/(2*z)+400)||companions.some(c=>Math.abs(a.x-c.x)<400&&Math.abs(a.y-c.y)<400);
 const elapsed=Math.min(150,(wildlifeUpdateDebt.get(a)||0)+dt);
 if(!near&&elapsed<100){wildlifeUpdateDebt.set(a,elapsed);return 0}
 wildlifeUpdateDebt.set(a,0);return near?Math.min(elapsed,50):elapsed;
}
function updateWoodlandDeer(frameDt){return window.HaigenUpdateWoodlandDeer(frameDt,{woodlandDailyPhase,companions,woodlandDeer,wildlifeBudget,time,blockedBySolid,rbWoodland,deerThreat,dist,clamp,seeded,campDistance,campProtectionRadius,deerEscape,birds,wildlifeCampStep,resolveSolidMovement});}

function drawWoodlandDeer(){
 for(const a of woodlandDeer){
  if(Math.abs(a.x-cam.x)>1050||Math.abs(a.y-cam.y)>800)continue;
  // Existing worldFaunaDraw tries illustrated stag atlases and falls back to generated sprites.
  worldFaunaDraw('stag',a.x,a.y,a.face<0?'left':'right',a.walking,a.gait*150,2.1,
   time<a.scaredUntil?'flee':time<a.alertUntil?'alert':a.walking?'walk':'forage');
 }
}
function updateRegionalWildlife(frameDt){return window.HaigenUpdateRegionalWildlife(frameDt,{updateWoodlandDeer,regionalWildlife,animalAlive,wildlifeBudget,hostileTypes,time,dist,state,cottage,safeRadius,collapseRemaining,regionalLandPoint,wildlifeFacing,takeDamage,seeded});}
function drawRegionalWildlife(){
 drawWoodlandDeer();
 for(const a of regionalWildlife){
  if(!animalAlive(a)||Math.abs(a.x-cam.x)>1050||Math.abs(a.y-cam.y)>800)continue;
  drawWildAnimal(a);
 }
}
// All biome creatures are drawn in canvas, not font glyphs or emoji.
// Faces, gait and species-specific body proportions distinguish each animal.
function drawWildAnimal(a){
 // Wetland frogs now use the ORIGINAL funny leg-kick animation.
 if(a.type==='frog'){
  const phase=a.walking?((a.gait*.16)%1+1)%1:0;
  const step=(a.face||1)*10;
  drawFrog({id:10000+a.id,x:a.x,y:a.y,phase:a.phase||0,
   colour:a.id%4===0?'#a18a54':'#63a64b',
   hopUntil:a.walking?time+(1-phase)*430:0,hopDuration:430,
   fromX:a.x-step*phase,fromY:a.y,toX:a.x+step*(1-phase),toY:a.y,
   scaredHop:(a.scaredUntil||0)>time});
  return;
 }
 if((illustratedFaunaReady||illustratedExtraReady||skolliAtlasReady)&&
 ['snake','scorpion','crab','lizard','hare','gull','raven','heron','bison','stag','goat','turtle','rat','fox','otter','watcher','ashCreeper','scuttleback'].includes(a.type)){
  const kind=a.type;
  worldFaunaDraw(kind,a.x,a.y,a.heading||(a.face<0?'left':'right'),a.walking,a.gait*150,Math.max(.65,a.size*.96),a.windupMs>0?'windup':a.lungeMs>0?'attack':time<a.scaredUntil?'flee':a.walking?'walk':a.pause>1900?'rest':'forage');
  // Attack tells and health bars remain visible over the illustrated sprites.
  if(animalHp(a)<(wildlifeHealth[a.type]||3)){
   const hp=animalHp(a)/(wildlifeHealth[a.type]||3);
   ctx.fillStyle='#293733';ctx.fillRect(a.x-22,a.y-67,44,7);
   ctx.fillStyle='#d99472';ctx.fillRect(a.x-21,a.y-66,42*Math.max(0,hp),5);
  }
  if(a.windupMs>0){
   ctx.fillStyle='#f6d798';ctx.font='bold 20px system-ui';ctx.textAlign='center';
   ctx.fillText('!',a.x,a.y-73);
  }
  return;
 }
 const k=a.type,bird=['gull','raven','heron'].includes(k),hopper=k==='hare'||k==='frog';const bounce=a.walking?(bird?Math.abs(Math.sin(a.gait*1.4))*5:hopper?Math.abs(Math.sin(a.gait))*7:Math.sin(a.gait)*1.5):Math.sin(time*.001+a.phase)*.25;const t=-bounce;
 ctx.save();ctx.translate(a.x,a.y+t);ctx.scale(a.face*a.size,a.size);
 ctx.lineCap='round';ctx.lineJoin='round';
 const e=(x,y,rx,ry,c)=>ellipse(x,y,rx,ry,c);
 const stroke=(pts,c,w=3)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);ctx.stroke()};
 const eye=(x,y)=>e(x,y,1.7,1.7,'#202d2e');
 const leg=(x,color,len=12)=>{const move=a.walking?Math.sin(a.gait+(x<0?0:Math.PI))*4:0;stroke([[x,-4],[x-2+move*.35,6],[x+move,len]],color,3.7)};
 e(2,9,17,5,'#233c3555');
 if(k==='bison'||k==='stag'||k==='goat'){
  const b=k==='bison',goat=k==='goat',c=b?'#87543b':goat?'#b7a891':'#bd8557';
  for(const x of [-16,-7,11,20])leg(x,b?'#704331':goat?'#817b70':'#91644c',b?12:16);
  e(-3,-15,b?25:22,b?18:12,c);
  if(b)e(-20,-19,16,18,'#68412f');
  e(20,-19,b?15:10,10,c);e(29,-15,8,6,b?'#a97e60':'#cfab84');eye(26,-22);
  if(b){stroke([[18,-24],[14,-31],[8,-33]],'#ecd1a0',4);stroke([[26,-26],[30,-35],[37,-34]],'#ecd1a0',4)}
  if(k==='stag')for(const side of [-1,1]){let x=21+side*6;stroke([[x,-27],[x+side*6,-46],[x+side*14,-55]],'#86613f',3.5);
   stroke([[x+side*5,-43],[x+side*18,-44]],'#86613f',2.5);stroke([[x+side*8,-50],[x+side*9,-60]],'#86613f',2.3)}
  if(goat){stroke([[20,-27],[15,-42],[11,-44]],'#6d6658',3);stroke([[29,-27],[35,-39],[41,-40]],'#6d6658',3)}
  e(-25,-14,5,5,b?'#67422f':'#eadbb5');
 }else if(k==='rat'){
  const sw=a.walking?Math.sin(a.gait)*5:0;stroke([[-15,-9],[-28,-16],[-40,-8+sw],[-52,-15+sw]],'#c9a19a',2.6);
  e(0,-10,16,8,'#8e8983');for(const x of [-11,8])leg(x,'#9e9189',7);
  e(15,-14,11,8,'#a69a94');e(10,-23,6,7,'#bca9a3');e(22,-22,5,6,'#bca9a3');
  e(23,-11,9,4,'#beb0a7');e(31,-11,2.5,2.5,'#bd8e93');eye(24,-16);
  for(let i=0;i<3;i++)stroke([[25,-10+i*2],[35,-11+i*3]],'#e6d7cd',.9);
 }else if(k==='fox'||k==='otter'){
  const fox=k==='fox',otter=k==='otter',fur=fox?'#c87b43':otter?'#746752':'#958b81';
  for(const x of [-15,-7,8,17])leg(x,fur,9);
  stroke([[-17,-13],[-32,-22],[-39,-16]],fur,fox?10:5);if(fox)e(-36,-19,7,6,'#e9d8bb');
  e(-1,-11,19,10,fur);e(17,-16,11,9,fur);e(27,-14,9,5,fox?'#e8caa8':'#b6aa98');
  if(fox){poly([[11,-22],[12,-38],[21,-26]],fur);poly([[23,-26],[30,-37],[30,-20]],fur)}
  else{e(12,-24,3,4,fur);e(22,-25,3,4,fur)}
  eye(25,-18);e(34,-14,2,2,'#332a29');
 }else if(k==='hare'){
  e(-4,-7,16,11,'#b7a58d');e(13,-10,10,9,'#c6b59b');
  e(8,-29,5,21,'#a9907d');e(21,-32,5,24,'#b5a18b');
  e(8,-29,2,15,'#e6b5a4');e(21,-32,2,17,'#e6b5a4');
  e(-18,-5,8,8,'#c5b398');e(-18,-11,6,6,'#ebe6dc');eye(20,-13);
 }else if(k==='lizard'||k==='snake'){
  const snake=k==='snake',c=snake?'#8c955e':'#76a268';
  stroke([[-12,-10],[-24,-16],[-33,-7],[-46,-13]],c,snake?8:5);
  e(0,-10,19,snake?6:8,c);e(20,-10,11,7,snake?'#a2aa72':'#a8bf83');
  if(!snake)for(const x of [-12,12])for(const side of [-1,1]){const walk=a.walking?Math.sin(a.gait*1.3+(x<0?0:Math.PI)+(side>0?Math.PI:0))*5:0;stroke([[x,-7],[x+4*side+walk*.4,-7+side*10],[x+9*side+walk,-6+side*12]],'#5b8a5d',3);}
  if(snake)stroke([[26,-6],[35,-4],[39,-7]],'#bc7771',1.5);
  eye(26,-13);
 }else if(k==='scorpion'){
  e(0,-8,14,9,'#a46f4a');e(16,-9,8,6,'#bc8454');
  for(const side of [-1,1])for(let i=0;i<3;i++)stroke([[-10+i*9,-8],[-15+i*9,side*10],[-6+i*9,side*15]],'#9a6547',2.7);
  for(const side of [-1,1])stroke([[13,-9],[26,side*16],[32,side*12]],'#a76a4c',4);
  stroke([[-13,-10],[-23,-24],[-18,-34],[-7,-36]],'#a46c46',5);
  poly([[-7,-36],[-13,-43],[1,-38]],'#8a5538');eye(19,-12);
 }else if(k==='crab'){
  e(0,-9,14,10,'#ce7556');e(0,-14,11,5,'#f09d79');
  for(const side of [-1,1]){for(let i=0;i<3;i++){const scuttle=a.walking?Math.sin(a.gait*1.7+i*2.5+(side>0?Math.PI:0))*3:0;stroke([[side*9,-7],[side*(17+i*3),2+i*4],[side*(21+i*3)+scuttle,3+i*6]],'#b96752',2.8)}
   stroke([[side*10,-15],[side*24,-22],[side*29,-17]],'#c87452',4);e(side*29,-17,6,6,'#ea9876')}
  e(-5,-19,3.5,3.5,'#fff4de');e(6,-19,3.5,3.5,'#fff4de');eye(-5,-19);eye(6,-19);
 }else if(k==='turtle'){
  for(const x of [-13,13]){e(x,1,8,5,'#7f9f75');e(x,-19,8,5,'#7f9f75')}
  e(0,-10,19,15,'#6b8768');e(0,-12,15,12,'#a2a479');e(0,-12,8,7,'#89946d');
  e(23,-13,9,7,'#80a47a');eye(28,-14);poly([[-18,-10],[-28,-13],[-20,-5]],'#7d9c76');
 }else if(k==='gull'||k==='raven'||k==='heron'){
  const heron=k==='heron',raven=k==='raven',c=raven?'#4c5060':heron?'#8fa3aa':'#ece9dd';
  for(const x of [-5,5]){const step=a.walking?Math.sin(a.gait*1.4+(x<0?0:Math.PI))*3:0;stroke([[x,-2],[x+step,heron?17:9]],heron?'#b9a369':'#b29d74',2.5)}
  e(-2,-11,heron?11:15,heron?14:10,c);
  poly([[-10,-16],[-21,-22],[-11,-6]],raven?'#353d4d':'#c3cbd0');
  if(heron){stroke([[4,-20],[17,-38],[23,-37]],c,5);e(23,-36,6,6,c);poly([[28,-37],[43,-34],[28,-32]],'#cbb078');eye(24,-39)}
  else{e(13,-16,7,6,c);poly([[17,-16],[30,-13],[17,-11]],raven?'#66717d':'#e6b55f');eye(15,-18)}
 }else if(k==='watcher'){
  // Hooded pebble-shaped thing with enormous luminous eyes and springy feet.
  const twitch=Math.sin(time*.011+a.phase)*2;
  for(const sign of [-1,1])stroke([[sign*10,-4],[sign*17+twitch,7],[sign*23,11]],'#746f79',3);
  e(0,-12,17,15,'#65666d');e(0,-17,14,11,'#454951');
  e(-10,-27,9,9,'#8d8f89');e(10,-27,9,9,'#8d8f89');
  for(const x of [-10,10]){e(x,-29,5,6,'#d5d8b4');e(x,-29,2.5,4,'#283d3f')}
  e(0,-11,4,2,'#8a9186');
 }else if(k==='ashCreeper'){
  // Low, many-legged creature that scuttles over the ruined earth.
  const flex=Math.sin(time*.007+a.phase)*3;
  for(let i=0;i<4;i++)for(const sign of [-1,1]){
   const xx=-21+i*14;
   stroke([[xx,-10],[xx+sign*7,-1],[xx+sign*(15+flex),9]],'#756d67',2.8);
  }
  e(-5,-13,28,11,'#85817a');e(-10,-17,20,7,'#55595b');
  poly([[-30,-13],[-39,-19],[-36,-5]],'#6c6a64');
  e(21,-12,10,8,'#9d9584');e(27,-15,3,3,'#d8ca97');e(27,-15,1.5,1.8,'#343939');
  stroke([[25,-18],[35,-32+flex]],'#7c7971',2);
 }else if(k==='scuttleback'){
  // Beetle-lizard hybrid, plated shell and darting little legs.
  stroke([[-19,-11],[-33,-16],[-43,-8]],'#74766b',4);
  for(let i=0;i<3;i++)for(const sign of [-1,1]){
   const step=a.walking?Math.sin(a.gait*1.9+i+sign)*4:0;
   stroke([[-13+i*13,-10],[-17+i*13,sign*7],[-23+i*13+step,sign*12]],'#5c615b',3);
  }
  e(-4,-15,23,15,'#707b70');e(-6,-18,19,11,'#aaa68a');
  for(let i=0;i<3;i++)stroke([[-16+i*12,-26],[-10+i*12,-7]],'#7d806f',2);
  e(19,-12,11,8,'#6b776b');
  for(const sign of [-1,1])stroke([[23,-9],[32,sign*6],[38,sign*3]],'#9c9786',2.8);
  e(25,-15,2.5,2.5,'#e1cbb2');eye(26,-15);
 }else if(k==='frog'){
  e(0,-7,14,8,'#5f9b6b');e(-9,-12,9,7,'#77b57d');e(10,-12,9,7,'#77b57d');
  for(const x of [-10,11]){e(x,-18,4.5,4.5,'#d2e9c5');eye(x,-18)}
  for(const x of [-11,11])stroke([[x,-3],[x*1.7,6],[x*1.9,10]],'#538a63',3.3);
 }
 if(animalHp(a)<(wildlifeHealth[a.type]||3)){
  ctx.fillStyle='#2d3839';ctx.fillRect(-21,-56,42,6);
  ctx.fillStyle='#d58d6b';ctx.fillRect(-20,-55,40*Math.max(0,animalHp(a))/(wildlifeHealth[a.type]||3),4);
 }
 if(a.windupMs>0){ctx.fillStyle='#f1d79a';ctx.font='bold 18px system-ui';ctx.fillText('!',0,-43)}
 ctx.restore();
}
const regionalNightPalette={downs:'#6e856e',desert:'#a58e74',coast:'#a99d83',wasteland:'#777177',snow:'#b3cbd8',fen:'#506d69'};
function coastWaterline(y){return coastRegion.x+coastRegion.w*(.715+.038*Math.sin(y/390)+.016*Math.sin(y/135))}
function biomeColor(r,night){return mixColour(r.color,regionalNightPalette[r.id]||'#647568',night*.87)}
// V98: one rounded island, continuous beach, naturally blended biome boundaries.
function islandDepth(x,y){
 // V177: broad, irregular mainland; independent western rainforest and eastern dunes islands.
 // Existing woodland coordinates and saves remain in place.
 const smooth=(v)=>Math.max(0,Math.min(1,v));
 const irregular=(a)=>.052*Math.sin(5*a+.8)+.038*Math.cos(9*a-1.1)+.023*Math.sin(15*a+.5);
 const dx=(x-1200)/6500,dy=(y-900)/7800,a=Math.atan2(dy,dx);
 const north=.18*Math.exp(-Math.pow((x+700)/3000,2))*smooth((-y+1700)/3800);
 const southern=.12*Math.exp(-Math.pow((x+900)/3500,2))*smooth((y-4200)/3500);
 const eastBight=.17*Math.exp(-Math.pow((y-2200)/2500,2))*smooth((x-4000)/2500);
 const mainland=(1+irregular(a)+north+southern-eastBight-Math.hypot(dx,dy))*6300;
 const ja=Math.atan2((y-1050)/2400,(x+6000)/1350);
 const jungle=(1+.08*Math.sin(5*ja+.3)+.035*Math.cos(9*ja)-Math.hypot((x+6000)/1350,(y-1050)/2400))*1350;
 const ea=Math.atan2((y-7200)/2250,(x-9000)/1400);
 const eastern=(1+.105*Math.sin(5*ea-.6)+.06*Math.cos(8*ea)-Math.hypot((x-9000)/1400,(y-7200)/2250))*1400;
 // Lighthouse stands on its own small rocky island off Riverwatch's southeast coast.
 const lx=6100,ly=6600,la=Math.atan2((y-ly)/165,(x-lx)/205);
 const lighthouseIsland=(1+.09*Math.sin(5*la)+.035*Math.cos(9*la)-Math.hypot((x-lx)/205,(y-ly)/165))*205;
 const emberLand=(1-Math.hypot((x-6900)/2300,(y-2450)/1850))*1850;
 return Math.max(mainland,jungle,eastern,lighthouseIsland,emberLand);
}
function coastSmooth(a,b,v){const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
const biomePalette=expandedRegions.map(r=>({
 id:r.id,x:r.x,y:r.y,w:r.w,h:r.h,
 rgb:[parseInt(r.color.slice(1,3),16),parseInt(r.color.slice(3,5),16),parseInt(r.color.slice(5,7),16)]
}));
// Eastern watershed: winding north-to-south river separating the central forest from hot eastern lands.
function easternRiverX(y){return 4450+210*Math.sin(y*.00125)+95*Math.sin(y*.0031+1.4)}
function easternRiverWidth(y){return 72+18*Math.sin(y*.0027)}
function easternRiverDepth(x,y){
 if(y<950||y>7500)return 999;
 return Math.abs(x-easternRiverX(y))-easternRiverWidth(y);
}
const easternBridges=[{y:2670,name:'Old Timber Crossing'},{y:4520,name:'Stoneward Bridge'},{y:5530,name:'Riverwatch Bridge'}];
function drawEasternBridges(left,right,top,bottom){
 for(const bridge of easternBridges){
  const x=easternRiverX(bridge.y),y=bridge.y;
  if(x+170<left||x-170>right||y+95<top||y-95>bottom)continue;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#493a2c';ctx.fillRect(-112,-34,224,68);
  ctx.fillStyle='#b38a55';
  for(let i=-102;i<104;i+=17){ctx.fillRect(i,-28,13,56);ctx.fillStyle='#89633c';ctx.fillRect(i+11,-28,3,56);ctx.fillStyle='#b38a55'}
  ctx.fillStyle='#57432e';ctx.fillRect(-120,-43,240,9);ctx.fillRect(-120,34,240,9);
  for(const px of [-107,-52,3,58,107]){ctx.fillStyle='#382e27';ctx.fillRect(px,-48,9,15);ctx.fillRect(px,33,9,15)}
  ctx.restore();
 }
}
function emberBiomeWeight(x,y){return 1-coastSmooth(.76,1.04,Math.hypot((x-6600)/1800,(y-2350)/1650));}
function emberLavaWidth(y){return 28+14*Math.sin(y*.009);}
function emberLavaX(y,side){return 6800+side*(690+120*Math.sin(y*.004)+.19*(y-2400));}
function emberLavaAt(x,y){return y>2200&&y<3450&&emberBiomeWeight(x,y)>.55&&[-1,1].some(side=>Math.abs(x-emberLavaX(y,side))<emberLavaWidth(y));}
function islandTerrainRGB(x,y){
 // Job 233: ~12% calmer base woodland green (LTTP-readable field, not vivid soup).
 let red=138,green=168,blue=108,snow=0,waste=0,desert=0;
 const p=biomePosition(x,y);
 const terrainRegion=expandedRegion(x,y);
 for(let i=0;i<biomePalette.length;i++){
  const r=biomePalette[i];
  // V291: continuous biome blending instead of 24-unit pixel-cell boundary jitter.
  // Organic low-frequency variation keeps transitions natural without square borders.
  const offset=18*Math.sin(x*.0037+y*.0019+i*2.1)+12*Math.sin(y*.0053-x*.0027+i*.7);
  const margin=biomeMargin(r,p)+offset;
  const w=(eastWoodland(x,y)||(r.id==='desert'&&x<5800))?0:coastSmooth(-36,36,margin);
  red+=(r.rgb[0]-red)*w;green+=(r.rgb[1]-green)*w;blue+=(r.rgb[2]-blue)*w;
  if(r.id==='snow')snow=w;if(r.id==='wasteland')waste=w;if(r.id==='desert')desert=w;
 }
 if(terrainRegion?.id==='fen')return fenGroundColour(x,y,[red,green,blue]);
 const river=easternRiverDepth(x,y);if(river<0&&islandDepth(x,y)>80){const bank=coastSmooth(-25,0,river);return [37+35*bank,112+49*bank,136+40*bank]}
 // Keep the coastline visually calmer while retaining existing inland terrain texture.
 const d=islandDepth(x,y),noise=(Math.sin(x*.032+y*.012)+Math.sin(y*.069-x*.023))*2.5;
 // Northern Tundra: soften fine ground speckling where snow meets exposed stone.
 // Keep the coastline, biome boundaries and all non-snow regions unchanged.
 const tundraCalm=terrainRegion?.id==='snow'?1-.45*snow:1;
 const landNoise=noise*coastSmooth(0,120,d)*tundraCalm;
 if(d<0){
  const t=coastSmooth(0,240,-d),foam=1-coastSmooth(0,13,Math.abs(d+3));
  return [(71-34*t)*(1-foam*.7)+231*foam*.7+noise,
          (171-60*t)*(1-foam*.7)+238*foam*.7+noise,
          (182-29*t)*(1-foam*.7)+228*foam*.7+noise];
 }
 const volcanic=emberBiomeWeight(x,y)*coastSmooth(0,150,d);
 if(volcanic>0){const grain=7*Math.sin(x*.024+y*.013)*Math.cos(y*.019-x*.011)+5*Math.sin(x*.006-y*.009);red+=(49+grain-red)*volcanic;green+=(43+grain-green)*volcanic;blue+=(41+grain-blue)*volcanic;}
 // Job 4: gently blend woodland ground tones without changing terrain geometry.
 // Smoothly fade the effect at the woodland boundary; keep coast, river and fen intact.
 // Feather woodland colour detail across neighbouring biome edges, never a hard cutoff.
 const neighbouringBiomeBlend=Math.max(0,...expandedRegions.map(r=>coastSmooth(-120,120,biomeMargin(r,p))));
 const woodlandFade=(1-neighbouringBiomeBlend)*coastSmooth(100,380,x)* (1-coastSmooth(2700,3100,x))*
  coastSmooth(100,380,y)*(1-coastSmooth(2700,3100,y));
 const woodlandDetail=(Math.sin(x*.009+y*.006)*Math.cos(y*.008-x*.004)*3.2+
  Math.sin(x*.019-y*.013)*1.3)*woodlandFade;
 red+=woodlandDetail*.55;green+=woodlandDetail;blue+=woodlandDetail*.45;
 // Haigen's Woodlands: faint grass, forest-earth and moss colour variation.
 // Reuse the existing woodland fade; RGB only, with no new terrain or objects.
 const woodlandMoss=Math.sin(x*.0045-y*.0022)*Math.cos(y*.0041+x*.0018)*2.1*woodlandFade;
 red+=woodlandMoss*.50;green+=woodlandMoss*.85;blue+=woodlandMoss*.55;
 // Natural continuous woodland colour field, baked into existing terrain chunks.
 const n1=Math.sin(x*.013+y*.008+1.8*Math.sin(y*.006))*Math.cos(y*.011-x*.004);
 const n2=Math.sin(x*.041-y*.027)*Math.cos(y*.037+x*.019);
 const earth=coastSmooth(.15,.85,n1),moss=coastSmooth(-.6,.1,-n1);
 red+=(earth*13-moss*18+n2*3)*woodlandFade;
 green+=(-earth*28-moss*9+n2*4)*woodlandFade;
 blue+=(-earth*18-moss*20+n2*2)*woodlandFade;

 // Subtle cold-stone undertones in the snow transition, without new terrain patches.
 // Fade naturally through the existing snow weight; leave other biomes untouched.
 const tundraStone=terrainRegion?.id==='snow'?Math.sin(x*.0047+y*.0021)*Math.cos(y*.0039-x*.0018)*3.2*snow*(1-snow*.45):0;
 red+=tundraStone*.75;green+=tundraStone*.88;blue+=tundraStone;
 // Northern Tundra: faint icy-blue and exposed-rock colour variation in existing snow.
 // Decorative RGB only; feather at the snow biome edge, without changing terrain.
 const tundraEdge=terrainRegion?.id==='snow'?snow:0;
 const tundraIce=Math.sin(x*.0043-y*.0024)*Math.cos(y*.0041+x*.0019)*2.8*tundraEdge;
 red+=tundraIce*.55;green+=tundraIce*.83;blue+=tundraIce;
 // Ashen Expanse: restrained ash-and-stone mottling fades with the existing biome blend.
 // Decorative colour only; no terrain, object or collision changes.
 const ashenGrain=terrainRegion?.id==='wasteland'?Math.sin(x*.0051+y*.0027)*Math.cos(y*.0043-x*.0022)*3.5*waste:0;
 red+=ashenGrain;green+=ashenGrain*.91;blue+=ashenGrain*.84;
 // Ashen Expanse: muted charcoal and exposed-stone colour variation in existing ground.
 // RGB only; existing wasteland blend fades the effect at its boundaries.
 const ashenStone=terrainRegion?.id==='wasteland'?Math.sin(x*.0044-y*.0022)*Math.cos(y*.0037+x*.0021)*2.9*waste:0;
 red+=ashenStone*.78;green+=ashenStone*.83;blue+=ashenStone*.91;
 // Eastern Desert: low-frequency sand-and-stone variation fades at the existing biome edge.
 // Decorative colour only; Thrummaw, scenery, paths and terrain geometry remain unchanged.
 const desertStone=terrainRegion?.id==='desert'?Math.sin(x*.0046+y*.0023)*Math.cos(y*.0038-x*.0021)*3.4*desert:0;
 red+=desertStone;green+=desertStone*.78;blue+=desertStone*.55;
 // Eastern Desert: warm sand and cooler sandstone variation within existing ground.
 // Decorative colour only; reuse the desert blend to feather out at its boundary.
 const desertSand=terrainRegion?.id==='desert'?Math.sin(x*.0042-y*.0021)*Math.cos(y*.0036+x*.0018)*2.8*desert:0;
 red+=desertSand;green+=desertSand*.72;blue+=desertSand*.48;
 // Open Downs: gently varied grassy earth, feathered inland from the coastline.
 // Colour-only detail, leaving the coast, paths, objects and terrain geometry intact.
 const downsShoreFade=terrainRegion?.id==='downs'?coastSmooth(100,380,d):0;
 const downsGrain=terrainRegion?.id==='downs'?Math.sin(x*.0049+y*.0026)*Math.cos(y*.0041-x*.002)*3.1*downsShoreFade:0;
 red+=downsGrain*.78;green+=downsGrain;blue+=downsGrain*.49;
 // Open Downs: subdued grass, dry-earth and exposed-stone tones in existing ground.
 // Decorative RGB only; fade toward the shoreline without changing any terrain.
 const downsEarth=terrainRegion?.id==='downs'?Math.sin(x*.0043-y*.0021)*Math.cos(y*.0037+x*.0019)*2.8*downsShoreFade:0;
 red+=downsEarth*.85;green+=downsEarth;blue+=downsEarth*.58;
 // Eastern island dunes: restrained sand-and-stone variation, feathered off the shore.
 // Decorative colour only; existing island shapes, bridges and objects are unchanged.
 const easternIslandGrain=terrainRegion?.id==='eastDunes'?Math.sin(x*.0048+y*.0024)*Math.cos(y*.0042-x*.0021)*3.1*coastSmooth(85,330,d):0;
 red+=easternIslandGrain;green+=easternIslandGrain*.82;blue+=easternIslandGrain*.57;
 // Western Rainforest: restrained moss-and-damp-earth tones feather into existing ground.
 // Colour only; forest objects, waterways, paths and terrain geometry stay unchanged.
 const rainforestEdge=terrainRegion?.id==='rainforest'?coastSmooth(0,130,biomeMargin(expandedRegions.find(r=>r.id==='rainforest'),p)):0;
 const rainforestGrain=Math.sin(x*.0048+y*.0025)*Math.cos(y*.004-x*.0022)*3.2*rainforestEdge;
 red+=rainforestGrain*.63;green+=rainforestGrain;blue+=rainforestGrain*.7;
 const woodlandBank=(1-coastSmooth(700,1400,x))*(1-coastSmooth(350,900,Math.abs(y-1700)));
 const beach=coastSmooth(125-60*woodlandBank,540-320*woodlandBank,d);
 const shore=[232-20*snow-35*waste+5*desert,205+18*snow-30*waste,157+49*snow-15*waste-8*desert];
 // Southern coast: subtle sand-and-stone tint, fading before the inland ground.
 // Colour only; preserve the existing shore, water and collision geometry.
 const coastalGrain=terrainRegion?.id==='coast'?Math.sin(x*.0052+y*.0028)*Math.cos(y*.0044-x*.0023)*3.2*(1-coastSmooth(180,520,d)):0;
 shore[0]+=coastalGrain;shore[1]+=coastalGrain*.83;shore[2]+=coastalGrain*.62;
 // Southern Coast: pale sand, warm earth and coastal-stone colour variation.
 // Shore RGB only; fade inland without changing water or shoreline geometry.
 const coastStone=terrainRegion?.id==='coast'?Math.sin(x*.0046-y*.0022)*Math.cos(y*.0038+x*.002)*2.8*(1-coastSmooth(160,500,d)):0;
 shore[0]+=coastStone;shore[1]+=coastStone*.79;shore[2]+=coastStone*.61;
 for(let k=0;k<3;k++)shore[k]+=([66,52,45][k]-shore[k])*volcanic;
 return [shore[0]*(1-beach)+red*beach+landNoise,
         shore[1]*(1-beach)+green*beach+landNoise,
         shore[2]*(1-beach)+blue*beach+landNoise];
}

// V424: hand-shaped Forgotten Swamps hydrology. Continuous, softly feathered
// water and silt, not tile squares. All pools are shallow, walkable marshland.
function fenWater(x,y){
 const r=expandedRegion(x,y);if(r?.id!=='fen')return 0;
 const wave=Math.sin(x*.0058+y*.0017)*.31+Math.sin(y*.009-x*.0034)*.22+
  Math.sin(x*.014+y*.011)*.12+Math.sin(x*.0023-y*.005)*.35;
 const braid=Math.abs(Math.sin((x+180*Math.sin(y*.003))/410+y*.00065));
 return Math.max(0,Math.min(1,(.52-braid+wave*.28)*2.4));
}
function fenTrailX(y){return -2750+265*Math.sin(y*.0017)+110*Math.sin(y*.0041)}
function fenTrailDistance(x,y){return Math.abs(x-fenTrailX(y))}
function fenArenaDistance(x,y){return Math.min(Math.hypot(x+3150,y-450),Math.hypot(x+2200,y-2150))}
function fenGroundColour(x,y,base){
 const r=expandedRegion(x,y);if(r?.id!=='fen')return base;
 const wet=fenWater(x,y),trail=1-Math.min(1,Math.max(0,(fenTrailDistance(x,y)-65)/85));
 // Keep the existing marsh palette but calm high-frequency colour flecks at wet edges and paths.
 const edgeCalm=1-.35*Math.max(wet,trail);
 const n=(Math.sin(x*.018+y*.01)*5+Math.cos(y*.023-x*.014)*4)*edgeCalm;
 const mud=[88+n,91+n*.65,65+n*.45],water=[48+n*.5,94+n*.55,84+n*.45];
 const grass=[77+n,105+n*.7,76+n*.55];
 const w=Math.max(0,wet*(1-trail*.9));
 const dry=grass.map((c,i)=>c*(1-trail*.72)+mud[i]*trail*.72);
 // Forgotten Swamps: subtle moss, damp earth and mud blending on existing dry ground.
 // Fade under existing water and raised trails; preserve all hydrology and geometry.
 const fenMoss=Math.sin(x*.0047-y*.0024)*Math.cos(y*.0042+x*.0018)*2.8*(1-w)*(1-trail*.8);
 dry[0]+=fenMoss*.67;dry[1]+=fenMoss;dry[2]+=fenMoss*.58;
 return dry.map((c,i)=>c*(1-w)+water[i]*w);
}
const islandChunkSize=512,islandResolution=128,islandCache=new Map();
const coastDepthChunks=new Map(),coastDepthLimit=48;
function coastDepthChunk(ix,iy){
 const key=ix+','+iy;
 if(coastDepthChunks.has(key)){const grid=coastDepthChunks.get(key);coastDepthChunks.delete(key);coastDepthChunks.set(key,grid);return grid}
 const grid=new Float64Array(17*17);
 for(let y=0;y<17;y++)for(let x=0;x<17;x++)grid[y*17+x]=islandDepth(ix*512+x*32,iy*512+y*32);
 coastDepthChunks.set(key,grid);
 if(coastDepthChunks.size>coastDepthLimit)coastDepthChunks.delete(coastDepthChunks.keys().next().value);
 return grid;
}
const woodlandFloorImage=new Image();
let woodlandFloorTile=null;
woodlandFloorImage.onload=()=>{
 const im=woodlandFloorImage,w=384,h=Math.round(w*im.naturalHeight/im.naturalWidth);
 const tile=document.createElement('canvas');tile.width=w;tile.height=h;
 const g=tile.getContext('2d');g.drawImage(im,0,0,w,h);
 woodlandFloorTile=tile;islandCache.clear();
};
woodlandFloorImage.src='./woodland_base.png?v=470';
const woodlandArtCache=new Map();
const woodlandOverlayImage=new Image();
woodlandOverlayImage.onload=()=>woodlandArtCache.clear();
woodlandOverlayImage.src='./woodland_overlay.png?v=471';

const woodlandLeavesImage=new Image(),woodlandLeafSprites=[];
woodlandLeavesImage.onload=()=>{
 const cv=document.createElement('canvas');cv.width=woodlandLeavesImage.naturalWidth;cv.height=woodlandLeavesImage.naturalHeight;
 const g=cv.getContext('2d');g.drawImage(woodlandLeavesImage,0,0);
 const w=cv.width,h=cv.height,p=g.getImageData(0,0,w,h).data,seen=new Uint8Array(w*h);
 for(let i=0;i<w*h;i++){
 if(seen[i]||p[i*4+3]<100)continue;
 const q=[i];seen[i]=1;let l=w,t=h,r=0,b=0;
 for(let j=0;j<q.length;j++){const k=q[j],x=k%w,y=Math.floor(k/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 for(const n of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(n>=0&&!seen[n]&&p[n*4+3]>=100){seen[n]=1;q.push(n)}}
 if(q.length<250||r-l<12||b-t<8)continue;
 const s=document.createElement('canvas');s.width=r-l+1;s.height=b-t+1;const sg=s.getContext('2d'),im=sg.createImageData(s.width,s.height);
 for(const k of q){const d=((Math.floor(k/w)-t)*s.width+k%w-l)*4;im.data.set(p.subarray(k*4,k*4+4),d)}
 sg.putImageData(im,0,0);woodlandLeafSprites.push(s);
 }
 woodlandArtCache.clear();
};
woodlandLeavesImage.src='./woodland_leaves.png?v=473';
function drawWoodlandArtChunk(ix,iy){
 if(!woodlandFloorTile)return;
 const key=ix+','+iy;let cv=woodlandArtCache.get(key);
 if(!cv){
 const size=512,x0=ix*size,y0=iy*size;
 cv=document.createElement('canvas');cv.width=cv.height=size;
 const g=cv.getContext('2d');g.translate(-x0,-y0);g.fillStyle=g.createPattern(woodlandFloorTile,'repeat');g.fillRect(x0,y0,size,size);
 if(woodlandOverlayImage.complete&&woodlandOverlayImage.naturalWidth){
 const step=480;
 for(let yy=Math.floor((y0-800)/step);yy<=Math.ceil((y0+size+800)/step);yy++)
 for(let xx=Math.floor((x0-800)/step);xx<=Math.ceil((x0+size+800)/step);xx++){
 const s=xx*173.17+yy*319.31,px=xx*step+seeded(s+1)*step,py=yy*step+seeded(s+2)*step;
 const w=420+seeded(s+3)*340,h=w*.67;
 g.globalAlpha=.13+seeded(s+4)*.14;
 g.drawImage(woodlandOverlayImage,px-w/2,py-h/2,w,h);
 }
 g.globalAlpha=1;
 }
 if(woodlandLeafSprites.length){
 const step=32;
 for(let yy=Math.floor((y0-32)/step);yy<=Math.ceil((y0+size+32)/step);yy++)
 for(let xx=Math.floor((x0-32)/step);xx<=Math.ceil((x0+size+32)/step);xx++){
 const s=xx*217.31+yy*431.73,px=xx*step+seeded(s+12)*step,py=yy*step+seeded(s+13)*step;
 const density=.46+.25*Math.sin(px*.009+py*.004)+.21*Math.sin(py*.013-px*.006);
 if(seeded(s+11)>density)continue;
 const leaf=woodlandLeafSprites[Math.floor(seeded(s+16)*woodlandLeafSprites.length)%woodlandLeafSprites.length];
 const w=9+seeded(s+14)*15,h=w*leaf.height/leaf.width*.75;
 g.globalAlpha=.65+seeded(s+15)*.3;
 g.drawImage(leaf,px-w/2,py-h/2,w,h);
 }
 g.globalAlpha=1;
 }
 g.resetTransform();
 const mask=document.createElement('canvas');mask.width=mask.height=65;
 const m=mask.getContext('2d'),p=m.createImageData(65,65);
 for(let y=0;y<65;y++)for(let x=0;x<65;x++){
 const wx=x0+x*8,wy=y0+y*8;
 const region=expandedRegion(wx,wy);
 const bank=easternRiverX(wy)-easternRiverWidth(wy)-wx;
 let edge=Math.min(bank,islandDepth(wx,wy)-25);
 for(let a=0;a<8;a++){const t=a*Math.PI/4;for(const d of [32,64,112])if(expandedRegion(wx+Math.cos(t)*d,wy+Math.sin(t)*d))edge=Math.min(edge,d);}
 p.data[(y*65+x)*4+3]=region||bank<=0||easternRiverDepth(wx,wy)<0?0:Math.round(255*coastSmooth(0,96,edge));
 }
 m.putImageData(p,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mask,-4,-4,520,520);
 woodlandArtCache.set(key,cv);if(woodlandArtCache.size>40)woodlandArtCache.delete(woodlandArtCache.keys().next().value);
 }
 ctx.drawImage(cv,ix*512,iy*512,512,512);
}
function islandChunk(ix,iy){
 const key=ix+','+iy;
 if(islandCache.has(key)){const c=islandCache.get(key);islandCache.delete(key);islandCache.set(key,c);return c}
 const c=document.createElement('canvas');c.width=c.height=islandResolution;
 const g=c.getContext('2d'),pixels=g.createImageData(islandResolution,islandResolution);let i=0;
 for(let y=0;y<islandResolution;y++)for(let x=0;x<islandResolution;x++){
  const rgb=islandTerrainRGB((ix+(x+.5)/islandResolution)*islandChunkSize,(iy+(y+.5)/islandResolution)*islandChunkSize);
  pixels.data[i++]=Math.max(0,Math.min(255,rgb[0]));pixels.data[i++]=Math.max(0,Math.min(255,rgb[1]));
  pixels.data[i++]=Math.max(0,Math.min(255,rgb[2]));pixels.data[i++]=255;
 }
 g.putImageData(pixels,0,0);islandCache.set(key,c);
 if(islandCache.size>36)islandCache.delete(islandCache.keys().next().value);
 return c;
}
const islandOutline=Array.from({length:160},(_,i)=>{
 const a=i*Math.PI*2/160,dx=Math.cos(a),dy=Math.sin(a),c=1500;
 let lo=0,hi=9000;
 for(let k=0;k<14;k++){const mid=(lo+hi)/2;if(islandDepth(c+dx*mid,c+dy*mid)>=0)lo=mid;else hi=mid}
 return {x:c+dx*lo,y:c+dy*lo};
});
function islandClipPath(g){g.beginPath();for(let i=0;i<islandOutline.length;i++){const p=islandOutline[i];if(!i)g.moveTo(p.x,p.y);else g.lineTo(p.x,p.y)}g.closePath()}
let lastPaddleX=null,lastPaddleY=null,lastPaddleTime=0,lastSplashX=null,lastSplashY=null;
function drawPaddleSplash(){
 const d=islandDepth(state.x,state.y),now=time;
 const moving=lastSplashX!==null&&Math.hypot(state.x-lastSplashX,state.y-lastSplashY)>7;
 lastPaddleX=state.x;lastPaddleY=state.y;
 if(d>=0||d< -105){lastSplashX=null;lastSplashY=null;return;}
 if(lastSplashX===null){lastSplashX=state.x;lastSplashY=state.y;return;}
 if(!moving||now-lastPaddleTime<110)return;
 lastSplashX=state.x;lastSplashY=state.y;lastPaddleTime=now;
 ctx.save();ctx.strokeStyle='rgba(226,252,247,.9)';ctx.lineWidth=2.2;
 for(let k=0;k<5;k++){const a=k*1.256+now*.007,rr=12+(k%2)*8;
 ctx.beginPath();ctx.moveTo(state.x+Math.cos(a)*rr,state.y+Math.sin(a)*5);
 ctx.lineTo(state.x+Math.cos(a)*(rr+9),state.y+Math.sin(a)*9-5);ctx.stroke()}
 ctx.restore();
}
// V198: remove the autogenerated Riverwatch roads, squares and allotments; retain terrain and crossings.
function drawRiverwatchTownGround(left,right,top,bottom){}
// V195: animated lighthouse with stepped masonry, balcony and beacon glass.
function drawRiverwatchLighthouse(x=6100,y=6600){
 if(Math.abs(x-cam.x)>W/worldZoom()/2+300||Math.abs(y-cam.y)>H/worldZoom()/2+320)return;
 ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=false;
 ellipse(5,14,113,34,'#26394184');
 ellipse(0,4,96,31,'#646b6a');
 ellipse(0,-4,78,24,'#90887a');
 for(let i=0;i<18;i++){
  const a=i*2.399,rx=Math.cos(a)*89,ry=Math.sin(a)*24;
  ctx.fillStyle=i%2?'#b0a89b':'#606a6a';ctx.fillRect(rx-5,ry-7,11,6);
 }
 const w=42;
 ctx.fillStyle='#51484a';ctx.fillRect(-w,-178,w*2,174);
 ctx.fillStyle='#d6cdbb';ctx.fillRect(-w+5,-179,w*2-10,176);
 for(let row=0;row<12;row++){
  const yy=-171+row*14;
  ctx.fillStyle=row%3===1?'#bd6860':'#ede3cd';
  ctx.fillRect(-w+5,yy,w*2-10,14);
  ctx.fillStyle='#9d8f82';
  for(let i=0;i<5;i++)ctx.fillRect(-w+6+i*15+(row%2)*7,yy+12,10,2);
 }
 ctx.fillStyle='#4e4747';ctx.fillRect(-50,-185,100,15);
 ctx.fillStyle='#a3a09b';ctx.fillRect(-54,-190,108,7);
 // Narrow lighthouse windows, shaded side and warm stone doorway.
 for(const yy of [-141,-86]){
  ctx.fillStyle='#575260';ctx.fillRect(-14,yy,28,23);
  ctx.fillStyle='#bad3d4';ctx.fillRect(-9,yy+4,18,12);
  ctx.fillStyle='#45454c';ctx.fillRect(-2,yy+2,5,17);
 }
 ctx.fillStyle='#403631';ctx.fillRect(-15,-37,30,37);
 ctx.fillStyle='#82644c';ctx.fillRect(-11,-32,22,32);
 ctx.fillStyle='#d6a968';ctx.fillRect(4,-18,4,4);
 // Octagonal lantern with glowing lens and iron guard rails.
 ctx.fillStyle='#4e5057';ctx.fillRect(-45,-222,90,8);
 ctx.fillStyle='#aeb2b1';ctx.fillRect(-40,-228,80,7);
 ctx.fillStyle='#50525b';ctx.fillRect(-35,-261,70,35);
 ctx.fillStyle='#f7d9a0';ctx.fillRect(-30,-257,60,26);
 for(let xx=-30;xx<=30;xx+=15){ctx.fillStyle='#484a51';ctx.fillRect(xx,-258,4,31)}
 ctx.fillStyle='#fff7c0';ctx.fillRect(-8,-255,16,23);
 for(let xx=-43;xx<=43;xx+=15){ctx.fillStyle='#484a51';ctx.fillRect(xx,-230,4,10)}
 ctx.fillStyle='#474750';ctx.fillRect(-50,-268,100,10);
 ctx.fillStyle='#948785';ctx.beginPath();ctx.moveTo(-55,-269);ctx.lineTo(0,-300);ctx.lineTo(55,-269);ctx.closePath();ctx.fill();
 ctx.fillStyle='#484a51';ctx.fillRect(-5,-311,10,14);
 const pulse=.5+.5*Math.sin(time*.003);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(255,226,147,'+(.13+pulse*.23)+')';
 ctx.beginPath();ctx.moveTo(0,-245);ctx.lineTo(300,-313+pulse*40);ctx.lineTo(300,-205+pulse*40);ctx.closePath();ctx.fill();ctx.restore();
 ctx.restore();
}
function drawExpandedTerrain(night){
 const z=worldZoom();
 const left=cam.x-W/(2*z)-60,right=cam.x+W/(2*z)+60;
 const top=cam.y-H/(2*z)-60,bottom=cam.y+H/(2*z)+60;
 ctx.save();ctx.imageSmoothingEnabled=true;
 for(let iy=Math.floor(top/islandChunkSize);iy<=Math.floor(bottom/islandChunkSize);iy++)
  for(let ix=Math.floor(left/islandChunkSize);ix<=Math.floor(right/islandChunkSize);ix++)
   {ctx.drawImage(islandChunk(ix,iy),ix*islandChunkSize,iy*islandChunkSize,islandChunkSize,islandChunkSize);drawWoodlandArtChunk(ix,iy);}
 if(night>.01){ctx.fillStyle='rgba(20,31,55,'+(night*.26)+')';ctx.fillRect(left,top,right-left,bottom-top)}
 drawRiverwatchTownGround(left,right,top,bottom);
 worldEditorGround(left,right,top,bottom);
 drawEasternBridges(left,right,top,bottom);
 // V156: animated foam contours follow actual land depth instead of rectangular map edges.
 ctx.save();ctx.strokeStyle=night>.5?'rgba(184,223,225,.52)':'rgba(247,253,233,.72)';ctx.lineWidth=3;ctx.lineCap='round';
 const step=32,phase=Math.sin(time*.0018)*12;
 let coastIX=NaN,coastIY=NaN,coastGrid=null;
 for(let y=Math.floor(top/step)*step;y<bottom;y+=step)for(let x=Math.floor(left/step)*step;x<right;x+=step){
  const ix=Math.floor(x/512),iy=Math.floor(y/512);
  if(ix!==coastIX||iy!==coastIY){coastGrid=coastDepthChunk(ix,iy);coastIX=ix;coastIY=iy}
  const k=((y-iy*512)/32)*17+(x-ix*512)/32;
  const a=coastGrid[k],b=coastGrid[k+1],c=coastGrid[k+18],d=coastGrid[k+17];
  if(Math.min(a,b,c,d)>phase||Math.max(a,b,c,d)<phase)continue;
  const edge=(u,v,p,q)=>{const t=(phase-u)/(v-u);return t>=0&&t<=1?[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]:null};
  const pts=[edge(a,b,[x,y],[x+step,y]),edge(b,c,[x+step,y],[x+step,y+step]),edge(c,d,[x+step,y+step],[x,y+step]),edge(d,a,[x,y+step],[x,y])].filter(Boolean);
  if(pts.length>=2){ctx.beginPath();ctx.moveTo(...pts[0]);ctx.lineTo(...pts[1]);ctx.stroke()}
 }
 ctx.restore();
 ctx.strokeStyle=night>.5?'#b1dddc99':'#e0f5e0bb';ctx.lineWidth=2.2;
 for(let y=Math.floor(top/190)*190;y<bottom;y+=190)for(let x=Math.floor(left/215)*215;x<right;x+=215){
  if(islandDepth(x,y)>-27)continue;const dy=Math.sin(time*.0013+y*.023+x*.013)*6;
  ctx.beginPath();ctx.moveTo(x-19,y+dy);ctx.quadraticCurveTo(x,y+dy-7,x+18,y+dy);ctx.stroke();
 }
 ctx.restore();
}
function drawRegionalScenery(o){
 ctx.save();ctx.translate(o.x,o.y);
 const t=o.type,v=seeded(o.id*29+4),size=o.size||1;
 ctx.scale(size*(.85+seeded(o.id*19+5)*.35),size*(.75+v*.9));
 ctx.lineCap='round';
 if(t==='rock'){
  ellipse(3,9,24,9,'#27342d55');
  poly([[-24,1],[-19,-19],[-6,-33],[16,-29],[26,-11],[21,5]],'#444e59');
  poly([[-19,-19],[-6,-33],[4,-17],[-2,-4],[-24,1]],'#87949c');
  poly([[4,-17],[16,-29],[26,-11],[21,5],[-2,-4]],'#596673');
  ctx.strokeStyle='#a6b4ae';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-11,-22);ctx.lineTo(-4,-27);ctx.lineTo(3,-17);ctx.stroke();
  ctx.fillStyle='#7c9d62';ctx.fillRect(-13,-4,12,3);ctx.fillRect(10,-8,9,3);
 }else if(t==='specter'){
  if(drawSpecterSheet(o)){ /* animated sheet replaces legacy drawing */ }
  else {
  const tick=Date.now()*.001,hover=Math.sin(tick*1.6+o.id)*13;
  ctx.translate(0,hover-22);
  ctx.shadowColor='#b9a1ff';ctx.shadowBlur=22;
  ctx.fillStyle='rgba(164,139,231,.20)';ellipse(0,8,25,9,'rgba(147,112,211,.17)');
  ctx.beginPath();ctx.moveTo(-17,-37);ctx.quadraticCurveTo(-18,-77,0,-82);ctx.quadraticCurveTo(19,-77,17,-37);
  ctx.quadraticCurveTo(23,-18,12,-9);ctx.lineTo(5,-19);ctx.lineTo(-3,-6);ctx.lineTo(-10,-18);ctx.lineTo(-20,-9);ctx.closePath();
  ctx.fillStyle='rgba(191,171,247,.63)';ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle='#34254e';ctx.fillRect(-9,-54,5,7);ctx.fillRect(5,-54,5,7);
  ctx.fillStyle='rgba(223,207,255,.7)';ctx.fillRect(-5,-73,9,4);
  }
 }else if(t==='cactus'){
  // Upright, branching saguaro with shaded ribs, spines and a ground shadow.
  ellipse(4,9,22,7,'#314b3a77');
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='#23543d';ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,-79);ctx.stroke();
  ctx.strokeStyle='#397e53';ctx.lineWidth=17;ctx.beginPath();ctx.moveTo(-1,2);ctx.lineTo(-1,-80);ctx.stroke();
  ctx.strokeStyle='#2d6748';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(-3,-30);ctx.lineTo(-23,-30);ctx.lineTo(-23,-59);ctx.moveTo(4,-44);ctx.lineTo(24,-44);ctx.lineTo(24,-69);ctx.stroke();
  ctx.strokeStyle='#55a36a';ctx.lineWidth=8;ctx.stroke();
  ctx.strokeStyle='#8ec38b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-1);ctx.lineTo(-7,-78);ctx.moveTo(5,-4);ctx.lineTo(5,-75);ctx.moveTo(-26,-56);ctx.lineTo(-26,-32);ctx.moveTo(21,-66);ctx.lineTo(21,-46);ctx.stroke();
  ctx.strokeStyle='#d2d9a0';ctx.lineWidth=1;
  for(let k=0;k<12;k++){const yy=-7-k*6;ctx.beginPath();ctx.moveTo(-11,yy);ctx.lineTo(-15,yy-2);ctx.moveTo(10,yy-2);ctx.lineTo(14,yy-4);ctx.stroke()}
 }else if(t==='palm'){
  ellipse(4,10,23,7,'#617b5766');
  const bend=9+v*12;
  ctx.strokeStyle='#98734f';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(0,7);ctx.quadraticCurveTo(bend,-44,bend*.6,-95);ctx.stroke();
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7,px=bend*.6;ctx.strokeStyle=i%2?'#3f8659':'#549f66';ctx.lineWidth=7;
   ctx.beginPath();ctx.moveTo(px,-93);ctx.quadraticCurveTo(px+Math.cos(a)*35,-105+Math.sin(a)*14,px+Math.cos(a)*65,-72+Math.sin(a)*27);ctx.stroke()}
 }else if(t==='fir'){
  ellipse(2,8,20,7,'#2f514b66');ctx.fillStyle='#826b57';ctx.fillRect(-6,-49,12,57);
  for(let j=0;j<4;j++){const yy=-18-j*23,ww=32-j*5;poly([[-ww,yy],[0,yy-59],[ww,yy]],j%2?'#476d60':'#5e8972')}
  if(v>.72)for(let j=1;j<4;j++)poly([[-24+j*4,-18-j*23],[0,-59-j*23],[24-j*4,-18-j*23]],'#d4e3dd96');
 }else if(t==='bareTree'){
  ellipse(1,8,15,6,'#494b4966');ctx.strokeStyle='#655d59';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-3,-69);ctx.stroke();
  ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-3,-41);ctx.lineTo(-24,-61);ctx.lineTo(-27,-83);ctx.moveTo(-3,-56);ctx.lineTo(24,-73);ctx.lineTo(27,-94);ctx.moveTo(-24,-61);ctx.lineTo(-34,-67);ctx.stroke();
 }
 ctx.restore();
}

function shoreSceneryClearance(o){
 const type=o.type||o.kind;
 return type==='tree'||type==='fir'?190:type==='bareTree'||type==='palm'?150:type==='rock'?90:type==='bush'||type==='stump'||type==='log'?105:85;
}
function habitatClearance(o){return [[2500,2200,450,550],[3712,493,365,430]].some(([x,y,w,h])=>Math.abs(o.x-x)<w&&o.y>y-h&&o.y<y+150)}
function workshopClearing(o){const dx=o.x-864,dy=o.y-2183;return (Math.abs(dx)<260&&dy>-235&&dy<165)||(Math.abs(dx)<85&&dy>=165&&dy<235);}
const abandonedTrollStump={x:3967,y:1887,width:700,height:476};
function stumpEntranceClear(o){const a=abandonedTrollStump;return ['tree','fir','bareTree','rock'].includes(o.type)&&Math.abs(o.x-a.x)<115&&o.y>a.y-65&&o.y<a.y+250;}
function canPlaceScenery(o){return !stumpEntranceClear(o)&&!farmSceneryClear(o)&&!workshopClearing(o)&&!sacredGroveClear(o)&&!frostholdSceneryClear(o)&&!habitatClearance(o)&&islandDepth(o.x,o.y)>shoreSceneryClearance(o)}
const objects=[];for(let i=0;i<1050;i++){let x=80+seeded(i*3)*2840,y=80+seeded(i*3+1)*2840;if(Math.hypot(x-1500,y-1500)<235)continue;const r=seeded(i*3+2);objects.push({id:i,x,y,type:r<.48?'tree':r<.69?'rock':r<.88?'bush':'flower',size:rand(0.85,1.25)})}for(let i=1050;i<1230;i++){let x=80+seeded(i*3)*2840,y=80+seeded(i*3+1)*2840;objects.push({id:i,x,y,type:'mushroom',size:.65+seeded(i*3+2)*.5})}for(let i=1230;i<2030;i++){const x=80+seeded(i*3)*2840,y=80+seeded(i*3+1)*2840;const v=seeded(i*3+2);objects.push({id:i,x,y,type:v<.42?'flower':v<.73?'bush':v<.92?'mushroom':'tree',size:.7+v*.5})}// New outer woodland ring preserves every original object and existing save coordinate.
for(let i=2030;i<4400;i++){const x=100+seeded(i*3)*4000,y=100+seeded(i*3+1)*4000;if(x<2990&&y<2990)continue;const v=seeded(i*3+2);objects.push({id:i,x,y,type:v<.44?'tree':v<.62?'rock':v<.8?'bush':v<.93?'flower':'mushroom',size:.75+v*.55})}
// Extra scenery uses fresh IDs; existing 0-4399 object IDs remain stable.
for(let i=4400;i<8500;i++){const r=expandedRegions[i%expandedRegions.length],x=r.x+60+seeded(i*3)*(r.w-120),y=r.y+60+seeded(i*3+1)*(r.h-120),v=seeded(i*3+2);if(islandDepth(x,y)<75||expandedRegion(x,y)!==r)continue;let type=(r.id==='desert'||r.id==='eastDunes')?(v<.23?'cactus':'rock'):r.id==='coast'?(v<.23?'palm':v<.65?'rock':'flower'):r.id==='rainforest'?(v<.68?'tree':'bush'):r.id==='snow'?(v<.35?'fir':'rock'):r.id==='fen'?(v<.32?'bareTree':v<.77?'bush':'rock'):r.id==='wasteland'?(v<.42?'bareTree':v<.72?'rock':'specter'):(v<.045?'tree':v<.46?'bush':v<.73?'flower':'rock');objects.push({id:i,x,y,type,size:.8+v*.5})}
// V179: seeded regional habitat clusters. Stable IDs, no save migration or new sprite dependencies.
for(let i=8500;i<15100;i++){
 const region=expandedRegions[(i-8500)%expandedRegions.length];
 const k=Math.floor((i-8500)/expandedRegions.length),seed=91000+k*19+expandedRegions.indexOf(region)*101;
 const cx=region.x+90+seeded(seed)*Math.max(1,region.w-180);
 const cy=region.y+90+seeded(seed+1)*Math.max(1,region.h-180);
 const angle=seeded(seed+2)*Math.PI*2,radius=Math.pow(seeded(seed+3),.72)*(region.id==='rainforest'?290:region.id==='fen'?220:region.id==='snow'?270:190);
 const x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*radius;
 if(islandDepth(x,y)<430||expandedRegion(x,y)!==region||Math.hypot(x-1500,y-1500)<450)continue;
 const v=seeded(seed+4),id=region.id;
 const type=id==='rainforest'?(v<.68?'tree':v<.85?'bush':v<.94?'mushroom':'rock'):
 id==='fen'?(v<.28?'bareTree':v<.63?'bush':v<.82?'mushroom':'rock'):
 id==='snow'?(v<.67?'fir':v<.92?'rock':'bareTree'):
 id==='eastDunes'?(v<.53?'cactus':v<.91?'rock':'bareTree'):
 id==='desert'?(v<.3?'cactus':v<.8?'rock':'bush'):
 id==='wasteland'?(v<.30?'bareTree':v<.52?'rock':v<.68?'stump':'specter'):
 id==='coast'?(v<.33?'palm':v<.72?'rock':'bush'):
 (v<.14?'tree':v<.36?'rock':v<.73?'bush':'flower');
 objects.push({id:i,x,y,type,size:.65+seeded(seed+5)*.7});
}
// V181: remove inappropriate evergreen trees from the Ashen Expanse.
for(const o of objects){if(expandedRegion(o.x,o.y)?.id==='wasteland'&&['fir','tree','palm','cactus'].includes(o.type))o.type='bareTree'}
// V182: biome-wide environmental dressing with stable IDs and clear playable pathways.
for(let i=15100;i<23900;i++){
 const region=expandedRegions[(i-15100)%expandedRegions.length],k=Math.floor((i-15100)/expandedRegions.length);
 const seed=250001+k*17+expandedRegions.indexOf(region)*773;
 const x=region.x+70+seeded(seed)*Math.max(1,region.w-140);
 const y=region.y+70+seeded(seed+1)*Math.max(1,region.h-140);
 if(islandDepth(x,y)<380||expandedRegion(x,y)!==region||Math.hypot(x-1500,y-1500)<460)continue;
 const v=seeded(seed+2),id=region.id;
 const type=id==='wasteland'?(v<.31?'bareTree':v<.56?'specter':v<.85?'rock':'stump'):
 id==='snow'?(v<.48?'fir':v<.85?'rock':'bareTree'):
 id==='fen'?(v<.36?'bareTree':v<.63?'bush':v<.86?'mushroom':'rock'):
 id==='rainforest'?(v<.59?'tree':v<.83?'bush':v<.95?'mushroom':'rock'):
 id==='eastDunes'?(v<.35?'cactus':v<.86?'rock':'bareTree'):
 id==='desert'?(v<.25?'cactus':v<.83?'rock':'bush'):
 id==='coast'?(v<.18?'palm':v<.68?'rock':'bush'):
 (v<.10?'tree':v<.27?'rock':v<.64?'bush':'flower');
 objects.push({id:i,x,y,type,size:.65+seeded(seed+3)*.65});
}
// V183: Saltwick's small inland hamlet, west of the river on the Open Downs.
const hamletCenter={x:1000,y:5850,name:'Saltwick Hamlet'};
const hamletBuildings=[
 [-260,-185,'house'],[-70,-240,'inn'],[170,-180,'house'],
 [-310,85,'house'],[60,80,'market'],[265,100,'house'],
 [-140,290,'barn'],[250,320,'well']
];
for(let j=0;j<hamletBuildings.length;j++){
 const [dx,dy,kind]=hamletBuildings[j],x=hamletCenter.x+dx,y=hamletCenter.y+dy;
 objects.push({id:24000+j,x,y,type:'hamlet-'+kind,size:1});
}
// V198: Riverwatch's unwanted autogenerated buildings removed. The player controls future placement through World Editor.
const borderVillage={x:4930,y:5510,name:'Riverwatch'};
const riverwatchWestBank={x:4070,y:5510};
const pond={x:850,y:1700,rx:330,ry:240};// V257: shoreline traced from the approved red boundary on the regional map.
// Map reference: original pond centre (463,875). V265 calibrated 7.2 world units per map pixel to reach the western biome.
// The outline overlaps the original pond; union preserves its entire eastern bank.
// V258: slightly wider west/northwest shore, smooth coast, untouched camp bank.
// V262: smooth continuous shoreline. No polygon ray intersections or angular seams.
// Western and northern basins remain large; the camp-facing east bank stays original.
// V264: the approved red hand-drawn shore, softened with a closed Catmull-Rom spline.
// Screenshot map reference: original pond centre (463,875), 4.4 world units / pixel.
// Keep the original pond as a union, preserving the camp-facing east bank.
const lakeShoreGuide=[
 // V286: gentle, almost-vertical natural east bank following the red example.
 // Subtle unequal bends, no exaggerated scallops or diagonal ruler edge.
 [475,835],[457,820],[439,806],[425,790],
 [418,773],[415,754],[413,736],[418,717],
 [420,698],[416,680],[414,661],[411,644],
 [406,627],[397,613],[382,604],[365,599],
 [347,596],[329,598],[312,604],[301,576],
 [288,551],[274,544],[258,550],[241,560],[218,593],
 [216,640],[218,705],[191,738],[169,758],[152,791],
 [145,832],[141,868],[166,887],[201,901],[254,923],
 [278,905],[319,899],[343,924],[363,939],[386,918],
 [408,905],[430,895]
].map(([px,py])=>[(px-463)*7.2/330,(py-875)*7.2/240]);
const smoothLakeShore=[];
for(let n=0;n<lakeShoreGuide.length;n++){
 const p0=lakeShoreGuide[(n-1+lakeShoreGuide.length)%lakeShoreGuide.length];
 const p1=lakeShoreGuide[n],p2=lakeShoreGuide[(n+1)%lakeShoreGuide.length];
 const p3=lakeShoreGuide[(n+2)%lakeShoreGuide.length];
 for(let k=0;k<10;k++){
  const t=k/10,t2=t*t,t3=t2*t;
  const point=axis=>.5*((2*p1[axis])+(-p0[axis]+p2[axis])*t+
   (2*p0[axis]-5*p1[axis]+4*p2[axis]-p3[axis])*t2+
   (-p0[axis]+3*p1[axis]-3*p2[axis]+p3[axis])*t3);
  smoothLakeShore.push([point(0),point(1)]);
 }
}
function lakeRadius(a){
 const base=1+.12*Math.sin(a*3+.6)+.10*Math.cos(a*5-1)+.055*Math.sin(a*9+2);
 const dx=Math.cos(a),dy=Math.sin(a);
 let outer=0;
 for(let n=0;n<smoothLakeShore.length;n++){
  const p=smoothLakeShore[n],q=smoothLakeShore[(n+1)%smoothLakeShore.length];
  const ex=q[0]-p[0],ey=q[1]-p[1],cross=dx*ey-dy*ex;
  if(Math.abs(cross)<1e-9)continue;
  const t=(p[0]*ey-p[1]*ex)/cross,u=(p[0]*dy-p[1]*dx)/cross;
  if(t>0&&u>=0&&u<=1&&t>outer)outer=t;
 }
 // V278: break up the formerly ruler-straight eastern shore with broad natural coves.
 // Keep the cabin-side approach from advancing too far east.
 // V287: shoreline displacement in WORLD UNITS, not tiny radial percentages.
 // A broad uneven sequence of inlets and promontories interrupts the diagonal.
 // Fade it out at the north and south tips so the river and camp remain intact.
 const east=Math.max(0,Math.cos(a));
 const y=pond.y+Math.sin(a)*pond.ry*Math.max(base,outer);
 const t=(y-(pond.y-1900))/2700;
 const fade=Math.pow(Math.max(0,Math.sin(Math.PI*Math.max(0,Math.min(1,t)))),1.3);
 const irregular=72*Math.sin(t*17.1+0.3)+44*Math.sin(t*29.7-0.9)+22*Math.sin(t*47.2+1.7);
 const radius=Math.max(base,outer);
 return radius+east*fade*irregular/pond.rx;
}
const lakeIsland={x:-540,y:1010,rx:104,ry:64};
function onLakeIsland(x,y){return Math.hypot((x-lakeIsland.x)/lakeIsland.rx,(y-lakeIsland.y)/lakeIsland.ry)<1}
function lakeEdgePoint(a,level=.91){
 const r=lakeRadius(a)*level;
 return {x:pond.x+Math.cos(a)*pond.rx*r,y:pond.y+Math.sin(a)*pond.ry*r};
}
// V270: reeds belong to the sheltered eastern bank only.
// North, west and southwest shores stay open, with no reed colonies.
// Follow the complete east-facing shoreline, from northeast to southeast.
// V279: distribute beds by actual north-to-south shoreline positions,
// not by polar angle (which bunches samples at corners on this irregular lake).
function eastLakeShoreAtY(y){
 const minX=pond.x,maxX=pond.x+pond.rx*8;
 let lo=minX,hi=maxX;
 // Find easternmost water at this latitude by scanning, then refine the boundary.
 let inside=null;
 for(let x=minX;x<=maxX;x+=28){if(lakeLevel(x,y)<1)inside=x}
 if(inside===null)return null;
 lo=inside;hi=Math.min(maxX,inside+36);
 for(let i=0;i<15;i++){const mid=(lo+hi)/2;if(lakeLevel(mid,y)<1)lo=mid;else hi=mid}
 return {x:lo,y};
}
// V296: continuous reed fringe following the whole straight eastern coastline.
// Sample close to the true waterline and find a valid shallow point at each latitude.
const eastReedSamples=[];
const eastReedNorth=pond.y+Math.min(...smoothLakeShore.map(p=>p[1]))*pond.ry+35;
const eastReedSouth=pond.y+Math.max(...smoothLakeShore.map(p=>p[1]))*pond.ry-35;
for(let i=0;i<=520;i++){
 const y=eastReedNorth+(eastReedSouth-eastReedNorth)*i/520;
 const edge=eastLakeShoreAtY(y);
 if(!edge)continue;
 for(const inset of [13,27,43,63,85]){
  let point=null;
  for(const nudge of [0,8,16,28,42,60,85,115,150]){
   const x=edge.x-inset-nudge;
   if(safeLakeShallows(x,y)){point={x,y};break}
  }
  if(point)eastReedSamples.push(point);
 }
}
const lakeFrogZones=eastReedSamples.filter((_,i)=>i%15===0);
const lakeReedBeds=eastReedSamples;
function nearestLakeReeds(x,y){
 let best=lakeReedBeds[0],d=Infinity;
 for(const p of lakeReedBeds){const v=Math.hypot(p.x-x,p.y-y);if(v<d){d=v;best=p}}
 return best;
}
function safeLakeShallows(x,y){return lakeLevel(x,y)>.73&&lakeLevel(x,y)<.98&&!onLakeIsland(x,y)}
// Sample the shelf in world coordinates so broad bays get beds across their width.
const lilyBeds=[];
const lilyContour=Array.from({length:192},(_,i)=>lakeEdgePoint(i*Math.PI/96,1));
const lakeEdgeMouth=lakeEdgePoint(-1.96,1);
const lilyMinX=Math.min(...lilyContour.map(p=>p.x)),lilyMaxX=Math.max(...lilyContour.map(p=>p.x));
const lilyMinY=Math.min(...lilyContour.map(p=>p.y)),lilyMaxY=Math.max(...lilyContour.map(p=>p.y));
for(let row=0;lilyMinY+row*100<lilyMaxY+50;row++){
 for(let col=0;lilyMinX+col*110<lilyMaxX+55;col++){
 const i=row*257+col;
 const centre={x:lilyMinX+col*110+(row%2)*55+(seeded(i+3650)-.5)*43,
  y:lilyMinY+row*100+(seeded(i+3860)-.5)*44};
 const pads=[];
 for(let k=0;k<5;k++){
  const theta=k*2.4+i,offset=k===0?0:23+9*k;
  const x=centre.x+Math.cos(theta)*offset,y=centre.y+Math.sin(theta)*offset*.8;
  if(lakeLevel(x,y)>.986||lakeLevel(x+360,y+110)<.748||lakeLevel(x+610,y+160)<.46)continue;
  if(Math.hypot(x-lakeEdgeMouth.x,y-lakeEdgeMouth.y)<110)continue;
  if(Math.hypot((x-lakeIsland.x)/385,(y-lakeIsland.y)/330)<1)continue;
  if(Math.abs(x-1050)<80&&y>1435&&y<1660)continue;
  pads.push({x,y,r:15+seeded(i*7+k)*8,angle:theta,bloom:k===0&&i%6===0});
 }
 if(pads.length>=2)lilyBeds.push({x:centre.x,y:centre.y,pads});
 }
}
function drawLilyBeds(zoom){
 for(const bed of lilyBeds){
  if(Math.abs(bed.x-cam.x)>W/(2*zoom)+90||Math.abs(bed.y-cam.y)>H/(2*zoom)+90)continue;
  for(const pad of bed.pads){
   ctx.save();ctx.translate(pad.x,pad.y);ctx.scale(1,.64);ctx.rotate(pad.angle);
   ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,pad.r,.45,Math.PI*2);ctx.closePath();
   ctx.fillStyle='#52865a';ctx.fill();ctx.strokeStyle='#385f4f';ctx.lineWidth=1.8;ctx.stroke();
   for(const a of [1.2,2.5,3.8,5.2]){
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*pad.r*.84,Math.sin(a)*pad.r*.84);
    ctx.strokeStyle='#89ad72';ctx.lineWidth=1.2;ctx.stroke();
   }
   if(pad.bloom){
    for(let n=0;n<6;n++){const a=n*Math.PI/3;ellipse(Math.cos(a)*3.8,Math.sin(a)*3.8,3,3,'#f0d9df')}
    ellipse(0,0,2.7,2.7,'#e7ba58');
   }
   ctx.restore();
  }
 }
}
function drawFrogNursery(){
 const now=Date.now(),clutches=state.frogLifecycle||[];
 for(const c of clutches){
  const age=now-c.born,stage=age<60000?0:age<180000?1:2;
  if(stage===2)continue;
  const count=stage===0?8:6;
  for(let k=0;k<count;k++){
   const angle=k*2.39996+c.id,dist=4+Math.sqrt(k)*5;
   const x=c.x+Math.cos(angle)*dist,y=c.y+Math.sin(angle)*dist;
   if(!safeLakeShallows(x,y))continue;
   if(stage===0){
    ellipse(x,y,3.2,2.7,'#c8dfd2b9');ellipse(x,y,.9,.9,'#334b42');
   }else{
    const wiggle=Math.sin(time*.008+k+c.id)*3;
    ellipse(x+wiggle,y,3.6,2.3,'#435f46');
    ctx.strokeStyle='#526b4b';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x-2+wiggle,y);ctx.lineTo(x-9+wiggle,y+Math.sin(time*.012+k)*3);ctx.stroke();
   }
  }
 }
}
function updateFrogLifecycle(){return window.HaigenUpdateFrogLifecycle({state,frogs,nearestLakeReeds,time,seeded});}

function drawLakeHabitat(){
 // A small grassy island in the widened western basin.
 ctx.save();ctx.translate(lakeIsland.x,lakeIsland.y);
 ctx.beginPath();for(let n=0;n<=36;n++){const a=n*Math.PI*2/36,r=1+.07*Math.sin(5*a)+.045*Math.cos(9*a);const x=Math.cos(a)*lakeIsland.rx*r,y=Math.sin(a)*lakeIsland.ry*r;n?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();
 ctx.fillStyle='#d5c49a';ctx.fill();ctx.save();ctx.scale(.88,.81);ctx.fillStyle='#6b9959';ctx.fill();ctx.restore();
 ellipse(-20,-8,18,9,'#53804d');ellipse(34,14,12,7,'#4b7c46');ctx.restore();
 // V268: sheltered reed sanctuary, with broad clusters of rushes, cattails and lilies.
 // Deterministic positions keep the vegetation stable between frames.
 for(let z=0;z<lakeReedBeds.length;z++){
  const p=lakeReedBeds[z];
  const colony=z%4===0?12:9;
  for(let n=0;n<colony;n++){
   const a=z*2.4+n*2.399963,rad=5+Math.sqrt(n/colony)*42;
   const px=p.x+Math.cos(a)*rad,py=p.y+Math.sin(a)*rad*.67;
   if(!safeLakeShallows(px,py))continue;
   const lily=n%4===0||n%7===0;
   if(lily){
    ellipse(px,py,10+(n%4)*2,5+(n%3),'#4c9259');
    ellipse(px+3,py-1,3,1.5,'#76b56b');
    if(n%13===0){ellipse(px,py-2,3.5,3,'#f4d2df');ellipse(px,py-2,1.2,1.2,'#f6df8d')}
   }else{
    const stalks=3+n%3;
    for(let k=0;k<stalks;k++){
     const ox=(k-(stalks-1)/2)*5;
     const height=17+(n*7+k*11)%24;
     ctx.strokeStyle=k%2?'#4e8248':'#69964b';ctx.lineWidth=2.5;
     ctx.beginPath();ctx.moveTo(px+ox,py+2);ctx.quadraticCurveTo(px+ox-4,py-height*.65,px+ox+(k%2?4:-3),py-height);ctx.stroke();
     if((n+k)%4===0){
      ctx.fillStyle='#795f3b';ctx.fillRect(px+ox+(k%2?3:-4)-2,py-height-7,4,10);
     }
    }
   }
  }
 }
 // Continuous eastern bank fringe: reeds, rushes and occasional cattails.
 // Deterministic variation prevents visible repeated blocks or gaps.
 for(let n=0;n<eastReedSamples.length;n++){
  const p=eastReedSamples[n];if(!safeLakeShallows(p.x,p.y))continue;
  const h=20+(n*13%21),sway=Math.sin(n*2.1)*6;
  ctx.strokeStyle=n%4===0?'#8caf61':n%3===0?'#648e4c':'#3f784a';
  ctx.lineWidth=2.2+(n%3)*.45;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(p.x+sway*.3,p.y-h*.6,p.x+sway,p.y-h);ctx.stroke();
  if(n%11===0){ellipse(p.x+sway,p.y-h,2.8,7,'#66513b')}
 }
}
// V274: permanent mountain-fed river connecting Frostbound Highlands to the Great Lake.
// Its meanders are deterministic; water collision, world rendering and overview use one course.
// The final reach bends naturally into the north-west shore rather than ending at its edge.
const mountainRiverMouth=lakeEdgePoint(-1.96,1);
const mountainRiverPoints=Array.from({length:49},(_,i)=>{
 const t=i/48, approach=Math.min(1,Math.max(0,(t-.83)/.17));
 const smooth=approach*approach*(3-2*approach);
 const x=mountainRiverMouth.x-390*(1-t)+Math.sin(t*11.5)*115*(1-smooth)+Math.sin(t*23)*25*(1-smooth);
 const y=mountainRiverMouth.y-2650*(1-t);
 const flare=Math.max(0,(t-.76)/.24);return {x,y,w:32+43*t+235*flare*flare};
});
// Carry the water beneath the lake surface, eliminating the blunt river endpoint.
mountainRiverPoints.push({x:mountainRiverMouth.x+125,y:mountainRiverMouth.y+235,w:390});
function mountainRiverDistance(x,y){
 let best=Infinity,width=0;
 for(let i=1;i<mountainRiverPoints.length;i++){
  const a=mountainRiverPoints[i-1],b=mountainRiverPoints[i],dx=b.x-a.x,dy=b.y-a.y;
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
  const d=Math.hypot(x-a.x-dx*t,y-a.y-dy*t);
  if(d<best){best=d;width=a.w+(b.w-a.w)*t}
 }
 return best-width;
}
function drawMountainRiver(nightMix){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const course=()=>{ctx.beginPath();mountainRiverPoints.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y))};
 // Banks stop before the estuary so they cannot form a stone bar across the lake mouth.
 const bankCourse=()=>{ctx.beginPath();mountainRiverPoints.slice(0,-5).forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y))};
 // Soft outer bank tint integrates the existing river stones with woodland ground.
 // Decorative only: the water course and all collision geometry stay unchanged.
 bankCourse();ctx.strokeStyle=mixColour('#80916f','#5b6c79',nightMix);ctx.globalAlpha=.2;ctx.lineWidth=184;ctx.stroke();ctx.globalAlpha=1;
 bankCourse();ctx.strokeStyle='#a39e83';ctx.lineWidth=164;ctx.stroke();
 bankCourse();ctx.strokeStyle=mixColour('#79b8c4','#526b91',nightMix);ctx.lineWidth=133;ctx.stroke();
 course();ctx.strokeStyle=mixColour('#3b90af','#34577e',nightMix);ctx.lineWidth=94;ctx.stroke();
 course();ctx.strokeStyle='#b8dce1';ctx.globalAlpha=.42;ctx.lineWidth=3;ctx.setLineDash([22,34]);ctx.lineDashOffset=-time*.022;ctx.stroke();ctx.setLineDash([]);
 for(let i=2;i<mountainRiverPoints.length-2;i+=5){
  const p=mountainRiverPoints[i],q=mountainRiverPoints[i+1],a=Math.atan2(q.y-p.y,q.x-p.x);
  const side=i%2?1:-1,nx=-Math.sin(a),ny=Math.cos(a);
  for(let j=0;j<3;j++){
   const x=p.x+nx*side*(76+j*9),y=p.y+ny*side*(76+j*9);
   ellipse(x,y,10+j*3,5+j,'#87918b');
  }
 }
 ctx.restore();
}
function lakeLevel(x,y){const dx=(x-pond.x)/pond.rx,dy=(y-pond.y)/pond.ry;return Math.hypot(dx,dy)/lakeRadius(Math.atan2(dy,dx))}const inPond=(x,y,margin=0)=>{const dx=(x-pond.x)/(pond.rx+margin),dy=(y-pond.y)/(pond.ry+margin);return Math.hypot(dx,dy)<lakeRadius(Math.atan2(dy,dx))||mountainRiverDistance(x,y)<margin};function lakeShape(scale=1){
 const pts=[];
 for(let i=0;i<192;i++){
  const a=i*Math.PI*2/192,r=lakeRadius(a)*scale;
  pts.push([pond.x+Math.cos(a)*pond.rx*r,pond.y+Math.sin(a)*pond.ry*r]);
 }
 // V282: rounded, continuous depth contours, without angular polygon corners.
 ctx.beginPath();
 const last=pts[pts.length-1],first=pts[0];
 ctx.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2);
 for(let i=0;i<pts.length;i++){
  const p=pts[i],q=pts[(i+1)%pts.length];
  ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);
 }
 ctx.closePath();
}const landmarks=[{x:1540,y:480,kind:'highlands',name:'The Stoneback Highlands'},{x:2470,y:1280,kind:'grove',name:'The Whispering Grove'},{x:2100,y:2420,kind:'marsh',name:'Mossfen Marsh'}];for(const l of landmarks){l.detailOffsets=Array.from({length:24},(_,j)=>{const a=j*2.399,r=Math.sqrt((j+1)/25);return{x:Math.cos(a)*r*390,y:Math.sin(a)*r*245,shape:j%3,shade:j%2}})}for(let i=objects.length-1;i>=0;i--){const o=objects[i];if(inPond(o.x,o.y,o.type==='tree'?100:30)||!canPlaceScenery(o))objects.splice(i,1)}const cottage={x:1500,y:1500};
// Preserve the usual homestead start except when resuming a skiff visit at its shore.
function resumeAtSkiffShore(){
 if(!state.skiffBerth||!Number.isFinite(state.x)||!Number.isFinite(state.y))return false;
 const island=state.skiffBerth==='island';
 const distance=island?Math.hypot(state.x-6100,state.y-6600):Math.hypot(state.x-3430,state.y-8390);
 return distance<255&&islandDepth(state.x,state.y)>=0;
}
if(!resumeAtSkiffShore()){
 state.x=cottage.x+30;state.y=cottage.y+155;state.autonomy=true;
}
const campProtectionRadius=650;
state.campClearingDone=state.campClearingDone===true||state.campTier>0;
state.campClearingPicked=Array.isArray(state.campClearingPicked)?state.campClearingPicked:[];
function campDistance(x,y){return Math.hypot(x-cottage.x,y-cottage.y)}
function campsiteProtected(o){return !!state.campClearingDone&&campDistance(o.x,o.y)<campProtectionRadius}
const firstFire={x:1391,y:1607};
// Relocate the original home fire in existing saves without resetting its fuel.
const homeFires=state.structures.filter(f=>f.kind==='campfire'&&campDistance(f.x,f.y)<650);const homeFire=homeFires.find(f=>dist(f,firstFire)<2)||homeFires.sort((a,b)=>campDistance(a.x,a.y)-campDistance(b.x,b.y))[0];if(homeFire){homeFire.x=firstFire.x;homeFire.y=firstFire.y;}const ruins={x:2160,y:460};
const sacredGroveLayout=[[-215,-75,0,255],[-75,-145,1,255],[85,-140,2,265],[225,-65,3,270],[-245,75,4,270],[245,90,0,265],[-220,225,2,255],[225,235,1,260],[-155,335,3,230],[165,340,4,235],[-345,-185,2,275],[-205,-245,4,280],[-45,-270,0,270],[125,-255,3,280],[305,-205,1,275],[-390,-35,1,285],[390,-30,4,280],[-400,125,3,270],[400,130,2,280],[-365,285,0,275],[365,285,3,270],[-290,415,4,250],[290,420,1,255],[-150,475,2,240],[160,475,0,245]];
const sacredGroveImages=Array.from({length:5},(_,i)=>{const img=new Image();img.src='./ancient_tree_0'+(i+1)+'.png';return img});
function sacredGroveClear(o){return Math.abs(o.x-2160)<450&&o.y>155&&o.y<970}
function sacredGroveReady(){return sacredGroveImages.every(i=>i.complete&&i.naturalWidth>0)}
let groveTrailTile=null;
function sacredGrovePath(){
 if(!paintedTrailsReady)return;
 if(!groveTrailTile){
 const c=document.createElement('canvas');c.width=267;c.height=284;const g=c.getContext('2d');
 const source=document.createElement('canvas');source.width=source.height=2600;const sg=source.getContext('2d',{willReadFrequently:true});sg.drawImage(paintedTrails,0,0);
 const pixels=sg.getImageData(0,0,2600,2600).data;
 const at=(x,y)=>{x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<2600&&y<2600?(y*2600+x)*4:-1};
 // Extract real painted road cross-sections, retaining their original RGBA and irregular edges.
 const strips=[];
 for(let r=0;r<roadRoutes.length;r++)for(let j=1;j<roadRoutes[r].length;j++){
 const a=roadRoutes[r][j-1],b=roadRoutes[r][j],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 if(len<180)continue;
 for(let t=.25;t<=.75;t+=.025){
 const x=(a.x+dx*t)/3,y=(a.y+dy*t)/3,nx=-dy/len,ny=dx/len;
 let best=-1,peak=0;
 for(let k=-12;k<=12;k++){const i=at(x+nx*k,y+ny*k);if(i>=0&&pixels[i+3]>peak){peak=pixels[i+3];best=k}}
 if(peak<180)continue;
 let lo=best,hi=best;
 while(lo>-28){const i=at(x+nx*(lo-1),y+ny*(lo-1));if(i<0||pixels[i+3]<18)break;lo--}
 while(hi<28){const i=at(x+nx*(hi+1),y+ny*(hi+1));if(i<0||pixels[i+3]<18)break;hi++}
 if(hi-lo<8||hi-lo>30||lo<=-28||hi>=28)continue;
 strips.push({x,y,nx,ny,lo,hi});
 }}
 if(!strips.length)return;
 const routes=[{w:52,p:[[0,440],[95,445],[210,485],[340,505],[480,490],[610,445],[800,345]]},{w:52,p:[[340,505],[400,550],[490,630],[600,735],[690,800],[800,850]]},{w:48,p:[[340,505],[355,610],[365,735],[365,850]]},{w:34,p:[[340,505],[333,425],[320,345],[329,265],[330,125]],fade:true}];
 const segments=[];for(const route of routes){let run=0;for(let j=1;j<route.p.length;j++){const [x,y]=route.p[j-1],[bx,by]=route.p[j],dx=bx-x,dy=by-y,len=Math.hypot(dx,dy);segments.push({x,y,dx,dy,len,run,w:route.w,fade:route.fade});run+=len}}
 const out=g.createImageData(c.width,c.height);
 for(let py=0;py<c.height;py++)for(let px=0;px<c.width;px++){
 const x=px*3,y=py*3;let best=Infinity,chosen=null,along=0,side=0;
 for(const s of segments){const t=Math.max(0,Math.min(1,((x-s.x)*s.dx+(y-s.y)*s.dy)/(s.len*s.len))),ex=x-s.x-t*s.dx,ey=y-s.y-t*s.dy,d=Math.hypot(ex,ey)/(s.w/2+12);if(d<best){best=d;chosen=s;along=s.run+t*s.len;side=Math.sign(ex*(-s.dy)+ey*s.dx)||1}}
 if(best>1||!chosen)continue;
 const strip=strips[Math.floor(along/3)%strips.length],u=(best*side+1)/2,k=strip.lo-2+u*(strip.hi-strip.lo+4),i=at(strip.x+strip.nx*k,strip.y+strip.ny*k);
 if(i<0)continue;const o=(py*c.width+px)*4;out.data[o]=pixels[i];out.data[o+1]=pixels[i+1];out.data[o+2]=pixels[i+2];
 const fade=chosen.fade?Math.max(0,Math.min(1,(y-125)/115)):1;
 out.data[o+3]=pixels[i+3]*fade*Math.max(0,Math.min(1,(850-y)/90));
 }
 g.putImageData(out,0,0);groveTrailTile=c;
 }
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(groveTrailTile,1835,475,800,850);ctx.restore();
}
function sacredGroveGround(){if(!sacredGroveReady())return;ctx.save();const g=ctx.createRadialGradient(ruins.x,ruins.y+100,40,ruins.x,ruins.y+100,330);g.addColorStop(0,'rgba(54,53,25,0)');g.addColorStop(.65,'rgba(29,34,17,.13)');g.addColorStop(1,'rgba(29,34,17,0)');ctx.fillStyle=g;ctx.fillRect(ruins.x-330,ruins.y-230,660,660);ctx.restore()}
function sacredGroveQueue(q){if(!sacredGroveReady()||Math.abs(cam.x-ruins.x)>W/worldZoom()/2+650||Math.abs(cam.y-ruins.y)>H/worldZoom()/2+800)return;for(const [dx,dy,i,h] of sacredGroveLayout){const x=ruins.x+dx,y=ruins.y+dy,img=sacredGroveImages[i],w=h*img.naturalWidth/img.naturalHeight;q.push({y,draw:()=>{ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(img,x-w/2,y-h,w,h);ctx.restore()}})}}
function sacredGroveBlocked(x,y){return sacredGroveReady()&&sacredGroveLayout.some(([dx,dy])=>Math.hypot((x-ruins.x-dx)/48,(y-ruins.y-dy+18)/34)<1)}
 // V297: runestone at the northern woodland trail terminus, beneath Stoneback Highlands
const runeGuardianId=9001;for(let i=objects.length-1;i>=0;i--){const o=objects[i];if(o.type==='tree'&&Math.hypot(o.x-1540,o.y-480)<155)objects.splice(i,1)}// V299: guardian tree permanently removed; keep the rune clearing open.
// V100: opt-in coop. Hens do not exist until the physical plot is built.
const coopPlot={kind:'coop',x:1010,y:1350,name:'Chicken Coop'},
 woodPlot={kind:'woodstore',x:2398,y:1711,name:'Wood Storage'},
 jettyPlot={kind:'jetty',x:1050,y:1490,name:'Fishing Jetty'},
 gardenPlot={kind:'garden',x:1550,y:1900,name:'Kitchen Garden'};
const homesteadPlots=[coopPlot,woodPlot,jettyPlot];
function flowerHasHabitat(o){
 if(o.type!=='flower')return true;
 if(expandedRegion(o.x,o.y)?.id==='coast'||islandDepth(o.x,o.y)<185)return false;
 if(Math.hypot(o.x-firstFire.x,o.y-firstFire.y)<105)return false;
 return !state.structures.some(f=>f.kind==='campfire'&&Math.hypot(o.x-f.x,o.y-f.y)<100);
}
for(let i=objects.length-1;i>=0;i--)if(!flowerHasHabitat(objects[i]))objects.splice(i,1);
// V157: remove solid obstacles from the actual coastal approach and ankle-deep surf.
// Keep inland rocks and dedicated Thrummaw refuges intact.
for(let i=objects.length-1;i>=0;i--){const o=objects[i];if(['rock','tree','fir','palm','bareTree','cactus'].includes(o.type)&&islandDepth(o.x,o.y)<380)objects.splice(i,1)}

// Construction plots remain unobstructed without renumbering surviving resource IDs.
for(let i=objects.length-1;i>=0;i--)if(homesteadPlots.some(p=>Math.hypot(objects[i].x-p.x,objects[i].y-p.y)<(p.kind==='garden'?205:p.kind==='jetty'?105:125)))objects.splice(i,1);
state.eggs=Number.isFinite(state.eggs)?state.eggs:0;
state.nestEggs=Number.isFinite(state.nestEggs)?state.nestEggs:0; // Preserve uncollected legacy eggs.
state.lastEggAt=Number.isFinite(state.lastEggAt)?state.lastEggAt:Date.now();
state.coopTier=Math.max(0,Math.min(3,Number(state.coopTier)||0));
state.woodStorageTier=Math.max(0,Math.min(3,Number(state.woodStorageTier)||0));
state.woodStored=Math.max(0,Number(state.woodStored)||0);
state.henCount=state.coopTier?Math.max(2,Math.min(12,Number(state.henCount)||2)):0;
state.rooster=!!state.rooster&&state.coopTier>=2;
state.chicks=Array.isArray(state.chicks)?state.chicks.filter(Number.isFinite):[];
state.incubateUntil=Number(state.incubateUntil)||0;
state.incubateStartAt=state.incubateUntil?(Number(state.incubateStartAt)||state.incubateUntil-120000):0;
state.coopHatchedAt=Number(state.coopHatchedAt)||0;
state.jettyBuilt=!!state.jettyBuilt;state.fishingRod=!!state.fishingRod;
state.devKitEnabled=state.devKitEnabled!==false; // Development builds: access weapons and inventory immediately.
state.devKitWelcomeGranted=!!state.devKitWelcomeGranted;
state.fish=Math.max(0,Number(state.fish)||0);
state.castAt=Number(state.castAt)||0;state.biteAt=Number(state.biteAt)||0;
// Migrate original floating vegetable patch into the permanent homestead garden.
// Previous garden investments are honoured and no other saved buildings are removed.
const oldGardenBuilt=state.structures.some(q=>q.kind==='garden');
state.gardenTier=Math.max(0,Math.min(5,Math.floor(Number(state.gardenTier)|| (oldGardenBuilt?1:0))));
state.vegetables=Math.max(0,Number(state.vegetables)||0);
state.gardenReadyAt=Math.max(0,Number(state.gardenReadyAt)||0);
if(state.gardenTier&&!state.gardenReadyAt)state.gardenReadyAt=Date.now()+50000;
if(oldGardenBuilt)state.structures=state.structures.filter(q=>q.kind!=='garden');
state.lifeProject=state.lifeProject&&typeof state.lifeProject==='object'&&['coop','woodstore'].includes(state.lifeProject.kind)?state.lifeProject:null;
if(state.lifeProject){state.lifeProject.stage=clamp(Math.floor(Number(state.lifeProject.stage)||0),0,2);state.lifeProject.work=clamp(Number(state.lifeProject.work)||0,0,2500)}
state.lifeProjectsDone=Array.isArray(state.lifeProjectsDone)?state.lifeProjectsDone.filter(k=>['coop','woodstore'].includes(k)).slice(0,3):[];
// V306: independent harvest cycles and four named crops, migrated from legacy garden timer.
const gardenCrops=['turnips','cabbage','onions','leeks','peas','parsnips'];
state.gardenCropReady=state.gardenCropReady&&typeof state.gardenCropReady==='object'?state.gardenCropReady:{};
for(const crop of gardenCrops)if(!Number.isFinite(state.gardenCropReady[crop]))state.gardenCropReady[crop]=Number(state.gardenReadyAt)||Date.now()+105000;
// An independent growth clock and last-harvest state for each crop, retained in saved games.
state.gardenCropPickedAt=state.gardenCropPickedAt&&typeof state.gardenCropPickedAt==='object'?state.gardenCropPickedAt:{};
for(const crop of gardenCrops)if(!Number.isFinite(state.gardenCropPickedAt[crop]))state.gardenCropPickedAt[crop]=0;
state.gardenSeeds=state.gardenSeeds||{};
state.gardenPlanted=state.gardenPlanted||{};
for(const crop of gardenCrops){state.gardenSeeds[crop]=Math.max(0,Math.floor(Number(state.gardenSeeds[crop])||0));state.gardenPlanted[crop]=!!state.gardenPlanted[crop];}
const gardenHarvestBursts=[];
function gardenGrowthMs(){return 80*60000}
function gardenCropGrowth(crop){return 60000*({cabbage:120,onions:80,turnips:60,leeks:100,peas:80,parsnips:100}[crop]||80)}
function gardenCapacity(){return [0,24,35,48,63,80][state.gardenTier]||0}
function farmOccupied(k){return gardenCrops.some(c=>gardenSlot(c,k)?.ready)}
state.gardenSlots=state.gardenSlots||{};
for(const crop of gardenCrops){
 if(!Array.isArray(state.gardenSlots[crop]))state.gardenSlots[crop]=state.gardenPlanted[crop]?[{ready:state.gardenCropReady[crop],picked:0}]:[];
}
if(!state.farmSharedGrid){const old=state.gardenSlots;let n=0;state.gardenSlots={};for(const crop of gardenCrops){state.gardenSlots[crop]=[];for(const slot of old[crop]||[])if(slot?.ready)state.gardenSlots[crop][n++]=slot;}state.farmSharedGrid=true;}
function gardenSlot(crop,k){return state.gardenSlots[crop]?.[k]||null}
function gardenCropProgress(crop,k=0){const s=gardenSlot(crop,k);return s?.ready?Math.max(0,Math.min(1,1-(s.ready-Date.now())/gardenCropGrowth(crop))):0}
function gardenCropRipe(crop,k){if(!state.gardenTier)return false;if(k===undefined)return Array.from({length:gardenCapacity()},(_,i)=>i).some(i=>gardenCropRipe(crop,i));const s=gardenSlot(crop,k);return !!s?.ready&&Date.now()>=s.ready}
function gardenRipe(){return gardenCrops.some(c=>gardenCropRipe(c))}
function gardenHarvestAmount(){return 1}
function gardenEmptySlot(crop){return Array.from({length:gardenCapacity()},(_,i)=>i).find(i=>!farmOccupied(i))}
function gardenSowChoice(){return gardenCrops.find(c=>state.gardenSeeds[c]>0&&gardenEmptySlot(c)!==undefined)}
function harvestGarden(crop,k,inca=false){return window.HaigenFarmTasks.harvestGarden({gardenCrops,gardenCropRipe,gardenCapacity,gatheringPose,state,save},crop,k,inca)}
function gardenCropVisualStage(crop,k=0){const s=gardenSlot(crop,k);if(gardenCropRipe(crop,k))return 'ripe';if(s?.ready)return gardenCropProgress(crop,k)<.28?'planted':'growing';return s?.picked&&Date.now()-s.picked<900?'picked':'empty'}
function farmDimensions(){const tier=Math.max(1,Math.min(5,state.gardenTier||1)),w=[360,440,520,600,680][tier-1],im=vikingFarmImages[tier-1];return {w,h:w*(im?.naturalWidth?im.naturalHeight/im.naturalWidth:.75)};}
function farmFenceBlocked(x,y){if(!state.gardenTier)return false;const {w,h}=farmDimensions(),u=(x-gardenPlot.x)/w,v=(y-gardenPlot.y)/h;const side=Math.abs(u)>.40&&Math.abs(u)<.49&&Math.abs(v)<.43;const end=Math.abs(v)>.35&&Math.abs(v)<.45&&Math.abs(u)<.49&&Math.abs(u)>.15;return side||end;}
function farmCropPoint(crop,k){const {w,h}=farmDimensions(),cols=5+state.gardenTier,rows=Math.ceil(gardenCapacity()/cols);return {x:gardenPlot.x+((k%cols)/(cols-1)-.5)*w*.68,y:gardenPlot.y+(Math.floor(k/cols)/Math.max(1,rows-1)-.5)*h*.55};}
function farmProtected(x,y,pad=35){if(!state.gardenTier)return false;const {w,h}=farmDimensions();return Math.abs(x-gardenPlot.x)<w/2+pad&&Math.abs(y-gardenPlot.y)<h/2+pad;}
function placementAllowed(x,y){return !farmProtected(x,y)&&autoStand(x,y)&&roadDistance(x,y)>32&&!state.structures.some(s=>Math.hypot(s.x-x,s.y-y)<45);}
function relocateFarmStructures(){for(const s of state.structures){if(!farmProtected(s.x,s.y))continue;const {w,h}=farmDimensions();for(let i=0;i<48;i++){const a=i*2.399,rad=1+Math.floor(i/12)*.3,x=gardenPlot.x+Math.cos(a)*(w/2+65)*rad,y=gardenPlot.y+Math.sin(a)*(h/2+65)*rad;if(placementAllowed(x,y)){s.x=x;s.y=y;break;}}}}
function farmTask(){return window.HaigenFarmTasks.farmTask({state,gardenCrops,gardenCapacity,gardenCropRipe,gardenEmptySlot,farmCropPoint})}
let farmRouteCooldown=0,farmRouteAttempt=null;
function farmWork(actor,dt,inca=false){return window.HaigenFarmTasks.farmWork({time,state,farmPlans,dist,gardenPlot,upgradeFarm,notify,farmTask,incaWalkTo,farmDimensions,autoResetNav,independentAgenda,autoPlan,autoTravel,harvestGarden,gardenPlant,incaRemember,save,get farmRouteCooldown(){return farmRouteCooldown},set farmRouteCooldown(v){farmRouteCooldown=v},get farmRouteAttempt(){return farmRouteAttempt},set farmRouteAttempt(v){farmRouteAttempt=v},get autoDestination(){return autoDestination},set autoDestination(v){autoDestination=v},get autoPause(){return autoPause},set autoPause(v){autoPause=v}},actor,dt,inca)}
function farmSceneryClear(o){return Math.abs(o.x-1550)<370&&Math.abs(o.y-1900)<300;}
function gardenPlant(crop,k){return window.HaigenFarmTasks.gardenPlant({state,gardenCrops,gardenEmptySlot,gardenCapacity,farmOccupied,gardenCropGrowth,save},crop,k)}
function gardenHarvestMenu(){
 open('<h2>Viking farm · Level '+state.gardenTier+'</h2>'+gardenCrops.map(c=>'<h3>'+safeText(c)+' · '+state.gardenSeeds[c]+' seeds</h3>'+Array.from({length:gardenCapacity()},(_,k)=>'<div class="item"><span>Position '+(k+1)+' · '+gardenCropVisualStage(c,k)+'</span><button class="btn" data-plant="'+c+':'+k+'" '+(gardenSlot(c,k)?.ready||!state.gardenSeeds[c]?'disabled':'')+'>Plant</button><button class="btn" data-pick="'+c+':'+k+'" '+(gardenCropRipe(c,k)?'':'disabled')+'>Pick</button></div>').join('')).join(''));
 document.querySelectorAll('[data-plant]').forEach(b=>b.onclick=()=>{const [c,k]=b.dataset.plant.split(':');gardenPlant(c,Number(k));gardenHarvestMenu()});
 document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const [c,k]=b.dataset.pick.split(':');harvestGarden(c,Number(k));gardenHarvestMenu()});
}
function gardenSeedTrade(){
 if(Math.hypot(state.x-cottage.x,state.y-cottage.y)>450)return;
 open('<h2>Seed trader</h2><p>Gold: '+atelier.purse+' · 2 gold per seed</p>'+gardenCrops.map(c=>'<div class="item"><span>'+safeText(c)+' · '+state.gardenSeeds[c]+' owned</span><button class="btn" data-seed="'+c+'" '+(atelier.purse<2?'disabled':'')+'>Buy seed</button></div>').join(''));
 document.querySelectorAll('[data-seed]').forEach(b=>b.onclick=()=>{const crop=b.dataset.seed;if(!gardenCrops.includes(crop)||!(atelier.purse>=2))return;atelier.purse-=2;state.gardenSeeds[crop]++;save();gardenSeedTrade()});
}
const woodCarryLimit=999999;
function woodStoreLimit(){return [0,80,170,340][state.woodStorageTier]}
function availableCampWood(){return state.wood+(state.woodStorageTier&&Math.hypot(state.x-cottage.x,state.y-cottage.y)<510?state.woodStored:0)}
function spendCampWood(n){
 if(availableCampWood()<n)return false;
 const hand=Math.min(state.wood,n);state.wood-=hand;
 state.woodStored-=n-hand;return true;
}
function gainWood(n){
 const amount=Math.min(n,Math.max(0,woodCarryLimit-state.wood));
 state.wood+=amount;
 if(amount<n)notify('🪵 Carrying '+state.wood+' wood. Deposit at the wood shed to collect more.');
 return amount;
}
function henCapacity(){return [0,4,8,12][state.coopTier]}
const chickenNest={x:coopPlot.x-48,y:coopPlot.y+52},chickens=[];
function syncChickens(){
 chickens.length=Math.min(chickens.length,state.henCount);
 while(chickens.length<state.henCount){
  const i=chickens.length,a=i*2.399;
  chickens.push({x:coopPlot.x+Math.cos(a)*46,y:coopPlot.y+45+Math.sin(a)*40,phase:i*1.5,angle:a,t:1100+i*410,rest:false});
 }
}
syncChickens();
function checkFishingBite(){if(state.castAt&&Date.now()>=state.biteAt&&!state.biteNotified){state.biteNotified=true;notify('🎣 The float is bobbing! Reel in with your fishing rod!')}}
function updateChickens(dt){
 if(!state.coopTier)return;
 const now=Date.now(),cycle=270000/Math.max(1,state.henCount);
 const laid=Math.min(8,Math.floor(Math.max(0,now-state.lastEggAt)/cycle));
 if(laid){state.nestEggs=Math.min(5+state.coopTier*5,state.nestEggs+laid);state.lastEggAt+=laid*cycle}
 if(state.incubateUntil&&now>=state.incubateUntil){
  if(state.henCount+state.chicks.length<henCapacity())state.chicks.push(now);
  state.incubateUntil=0;state.incubateStartAt=0;state.coopHatchedAt=now;notify('🐣 A chick has hatched at the coop!');save();
 }
 const grown=state.chicks.filter(t=>now-t>=180000);
 if(grown.length){
  state.henCount=Math.min(henCapacity(),state.henCount+grown.length);
  state.chicks=state.chicks.filter(t=>now-t<180000);syncChickens();
  notify('🐔 Your chick has grown into a hen!');save();
 }
 for(const hen of chickens){
  hen.phase+=dt*.006;hen.t-=dt;
  if(hen.t<=0){hen.angle=Math.random()*Math.PI*2;hen.t=rand(1000,3500);hen.rest=(state.weather?.rain||0)>.5||Math.random()<.32}
  if(!hen.rest){
   const nx=hen.x+Math.cos(hen.angle)*dt*.021,ny=hen.y+Math.sin(hen.angle)*dt*.021;
   if(Math.hypot(nx-coopPlot.x,ny-(coopPlot.y+42))<104){hen.x=nx;hen.y=ny}else hen.angle+=Math.PI;
  }
 }
}
function drawHen(h){
 if(rbEnabled&&rbWoodland(h.x,h.y)){
  rbDrawCreature('chicken',h.x,h.y,Math.cos(h.angle||0)>=0?'right':'left',!h.rest,time+h.phase*1000,2.05);return;
 }
 const t=time*.006+h.phase,walking=!h.rest;
 const peck=walking&&Math.sin(t*.9)>.55;
 const scratch=walking&&Math.sin(t*.42)>.8;
 const bob=walking?Math.abs(Math.sin(t))*3:Math.sin(time*.002+h.phase)*.8;
 const headDip=peck?7:0;
 ctx.save();ctx.translate(h.x,h.y);
 ellipse(0,11,23,7,'#2d4f4166');
 const bodyShade=Math.sin(h.phase*1.3)>.2?'#fff0ce':'#efe0bd';
 // Fat pear-shaped silhouette and tail feathers.
 for(let j=0;j<3;j++){
  ctx.save();ctx.translate(-16,-15);ctx.rotate(-.45+j*.25);
  ellipse(-3,-11,7,15,j%2?'#ead3a8':'#f9e9c8');ctx.restore();
 }
 ellipse(-3,-9-bob,22,20,bodyShade);
 ellipse(-6,-6-bob,12,12,'#fff6df');
 ellipse(-12,-10-bob,10,7,'#e4cba2');ellipse(-9,-10-bob,9,5,'#f8e7bf');
 // Ridiculous skinny legs, alternating scratches.
 ctx.strokeStyle='#d3933b';ctx.lineWidth=3;ctx.lineCap='round';
 for(const sign of [-1,1]){
  const footX=sign*9+(scratch?Math.sin(t*3+sign)*5:0);
  ctx.beginPath();ctx.moveTo(sign*8,1);ctx.lineTo(footX,13);
  ctx.lineTo(footX+8,15);ctx.moveTo(footX,13);ctx.lineTo(footX-6,16);ctx.stroke();
 }
 // Animated neck and oversized expressive eyes.
 ellipse(11,-24-bob+headDip,11,14,'#fff3d9');
 for(let j=0;j<3;j++)ellipse(5+j*5,-37-bob+headDip,4.2,6,'#df5b52');
 ellipse(22,-26-bob+headDip,4,5,'#fffdf4');
 ellipse(23,-26-bob+headDip,2.4,3.2,'#333331');
 ellipse(23.8,-27-bob+headDip,1,1.4,'#ffffff');
 poly([[21,-19-bob+headDip],[34,-17-bob+headDip],[22,-13-bob+headDip]],'#e4a34b');
 ellipse(11,-13-bob+headDip,5,6,'#d95b53');
 if(scratch){
  ctx.strokeStyle='#c9a975';ctx.lineWidth=1.2;ctx.beginPath();
  ctx.moveTo(8,14);ctx.lineTo(14,18);ctx.moveTo(5,15);ctx.lineTo(0,18);ctx.stroke();
 }
 ctx.restore();
}
const roosterArt=new Image();
roosterArt.src='./assets/cockerel.webp';
// V345: a free-ranging cockerel that patrols the coop and greets each morning.
const roosterMotion={x:coopPlot.x+47,y:coopPlot.y+53,tx:coopPlot.x+47,ty:coopPlot.y+53,nextMove:0,lastCrowDay:-1,crowUntil:0,step:0};
function updateRooster(dt){
 if(!state.coopTier||!state.rooster)return;
 const r=roosterMotion,day=Math.floor(state.daytime/180),phase=((state.daytime%180)+180)%180;
 if(phase>=18&&phase<43&&r.lastCrowDay!==day){
  r.lastCrowDay=day;r.crowUntil=time+2600;
  notify('🐓 Cock-a-doodle-doo! A new morning in the woodlands!');
  // Route the morning crow through the game's user-unlocked, muteable audio bus.
  soundEffect('rooster');
 }
 if(time>=r.nextMove&&time>=r.crowUntil){
  r.tx=coopPlot.x+47+(Math.random()-.5)*115;
  r.ty=coopPlot.y+53+(Math.random()-.5)*70;
  r.nextMove=time+1800+Math.random()*2700;
 }
 if(time<r.crowUntil)return;
 const dx=r.tx-r.x,dy=r.ty-r.y,d=Math.hypot(dx,dy);
 if(d>2){const step=Math.min(d,dt*.022);r.x+=dx/d*step;r.y+=dy/d*step;r.step+=dt*.012;}
}
function drawRooster(){
 if(!state.coopTier||!state.rooster||!roosterArt.naturalWidth)return;
 const r=roosterMotion,crowing=time<r.crowUntil;
 const moving=Math.hypot(r.tx-r.x,r.ty-r.y)>2&&!crowing;
 const phase=time%4300,frame=crowing?1:((phase>2750&&phase<3100)||(phase>3300&&phase<3620)?1:0);
 const bob=moving?Math.sin(r.step)*2:0;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(r.x,r.y+9,22,6,'#2d403a55');
 ctx.drawImage(roosterArt,frame*160,0,160,160,r.x-45,r.y-70+bob-(crowing?5:0),90,90);
 if(crowing){ctx.fillStyle='#fff6cf';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText('COCK-A-DOODLE-DOO!',r.x,r.y-83);}
 ctx.restore();
}
// V132: detailed nests, shell cracking and ground-pecking chicks.
function drawChick132(x,y,age,i=0,emerging=false){
 const k=.78+Math.min(1,age/180000)*.34,t=time*.004+i*2.41;
 const peck=!emerging&&Math.sin(t*1.5)>.26,dip=peck?7:0;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 ellipse(0,4,13,4,'#294a3655');
 ctx.strokeStyle='#d28c43';ctx.lineWidth=2.4;ctx.lineCap='round';
 for(const side of [-1,1]){const stride=Math.sin(t*1.6+side)*2;
  ctx.beginPath();ctx.moveTo(side*5,-1);ctx.lineTo(side*5+stride,8);
  ctx.lineTo(side*5+stride+5,10);ctx.moveTo(side*5+stride,8);ctx.lineTo(side*5+stride-4,11);ctx.stroke()}
 const grad=ctx.createLinearGradient(-14,-30,13,4);
 grad.addColorStop(0,'#fff0ad');grad.addColorStop(.5,'#f5d27b');grad.addColorStop(1,'#d9a15a');
 ctx.fillStyle=grad;ctx.strokeStyle='#a77d49';ctx.lineWidth=1.3;
 ctx.beginPath();ctx.ellipse(-3,-11,13,14,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 ellipse(-9,-12,6.5,8,'#ffe9a6');ellipse(9,-23+dip,10,10,'#f8d67e');
 ellipse(7,-29+dip,5,3,'#fff1b6');ellipse(12,-26+dip,2.2,2.4,'#392d2a');
 poly([[16,-22+dip],[25,-20+dip],[16,-17+dip]],'#e8a14b','#ac7148');
 if(peck){ellipse(19,-3,2.3,1.4,'#b68d5a');ellipse(24,-5,1.5,1,'#c69b65')}
 ctx.restore();
 window.__v132LastChick={peck,emerging,index:i};
}
function drawNest132(x,y,eggCount,stage=0,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 ellipse(0,7,41,17,'#2f453866');ellipse(0,1,37,15,'#775137');
 ellipse(0,-2,30,11,'#c69c69');
 for(let i=0;i<24;i++){const a=i*2.399,r=22+i%4*3;
  ctx.strokeStyle=i%4===0?'#77834f':i%2?'#dcaf72':'#9a7147';
  ctx.lineWidth=1.5+i%3;ctx.beginPath();
  ctx.moveTo(Math.cos(a)*r-8,Math.sin(a)*r*.51);
  ctx.quadraticCurveTo(Math.cos(a+1)*r,Math.sin(a+1)*r*.5,
   Math.cos(a)*(r+9)+7,Math.sin(a)*(r+11)*.48);ctx.stroke()}
 for(let i=0;i<Math.min(4,Math.max(eggCount,stage?1:0));i++){
  let ex=[-13,1,15,-1][i],ey=[-13,-20,-12,-6][i];
  if(i===2&&stage===1)ex+=Math.sin(time*.03)*2.2;
  const c=ctx.createRadialGradient(ex-4,ey-6,.5,ex,ey,17);
  c.addColorStop(0,'#fff6dc');c.addColorStop(.5,'#f0dfc0');c.addColorStop(1,'#be9679');
  ctx.fillStyle=c;ctx.strokeStyle='#947159';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.ellipse(ex,ey,10,14,-.08,0,Math.PI*2);ctx.fill();ctx.stroke();
  ellipse(ex-3,ey-5,3,5,'#ffffff80');
  for(let p=0;p<5;p++)ellipse(ex+Math.sin(i*3+p*2)*5,ey+Math.cos(i+p*3)*6,
   1.1,.9,p%2?'#a77f5f77':'#dfac8877');
  if(i===Math.min(4,Math.max(eggCount,stage?1:0))-1&&stage>=2){
   ctx.strokeStyle='#916c56';ctx.lineWidth=stage>=4?2.2:1.4;
   ctx.beginPath();ctx.moveTo(ex-6,ey-2);ctx.lineTo(ex-1,ey+1);
   ctx.lineTo(ex+2,ey-4);ctx.lineTo(ex+5,ey+2);
   if(stage>=3)ctx.lineTo(ex+9,ey-1);ctx.stroke();
   if(stage>=4)ellipse(ex+2,ey+6,6,3,'#946950');
  }
 }
 if(stage>=5){ellipse(13,-10,6,6,'#ffe49b');ellipse(15,-12,1.4,1.5,'#3f3229');
  poly([[18,-9],[24,-7],[18,-5]],'#e9a04a')}
 if(stage>=6){ellipse(14,-1,12,5,'#f7e5c5');ctx.strokeStyle='#91745e';
  ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(6,-1);ctx.lineTo(10,-4);
  ctx.lineTo(14,0);ctx.lineTo(18,-3);ctx.lineTo(22,-1);ctx.stroke()}
 if(stage>=7)drawChick132(25,-3,0,0,true);
 ctx.restore();
}
function coopEggStage132(){
 if(state.incubateUntil){
  const rem=Math.max(0,state.incubateUntil-Date.now());
  if(rem>25000)return Math.floor(time/340)%13===0?1:0;
  return Math.min(6,2+Math.floor((1-rem/25000)*5));
 }
 return state.coopHatchedAt&&Date.now()-state.coopHatchedAt<5800?7:0;
}
function drawChickenNest(){
 if(!state.coopTier)return;
 drawNest132(chickenNest.x,chickenNest.y,state.nestEggs+(state.incubateUntil?2:0),coopEggStage132(),1);
 if(state.nestEggs){ctx.fillStyle='#fff8dc';ctx.textAlign='center';
  ctx.font='bold 12px system-ui';ctx.fillText(state.nestEggs+' eggs · X Collect',chickenNest.x,chickenNest.y-42)}
 for(let i=0;i<state.chicks.length;i++){
  const age=Math.max(0,Date.now()-state.chicks[i]);
  if(i===state.chicks.length-1&&state.coopHatchedAt&&Date.now()-state.coopHatchedAt<2100)continue;
  const a=i*2.399+Math.sin(time*.00033+i)*.4,rad=35+(i%3)*10;
  const x=coopPlot.x+Math.cos(a)*rad+Math.sin(time*.00071+i)*9;
  const y=coopPlot.y+67+Math.sin(a)*20+Math.cos(time*.00061+i)*5;
  drawChick132(x,y,age,i);
 }
}
const companions=[{name:'Dylan',kind:'rabbit',x:state.x+65,y:state.y+25,target:null,t:0,mode:'wandering'},{name:'Skölli',kind:'fox',x:1780,y:1660,target:null,t:0,mode:'exploring'}];// Territorial wildlife lives beyond the campsite's protected clearing.
const safeRadius=355;
const wildlifeCampRadius=850;
function wildlifeCampStep(a,x,y,r=wildlifeCampRadius){const before=campDistance(a.x,a.y),after=campDistance(x,y);return after>=r||(before<r&&after>before);}
function deerThreat(a){const humans=[state];if(incaActor.ready&&!incaActor.room&&!incaVisit)humans.push(incaActor);if(!workshopPlan().departed)humans.push(einar);return humans.sort((p,q)=>dist(a,p)-dist(a,q))[0];}
function deerEscape(a,r){const angle=Math.atan2(a.y-cottage.y,a.x-cottage.x);for(const offset of [0,.35,-.35,.7,-.7,1.1,-1.1]){const x=cottage.x+Math.cos(angle+offset)*(r+130),y=cottage.y+Math.sin(angle+offset)*(r+130);if(rbWoodland(x,y)&&!blockedBySolid(x,y))return {x,y};}return {x:a.homeX,y:a.homeY};}
const beasts=[
 {kind:'wolf',name:'Greyfang',homeX:2550,homeY:900,x:2550,y:900,angle:1.2,t:1800,mode:'patrol',cooldown:0,anim:0},
 {kind:'boar',name:'Bristleback',homeX:2935,homeY:2049,x:2935,y:2049,angle:2.5,t:2600,mode:'rooting',cooldown:0,anim:0}
];
// Non-graphic wildlife encounters. Save-compatible HP, drops, poison and rescue.
state.wildlifeHp=state.wildlifeHp&&typeof state.wildlifeHp==='object'?state.wildlifeHp:{};
state.defeatedWildlife=state.defeatedWildlife&&typeof state.defeatedWildlife==='object'?state.defeatedWildlife:{};
state.meatDrops=Array.isArray(state.meatDrops)?state.meatDrops:[];
for(const d of state.meatDrops)d.droppedAt=Number(d.droppedAt)||Date.now();
state.rawMeat=Math.max(0,Number(state.rawMeat)||0);
state.antidotes=Math.max(0,Number(state.antidotes)||0);
state.medicinalMushrooms=Math.max(0,Number(state.medicinalMushrooms)||0);
state.poisonMs=Math.max(0,Number(state.poisonMs)||0);
state.lastHitAt=-100000;
state.rescuePending=!!state.rescuePending;
let collapseRemaining=state.rescuePending?1200:0,poisonTick=0;
if(state.rescuePending)state.health=0;
const wildlifeHealth={wolf:7,boar:8,bison:9,stag:5,goat:5,fox:4,hare:2,snake:3,scorpion:2,lizard:2,rat:2,crab:2,turtle:5,otter:4,raven:2,gull:2,heron:3,frog:2,watcher:4,ashCreeper:4,scuttleback:4};
const wildlifeMeat={wolf:3,boar:5,bison:6,stag:4,goat:3,fox:2,hare:1,snake:1,scorpion:0,lizard:1,rat:0,crab:1,turtle:2,otter:2,raven:1,gull:1,heron:2,frog:0,watcher:0,ashCreeper:0,scuttleback:0};
const hostileTypes=new Set(['wolf','boar','snake','scorpion']);
function animalId(a){return a.kind?'beast:'+a.kind:'wild:'+a.id}
function animalAlive(a){
 const id=animalId(a),dead=Number(state.defeatedWildlife[id])||0;
 if(!dead)return true;
 // The Silent Pond quest can always summon Bristleback, even if previously defeated.
 if(a.kind==='boar'&&state.story?.stage===4){delete state.defeatedWildlife[id];delete state.wildlifeHp[id];return true}
 if(Date.now()-dead>=600000){delete state.defeatedWildlife[id];delete state.wildlifeHp[id];return true}
 return false;
}
function animalHp(a){const id=animalId(a);return Number.isFinite(state.wildlifeHp[id])?state.wildlifeHp[id]:(wildlifeHealth[a.kind||a.type]||3)}
function dropMeat(a){
 const kind=a.kind||a.type,n=wildlifeMeat[kind]||0;
 if(n){
  state.meatDrops.push({id:animalId(a)+':'+Date.now(),x:a.x,y:a.y,amount:n,droppedAt:Date.now(),kind:'meat',meatType:['raven','gull','heron','chicken','hen','duck','goose','grouse','pheasant'].includes(kind)?'bird':'red'});
  state.meatDrops=state.meatDrops.slice(-90);
  notify('🥩 '+(a.name||kind)+' dropped '+n+' meat. Collect it with X.');
 }else notify('🌿 The '+kind+' left no meat behind.');
}
function hurtAnimal(a,damage){
 if(!animalAlive(a))return false;
 if(a.kind==='boar'&&state.story?.stage===4){notify('🐗 Bristleback is helping with the stream quest.');return false}
 const id=animalId(a),hp=Math.max(0,animalHp(a)-damage);soundEffect('hit',a);soundEffect('animal',a);
 mindEvent('defend',a.kind||a.type);
 if(hp>0){
  state.wildlifeHp[id]=hp;a.hitFlash=time+240;
  if(!a.kind){a.scaredUntil=time+1800;a.pause=0}
  notify('💥 '+(a.name||a.type)+' · '+hp+' health remaining');
 }else{
  state.defeatedWildlife[id]=Date.now();delete state.wildlifeHp[id];
  a.hitFlash=0;if(a.kind){a.mode='retreating';a.cooldown=0}
  dropMeat(a);
 }
 save();return true;
}
function hitWildlife(){
 const equipped=state.equipped;
 if(!['hands','axe','pickaxe'].includes(equipped))return false;
 const reach=equipped==='hands'?65:92;
 const targets=[...beasts,...regionalWildlife].filter(a=>animalAlive(a)&&dist(a,state)<reach).sort((a,b)=>dist(a,state)-dist(b,state));
 if(!targets.length)return false;
 return hurtAnimal(targets[0],equipped==='axe'?3:equipped==='pickaxe'?2:1);
}
function collectMeat(){
 const item=state.meatDrops.filter(d=>meatAge(d)<300000&&dist(d,state)<98).sort((a,b)=>dist(a,state)-dist(b,state))[0];
 if(!item)return false;
 state.rawMeat+=item.amount;state.meatDrops=state.meatDrops.filter(d=>d.id!==item.id);
 notify('🥩 Collected '+item.amount+' raw meat. Cook it at camp.');save();return true;
}
function applyPoison(){
 if(collapseRemaining>0)return;
 state.poisonMs=Math.max(state.poisonMs,85000);
 notify('🟢 Poisoned! Prepare an antidote at camp.');save();
}
function rescueHaigen(){
 if(collapseRemaining>0)return;
 state.health=0;state.poisonMs=0;poisonTick=0;collapseRemaining=1900;
 state.rescuePending=true;
 state.autonomy=false;state.resting=false;autoDestination=null;
 notify('💤 Haigen passed out! Skölli is coming to help…');save();
}
function updateSurvival(dt){
 if(collapseRemaining>0){
  collapseRemaining=Math.max(0,collapseRemaining-dt);
  if(collapseRemaining===0){
   leaveSkiffBehind();state.x=cottage.x;state.y=cottage.y+85;state.health=22;state.rescuePending=false;
   state.energy=Math.min(state.energy,30);state.poisonMs=0;
   state.hunger=Math.max(20,state.hunger);state.lastHitAt=time;
   for(const b of beasts){b.mode='retreating';b.cooldown=15000}
   mindEvent('rescue');notify('🦊 Skölli dragged Haigen back to camp! Be more cautious out there.');
   memory('🦊 Skölli rescued Haigen after he collapsed and brought him safely home.');save();
  }
  return;
 }
 if(state.health<=0){rescueHaigen();return}
 if(state.poisonMs>0){
  state.poisonMs=Math.max(0,state.poisonMs-dt);poisonTick+=dt;
  while(poisonTick>=2500&&state.poisonMs>0){
   poisonTick-=2500;damageFlashUntil=Math.max(damageFlashUntil,time+420);state.health=Math.max(0,state.health-2);
   if(state.health<=0){rescueHaigen();return}
  }
  if(state.poisonMs===0){poisonTick=0;notify('🌿 The poison has worn off.')}
 }
}
function curePoison(){
 if(state.poisonMs<=0)return false;
 if(state.antidotes>0){state.antidotes--;state.poisonMs=0;poisonTick=0;startHaigenAction('medicine',880);notify('🧪 Antidote used! Poison cured.');save();return true}
 notify('🟢 Craft an antidote from herbs and medicinal mushrooms at camp.');return false;
}
const meatDropSprites=[new Image(),new Image()];
meatDropSprites[0].src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAASFBMVEX4spOqSjTkZlRaHRKQNyXslHPeNjEmAgK4W0L82cDsRT0YCgX6wJ4AAADFGhhrJBcpEQv807nSJiP8ya26FBIlDgqwCwrMIR5+ROY2AAAAGHRSTlP9/Pz8/f39Cf39/f39APz9+/38/fz6/P1sAqjIAAABRUlEQVR42tWT6U7EMAyEnau75fAVJ3n/N2W6RcByiL9gqVWl+exxHJeefwn6p8BQvfwMQM054/0toInMep6z70avzEdg1N6DgteKLYKSfgbIJvMMp5w3dtupXO4Ahd47c2ZEnzMb3QFKfbnFkXzIW2ai8Q5o6T1T3x0BnX05h+kboNlQeePdAzZzNWL2sDJOQKtRxIKz2W7h+Do6sSavQOrTF7wzzgjrHM6Lp5GcFTTZhDFsO/T14EzdUItEzgqKfPivB4rlHsswTaqtSUm4FAC3AsQRwQ1dPLUitcg1H8DtFLXZxAh88w16Q+ECQBIMzkFlEBbsaN5aKhASHqlDx3kXSRLR0ZX1VuUGKGK8XXct1yLUj65Qt1TRoXcLo3JFXpJa5Yp0/bpyWgBkyJIeVb/byaGSkJ/GGD8t7cAWji/Zf+XPegGAkTOhJzUCHgAAAABJRU5ErkJggg==';
meatDropSprites[1].src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAASFBMVEXbYQSpUB35mSf2zZnqrGN1HAH9wWqWLQOzdkguEARdBwPmuYczDAD89u0tEQMAAAAnDgT0iRSSKAGtNwDqdgj9uVfFSQH76M/T/df9AAAAGHRSTlP8/Pz8/f39/f39Cf0H/YIA+/z8/Pz9/P3NK7V+AAABDUlEQVR42tWTyW5DIQxFjZkyNh7h//+0TiolJc1Lt+1FYoEPV8Y2cPlF8F8BCh02AVIAc0uDXgJEWtx9oJnSC+DQwblMc2e2L48FIGFEn2GBzpD0JwCAZWYvGRlAbhbfgY9h3Jy9leuGYM9ANUbg3ForA3EMlRU4gSK3bI7IBW3A0BUgizhiQw4ZiPa6AnvzHJFYDKY6kqw5kHIGi9R6XFdJo8phARQmKMMYkKIEkKosdaA0JzBLFRFV6FL7/nQHonspz6OCqvSqo9cA66NZeZ7nPObSNYnUejURoke7aYZyKZH17Zhovw4M5Xy8xu+XnieKdqmcZ6LtkSMqOe/eAPHG0DvgknZbBn/iZ30CtJo4fS8uqGMAAAAASUVORK5CYII=';
const meatDecayArt=new Image();meatDecayArt.src='assets/meat_decay_sprites.png?v=500';
function meatAge(d){return Math.max(0,Date.now()-(d.droppedAt||Date.now()))}
let meatSweepAt=0;
function tickMeatDecay(){
 if(Date.now()<meatSweepAt)return;meatSweepAt=Date.now()+1000;
 const before=state.meatDrops.length;
 state.meatDrops=state.meatDrops.filter(d=>meatAge(d)<900000);
 if(before!==state.meatDrops.length)save();
 if(state.autonomy&&!state.resting&&!homeInside&&state.rawMeat<12&&state.meatDrops.some(d=>meatAge(d)<300000&&dist(d,state)<75&&state.rawMeat+d.amount<=12))collectMeat();
}
const rottenFlyAtlas=new Image();
rottenFlyAtlas.src='rotten_meat_flies.png';
function drawRottenFlies(o){
 if(!rottenFlyAtlas.complete||!rottenFlyAtlas.naturalWidth)return;
 const w=rottenFlyAtlas.naturalWidth/4,h=rottenFlyAtlas.naturalHeight/3;
 const phase=Math.abs(Math.floor(o.x*17+o.y*31))%12;
 const f=(Math.floor(performance.now()*0.012)+phase)%12;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(rottenFlyAtlas,(f%4)*w,Math.floor(f/4)*h,w,h,o.x-16,o.y-30,32,32);
 ctx.restore();
}
function drawMeatDrop(o){
 const bird=o.meatType==='bird'||/^(raven|gull|heron|chicken|hen|duck|goose|grouse|pheasant)[:_-]/i.test(o.id||'');
 const img=meatDropSprites[bird?1:0];
 const age=meatAge(o),stage=Math.min(2,Math.floor(age/300000));if(age>=900000)return;
 if(meatDecayArt.complete&&meatDecayArt.naturalWidth){const cols=meatDecayArt.naturalWidth/64,idx=stage*2+(bird?1:0);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(meatDecayArt,(idx%cols)*64,Math.floor(idx/cols)*64,64,64,o.x-18,o.y-23,36,36);ctx.restore();if(stage===2)drawRottenFlies(o);return;}
 ellipse(o.x,o.y+7,13,4,'#294e3755');
 if(img.complete&&img.naturalWidth){ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(img,o.x-18,o.y-23,36,36);ctx.restore();}
}

let dangerWarningCooldown=0,damageFlashUntil=0;
// Light, collision-aware recoil, not a teleport or permanent displacement.
function startHaigenShock(attacker){
 let source=attacker;
 if(!source||!Number.isFinite(source.x)||!Number.isFinite(source.y)){
  const threats=[...beasts,...regionalWildlife].filter(a=>animalAlive(a)&&dist(a,state)<175);
  source=threats.sort((a,b)=>dist(a,state)-dist(b,state))[0];
 }
 let dx=source?state.x-source.x:0,dy=source?state.y-source.y:1;
 const d=Math.hypot(dx,dy)||1;
 haigenKnock={dx:dx/d,dy:dy/d,remaining:310,started:performance.now()};
 startHaigenAction('hurt',380);
}
function stepHaigenKnock(dt){
 if(!haigenKnock||haigenKnock.remaining<=0)return;
 const step=Math.min(dt,haigenKnock.remaining);
 const speed=.38*(.45+.55*haigenKnock.remaining/310);
 const px=state.x,py=state.y;
 const nx=clamp(px+haigenKnock.dx*step*speed,WORLD_MIN+50,WORLD-50);
 const ny=clamp(py+haigenKnock.dy*step*speed,WORLD_MIN+50,WORLD-50);
 const pos=resolveSolidMovement(px,py,nx,ny);
 // Respect terrain and buildings; stop cleanly when the shove is blocked.
 state.x=pos.x;state.y=pos.y;
 haigenKnock.remaining=Math.max(0,haigenKnock.remaining-step);
 if(haigenKnock.remaining===0)haigenKnock=null;
}

function moveBeast(b,tx,ty,dt,speed){const d=Math.hypot(tx-b.x,ty-b.y);if(d>2){const nx=b.x+(tx-b.x)/d*Math.min(d,dt*speed),ny=b.y+(ty-b.y)/d*Math.min(d,dt*speed);if(b.mode!=='helping'&&!wildlifeCampStep(b,nx,ny)){b.patrolTarget=null;b.t=0;return;}b.x=nx;b.y=ny;b.dir=Math.abs(tx-b.x)>Math.abs(ty-b.y)?(tx>b.x?'right':'left'):(ty>b.y?'down':'up')}}
function takeDamage(amount,name,venom=false,attacker=null){if(collapseRemaining>0||time-state.lastHitAt<1500)return false;state.lastHitAt=time;damageFlashUntil=time+1050;startHaigenShock(attacker);mindEvent('hurt',name);state.health=Math.max(0,state.health-amount);soundEffect('hurt');notify('💥 '+name+' lunged! -'+amount+' health');if(venom)applyPoison();if(state.health<=0)rescueHaigen();save();return true}
function eatFood(){if(state.hunger>=100){notify('🍲 Haigen is already full!');return}let gain=0;if(state.food>0){state.food--;gain=42}else if(state.eggs>=2){state.eggs-=2;gain=24}else if(state.vegetables>=2){state.vegetables-=2;gain=22}else if(state.berries>=3){state.berries-=3;gain=16}else{notify('🥕 Gather berries, eggs or vegetables, or prepare a meal.');return}state.hunger=Math.min(100,state.hunger+gain);startHaigenAction('eat',820);notify('🍲 Tummy filled! +'+gain+' hunger.');save()}
function healSelf(){if(curePoison())return true;if(state.poisonMs>0&&state.potions<=0)return false;if(state.health>=100){notify('❤️ No healing needed.');return false}if(state.potions>0){state.potions--;state.health=Math.min(100,state.health+45);startHaigenAction('medicine',880);notify('🌿 Applied woodland salve! +45 health.');save();return true}notify('🌿 Make a woodland salve at the cooking station to treat injuries.');return false}
function toggleRest(){if(!state.resting&&campDanger(state.x,state.y)){notify('⚠️ Enemies nearby! Find somewhere safe before sleeping.');return}if(state.resting){state.resting=false;notify('🌤️ Haigen wakes up. Apparently the ground is still there.');save();return}if(state.campTier>=2?!homeInside:dist(state,cottage)>125){notify('💤 Return to your home to sleep.');return}state.resting=true;mindEvent('rest');state.autonomy=false;autoDestination=null;notify('💤 Haigen settles down at home.');save()}
function cookingStation(){if(dist(state,cottage)>270&&!state.structures.some(f=>f.kind==='campfire'&&dist(state,f)<160)){notify('🔥 Get near the campfire or campsite to cook.');return}craft('remedies')}
// V382: Greyfang roams the wider northern/eastern woodland, rather than a 110px home circle.
function greyfangPatrolPoint(b){
 for(let attempt=0;attempt<48;attempt++){
  const x=rand(1250,3000),y=rand(560,2350);
  if(campDistance(x,y)<wildlifeCampRadius+180)continue;
  if(terrainAt(x,y)!=='woodland'&&terrainAt(x,y)!=='grove')continue;
  if(islandDepth(x,y)<110||inPond(x,y,80))continue;
  if(Math.hypot(x-b.x,y-b.y)<210)continue;
  return {x,y};
 }
 return {x:b.homeX,y:b.homeY};
}
function updateGreyfangPatrol(b,dt){
 if(!b.patrolTarget||Math.hypot(b.x-b.patrolTarget.x,b.y-b.patrolTarget.y)<30||b.t<=0){
  b.patrolTarget=greyfangPatrolPoint(b);
  b.t=rand(16000,27000);
 }
 b.mode='patrol';
 moveBeast(b,b.patrolTarget.x,b.patrolTarget.y,dt,.065);
}
function updateBeasts(dt){
 dangerWarningCooldown=Math.max(0,dangerWarningCooldown-dt);
 const dylan=companions[0];
 const skolli=companions[1];
 for(const b of beasts){
  if(!animalAlive(b))continue;
  b.anim+=dt;b.t-=dt;b.cooldown=Math.max(0,b.cooldown-dt);
  // Preserve Bristleback's original story escort and non-hostile quest dialogue.
  if(b.kind==='boar'&&state.story?.stage===4&&state.story.boarHelp){
   const spot={x:storyPlaces.blockage.x+65,y:storyPlaces.blockage.y+7};
   if(dist(b,spot)>28){b.mode='helping';moveBeast(b,spot.x,spot.y,dt,.18)}
   else{
    b.mode='rooting';
    if(!state.story.boarArrived){
     state.story.boarArrived=true;
     notify('🐗 Bristleback has arrived! Press Collect at the blocked stream.');
     save();
    }
    b.t=1100;
   }
   continue;
  }
  if(b.kind==='boar'&&state.story?.stage===4&&!state.story.boarHelp){
   b.mode='watching';b.t=Math.max(b.t,1700);b.cooldown=30000;continue;
  }
  if(skolli&&(dist(b,state)<235||(b.kind==='wolf'&&dist(b,dylan)<235))&&dist(skolli,b)<85&&time>(b.skolliRepelledUntil||0)){
   b.skolliRepelledUntil=time+6500;b.cooldown=6500;b.windupMs=0;b.lungeMs=0;b.mode='retreating';
   skolli.mode='defending';skolli.target={x:b.x,y:b.y};skolli.t=1100;
   notify('🦊 Skölli drove '+b.name+' away from Haigen!');
   moveBeast(b,b.homeX,b.homeY,dt,.24);continue;
  }
  const pd=dist(b,state),campDist=Math.hypot(b.x-cottage.x,b.y-cottage.y);
  const playerSafe=campDistance(state.x,state.y)<wildlifeCampRadius+100;
  if(collapseRemaining>0||campDist<wildlifeCampRadius+80||playerSafe){
   b.windupMs=0;b.lungeMs=0;b.mode='retreating';
   moveBeast(b,b.homeX,b.homeY,dt,.13);continue;
  }
  // Greyfang notices Dylan when he enters the wolf's territory.
  // A chase is a short, non-graphic scare; Dylan can escape and Skölli can intervene.
  if(b.kind==='wolf'){
   const preyDistance=dist(b,dylan);
   const preyOutsideCamp=campDistance(dylan.x,dylan.y)>wildlifeCampRadius+100;
   if(preyOutsideCamp&&preyDistance<310&&b.cooldown===0){
    b.windupMs=0;b.lungeMs=0;b.mode='chasingRabbit';
    b.rabbitChaseMs=(b.rabbitChaseMs||0)+dt;
    dylan.fleeUntil=time+1600;dylan.fleePredator={x:b.x,y:b.y};
    if(dangerWarningCooldown<=0){
     dangerWarningCooldown=12500;
     notify('🐺 Greyfang is after Dylan! The rabbit makes a run for it!');
    }
    if(preyDistance<66||b.rabbitChaseMs>6500){
     b.mode='watching';b.cooldown=5600;b.rabbitChaseMs=0;
    }else moveBeast(b,dylan.x,dylan.y,dt,.14);
    continue;
   }
   b.rabbitChaseMs=0;
  }
  const sight=b.kind==='wolf'?275:225;
  if(pd<sight){
   if(dangerWarningCooldown<=0){
    dangerWarningCooldown=12000;dylan.mode='watching';
    dylan.target=null;dylan.t=2800;
    notify('⚠️ '+b.name+' has spotted Haigen! Be careful.');
   }
   if(b.cooldown===0&&pd<115&&!b.windupMs&&!b.lungeMs){
    b.windupMs=b.kind==='wolf'?550:700;b.mode='watching';
   }
   if(b.windupMs>0){
    b.windupMs=Math.max(0,b.windupMs-dt);
    if(b.windupMs===0){b.lungeMs=550;b.mode='charging'}
   }else if(b.lungeMs>0){
    b.lungeMs=Math.max(0,b.lungeMs-dt);
    moveBeast(b,state.x,state.y,dt,b.kind==='wolf'?.25:.21);
    if(dist(b,state)<64&&b.cooldown===0){
     takeDamage(b.kind==='wolf'?17:22,b.name,false,b);
     b.lungeMs=0;b.cooldown=5200;b.mode='retreating';
    }else if(b.lungeMs===0){b.cooldown=3900;b.mode='retreating'}
   }else if(b.cooldown===0){
    b.mode='charging';moveBeast(b,state.x,state.y,dt,b.kind==='wolf'?.085:.065);
   }else{
    b.mode='retreating';moveBeast(b,b.homeX,b.homeY,dt,.10);
   }
  }else{
   b.windupMs=0;b.lungeMs=0;
   if(b.kind==='wolf'){
    updateGreyfangPatrol(b,dt);
   }else if(Math.hypot(b.x-b.homeX,b.y-b.homeY)>85){
    b.mode='retreating';moveBeast(b,b.homeX,b.homeY,dt,.09);
   }else{
    b.mode='patrol';
    if(b.t<=0){b.t=rand(2300,5100);b.angle=rand(0,Math.PI*2)}
    moveBeast(b,b.homeX+Math.cos(b.angle)*110,b.homeY+Math.sin(b.angle)*110,dt,.03);
   }
  }
 }
}
// V115 native pixel creatures. Each has distinct side, front, back and walk poses.
// Draw-only: predator attacks, fleeing, health, egg lifecycle and frog jumping are unchanged.
const rbCreatureCache=new Map();
function rbCreatureSprite(kind,dir,frame){
 const key=kind+':'+dir+':'+frame;
 if(rbCreatureCache.has(key)){const cached=rbCreatureCache.get(key);rbCreatureCache.delete(key);rbCreatureCache.set(key,cached);return cached}
 const beast=kind==='wolf'||kind==='boar',bird=kind==='chicken'||kind==='duck';
 const w=beast?40:bird?28:18,h=beast?32:bird?24:16;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const p=(x,y,w,h,color)=>rbPixel(g,x,y,w,h,color);
 const side=dir==='left'||dir==='right',back=dir==='up',step=frame===1?-2:frame===2?2:0;
 if(kind==='wolf'){
  const fur='#768183',shade='#525c60',mid='#9fa9a5',cream='#c0c8bc';
  if(side){
   p(1,15,9,6,shade);p(3,12,6,4,fur);
   p(11+step,23,6,8,shade);p(29-step,23,6,8,shade);
   p(7,9,27,17,shade);p(10,8,24,15,fur);p(14,10,16,5,mid);
   p(27,5,11,15,shade);p(29,7,9,12,fur);
   p(29,0,4,9,shade);p(35,1,4,9,shade);p(30,3,2,5,'#ab9994');
   p(32,14,8,4,cream);p(37,16,3,3,'#27373a');
   p(34,10,2,3,'#d5cfad');p(35,11,1,2,'#1d2c31');
   p(28,21,8,3,cream);
  }else{
   p(10+step,23,6,8,shade);p(24-step,23,6,8,shade);
   p(11,11,19,15,fur);p(15,13,11,10,mid);
   p(11,4,7,8,shade);p(24,4,7,8,shade);
   p(13,7,15,16,fur);
   if(back){p(16,8,9,12,shade);p(14,13,13,6,mid)}
   else{
    p(16,17,9,6,cream);p(15,13,3,3,'#d8d2b4');p(24,13,3,3,'#d8d2b4');
    p(16,14,2,2,'#253238');p(24,14,2,2,'#253238');p(19,20,4,3,'#303638');
   }
  }
 }else if(kind==='boar'){
  const fur='#7d5840',dark='#513d34',light='#a37c58',snout='#b8967b';
  if(side){
   for(let i=0;i<7;i++)p(8+i*4,5-(i%3)*2,4,10,dark);
   p(11+step,23,6,8,dark);p(29-step,23,6,8,dark);
   p(5,11,30,15,dark);p(7,9,28,15,fur);p(10,11,16,4,light);
   p(27,10,11,14,fur);p(30,5,7,8,dark);
   p(31,17,9,6,snout);p(36,18,2,4,'#75594b');
   p(30,13,3,3,'#e9d5af');p(31,14,1,2,'#312d29');
   p(31,21,4,5,'#e6d5bc');
  }else{
   p(9+step,23,7,8,dark);p(25-step,23,7,8,dark);
   p(6,12,29,15,dark);p(10,9,22,18,fur);
   for(let i=0;i<5;i++)p(8+i*5,7-(i%2)*3,4,8,dark);
   p(11,6,7,9,dark);p(24,6,7,9,dark);
   if(back){p(14,13,14,8,light)}
   else{p(12,15,18,9,light);p(14,17,14,7,snout);
    p(15,11,3,3,'#ede2c8');p(24,11,3,3,'#ede2c8');
    p(16,12,1,2,'#262b2b');p(25,12,1,2,'#262b2b');
    p(16,20,3,3,'#805b50');p(24,20,3,3,'#805b50');
   }
  }
 }else if(kind==='chicken'){
  const body='#e3d3af',wing='#c5b98f',shade='#8a8270';
  p(9+step,20,2,4,'#a78145');p(17-step,20,2,4,'#a78145');
  if(side){
   p(4,10,18,12,shade);p(6,8,17,12,body);p(7,13,11,6,wing);
   p(18,5,7,12,body);p(19,2,6,6,'#ae5c53');p(24,12,4,3,'#d7a24e');
   p(21,10,2,2,'#272d2b');p(3,8,6,8,'#a99a7b');
  }else{
   p(6,9,16,12,shade);p(7,8,14,12,body);p(10,7,10,11,'#f0e0bd');
   p(10,2,8,7,'#b66959');p(12,4,6,4,'#c9846a');
   if(!back){p(10,11,2,2,'#33332f');p(17,11,2,2,'#33332f');p(12,16,5,3,'#c78b45')}
  }
 }else if(kind==='duck'){
  const body='#a28d72',shade='#655d55',wing='#ccb599';
  if(side){
   p(4,10,18,12,shade);p(3,8,20,12,body);p(6,10,12,7,wing);
   p(19,5,6,13,'#d3c3a0');p(19,2,8,9,'#537368');
   p(24,7,4,3,'#d9a94c');p(23,6,2,2,'#253636');
   p(2,7,6,4,'#6c6054');
  }else{
   p(5,11,19,10,shade);p(7,9,15,11,body);p(10,7,10,11,'#c0b09a');
   p(11,4,8,8,'#6f8678');p(13,9,4,3,'#c8a35b');
   if(!back){p(12,8,2,2,'#283536');p(17,8,2,2,'#283536')}
  }
  p(8+step,19,3,3,'#bd8b4d');p(19-step,19,3,3,'#bd8b4d');
 }else if(kind==='frog'){
  const skin='#63894f',shade='#385e42',light='#9ab66e';
  p(1,8,5,5,shade);p(12,8,5,5,shade);
  p(3,6,12,7,skin);p(5,7,8,4,light);
  p(3,3,5,5,skin);p(10,3,5,5,skin);
  if(!back){p(5,4,2,2,'#e2d9a6');p(11,4,2,2,'#e2d9a6');p(6,5,1,1,'#1e302b');p(12,5,1,1,'#1e302b')}
  p(1+step,12,5,3,'#466e49');p(12-step,12,5,3,'#466e49');
 }
 rbCreatureCache.set(key,c);if(rbCreatureCache.size>192)rbCreatureCache.delete(rbCreatureCache.keys().next().value);return c;
}
// One visually coherent wildlife atlas for all biomes. Cached, transparent,
// species-specific silhouettes, ground-anchored animation and original colours.
const worldFaunaCache=new Map();
function worldFauna(kind,frame=0){
 const key=kind+':'+frame;if(worldFaunaCache.has(key)){const cached=worldFaunaCache.get(key);worldFaunaCache.delete(key);worldFaunaCache.set(key,cached);return cached}
 const big=['wolf','boar','bison','stag','goat'].includes(kind),w=big?80:60,h=big?63:52;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const p=(x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh)};
 const shape=(pts,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(...pts[0]);pts.slice(1).forEach(q=>g.lineTo(...q));g.closePath();g.fill()};
 const dark='#2a3331',step=frame===1?-3:frame===2?3:0;
 if(big){
  const wolf=kind==='wolf',fur=wolf?'#758783':'#895e42',hi=wolf?'#b2b9ab':'#b58c61';
  p(10,42+step,13,19,dark);p(48,42-step,13,19,dark);
  shape([[8,29],[16,15],[50,13],[64,26],[61,47],[11,47]],dark);
  shape([[12,26],[21,19],[52,18],[61,30],[55,43],[16,44]],fur);
  p(21,21,27,7,hi);p(31,35,22,6,wolf?'#576866':'#654c3a');
  if(wolf){
   shape([[50,20],[52,2],[61,10],[69,11],[68,32]],dark);
   shape([[52,19],[55,8],[63,16],[64,29]],fur);
   shape([[60,23],[78,24],[68,33],[59,31]],'#c7caba');
   p(63,18,5,4,'#f5e2b7');p(65,20,2,2,dark);p(75,26,3,3,dark);
   p(4,29,12,7,'#526460');p(4,25,6,7,'#98a49d');
  }else{
   for(let i=0;i<8;i++)p(16+i*5,12-(i%3)*3,5,8,'#513b30');
   p(54,16,16,21,fur);p(63,26,16,9,'#b99273');p(68,28,5,4,'#79543e');
   p(63,20,4,3,'#f3dcc3');p(64,21,2,2,dark);p(60,35,8,6,'#e0cda9');
  }
  p(12,55,11,4,'#45514a');p(50,55,11,4,'#45514a');
 }else if(['bison','stag','goat'].includes(kind)){
  // Distinct four-legged silhouettes, antlers and horns rather than one generic blob.
  const bison=kind==='bison',stag=kind==='stag';
  const col=bison?'#79523d':stag?'#a7744f':'#b1a28a';
  const shade=bison?'#503c32':stag?'#70513e':'#777065',hi=bison?'#ac7c55':stag?'#d2a477':'#ded1b3';
  for(let i=0;i<4;i++){
   const x=[14,29,48,58][i]+(i%2?step:-step);
   p(x,39,8,21,shade);p(x+1,41,6,14,col);p(x,58,9,4,'#343535');
  }
  shape([[9,30],[16,17],[50,17],[61,28],[61,43],[11,43]],dark);
  shape([[11,29],[19,20],[53,20],[58,31],[54,41],[13,41]],col);
  p(20,22,30,6,hi);p(20,36,30,4,shade);
  if(bison){p(9,13,25,29,shade);p(12,12,23,23,col);p(17,15,13,6,hi)}
  shape([[54,22],[61,12],[70,14],[75,28],[65,37],[53,34]],dark);
  shape([[56,25],[63,15],[69,18],[72,29],[64,34],[56,31]],col);
  p(69,27,9,6,hi);p(70,21,3,3,'#efe3c2');p(71,22,2,2,dark);
  if(stag){
   // Layered 16-bit antler fork, readable even at half-size.
   p(59,2,4,19,'#74513a');p(67,0,4,21,'#74513a');
   p(52,4,11,4,'#74513a');p(69,6,9,4,'#74513a');
   p(54,0,4,12,'#a0784d');p(73,0,4,13,'#a0784d');
   p(57,0,5,3,'#cfab7f');p(69,0,5,3,'#cfab7f');
  }else if(bison){
   shape([[56,20],[50,9],[52,4],[61,19]],'#d3c299');
   shape([[66,18],[72,7],[77,9],[72,23]],'#d3c299');
  }else{
   shape([[56,20],[53,5],[59,9],[63,20]],'#72644f');
   shape([[66,21],[70,5],[75,11],[72,23]],'#72644f');
   p(61,31,9,7,'#dfd2bd');
  }
 }else if(['fox','otter','rat','hare','turtle'].includes(kind)){
  const fox=kind==='fox',otter=kind==='otter',rat=kind==='rat',hare=kind==='hare',turtle=kind==='turtle';
  const col=fox?'#c17d4a':otter?'#88745a':rat?'#928f88':hare?'#bca78c':'#678360';
  const shadow=fox?'#694935':otter?'#4e483b':rat?'#62605b':hare?'#79705e':'#415d4b';
  const hi=fox?'#e9c498':otter?'#c3b49a':rat?'#cfc1b8':hare?'#dfccae':'#99a57b';
  if(turtle){
   p(6,30,14,7,col);p(44,30,13,7,col);
   p(9+step,40,9,8,shadow);p(44-step,40,9,8,shadow);
   shape([[11,30],[17,15],[41,14],[51,30],[44,42],[16,43]],dark);
   shape([[14,29],[20,17],[39,17],[48,30],[42,40],[19,40]],col);
   p(23,19,13,5,hi);p(22,28,13,5,shadow);p(31,33,11,5,'#79916b');
   p(46,27,11,12,'#789878');p(51,29,3,3,dark);
  }else{
   const dY=hare?3:0;
   p(12+step,34,7,12,shadow);p(38-step,34,7,12,shadow);
   shape([[10,30+dY],[18,21+dY],[42,23+dY],[50,32+dY],[44,40+dY],[11,40+dY]],dark);
   shape([[13,28+dY],[20,23+dY],[40,25+dY],[46,31+dY],[42,38+dY],[14,37+dY]],col);
   p(21,25+dY,17,5,hi);
   p(45,21+dY,10,14,col);p(49,24+dY,8,6,hi);p(52,22+dY,2,3,dark);
   if(fox){shape([[43,23],[44,10],[51,16],[54,23]],shadow);
    shape([[50,24],[56,10],[57,25]],shadow);
    shape([[9,30],[1,25],[0,17],[16,30]],shadow);p(1,21,6,4,hi)}
   else if(otter){p(2,28,15,6,shadow);p(1,28,6,4,col);p(47,20,4,4,'#a08b71')}
   else if(rat){p(0,19,4,4,'#c08f89');p(2,23,11,3,'#ac8a84');
    p(47,18,7,5,hi);p(44,16,5,5,'#ba9995');p(51,26,5,3,'#c48d91')}
   else{ // hare
    p(45,3,5,22,shadow);p(51,0,6,24,shadow);
    p(47,5,2,17,'#d5afa4');p(53,3,2,17,'#d5afa4');
    p(9,28,9,11,hi);
   }
  }
 }else if(kind==='snake'){
  for(const [x,y] of [[4,30],[11,19],[30,18],[38,29],[22,34]]){
   p(x,y,19,12,dark);p(x+3,y+2,13,8,'#907b50');p(x+6,y+3,6,2,'#c9b278')}
  p(39,11,10,20,'#826d49');p(39,9,17,11,dark);p(41,10,14,8,'#b19a69');
  p(50,12,4,3,'#e3d5ae');p(52,13,2,2,dark);
 }else if(kind==='scorpion'||kind==='crab'){
  const sc=kind==='scorpion',col=sc?'#9b784c':'#c76c46';
  p(15,24,33,18,dark);p(18,22,28,17,col);p(24,25,12,5,sc?'#c6a76e':'#f0a16c');
  for(let i=0;i<4;i++){p(5,19+i*6,12,3,col);p(45,19+i*6,13,3,col)}
  p(3,14,14,12,dark);p(5,15,10,9,col);p(44,14,14,12,dark);p(46,15,10,9,col);
  if(sc){p(35,8,7,20,dark);p(40,3,12,8,col);p(50,11,5,5,'#dfc38c')}
  else{p(23,19,4,3,'#f7dbb6');p(36,19,4,3,'#f7dbb6')}
 }else if(kind==='lizard'||kind==='frog'){
  const l=kind==='lizard';p(12,25,36,14,dark);p(15,24,31,12,l?'#658b55':'#628b4c');
  if(l){p(4,24,13,6,'#547b4a');p(44,20,10,12,'#7eaa63');p(48,22,3,3,dark)}
  else{p(17,18,10,13,'#8eb66b');p(38,18,10,13,'#8eb66b');p(20,20,3,4,'#e8e0ac');p(41,20,3,4,'#e8e0ac');p(22,21,2,2,dark);p(43,21,2,2,dark)}
  p(14+step,37,13,7,'#4c7446');p(36-step,37,13,7,'#4c7446');
 }else if(kind==='butterfly'){
  shape([[28,26],[11,9],[4,21],[18,33]],dark);shape([[31,26],[47,9],[56,21],[42,33]],dark);
  shape([[26,25],[11,13],[8,23],[21,30]],'#d59c4f');shape([[33,25],[45,13],[52,23],[41,30]],'#db9d4e');
  p(28,20,4,20,dark);p(16,20,4,4,'#f3dbab');p(42,20,4,4,'#f3dbab');
 }else if(kind==='squirrel'){
  p(5,8,22,29,dark);p(9,11,16,24,'#aa7950');p(17,13,5,9,'#ce9f71');
  p(19,28,30,18,dark);p(22,28,25,16,'#a67249');p(40,22,13,14,'#b58456');
  p(48,24,5,3,'#e1cfab');p(50,25,2,2,dark);p(26+step,43,8,5,'#70513d');p(40-step,43,8,5,'#70513d');
 }else if(kind==='duck'||kind==='bird'||kind==='chicken'){
  const duck=kind==='duck',bird=kind==='bird',col=duck?'#928778':bird?'#809b9c':'#dfcda7';
  p(12,28,37,17,dark);p(15,25,33,16,col);p(21,27,19,9,duck?'#c5aa92':'#e6d7b7');
  p(39,20,13,16,duck?'#648574':col);p(44,16,10,11,duck?'#5b8672':'#efe4c6');
  p(50,23,7,5,'#dca14c');p(48,21,2,2,dark);
  p(18+step,43,4,5,'#ac7e42');p(40-step,43,4,5,'#ac7e42');
 }else if(kind==='fish'){
  shape([[12,30],[3,18],[3,42]],'#667d84');
  shape([[13,28],[27,19],[45,23],[56,31],[45,40],[25,42]],dark);
  shape([[16,28],[27,22],[43,26],[51,31],[42,37],[26,39]],'#91aeb0');
  p(47,29,3,3,dark);
 }
 worldFaunaCache.set(key,c);if(worldFaunaCache.size>96)worldFaunaCache.delete(worldFaunaCache.keys().next().value);return c;
}

// V124 faithful illustrated fauna from the approved world concept sheet.
// These raster assets use the same nearest-neighbour rendering as Haigen.
// The original 22 pond frogs retain their iconic V65 jointed-leg animator.
const illustratedFaunaAtlas=new Image(),illustratedCompanionAtlas=new Image();
let illustratedFaunaReady=false,illustratedCompanionReady=false;
illustratedFaunaAtlas.onload=()=>{
 illustratedFaunaReady=illustratedFaunaAtlas.naturalWidth===384&&illustratedFaunaAtlas.naturalHeight===228;
 window.__v124FaunaAtlasReady=illustratedFaunaReady;
};
illustratedFaunaAtlas.onerror=()=>{illustratedFaunaReady=false;window.__v124FaunaAtlasReady=false};
illustratedFaunaAtlas.src='./assets/woodland-fauna-illustrated.png';
illustratedCompanionAtlas.onload=()=>{
 illustratedCompanionReady=illustratedCompanionAtlas.naturalWidth===256&&illustratedCompanionAtlas.naturalHeight===512;
 window.__v124CompanionAtlasReady=illustratedCompanionReady;
};
illustratedCompanionAtlas.onerror=()=>{illustratedCompanionReady=false;window.__v124CompanionAtlasReady=false};
illustratedCompanionAtlas.src='./assets/haigen-companions-v124.png?v=2';
const illustratedFaunaCells={
 frog:[0,0],butterfly:[1,0],squirrel:[2,0],bird:[3,0],
 duck:[0,1],fish:[1,1],wolf:[2,1],boar:[3,1],
 scorpion:[0,2],snake:[1,2],crab:[2,2],lizard:[3,2]
};

// Additional biome wildlife share the same illustrated 96x76 pixel grid.
// Includes animals without a counterpart on the original reference sheet.
const illustratedExtraFauna=new Image();
let illustratedExtraReady=false;
illustratedExtraFauna.onload=()=>{
 illustratedExtraReady=illustratedExtraFauna.naturalWidth===384&&illustratedExtraFauna.naturalHeight===304;
 window.__v124ExtraFaunaReady=illustratedExtraReady;
};
illustratedExtraFauna.onerror=()=>{illustratedExtraReady=false;window.__v124ExtraFaunaReady=false};
illustratedExtraFauna.src='./assets/regional-fauna-illustrated.png';
const extraFaunaCells={
 bison:[0,0],stag:[1,0],goat:[2,0],hare:[3,0],
 turtle:[0,1],rat:[1,1],otter:[2,1],gull:[3,1],
 raven:[0,2],heron:[1,2],watcher:[2,2],ashCreeper:[3,2],
 scuttleback:[0,3],chicken:[1,3],duckling:[2,3]
};
// V126: unified motion, palette and pixel density for every existing biome
// species, using the approved transparent animal atlases (no emoji stand-ins).
// Single approved creature art pipeline: 27 species, six walk/action frames.
// Sources are retained; no auto-generated emoji or placeholder sprites.
const wildlifeMotionSheet=new Image();
let wildlifeMotionReady=false;
wildlifeMotionSheet.onload=()=>{
 wildlifeMotionReady=wildlifeMotionSheet.naturalWidth===576; // Preserve the original sprite-sheet acceptance rule
 window.__wildlifeMotionReady=wildlifeMotionReady;
};
wildlifeMotionSheet.onerror=()=>{wildlifeMotionReady=false;window.__wildlifeMotionReady=false};
wildlifeMotionSheet.src='./assets/haigen-wildlife-motion.webp?v=131';
const motionSpecies='frog butterfly squirrel bird duck fish wolf boar scorpion snake crab lizard bison stag goat hare turtle rat otter gull raven heron watcher ashCreeper scuttleback chicken duckling'.split(' ');
const creatureFlying=new Set(['bird','butterfly','gull','raven','heron']);
const creatureHopping=new Set(['frog','hare','squirrel','rat','duckling']);
const creatureCrawling=new Set(['snake','scorpion','crab','lizard','turtle','otter','ashCreeper','scuttleback']);
const creatureLarge=new Set(['wolf','boar','bison','stag','goat']);
function creatureActivity(activity,moving){
 if(activity&&activity!=='auto')return activity;
 return moving?'walk':'idle';
}
function creatureFrameFor(kind,activity,moving,anim){
 // Source atlas has six movement poses; reuse these for physically meaningful
 // activity phases rather than inventing nonexistent directional art.
 const index=Math.abs(anim||0),clock=time+kind.length*173;
 if(activity==='rest'||activity==='sleep')return 0;
 if(activity==='alert'||activity==='watch')return Math.floor(clock/740)%2?1:0;
 if(activity==='forage'||activity==='search'||activity==='sniff')return [0,1,2,1][Math.floor(clock/490)%4];
 if(activity==='windup')return Math.floor(clock/170)%2?2:3;
 if(activity==='attack'||activity==='charge'||activity==='lunge')return 3+Math.floor(index/75)%3;
 if(activity==='hurt')return Math.floor(clock/125)%2?4:5;
 if(activity==='flee'||activity==='fly')return Math.floor(index/75)%6;
 if(moving)return Math.floor(index/(creatureHopping.has(kind)?108:creatureLarge.has(kind)?146:120))%6;
 return [0,0,1,0][Math.floor(clock/850)%4];
}
function drawUnifiedCreatureArt(sheet,cell,kind,x,y,dir,walking,anim,scale,sizeScale=1,activity='auto'){
 if(!sheet||!cell)return false;
 const action=creatureActivity(activity,walking);
 const size=sizeScale*Math.max(kind==='duckling'?.25:.62,Math.min(scale,1.5));
 const width=96*size,height=76*size;
 const pulse=Math.sin((anim||0)*.012),absolute=Math.abs(pulse);
 const hopping=creatureHopping.has(kind),crawling=creatureCrawling.has(kind);
 const flying=creatureFlying.has(kind),big=creatureLarge.has(kind);
 const active=walking||['attack','charge','lunge','flee','fly'].includes(action);
 const scared=action==='flee',striking=['attack','charge','lunge','windup'].includes(action);
 const hop=active?(hopping?absolute*(scared?9:7):big?absolute*2.4:crawling?absolute*.95:flying?absolute*6:absolute*1.8):0;
 const breathe=active?0:Math.sin(time*.002+kind.length*1.7)*.013;
 const lean=active?(crawling?pulse*.05:big?pulse*.018:flying?pulse*.07:pulse*.025):0;
 const squash=active?(hopping?.048:crawling?.018:.021)*pulse:breathe;
 const tilt=kind==='snake'&&active?pulse*.065:kind==='crab'&&active?pulse*.033:lean;
 const frame=creatureFrameFor(kind,action,active,anim);
 const row=motionSpecies.indexOf(kind);
 const motion=wildlifeMotionReady&&row>=0&&!flying; // Flying wildlife uses clean illustrated art, never walking motion-sheet frames.
 const src=motion?wildlifeMotionSheet:sheet;
 const ox=motion?frame*96:cell[0]*96,oy=motion?row*76:cell[1]*76;
 const facing=(dir==='up'||dir==='down'||dir==='left'||dir==='right')?dir:'right';
 const vertical=facing==='up'||facing==='down';
 const flip=facing==='left'?-1:1;
 const dip=action==='forage'||action==='search'||action==='sniff'?3+Math.sin(time*.005+kind.length)*2:0;
 const crouch=action==='windup'?5:action==='rest'||action==='sleep'?6:0;
 const spring=action==='attack'||action==='lunge'?-Math.abs(Math.sin((anim||0)*.026))*9:0;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(x,y+6,Math.max(5,width*(kind==='bird'||['gull','raven','heron'].includes(kind)?.15:.29))*(1-hop*.009),kind==='bird'||['gull','raven','heron'].includes(kind)?2:4,'#203b3454');
 ctx.translate(Math.round(x),Math.round(y+6-hop+dip+crouch+spring));
 ctx.scale(flip*(vertical?.89:1),vertical?.96:1);
 ctx.rotate(tilt+(facing==='up'?-0.025:facing==='down'?.025:0));
 ctx.scale(1+squash,(action==='sleep'?.84:1)-squash*.65);
 ctx.drawImage(src,ox,oy,96,76,Math.round(-width/2),Math.round(-height),width,height);
 ctx.restore();
 // Keep danger readable without changing collision, attacks or saved wildlife.
 if(action==='windup'||action==='attack'||action==='charge'||action==='lunge'){
  ctx.save();ctx.strokeStyle='#edb46dbb';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(x,y-height*.77,Math.max(9,width*.27),Math.PI*1.05,Math.PI*1.95);ctx.stroke();ctx.restore();
 }
 if(action==='forage'||action==='search'){
  ctx.save();ctx.fillStyle='#d3ad7b88';ctx.fillRect(x-3,y-1,3,2);ctx.fillRect(x+6,y+1,2,2);ctx.restore();
 }
 window.__v126LastCreature={kind,dir:facing,walking,pose:frame,activity:action,
  hop,tilt,scale:size,flying,crawling,jumping:hopping,big,illustrated:motion};
 window.__v124LastFauna={kind,dir:facing,moving:walking,scale:size,extra:sheet===illustratedExtraFauna};
 return true;
}
window.__creatureSprites=()=>({
 species:motionSpecies.slice(),count:motionSpecies.length,
 motionReady:wildlifeMotionReady,motionSheetHeight:wildlifeMotionSheet.naturalHeight,source:'haigen-wildlife-motion.webp',
 posesPerSpecies:6,activities:['idle','walk','forage','rest','watch','flee','windup','attack','hurt','fly'],
 lastFrame:window.__v126LastCreature||null
});
function drawIllustratedExtraFauna(kind,x,y,dir='right',walking=false,anim=0,scale=1,activity='auto'){
 const cell=extraFaunaCells[kind];if(!illustratedExtraReady||!cell)return false;
 const large=['bison','stag','goat'].includes(kind);
 const factor=large?1.1:kind==='hare'?.85:kind==='rat'?.75:kind==='chicken'?.52:kind==='duckling'?.77:.95;
 return drawUnifiedCreatureArt(illustratedExtraFauna,cell,kind,x,y,dir,walking,anim,
  Math.max(kind==='duckling'?.25:.62,Math.min(1.5,scale)),factor,activity);
}

const illustratedFaunaSizes={
 butterfly:.73,squirrel:.78,bird:.63,duck:.78,fish:.83,
 wolf:.94,boar:.94,scorpion:.83,snake:.89,crab:.82,lizard:.84
};
function drawIllustratedFauna(kind,x,y,dir='right',walking=false,anim=0,scale=1,activity='auto'){
 if(kind==='frog'||!illustratedFaunaReady)return false;
 const cell=illustratedFaunaCells[kind];if(!cell)return false;
 return drawUnifiedCreatureArt(illustratedFaunaAtlas,cell,kind,x,y,dir,walking,anim,
  Math.max(.62,Math.min(scale,1.5)),illustratedFaunaSizes[kind]||.9,activity);
}
// Dylan's ears, feet and hop, and Skölli's alert ears, tail and trot
// use independent, 4-direction/4-frame character atlases.

/* V125: exact approved Dylan ginger/cream/black-spotted sprite sheet.
 * Original companion AI, locations, collision and saves stay untouched.
 * Source: 4x5 transparent 96px cells cut from approved 1448x1086 image.
 * Frame layout: row 0 turnaround [front,right,back,left]; row 1 right hop;
 * row 2 back hop; row 3 front hop; row 4 [sleep,alert,bounce].
 */
const approvedDylanAtlas=new Image();
let approvedDylanReady=false;
approvedDylanAtlas.onload=()=>{
 approvedDylanReady=approvedDylanAtlas.naturalWidth===384&&approvedDylanAtlas.naturalHeight===480;
 window.__v125DylanReady=approvedDylanReady;
};
approvedDylanAtlas.onerror=()=>{approvedDylanReady=false;window.__v125DylanReady=false};
approvedDylanAtlas.src='./assets/dylan-rabbit-approved-v125.png?v=1';
// V395 adult Dylan atlas. Exact 8x8 grid: 192x128 per frame.
const adultDylanAtlas=new Image();let adultDylanReady=false;
adultDylanAtlas.onload=()=>{adultDylanReady=adultDylanAtlas.naturalWidth===1536&&adultDylanAtlas.naturalHeight===1024};
adultDylanAtlas.src='./assets/dylan_adult_rabbit_8x8_transparent.png?v=395';
function drawApprovedDylan(x,y,actor){
 if(!adultDylanReady){
  if(!approvedDylanReady)return false;
  // Keep the original approved rabbit visible if the new asset fails to load.
  const m=actor||playerMotion,anim=m.anim||0;
  const row=1,col=Math.floor(anim/125)%4;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(approvedDylanAtlas,col*96,row*96,96,96,Math.round(x-38),Math.round(y-73),77,82);
  ctx.restore();return true;
 }
 const m=actor||playerMotion,dir=m.dir||'down',moving=!!m.moving;
 const anim=m.anim||0,mode=actor?.mode||'wandering';
 const resting=['resting','sleeping'].includes(mode);
 const foraging=['foraging','searching','delivering','collecting'].includes(mode);
 const alert=['alert','watching','notifying'].includes(mode);
 const jumping=mode==='pouncing'||(moving&&Math.abs(m.vx||0)+Math.abs(m.vy||0)>1.5);
 let row=0,col=0;
 if(resting){row=7;col=Math.floor(anim/360)%5}
 else if(foraging){row=2;col=Math.floor(anim/210)%8}
 else if(alert){row=0;col=Math.floor(anim/440)%8}
 else if(jumping){row=5;col=Math.floor(anim/95)%8}
 else if(moving){row=3;col=Math.floor(anim/120)%8}
 else if(dir==='up'){row=6;col=2+Math.floor(anim/360)%4}
 else {row=0;col=Math.floor(anim/440)%8}
 const reflect=dir==='left';
 const bounce=moving?Math.abs(Math.sin(anim*.0125))*3:0;
 const width=78,height=66,drawX=Math.round(x-width/2),drawY=Math.round(y-height+5-bounce);
 ctx.save();ctx.imageSmoothingEnabled=false;
 nordicContactShadow(x,y+6,20,4);
 if(reflect){ctx.translate(drawX+width,0);ctx.scale(-1,1);ctx.drawImage(adultDylanAtlas,col*192,row*128,192,128,0,drawY,width,height)}
 else ctx.drawImage(adultDylanAtlas,col*192,row*128,192,128,drawX,drawY,width,height);
 ctx.restore();
 window.__v125DylanLastFrame={dir,moving,row,col,reflect,mode,width,height,adult:true};
 return true;
}
window.__v125DylanStatus=()=>({loaded:approvedDylanReady,
 sourceWidth:approvedDylanAtlas.naturalWidth,sourceHeight:approvedDylanAtlas.naturalHeight,
 lastFrame:window.__v125DylanLastFrame||null});

// Approved adult Skölli atlas. Each frame shares a paw baseline.
const skolliAtlas=new Image();
let skolliAtlasReady=false;
skolliAtlas.onload=()=>{
 skolliAtlasReady=skolliAtlas.naturalWidth===1344&&skolliAtlas.naturalHeight===1056;
 window.__v126SkolliReady=skolliAtlasReady;
};
skolliAtlas.onerror=()=>{skolliAtlasReady=false;window.__v126SkolliReady=false};
window.__approvedSkolliAsset='skolli-adult-approved.webp';
skolliAtlas.src='./assets/'+window.__approvedSkolliAsset;
function drawApprovedSkolli(x,y,actor){
 if(!skolliAtlasReady)return false;
 const m=actor||playerMotion,dir=m.dir||'down',moving=!!m.moving;
 const mode=m.mode||'exploring',anim=m.anim||0;
 const rest=['resting','sleeping','healing'].includes(mode);
 const alert=['watching','alert','guarding'].includes(mode);
 const pounce=mode==='pouncing';
 const run=moving&&['chasing','defending','called'].includes(mode);
 const side=dir==='left'||dir==='right';
 let row={right:0,left:1,down:2,up:3}[dir]??2;
 let col=moving?Math.floor(anim/(run?95:138))%4:0;
 if(pounce){row=5;col=0}
 else if(rest){row=5;col=mode==='sleeping'||(mode==='resting'&&nightStrength()>.5)?3:2}
 else if(alert&&!moving){row=5;col=1}
 else if(run&&side){row=4}
 const flip=row>=4&&(dir==='left'||(!side&&m.facing<0));
 const leap=pounce?Math.sin(Math.max(0,Math.min(1,1-(m.t||0)/650))*Math.PI)*15:0;
 ctx.save();
 ctx.imageSmoothingEnabled=false;
 nordicContactShadow(x+1,y+6,side||row>=4?30:16,7);
 ctx.translate(Math.round(x),Math.round(y+6-leap));
 ctx.scale(flip?-1:1,1);
 // Wolf-sized adult Skölli, same source atlas, frame mapping and paw baseline.
 ctx.drawImage(skolliAtlas,col*336,row*176,336,176,-74,-76,148,78);
 ctx.restore();
 window.__v126SkolliLastFrame={dir,mode,row,col,moving,rest,alert,pounce};
 return true;
}
window.__v126SkolliStatus=()=>({
 asset:window.__approvedSkolliAsset,loaded:skolliAtlasReady,width:skolliAtlas.naturalWidth,height:skolliAtlas.naturalHeight,
 lastFrame:window.__v126SkolliLastFrame||null
});

function drawIllustratedCompanion(x,y,type,actor){
 if(type==='rabbit'&&drawApprovedDylan(x,y,actor))return true;
 if(type==='fox'&&drawApprovedSkolli(x,y,actor))return true;
 if(!illustratedCompanionReady)return false;
 if(type!=='rabbit'&&type!=='fox')return false;
 const m=actor||playerMotion,dir=m.dir||'down',moving=!!m.moving;
 const row=dir==='up'?1:dir==='right'?2:dir==='left'?3:0;
 const frame=moving?Math.floor((m.anim||0)/(type==='rabbit'?120:145))%4:0;
 const bounce=moving?(type==='rabbit'?Math.abs(Math.sin((m.anim||0)*.012))*8:Math.abs(Math.sin((m.anim||0)*.01))*3):0;
 const leap=actor?.mode==='pouncing'?Math.sin(Math.max(0,Math.min(1,1-actor.t/650))*Math.PI)*19:0;
 const width=type==='rabbit'?76:82,height=type==='rabbit'?76:82;
 const sx=frame*64,sy=((type==='fox'?4:0)+row)*64;
 const drawY=Math.round(y-height+8-bounce-leap);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(x+1,y+7,type==='rabbit'?22:25,5,'#203b3261');
 if(actor?.mode==='resting'){
  ctx.translate(x,y);ctx.scale(1,.85);ctx.translate(-x,-y);
 }
 ctx.drawImage(illustratedCompanionAtlas,sx,sy,64,64,Math.round(x-width/2),drawY,width,height);
 ctx.restore();
 window.__v124LastCompanion={type,dir,frame,bounce,moving};
 return true;
}

function worldFaunaDraw(kind,x,y,dir='right',walking=false,anim=0,scale=1,activity='auto'){
 if(kind==='fox'&&drawIllustratedCompanion(x,y,'fox',{dir,moving:walking,anim,mode:activity==='flee'?'chasing':activity==='rest'?'resting':activity==='forage'?'foraging':activity==='alert'?'alert':activity==='attack'?'pouncing':'exploring'}))return true;
 if(drawIllustratedFauna(kind,x,y,dir,walking,anim,scale,activity))return true;
 if(drawIllustratedExtraFauna(kind,x,y,dir,walking,anim,scale,activity))return true;
 const frame=walking?1+Math.floor(anim/150)%2:0,sprite=worldFauna(kind,frame);
 const w=sprite.width*scale,h=sprite.height*scale;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(x,y+5,w*.37,5,'#24433a59');
 const sx=Math.round(x-w/2),sy=Math.round(y-h+7);
 if(dir==='left'){ctx.translate(sx+w,0);ctx.scale(-1,1);ctx.drawImage(sprite,0,sy,w,h)}
 else ctx.drawImage(sprite,sx,sy,w,h);
 ctx.restore();return true;
}
function rbDrawCreature(kind,x,y,dir='right',moving=false,anim=0,scale=2){
 if(rbEnabled){worldFaunaDraw(kind,x,y,dir,moving,anim,Math.min(1.4,scale*.7));return}
 const frame=moving?1+Math.floor((anim||0)/160)%2:0;
 const sprite=rbCreatureSprite(kind,dir,frame);
 const w=sprite.width*scale,h=sprite.height*scale;
 const sx=Math.round(x-w/2),sy=Math.round(y-h+8);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(x,y+6,Math.max(11,w*.39),4,'#223e355b');
 if(dir==='left'){ctx.translate(sx+w,0);ctx.scale(-1,1);ctx.drawImage(sprite,0,sy,w,h)}
 else ctx.drawImage(sprite,sx,sy,w,h);
 ctx.restore();
}

// V379 Greyfang-only atlas: 4 facings × 8 intentional poses, transparent SVG cells.
const greyfangAtlas=new Image();
let greyfangAtlasReady=false;
greyfangAtlas.onload=()=>{
 greyfangAtlasReady=greyfangAtlas.naturalWidth===840&&greyfangAtlas.naturalHeight===420;
 window.__greyfangAtlasReady=greyfangAtlasReady;
};
greyfangAtlas.onerror=()=>{greyfangAtlasReady=false;window.__greyfangAtlasReady=false};
greyfangAtlas.src='./assets/greyfang_approved_original_atlas.png?v=381';
function drawGreyfangAtlas(b){
 if(!greyfangAtlasReady)return false;
 const dir=b.dir||'right',row=({right:0,left:1,down:2,up:3})[dir]??0;
 const run=b.mode==='chasingRabbit'||b.mode==='charging';
 const walk=b.mode==='patrol'||b.mode==='retreating';
 const alert=b.mode==='watching'||b.mode==='confronting'||b.windupMs>0;
 const lunge=b.lungeMs>0;
 // Approved original PNG: 8 columns x 4 rows, 105 x 105 px per cell.
 const col=run?3+Math.floor(b.anim/115)%4:walk?Math.floor(b.anim/195)%8:lunge?4:alert?0:0;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(b.x,b.y+5,36,6,'#203b3255');
 ctx.drawImage(greyfangAtlas,col*105,row*105,105,105,Math.round(b.x-54),Math.round(b.y-99),108,108);
 ctx.restore();
 window.__greyfangAtlasFrame={dir,row,col,mode:b.mode,chasingDylan:b.mode==='chasingRabbit',loaded:true};
 return true;
}
window.__greyfangAtlasStatus=()=>({ready:greyfangAtlasReady,source:'greyfang_approved_original_atlas.png',directions:4,poses:8,totalFrames:32,lastFrame:window.__greyfangAtlasFrame||null});

function drawBeast(b){
 if(b.kind==='wolf'&&b.name==='Greyfang'&&drawGreyfangAtlas(b)){
  ctx.save();ctx.textAlign='center';ctx.font='bold 12px system-ui';ctx.fillStyle='#fff0ce';
  ctx.fillText(b.name,b.x,b.y-98);
  if(b.windupMs>0||b.mode==='confronting')ctx.fillText('!',b.x,b.y-114);
  if(animalHp(b)<(wildlifeHealth[b.kind]||7)){
   ctx.fillStyle='#263b33';ctx.fillRect(b.x-27,b.y-112,54,7);
   ctx.fillStyle='#de9774';ctx.fillRect(b.x-26,b.y-111,52*animalHp(b)/(wildlifeHealth[b.kind]||7),5);
  }
  ctx.restore();return;
 }

 if(illustratedFaunaReady&&['wolf','boar'].includes(b.kind)){
  const moving=['patrol','retreating','confronting','charging'].includes(b.mode);
  drawIllustratedFauna(b.kind,b.x,b.y,b.dir||'right',moving,b.anim,1.4,b.windupMs>0?'windup':b.mode==='charging'?'charge':b.mode==='confronting'?'alert':b.mode==='retreating'?'flee':b.mode==='rooting'?'forage':b.mode==='patrol'?'walk':'rest');
  // Keep the old damage and alert readouts without returning to generic art.
  ctx.save();ctx.textAlign='center';ctx.font='bold 12px system-ui';ctx.fillStyle='#fff0ce';
  ctx.fillText(b.name,b.x,b.y-90);
  if(b.windupMs>0||b.mode==='confronting')ctx.fillText('!',b.x,b.y-106);
  if(animalHp(b)<(wildlifeHealth[b.kind]||7)){
   ctx.fillStyle='#263b33';ctx.fillRect(b.x-27,b.y-104,54,7);
   ctx.fillStyle='#de9774';ctx.fillRect(b.x-26,b.y-103,52*animalHp(b)/(wildlifeHealth[b.kind]||7),5);
  }
  ctx.restore();return;
 }
 if(rbEnabled&&rbWoodland(b.x,b.y)&&(b.kind==='wolf'||b.kind==='boar')){
  const moving=['patrol','retreating','confronting','charging'].includes(b.mode);
  rbDrawCreature(b.kind,b.x,b.y,b.dir||'right',moving,b.anim,2.15);return;
 }
 // Shared directional animal silhouettes: torso, head and eye point the same way.
 const moving=b.mode==='patrol'||b.mode==='retreating'||b.mode==='confronting'||b.mode==='charging';
 const stride=moving?Math.sin(b.anim*.011)*5:0;
 const direction=b.dir||'right',back=direction==='up',front=direction==='down',side=!back&&!front;
 ctx.save();ctx.translate(b.x,b.y);
 if(direction==='left')ctx.scale(-1,1);
 ellipse(0,14,39,10,'#183b2e66');
 if(b.kind==='wolf'){
  const fur='#81898c',dark='#535e64',light='#cad0c7';
  // Strong chest, long muzzle, pointed ears, and a high brush tail.
  if(side){
   ctx.save();ctx.translate(-31,-15);ctx.rotate(Math.sin(b.anim*.005)*.12);
   ellipse(-7,-5,24,10,dark);ellipse(-23,-9,10,7,fur);ctx.restore();
   for(const x of [-19,18]){ellipse(x+stride*(x<0?1:-1),5,8,15,dark);ellipse(x+stride*(x<0?1:-1),16,9,4,'#43484b')}
   ellipse(0,-17,36,21,fur);ellipse(10,-23,24,15,'#a3aaa6');
   ellipse(21,-29,20,18,fur);
   poly([[10,-41],[13,-62],[24,-44]],dark);poly([[27,-42],[39,-60],[41,-33]],dark);
   poly([[17,-42],[17,-54],[23,-43]],'#b7a9a7');
   ellipse(37,-22,17,8,light);ellipse(47,-21,5,3,'#30383b');
   ellipse(29,-34,4.5,5,'#e7d99d');ellipse(31,-34,2.5,3,'#26333a');
   ctx.strokeStyle='#51545a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(23,-41);ctx.lineTo(33,-40);ctx.stroke();
   // Ruff tips break up the round chest.
   for(let i=0;i<3;i++)poly([[3+i*6,-34],[13+i*5,-24],[7+i*5,-14]],'#bdc1b9');
  }else{
   ellipse(0,-8,22,23,fur);ellipse(0,-15,12,19,light);
   for(const x of [-13,13]){ellipse(x,7+stride*(x<0?1:-1),9,13,dark);ellipse(x,16,9,4,'#41494b')}
   poly([[-22,-39],[-18,-64],[-4,-42]],dark);poly([[5,-42],[19,-64],[23,-39]],dark);
   ellipse(0,-32,24,20,fur);
   if(back){ellipse(0,-33,14,15,'#6b7375')}
   else{
    ellipse(0,-22,17,13,light);
    for(const x of [-10,10]){ellipse(x,-36,4.3,4.8,'#e6d99b');ellipse(x,-35,2.4,3.1,'#29363b')}
    ellipse(0,-18,5,3,'#30383b');
    ctx.strokeStyle='#687075';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-16,-44);ctx.lineTo(-5,-41);ctx.moveTo(5,-41);ctx.lineTo(16,-44);ctx.stroke();
   }
  }
 }else{
  // Bristleback: low, weighty boar with a proper snout, tusks and ruffled mane.
  if(side){
   ellipse(-25,1,15,13,'#533c34');
   for(const x of [-19,17]){ellipse(x+stride*(x<0?1:-1),7,10,12,'#4e382d');ellipse(x,17,10,4,'#372c29')}
   ellipse(0,-13,39,26,'#79543d');ellipse(-7,-22,27,14,'#926846');
   for(let i=0;i<10;i++)poly([[-30+i*6,-31],[-27+i*6,-42-(i%3)*5],[-21+i*6,-32]],'#5a4034');
   ellipse(25,-22,24,20,'#916447');
   poly([[12,-34],[7,-54],[30,-38]],'#6a4533');
   ellipse(40,-12,17,13,'#b88c75');
   ellipse(51,-11,3.4,4.5,'#67493e');ellipse(45,-11,3.4,4.5,'#67493e');
   ellipse(29,-29,4.5,4.5,'#f8e0aa');ellipse(30,-29,2.3,2.8,'#2c2827');
   poly([[26,-8],[30,3],[37,-10]],'#f3e5c9');
  }else{
   for(const x of [-17,17]){ellipse(x,9+stride*(x<0?1:-1),10,12,'#533c34');ellipse(x,17,10,4,'#372c29')}
   ellipse(0,-14,35,28,'#79543d');
   for(let i=0;i<8;i++)poly([[-29+i*8,-32],[-24+i*8,-44-(i%2)*5],[-20+i*8,-31]],'#5d4033');
   poly([[-25,-32],[-29,-51],[-8,-39]],'#634532');poly([[9,-39],[29,-51],[25,-32]],'#634532');
   ellipse(0,-24,27,21,'#936649');
   if(back){ellipse(0,-24,19,15,'#825b43')}
   else{
    ellipse(0,-11,19,12,'#b58b76');ellipse(-8,-12,4,5,'#67493e');ellipse(8,-12,4,5,'#67493e');
    ellipse(-16,-30,4,4,'#f4debc');ellipse(16,-30,4,4,'#f4debc');
    ellipse(-15,-30,2.3,2.5,'#302a29');ellipse(15,-30,2.3,2.5,'#302a29');
    poly([[-19,-11],[-23,0],[-11,-12]],'#f3e5c9');poly([[19,-11],[23,0],[11,-12]],'#f3e5c9');
   }
  }
 }
 ctx.font='bold 13px system-ui';ctx.fillStyle='#fce7c3';ctx.textAlign='center';ctx.fillText(b.name,0,-74);
 if(b.mode==='confronting'||b.windupMs>0){ctx.font='20px system-ui';ctx.fillText('!',0,-94)}
 if(animalHp(b)<(wildlifeHealth[b.kind]||7)){
  ctx.fillStyle='#273431';ctx.fillRect(-29,-91,58,8);
  ctx.fillStyle='#df977b';ctx.fillRect(-28,-90,56*animalHp(b)/(wildlifeHealth[b.kind]||7),6);
 }
 ctx.restore();
}
let keys={},joy={x:0,y:0},last=performance.now(),cam={x:state.x,y:state.y},look={x:0,y:0},time=0,toastTimer=0,particles=[];const near=(o,r=95)=>dist(state,o)<r;function uiPanelOpen(){return !!document.querySelector('.mobile-menu[open]')||$('overlay').classList.contains('open')||!!document.querySelector('#v127Settings.open')}
function silenceWorldToast(){const toast=$('toast');toast.classList.remove('show');clearTimeout(toastTimer)}
function notify(s){
 const toast=$('toast');toast.textContent=s;clearTimeout(toastTimer);
 if(uiPanelOpen()){toast.classList.remove('show');return}
 toast.classList.add('show');
 toastTimer=setTimeout(()=>toast.classList.remove('show'),3000);
}function memory(s){if(!state.memories.includes(s)){state.memories.unshift(s);state.memories=state.memories.slice(0,80);notify('📖 '+s)}}const toolSlots=[{id:'hands',icon:'✋',name:'Hands'},{id:'hammer',icon:'🔨',name:'Hammer'},{id:'axe',icon:'🪓',name:'Axe'},{id:'torch',icon:'🔦',name:'Torch'},{id:'shovel',icon:'🥄',name:'Shovel'},{id:'pickaxe',icon:'⛏️',name:'Pickaxe'},{id:'rod',icon:'🎣',name:'Rod'},{id:'net',icon:'🦋',name:'Net'}];function availableTools(){return toolSlots.filter(t=>t.id==='hands'||(t.id==='hammer'?workshopPlan().hammer:t.id==='rod'?state.fishingRod:state.tools[t.id]>0))}function equipTool(id){if(!availableTools().some(t=>t.id===id))return;state.equipped=id;renderHotbar();save()}function cycleTool(direction){const list=availableTools();const i=list.findIndex(t=>t.id===state.equipped);equipTool(list[(i+direction+list.length)%list.length].id)}function renderHotbar(){const bar=$('hotbar');if(!bar)return;bar.innerHTML=toolSlots.map((t,i)=>{const owned=t.id==='hands'||(t.id==='hammer'?workshopPlan().hammer:t.id==='rod'?state.fishingRod:state.tools[t.id]>0);return `<button class="slot ${state.equipped===t.id?'selected':''}" data-equip="${t.id}" ${owned?'':'disabled'} aria-label="Equip ${t.name}"><span class="rpg-index">${i+1}</span>${window.__v127ToolIcon?window.__v127ToolIcon(t.id):t.icon}<small>${t.name}</small></button>`}).join('');bar.querySelectorAll('[data-equip]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();equipTool(b.dataset.equip)});b.addEventListener('click',()=>equipTool(b.dataset.equip))})}let shoulderLeft=false,shoulderRight=false;function checkShoulders(){const p=navigator.getGamepads&&Array.from(navigator.getGamepads()||[]).find(p=>p&&p.connected);const left=!!(p&&p.buttons&&p.buttons[4]&&p.buttons[4].pressed),right=!!(p&&p.buttons&&p.buttons[5]&&p.buttons[5].pressed);if(left&&!shoulderLeft)cycleTool(-1);if(right&&!shoulderRight)cycleTool(1);shoulderLeft=left;shoulderRight=right}
function beginSkiffCrossing(){
 if(skiffDeparture||!state.skiffBerth||!Number.isFinite(state.x)||!Number.isFinite(state.y))return false;
 skiffDeparture={x:state.x,y:state.y};
 state.skiffAtSea=true;
 return true;
}
// Teleports leave the boat at the shore where Haigen last boarded.
function leaveSkiffBehind(){
 delete state.skiffAtSea;
 skiffDeparture=null;
}
function finishSkiffCrossing(berth,landing){
 if(!skiffDeparture||!landing||(berth!=='saltwick'&&berth!=='island')||
    !Number.isFinite(landing.x)||!Number.isFinite(landing.y))return false;
 state.x=landing.x;
 state.y=landing.y;
 state.skiffBerth=berth;
 leaveSkiffBehind();
 save();
 return true;
}
function save(){
 if(stumpPositionReady)saveTrollPosition();
 state.lastSavedAt=Date.now();
 // A crossing can be interrupted by iPad Safari at any frame. Save both travellers at the departure shore.
 let snapshot=state;
 if(state.raftAfloat){const r=raftEnds();if(r.ready){const berth=state.raftBerth==='island'?'island':'shore';const p=berth==='island'?r.b:r.a;snapshot={...state,x:p.x,y:p.y,raftBerth:berth,raftAfloat:false};}else snapshot={...state,raftAfloat:false}}
 if(skiffDeparture){
  snapshot={...state,...skiffDeparture};
  delete snapshot.skiffAtSea;
 }
 if(window.__haigenSaveWriteBlocked)return;
 try{localStorage.setItem('wandererV127PreviewSave',JSON.stringify(snapshot));window.__haigenLastSaveError=null}catch(e){window.__haigenLastSaveError=String(e&&e.message||e)}
}
setInterval(save,5000);addEventListener('pagehide',save);
// Haigen's autonomous routines are local, bounded and require no server.
const regrowMs={bush:45000,flower:70000,mushroom:55000,tree:48*60*60000,rock:35*60000};const flowerKinds=[{name:'Sunpetal',icon:'🌼',color:'#f4d45a',use:'Healing salves'},{name:'Moonbell',icon:'🪻',color:'#a6a1f7',use:'Night-time remedies'},{name:'Emberbloom',icon:'🌺',color:'#ef7358',use:'Warmth and dyes'},{name:'Frostleaf',icon:'❄️',color:'#a9e6ef',use:'Cooling medicine'},{name:'Honeyheart',icon:'🌸',color:'#f6a9c6',use:'Sweet teas'},{name:'Starwort',icon:'✨',color:'#f8f1b0',use:'Rare restorative potions'}];function flowerKind(o){return flowerKinds[Math.floor(seeded(o.id*9+17)*flowerKinds.length)]}function gatherFlower(o){const f=flowerKind(o);state.herbs[f.name]=(state.herbs[f.name]||0)+1;state.flowerFinds++;mindEvent('gather',f.name);notify(f.icon+' '+f.name+' collected! '+f.use);if(!state.discoveries.includes(f.name)){state.discoveries.push(f.name);memory('Haigen discovered '+f.name+', a flower used for '+f.use.toLowerCase()+'.')}}// A berry harvest takes only fruit: the living bush stays visible between harvests.
// Existing saves that removed the whole bush are migrated by regenerate().
function berryReady(o){const at=Number(state.harvestedAt[o.id])||0;return !at||Date.now()-at>=regrowMs.bush}
function pickBerries(o){
 if(!berryReady(o)){notify('🫐 This bush needs time to grow more berries.');return false}
 state.harvestedAt[o.id]=Date.now();
 state.removed=state.removed.filter(id=>id!==o.id);
 gatheringPose();state.berries+=3;mindEvent('gather','berries');soundEffect('gather');notify('🫐 Picked 3 berries! The bush stays growing.');
 return true;
}
// Forest-floor mushroom clusters are no longer just decorative.
// Woodland mushrooms have two discoverable varieties, with distinctive caps.
function medicinalMushroom(o){const key=o.id!==undefined?o.id:o.seed+87000;return seeded(key*41+27)<.28}
function gatherMushroom(o){
 gatheringPose();mindEvent('gather','mushroom');
 if(medicinalMushroom(o)){
  state.medicinalMushrooms+=1;notify('🩵 Found a medicinal mushroom! Save it for antidotes.');
 }else{
  state.mushrooms+=2;notify('🍄 Picked 2 edible mushrooms for cooking.');
 }
}
function woodlandFungiReady(o){const at=Number(state.harvestedAt['fungi:'+o.seed])||0;return !at||Date.now()-at>=regrowMs.mushroom}
function pickWoodlandFungi(o){
 if(!woodlandFungiReady(o))return false;
 state.harvestedAt['fungi:'+o.seed]=Date.now();
 gatherMushroom(o);soundEffect('gather');
 return true;
}
// Physical mining: only pickaxe impacts create collectable small stone. Legacy
// stone in saved inventories remains untouched. Loot survives save/reload.
function breakBoulder(o){
 if(!o||o.type!=='rock'||state.removed.includes(o.id))return false;
 if(!state.tools.pickaxe)return false;
 const hits=(Number(state.boulderHits[o.id])||0)+1;
 state.boulderHits[o.id]=hits;
 startToolSwing('pickaxe');soundEffect('metal',o);
 const required=3+(Math.abs(o.id)%3);
 if(hits<required){if(!state.autonomy)notify('⛏️ Boulder cracked: '+hits+'/'+required+' strikes.');save();return true}
 delete state.boulderHits[o.id];
 state.removed.push(o.id);state.harvestedAt[o.id]=Date.now();
 const count=3+(Math.abs(o.id)%4);
 for(let i=0;i<count;i++){
  const a=i*2.399+o.id*0.17;
  const r=26+i%3*14;
  const px=clamp(o.x+Math.cos(a)*r,WORLD_MIN+55,WORLD-55),py=clamp(o.y+Math.sin(a)*r,WORLD_MIN+55,WORLD-55);
  state.stoneDrops.push({id:'boulder-'+o.id+'-'+Date.now()+'-'+i,x:px,y:py,amount:1,source:o.id});
 }
 mindEvent('gather','mining');state.stoneDrops=state.stoneDrops.slice(-300);
 if(!state.autonomy)notify('💥 Boulder shattered! Collect '+count+' small rock pieces with X.');
 else think('I broke the boulder! Now to gather the pieces.',3800,true);
 save();return true;
}
function collectStonePiece(o){
 if(!o)return false;
 const i=state.stoneDrops.findIndex(d=>d.id===o.id);
 if(i<0)return false;
 gatheringPose();const piece=state.stoneDrops[i];state.stone+=Math.max(1,Number(piece.amount)||1);
 state.stoneDrops.splice(i,1);
 if(!state.autonomy)notify('🪨 Collected a small stone piece.');
 save();return true;
}
function drawStonePiece(o){
 ctx.save();ctx.translate(o.x,o.y);ctx.imageSmoothingEnabled=false;
 ellipse(0,3,15,5,'#1b303356');
 if(typeof worldSprite==='function'&&worldSprite('stonePiece',0,0,28,21)){ctx.restore();return}
 ctx.fillStyle='#49565b';ctx.fillRect(-12,-9,23,12);
 ctx.fillStyle='#86918a';ctx.fillRect(-9,-12,18,10);
 ctx.fillStyle='#b9bba7';ctx.fillRect(-6,-12,10,3);
 ctx.fillStyle='#5a6868';ctx.fillRect(4,-3,7,5);
 ctx.restore();
}
function harvest(o){if(o.type==='rock')return false;if(o.type==='bush')return pickBerries(o);if(!state.removed.includes(o.id))state.removed.push(o.id);state.harvestedAt[o.id]=Date.now();return true}function regenerate(){const now=Date.now();state.removed=state.removed.filter(id=>{const o=objects.find(x=>x.id===id)||(typeof worldEditorData!=='undefined'?worldEditorData.placed.find(x=>x.id===id):null);if(!o)return false;if(o.type==='bush')return false;if(campsiteProtected(o))return true;const delay=regrowMs[o.type];if(!delay)return true;const taken=Number(state.harvestedAt[id])||0;if(!taken)return false;if(now-taken>=delay){delete state.harvestedAt[id];return false}return true})}
const autoThought=()=>state.food<2&&state.berries<3?'We need berries for food.':state.wood<3?'We should collect wood for our camp.':state.stone<2?'I think we need more stone.':!state.structures.some(s=>s.kind==='campfire')?'I have an idea: let us build a campfire together!':'I want to explore the woods with Dylan and Skölli.';

const autoIgnore=new Map();
const autoTarget=(requested=mindChooseResource())=>{
 const nearby=[];
 for(const o of objects){
  if(o.type!==requested||campsiteProtected(o)||!flowerHasHabitat(o)||state.removed.includes(o.id))continue;
  if(requested==='bush'&&!berryReady(o))continue;
  if(requested==='tree'&&state.wood>=woodCarryLimit)continue;
  if((autoIgnore.get(o.id)||0)>Date.now())continue;
  const d=dist(o,state);if(d<1900)nearby.push({o,d});
 }
 nearby.sort((a,b)=>a.d-b.d);
 // Avoid the old O(all resources × all animals) scan on iPad.
 const candidates=nearby.slice(0,65);
 candidates.sort((a,b)=>mindTargetScore(a.o)-mindTargetScore(b.o));
 return candidates[0]?.o||null;
};
let autoDestination=null,autoCooldown=0,autoWanderAngle=0,autoPause=0,autoBubble='Hmm... what shall I do?',autoBubbleTimer=0;
state.playerInstruction=state.playerInstruction&&typeof state.playerInstruction==='object'&&state.playerInstruction.type==='story'?state.playerInstruction:null;

// V108: persistent, local character-mind simulation, without a remote AI or changed save key.
const mSaved=state.mind&&typeof state.mind==='object'&&!Array.isArray(state.mind)?state.mind:{};
const haigenMind=Object.assign({curiosity:65,courage:50,trust:35,actions:0,autonomyTime:0,controlSwitches:0,storyStage:0,progressMs:0,visited:[],notes:[],lastGoal:'',lastThought:'',lastIdea:'',nextIdeaMs:0},mSaved);
for(const k of ['curiosity','courage','trust'])haigenMind[k]=clamp(Number(haigenMind[k])||50,0,100);
for(const k of ['actions','autonomyTime','controlSwitches','progressMs','nextIdeaMs'])haigenMind[k]=Math.max(0,Number(haigenMind[k])||0);
haigenMind.storyStage=clamp(Number(haigenMind.storyStage)||0,0,3);
haigenMind.visited=Array.isArray(haigenMind.visited)?[...new Set(haigenMind.visited.filter(v=>typeof v==='string'))].slice(0,7):[];
haigenMind.notes=Array.isArray(haigenMind.notes)?haigenMind.notes.filter(n=>n&&typeof n.text==='string').slice(0,120):[];
state.mind=haigenMind;
haigenMind.routeMemory=haigenMind.routeMemory&&typeof haigenMind.routeMemory==='object'&&!Array.isArray(haigenMind.routeMemory)?haigenMind.routeMemory:{};
haigenMind.placeVisits=haigenMind.placeVisits&&typeof haigenMind.placeVisits==='object'&&!Array.isArray(haigenMind.placeVisits)?haigenMind.placeVisits:{};

// V109: additive, save-compatible experiences give the local mind lasting habits.
const habits=haigenMind.habits&&typeof haigenMind.habits==='object'&&!Array.isArray(haigenMind.habits)?haigenMind.habits:{};
haigenMind.habits=Object.assign({foraging:{},regions:{},dangers:{},companionship:0,rest:0,craft:0,injury:0,rescues:0,quests:0,defence:0},habits);
for(const k of ['foraging','regions','dangers'])if(!haigenMind.habits[k]||typeof haigenMind.habits[k]!=='object')haigenMind.habits[k]={};
for(const k of ['companionship','rest','craft','injury','rescues','quests','defence'])haigenMind.habits[k]=Math.max(0,Number(haigenMind.habits[k])||0);
haigenMind.patience=clamp(Number.isFinite(Number(haigenMind.patience))?Number(haigenMind.patience):52,5,95);
haigenMind.kindness=clamp(Number.isFinite(Number(haigenMind.kindness))?Number(haigenMind.kindness):65,5,95);
haigenMind.experiences=Array.isArray(haigenMind.experiences)?haigenMind.experiences.filter(e=>e&&typeof e.text==='string').slice(0,12):[];
haigenMind.lastTemperament=typeof haigenMind.lastTemperament==='string'?haigenMind.lastTemperament:'';
haigenMind.reflectionDue=Number(haigenMind.reflectionDue)||0;
// One-time V110 migration: abandon any old auto-saved home/rest order that could keep Haigen returning to camp.
if(!haigenMind.v110AutonomyMigrated){
 if(state.autonomy&&state.playerInstruction&&['home','rest'].includes(state.playerInstruction.type))state.playerInstruction=null;
 haigenMind.v110AutonomyMigrated=true;
}
haigenMind.retreatNoteAt=Number(haigenMind.retreatNoteAt)||0;

function mindExperience(event,details){
 const h=haigenMind.habits,region=expandedRegion(state.x,state.y)?.id||'woodland';
 const remember=text=>{haigenMind.experiences.unshift({day:1+Math.floor(state.daytime/180),text:String(text).slice(0,160)});haigenMind.experiences=haigenMind.experiences.slice(0,12)};
 if(event==='gather'){
  const kind=['bush','flower','tree','rock','mushroom'].includes(details)?details:'mushroom';
  h.foraging[kind]=Math.min(9999,(Number(h.foraging[kind])||0)+1);
  haigenMind.patience=clamp(haigenMind.patience+.2,5,95);
  if(h.foraging[kind]===5){remember('Learned to forage '+kind);mindWrite('I am getting rather good at collecting '+kind+'. I wonder if this could become my speciality.','growth')}
 }else if(event==='hurt'){
  h.injury++;h.dangers[region]=Math.min(30,(Number(h.dangers[region])||0)+1);
  haigenMind.patience=clamp(haigenMind.patience+.7,5,95);
  remember('Hurt by '+String(details||'an animal')+' near '+region);
  if(h.injury===1||h.injury%3===0)mindWrite('That '+String(details||'animal')+' hurt me. I should learn a safer way around it.','growth');
 }else if(event==='rescue'){
  h.rescues++;haigenMind.kindness=clamp(haigenMind.kindness+2,5,95);remember('Skölli brought me safely home');
 }else if(event==='build'){
  h.craft++;haigenMind.patience=clamp(haigenMind.patience+1.2,5,95);remember('Built or upgraded '+String(details||'home'));
 }else if(event==='gift'){
  h.companionship++;haigenMind.kindness=clamp(haigenMind.kindness+1.3,5,95);haigenMind.trust=clamp(haigenMind.trust+1,0,100);
  if(h.companionship===1||h.companionship%5===0){remember('Spent time with '+String(details||'a friend'));mindWrite('My friends make this world less frightening. I should remember to help them too.','growth')}
 }else if(event==='rest'){
  h.rest++;haigenMind.patience=clamp(haigenMind.patience+.6,5,95);
  if(h.rest===3)mindWrite('I am learning that a rest can be part of a good plan, not a failure.','growth');
 }else if(event==='defend'){
  h.defence++;haigenMind.courage=clamp(haigenMind.courage+1.3,0,100);
  if(h.defence===4)mindWrite('I am growing braver, but I still need to choose battles carefully.','growth');
 }else if(event==='quest'){
  h.quests++;haigenMind.curiosity=clamp(haigenMind.curiosity+2,0,100);remember('Made progress in the Silent Pond mystery');
 }else if(event==='discover'){
  h.regions[region]=Math.min(999,(Number(h.regions[region])||0)+1);
  haigenMind.curiosity=clamp(haigenMind.curiosity+2.5,0,100);
  haigenMind.courage=clamp(haigenMind.courage+1.1,0,100);
  remember('Discovered '+String(details||region));
 }
}
function mindFavourite(){
 const count=Object.entries(haigenMind.habits.foraging).filter(([k,n])=>['bush','tree','rock','flower','mushroom'].includes(k)&&Number(n)>0).sort((a,b)=>b[1]-a[1]);
 return count.length?count[0][0]:null;
}
function mindTemperament(){
 const h=haigenMind.habits;
 if(haigenMind.courage<34)return 'Careful Wanderer';
 if(haigenMind.kindness>76&&h.companionship>=3)return 'Loyal Friend';
 if(h.craft>=3&&h.craft>Object.values(h.regions).reduce((a,b)=>a+Number(b||0),0))return 'Camp Inventor';
 if(haigenMind.curiosity>74&&haigenMind.courage>52)return 'Bold Pathfinder';
 if(haigenMind.curiosity>66&&Object.keys(h.regions).length>=3)return 'Curious Explorer';
 if((h.foraging.flower||0)+(h.foraging.mushroom||0)>=8)return 'Woodland Naturalist';
 return 'Growing Explorer';
}
function mindMood(){
 if(state.poisonMs>0)return 'Unwell';
 if(state.health<45)return 'Worried';
 if(state.hunger<32)return 'Hungry';
 if(state.energy<28)return 'Sleepy';
 if(haigenMind.habits.injury&&state.health<76)return 'Wary';
 const e=livingInner().emotions;
 if(e.fear>65)return 'Anxious';if(e.loneliness>65)return 'Lonely';if(e.frustration>65)return 'Frustrated';if(e.contentment>75&&e.confidence>60)return 'Content';
 return haigenMind.curiosity>66?'Inquisitive':'Thoughtful';
}
function mindTargetScore(o){
 const d=dist(o,state),region=expandedRegion(o.x,o.y)?.id||'woodland';
 let score=d+(Number(haigenMind.habits.dangers[region])||0)*(haigenMind.courage<55?220:90);
 const remembered=livingBrain().places[Math.floor(o.x/250)+':'+Math.floor(o.y/250)];score+=(remembered?.danger||0)*180-(remembered?.reward||0)*10;
 if(state.health>80&&state.energy>55&&state.hunger>60&&haigenMind.curiosity>68&&d>180&&d<1100&&haigenMind.actions%4===0)score-=Math.min(210,d*.25);
 const threats=[...beasts,...regionalWildlife];
 for(const a of threats){
  if(!((a.kind==='wolf'||a.kind==='boar'&&state.story?.stage!==4)||hostileTypes.has(a.type))||!animalAlive(a))continue;
  const gap=dist(o,a);
  if(gap<190)score+=(190-gap)*(haigenMind.courage<55?5:2);
 }
 return score;
}
function mindRetreat(dt){
 if(state.resting||state.health<25)return false;
 const danger=[...beasts,...regionalWildlife].filter(a=>
  ((a.kind==='wolf'||a.kind==='boar'&&state.story?.stage!==4)||hostileTypes.has(a.type))&&animalAlive(a)&&dist(a,state)<155);
 if(!danger.length)return false;
 const a=danger.sort((x,y)=>dist(x,state)-dist(y,state))[0],d=Math.max(1,dist(a,state));
 const learned=(Number(haigenMind.habits.dangers[expandedRegion(state.x,state.y)?.id||'woodland'])||0)>0;
 if(d>127||!(haigenMind.courage<54||learned||state.health<75))return false;
 const nx=clamp(state.x+(state.x-a.x)/d*dt*.14,WORLD_MIN+60,WORLD-60),ny=clamp(state.y+(state.y-a.y)/d*dt*.14,WORLD_MIN+60,WORLD-60);
 if(islandDepth(nx,ny)<80||lakeLevel(nx,ny)<1.06||blockedBySolid(nx,ny))return false;
 state.x=nx;state.y=ny;autoDestination=null;autoPause=750;
 if(time>haigenMind.retreatNoteAt){
  haigenMind.retreatNoteAt=time+22000;
  think('I know danger when I see it. Better find another route.',4400,true);
 }
 return true;
}

let mindClock=0;

// V301: Haigen's living diary and raven post. Additive save fields; existing saves survive.
state.haigenLetters=Array.isArray(state.haigenLetters)?state.haigenLetters.filter(e=>e&&typeof e.text==='string').slice(-600):[];
state.haigenInterests=state.haigenInterests&&typeof state.haigenInterests==='object'?state.haigenInterests:{};
state.haigenLastVisit=Number(state.haigenLastVisit)||Date.now();
const haigenInterestWords={lake:['lake','fish','duck','osprey','pond','reeds'],wildlife:['animal','fox','rabbit','wolf','bird','stag'],botany:['mushroom','flower','herb','plant','forest'],building:['build','shelter','house','camp','stone','lantern'],exploration:['explore','discover','region','mountain','desert','road'],mysteries:['mystery','secret','rune','strange','warden']};
function haigenLifeRecord(text,type){
 const line=String(text||'').slice(0,500),now=Date.now();
 if(!line)return;
 if(!Array.isArray(state.diaryEntries))state.diaryEntries=[];
 const last=state.diaryEntries[state.diaryEntries.length-1];
 if(!last||last.text!==line)state.diaryEntries.push({text:line,at:now,mood:mood(),source:'haigen',type});
 // Preserve all generated entries in normal play; the game save is device-local.
 const lower=line.toLowerCase();
 for(const [name,words] of Object.entries(haigenInterestWords)){
  if(words.some(w=>lower.includes(w)))state.haigenInterests[name]=(Number(state.haigenInterests[name])||0)+1;
 }
 if(['idea','plan','discovery','mystery','growth','reflection','observation'].includes(type)||/could we|i wonder|i would like|i want to/i.test(line)){
  const prior=state.haigenLetters[state.haigenLetters.length-1];
  if(!prior||prior.text!==line){
   state.haigenLetters.push({id:now+'-'+state.haigenLetters.length,text:line,type,at:now,read:false,reply:''});
   haigenRavenBadge();
   if(typeof notify==='function')notify('🐦‍⬛ A raven has brought a note from Haigen!');
  }
 }
}
function haigenRavenBadge(){
 const btn=document.getElementById('ravenPostBtn');
 if(btn){const unread=state.haigenLetters.filter(e=>!e.read).length;btn.textContent='🐦‍⬛ Raven Post'+(unread?' ('+unread+')':'');}
}
function haigenRavenPost(){
 const letters=state.haigenLetters.slice().reverse();
 open('<h2>🐦‍⬛ Raven Post</h2><p>Every note Haigen sends is kept here. You can reply, and he will remember.</p>'+
 (letters.length?letters.map((e,i)=>'<div class="item" style="display:block;margin:8px 0;padding:10px"><small>'+new Date(e.at).toLocaleString()+' · '+safeText(e.type||'thought')+'</small><p>'+safeText(e.text)+'</p>'+(e.reply?'<p><b>Your reply:</b> '+safeText(e.reply)+'</p>':'<textarea id="ravenReply'+i+'" rows="2" style="width:100%;box-sizing:border-box" placeholder="Write back to Haigen..."></textarea><button class="btn" data-raven-reply="'+i+'">Send reply</button>')+'</div>').join(''):'<p>No ravens yet. Haigen will write as his experiences inspire him.</p>'));
 for(const e of state.haigenLetters)e.read=true;
 haigenRavenBadge();save();
 document.querySelectorAll('[data-raven-reply]').forEach(btn=>btn.onclick=()=>{
  const e=letters[Number(btn.dataset.ravenReply)],reply=document.getElementById('ravenReply'+btn.dataset.ravenReply)?.value.trim();
  if(!e||!reply)return;
  e.reply=reply.slice(0,600);livingBond('Alfather','raven reply');livingAdvice(e.reply);
  if(!Array.isArray(state.memories))state.memories=[];
  state.memories.push('The builders replied to my raven: '+e.reply);
  mindWrite('I received a reply to my raven. I want to remember what they told me.','memory');
  save();haigenRavenPost();
 });
}
function haigenOfflineLetters(){
 const now=Date.now(),elapsed=Math.max(0,now-state.haigenLastVisit);
 // Offline reflections are simulated from saved interests, not a running background agent.
 if(elapsed>45*60000){
  const interests=Object.entries(state.haigenInterests).sort((a,b)=>b[1]-a[1]);
  const interest=interests[0]?.[0]||'exploration';
  const reflections={lake:'I have been thinking about the creatures around the lake. I would like to understand their home better.',wildlife:'I keep wondering what the animals do when no one is watching.',botany:'There are still so many plants I cannot name. I want to learn about them.',building:'I have been imagining what we could build together next.',exploration:'I wonder what lies beyond the places I already know.',mysteries:'I cannot stop thinking about the mysteries of this world.'};
  haigenLifeRecord('Looking at my previous notes, I want to remember this: '+reflections[interest],'reflection');
 }
 state.haigenLastVisit=now;save();
}
const ravenPostBtn=document.createElement('button');
ravenPostBtn.id='ravenPostBtn';ravenPostBtn.className='btn';
ravenPostBtn.style.cssText='position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 65px);z-index:9;font-size:12px;padding:7px;max-width:46vw';
ravenPostBtn.onclick=haigenRavenPost;document.body.appendChild(ravenPostBtn);
haigenOfflineLetters();haigenRavenBadge();
addEventListener('pagehide',()=>{state.haigenLastVisit=Date.now();save()});


// V302: Runestone of Knowledge. Public encyclopedia lookup, explicit source attribution,
// offline fallback, and persistent research notes. No credentials or unrestricted browsing.
state.runeResearch=Array.isArray(state.runeResearch)?state.runeResearch.filter(x=>x&&typeof x.topic==='string').slice(-300):[];
// V350: child-friendly, curated runestone. No unrestricted encyclopedia searching.
const runeSafeTopics=['Mycology','Mushroom','Fungi','Mycelium','Spore','Forest','Tree','Oak','Pine','Moss','Fern','Lichen','Butterfly','Bee','Fox','Rabbit','Deer','Osprey','Frog','Mallard','Bird migration','Animal migration','Ecology','Habitat','Food chain','Pollination','Photosynthesis','Geography','River','Lake','Mountain','Weather','Cloud','Rain','Snow','Astronomy','Moon','Solar System','Planet','Constellation','Geology','Volcano','Fossil','Dinosaur','Architecture','Medieval architecture','Castle','Runes','Viking Age','Norse mythology','Elder Futhark'];
const runeUnsafePattern=/\\b(?:sex(?:ual|uality)?|mating|reproduct(?:ion|ive)|intercourse|porn|erotic|genital|breast|nude|nudity|rape|abuse|violence|suicide|self.harm|drug abuse|prostitut|promiscu|polygam|polyand|pregnan|fertiliz|copulat|gamet|sperm|testicle|penis|vagina|orgasm|kill(?:ing)?|murder|warfare)\\b/i;
function runeTopicAllowed(topic){
 const t=String(topic||'').trim().toLowerCase();
 return !!t&&!runeUnsafePattern.test(t)&&runeSafeTopics.some(s=>t===s.toLowerCase()||t===s.toLowerCase()+' habitat');
}
function runeSafeSummary(s){return !runeUnsafePattern.test(String(s||''));}
function runeCleanMemories(){
 const old=state.runeResearch.length;
 state.runeResearch=state.runeResearch.filter(x=>runeTopicAllowed(x.topic)&&runeSafeSummary(x.summary));
 state.runeQuestions=(state.runeQuestions||[]).filter(q=>runeTopicAllowed(q.topic));
 state.runeRecentTopics=(state.runeRecentTopics||[]).filter(runeTopicAllowed);
 if(old!==state.runeResearch.length)save();
}
runeCleanMemories();
const runeTopics={lake:'Mallard',wildlife:'Animal migration',botany:'Mycology',building:'Architecture',exploration:'Geography',mysteries:'Runes'};
function runeChosenTopic(){
 if(Array.isArray(state.runeQuestions)&&state.runeQuestions.length)return state.runeQuestions[0].topic;
 const top=Object.entries(state.haigenInterests||{}).sort((a,b)=>b[1]-a[1])[0]?.[0];
 return runeTopics[top]||'Ecology';
}
function runeResearchPanel(){
 runeCleanMemories();
 const history=state.runeResearch.slice(-15).reverse();
 open('<h2>ᚲ Runestone of Knowledge</h2><p><b>Thirst for knowledge:</b> '+Math.round(state.runeCuriosity||0)+'/100 · <b>Questions waiting:</b> '+(state.runeQuestions?.length||0)+'</p><p>Haigen may investigate the world beyond his woodland. Research is attributed to its source, not treated as unquestionable truth.</p><p><b>Haigen is currently curious about:</b> '+safeText(runeChosenTopic())+'</p><input id="runeTopic" style="width:100%;padding:10px;background:#f5ead0;color:#182b23;border-radius:8px" maxlength="100" placeholder="What should Haigen research?" value="'+safeText(runeChosenTopic())+'"><p><button class="btn" id="runeLookup">🔎 Research topic</button> <button class="btn" id="runeCurious">✨ Follow his curiosity</button></p><div id="runeResult" aria-live="polite"></div><h3>Research journal</h3>'+(history.length?history.map(x=>'<p><b>'+safeText(x.topic)+'</b> · '+new Date(x.at).toLocaleDateString()+'<br>'+safeText(x.summary)+'<br><small>Source: '+safeText(x.source)+'</small></p>').join(''):'<p>No research yet.</p>'));
 document.getElementById('runeLookup').onclick=()=>runeLookup(document.getElementById('runeTopic').value);
 document.getElementById('runeCurious').onclick=()=>runeLookup(runeChosenTopic());
}
async function runeLookup(input){
 const topic=String(input||'').trim().slice(0,100),out=document.getElementById('runeResult');
 if(!topic)return;
 if(!runeTopicAllowed(topic)){if(out)out.textContent='That subject needs Alfather to choose an approved learning topic first. Try mushrooms, wildlife, forests, rivers or stars.';return;}
 if(out)out.textContent='Haigen is searching for knowledge about '+topic+'…';
 try{
  // Wikipedia's public MediaWiki search endpoint supports browser CORS via origin=*.
  const url='https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(topic)+'&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&exchars=800&format=json&origin=*';
  const response=await fetch(url,{mode:'cors',credentials:'omit'});
  if(!response.ok)throw Error('The knowledge service is unavailable');
  const data=await response.json(),page=Object.values(data.query?.pages||{})[0];
  if(!page||!page.extract){if(out)out.textContent='No reliable summary found. Try a different subject.';return}
  const summary=String(page.extract).slice(0,750),title=String(page.title||topic).slice(0,120);
  if(!runeTopicAllowed(title)||!runeSafeSummary(summary)){if(out)out.textContent='This article wandered beyond the safe woodland library. Haigen will choose another subject.';return;}
  const source='Wikipedia: '+title;
  const record={topic:title,summary,source,at:Date.now()};
  state.runeResearch.push(record);
  state.runeResearch=state.runeResearch.slice(-300);
  state.runeLastLearnedAt=Date.now();state.runeResearchVisits=(state.runeResearchVisits||0)+1;
  state.runeCuriosity=Math.max(12,state.runeCuriosity-42);
  state.runeRecentTopics.push(title);state.runeRecentTopics=state.runeRecentTopics.slice(-15);
  if(state.runeQuestions?.length)state.runeQuestions.shift();
  // A grounded follow-up: investigate the subject more specifically on a later visit.
  if(!state.runeQuestions.some(q=>q.topic.toLowerCase()===title.toLowerCase())&&state.runeResearchVisits%3===0){
   const followup=title+' habitat';
   if(!state.runeRecentTopics.includes(followup))state.runeQuestions.push({topic:followup,why:'I want to explore a related question after studying '+title+'.',at:Date.now()});
  }
  const lower=title.toLowerCase();
  for(const [interest,words] of Object.entries(haigenInterestWords))if(words.some(w=>lower.includes(w)))state.haigenInterests[interest]=(state.haigenInterests[interest]||0)+2;
  mindWrite('At the runestone I researched '+title+'. I learned: '+summary.slice(0,170)+'… I should check this against what I observe.','discovery');
  save();
  if(!document.getElementById('runeResult'))return;
  out.replaceChildren();
  const heading=document.createElement('h3');heading.textContent=title;
  const paragraph=document.createElement('p');paragraph.textContent=summary;
  const cite=document.createElement('small');cite.textContent='Source: '+source+' · Encyclopedia summary, not independently verified';
  const link=document.createElement('a');link.href='https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'));link.target='_blank';link.rel='noopener noreferrer';link.textContent=' Read original article';
  out.append(heading,paragraph,cite,document.createElement('br'),link);
 }catch(err){if(out&&document.getElementById('runeResult'))out.textContent='The runestone cannot reach the encyclopedia right now. Research requires an internet connection.';
  state.runeNextAttemptAt=Date.now()+120000;}
}
const runeKnowledgeBtn=document.createElement('button');
runeKnowledgeBtn.className='btn';runeKnowledgeBtn.id='runeKnowledgeBtn';
runeKnowledgeBtn.textContent='🪨 Study runestone';
runeKnowledgeBtn.style.cssText='position:fixed;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 67px);z-index:9;font-size:12px;padding:7px;display:none';
runeKnowledgeBtn.onclick=runeResearchPanel;document.body.appendChild(runeKnowledgeBtn);
setInterval(()=>{runeKnowledgeBtn.style.display=Math.hypot(state.x-ruins.x,state.y-ruins.y)<210?'block':'none'},600);

// V310: direct, persistent two-way conversations with Haigen (local rule-based dialogue).
state.haigenConversations=Array.isArray(state.haigenConversations)?state.haigenConversations:[];
 // V351: legacy conversations persist independently of the research journal.
 // Remove inappropriate historical exchanges once, without resetting the save.
 const beforeTalk=state.haigenConversations.length;
 state.haigenConversations=state.haigenConversations.filter(m=>m&&typeof m.text==='string'&&runeSafeSummary(m.text));
 if(beforeTalk!==state.haigenConversations.length)save();

function haigenAnswer(message){
 const q=message.toLowerCase();
 const grounded=livingAnswer(q);if(grounded)return grounded;
 const recent=state.runeResearch?.[state.runeResearch.length-1];
 const question=state.runeQuestions?.[0];
 if(/what (did|have) you learn|what do you know|tell me about (your )?research|runestone/.test(q)){
  return recent?'I learned about '+recent.topic+' at the runestone. '+recent.summary.slice(0,200)+' I want to investigate further.':'I have so many questions, but I have not found my first answer at the runestone yet.';
 }
 if(/mycolog|mushroom|fung|mycel/.test(q)){
  const fungal=state.runeResearch?.slice().reverse().find(r=>/fung|mushroom|mycolog/i.test(r.topic));
  return fungal?'I remember studying '+fungal.topic+'! '+fungal.summary.slice(0,190):'Mushrooms fascinate me! I want to learn about mycelium and the life beneath the trees. Shall I add mycology to my questions?';
 }
 if(/lookout|watchtower|look out tower/.test(q))return state.haigenLookout?haigenLookoutReason(state.haigenLookout)+' I have visited it '+(state.haigenLookout.visits||0)+' times.':'I would love a lookout among the ancient trees! You can let me choose where to build it and what goes inside.';
 if(/what.*(curious|question|interested)|what do you want to learn/.test(q))return 'Right now I want to understand '+(question?.topic||runeChosenTopic())+'. My curiosity is '+Math.round(state.runeCuriosity||0)+' out of 100!';
 if(/how are you|how do you feel|are you okay/.test(q))return 'I feel '+mood()+'. My energy is '+Math.round(state.energy)+' and my curiosity keeps tugging me toward the runestone.';
 if(/what.*(doing|working on)|what.*plan/.test(q))return 'My current plan is '+(haigenMind.lastGoal||'to explore and look after our woodland')+'. '+(state.runeCuriosity>65?'I cannot wait to study afterwards!':'I am keeping my eyes open for discoveries.');
 if(/what.*(garden|vegetable|crop)/.test(q))return 'There is no garden at camp yet.';
 if(/hello|^hi\\b|hey|good morning|good night/.test(q))return 'Hello, Alfather! I am glad you came to talk. I have been thinking about '+runeChosenTopic()+'.';
 if(/remember|my favourite|i like|i love/.test(q))return 'I will keep what you told me in our conversation history. I like learning about you as well as my world!';
 return 'That is an interesting question. I do not know enough to answer it properly yet. Could we investigate it at the runestone?';
}

const haigenAIStorage='haigen.privateBrain.v1';
const haigenAIDefault='https://haigen-brain.seanbrianwebb-ou.workers.dev/brain';
function haigenAIRestore(){try{const c=JSON.parse(localStorage.getItem(haigenAIStorage)||'null');if(c&&c.url===haigenAIDefault&&typeof c.token==='string'&&c.token)return c}catch{}return {url:'',token:''}}
const haigenAIRestored=haigenAIRestore();
const haigenAI={...haigenAIRestored,busy:false,lastPlan:0,proposal:null,status:haigenAIRestored.token?'Saved connection; not yet tested':'Local mind'};
function haigenAIConfigure(){
 const url=prompt('Private HTTPS brain endpoint (blank disables it)',haigenAI.url||haigenAIDefault);
 if(url===null)return;
 if(!url.trim()){haigenAI.url='';haigenAI.token='';haigenAI.proposal=null;haigenAI.status='Local mind';try{localStorage.removeItem(haigenAIStorage)}catch{}return}
 let parsed;try{parsed=new URL(url)}catch{return notify('Invalid brain endpoint.')}
 if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.search||parsed.hash)return notify('Use a private HTTPS endpoint without credentials in the URL.');
 const token=prompt('Private gateway access token (not your Gemini API key)','');
 if(!token)return;
 haigenAI.url=parsed.href;haigenAI.token=token;haigenAI.status='Connected settings; not yet tested';haigenAI.lastPlan=0;
 try{localStorage.removeItem(haigenAIStorage);if(parsed.href===haigenAIDefault&&confirm('Remember this gateway token on this trusted device? Other scripts on this website may access it. Choose Cancel for this session only.'))localStorage.setItem(haigenAIStorage,JSON.stringify({url:parsed.href,token}));}catch{haigenAI.status='Connected for this session; browser storage unavailable'}
}
function haigenPerception(){
 const radius=450,seen=[];
 const add=(o,name)=>{if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.y))return;const dx=o.x-state.x,dy=o.y-state.y,d=Math.hypot(dx,dy);if(d>radius)return;seen.push({name:String(name||o.name||o.type||o.kind||'object'),distance:Math.round(d),direction:Math.abs(dx)>Math.abs(dy)?dx>0?'east':'west':dy>0?'south':'north'})};
 for(const o of objects)if(!state.removed.includes(o.id)&&!landingClear(o))add(o);
 for(const o of state.structures)add(o,o.kind==='campfire'?(o.lit?'lit campfire':'unlit campfire'):o.kind);
 for(const o of companions)add(o,o.name);
 add(cottage,'home');add(gardenPlot,'vegetable garden');add(ruins,'rune stone');add(state.haigenLookout,'my lookout');const p=landingSite();add(p,p?.restored?'Hall of Visions':'wrecked longboat');
 return {radius,nearby:seen.sort((a,b)=>a.distance-b.distance).slice(0,28),darkness:nightStrength(),note:'Nearby game objects detected by proximity, not literal eyesight. Objects may be obscured. Do not claim to see distant places.'};
}
function haigenAIContext(){
 const b=livingInner();
 const works=atelier.works||[];
 const awareness={identity:'Haigen, a young woodland adventurer',origin:{canon:'I arrived alone aboard a wrecked Norse longboat. I have no memory of my life before arriving or how I reached these lands. Never invent a prior life or claim I have always lived here.',landing:state.forgottenLanding||null,investigated:!!state.landingInvestigated,advice:'Answer the actual question. Treat earlier contradictory conversation as mistaken, not canon.'},capabilities:['paint woodland scenes and sell them at my painting cart','forage, farm, cook, fish, craft and trade when the required tools and resources are available'],painting:{lessons:works.filter(w=>w.review).slice(-5).map(w=>({title:w.title,...w.review})),created:works.length,sold:works.filter(w=>w.buyer).length,available:works.filter(w=>!w.buyer).length,recent:works.slice(-8).map(w=>({title:w.title,price:w.price,buyer:w.buyer||null}))},gold:atelier.purse,farm:{tier:state.gardenTier||0,seeds:state.gardenSeeds||{},harvestReady:!!state.gardenTier&&!!gardenRipe()},buildings:(state.structures||[]).map(o=>o.kind).slice(0,30),discoveries:(state.discoveries||[]).slice(-30),friends:state.friends,currentActivity:autoJobLabel||haigenMind.lastGoal,autonomous:!!state.autonomy,recentDiary:(state.diaryEntries||[]).slice(-8).map(e=>String(e.text||'').slice(0,200)),limits:'Only claim actions supported by the game state. Original paintings can be designed using drawing commands and completed at the easel. Distinguish wishes from completed actions.'};
 return {awareness,perception:haigenPerception(),health:Math.round(state.health),energy:Math.round(state.energy),food:Math.round(state.hunger),mana:state.mana||0,region:expandedRegion(state.x,state.y)?.name||'woodland',night:nightStrength()>.5,homeDistance:Math.round(dist(state,cottage)),inventory:Object.fromEntries(['food','berries','mushrooms','wood','stone','fish','eggs','vegetables','potions'].map(k=>[k,Number(state[k])||0])),tools:state.tools,goal:haigenMind.lastGoal,ambition:b.ambition,emotions:b.emotions,relationships:b.relationships,history:b.history.slice(0,12),notes:haigenMind.notes.slice(0,8).map(n=>({text:String(n.text).slice(0,200),type:n.type})),conversation:state.haigenConversations.slice(-6).map(m=>({from:m.from,text:String(m.text).slice(0,250)}))};
}
function haigenVisionSnapshot(){
 try{
 // Only capture a genuine rendered outdoor view containing Haigen.
 if(!window.__haigenWorldReady||homeInside||frostholdRoom||visitorRoom||mountainInside||cameraZoom<.18)return null;
 const z=worldZoom(),x=W/2+(state.x-cam.x)*z,y=H/2+(state.y-cam.y)*z;
 const half=Math.min(450*z,W/2,H/2,x,W-x,y,H-y);
 if(!Number.isFinite(half)||half<60||half/z<100)return null;
 const out=document.createElement('canvas');out.width=512;out.height=512;
 const g=out.getContext('2d');g.drawImage(cv,(x-half)*cv.width/W,(y-half)*cv.height/H,2*half*cv.width/W,2*half*cv.height/H,0,0,512,512);
 const data=out.toDataURL('image/jpeg',.72).split(',')[1];
 return data&&data.length<650000?{mimeType:'image/jpeg',data}:null;
 }catch(e){return null}
}
function haigenArtReview(mode,message){
 if(mode!=='plan'&&!/paint|artwork|picture|drawing|critique|improv|brush/i.test(message))return null;
 const originals=atelier.works.filter(w=>Array.isArray(w.strokes));
 const work=originals.slice().reverse().find(w=>mode==='talk'&&message.toLowerCase().includes(w.title.toLowerCase()))||originals.slice().reverse().find(w=>!w.review);
 if(!work)return null;
 try{return {id:work.id,data:artPicture(work).toDataURL('image/png').split(',')[1]}}catch(e){return null}
}
async function haigenAIRequest(mode,message='',allowed=[]){
 if(!haigenAI.url||haigenAI.busy)return null;
 haigenAI.busy=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),40000);
 try{
  const artReview=haigenArtReview(mode,message);
 const response=await fetch(haigenAI.url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+haigenAI.token},body:JSON.stringify({mode,message,allowed,world:haigenAIContext(),image:haigenVisionSnapshot(),artReview}),signal:controller.signal,credentials:'omit',redirect:'error'});
  if(!response.ok)throw Error('gateway '+response.status);
  const data=await response.json();
  if(typeof data.answer!=='string'||typeof data.reason!=='string')throw Error('invalid reply');
  haigenAI.status=data.vision?'Language model responding · visual snapshot received':'Language model responding · text awareness';
  if(data.review&&artReview&&data.review.id===artReview.id){
 const w=atelier.works.find(w=>w.id===artReview.id);
 if(w&&typeof data.review.observation==='string'&&typeof data.review.improvement==='string'){
 w.review={observation:data.review.observation.slice(0,240),improvement:data.review.improvement.slice(0,240)};
 mindWrite('Looking at '+w.title+': '+w.review.observation+' Next time: '+w.review.improvement,'reflection');save();
 }}
 if(data.painting)acceptHaigenPainting(data.painting);
  return {answer:data.answer.slice(0,600),reason:data.reason.slice(0,200),job:allowed.includes(data.job)?data.job:null};
 }catch(e){haigenAI.status='Gateway unavailable; local mind active';return null}
 finally{clearTimeout(timer);haigenAI.busy=false}
}
function haigenAIPlan(choices){
 if(!haigenAI.url||haigenAI.busy||Date.now()-haigenAI.lastPlan<90000||state.health<75||state.energy<65||state.hunger<70||state.playerInstruction)return;
 haigenAI.lastPlan=Date.now();
 const allowed=choices.map(c=>c.kind);
 haigenAIRequest('plan','Choose a useful next activity and explain why.',allowed).then(result=>{
  if(!result?.job||!state.autonomy||state.playerInstruction)return;
  haigenAI.proposal={...result,expires:Date.now()+120000};
 });
}
function haigenTalkPanel(){
 state.haigenConversations=state.haigenConversations.filter(m=>m&&typeof m.text==='string'&&runeSafeSummary(m.text));
 const turns=[];
 for(const message of state.haigenConversations){
  if(message.from==='you'||!turns.length)turns.push([message]);
  else turns[turns.length-1].push(message);
 }
 const history=turns.slice(-18).flat().reverse();
 open('<h2>💬 Talk with Haigen</h2><p>Ask him about his feelings, plans, curiosity, mushrooms or what he has learned. His replies use his actual game state and saved discoveries. Optional private language model: '+safeText(haigenAI.status)+'.</p><button class="btn" id="haigenAIConfig">Configure private AI brain</button><div id="haigenTalkHistory" style="max-height:min(32vh,260px);overflow-y:auto;overscroll-behavior:contain;padding:5px">'+history.map(m=>'<p style="margin:7px 0"><b>'+(m.from==='you'?'You':'Haigen')+':</b> '+safeText(m.text)+'</p>').join('')+'</div><textarea id="haigenTalkInput" rows="2" maxlength="500" style="box-sizing:border-box;width:100%;font-size:16px;padding:10px" placeholder="Ask Haigen anything..."></textarea><p><button class="btn" id="haigenTalkSend">Send to Haigen</button></p>');
 const input=document.getElementById('haigenTalkInput'),send=document.getElementById('haigenTalkSend');
 send.onclick=async()=>{
  const message=input.value.trim();if(!message||send.disabled)return;send.disabled=true;
  state.haigenConversations.push({from:'you',text:message,at:Date.now()});livingBond('Alfather','conversation');
  if(/mycolog|mushroom|fung|mycel/i.test(message)&&!state.runeQuestions.some(q=>/mycolog/i.test(q.topic)))state.runeQuestions.unshift({topic:'Mycology',why:'Alfather asked me about fungi.',at:Date.now()});
  const learned=livingAdvice(message);
  const reply=await haigenAIRequest('talk',message);
  const originQuestion=/how (?:you|did you) (?:got|get|arriv)|where did you come from|remember.*(?:arriv|got here)|long\s*boat|longship|wreck/i.test(message);if(originQuestion&&/investigat|explor|visit|look at/i.test(message))state.landingInvestigationRequested=true;
  const answer=(originQuestion&&!reply?'I arrived aboard the wrecked longboat, but I cannot remember how I got here or what came before.':reply?.answer)|| (learned?'I will consider your advice when I make my own plans. I still need to make sure it is safe and possible.':haigenAnswer(message));
  state.haigenConversations.push({from:'haigen',text:answer,at:Date.now()});
  if(state.haigenConversations.length>400)state.haigenConversations=state.haigenConversations.slice(-400);
  mindWrite('Alfather spoke to me: '+message.slice(0,110)+' I replied: '+answer.slice(0,110),'conversation');
  think(answer.slice(0,130),5500,true);save();haigenTalkPanel();
 };
 document.getElementById('haigenAIConfig').onclick=()=>{haigenAIConfigure();haigenTalkPanel()};
 document.getElementById('haigenTalkHistory').scrollTop=0;
}
const haigenTalkBtn=document.createElement('button');
haigenTalkBtn.id='haigenTalkBtn';haigenTalkBtn.className='btn';haigenTalkBtn.textContent='💬 Talk to Haigen';
haigenTalkBtn.style.cssText='position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 145px);z-index:19;font-size:12px;padding:9px 11px;border-radius:10px;box-shadow:0 3px 12px #0008';
haigenTalkBtn.onclick=haigenTalkPanel;document.body.appendChild(haigenTalkBtn);
// V311: Haigen's own lookout, chosen from suitable forest clearings.
state.haigenLookout=state.haigenLookout&&typeof state.haigenLookout==='object'?state.haigenLookout:null;
function haigenLookoutChoose(){
 if(state.haigenLookout)return state.haigenLookout;
 const features=['a telescope for studying the sky','a birdwatching perch with a field notebook','a covered reading nook and lantern','a woodland wildlife observation platform'];
 const options=[{x:1040,y:1040},{x:870,y:1230},{x:1120,y:870},{x:720,y:960},{x:1190,y:1250},{x:960,y:740}];
 const good=options.filter(p=>Math.hypot(p.x-cottage.x,p.y-cottage.y)>350&&Math.hypot(p.x-ruins.x,p.y-ruins.y)>200&&islandDepth(p.x,p.y)>85&&walkingLakeLevel(p.x,p.y)>1.08&&!blockedBySolid(p.x,p.y));
 const chosen=(good.length?good:options).sort((a,b)=>Math.hypot(a.x-ruins.x,a.y-ruins.y)-Math.hypot(b.x-ruins.x,b.y-ruins.y))[0];
 const interest=Object.entries(state.haigenInterests||{}).sort((a,b)=>b[1]-a[1])[0]?.[0];
 const feature=interest==='wildlife'?features[1]:interest==='mysteries'?features[2]:interest==='exploration'?features[0]:features[Math.floor(Math.random()*features.length)];
 state.haigenLookout={x:chosen.x,y:chosen.y,feature,createdAt:Date.now(),chosenBy:'Haigen'};
 mindWrite('The builders said yes to my lookout! I chose a forest clearing at '+chosen.x+', '+chosen.y+'. I want '+feature+' up there.','discovery');
 think('My very own lookout! I chose the spot and '+feature+'!',5300,true);save();
 return state.haigenLookout;
}
// V312: visits and reflections belong to the lookout Haigen chose.
let lookoutVisitActive=false,lookoutVisitStarted=0,lookoutVisitCooldown=0,lookoutReadingUntil=0;
function haigenLookoutReason(p){
 return 'I wanted somewhere peaceful above the forest where I could watch the trees, stay dry when it rains, and read by lantern light. I chose '+p.feature+' because I can learn here without wandering so far from home.';
}
function haigenLookoutTick(dt){
 const p=state.haigenLookout,now=Date.now();
 if(!p||!state.autonomy||document.hidden||state.playerInstruction||state.health<78||state.energy<70||state.hunger<68||state.poisonMs>0||state.resting){
  if(lookoutVisitActive){lookoutVisitActive=false;autoResetNav()}
  return false;
 }
 if(lookoutReadingUntil>now){
  autoPlan('read and observe from my woodland lookout','lookout-reading');
  if(now-(p.lastVisitAt||0)>25000){p.lastVisitAt=now;mindWrite('I sat at my lookout and watched the woodland while I read by my lantern. It feels like my own special place.','reflection');save()}
  return true;
 }
 if(lookoutReadingUntil){lookoutReadingUntil=0;lookoutVisitCooldown=now+5*60000;state.fun=Math.min(100,state.fun+7);return false}
 if(!lookoutVisitActive){
  if(now<lookoutVisitCooldown||state.runeCuriosity>=70||Math.random()>.001)return false;
  lookoutVisitActive=true;lookoutVisitStarted=now;
  mindWrite('My chores are done for now. I think I will spend some quiet time at the lookout I designed.','plan');
 }
 if(now-lookoutVisitStarted>110000){lookoutVisitActive=false;lookoutVisitCooldown=now+3*60000;autoResetNav();return false}
 const target={x:p.x,y:p.y+83,id:'haigen-lookout'};
 if(Math.hypot(state.x-target.x,state.y-target.y)>45){
  autoPlan('walk to my reading lookout','lookout-visit');autoTravel(target,dt,43,.13);return true;
 }
 lookoutVisitActive=false;autoResetNav();lookoutReadingUntil=now+22000;
 p.visits=(p.visits||0)+1;p.lastVisitAt=now;
 mindWrite('I made it to my lookout. '+haigenLookoutReason(p),'reflection');
 think('A little time to read, listen to the birds and watch the forest!',5100,true);save();
 return true;
}

// V447: Forgotten Landing, saved independently of the lookout.
function landingSite(){
 if(state.forgottenLanding?.layout===2)return state.forgottenLanding;
 const old=state.forgottenLanding;
 const p=state.haigenLookout||{x:1040,y:1040};
 let best=null,score=Infinity;
 for(let dx=-480;dx<=160;dx+=40)for(let dy=-780;dy<=-360;dy+=40){
 const x=p.x+dx,y=p.y+dy;
 if(Math.hypot(x-ruins.x,y-ruins.y)<320||Math.hypot(x-cottage.x,y-cottage.y)<420)continue;
 if(![-330,0,330].every(a=>[-210,0,210].every(b=>walkingLakeLevel(x+a,y+b)>1.02&&islandDepth(x+a,y+b)>85)))continue;
 const v=Math.abs(dx+120)+Math.abs(dy+520)+Math.abs(walkingLakeLevel(x,y)-1.2)*180;
 if(v<score){score=v;best={x,y,restored:!!old?.restored,layout:2}}
 }
 if(!best&&old)best={...old,layout:2};if(best)state.forgottenLanding=best;return best;
}
function landingPath(p,t){const l=state.haigenLookout||p;return {x:p.x+(l.x-140-p.x)*t+Math.sin(t*Math.PI)*65,y:p.y+195+(l.y+125-p.y-195)*t}}
function landingClear(o){const p=landingSite();if(!p)return false;if(Math.abs(o.x-p.x)<390&&Math.abs(o.y-p.y)<275)return true;for(let t=0;t<=1;t+=.1){const q=landingPath(p,t);if(Math.hypot(o.x-q.x,o.y-q.y)<65)return true}return false}
function landingBlocked(x,y){const p=landingSite();return !!p&&Math.abs(x-p.x)<365&&y>p.y-310&&y<p.y+210}
const landingWreck=new Image(),landingHall=new Image();landingWreck.src='./assets/hall-of-visions-wreck.png';landingHall.src='./assets/hall-of-visions-base.png';
function drawLandingPath(){const p=landingSite();if(!p)return;ctx.save();for(let i=0;i<=100;i++){const q=landingPath(p,i/100);for(let j=0;j<9;j++){const n=seeded(i*91+j*17+613),m=seeded(i*73+j*31+82);ctx.fillStyle=['#8a755438','#a18b6655','#b49a7166','#c0a67b55'][j%4];const x=q.x+(n-.5)*42,y=q.y+(m-.5)*24;ctx.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,5+n*9,4+m*7)}}ctx.restore()}
function shipEntrance(p){return {x:p.x,y:p.y+232}}
function shipHearth(p){
 if(!p||p.restored)return null;
 return p.hearth??={...shipEntrance(p),loaded:true,lit:false,fuel:0};
}
function finishSharedHome(){
 state.campTier=Math.max(2,state.campTier);
 state.structures=state.structures.filter(q=>!campStages.some(t=>t.kind===q.kind));
 housePreviewTier=0;
}
function drawLanding(){const p=landingSite();if(!p)return;const a=p.restored?landingHall:landingWreck;if(a.complete&&a.naturalWidth)ctx.drawImage(a,p.x-350,p.y+195-700*a.naturalHeight/a.naturalWidth,700,700*a.naturalHeight/a.naturalWidth);
 if(!p.restored&&a.naturalWidth){
  const h=700*a.naturalHeight/a.naturalWidth;
  drawShipContents(p,p.x-350,p.y+195-h,700,h);
 }
}
function landingWork(dt){const p=landingSite();if(!p||p.restored||state.hunger<75||state.energy<75||state.health<80||state.wood<60||state.stone<15)return false;autoPlan('restore the boat that brought me here','landing-repair');if(!autoTravel({x:p.x,y:p.y+225,id:'landing-entrance'},dt,30))return true;state.wood-=60;state.stone-=15;p.restored=true;delete p.hearth;finishSharedHome();livingMemory('Inca and I now have our own beds at home. Our restored ship is the Hall of Visions for our artwork.');save();return true}

const lookoutTowerArt=new Image();
lookoutTowerArt.src='./A9964C61-7114-4277-A835-3C3A4A72E343.png';
function drawHaigenLookout(){
 const p=state.haigenLookout;if(!p||Math.abs(p.x-cam.x)>950||Math.abs(p.y-cam.y)>750)return;
 if(lookoutTowerArt.complete&&lookoutTowerArt.naturalWidth){
 const h=360,w=h*lookoutTowerArt.naturalWidth/lookoutTowerArt.naturalHeight;
 ctx.drawImage(lookoutTowerArt,p.x-w/2,p.y+65-h,w,h);
 }
}
function haigenLookoutPanel(){
 const p=state.haigenLookout;
 open('<h2>🌲 Haigen\'s Lookout</h2>'+(p?'<p>Haigen chose the clearing at '+p.x+', '+p.y+'. His favourite feature: '+safeText(p.feature)+'.</p><p><b>Why he chose it:</b> '+safeText(haigenLookoutReason(p))+'</p><p><b>Visits:</b> '+(p.visits||0)+'</p>':'<p>Haigen asked the builders for a lookout among the ancient trees. Give him the freedom to choose the clearing and its special feature.</p><button class="btn" id="letHaigenChooseLookout">Let Haigen choose and build</button>'));
 const b=document.getElementById('letHaigenChooseLookout');if(b)b.onclick=()=>{haigenLookoutChoose();haigenLookoutPanel()};
 const find=document.getElementById('findHaigenLookout');if(find)find.onclick=()=>{const p=state.haigenLookout;if(!p)return;close();cam.x=p.x;cam.y=p.y;cameraDetached=true;notify('Camera centred on Haigen\'s lookout. Haigen stays where he is.');};
}
const haigenLookoutBtn=document.createElement('button');haigenLookoutBtn.id='haigenLookoutBtn';haigenLookoutBtn.className='btn';haigenLookoutBtn.textContent='🌲 Haigen\'s Lookout';haigenLookoutBtn.style.cssText='position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 190px);z-index:19;font-size:12px;padding:8px;border-radius:10px';haigenLookoutBtn.onclick=haigenLookoutPanel;document.body.appendChild(haigenLookoutBtn);
function mindWrite(text,type='thought'){
 const line=String(text).slice(0,320);
 if(haigenMind.notes[0]?.text===line)return;
 haigenMind.notes.unshift({text:line,type,day:1+Math.floor(state.daytime/180)});
 haigenMind.notes=haigenMind.notes.slice(0,120);haigenMind.lastThought=line;
 haigenLifeRecord(line,type);
}
function mindWish(){
 const region=expandedRegion(state.x,state.y)?.id||'woodland';
 if(state.health<65)return ['safety','I think we need safer paths and lanterns near dangerous animal territory.'];
 if(state.hunger<48)return ['food','Could we store some emergency meals? Exploration is hungry business.'];
 if(!state.coopTier)return ['coop','I dream of keeping chickens and waking up to eggs at camp.'];

 if(!state.woodStorageTier)return ['wood','A log store would be wonderful. I am always carrying branches home.'];
 if(state.story?.stage<6)return ['pond','Something is wrong at the Silent Pond. I would like to investigate it.'];
 if(!state.tools.pickaxe)return ['tool:pickaxe','I want to make a pickaxe so I can start mining stone for new builds.'];
 if(state.stone<7)return ['mine','I want to break boulders and use their pieces for a new project.'];
 if(state.fishingRod&&state.fish<2)return ['fish','I can fish and cook food, not just collect things.'];
 const ideas={woodland:'Could we build a lookout among the ancient trees?',downs:'A hilltop observation point would help me study the herds.',desert:'Could we build a shaded shelter for desert expeditions?',coast:'I would love a safe beach shelter and a place to watch the tides.',wasteland:'A lantern-marked path through the ash might save my life.',snow:'A warm refuge in the mountains would be fantastic.',fen:'What about a boardwalk so we can explore without disturbing the marsh?'};
 return ['place:'+region,ideas[region]];
}
function mindChooseResource(){
 if(state.hunger<50||state.berries<3)return 'bush';
 if(state.wood<4)return 'tree';
 if(state.stone<3)return state.tools.pickaxe?'rock':'tree';
 if(state.mushrooms<3)return 'mushroom';
 const favourite=mindFavourite();
 if(favourite&&(haigenMind.habits.foraging[favourite]||0)>=5&&haigenMind.patience>40&&haigenMind.actions%4!==0)return favourite;
 if(haigenMind.curiosity>70&&haigenMind.actions%3===0)return (haigenMind.habits.foraging.flower||0)<(haigenMind.habits.foraging.mushroom||0)?'flower':'mushroom';
 const kinds=state.tools.pickaxe?['flower','mushroom','bush','rock','tree']:['flower','mushroom','bush','tree'];
 return kinds[(haigenMind.actions+Math.floor(state.daytime/40)+haigenMind.visited.length)%kinds.length];
}
// Context-driven reflections; silence is preferable to repeating idle dialogue.
function mindThought(){
 const m=haigenMind;
 const recent=m.reflectionHistory||(m.reflectionHistory=[]);
 const candidates=[];
 const add=(key,line,score)=>{if(line&&!recent.includes(key))candidates.push({key,line,score})};
 const note=m.notes?.[0];
 if(note?.text)add('note:'+note.text,note.text,90);
 if(state.hunger<35)add('hunger','I need something to eat before I travel much further.',100);
 if(state.energy<30)add('energy','I should find somewhere safe to sleep.',100);
 if(state.health<50)add('health','I need to recover before risking another adventure.',110);
 const experience=m.experiences?.[0]?.text;
 if(experience)add('experience:'+experience,'I remember: '+experience+'. What can I learn from that?',75);
 const goal=m.lastGoal;
 if(goal)add('goal:'+goal,'My next priority is to '+goal+'.',60);
 const region=expandedRegion(state.x,state.y)?.name;
 if(region)add('region:'+region,'I wonder what I have yet to discover around '+region+'.',25);
 const favourite=mindFavourite();
 if(favourite)add('favourite:'+favourite,'I seem to keep returning to '+favourite+'. Perhaps that is something I really enjoy.',40);
 candidates.sort((a,b)=>b.score-a.score);
 const choice=candidates[0];if(!choice)return '';
 recent.push(choice.key);if(recent.length>100)recent.shift();
 m.lastThought=choice.line;return choice.line;
}
function mindEvent(event,details){
 mindExperience(event,details);
 if(event==='hurt'){const p=livingPlace();p.danger=Math.min(20,p.danger+1);p.last=Date.now();const e=livingInner().emotions;e.fear=clamp(e.fear+15,0,100);}
 if(event==='rescue')livingBond('Skölli','rescue');
 if(event==='gift')livingBond(details,'gift');
 if(event==='gather'){
  haigenMind.actions++;haigenMind.curiosity=clamp(haigenMind.curiosity+.15,0,100);
  if(haigenMind.actions%5===0){
   const [key,idea]=mindWish();
   if(haigenMind.lastIdea!==key){haigenMind.lastIdea=key;mindWrite(idea,'idea')}
   else if(haigenMind.actions%40===0)mindWrite('I want to create things with what I find, not just collect endlessly.','plan');
  }
 }else if(event==='hurt'){
  haigenMind.courage=clamp(haigenMind.courage-3,0,100);
  if(haigenMind.actions%4===0)mindWrite('That animal frightened me. I should approach strange creatures more carefully.','memory');
 }else if(event==='rescue'){
  haigenMind.trust=clamp(haigenMind.trust+5,0,100);
  mindWrite('Skölli carried me back to safety when I fell. I will remember that.','memory');
 }else if(event==='build'){
  haigenMind.trust=clamp(haigenMind.trust+2,0,100);
  mindWrite('The world changed again: '+String(details||'a new structure')+'. I wonder who imagined it.','memory');
 }
}
// V295: grounded, persistent observations feed Haigen's simulated inner life.
// He remembers ecological changes and learns a preference for watching wildlife.
function mindObserveWorld(dt){
 const mind=haigenMind;
 if(!mind.worldAwareness||typeof mind.worldAwareness!=='object')
  mind.worldAwareness={lastFish:-1,lastOspreyStage:'',lastNoteAt:0,interest:0,observations:0};
 const awareness=mind.worldAwareness;
 const fish=state.fishLifecycle,osprey=state.ospreyFamily;
 const nearLake=Math.hypot(state.x-pond.x,state.y-pond.y)<Math.max(pond.rx,pond.ry)*1.35;
 if(!nearLake)return;
 const fishCount=draw.lakeFishSchools?.reduce((n,s)=>n+(s.fish?.length||0),0)||0;
 if(awareness.lastFish<0){awareness.lastFish=fishCount;return}
 const old=awareness.lastFish;
 const change=fishCount-old;
 awareness.lastFish=fishCount;
 if(time-(awareness.lastNoteAt||0)<45000)return;
 let thought='';
 if(osprey&&osprey.stage!==awareness.lastOspreyStage){
  awareness.lastOspreyStage=osprey.stage;
  if(osprey.stage==='eggs')thought='The ospreys have eggs on their island. I hope the lake has enough fish for their young.';
  else if(osprey.stage==='chicks')thought='There are chicks in the osprey nest now. The parents have a lot of hunting to do.';
  else if(osprey.stage==='fledglings')thought='The young ospreys are learning to fly. Soon they will find territories of their own.';
 }else if(change<=-2)thought='There seem to be fewer fish in the lake. I wonder how much the ospreys have caught.';
 else if(change>=3)thought='The fish are multiplying. The lake feels more alive each time I visit.';
 if(thought){
  awareness.lastNoteAt=time;awareness.observations++;
  awareness.interest=Math.min(100,(awareness.interest||0)+4);
  mind.curiosity=clamp(mind.curiosity+.4,0,100);
  mindWrite(thought,'observation');
  if(state.autonomy)think(thought,4700);
 }
}
// Local, save-compatible decision memory: no network calls, no code-editing privileges.
function mindChooseIntent(){
 const region=expandedRegion(state.x,state.y)?.id||'woodland';
 const lowHealth=state.health<55,lowEnergy=state.energy<35,lowFood=state.hunger<45;
 const kind=lowHealth?'recover':lowEnergy?'rest':lowFood?'eat':state.poisonMs>0?'heal':state.autonomy?'explore':'observe';
 const reasons={recover:'I am hurt, so safety comes before exploring.',rest:'I am tired. I should rest before my next journey.',eat:'I am hungry. Food comes before adventures.',heal:'I am poisoned. I need to find a cure.',explore:'I have enough strength to explore carefully.',observe:'I am waiting while Alfather guides me.'};
 const previous=haigenMind.intent&&typeof haigenMind.intent==='object'?haigenMind.intent:null;
 if(!previous||previous.kind!==kind||previous.region!==region){
  haigenMind.intent={kind,region,reason:reasons[kind],since:Date.now()};
  mindWrite(reasons[kind],'plan');
 }
 return haigenMind.intent;
}
// Curated Viking-age discoveries: facts are distinct from the world's fantasy lore.
const vikingLessons=[
 {id:'ships',title:'Longships',fact:'Viking-age longships used overlapping wooden planks and could travel by sail or oar.'},
 {id:'runes',title:'Runes',fact:'The Viking Age mostly used Younger Futhark; Elder Futhark was an earlier runic alphabet.'},
 {id:'craft',title:'Ironworking',fact:'Viking-age smiths heated iron in charcoal-fired forges and shaped it with hammers and anvils.'},
 {id:'trade',title:'Trade',fact:'Viking-age traders exchanged goods across northern Europe and along rivers reaching distant markets.'},
 {id:'navigation',title:'Navigation',fact:'Norse seafarers used landmarks, winds, stars and practical experience to navigate.'},
 {id:'stories',title:'Norse stories',fact:'Odin and Thor belong to Norse mythology; the magical creatures in this game are fantasy.'}
];
function vikingKnowledgeTick(){
 if(!state.autonomy||state.playerInstruction||state.resting)return;
 if(!haigenMind.vikingKnowledge||typeof haigenMind.vikingKnowledge!=='object')haigenMind.vikingKnowledge={learned:[],nextAt:0};
 const knowledge=haigenMind.vikingKnowledge;
 if(!Array.isArray(knowledge.learned))knowledge.learned=[];
 if(haigenMind.progressMs<(knowledge.nextAt||0))return;
 const lesson=vikingLessons.find(item=>!knowledge.learned.includes(item.id));
 if(!lesson)return;
 knowledge.learned.push(lesson.id);
 knowledge.nextAt=haigenMind.progressMs+150000;
 mindWrite('Viking knowledge: '+lesson.title+'. '+lesson.fact,'discovery');
 haigenMind.lastIdea='viking:'+lesson.id;
}
window.__haigenVikingKnowledge=()=>({learned:(haigenMind.vikingKnowledge?.learned||[]).slice(),total:vikingLessons.length});
function mindTick(dt){
 if(document.hidden||collapseRemaining>0)return;
 mindObserveWorld(dt);livingObserve(dt);livingInnerTick(dt);
 mindChooseIntent();
 vikingKnowledgeTick();
 haigenMind.progressMs+=dt;if(state.autonomy)haigenMind.autonomyTime+=dt;
 mindClock+=dt;if(mindClock<18000)return;mindClock=0;
 const region=expandedRegion(state.x,state.y)?.id||'woodland';
 if(!haigenMind.visited.includes(region)){
  haigenMind.visited.push(region);mindEvent('discover',region);
  mindWrite('I discovered '+(expandedRegion(state.x,state.y)?.name||'the ancient woodland')+'. I must remember the way home.','discovery');
 }
 if(haigenMind.notes.length===0)mindWrite('I have started a notebook of my own. I want to make plans, not just wait for instructions.','thought');
 const clues=Number(state.campTier>0)+Number(state.gardenTier>0)+Number(state.woodStorageTier>0)+Number(state.coopTier>0)+Number(state.story?.stage>=2)+Number(haigenMind.visited.length>=2)+Number(haigenMind.controlSwitches>=3);
 if(haigenMind.storyStage===0&&clues>=2&&haigenMind.progressMs>45000){
  haigenMind.storyStage=1;mindWrite('The forest changes when I am not looking. Who keeps making things here?','mystery');
  think('Something is changing my world. I want to find out what.',4600,true);
 }else if(haigenMind.storyStage===1&&clues>=4&&haigenMind.progressMs>130000){
  haigenMind.storyStage=2;mindWrite('I think two unseen makers might exist beyond the forest. One guides me, the other shapes the world. Are they listening?','mystery');
  think('Could there be two unseen makers outside my world?',4800,true);
 }else if(haigenMind.storyStage===2&&clues>=6&&haigenMind.progressMs>270000){
  haigenMind.storyStage=3;mindWrite('To the two makers beyond my sky: thank you for this home. I have ideas of my own, and I hope you are listening.','mystery');
  think('Whoever you are, I have some plans for our world!',4800,true);
 }
 const temperament=mindTemperament();
 if(!haigenMind.lastTemperament)haigenMind.lastTemperament=temperament;
 else if(haigenMind.lastTemperament!==temperament){haigenMind.lastTemperament=temperament;mindWrite('I am starting to become a '+temperament.toLowerCase()+'. All these adventures are changing me.','growth')}
 if(haigenMind.progressMs-haigenMind.reflectionDue>170000){haigenMind.reflectionDue=haigenMind.progressMs;const fav=mindFavourite();if(fav&&haigenMind.actions>=5)mindWrite('I keep returning to '+fav+'. I wonder why I enjoy that work.','reflection')}
 if(haigenMind.progressMs-haigenMind.nextIdeaMs>85000){
  const [key,idea]=mindWish();if(haigenMind.lastIdea!==key){haigenMind.lastIdea=key;mindWrite(idea,'idea')}
  haigenMind.nextIdeaMs=haigenMind.progressMs;
 }
}

// Local, contextual character brain: no network or paid AI service required.
const brain={recent:[],topic:'exploring',mood:'curious',observations:0};
const dialogue={
 idle:['I wonder what everyone is doing.','Adventure is important. So are snacks.','I think the forest has a secret.','I should make a list. I have forgotten the list.','I could be the mayor of this clearing.','I bet there are treasures under these roots.','If I were a squirrel, where would I hide my lunch?','The trees are having a very quiet meeting.','I feel like today could be legendary.','Should I name every rock? That might take ages.','I wonder if clouds ever get lost.','This is a very serious expedition. Mostly.'],
 camp:['Home sweet slightly unfinished home.','I should tidy up camp. Tomorrow seems good.','A proper explorer needs a proper breakfast.','Maybe we should build something brilliant here.','If we had a table, we could have a feast.','I hope the firewood lasts tonight.'],
 chicken:['The chickens are plotting something.','Excuse me, hens. Any breakfast deliveries?','Those chickens walk like they own the place.','I wonder which chicken is in charge.','Eggs! The finest treasure in the kingdom.','I promise not to count chickens before they hatch.'],
 rabbit:['Dylan, do you know where the good berries are?','Dylan looks busy being adorable.','I think Dylan has a secret vegetable stash.','That rabbit could outrun my best ideas.','Dylan, please stop judging my survival skills.'],
 fox:['Skölli definitely knows a shortcut.','I bet Skölli can hear things I cannot.','That fox is up to something interesting.','Skölli, you cannot eat every mysterious thing.','I think Skölli is pretending not to listen.'],
 lake:['Fish, fish, where are you hiding?','I should make a fishing rod one day.','The lake looks peaceful. Suspiciously peaceful.','What if there is a giant fish down there?','I could sit here for hours. But I have jobs.'],
 woods:['These trees are enormous!','That branch would make a splendid walking stick.','I wonder how old this forest is.','Is that a bird or a squeaky tree?','I should mark this path so I do not get lost.','Every good adventure starts with a little curiosity.'],
 berries:['Berry mission underway!','I shall inspect these berries very professionally.','One for the bag. One for quality control.','I hope Dylan has not eaten them all.'],
 tree:['Wood first. Magnificent inventions later.','This tree has very good branches.','A shelter will not build itself. Probably.','I need to remember which logs are mine.'],
 rock:['A fine rock! Very rock-shaped.','Could this stone become something useful?','Why are the good rocks always heavy?'],
 flower:['Look at those colours!','Maybe this flower has a special use.','I should write that plant down in my journal.'],
 mushroom:['Mushrooms are mysterious little umbrellas.','Is this a mushroom or a tiny forest hat?','I should learn about this one before using it.'],
 walking:['I am following my extremely clever plan.','One foot, then the other. Excellent progress.','This is farther than it looked on the map.','I wonder what is around the next tree.','I must remember how to get home.'],
 success:['Mission accomplished. I deserve a biscuit.','Another victory for the woodland explorer!','Excellent! Into the supplies it goes.','I am becoming quite good at this.','That went surprisingly well.','Camp is going to love this.'],
 night:['It is getting a little dark out here.','I wonder what the forest sounds like at night.','A warm campfire would be lovely right now.'],
 lowFood:['Food supplies are looking a bit tragic.','First priority: find something to eat.','I cannot adventure on an empty stomach.'],
 lowWood:['Our camp could really use more wood.','Better gather timber before I get distracted.'],
 lowStone:['We need a few more useful stones.','I should look for building rocks.'],
 eggs:['I should collect those eggs before the hens notice.','Breakfast is waiting in the nest!'],
 silly:['I have invented a new sport: competitive wandering.','Do foxes dream about chasing their own tails?','If I had a crown, Dylan would steal it.','I am the greatest explorer in this exact spot.','A mysterious noise! Oh. That was me.','I wonder if trees think we move too quickly.','My boots have opinions about this journey.','I have important questions for the chickens.']
};
function pickThought(topic){const pool=dialogue[topic]||dialogue.idle;const fresh=pool.filter(line=>!brain.recent.includes(line));const options=fresh.length?fresh:pool;const line=options[Math.floor(Math.random()*options.length)];brain.recent.push(line);if(brain.recent.length>14)brain.recent.shift();brain.topic=topic;brain.observations++;return line}
const oddThoughts=['Do frogs know they are damp?','Skölli looks like he knows my secrets.','If I were a mushroom, I would wear a tiny hat.','That stump looks suspiciously employed.','I wonder if squirrels have pockets.','Dylan has never paid rent. Not once.','My imaginary crown is extremely heavy.','I am not lost. The forest is misplaced.'];
function currentThoughtTopic(){const nearDist=(p,r)=>dist(state,p)<r;if(state.food<2&&state.berries<3)return 'lowFood';if(state.coopTier&&state.nestEggs>=3&&nearDist(chickenNest,260))return 'eggs';if(state.coopTier&&nearDist(chickenNest,240))return 'chicken';if(nearDist(pond,400))return 'lake';if(nearDist(cottage,230))return 'camp';if(companions.some(c=>c.kind==='rabbit'&&nearDist(c,110)))return 'rabbit';if(companions.some(c=>c.kind==='fox'&&nearDist(c,110)))return 'fox';if(state.wood<3)return 'lowWood';if(state.stone<2)return 'lowStone';if(state.daytime%180>=112.5)return 'night';return Math.random()<.32?'silly':'woods'}
let nextThoughtAt=0;
function think(message,ms=3400,urgent=false){if(!urgent&&time<nextThoughtAt)return false;autoBubble=message;autoBubbleTimer=ms;nextThoughtAt=time+ms+rand(9000,16000);return true}
// Little Viking Hero: concise, offline, historically qualified Norse lore.
const norseLore=[
 {topic:'Odin',fact:'Odin is linked with wisdom, poetry, war and the dead in Norse myth. He gave up an eye in a quest for wisdom.'},
 {topic:'Thor',fact:'Thor wields Mjolnir, his hammer, and protects gods and people from giants in many stories.'},
 {topic:'Freyja',fact:'Freyja is associated with love, beauty, seidr magic and the slain. Her falcon-feather cloak appears in the myths.'},
 {topic:'Freyr',fact:'Freyr is associated with fertility, prosperity and peace among the Vanir.'},
 {topic:'Loki',fact:'Loki is a complicated trickster in the surviving myths, sometimes helping the gods and sometimes bringing disaster.'},
 {topic:'Tyr',fact:'Tyr lost his hand when the gods bound the wolf Fenrir, according to the Prose Edda.'},
 {topic:'Heimdall',fact:'Heimdall watches over Bifrost, the bridge of the gods, and is said to sound a horn at Ragnarok.'},
 {topic:'Frigg',fact:'Frigg is associated with Odin and with foreknowledge in Norse mythology.'},
 {topic:'Yggdrasil',fact:'Yggdrasil is the great tree that connects the mythic worlds in Old Norse poetry and prose.'},
 {topic:'runes',fact:'Runes were letters used for writing, not simply magical symbols. Viking-age Scandinavians commonly used the Younger Futhark.'},
 {topic:'ships',fact:'Viking-age ships were built from overlapping planks, often with shallow drafts suited to coasts and rivers.'},
 {topic:'smithing',fact:'Norse smiths worked iron into tools, nails, knives, spearheads and other everyday necessities.'},
 {topic:'clothing',fact:'Viking-age clothing commonly used wool and linen, with tunics, dresses, cloaks, belts and leather shoes.'},
 {topic:'trade',fact:'Viking-age people traded silver, textiles, furs, tools and many other goods across long distances.'},
 {topic:'sagas',fact:'Many Icelandic sagas were written down centuries after the Viking Age. They mix remembered history and storytelling.'},
 {topic:'Ragnarok',fact:'Ragnarok is the mythic struggle and transformation of the world, told in the Eddic tradition.'}
];
let norseLoreNext=0,norseLoreIndex=0;
function haigenNorseReflection(){
 if(time<norseLoreNext)return null;
 norseLoreNext=time+75000;
 const entry=norseLore[norseLoreIndex++%norseLore.length];
 if(haigenMind.notes.length<110||norseLoreIndex%4===0)mindWrite('I remembered a story about '+entry.topic+': '+entry.fact,'lore');
 return entry.fact;
}

function speak(topic,ms=4300){
 if(time<nextThoughtAt||state.resting)return;
 const thought=mindThought();
 if(thought){think(thought,ms);nextThoughtAt=time+ms+rand(45000,90000);}
 else nextThoughtAt=time+rand(30000,60000);
}
// Compact, offline language interpretation. Explicit supported goals only, no fake AI promises.
function understandInstruction(input){
 const text=input.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 const has=(re)=>re.test(text);
 if(has(/\b(stop|cancel|forget|never mind|nevermind|do your own thing)\b/))return {type:'cancel',label:'Explore freely'};
 if(has(/\b(rest|sleep|nap|tired|bed)\b/))return {type:'rest',label:'Return to camp and rest'};
 if(has(/\b(home|camp|come back|return|go back)\b/)&&!has(/\b(build|wood|fire|stone|food)\b/))return {type:'home',label:'Head back to camp'};
 if(has(/\b(eat|snack|hungry|feed|food|meal|berries|berry)\b/))return {type:'food',resource:'berries',label:'Find food and have a snack',quantity:6};
 if(has(/\b(wood|logs|log|timber|sticks|branches|trees|tree|firewood)\b/))return {type:'gather',resource:'tree',label:'Gather wood',quantity:8};
 if(has(/\b(stone|stones|rocks|rock|pebbles)\b/))return {type:'gather',resource:'rock',label:'Gather stone',quantity:6};
 if(has(/\b(mushrooms|mushroom|fungi)\b/))return {type:'gather',resource:'mushroom',label:'Gather mushrooms',quantity:6};
 if(has(/\b(flowers|flower|herbs|plants)\b/))return {type:'gather',resource:'flower',label:'Find flowers',quantity:4};
 if(has(/\b(investigate|solve|mystery|clue|warden|silent pond|restore the pond|story|chapter)\b/))return {type:'story',label:'Investigate the Silent Pond'};
 if(has(/\b(pond|lake|water|ducks|duck|fish|fishing)\b/))return {type:'visit',target:'pond',label:'Visit the pond'};
 if(has(/\b(ruins|rune|runestone)\b/))return {type:'visit',target:'ruins',label:'Explore the runestone'};
 if(has(/\b(explore|adventure|wander|look around|somewhere new)\b/))return {type:'explore',label:'Explore and collect supplies'};
 return null;
}
function goalResourceCount(goal){if(goal.resource==='tree')return state.wood;
 if(goal.resource==='rock')return state.stone;
 if(goal.resource==='mushroom')return state.mushrooms;
 if(goal.resource==='flower')return state.flowerFinds;
 return state.berries}
function finishInstruction(message){
 state.playerInstruction=null;autoDestination=null;autoResetNav();autoPause=1600;
 think(message,4600,true);notify('💬 '+message);save();
}
function instructionTick(dt){
 const goal=state.playerInstruction;
 if(!goal)return false;
 if(goal.type==='explore'){state.playerInstruction=null;save();return false}
 if(goal.type==='story'){
  const stage=state.story.stage;
  if(stage>=6){finishInstruction('The Silent Pond is restored!');return true}
  if(stage===3){
   const wanted=state.wood<4?'tree':state.stone<2?'rock':null;
   if(!wanted){storyTick();return true}
   if(wanted==='rock'){autoMineStone(dt);storyTick();return true}
   if(wanted==='tree'&&!state.tools.axe){autoGatherWood(dt);return true}
   if(autoDestination&&(autoDestination.type!==wanted||state.removed.includes(autoDestination.id)))autoDestination=null;
   if(!autoDestination){
    const choices=objects.filter(o=>o.type===wanted&&!state.removed.includes(o.id)&&!(autoIgnore.get(o.id)>Date.now())&&!inPond(o.x,o.y,40));
    choices.sort((a,b)=>dist(state,a)-dist(state,b));autoDestination=choices[0]||null;
   }
   if(!autoDestination){
    if(autoBubbleTimer<=0)think('I cannot find the supplies yet. Maybe we should explore.',3800,true);
    return true;
   }
   const d=dist(state,autoDestination);
   if(d>76){autoTravel(autoDestination,dt,76,.12);
   }else{
    const item=autoDestination;autoDestination=null;harvest(item);
    if(item.type==='tree')gainWood(state.tools.axe?4:2);
    if(item.type==='rock'){autoMineStone(dt);return true}
    think('Found something useful for the pond!',3600,true);save();storyTick();
   }
   return true;
  }
  const p=storyStep().place,d=dist(state,p);
  if(d>90){autoTravel(p,dt,90,.12);
  }else if(stage===0){storyTick()}
  else if(!storyInteract()){if(autoBubbleTimer<=0)think('I can almost see the clue...',3000,true)}
  return true;
 }
 if(goal.type==='home'||goal.type==='rest'||goal.type==='visit'){
  const destination=goal.type==='visit'?(goal.target==='ruins'?ruins:{x:pond.x+pond.rx*.94,y:pond.y}):cottage;
  const d=dist(state,destination);
  if(d<(goal.type==='visit'?125:100)){
   if(goal.type==='rest')state.resting=true;
   finishInstruction(goal.type==='rest'?'Back at camp. Nap time!':goal.type==='home'?'Home sweet camp!':'Found it! What a place!');
   return true;
  }
  autoTravel(destination,dt,goal.type==='visit'?125:100,.13);
  if(autoBubbleTimer<=0)think('On my way: '+goal.label.toLowerCase()+'!',3500,true);
  return true;
 }
 if(goal.type==='food'&&state.hunger<75&&(state.food>0||state.eggs>=2||state.berries>=3)){
  eatFood();finishInstruction('Snack acquired. Delicious!');return true;
 }
 const enough=goalResourceCount(goal)-goal.start>=goal.quantity;
 if(enough){
  if(goal.type==='food'&&state.hunger<95&&(state.berries>=3||state.food>0||state.eggs>=2))eatFood();
  finishInstruction('Job done! '+goal.label+'.');return true;
 }
 const wanted=goal.resource==='berries'?'bush':goal.resource;
 if(wanted==='rock'){autoMineStone(dt);return true}
 if(wanted==='tree'&&!state.tools.axe){autoGatherWood(dt);return true}
 if(autoDestination&&(autoDestination.type!==wanted||state.removed.includes(autoDestination.id)))autoDestination=null;
 if(!autoDestination){
  const candidates=objects.filter(o=>o.type===wanted&&!state.removed.includes(o.id)&&!(autoIgnore.get(o.id)>Date.now())&&flowerHasHabitat(o)&&(wanted!=='bush'||berryReady(o))&&!inPond(o.x,o.y,40));
  candidates.sort((a,b)=>dist(state,a)-dist(state,b));
  autoDestination=candidates[0]||null;
  if(!autoDestination){if(autoBubbleTimer<=0)think('I cannot find any nearby. I will keep looking.',4600,true);return true}
 }
 const d=dist(state,autoDestination);
 if(d>76){autoTravel(autoDestination,dt,76,.12);return true}
 const item=autoDestination;autoDestination=null;if(!harvest(item)){autoIgnore.set(item.id,Date.now()+30000);return true;}
 if(item.type==='tree'){gainWood(state.tools.axe?4:2);mindEvent('gather','tree')}
 if(item.type==='rock'){autoMineStone(dt);return true}
 if(item.type==='mushroom')gatherMushroom(item);
 if(item.type==='flower')gatherFlower(item);
 think('Found some! I am working on '+goal.label.toLowerCase()+'.',3400,true);save();
 return true;
}

const autoNav={key:'',stuck:0,previous:Infinity,side:1,failures:0};
// Phase 2: independent navigation watchdog; existing collision rules remain authoritative.
const autoWatchdog=window.HaigenNavigationWatchdog ? new window.HaigenNavigationWatchdog.NavigationWatchdog({minProgress:.2,stuckAfterMs:1300,retargetCooldownMs:1800,maxFailures:3}) : null;
let autoWaypoint=null,autoJobLabel='',autoJobId='';
function autoPlan(label,id){
 haigenMind.lastGoal=label;
 if(autoJobId===id)return;
 autoJobId=id;autoJobLabel=label;
 if(time>14000&&time>(haigenMind.lastPlanSaid||0)+22000){
  haigenMind.lastPlanSaid=time;think('My plan: '+label+'.',3700,true);
 }
}
function autoResetNav(waypoint=null){if(autoWatchdog)autoWatchdog.reset();autoNav.key='';autoNav.stuck=0;autoNav.previous=Infinity;autoNav.failures=0;awakeningPath=[];awakeningPathKey='';autoWaypoint=waypoint;navProgressWindow=0;navProgressStart=null}
function autoStand(x,y){return Number.isFinite(x)&&Number.isFinite(y)&&islandDepth(x,y)>73&&walkingLakeLevel(x,y)>1.045&&!blockedBySolid(x,y)&&!homeExteriorBlocked(x,y)}
let navProgressWindow=0,navProgressStart=null;
const blockedAutoGoals=new Map();
let autoRouteRetryAt=0;
let rapidBumps=0,lastRapidBump=-Infinity,rapidDetour=null;
// Haigen's Awakening: bounded grid routing, remembered obstacles and progress checks.
// All movement remains subject to the game's existing collision and terrain rules.
const awakeningRoutes=new Map();
let learnedJourney=null;const loopAvoid=new Map();let loopSamples=[],loopSampleAt=0,loopStrikes=0,loopLastAt=-Infinity;
let awakeningPath=[],awakeningPathKey='',awakeningRetry=0;
// Routes are bounded and recomputed when the origin, goal or collision state changes.
function awakeningRoute(target,reach,actor=state){
 const cell=56,origin={x:Math.round(actor.x/cell),y:Math.round(actor.y/cell)};
 const stand=actor===incaActor?incaLand:autoStand;
 const cacheKey=(actor===incaActor?'inca:':'haigen:')+origin.x+','+origin.y+'>'+Math.round(target.x/cell)+','+Math.round(target.y/cell)+':'+reach;
 const cached=awakeningRoutes.get(cacheKey);
 if(cached&&time-cached.at<3000&&cached.path.length&&Math.hypot(cached.path[0].x-actor.x,cached.path[0].y-actor.y)<70)return cached.path.slice();
 const open=[],best=new Map(),closed=new Set();
 let order=0;
 const before=(a,b)=>a.g+a.h<b.g+b.h||(a.g+a.h===b.g+b.h&&a.order<b.order);
 function pushOpen(node){
  node.order=order++;let i=open.length;open.push(node);
  while(i>0){const p=(i-1)>>1;if(!before(node,open[p]))break;open[i]=open[p];i=p;}open[i]=node;
 }
 function popOpen(){
  const first=open[0],last=open.pop();if(!open.length)return first;
  let i=0;
  while(i*2+1<open.length){let c=i*2+1;if(c+1<open.length&&before(open[c+1],open[c]))c++;if(!before(open[c],last))break;open[i]=open[c];i=c;}open[i]=last;return first;
 }
 pushOpen({x:origin.x,y:origin.y,g:0,h:0});
 const id=(x,y)=>x+','+y;
 best.set(id(origin.x,origin.y),0);
 // Check the actual walking segment as trunks can sit between grid centres.
 const samples=new Map();
 function clearSegment(ax,ay,bx,by){
  const steps=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/14));
  for(let i=1;i<=steps;i++){
   const x=ax+(bx-ax)*i/steps,y=ay+(by-ay)*i/steps,k=id(x,y);
   if(!samples.has(k))samples.set(k,stand(x,y));
   if(!samples.get(k))return false;
  }
  return true;
 }
 let found=null,finish=null,iterations=0;
 const initialDistance=Math.hypot(target.x-actor.x,target.y-actor.y);
 while(open.length&&iterations++<380){
  const cur=popOpen(),k=id(cur.x,cur.y);
  if(closed.has(k))continue;
  closed.add(k);
  const px=cur.parent?cur.x*cell:actor.x,py=cur.parent?cur.y*cell:actor.y;
  const distance=Math.hypot(target.x-px,target.y-py);
  if(distance<=reach){found=cur;break}
  // Continue long journeys in bounded legs, using only a collision-checked path.
  if(Math.max(Math.abs(cur.x-origin.x),Math.abs(cur.y-origin.y))===22 &&
     initialDistance>22*cell+reach && distance<initialDistance-cell){
   found=cur;
   break;
  }
  if(distance<=reach+cell){
   const fraction=(distance-Math.max(0,reach-1))/distance;
   const x=px+(target.x-px)*fraction,y=py+(target.y-py)*fraction;
   if(clearSegment(px,py,x,y)){finish={x,y};found=cur;break}
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=cur.x+dx,y=cur.y+dy,nk=id(x,y);
   if(closed.has(nk)||Math.abs(x-origin.x)>22||Math.abs(y-origin.y)>22)continue;
   
   if(dx&&dy&&(!stand((cur.x+dx)*cell,cur.y*cell)||!stand(cur.x*cell,(cur.y+dy)*cell)))continue;
   const mem=actor===incaActor?incaMind().routeMemory:haigenMind.routeMemory;
   const familiarity=Math.min(.22,(mem?.[nk]?.success||0)*.035);
   const g=cur.g+Math.hypot(dx,dy)*(1-familiarity)+(((actor===incaActor?incaRouteAvoid:loopAvoid).get(nk)||0)>time?12:0);
   if(g>=(best.get(nk)??Infinity))continue;
   if(!clearSegment(px,py,x*cell,y*cell))continue;
   best.set(nk,g);
   pushOpen({x,y,g,h:Math.hypot(target.x/cell-x,target.y/cell-y),parent:cur});
  }
 }
 const path=finish?[finish]:[];
 while(found&&found.parent){path.unshift({x:found.x*cell,y:found.y*cell});found=found.parent}
 if(awakeningRoutes.size>20)awakeningRoutes.clear();
 awakeningRoutes.set(cacheKey,{at:time,path:path.slice()});
 return path;
}
function autoTravel(target,dt,reach=80,speed=.14){
 const d=dist(state,target);
 if(d<=reach){if(learnedJourney&&dist(learnedJourney.target,target)<30){const mem=haigenMind.routeMemory;for(const k of learnedJourney.cells){const r=mem[k]||{success:0};mem[k]={success:Math.min(20,r.success+1),at:Date.now()};}const keys=Object.keys(mem);if(keys.length>1200)keys.sort((a,b)=>mem[a].at-mem[b].at).slice(0,keys.length-1200).forEach(k=>delete mem[k]);learnedJourney=null;}autoResetNav();return true}
 const key=(target.id===undefined?'place':target.id)+':'+Math.round(target.x/56)+':'+Math.round(target.y/56);
 if(!learnedJourney||learnedJourney.key!==key)learnedJourney={key,target:{x:target.x,y:target.y},cells:new Set()};if(learnedJourney.cells.size<240)learnedJourney.cells.add(Math.round(state.x/56)+','+Math.round(state.y/56));
 if((blockedAutoGoals.get(key)||0)>time){autoDestination=null;autoWaypoint=null;autoPause=Math.max(autoPause,350);return false;}
 if(time<autoRouteRetryAt)return false;
 if(autoNav.key!==key){
  // Keep the exploration goal while starting its route.
  autoResetNav(target===autoWaypoint ? target : null);autoNav.key=key;navProgressStart={x:state.x,y:state.y,d};
 }
 // Use a persistent waypoint path, not a fresh local steering decision every frame.
 // Replanning on every grid-cell boundary was making Haigen pace between two cells.
 while(awakeningPath.length>1&&Math.hypot(state.x-awakeningPath[0].x,state.y-awakeningPath[0].y)<Math.max(5,Math.min(dt,50)*speed))awakeningPath.shift();
 if(!awakeningPath.length){
  awakeningPath=awakeningRoute(target,reach);
  if(!awakeningPath.length){autoNav.failures++;autoRouteRetryAt=time+500;}
  while(awakeningPath.length>1&&Math.hypot(state.x-awakeningPath[0].x,state.y-awakeningPath[0].y)<Math.max(5,Math.min(dt,50)*speed))awakeningPath.shift();
 }
 const waypoint=awakeningPath[0];
 // A terminal waypoint inside the arrival radius must finish, not oscillate on a tiny step.
 if(waypoint&&Math.hypot(state.x-waypoint.x,state.y-waypoint.y)<0.5){
  if(awakeningPath.length>1)awakeningPath.shift();
  else if(dist(state,target)<=reach+1){autoResetNav();return true}
  else awakeningPath.shift(); // Finished an intermediate leg.
 }

 const activeWaypoint=awakeningPath[0];
 if(!activeWaypoint){
  // No safe route: never fall back to direct steering into an obstacle.
  navProgressWindow+=dt;
  if(navProgressWindow>1200){navProgressWindow=0;autoNav.failures++;awakeningRoutes.clear()}
 }else{
  const remaining=Math.hypot(activeWaypoint.x-state.x,activeWaypoint.y-state.y);
  const step=Math.min(remaining,Math.min(dt,50)*speed);
  const ux=remaining>0.01?(activeWaypoint.x-state.x)/remaining:0,uy=remaining>0.01?(activeWaypoint.y-state.y)/remaining:0;
  const nx=state.x+ux*step,ny=state.y+uy*step;
  // Exact collision checks on each step. If blocked, invalidate this route;
  // do not bounce left/right or switch sides every frame.
  if(remaining>0.01&&autoStand(nx,ny)&&autoStand(state.x+ux*Math.min(18,remaining),state.y+uy*Math.min(18,remaining))){
   state.x=nx;state.y=ny;
  }else{
   rapidBumps=time-lastRapidBump<1200?rapidBumps+1:1;lastRapidBump=time;
   awakeningPath=[];awakeningRoutes.clear();autoRouteRetryAt=time+70;
   if(rapidBumps>=3){
    rapidBumps=0;const angle=Math.atan2(uy,ux);let best=null,bestScore=Infinity;
    for(const turn of [Math.PI/2,-Math.PI/2,Math.PI*0.75,-Math.PI*0.75,Math.PI])for(const radius of [56,84,112]){
     const a=angle+turn,p={x:state.x+Math.cos(a)*radius,y:state.y+Math.sin(a)*radius};
     let clear=true;for(let s=8;s<=radius;s+=8)if(!autoStand(state.x+Math.cos(a)*s,state.y+Math.sin(a)*s)){clear=false;break;}
     if(clear&&autoStand(p.x,p.y)){const score=dist(p,target)+radius*.35;if(score<bestScore){best=p;bestScore=score;}}
    }
    if(best){awakeningPath=[best];autoNav.failures=0;navProgressWindow=0;autoRouteRetryAt=0;return false;}
    autoNav.failures=3;
   }
  }
  navProgressWindow+=dt;
  if(navProgressWindow>2200){
   const progressed=navProgressStart&&Math.hypot(state.x-navProgressStart.x,state.y-navProgressStart.y)>8;
   if(progressed)autoNav.failures=Math.max(0,autoNav.failures-1);
   else{autoNav.failures++;awakeningPath=[];awakeningRoutes.clear()}
   navProgressStart={x:state.x,y:state.y,d};navProgressWindow=0;
  }
 }
 // Monitor real position progress; request a fresh route only after a sustained stall.
 // Repath is throttled by the watchdog, preventing per-frame left/right oscillation.
 if(autoWatchdog){
  const decision=autoWatchdog.update({position:{x:state.x,y:state.y},target:{x:target.x,y:target.y},now:time,autonomous:!!state.autonomy,moving:true});
  if(decision.action==='repath'){
   awakeningPath=[];awakeningRoutes.clear();navProgressWindow=0;
   navProgressStart={x:state.x,y:state.y,d:dist(state,target)};
  }else if(decision.action==='abandon-target'){
   autoNav.failures=3;
  }
 }
 if(autoNav.failures>=3){
  if(blockedAutoGoals.size>256)blockedAutoGoals.clear();blockedAutoGoals.set(key,time+30000);autoRouteRetryAt=time+1200;
  if(target.id!==undefined)autoIgnore.set(target.id,Date.now()+90000);
  if(state.autoFreeJob){
   const failed=state.autoFreeJob.kind;
   haigenMind.failedJobs=haigenMind.failedJobs||{};
   haigenMind.failedJobs[failed]=Date.now()+90000;
   haigenMind.lastFailure={job:failed,reason:'blocked route',at:Date.now()};
   state.autoFreeJob=null;independentAgenda.remaining=0;
  }
  autoJobId='';autoResetNav();autoDestination=null;autoPause=1700;
  mindWrite('That route is blocked. I will choose somewhere else.','memory');
  return false;
 }
 return false;
}
// V208: temporary travel camp, separate from permanent structures and saves.
let travelCamp=null;
function campRoadDistance(x,y){
 let nearest=Infinity;
 for(const route of roadRoutes){
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y;
   const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
   nearest=Math.min(nearest,Math.hypot(x-a.x-dx*t,y-a.y-dy*t));
  }
 }
 return nearest;
}
function campDanger(x,y){
 const bossThreat=window.__swampBosses?.snapshot?.().some(b=>b.phase!=='hidden'&&b.phase!=='defeated'&&Math.hypot(x-b.x,y-b.y)<440)||false;
 const crab=window.__krakkle?.snapshot?.();
 const crabThreat=!!(crab&&crab.phase&&crab.phase!=='hidden'&&crab.phase!=='defeated'&&Number.isFinite(crab.x)&&Math.hypot(x-crab.x,y-crab.y)<440);
 const threatening=a=>animalAlive(a)&&
 ((a.kind==='wolf'||a.kind==='boar'&&state.story?.stage!==4)||hostileTypes.has(a.type))&&
 Math.hypot(x-a.x,y-a.y)<320;
 return bossThreat||crabThreat||beasts.some(threatening)||regionalWildlife.some(threatening)
 ||(spectorsActive()&&objects.some(o=>o.type==='specter'&&Math.hypot(x-(ghostBehaviour.get(o.id)?.x??o.x),y-(ghostBehaviour.get(o.id)?.y??o.y))<320));
}
function safeTravelCamp(x,y){
 if(!autoStand(x,y)||walkingLakeLevel(x,y)<1.14||islandDepth(x,y)<190)return false;
 if(campRoadDistance(x,y)<115||campDanger(x,y))return false;
 return !objects.some(o=>['tree','fir','bareTree','rock','bush','cactus','palm'].includes(o.type)&&Math.hypot(x-o.x,y-o.y)<95);
}
function autoSafeToRest(){return safeTravelCamp(state.x,state.y)}
function autoCampSpot(){
 let best=null,bestScore=Infinity;
 for(let ring=1;ring<=6;ring++)for(let i=0;i<20;i++){
  const angle=i*Math.PI/10+ring*.33,radius=ring*95;
  const p={x:state.x+Math.cos(angle)*radius,y:state.y+Math.sin(angle)*radius};
  if(safeTravelCamp(p.x,p.y)){const score=radius+campRoadDistance(p.x,p.y)*-.06;if(score<bestScore){bestScore=score;best=p;}}
 }
 return best;
}
function drawTravelCamp(){
 if(!travelCamp||!state.resting)return;
 const p=travelCamp,t=performance.now()*.005;
 ctx.save();ctx.translate(p.x+34,p.y+10);
 ctx.fillStyle='#372f28';ctx.beginPath();ctx.ellipse(0,5,27,11,0,0,Math.PI*2);ctx.fill();
 for(let i=0;i<7;i++){const a=i*Math.PI*2/7;ctx.fillStyle='#77736c';ctx.beginPath();ctx.arc(Math.cos(a)*19,Math.sin(a)*9+3,5,0,Math.PI*2);ctx.fill()}
 ctx.strokeStyle='#68432c';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-12,4);ctx.lineTo(12,-5);ctx.moveTo(12,4);ctx.lineTo(-12,-5);ctx.stroke();
 ctx.shadowColor='#ff9e37';ctx.shadowBlur=18;
 ctx.fillStyle='#f38a2d';ctx.beginPath();ctx.moveTo(-9,1);ctx.quadraticCurveTo(-12,-15,Math.sin(t)*5,-25);ctx.quadraticCurveTo(14,-10,9,1);ctx.fill();
 ctx.fillStyle='#ffe5a0';ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(1,-13-Math.sin(t)*3);ctx.lineTo(5,0);ctx.fill();
 ctx.restore();
}
function fireLoaded(f){return f.loaded===true||f.lit===true}
function loadCampfire(f,actor=state){if(fireLoaded(f)||dist(actor,f)>112||!state.woodStorageTier||state.woodStored<3)return false;state.woodStored-=3;f.loaded=true;f.lit=false;f.fuel=0;save();notify('🪵 Campfire loaded.');return true}
function lightCampfire(f,actor=state){if(!fireLoaded(f)||f.lit===true||dist(actor,f)>112)return false;f.lit=true;f.fuel=1200;save();notify('🔥 Campfire lit!');return true}
function tendFire(f,actor){
 if(!f||dist(actor,f)>112)return false;
 if(!fireLoaded(f))return loadCampfire(f,actor);
 return lightCampfire(f,actor);
}
function tickFire(f,dt){
 if(!f?.lit||!Number.isFinite(f.fuel))return;
 f.fuel-=dt/1000;
 if(f.fuel<=0){f.lit=false;f.loaded=false;f.fuel=0;save();notify('🔥 A fire has burned out.')}
}
function campsiteFire(){return state.structures.find(f=>f.kind==='campfire'&&dist(f,firstFire)<2)}
function campTasks(){return window.HaigenCampTasks({dist,state,cottage,fireLoaded,nightStrength,autoPlan,autoTravel,lightCampfire,loadCampfire,woodStoreLimit,woodPlot,save,notify,chickenNest,gardenSowChoice,gardenRipe,gardenPlot,gardenPlant,harvestGarden,autoCampSpot,startHaigenAction,set pause(v){autoPause=v}})}
function autoFireChore(dt){return campTasks().autoFireChore(dt)}
function autoCampChores(dt){return campTasks().autoCampChores(dt)}
function autoResourceWanted(){
 if(state.hunger<57&&state.food<1&&state.berries<3&&state.eggs<2&&state.vegetables<2)return 'bush';
 if(state.wood<5||state.woodStorageTier&&state.woodStored<3&&state.wood<9)return 'tree';
 if(state.stone<4)return state.tools.pickaxe?'rock':'tree';
 if(state.food<2&&state.mushrooms<3)return 'mushroom';
 if(state.berries<5)return 'bush';
 return mindChooseResource();
}
// V207: curiosity favours unfamiliar territory and progressively longer outings.
const haigenExplorationCells=new Set();
function autoExplore(){
 const adventurous=state.health>=65&&state.energy>=35&&state.hunger>=25;
 const reach=adventurous?2350:1050;
 const candidates=[];
 const add=(p)=>{
  if(!p||!autoStand(p.x,p.y))return;
  const d=dist(p,state);if(d<240||d>reach)return;
  const region=expandedRegion(p.x,p.y);
  const cell=Math.floor(p.x/500)+':'+Math.floor(p.y/500);
  const newRegion=region&&!haigenMind.visited.includes(region.id);
  const unfamiliar=!haigenExplorationCells.has(cell)&&!haigenMind.placeVisits[cell];
  const remembered=livingBrain().places[Math.floor(p.x/250)+':'+Math.floor(p.y/250)];
  const score=(newRegion?1250:0)+(unfamiliar?620:0)+Math.min(d,1700)*.27+(remembered?.reward||0)*25-(remembered?.danger||0)*260
   +Math.random()*260-Math.min(8,haigenMind.placeVisits[cell]||0)*85;
  candidates.push({p,score,cell});
 };
 for(const route of roadRoutes)for(const p of route)add(p);
 for(let i=0;i<48;i++){
  const angle=i*2.399963+Math.floor(time/36000)*.13;
  const radius=380+(i%8)*220;
  add({x:clamp(state.x+Math.cos(angle)*radius,WORLD_MIN+75,WORLD-75),
       y:clamp(state.y+Math.sin(angle)*radius,WORLD_MIN+75,WORLD-75)});
 }
 candidates.sort((a,b)=>b.score-a.score);
 if(!candidates.length)return null;
 const chosen=candidates[0];
 haigenExplorationCells.add(chosen.cell);
 if(haigenExplorationCells.size>160)haigenExplorationCells.delete(haigenExplorationCells.values().next().value);
 return chosen.p;
}


const lifeBlueprints={
 coop:{name:'Chicken Coop',plot:coopPlot,tier:'coopTier',stages:[{wood:2,stone:1,twigs:0,label:'Foundations'},{wood:3,stone:1,twigs:1,label:'Timber frame'},{wood:1,stone:1,twigs:1,label:'Roof and nesting boxes'}]},
 woodstore:{name:'Wood Storage',plot:woodPlot,tier:'woodStorageTier',stages:[{wood:2,stone:1,twigs:0,label:'Stone foundations'},{wood:3,stone:1,twigs:0,label:'Structural supports'},{wood:2,stone:1,twigs:0,label:'Weatherproof roof'}]}
};
let lifeBuilderBusy=false;
function lifeBlueprint(){return state.lifeProject?lifeBlueprints[state.lifeProject.kind]:null}
function lifeProjectSummary(){const p=state.lifeProject,b=lifeBlueprint();return b?b.name+' · '+(p.stage+1)+'/3: '+b.stages[p.stage].label:'No current project'}
function lifeChoose(){
 if(state.lifeProject)return state.lifeProject;
 const kind=!state.coopTier?'coop':!state.woodStorageTier?'woodstore':null;
 if(!kind)return null;
 state.lifeProject={kind,stage:0,work:0};const b=lifeBlueprints[kind];
 mindWrite('I have decided to build a '+b.name.toLowerCase()+'. I will work out what I need and do it myself.','idea');save();
 return state.lifeProject;
}
function lifeFinish(){
 const p=state.lifeProject,b=lifeBlueprint();if(!p||!b)return;
 if(p.kind==='coop'&&!state.coopTier){state.coopTier=1;state.henCount=Math.max(2,state.henCount||0);state.lastEggAt=Date.now();syncChickens()}
 if(p.kind==='woodstore'&&!state.woodStorageTier)state.woodStorageTier=1;
 if(!state.lifeProjectsDone.includes(p.kind))state.lifeProjectsDone.push(p.kind);
 mindEvent('build',b.name);mindWrite('I completed my '+b.name.toLowerCase()+'. I gathered the supplies and made a place of my own.','growth');
 memory('🏡 Haigen independently built '+b.name+'!');think('I built that '+b.name.toLowerCase()+' myself!',5000,true);
 state.lifeProject=null;lifeBuilderBusy=false;autoDestination=null;autoWaypoint=null;autoResetNav();autoPause=1600;save();
}
function lifeGather(need,dt){
 if(need==='twigs'&&state.wood>=woodCarryLimit){state.wood--;state.twigs+=2;autoPlan('split a log for kindling','project-kindling');save();return}
 if(need==='stone')return autoMineStone(dt);
 if(need==='wood'||need==='twigs')return autoGatherWood(dt);
 const type='tree',o=autoTarget(type);
 autoPlan('gather '+need+' for '+lifeBlueprint().name,'project-gather:'+need);
 if(!o){if(!autoWaypoint||dist(state,autoWaypoint)<100)autoWaypoint=autoExplore();if(autoWaypoint)autoTravel(autoWaypoint,dt,100,.12);return}
 if(dist(state,o)>76){autoTravel(o,dt,76,.13);return}
 if(!harvest(o)){autoIgnore.set(o.id,Date.now()+30000);return}
 if(type==='tree'){gainWood(state.tools.axe?4:2);state.twigs++;state.leaves++;mindEvent('gather','tree')}
 
 state.autoSteps++;autoPause=450;save();
}
function lifeProjectTick(dt){
 if(!state.autonomy||state.playerInstruction)return false;
 if(state.hunger<55&&state.food<1&&state.eggs<2&&state.vegetables<2&&state.berries<3)return false;
 const p=lifeChoose(),b=lifeBlueprint();if(!p||!b)return false;
 if(state[b.tier]){state.lifeProject=null;save();return false}
 const debris=remainingCampDebris();
 if(debris.length){
  autoPlan('clear the first campsite','project-clear');
  const target=debris.slice().sort((a,b)=>dist(a,state)-dist(b,state))[0];
  if(dist(state,target)>88)autoTravel(target,dt,88,.13);
  else{collectCampDebris(target);state.autoSteps++}
  return true;
 }
 const cost=b.stages[p.stage];
 const wood=state.wood+(state.woodStorageTier?state.woodStored:0);
 const missing=wood<cost.wood?'wood':state.stone<cost.stone?'stone':state.twigs<cost.twigs?'twigs':null;
 if(missing){lifeBuilderBusy=false;lifeGather(missing,dt);return true}
 const site={id:'build-'+p.kind,x:b.plot.x+88,y:b.plot.y+40};
 autoPlan('build '+b.name+': '+cost.label,'project-build:'+p.kind+':'+p.stage);
 if(dist(state,site)>65){lifeBuilderBusy=false;autoTravel(site,dt,65,.12);return true}
 lifeBuilderBusy=true;p.work=Math.min(2500,p.work+dt);
 if(p.work<2400)return true;
 if(availableCampWood()<cost.wood||state.stone<cost.stone||state.twigs<cost.twigs){p.work=0;lifeBuilderBusy=false;return true}
 if(!spendCampWood(cost.wood)){p.work=0;lifeBuilderBusy=false;return true}
 state.stone-=cost.stone;state.twigs-=cost.twigs;p.stage++;p.work=0;lifeBuilderBusy=false;state.autoSteps++;
 mindWrite('I have finished the '+cost.label.toLowerCase()+' for my '+b.name.toLowerCase()+'.','plan');
 if(p.stage>=3)lifeFinish();else{autoPause=650;save()}
 return true;
}


// Mining is a real, tool-gated journey. A boulder is never collected by hand.
// Accessible progression: pick up fallen logs first, then craft axes and picks.
function looseWoodReady(o){const at=Number(state.looseWoodTaken[o.seed])||0;return o.kind==='log'&&(!at||Date.now()-at>20*60000)}
function collectLooseWood(o){
 if(!looseWoodReady(o)||state.wood>woodCarryLimit-2)return false;
 state.looseWoodTaken[o.seed]=Date.now();gainWood(2);state.twigs++;state.autoSteps++;
 startHaigenAction('gather',550);
 if(!state.autonomy)notify('🪵 Picked up fallen timber and a twig.');
 save();return true;
}
function resourceTasks(){return window.HaigenResourceTasks({state,woodCarryLimit,woodlandDetails,looseWoodReady,canPlaceScenery,campsiteProtected,dist,startHaigenAction,save,autoPlan,autoTravel,collectLooseWood,autoTarget,startToolSwing,harvest,gainWood,autoExplore,collectStonePiece,cottage,autoCampSpot,spendCampWood,mindWrite,breakBoulder,get waypoint(){return autoWaypoint},set waypoint(v){autoWaypoint=v},set pause(v){autoPause=v}})}
function autoGatherWood(dt){return resourceTasks().autoGatherWood(dt)}
function autoMineStone(dt){return resourceTasks().autoMineStone(dt)}

// A varied purpose-driven life after the first three homestead structures.
// Repeatable jobs have finite time budgets; no permanent "collect rocks" loop.

// Small, permanent, useful projects after the chicken coop / garden / woodshed.
// Save-compatible standard structures, never another temporary journal wish.
function localTorchClarity(x,y){
 let light=0;for(const f of state.structures){if(f.lit===false)continue;const radius=f.kind==='trailLantern'?210:f.kind==='campfire'&&f.lit?245:0;if(radius)light=Math.max(light,1-Math.hypot(x-f.x,y-f.y)/radius);}
 return Math.max(0,light);
}
function nextHaigenTrailProject(){
 const spots=state.darkRouteNeeds||[];
 for(const p of spots.slice().sort((a,b)=>b.visits-a.visits)){
 if(localTorchClarity(p.x,p.y)>.12||campDanger(p.x,p.y))continue;
 for(let i=0;i<18;i++){const a=i*2.399,rad=45+i*5,x=Math.round(p.x+Math.cos(a)*rad),y=Math.round(p.y+Math.sin(a)*rad);if(placementAllowed(x,y)&&localTorchClarity(x,y)<.15)return {x,y,kind:'trailLantern',name:'Torch post '+Math.round(x/100)+','+Math.round(y/100)};}
 }return null;
}
let darknessMemoryClock=0;
function rememberDarkRoute(dt){
 if(nightStrength()<.45||homeInside||state.resting)return;
 darknessMemoryClock+=dt;if(darknessMemoryClock<4000)return;darknessMemoryClock=0;
 if(localTorchClarity(state.x,state.y)>.25)return;
 const spots=state.darkRouteNeeds||(state.darkRouteNeeds=[]);let p=spots.find(p=>dist(p,state)<180);if(p)p.visits++;else spots.push({x:state.x,y:state.y,visits:1});if(spots.length>40)spots.shift();
}
function autoBuildTrailProject(dt){return window.HaigenConstructionTasks.autoBuildTrailProject({nextHaigenTrailProject,placementAllowed,state,autoPlan,autoStand,dist,autoTravel,startHaigenAction,mindWrite,think,save},dt)}
// Persistent personal learning: outcomes, preferences and spatial experience.

// Living mind: emotional regulation, social bonds and persistent personal ambitions.
function livingAmbitionTable(){return {
 provider:{label:'become a dependable provider',steps:['fish','cook','garden']},
 artisan:{label:'become a skilled craftsman',steps:['forge','mine','craft','build']},
 naturalist:{label:'understand the living woodland',steps:['observe','net','explore']},
 explorer:{label:'become a knowledgeable explorer',steps:['explore','observe','story']},
 companion:{label:'care for my friends and home',steps:['friends','cook','build']}
}}
function livingInner(){
 const b=livingBrain();
 if(!b.emotions)b.emotions={confidence:50,contentment:60,fear:15,loneliness:15,frustration:0};
 if(!b.relationships)b.relationships={};
 if(!Array.isArray(b.ambitionHistory))b.ambitionHistory=[];
 return b;
}
function livingBond(name,event){
 const b=livingInner(),k=String(name||'friend').slice(0,64);
 const bond=b.relationships[k]||(b.relationships[k]={trust:50,affection:50,encounters:0});
 bond.encounters++;bond.last=Date.now();bond.lastEvent=event;
 bond.trust=clamp(bond.trust+(event==='rescue'?8:1),0,100);
 bond.affection=clamp(bond.affection+2,0,100);
 b.emotions.loneliness=Math.max(0,b.emotions.loneliness-20);
}
function livingChooseAmbition(){
 const b=livingInner();
 if(b.ambition&&livingAmbitionTable()[b.ambition.kind])return b.ambition;
 const choices=Object.entries(livingAmbitionTable()).map(([kind,a])=>{
  const interest=a.steps.reduce((n,k)=>n+(b.preferences[k]||0)+(b.skills[k]?.success||0)*.25,0)/a.steps.length;
  return {kind,score:4+interest+(kind==='explorer'?haigenMind.curiosity/50:kind==='companion'?haigenMind.kindness/50:haigenMind.patience/65)-(b.ambitionHistory.slice(0,2).some(x=>x.kind===kind)?3:0)+Math.random()*2};
 }).sort((a,c)=>c.score-a.score);
 const kind=choices[0].kind;
 b.ambition={kind,progress:{},started:Date.now(),lastProgress:Date.now()};
 mindWrite('I have decided I want to '+livingAmbitionTable()[kind].label+'. I will work towards it a little at a time.','plan');
 return b.ambition;
}
function livingAmbitionProgress(kind){
 const b=livingInner(),a=b.ambition;if(!a||!livingAmbitionTable()[a.kind])return;
 const plan=livingAmbitionTable()[a.kind];
 if(!plan.steps.includes(kind))return;
 a.progress[kind]=(a.progress[kind]||0)+1;a.lastProgress=Date.now();
 if(plan.steps.filter(k=>a.progress[k]>=1).length>=2&&Object.values(a.progress).reduce((n,v)=>n+v,0)>=5){
  b.ambitionHistory.unshift({kind:a.kind,completed:Date.now(),progress:{...a.progress}});
  b.ambitionHistory=b.ambitionHistory.slice(0,15);b.ambition=null;
  mindWrite('I have made real progress towards my ambition to '+plan.label+'. I am proud of what I learned.','achievement');
  b.emotions.confidence=clamp(b.emotions.confidence+10,0,100);
 }
}
let livingInnerClock=0;
function livingInnerTick(dt){
 if(!state.autonomy)return;
 livingInnerClock+=dt;if(livingInnerClock<8000)return;livingInnerClock=0;
 const b=livingInner(),e=b.emotions;
 const safe=!campDanger(state.x,state.y),well=Math.min(state.health,state.energy,state.hunger);
 e.fear=clamp(e.fear+(safe?-3:8),0,100);
 e.contentment=clamp(e.contentment+(well>65?2:-3),0,100);
 e.loneliness=clamp(e.loneliness+1,0,100);e.frustration=Math.max(0,e.frustration-1);
 if(well>65&&!state.resting&&!state.playerInstruction){
  if(b.ambition&&Date.now()-b.ambition.lastProgress>600000){
   b.ambitionHistory.unshift({kind:b.ambition.kind,paused:Date.now()});b.ambitionHistory=b.ambitionHistory.slice(0,15);b.ambition=null;
  }
  livingChooseAmbition();livingReview();
 }
}

function livingSocial(name,event,detail){
 const b=livingInner(),prior=b.relationships[name];
 livingBond(name,event);
 const bond=b.relationships[name];bond.lastDetail=String(detail||'').slice(0,160);
 if(!prior)mindWrite('I met '+name+'. '+(detail||''),'memory');
 else if(event==='trade'||event==='seed')mindWrite('I traded with '+name+'. '+detail,'memory');
 save();
}
let livingSocialTarget='',livingSocialAge=0,livingSocialRetry=0;
function livingSocialTick(dt){
 if(homeInside||state.resting||state.playerInstruction||state.health<70||state.energy<55||state.hunger<65||campDanger(state.x,state.y)||time<livingSocialRetry){livingSocialTarget='';livingSocialAge=0;return false}
 if(autoPause>0)return false;
 const b=livingInner();
 if(!livingSocialTarget){
  const candidates=[];
  if(nico.ready&&dist(nico,state)<700&&Date.now()>=((b.nicoVisitTime||0)+90000))candidates.push({key:'nico',score:(!state.metNico?4:1)+b.emotions.loneliness/50-dist(nico,state)/700});
  if(wanderer.ready&&dist(wanderer,state)<700&&Date.now()>=((b.traderVisitTime||0)+90000)){
   const surplus=wandererGoods.some(([f,q,p,reserve])=>(Number(state[f])||0)>=q+reserve);
   if(surplus||state.food<2&&atelier.purse>=3)candidates.push({key:'trader',score:2-dist(wanderer,state)/700});
  }
  candidates.sort((a,c)=>c.score-a.score);
  if(!candidates.length)return false;
  livingSocialTarget=candidates[0].key;livingSocialAge=0;
 }
 livingSocialAge+=dt;
 if(livingSocialAge>18000){livingSocialTarget='';livingSocialAge=0;livingSocialRetry=time+45000;autoResetNav();return false}
 const key=livingSocialTarget,person=key==='nico'?nico:wanderer;
 if(!person.ready){livingSocialTarget='';return false}
 autoPlan(key==='nico'?'visit Nico the Mothkeeper':'visit the travelling merchant','living-social-'+key);
 if(dist(state,person)>78){autoTravel(person,dt,76,.12);return true}
 if(key==='nico'){
  b.nicoVisitTime=Date.now();state.metNico=true;nicoAction('wave');
  livingSocial('Nico','visit','We met on the trail and greeted each other.');
 }else{
  b.traderVisitTime=Date.now();
  livingSocial('The Wanderer','visit','I visited the travelling merchant.');
  if(state.food<2&&atelier.purse>=3&&wandererTrade('food',1,3,true))notify('Haigen bought a meal for his travels.');
  else{
   const surplus=wandererGoods.find(([f,q,p,reserve])=>(Number(state[f])||0)>=q+reserve);
   if(surplus)wandererTrade(surplus[0],surplus[1],surplus[2],false);
  }
  wanderer.tradeWait=30000;
 }
 livingSocialTarget='';livingSocialAge=0;livingSocialRetry=time+45000;autoResetNav();autoPause=1200;return true;
}
function livingAnswer(q){
 const b=livingInner(),a=b.ambition,e=b.emotions;
 if(/unfinished|resume|interrupted/.test(q))return state.autoFreeJob?'I have an unfinished '+state.autoFreeJob.kind+' plan. I can continue it when my needs are met.':'I do not have an unfinished activity right now.';
 if(/advice|suggestion/.test(q))return b.advice?.length?'I remember your advice: '+b.advice[0].text:'I have not saved any specific advice yet.';
 if(/ambition|dream|goal|future|want to become/.test(q))return a?'I want to '+livingAmbitionTable()[a.kind].label+'. So far I have completed '+Object.values(a.progress).reduce((n,v)=>n+v,0)+' related activities.':'I have not settled on a new ambition yet.';
 if(/how are you|how do you feel|are you okay|emotion/.test(q))return 'I feel '+mindMood().toLowerCase()+'. My health is '+Math.round(state.health)+'%, food '+Math.round(state.hunger)+'% and energy '+Math.round(state.energy)+'%. '+(e.loneliness>50?'I would enjoy some company.':e.fear>50?'I want to stay somewhere safe.':e.frustration>50?'I think I need a change of activity.':'My current plan is to '+(haigenMind.lastGoal||'look after myself')+'.');
 if(/friend|trust|nico|wanderer|merchant|skölli|skolli|dylan|relationship/.test(q)){
  const entries=Object.entries(b.relationships),match=entries.find(([name])=>q.includes(name.toLowerCase()));
  if(match)return 'I have spent time with '+match[0]+' '+match[1].encounters+' times. '+(match[1].lastDetail||'I remember our time together.');
  return entries.length?'I remember spending time with '+entries.map(([name])=>name).join(', ')+'.':'I am still getting to know my neighbours and companions.';
 }
 if(/favourite place|favorite place|safe place|dangerous place/.test(q)){
  const dangerous=/danger/.test(q),places=Object.values(b.places).filter(p=>dangerous?p.danger>0:p.reward>0&&p.danger===0).sort((a,c)=>dangerous?c.danger-a.danger:c.reward-a.reward);
  const p=places[0];return p?'I remember a place in '+(expandedRegion(p.x,p.y)?.name||'the woodland')+'. '+(dangerous?'I was hurt there '+p.danger+' times.':'I have had '+p.reward+' good experiences there.'):'I have not gathered enough experience to choose a place yet.';
 }
 if(/what.*(garden|vegetable|crop)/.test(q))return state.gardenTier?'My garden is established. I have '+(state.vegetables||0)+' vegetables in my supplies.':'I have not established a garden yet.';
 if(/what.*(did you do|happened|accomplish)|recent adventure|last success|last failure/.test(q)){
  const h=b.history.find(x=>/failure/.test(q)?!x.success:/success/.test(q)?x.success:true);
  return h?'My recent '+h.kind+' activity in '+h.region+(h.success?' went well.':' did not go as planned. I will learn from it.'):'I have not recorded a completed activity yet.';
 }
 if(/skill|good at|best at/.test(q)){
  const skills=Object.entries(b.skills).sort((a,c)=>c[1].success-a[1].success);
  return skills.length?'I have had the most successful experiences with '+skills[0][0]+'. I have succeeded '+skills[0][1].success+' times.':'I am still learning what I am good at.';
 }
 return null;
}

function livingAdvice(message){
 const q=String(message).toLowerCase();
 if(!/\b(should|try|remember to|suggest|recommend|why not|be careful)\b/.test(q))return false;
 const topics={fish:/fish/,cook:/cook|meal|food/,wood:/wood|timber/,mine:/mine|stone/,garden:/garden|crop/,friends:/friend|companion/,explore:/explore|adventure/,craft:/craft|tool/,observe:/watch|observe|wildlife/};
 const kind=Object.keys(topics).find(k=>topics[k].test(q));
 const b=livingInner();if(!Array.isArray(b.advice))b.advice=[];
 const caution=/\b(avoid|careful|danger|don't|do not|never)\b/.test(q);
 if(!kind&&!caution)return false;
 b.advice.unshift({kind:kind||'explore',caution,text:String(message).slice(0,240),at:Date.now()});b.advice=b.advice.slice(0,30);
 return true;
}
function livingReview(){
 const b=livingInner(),h=b.history;
 if(!h.length)return;
 const last=h[0],previous=b.lastReviewCount||0,total=b.totalOutcomes||0;
 if(total-previous<5)return;
 b.lastReviewCount=total;
 const recent=h.slice(0,5),failures=recent.filter(x=>!x.success);
 const repeated=failures.find(x=>failures.filter(y=>y.kind===x.kind).length>=2);
 if(repeated){
  b.preferences[repeated.kind]=clamp((b.preferences[repeated.kind]||0)-.4,-4,4);
  mindWrite('I have struggled with '+repeated.kind+' more than once. I should change my approach and practise other skills first.','reflection');
 }else if(last.success){
  mindWrite('Looking back at my recent work, '+recent.filter(x=>x.success).length+' of my last '+recent.length+' activities went well. I want to build on that.','reflection');
 }
 save();
}
function livingJobResume(job,now){
 if(!job)return;
 if(job.lastActive&&now-job.lastActive>2000){
  job.startedAt=(job.startedAt||now)+(now-job.lastActive);
  if(job.startedLooking)job.startedLooking+=now-job.lastActive;
  if(job.lastActive&&now-job.lastActive>8000){
   const b=livingInner();b.resumedPlans=(b.resumedPlans||0)+1;
   autoResetNav();
   if(now-(b.lastResumeNote||0)>60000){b.lastResumeNote=now;mindWrite('I can return to my unfinished '+job.kind+' plan now.','memory')}
  }
 }
 job.lastActive=now;
}
function livingBrain(){
 const m=haigenMind;
 if(!m.livingBrain||typeof m.livingBrain!=='object')m.livingBrain={};
 const b=m.livingBrain;
 for(const k of ['skills','places','preferences'])if(!b[k]||typeof b[k]!=='object')b[k]={};
 if(!Array.isArray(b.history))b.history=[];
 return b;
}
function livingPlace(x=state.x,y=state.y){
 const b=livingBrain(),key=Math.floor(x/250)+':'+Math.floor(y/250);
 if(!b.places[key]){
  if(Object.keys(b.places).length>=180){const old=Object.keys(b.places).sort((a,c)=>(b.places[a].last||0)-(b.places[c].last||0))[0];delete b.places[old]}
  b.places[key]={x,y,visits:0,reward:0,danger:0,last:0};
 }
 return b.places[key];
}
function livingOutcome(kind,success){
 const b=livingBrain(),skill=b.skills[kind]||(b.skills[kind]={success:0,failure:0});
 const key=success?'success':'failure';skill[key]=Math.min(999,skill[key]+1);
 const p=livingPlace();p.last=Date.now();if(success)p.reward=Math.min(20,p.reward+1);
 b.preferences[kind]=clamp((Number(b.preferences[kind])||0)+(success?.25:-.5),-4,4);
 b.history.unshift({kind,success,day:1+Math.floor(state.daytime/180),region:expandedRegion(state.x,state.y)?.id||'woodland'});
 b.history=b.history.slice(0,50);b.totalOutcomes=(b.totalOutcomes||0)+1;
 const e=livingInner().emotions;e.confidence=clamp(e.confidence+(success?2:-2),0,100);e.frustration=clamp(e.frustration+(success?-3:7),0,100);if(success)livingAmbitionProgress(kind);
}
function livingJobScore(choice){return window.HaigenLivingJobScore(choice,{livingBrain,state,nightStrength,livingInner,livingAmbitionTable});}
let livingObserveClock=0,livingLastCell='';
function livingObserve(dt){
 if(!state.autonomy||homeInside)return;
 livingObserveClock+=dt;if(livingObserveClock<5000)return;livingObserveClock=0;
 const key=Math.floor(state.x/250)+':'+Math.floor(state.y/250);
 if(key===livingLastCell)return;livingLastCell=key;
 const p=livingPlace();p.visits++;p.last=Date.now();
 if(p.visits===3&&p.reward>=2&&p.danger===0)mindWrite('I keep returning to this part of '+(expandedRegion(state.x,state.y)?.name||'the woodland')+'. It has been good to me.','reflection');
}
window.__livingHaigenMind=()=>JSON.parse(JSON.stringify(livingBrain()));
function autoFreedomTick(dt){
 if(!state.autonomy||state.playerInstruction)return false;
 const now=Date.now();
 let job=state.autoFreeJob;
 livingJobResume(job,now);
 if(job&&(!['mine','dig','fish','cook','explore','forge','wood','garden','net','build','craft','observe','friends','story'].includes(job.kind)||now-(job.startedAt||now)>85000)){
  if(now-(job.startedAt||now)>85000){
   haigenMind.failedJobs=haigenMind.failedJobs||{};
   haigenMind.failedJobs[job.kind]=now+90000;livingOutcome(job.kind,false);
   haigenMind.lastFailure={job:job.kind,reason:'task timed out',at:now};
   mindWrite('My '+job.kind+' plan took too long. I will try something different before returning to it.','memory');
  }
  state.autoFreeJob=null;job=null;
 }
 if(!job){
  const selected=window.HaigenSelectJob(now,{state,haigenMind,gardenRipe,nextHaigenTrailProject,haigenAIPlan,livingJobScore,haigenAI});
  job={kind:selected,startedAt:now,lastActive:now,steps:0,startX:state.x,startY:state.y};
  state.autoFreeJob=job;
  const labels={dig:'digging for hidden woodland treasures',mine:'mining stone for new projects',forge:'making a useful pickaxe',fish:'catching food with my rod',cook:'cooking a proper meal',explore:'finding somewhere new',wood:'chopping firewood',garden:'tending my vegetables',net:'studying frogs and releasing them',build:'building lanterns and signs along the trails',craft:'inventing useful equipment',observe:'learning about the wildlife',friends:'spending time with Dylan and Skölli',story:'investigating the Silent Pond mystery'};
  mindWrite('My next job is '+labels[job.kind]+'. I want to accomplish something useful.','plan');
  autoDestination=null;autoWaypoint=null;autoResetNav();save();
 }
 job.steps++;
 const finish=(message)=>{
  if(message)mindWrite(message,'reflection');
  const success=!!message&&!/did not|need |more materials|could not|failed/i.test(message);livingOutcome(job.kind,success);
  if(haigenMind.failedJobs)delete haigenMind.failedJobs[job.kind];
  haigenMind.lastCompletedJob={kind:job.kind,at:Date.now()};
  state.autoFreeJob=null;autoDestination=null;autoWaypoint=null;autoPause=800;save();return true;
 };
 if(job.kind==='dig')return autoDiggingTick(dt,job,finish);
 if(job.kind==='friends'){
  const friend=companions[(Math.floor(haigenMind.actions)+state.autoSteps)%companions.length];
  if(!friend)return finish();
  autoPlan('check on '+friend.name,'friend:'+friend.name);
  if(dist(state,friend)>100){autoTravel(friend,dt,96,.11);return true}
  if(!job.startedLooking)job.startedLooking=now;
  if(now-job.startedLooking<1800){autoPause=150;return true}
  haigenMind.habits.companionship++;livingBond(friend.name,'visit');
  const lines=friend.kind==='rabbit'?'Dylan is always curious. I think he likes discovering things with me.':'Skölli watches over us. I am glad he is here.';
  mindWrite(lines,'reflection');think('Good to spend some time with '+friend.name+'!',3400,true);
  state.autoSteps++;return finish('I checked on '+friend.name+' and spent time with my friend.');
 }
 if(job.kind==='observe'){
  const nearby=[
   ...regionalWildlife.filter(a=>animalAlive(a)&&!hostileTypes.has(a.type)&&
    !['watcher','ashCreeper','scuttleback'].includes(a.type)&&dist(a,state)<900).map(a=>({x:a.x,y:a.y,type:a.type||'animal'})),
   ...woodlandCritters.filter(a=>['squirrel','butterfly'].includes(a.kind)&&dist(a,state)<650).map(a=>({x:a.x,y:a.y,type:a.kind})),
   ...birds.filter(a=>dist(a,state)<550).map(a=>({x:a.x,y:a.y,type:'bird'}))
  ].sort((a,b)=>dist(a,state)-dist(b,state));
  const animal=nearby[0];
  if(!animal)return finish('I looked for wildlife but did not find any nearby.');
  autoPlan('observe a '+animal.type+' without disturbing it','observe:'+animal.type);
  if(dist(state,animal)>145){autoTravel(animal,dt,145,.10);return true}
  if(!job.startedLooking)job.startedLooking=now;
  if(now-job.startedLooking<2500){autoPause=150;return true}
  haigenMind.curiosity=clamp(haigenMind.curiosity+.35,0,100);
  mindWrite('I watched a '+animal.type+' in its natural home. It is amazing how much the forest does without me.','discovery');
  state.autoSteps++;return finish('I watched a '+animal.type+' and learned something new.');
 }
 if(job.kind==='story'){
  const step=storyStep(),place=step?.place;
  if(!place||!Number.isFinite(place.x)||!Number.isFinite(place.y))return finish();
  autoPlan('investigate '+step.title.toLowerCase(),'story-explore:'+state.story.stage);
  const d=dist(state,place);
  if(d>95){autoTravel(place,dt,92,.12);return true}
  const previous=state.story.stage;
  if(storyInteract()&&state.story.stage!==previous){
   state.autoSteps++;return finish('I investigated the mystery and made progress myself.');
  }
  mindWrite('I reached '+step.title.toLowerCase()+'. I need to decide what to do next.','mystery');
  return finish();
 }
 if(job.kind==='craft'){
  const kinds=[['axe',2,2,0],['net',2,0,3],['torch',2,1,0],['shovel',4,0,2]];
  const entry=kinds.find(([kind])=>!(state.tools[kind]>0));
  if(!entry)return finish();
  const [kind,wood,stone,twigs]=entry;
  autoPlan('make my own '+kind,'freedom-craft:'+kind);
  if(state.wood<wood||state.stone<stone||state.twigs<twigs)return finish('I need to gather more materials before making my '+kind+'.');
  if(dist(state,cottage)>190){autoTravel(autoCampSpot(),dt,170,.12);return true}
  state.wood-=wood;state.stone-=stone;state.twigs-=twigs;state.tools[kind]=1;
  startHaigenAction('craft',1000);mindEvent('build','a '+kind);state.autoSteps++;
  return finish('I made my own '+kind+' with resources I found.');
 }
 if(job.kind==='forge'||job.kind==='mine'){
  if(job.kind==='mine'&&state.stone>=8)return finish('The stone supply is ready for my next building idea.');
  autoMineStone(dt);
  if(state.tools.pickaxe&&job.kind==='forge')return finish('I made a pickaxe. Now I can start proper mining.');
  return true;
 }
 if(job.kind==='cook'){
  if(state.food>=4)return finish('I cooked enough meals for a few journeys.');
  if(state.fish||state.fishRoast){if(fishRoastDrive(dt))return true;}const ingredients=[['rawMeat',1],['eggs',2],['vegetables',3],['mushrooms',3],['berries',3]];
  const choice=ingredients.find(([name,n])=>state[name]>=n);
  if(!choice)return finish();
  autoPlan('prepare a hot meal','freedom-cooking');
  if(dist(state,cottage)>190){autoTravel({x:cottage.x,y:cottage.y+85,id:'freedom-cook-home'},dt,100,.12);return true}
  state[choice[0]]-=choice[1];state.food++;startHaigenAction('cook',1100);state.autoSteps++;save();
  return finish('I cooked food instead of just gathering more ingredients.');
 }
 if(job.kind==='fish'){
  if(state.fish>=4)return finish('Fishing gave us enough food for supper.');
  autoPlan('find a shoreline for fishing','freedom-fishing');
  if(!nearFishableWater(state.x,state.y)){
   if(dist(state,jettyPlot)>140){autoTravel(jettyPlot,dt,120,.12);return true}
   return finish('I need a safe stretch of shoreline to cast.');
  }
  if(!state.castAt){haigenUseRod();autoPause=1300;return true}
  if(Date.now()>=state.biteAt){const before=state.fish;haigenUseRod();return finish(state.fish>before?'I landed a fish myself. Maybe I can cook it later.':'I did not catch a fish this time.')}
  autoPause=850;return true;
 }
 if(job.kind==='wood'){
  if(state.wood>=10)return finish('I collected timber for future buildings.');
  autoGatherWood(dt);return true;
  const tree=autoTarget('tree');
  if(!tree)return finish();
  autoPlan('cut timber for the homestead','freedom-wood');
  if(dist(state,tree)>110){autoTravel(tree,dt,105,.12);return true}
  if(!state.tools.axe){return finish()}
  const hit=(Number(state.treeHits[tree.id])||0)+1;state.treeHits[tree.id]=hit;
  startToolSwing('axe');autoPause=410;
  if(hit>=3){delete state.treeHits[tree.id];harvest(tree);gainWood(4);state.twigs+=2;state.autoSteps++;save()}
  return true;
 }
 if(job.kind==='build'){
  const progress=autoBuildTrailProject(dt);
  if(progress==='built')return finish('I built a new landmark by myself. I can find my way home more easily now.');
  if(progress==='travelling')return true;
  return finish();
 }
 if(job.kind==='garden'){
  if(!state.gardenTier||!gardenRipe())return finish();
  autoPlan('harvest my vegetable beds','freedom-garden');
  if(dist(state,gardenPlot)>110){autoTravel(gardenPlot,dt,110,.12);return true}
  if(harvestGarden())return finish('The vegetables I planted are ready. I can cook with these.');
  return finish();
 }
 if(job.kind==='net'){
  autoPlan('observe and care for pond creatures','freedom-net');
  if(state.carriedFrogId>=0){
   if(!frogs[state.carriedFrogId]){state.carriedFrogId=-1;return finish()}
   if(dist(state,pond)>290){autoTravel({x:pond.x,y:pond.y},dt,245,.13);return true}
   if(haigenUseNet())return finish('I carried a frog back to its home and released it safely.');
   return finish();
  }
  const frog=frogs.filter(f=>(!f.safeUntil||time>=f.safeUntil)&&dist(f,state)<650).sort((a,b)=>dist(a,state)-dist(b,state))[0];
  if(!frog)return finish();
  if(dist(state,frog)>92){autoTravel(frog,dt,92,.11);return true}
  haigenUseNet();autoPause=650;return true;
 }
 // Exploration is a concrete route, not an extra resource pickup.
 autoPlan('travel to an unexplored place','freedom-explore');
 if(!autoWaypoint)autoWaypoint=autoExplore();
 if(!autoWaypoint)return finish();
 if(autoTravel(autoWaypoint,dt,95,.13)){
  const cell=Math.floor(state.x/500)+':'+Math.floor(state.y/500);haigenMind.placeVisits[cell]=(haigenMind.placeVisits[cell]||0)+1;
  mindEvent('discover',expandedRegion(state.x,state.y)?.id||'woodland');
  return finish('I reached a place I had not properly explored. I wonder what I can build here.');
 }
 return true;
}

// V134 · Independent decisions are based on needs, personality and recent actions.
const independentAgenda={kind:'',remaining:0,recent:[]};
function independentChoiceTick(dt){
 independentAgenda.remaining-=dt;
 if(independentAgenda.remaining<=0){
  const inCamp=dist(state,cottage)<510;
  const phase=(state.daytime%180+180)%180;
  const morning=phase<45,evening=phase>=81&&phase<135;
  const chores=inCamp&&(
   state.woodStorageTier&&state.wood>=9&&state.woodStored<woodStoreLimit()||
   state.coopTier&&state.nestEggs>=2||
   state.gardenTier&&gardenRipe()||
   state.food<2&&(state.rawMeat||state.vegetables>=3||state.eggs>=2||state.fish||state.mushrooms>=3||state.berries>=6));
  const unbuilt=!state.coopTier||!state.woodStorageTier;
  const weights=[
   ['build',unbuilt?1.5+haigenMind.patience/75:0],
   ['chores',chores?1.7+(state.hunger<75?0.5:0)+(morning||evening?3:0):0],
   ['adventure',(2.3+haigenMind.curiosity/38+(state.energy>65?.8:0))*(inCamp&&chores&&(morning||evening)?.45:1)]
  ].map(([kind,weight])=>({kind,weight:Math.max(0,weight)*(independentAgenda.recent.includes(kind)?0.45:1)}));
  // Needs-aware planner: don't choose another adventure when survival or camp work needs attention.
  const intent=mindChooseIntent();
  const canPrepareFood=state.food<2&&(state.rawMeat||state.vegetables>=3||state.eggs>=2||state.fish||state.mushrooms>=3||state.berries>=6);
  let total=weights.reduce((a,b)=>a+b.weight,0),pick=Math.random()*total,chosen='adventure';
  for(const option of weights){pick-=option.weight;if(pick<=0){chosen=option.kind;break}}
  if(intent.kind==='eat'&&inCamp&&canPrepareFood)chosen='chores';
  else if((intent.kind==='recover'||intent.kind==='rest'||intent.kind==='heal')&&chosen==='adventure')chosen=inCamp&&chores?'chores':'build';
  independentAgenda.kind=chosen;
  independentAgenda.remaining=chosen==='build'?29000:chosen==='adventure'?24000:14000;
  independentAgenda.recent=[chosen,...independentAgenda.recent].slice(0,2);
  const motivations={build:'work on the homestead',chores:'look after camp',adventure:'follow my curiosity'};
  haigenMind.lastDecision={kind:chosen,need:intent.kind,region:intent.region,at:Date.now()};
  haigenMind.lastGoal=motivations[chosen];
  if(time>(haigenMind.lastIndependentNoteAt||0)+13000){
   haigenMind.lastIndependentNoteAt=time;
   mindWrite('I chose to '+motivations[chosen]+' because it feels important to me.','plan');
  }
  autoDestination=null;autoWaypoint=null;autoResetNav();autoJobId='';
 }
 const kind=independentAgenda.kind;
 const acted=kind==='build'?lifeProjectTick(dt):kind==='chores'?autoCampChores(dt):autoFreedomTick(dt);
 if(acted)return true;
 independentAgenda.remaining=0;
 return autoFreedomTick(dt);
}
window.__independentHaigen=()=>({agenda:independentAgenda.kind,remaining:Math.round(independentAgenda.remaining),recent:independentAgenda.recent.slice(),freedomJob:state.autoFreeJob?.kind||null,curiosity:haigenMind.curiosity});
// V140: autonomous equipment is the real equipped slot, not only a sprite override.
let autoDefenseNextAt=0;
function autoEquipForWork(){
 if(!state.autonomy)return;
 const kind=state.autoFreeJob?.kind;
 const desired=kind==='dig'?'shovel':kind==='mine'?'pickaxe':kind==='wood'?'axe':kind==='fish'?'rod':kind==='net'?'net':
  kind==='garden'?'shovel':kind==='build'?'hammer':null;
 const owned=desired==='rod'?state.fishingRod:desired&&state.tools[desired]>0;
 if(owned&&state.equipped!==desired){state.equipped=desired;renderHotbar()}
}
function autoDefendSelf(){
 if(!state.autonomy||state.resting||state.health<30||time<autoDefenseNextAt)return false;
 const threat=[...beasts,...regionalWildlife].filter(a=>
  ((a.kind==='wolf'||a.kind==='boar')||hostileTypes.has(a.type))&&animalAlive(a)&&dist(a,state)<88)
  .sort((a,b)=>dist(a,state)-dist(b,state))[0];
 if(!threat)return false;
 const weapon=state.tools.axe?'axe':state.tools.pickaxe?'pickaxe':'hands';
 if(state.equipped!==weapon){state.equipped=weapon;renderHotbar()}
 if(weapon!=='hands')startToolSwing(weapon);
 hurtAnimal(threat,weapon==='axe'?3:weapon==='pickaxe'?2:1);
 autoDefenseNextAt=time+1000;
 autoPlan('defend myself from danger','defense');
 return true;
}
// V307: autonomous research goal, bounded to safe moments in normal play.
state.runeNextAttemptAt=Number(state.runeNextAttemptAt)||0;
state.runeResearchVisits=Number(state.runeResearchVisits)||0;
state.runeCuriosity=Number.isFinite(state.runeCuriosity)?Math.max(0,Math.min(100,state.runeCuriosity)):42;
state.runeQuestions=Array.isArray(state.runeQuestions)?state.runeQuestions.filter(q=>q&&typeof q.topic==='string').slice(-25):[];
state.runeRecentTopics=Array.isArray(state.runeRecentTopics)?state.runeRecentTopics.slice(-15):[];
let runeCuriosityClock=0;
function runeCuriosityTick(dt){
 if(document.hidden||!state.autonomy)return;
 runeCuriosityClock+=dt;
 if(runeCuriosityClock<12000)return;
 runeCuriosityClock=0;
 state.runeCuriosity=Math.min(100,state.runeCuriosity+2);
 if(state.runeCuriosity>=75&&state.runeQuestions.length===0){
  const subjects=['Ecology','Astronomy','Botany','Animal behaviour','Geology','Weather','Mycology','History of agriculture'];
  const candidate=subjects.find(t=>!state.runeRecentTopics.includes(t))||subjects[Math.floor(Math.random()*subjects.length)];
  state.runeQuestions.push({topic:candidate,why:'I want to understand something new about the world.',at:Date.now()});
  mindWrite('A question is growing in my mind: what can I learn about '+candidate+'?','idea');
 }
}
let runeJourneyActive=false,runeJourneyStartedAt=0,runeJourneyPending=false;
// V309: he earns study time by finishing nearby household responsibilities.
let runeChoreThoughtAt=0;
function runeOutstandingChores(){
 if(Math.hypot(state.x-cottage.x,state.y-cottage.y)>560)return [];
 const jobs=[];
 if(state.woodStorageTier&&state.wood>=9&&state.woodStored<woodStoreLimit())jobs.push('put away the firewood');
 if(state.coopTier&&state.nestEggs>=2)jobs.push('collect the eggs');
 if(state.gardenTier&&gardenRipe())jobs.push('pick the vegetables');
 if(state.food<2&&(state.rawMeat||state.vegetables>=3||state.eggs>=2||state.fish||state.mushrooms>=3||state.berries>=6))jobs.push('prepare some food');
 return jobs;
}
function autonomousRuneTick(dt){
 if(!state.autonomy||document.hidden||state.playerInstruction||state.health<78||state.energy<65||state.hunger<65||state.resting||state.poisonMs>0){
  if(runeJourneyActive){runeJourneyActive=false;autoResetNav()}
  return false;
 }
 const now=Date.now();
 if(!runeJourneyActive){
  // Occasional curiosity-driven visits, never every frame and never immediately on load.
  if(now<state.runeNextAttemptAt||state.runeCuriosity<60)return false;
  const chores=runeOutstandingChores();
  if(chores.length){
   // Let the existing chore planner perform the actual work instead of teleporting rewards.
   if(time>runeChoreThoughtAt+25000){runeChoreThoughtAt=time;think('Just '+chores[0]+'... then I can get back to the runestone!',4500,true)}
   independentAgenda.kind='chores';independentAgenda.remaining=Math.max(independentAgenda.remaining,15000);
   return false;
  }
  state.runeNextAttemptAt=now+4*60000;
  runeJourneyActive=true;runeJourneyStartedAt=now;
  if(time>runeChoreThoughtAt+12000){runeChoreThoughtAt=time;think('Jobs done! Time for the runestone. I have questions!',4600,true)}
  autoDestination=null;autoWaypoint=null;autoResetNav();
  const topic=runeChosenTopic();
  mindWrite('I want to visit the runestone and find out more about '+topic+'.','plan');
  think('I wonder what the runestone knows about '+topic+'?',4700,true);
 }
 if(now-runeJourneyStartedAt>100000){
  runeJourneyActive=false;autoResetNav();
  mindWrite('The journey to the runestone was difficult. I will try again later.','reflection');
  return false;
 }
 const approach={x:ruins.x,y:ruins.y+113,id:'rune-approach'};
 if(Math.hypot(state.x-approach.x,state.y-approach.y)>55){
  autoPlan('travel to the Runestone of Knowledge','research');
  autoTravel(approach,dt,50,.13);return true;
 }
 runeJourneyActive=false;autoResetNav();
 if(!runeJourneyPending){
  runeJourneyPending=true;
  const topic=runeChosenTopic();
  think('Runestone, teach me about '+topic+'.',4800,true);
  runeLookup(topic).finally(()=>{runeJourneyPending=false});
 }
 state.runeNextAttemptAt=Date.now()+4*60000;
 return true;
}
// Hunger takes precedence over optional exploration and chores.
let hungerTarget=null,hungerSearchAt=0,hungerRouteAge=0;

const fishRoastArt=new Image();fishRoastArt.src='./assets/fish-cooking-stages.png';
function fishRoastStage(){const p=state.fishRoast;if(!p)return -1;return p.elapsed>=75000?3:p.elapsed>=30000?2:p.elapsed>=15000?1:0}
function fishRoastTick(dt){const p=state.fishRoast;if(!p)return;const f=campsiteFire();
 if(!f||p.x!==f.x||p.y!==f.y){
  if(f){p.x=f.x;p.y=f.y}else{state.fish++;state.fishRoast=null}
  save();return;
 }
 if(f?.lit&&p.elapsed<75000){p.elapsed+=Math.min(dt,100);if(p.elapsed>=75000){p.elapsed=75000;livingMemory('I left my fish over the fire too long. Next time I must collect it sooner.')}}}
function drawFishRoast(){const p=state.fishRoast,a=fishRoastArt;if(!p||!a.complete||!a.naturalWidth)return;const w=a.naturalWidth/4,h=a.naturalHeight;ctx.drawImage(a,fishRoastStage()*w,0,w,h,p.x-65,p.y-115,125,125*h/w)}
function interactFishRoast(f){
 if(!f||f!==campsiteFire()||homeInside||dist(state,f)>160){notify('Take the fish to the campsite fire.');return false}
 const p=state.fishRoast;
 if(p){if(p.x!==f.x||p.y!==f.y){notify('A fish is already roasting at another fire.');return false}
 const stage=fishRoastStage();if(stage<2){notify('🐟 Still cooking. Give it a little longer.');return false}
 state.fishRoast=null;if(stage===2){state.food++;livingMemory('I collected my grilled fish before it burnt.');notify('🐟 Grilled fish collected!')}else{notify('The fish burnt. Discarded.');save()}save();return true}
 if(!state.fish){notify('Catch a fish first.');return false}
 if(!f.lit){notify('Light the campfire first.');return false}
 state.fish--;state.fishRoast={x:f.x,y:f.y,elapsed:0};startHaigenAction('cook',1100);notify('🐟 Fish hung over the fire.');save();return true;
}
let fishingShore=null,fishingSearchAt=0;
function survivalFishing(dt){
 if(!state.fishingRod||state.food||state.fish||state.fishRoast||state.hunger>65||state.hunger<20||state.playerInstruction)return false;
 if(nearFishableWater(state.x,state.y)){fishingShore=null;autoPlan('catch fish for supper','survival-fishing');if(!state.castAt||Date.now()>=state.biteAt)haigenUseRod();return true}
 if(!fishingShore&&Date.now()>=fishingSearchAt){fishingSearchAt=Date.now()+15000;for(let radius=80;radius<=1600&&!fishingShore;radius+=80){for(let a=0;a<24;a++){const x=state.x+Math.cos(a*Math.PI/12)*radius,y=state.y+Math.sin(a*Math.PI/12)*radius;if(x<WORLD_MIN+60||y<WORLD_MIN+60||x>WORLD-60||y>WORLD-60||blockedBySolid(x,y)||!nearFishableWater(x,y))continue;fishingShore={x,y,id:'survival-shore',until:Date.now()+45000};break}}}
 if(!fishingShore)return false;if(Date.now()>fishingShore.until){fishingShore=null;return false}autoPlan('walk to the shore to fish','survival-fishing');autoTravel(fishingShore,dt,12);return true;
}
function fishRoastDrive(dt){
 if(homeInside||state.resting||state.playerInstruction)return false;
 const p=state.fishRoast;
 if(p){if(fishRoastStage()<2){if(state.hunger<60){autoPlan('watch my fish cook','fish-wait');autoTravel(p,dt,95);return true}return false}
 autoPlan('collect my fish from the fire','fish-collect');if(!autoTravel(p,dt,95))return true;
 interactFishRoast(state.structures.find(f=>f.kind==='campfire'&&f.x===p.x&&f.y===p.y));autoPause=800;return true}
 if(!state.fish||state.food>=2||state.hunger>=85)return false;
 const f=campsiteFire();if(!f)return false;
 autoPlan('cook fish over my campfire','fish-cook');if(!autoTravel(f,dt,95))return true;
 if(!f.lit){if(!fireLoaded(f)&&!loadCampfire(f)){autoGatherWood(dt);return true}lightCampfire(f);return true}
 interactFishRoast(f);return true;
}

function hungerDrive(dt){
 if(state.hunger>=80){state.hungerSeeking=false;hungerTarget=null;hungerRouteAge=0;return false}
 if(state.hunger>60&&!hungerTarget&&!state.hungerSeeking)return false;
 state.hungerSeeking=true;
 if(autoPause>0){autoPause=Math.max(0,autoPause-dt);return true}
 if(campDanger(state.x,state.y)&&mindRetreat(dt))return true;
 const snack=state.eggs>=2||state.vegetables>=2||state.berries>=3;
 if(state.food>0||(state.hunger<=20&&snack)){
  autoPlan('eat to restore my strength','hunger-eat');eatFood();autoPause=950;livingMemory('I ate some food and restored my strength.');
  if(state.hunger>=80){state.hungerSeeking=false;hungerTarget=null;hungerRouteAge=0}
  return true;
 }
 const recipes=[['rawMeat',1,'roast'],['vegetables',3,'garden stew'],['eggs',2,'eggs'],['mushrooms',3,'mushroom stew'],['berries',6,'berry meal']];
 const meal=recipes.find(([k,n])=>(state[k]||0)>=n);
 if(meal){
  const fire=state.structures.find(f=>f.kind==='campfire'&&dist(f,cottage)<510);
  const destination=fire||{x:cottage.x,y:cottage.y+85,id:'hunger-home'};
  autoPlan('return to camp to cook','hunger-camp');
  if(dist(state,destination)>105){autoTravel(destination,dt,100);return true}
  if(fire&&!fire.lit){
   if(!fireLoaded(fire)){if(!loadCampfire(fire)){if(state.wood>=3){state.wood-=3;fire.loaded=true;save()}else{autoGatherWood(dt);return true}}}
   if(!lightCampfire(fire))return true;
   autoPause=1000;return true;
  }
  state[meal[0]]-=meal[1];state.food++;startHaigenAction('cook',1100);autoPause=1200;state.autoSteps++;livingMemory('I returned to camp and cooked '+meal[2]+'.');notify('🍲 Haigen cooked '+meal[2]+'.');return true;
 }
 if(state.gardenTier&&gardenRipe()){autoPlan('harvest food from my garden','survival-harvest');if(dist(state,gardenPlot)>115){autoTravel(gardenPlot,dt,115);return true}if(harvestGarden()){livingMemory('I harvested vegetables because I needed food.');autoPause=800;return true}}
 if(wanderer.ready&&atelier.purse>=3&&dist(state,wanderer)<450){autoPlan('buy a meal from the travelling trader','survival-buy');if(dist(state,wanderer)>=85){autoTravel(wanderer,dt,75);return true}if(wandererTrade('food',1,3,true)){autoPause=800;return true}}
 if(hungerTarget&&(state.removed.includes(hungerTarget.id)||(hungerTarget.type==='bush'&&!berryReady(hungerTarget)))){hungerTarget=null;hungerRouteAge=0}
 if(hungerTarget){hungerRouteAge+=dt;if(hungerRouteAge>25000){autoIgnore.set(hungerTarget.id,Date.now()+30000);hungerTarget=null;hungerRouteAge=0;autoResetNav()}}
 if(!hungerTarget&&time>=hungerSearchAt){hungerSearchAt=time+1000;hungerTarget=autoTarget('bush')||autoTarget('mushroom');hungerRouteAge=0}
 if(hungerTarget){
  autoPlan('forage for food','hunger-forage:'+hungerTarget.id);
  if(dist(state,hungerTarget)>74){autoTravel(hungerTarget,dt,74);return true}
  const target=hungerTarget;hungerTarget=null;hungerRouteAge=0;autoResetNav();
  if(harvest(target)){if(target.type==='mushroom')gatherMushroom(target);state.autoSteps++;save()}else autoIgnore.set(target.id,Date.now()+30000);
  autoPause=800;return true;
 }
 if(snack){eatFood();autoPause=950;return true}
 autoPlan('search for edible plants','hunger-search');
 if(!autoWaypoint||dist(state,autoWaypoint)<95)autoWaypoint=autoExplore();
 if(autoWaypoint)autoTravel(autoWaypoint,dt,95);
 return true;
}

// Living Haigen: anticipation, preparation and actual outcome memories.
let livingTarget=null,livingTargetAge=0,livingScanAt=0,livingHomeAge=0,livingHomeRetry=0;
function livingMemory(text,type='memory'){
 mindWrite(text,type);save();
}
function livingForage(kind,dt){
 if(livingTarget&&(livingTarget.type!==kind||state.removed.includes(livingTarget.id)||(kind==='bush'&&!berryReady(livingTarget)))){livingTarget=null;livingTargetAge=0}
 if(livingTarget){livingTargetAge+=dt;if(livingTargetAge>25000){autoIgnore.set(livingTarget.id,Date.now()+30000);livingTarget=null;livingTargetAge=0;autoResetNav()}}
 if(!livingTarget&&time>=livingScanAt){livingScanAt=time+1200;livingTarget=autoTarget(kind);livingTargetAge=0}
 if(!livingTarget)return false;
 const target=livingTarget;
 if(dist(state,target)>74){autoTravel(target,dt,74);return true}
 livingTarget=null;livingTargetAge=0;autoResetNav();
 if(harvest(target)){
  if(kind==='flower')gatherFlower(target);else if(kind==='mushroom')gatherMushroom(target);
  state.autoSteps++;autoPause=800;save();
 }else autoIgnore.set(target.id,Date.now()+30000);
 return true;
}
function livingPreparation(dt){
 if(homeInside||state.resting||state.playerInstruction)return false;
 if(autoPause>0)return false;
 if(state.landingInvestigationRequested&&state.health>75&&state.energy>65&&state.hunger>65){const p=landingSite();if(p){autoPlan('investigate my old longboat','landing-investigate');if(autoTravel({x:p.x,y:p.y+240,id:'landing-investigate'},dt,30)){state.landingInvestigationRequested=false;state.landingInvestigated=true;livingMemory('I investigated the wreck that brought me here. My earlier life remains a mystery.');save()}return true}}
 const hearth=shipHearth(landingSite());
 if(hearth&&!hearth.lit&&dist(state,hearth)<=112&&nightStrength()>.35&&tendFire(hearth,state))return true;
 if(landingWork(dt))return true;
 const herbs=Object.values(state.herbs).reduce((a,b)=>a+(Number(b)||0),0);
 const homeDistance=dist(state,cottage);
 if(state.health<85&&state.potions<1&&state.health>=58&&state.energy>=34&&state.hunger>60){
  const need=herbs<2?'flower':state.mushrooms<1?'mushroom':null;
  if(need){autoPlan('find ingredients for a healing salve','living-medicine-'+need);return livingForage(need,dt)}
  if(homeDistance<270){
   let remaining=2;for(const key of Object.keys(state.herbs)){const n=Math.min(remaining,state.herbs[key]);state.herbs[key]-=n;remaining-=n;if(!remaining)break}
   state.mushrooms--;state.potions++;startHaigenAction('cook',1100);autoPause=1200;
   livingMemory('I gathered herbs and mushrooms and made a healing salve.');return true;
  }
  autoPlan('return home to prepare medicine','living-medicine-home');
  if(homeDistance<1500){autoTravel({x:cottage.x,y:cottage.y+85,id:'living-home'},dt,100);return true}
 }
 if(state.hunger>65&&state.gardenTier){
 const sow=gardenSowChoice();
 if(gardenRipe()||sow){autoPlan(gardenRipe()?'harvest food for later':'plant seeds for future meals','survival-farm');if(dist(state,gardenPlot)>115){autoTravel(gardenPlot,dt,115);return true}const ripe=gardenRipe();if(ripe?harvestGarden():gardenPlant(sow)){livingMemory(ripe?'I harvested vegetables for future meals.':'I planted '+sow+' for future meals.');autoPause=800;return true}}
 const seed=gardenCrops.find(c=>!state.gardenSeeds[c]&&gardenEmptySlot(c)!==undefined);
 if(seed&&wanderer.ready&&atelier.purse>=5&&dist(state,wanderer)<900){autoPlan('buy seeds to grow future food','survival-seeds');if(dist(state,wanderer)>=85){autoTravel(wanderer,dt,75);return true}if(wandererBuySeed(seed)){autoPause=800;return true}}
 }
 if(state.food<1&&state.hunger>60&&state.hunger<85&&homeDistance<510){
  const ingredient=state.rawMeat>=1||state.fish>=1||state.eggs>=2||state.vegetables>=3||state.mushrooms>=3||state.berries>=6;
  if(ingredient){autoPlan('prepare a spare meal before exploring','living-provisions');return autoCampChores(dt)}
  autoPlan('collect provisions for my next journey','living-provisions-forage');
  return livingForage('bush',dt);
 }
 return false;
}
function autonomousTick(dt){
 if(autoPause>0){autoPause=Math.max(0,autoPause-dt);return;}
 if(time<autoRouteRetryAt)return;
 if(time<autoRecoveryUntil){if(autoRecoveryGoal)autoTravel(autoRecoveryGoal,dt,12,.13);return;}
 runeCuriosityTick(dt);
 if(autoDefendSelf())return;
 autoEquipForWork();
 rememberDarkRoute(dt);if(nightStrength()>.45&&!homeInside&&!state.resting&&localTorchClarity(state.x,state.y)<.25&&state.health>65&&state.hunger>35&&state.energy>40){if(autoBuildTrailProject(dt))return;state.equipped='torch';}
 state.fun=Math.min(100,state.fun+dt*.00018);state.activity=Math.min(100,state.activity+dt*.0003);
 autoBubbleTimer-=dt;
 // Immediate needs supersede chores, without blindly returning to camp.
 if(state.poisonMs>0&&state.antidotes>0){autoPlan('cure the poison','antidote');curePoison();return}
 if(state.health<72&&state.potions>0){autoPlan('treat my wounds','salve');if(healSelf())livingMemory('I treated my wounds with a woodland salve.');return}
 if(state.resting){
  if(!homeInside&&campDanger(state.x,state.y)){state.resting=false;travelCamp=null;autoPlan('danger near camp: move away','escape');return}
  if(state.energy>=90&&state.health>=77&&state.poisonMs<=0){state.resting=false;travelCamp=null;autoPause=350;autoPlan('wake up and explore again','wake');think('I feel better. Time to carry on!',3800,true)}
  else autoPlan('rest until recovered','resting');
  return;
 }

 // Once well-rested, walk back out via the front porch, not the roof artwork.
 if(homeInside&&state.campTier>0&&state.energy>=77&&state.health>=60){
  const t=state.campTier,w=[0,430,475,560,630,910][t]||330;
  const hx=cottage.x+35,hy=cottage.y-10;
  const doorX=hx+([0,.41,.39,.51,.43,.43][t]-.5)*w;
  homeInside=false;autonomousHomeVisit=false;homeFloor=0;homeStairCooldown=850;
  state.x=doorX;state.y=hy+68;
  autoDestination=null;autoWaypoint=null;autoResetNav();
  autoPause=650;autoPlan('head outside after a good sleep','leave-home');
  return;
 }
 // Prefer home before exhaustion, but fall back to the original safe-rest routine if the route fails.
 if(!homeInside&&state.campTier>0&&state.health>=58&&state.hunger>35&&state.energy>12&&state.energy<48&&dist(state,cottage)>=460&&dist(state,cottage)<1800&&time>=livingHomeRetry){
  livingHomeAge+=dt;
  if(livingHomeAge<35000){autoPlan('head home before I get exhausted','living-bed');autoTravel({x:cottage.x,y:cottage.y+85,id:'living-bed-home'},dt,350);return}
  livingHomeAge=0;livingHomeRetry=time+90000;autoResetNav();
 }
 if(dist(state,cottage)<460||state.energy>=48)livingHomeAge=0;
 if(!homeInside&&state.energy<34&&state.health>=58&&state.hunger>35&&!campDanger(state.x,state.y)&&dist(state,cottage)>460){const f=campsiteFire();if(f?.lit&&dist(state,f)<500&&state.energy>15){const p={x:f.x,y:f.y+105};if(autoStand(p.x,p.y)&&dist(state,p)>30&&!(blockedAutoGoals.get('place:'+Math.round(p.x/56)+':'+Math.round(p.y/56))>time)){autoPlan('find warmth for a nap','nap-fire');autoTravel(p,dt,30);return;}}state.resting=true;autoResetNav();autoDestination=null;mindEvent('rest');autoPlan('take a nap somewhere safe','nap');return;}
 if(state.health<58||state.energy<34||(state.energy<48&&state.campTier>0&&(homeInside||dist(state,cottage)<460))){
  // V344: a tired Haigen goes to his bed when near home; he never sleeps in the coop.
  if(state.campTier>0&&!homeInside&&dist(state,cottage)>=460){
   autoPlan('return to my own bed','go-home');autoTravel({x:cottage.x+35,y:cottage.y+85},dt,80);return;
  }
  if(state.campTier>0&&(dist(state,cottage)<460||homeInside)){
   travelCamp=null;
   const tier=displayedHouseTier();
   const widths=[0,430,475,560,630,910],heights=[0,403,436,462,501,683];
   const hx=cottage.x+35,hy=cottage.y-10,front=hy+13,back=hy-(heights[tier]||310)*.78;
   const doorX=hx+([0,.5,.5,.5,.5,.5][tier]-.5)*(widths[tier]||330);
   if(tier===1){
    const shelter={x:doorX,y:front+24};
    if(!autoTravel(shelter,dt,30,.13))return;
    if(campDanger(state.x,state.y)){mindRetreat(dt);return;}
    state.resting=true;travelCamp=null;autoDestination=null;autoWaypoint=null;autoResetNav();mindEvent('rest');autoPlan('sleep at my tent','rest');return;
   }
   if(!homeInside){
    // Recover a Haigen stranded inside the old house footprint by a prior build.
    // The exterior collision otherwise prevents each tiny step back to the door.
    if(Math.abs(state.x-hx)<(widths[tier]||330)*.40&&state.y>=back&&state.y<front+4){
     stepIntoHome(hx,front);autoResetNav();return;
    }
    const entrance={x:doorX,y:front+48};
    autoPlan('go home to my own bed','go-home');
    // Reach the visible porch, then use the room-entry function directly.
    // The old forced one-frame y change frequently missed the crossing trigger.
    if(!autoTravel(entrance,dt,38,.13))return;
    stepIntoHome(hx,front);autoResetNav();return;
   }
   // Beds are solid furniture. Settle alongside the bed on the accessible floor.
   const bedSide=tier===5?{x:hx-(widths[tier]||330)*.43*.55,y:back+(front-back)*.61}:{x:hx+(widths[tier]||330)*.43*.02,y:back+(front-back)*(homeFloor===1?.38:.57)};
   if(tier>=3&&tier<5&&homeFloor===0){
    // Existing stairs remain player controlled; use a downstairs rest position
    // rather than forcing a floor transition through furniture.
    bedSide.y=back+(front-back)*.37;
   }
   autoPlan('settle into my bed','bedtime');
   const d=Math.hypot(state.x-bedSide.x,state.y-bedSide.y);
   if(d>12){
    const step=Math.min(d,dt*.11);
    state.x+=(bedSide.x-state.x)/d*step;
    state.y+=(bedSide.y-state.y)/d*step;
    return;
   }
   if(!homeInside&&campDanger(state.x,state.y)){autoPlan('too dangerous to sleep: retreat','escape');if(mindRetreat(dt))return;const safe=autoCampSpot();if(safe)autoTravel(safe,dt,35);return;}
   state.resting=true;travelCamp=null;autoDestination=null;autoWaypoint=null;autoResetNav();
   mindEvent('rest');autoPlan('sleep safely at home','rest');
   think('My own bed at last. Goodnight!',3900,true);save();return;
  }
  if(!autoSafeToRest()){
   if(mindRetreat(dt))return;
   autoPlan('find a safe clearing for a fire','find-safety');
   const campSpot=autoCampSpot();if(campSpot)autoTravel(campSpot,dt,35);return;
  }
  state.resting=true;travelCamp={x:state.x,y:state.y};autoDestination=null;autoWaypoint=null;autoResetNav();
  mindEvent('rest');autoPlan('sleep beside my flickering campfire','rest');
  think('A little fire will keep me warm tonight.',3900,true);save();return;
 }
 if(fishRoastDrive(dt))return;
 if(hungerDrive(dt))return;
 if(autoPause<=0&&time>=autoRouteRetryAt&&state.energy>40&&state.hunger>40&&!homeInside&&dist(state,gardenPlot)<1200&&farmWork(state,dt))return;
 if(survivalFishing(dt))return;
 if(livingPreparation(dt))return;
 if(livingSocialTick(dt))return;
 if(mindRetreat(dt))return;
 if(instructionTick(dt))return;
 if(paintAI(dt))return;
 if(autonomousRuneTick(dt))return;
 if(siblingLeisureTick(dt,false))return;
 if(haigenLookoutTick(dt))return;
 // Respect the physical strike / cooking / crafting animation time before
 // choosing another task. Otherwise a boulder shatters in one video frame.
 if(autoPause>0){autoPause=Math.max(0,autoPause-dt);if(autoBubbleTimer<=0)speak(currentThoughtTopic(),4200);return}
 if(autoFireChore(dt))return;
 if(independentChoiceTick(dt))return;
 if(autoDestination&&(state.removed.includes(autoDestination.id)||
 (autoDestination.type==='bush'&&!berryReady(autoDestination))||
 (autoIgnore.get(autoDestination.id)||0)>Date.now()))autoDestination=null;
 if(!autoDestination){
  const wanted=autoResourceWanted();
  if(wanted==='tree'&&!state.tools.axe){autoGatherWood(dt);return}
  if(wanted==='rock'){autoMineStone(dt);return}
  autoDestination=autoTarget(wanted)||autoTarget('bush')||autoTarget('mushroom');
  if(autoDestination){autoWaypoint=null;autoResetNav();autoPlan('gather '+autoDestination.type,'resource:'+autoDestination.id)}
 }
 if(autoDestination?.type==='rock'){autoDestination=null;autoMineStone(dt);return}
 if(autoDestination?.type==='tree'&&!state.tools.axe){autoDestination=null;autoGatherWood(dt);return}
 if(autoDestination){
  if(dist(state,autoDestination)>74){autoTravel(autoDestination,dt,74);return}
  const found=autoDestination;autoDestination=null;autoResetNav();
  if(!harvest(found)){autoIgnore.set(found.id,Date.now()+30000);autoPause=500;return}
  if(found.type==='tree'){gainWood(state.tools.axe?4:2);mindEvent('gather','tree')}
  else if(found.type==='rock'){autoDestination=null;return}
  else if(found.type==='flower')gatherFlower(found);
  else if(found.type==='mushroom')gatherMushroom(found);
  state.autoSteps++;autoPause=700+rand(0,700);
  autoPlan('finished gathering '+found.type,'done:'+state.autoSteps);
  save();return;
 }
 if(!autoWaypoint)autoWaypoint=autoExplore();
 if(autoWaypoint){
  autoPlan('explore for useful places','explore');
  if(autoTravel(autoWaypoint,dt,95,.12)){autoWaypoint=null;autoPause=500}
 }else{autoPlan('find a safe trail','looking');autoPause=1000}
}
function offlineProgress(){
  const last=Number(state.lastSavedAt)||0;
  if(!last||!state.autonomy)return;
  const elapsed=Math.min(72*3600000,Math.max(0,Date.now()-last));
  if(elapsed<60000)return;
  // One modest task per 30 minutes; never create unearned resources or consume unique map objects.
  const tasks=Math.min(24,Math.floor(elapsed/1800000));
  let gatheredWood=0,gatheredStone=0,gatheredBerries=0,cooked=0;
  for(let i=0;i<tasks;i++){
    if(state.berries<4){state.berries+=2;gatheredBerries+=2}
    else if(state.wood<8){gainWood(state.tools.axe?3:2);gatheredWood+=state.tools.axe?3:2}
    else if(state.stone<5&&state.stoneDrops.length){const piece=state.stoneDrops.shift();state.stone+=piece.amount||1;gatheredStone+=piece.amount||1}
    else if(state.food<3&&state.berries>=3){state.berries-=3;state.food++;cooked++}
    else break;
  }
  // Lit campfires use fuel while away and safely extinguish.
  // Campfire fuel only advances during active gameplay.
  state.daytime+=elapsed*.00015; // 180 units per 20 minutes
  const notes=[];
  if(gatheredWood)notes.push('🪵 Gathered '+gatheredWood+' wood');
  if(gatheredStone)notes.push('🪨 Gathered '+gatheredStone+' stone');
  if(gatheredBerries)notes.push('🍓 Picked '+gatheredBerries+' berries');
  if(cooked)notes.push('🍲 Prepared '+cooked+' meals');
  notes.push('💭 '+autoThought());
  state.returnReport=notes;
  state.memories.unshift('While you were away: '+notes.join(' · '));
  state.memories=state.memories.slice(0,80);
  save();
}
function showReturnReport(){
  if(!state.returnReport.length)return;
  const lines=state.returnReport.slice();state.returnReport=[];save();
  open('<h2>🌅 Welcome back!</h2><p><b>Haigen has been busy while you were away.</b></p>'+lines.map(t=>'<p>'+t+'</p>').join('')+'<p>He is ready to adventure together again.</p>');
}
function setAutonomy(enabled,keepInstruction=false){
  if(enabled&&(state.skiffAtSea||state.raftAfloat)){notify('Moor the boat before autonomous exploration.');return}
  if(enabled&&!keepInstruction)state.playerInstruction=null;
  state.autonomy=enabled;haigenMind.controlSwitches++;independentAgenda.remaining=0;autoDestination=null;autoWaypoint=null;autoResetNav();autoJobId='';autoPause=enabled?700:0;if(enabled){nextThoughtAt=0;think('I am Haigen, exploring Haigen\'s World. Alfather made this game, and I can learn its paths, but I cannot change its rules.',4700,true);if(!haigenMind.awakeningIntroduced){haigenMind.awakeningIntroduced=true;mindWrite('I know I am a character in Haigen\'s World. Alfather created this game. I can explore, remember and choose what to do, but I cannot change the game itself.','memory')}}else {autoBubbleTimer=0;idleTime=0;}
  $('modeBtn').textContent=enabled?'🎮 Take control':'🤖 Let Haigen play';$('autoTouchBtn').textContent=enabled?'🎮 Take control':'🤖 Let Haigen play';
  notify(enabled?'🌲 Haigen is exploring on his own.':'🎮 You are in control!');
  save();
}
// Roads connect the camp to actual destinations, rather than ending in the woods.
// One continuous woodland trail with smaller branches. Junctions share exact endpoints.
const roadRoutes=[[{"x":70,"y":980},{"x":440,"y":1040},{"x":760,"y":1140},{"x":1050,"y":1100},{"x":1350,"y":1080},{"x":1600,"y":1110},{"x":1900,"y":1120},{"x":2160,"y":1150},{"x":2450,"y":1150},{"x":2650,"y":1060},{"x":2750,"y":900},{"x":2910,"y":650},{"x":3230,"y":730},{"x":3510,"y":970},{"x":3810,"y":1160},{"x":4130,"y":1300}],[{"x":2160,"y":1150},{"x":2168,"y":1080}],[{"x":1900,"y":1120},{"x":1930,"y":1200},{"x":2200,"y":1300},{"x":2470,"y":1280},{"x":2730,"y":1490},{"x":2890,"y":1780},{"x":3200,"y":2020},{"x":3500,"y":2220},{"x":3780,"y":2510},{"x":4130,"y":2740}],[{"x":1600,"y":1110},{"x":1570,"y":1330},{"x":1500,"y":1500},{"x":1500,"y":1600},{"x":1660,"y":1740}],[{"x":2200,"y":1300},{"x":2140,"y":1630},{"x":2030,"y":1950},{"x":2100,"y":2420},{"x":2320,"y":2760},{"x":2560,"y":3060},{"x":2930,"y":3280},{"x":3300,"y":3500},{"x":3670,"y":3790},{"x":4130,"y":4030}],[{"x":1050,"y":1100},{"x":750,"y":820},{"x":450,"y":500},{"x":160,"y":180}],[{"x":1350,"y":1080},{"x":1190,"y":1220},{"x":1080,"y":1400},{"x":1050,"y":1450}],[{"x":1500,"y":1600},{"x":1390,"y":1680},{"x":1280,"y":1840}],[{"x":1390,"y":1680},{"x":1250,"y":1580},{"x":1130,"y":1510},{"x":1050,"y":1450}],[{"x":2100,"y":2420},{"x":1760,"y":2860},{"x":1420,"y":3270},{"x":1050,"y":3630},{"x":680,"y":4130}],[{"x":3500,"y":2220},{"x":3520,"y":2710},{"x":3300,"y":3500}]];
function roadDistance(x,y){let best=Infinity;for(const route of roadRoutes)for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));best=Math.min(best,Math.hypot(x-a.x-t*dx,y-a.y-t*dy))}return best}
// Expand forest margins and scattered inland groves without changing existing object IDs.
for(let i=0;i<1400;i++){
 const seed=710000+i*7,x=-350+seeded(seed)*5100,y=-300+seeded(seed+1)*5100;
 const region=expandedRegion(x,y);
 if(region&&region.id!=='downs')continue;
 if(x>=0&&x<3000&&y>=0&&y<2800)continue;
 const grove=seeded(Math.floor(x/480)*137+Math.floor(y/480)*311+710);
 if(grove<.35||islandDepth(x,y)<420||roadDistance(x,y)<155||Math.hypot(x-cottage.x,y-cottage.y)<safeRadius+250)continue;
 const o={id:710000+i,x,y,type:'tree',size:.72+seeded(seed+2)*.48};
 if(!canPlaceScenery(o)||Math.hypot(x-hamletCenter.x,y-hamletCenter.y)<550)continue;
 objects.push(o);
}
// V385: world-wide larger tree silhouettes, fewer trunks and open walking lanes.
// Preserve deterministic IDs and existing saves. No changes to rocks, shrubs or wildlife.
{
 const treeTypes=new Set(['tree','fir','palm','bareTree']);
 const selected=objects.filter(o=>treeTypes.has(o.type));
 // Larger than V384's 1.42x woodland size, with more breathing room everywhere.
 const survivors=[];
 const spatial=new Map();
 const cellSize=220;
 const nearby=(o,minGap)=>{
  const cx=Math.floor(o.x/cellSize),cy=Math.floor(o.y/cellSize);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   for(const p of spatial.get((cx+dx)+','+(cy+dy))||[]){
    if(Math.hypot(o.x-p.x,o.y-p.y)<minGap)return true;
   }
  }
  return false;
 };
 // Keep existing tree IDs where possible and ensure the result is reproducible.
 selected.sort((a,b)=>a.id-b.id);
 for(const o of selected){
  const region=expandedRegion(o.x,o.y);
  const woodland=!region&&o.x>=0&&o.x<3500&&o.y>=0&&o.y<3100;
  const spacing=region?.id==='rainforest'?150:woodland?174:165;
  const roadClearance=woodland?115:105;
  if(roadDistance(o.x,o.y)<roadClearance)continue;
  if(Math.hypot(o.x-cottage.x,o.y-cottage.y)<safeRadius+110)continue;
  if(seeded(o.id*83+385)<(region?.id==='rainforest'?.25:.34))continue;
  if(nearby(o,spacing))continue;
  o.size=(o.size||1)*(woodland?1.78:region?.id==='rainforest'?1.63:1.72);
  survivors.push(o);
  const key=Math.floor(o.x/cellSize)+','+Math.floor(o.y/cellSize);
  if(!spatial.has(key))spatial.set(key,[]);
  spatial.get(key).push(o);
 }
 const keepIds=new Set(survivors.map(o=>o.id));
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(treeTypes.has(o.type)&&!keepIds.has(o.id))objects.splice(i,1);
 }
}
// Stable harvestable mushroom clusters around woodland trunks.
for(const t of objects.filter(o=>o.type==='tree'&&(!expandedRegion(o.x,o.y)||expandedRegion(o.x,o.y)?.id==='downs'))){
 for(let j=0;j<2;j++){
 const seed=t.id*17+j*131+92000;if(seeded(seed)<.32)continue;
 const a=seeded(seed+1)*Math.PI*2,r=42+seeded(seed+2)*65;
 const x=t.x+Math.cos(a)*r,y=t.y+Math.sin(a)*r;
 const o={id:2000000+t.id*2+j,x,y,type:'mushroom',size:.65+seeded(seed+3)*.45};
 if(roadDistance(x,y)>100&&canPlaceScenery(o)&&Math.hypot(x-cottage.x,y-cottage.y)>safeRadius+100)objects.push(o);
 }
}
// V386: first regional polish pass. Deterministic habitat details and quiet scenic pockets
// across every named region; use existing approved scenery renderers, no new asset dependencies.
{
 const habitat={
  downs:['flower','flower','bush','mushroom'],
  desert:['rock','cactus','rock','flower'],
  coast:['flower','palm','bush','flower'],
  wasteland:['bareTree','rock','stump','rock'],
  snow:['fir','rock','fir','flower'],
  fen:['bush','mushroom','bareTree','bush'],
  rainforest:['bush','mushroom','tree','flower'],
  eastDunes:['cactus','rock','flower','rock']
 };
 let nextId=270000;
 for(let ri=0;ri<expandedRegions.length;ri++){
  const region=expandedRegions[ri],choices=habitat[region.id]||['flower'];
  // Small natural groups, rather than an even scatter of props.
  for(let cluster=0;cluster<18;cluster++){
   const seed=386000+ri*1109+cluster*29;
   const cx=region.x+150+seeded(seed)*Math.max(1,region.w-300);
   const cy=region.y+150+seeded(seed+1)*Math.max(1,region.h-300);
   const count=3+Math.floor(seeded(seed+2)*4);
   for(let j=0;j<count;j++){
    const angle=seeded(seed+3+j*5)*Math.PI*2;
    const dist=32+seeded(seed+4+j*5)*115;
    const x=cx+Math.cos(angle)*dist,y=cy+Math.sin(angle)*dist;
    if(expandedRegion(x,y)!==region||islandDepth(x,y)<280)continue;
    if(roadDistance(x,y)<125||Math.hypot(x-cottage.x,y-cottage.y)<500)continue;
    const type=choices[Math.floor(seeded(seed+5+j*5)*choices.length)];
    // Decorative plants are small; structural trees remain governed by V385 spacing.
    if(['tree','fir','palm','bareTree'].includes(type))continue;
    objects.push({id:nextId++,x,y,type,size:.78+seeded(seed+6+j*5)*.53});
   }
  }
 }
}
// V408: Eastern island sparse landmark layout. Preserve shoreline, quests and existing object IDs.
{
 const center={x:9000,y:7200};
 const protectedAreas=[{x:9000,y:7200,r:530},{x:9000,y:5950,r:330},{x:8320,y:7850,r:290},{x:9610,y:7900,r:310}];
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(expandedRegion(o.x,o.y)?.id!=='eastDunes'||!['cactus','rock','bareTree','bush','flower'].includes(o.type))continue;
  if(protectedAreas.some(p=>Math.hypot(o.x-p.x,o.y-p.y)<p.r)||seeded(o.id*13+408)<.76)objects.splice(i,1);
 }
 // Intentional small scenic clusters, with wide walkable gaps.
 const clusters=[
  [8270,7790,'palm'],[8325,7880,'palm'],[8390,7800,'palm'],
  [8950,5970,'rock'],[9090,5990,'rock'],[8920,6110,'bareTree'],
  [9550,7890,'rock'],[9690,7990,'rock'],[9640,7750,'cactus'],
  [8520,8700,'cactus'],[8590,8770,'rock'],[9780,6700,'cactus']
 ];
 clusters.forEach(([x,y,type],i)=>objects.push({id:408000+i,x,y,type,size:1}));
}
// V387: Saltwick Beach cleanup and hand-placed seaside village.
// Preserve object IDs and the detailed timber/stone hamlet artwork.
{
 const coast=expandedRegions.find(r=>r.id==='coast');
 const townX=1880,townY=7550;
 const townLayout=[
  [-330,-185,'fisher'],[-105,-205,'bakery'],[145,-185,'inn'],[380,-170,'netmaker'],
  [-325,115,'cottage'],[-75,110,'market'],[215,110,'chandlery'],
  [455,105,'harbourmaster'],[85,320,'well'],[-270,325,'boathouse']
 ];
 const footprint=(x,y)=>Math.hypot((x-townX)/650,(y-townY)/540)<1;
 // Dramatically reduce the rock carpet, especially around the settlement.
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i],inCoast=expandedRegion(o.x,o.y)===coast;
  if(!inCoast)continue;
  if(footprint(o.x,o.y)&&['rock','bush','flower','mushroom','palm'].includes(o.type)){
   objects.splice(i,1);continue;
  }
  if(o.type==='rock'&&seeded(o.id*91+387)<.83){objects.splice(i,1);continue}
  if(o.type==='palm'&&seeded(o.id*43+387)<.52){objects.splice(i,1);continue}
  if(o.type==='palm')o.size=(o.size||1)*1.38;
 }
 // Each building is a complete illustrated cottage, shop, inn or village feature,
 // rendered by the established detailed Saltwick architectural renderer.
 townLayout.forEach(([dx,dy,kind],i)=>{
  const x=townX+dx,y=townY+dy;
  objects.push({id:280000+i,x,y,type:'hamlet-'+kind,size:1});
 });
 // A restrained line of planted palms and flowering coastal greenery.
 for(let i=0;i<22;i++){
  const a=i*2.399963,rad=620+seeded(38700+i)*430;
  const x=townX+Math.cos(a)*rad,y=townY+Math.sin(a)*rad*.67;
  if(expandedRegion(x,y)!==coast||islandDepth(x,y)<220||roadDistance(x,y)<125)continue;
  const type=i%4===0?'palm':i%3===0?'bush':'flower';
  objects.push({id:280100+i,x,y,type,size:type==='palm'?1.7:1.05});
 }
}
// V411: Saltwick beach is sand, not shrubland. Keep palms and buildings.
for(let i=objects.length-1;i>=0;i--){
 const o=objects[i];
 if(expandedRegion(o.x,o.y)?.id==='coast'&&o.type==='bush')objects.splice(i,1);
}
// V415: Keep Krakkle's western beach arena clear of foreground props.
// The boss can roam ~520 units from his home; preserve an unobstructed battle zone.
for(let i=objects.length-1;i>=0;i--){
 const o=objects[i];
 if(Math.hypot(o.x+2500,(o.y-7750)*1.15)<760 &&
    ['palm','tree','fir','bareTree','rock','bush','cactus','flower'].includes(o.type))objects.splice(i,1);
}
// Draw road surfaces by material layer, not complete roads one by one.
// This prevents the border of one road drawing a line across another at a junction.
roadRoutes.push(
 [{x:4130,y:1300},{x:4850,y:1300},{x:5650,y:1700},{x:6500,y:1700},{x:7300,y:2000}],
 [{x:6500,y:1700},{x:6750,y:3100},{x:6850,y:4300},{x:6900,y:5900},{x:7000,y:7200}],
 [{x:4130,y:4030},{x:4800,y:4200},{x:5300,y:5600},{x:5000,y:6900},{x:3600,y:6900},{x:2200,y:6900},{x:1600,y:6000},{x:1500,y:4200}],
 [{x:4800,y:4200},{x:5300,y:3500},{x:5650,y:1700}]
);
const roadWidths=[62,42,47,36,44,39,34,30,34,41,33,36,32,35,30];
function roadWidthAt(x,y){let best=Infinity,w=0;for(let r=0;r<roadRoutes.length;r++){const route=roadRoutes[r];for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/len)),d=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);if(d<best){best=d;w=roadWidths[r]}}}return {distance:best,width:w}}
// Render all road branches as one continuous painted network.
// The back-to-front destination-over layers eliminate internal borders at forks.
let roadCanvas=null,roadCtx=null;
function roadTrace(g,route){
 g.beginPath();g.moveTo(route[0].x,route[0].y);
 for(let i=1;i<route.length-1;i++){
  const p=route[i],q=route[i+1];
  g.quadraticCurveTo(p.x,p.y,(p.x+q.x)*.5,(p.y+q.y)*.5);
 }
 const last=route[route.length-1];g.lineTo(last.x,last.y);
}
// Approved hand-painted path network from the previous illustrated branch.
// Keep gameplay route geometry/collision intact. Texture is purely visual.
const paintedTrails=new Image();let paintedTrailsReady=false;
paintedTrails.onload=()=>{paintedTrailsReady=paintedTrails.naturalWidth===2600&&paintedTrails.naturalHeight===2600;window.__haigenTrailsReady=paintedTrailsReady;if(paintedTrailsReady)rebuildWorldEditorSolids()};
paintedTrails.onerror=()=>{paintedTrailsReady=false;window.__haigenTrailsReady=false};
paintedTrails.src='./assets/haigen-trails.webp?v=129';
// Job 5: deterministic, purely decorative woodland path-edge flecks.
// Draw above either the painted trail image or procedural fallback, without changing routes.
const woodlandEdgeFlecks=[];
for(let r=0;r<roadRoutes.length;r++)for(let j=1;j<roadRoutes[r].length;j++){
 const a=roadRoutes[r][j-1],b=roadRoutes[r][j],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 if(!len)continue;
 for(let k=0;k<Math.floor(len/24);k++){
  const t=(k+.35+seeded(r*9000+j*900+k)*.3)/(Math.floor(len/24)||1);
  const side=seeded(r*9000+j*900+k+1)>.5?1:-1;
  const edge=roadWidths[r]*.5+7+seeded(r*9000+j*900+k+2)*15;
  const x=a.x+dx*t-side*dy/len*edge,y=a.y+dy*t+side*dx/len*edge;
  if(x<120||x>2880||y<120||y>2880)continue;
  woodlandEdgeFlecks.push({x,y,size:1.5+seeded(k*17+r*101+j)*2.8,moss:seeded(k*13+r*67+j)>.46});
 }
}
function drawWoodlandPathEdges(){
 ctx.save();
 for(const f of woodlandEdgeFlecks){
  if(Math.abs(f.x-cam.x)>950||Math.abs(f.y-cam.y)>750)continue;
  // Keep the camp clearing readable while preserving trail-edge flecks elsewhere.
  if(Math.hypot(f.x-cottage.x,f.y-cottage.y)<245)continue;
  // Two faint, overlapping earth-and-moss tones soften the trail/forest seam.
  // Positions and collision routes are unchanged; detail stays deterministic.
  ctx.fillStyle=f.moss?'#4a604038':'#8a755438';
  ctx.beginPath();ctx.ellipse(f.x,f.y,f.size*2.5,f.size*1.35,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=f.moss?'#4a604068':'#8a755468';
  ctx.beginPath();ctx.ellipse(f.x,f.y,f.size*1.8,f.size,0,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function path(){
 if(!paintedTrailsReady)return;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(0,0,7800,7800);if(groveTrailTile)ctx.rect(1835,475,800,760);ctx.clip('evenodd');ctx.drawImage(paintedTrails,0,0,7800,7800);ctx.restore();
}

function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}function poly(points,fill,stroke){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke()}}// Visibility assist: tall foliage fades softly only while its canopy obscures Haigen.
// Does not alter harvesting, solidity, save files or tree placement.
const obscuringTreeAlpha=new Map();
function foliageVisibility(o){
 if(!['tree','fir','palm','bareTree'].includes(o.type))return 1;
 // The player is drawn from the feet, with the body above the world Y coordinate.
 // Occlusion is relevant when a tree trunk is in front of Haigen's feet.
 const h=o.size||1;
 const isBroadleaf=o.type==='tree';
 const v=isBroadleaf?seeded(o.id*29+11):seeded(o.id*29+4);
 const heightScale=h*(isBroadleaf?.76+v*.9:.75+v*.9);
 const widthScale=h*(isBroadleaf?.82+seeded(o.id*17+51)*.45:.85+seeded(o.id*19+5)*.35);
 const canopyY=o.y-(isBroadleaf?87: o.type==='palm'?88:o.type==='fir'?76:67)*heightScale;
 const radiusX=(isBroadleaf?60:o.type==='fir'?39:o.type==='palm'?64:38)*widthScale+13;
 const radiusY=(isBroadleaf?49:o.type==='fir'?53:o.type==='palm'?36:46)*heightScale+26;
 function distanceToCanopy(actor,bodyHeight){
  return Math.hypot((actor.x-o.x)/radiusX,(actor.y-bodyHeight-canopyY)/radiusY);
 }
 let distance=distanceToCanopy(state,46);
 for(const companion of companions){
  if(companion.y<=o.y)distance=Math.min(distance,distanceToCanopy(companion,companion.kind==='fox'?24:32));
 }
 if(nico.ready&&nicoArt.naturalWidth&&!homeInside&&nico.y<=o.y){
  distance=Math.min(distance,distanceToCanopy(nico,46));
 }
 const overlap=distance<1.45;
 const blend=overlap?Math.min(1,Math.max(.25,(1.45-distance)*2.2)):0;
 const target=1-blend*.82;
 const old=obscuringTreeAlpha.get(o.id);
 const current=old&&time-old.last<420?old.alpha:1;
 const next=current+(target-current)*.19;
 if(!overlap&&next>.996)obscuringTreeAlpha.delete(o.id);
 else obscuringTreeAlpha.set(o.id,{alpha:next,last:time});
 return next;
}

// V114 original 16-bit-inspired woodland, generated offline on the user's device.
// The first art slice covers Haigen's home woodland and the Silent Pond.
const rbTileCache={grass:null,tree:new Map(),rock:new Map()};
function rbWoodland(x,y){return (eastWoodland(x,y)||(x>=0&&x<3500&&y>=0&&y<3100))&&!expandedRegion(x,y)}
// Repeating 8x8 atlas of 16x16 ground tiles, with sub-tile 8x8 details.
function rbGrass(){
 if(rbTileCache.grass)return rbTileCache.grass;
 const size=512,tile=document.createElement('canvas');tile.width=tile.height=size;
 const g=tile.getContext('2d');
 let seed=884211;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 g.fillStyle='#5a7860';g.fillRect(0,0,size,size);
 // Seamless, broad woodland colour variation rather than dense uniform grass speckling.
 // Job 233: desaturated Nordic field greens for silhouette readability.
 const blob=(x,y,rx,ry,color,alpha)=>{
  g.fillStyle=color;g.globalAlpha=alpha;
  for(let ox=-size;ox<=size;ox+=size)for(let oy=-size;oy<=size;oy+=size){
   g.beginPath();g.ellipse(x+ox,y+oy,rx,ry,0,0,Math.PI*2);g.fill();
  }
  g.globalAlpha=1;
 };
 for(let i=0;i<220;i++)blob(rng()*size,rng()*size,15+rng()*54,9+rng()*36,['#3d5f4c','#6f8f68','#4a6e52','#849572'][i%4],.09+rng()*.12);
 for(let i=0;i<520;i++){
  const x=rng()*size,y=rng()*size;
  blob(x,y,1+rng()*3,.6+rng()*1.6,['#a8a67e','#334f42','#7d9470'][i%3],.18+rng()*.18);
 }
 g.lineCap='round';
 for(let i=0;i<420;i++){
  const x=rng()*size,y=rng()*size,h=3+rng()*7;
  g.strokeStyle=['#375c46','#8fa07a','#4a6e52'][i%3];g.globalAlpha=.24+rng()*.20;g.lineWidth=.8+rng()*.8;
  for(let ox=-size;ox<=size;ox+=size)for(let oy=-size;oy<=size;oy+=size){
   g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+1,y+oy-h);g.stroke();
  }
 }
 g.globalAlpha=1;
 // Low-contrast forest-floor material clusters: moss, leaf litter and exposed earth.
 // Deterministic and seamlessly wrapped, with no changes to collision or world layout.
 for(let i=0;i<95;i++){
  const x=rng()*size,y=rng()*size,rx=5+rng()*15,ry=2+rng()*8;
  blob(x,y,rx,ry,['#425f46','#7d8460','#6a6348'][i%3],.11+rng()*.11);
 }
 // Small grouped leaf silhouettes rather than full-screen uniform noise.
 for(let i=0;i<160;i++){
  const x=rng()*size,y=rng()*size,angle=rng()*6.283;
  const c=['#ad9c6e','#8c7852','#616a48','#bcaa7a'][i%4];
  g.strokeStyle=c;g.globalAlpha=.24+rng()*.20;g.lineWidth=1.3;
  for(let ox=-size;ox<=size;ox+=size)for(let oy=-size;oy<=size;oy+=size){
   g.beginPath();g.moveTo(x+ox,y+oy);
   g.lineTo(x+ox+Math.cos(angle)*3.8,y+oy+Math.sin(angle)*2.4);g.stroke();
  }
 }
 g.globalAlpha=1;
 rbTileCache.grass=ctx.createPattern(tile,'repeat');
 return rbTileCache.grass;
}
function rbDrawGround(){
 // V403: one continuous woodland surface, with smooth world-space feathering.
 // Do not use 16px binary mask cells: they created the checkerboard seams.
 const z=worldZoom(),l=Math.max(-180,cam.x-W/(2*z)-100),t=Math.max(-180,cam.y-H/(2*z)-100);
 const r=Math.min(3750,cam.x+W/(2*z)+100),b=Math.min(3350,cam.y+H/(2*z)+100);
 if(r<=l||b<=t)return;
 const cell=6,night=nightStrength(),pattern=rbGrass();
 ctx.save();ctx.fillStyle=pattern;
 // Precompute the single-axis sine terms once per row/column. Preserve
 // expression order and every world-space sample, alpha and draw operation.
 const firstX=Math.floor(l/cell),firstY=Math.floor(t/cell);
 let lastIX=NaN,lastIY=NaN,values=null;
 for(let j=firstY;j*cell<b;j++){
  const iy=Math.floor(j/woodlandFadeCells);
  for(let i=firstX;i*cell<r;i++){
   const ix=Math.floor(i/woodlandFadeCells);
   if(ix!==lastIX||iy!==lastIY){values=woodlandFadeChunk(ix,iy);lastIX=ix;lastIY=iy}
   const fade=values[(j-iy*64)*64+i-ix*64];
   if(fade<=0)continue;
   ctx.globalAlpha=fade;
   const x=i*cell,y=j*cell;
   ctx.fillRect(x,y,cell,cell);
  }
 }
 if(night>.01){ctx.globalAlpha=night*.44;ctx.fillStyle='#192030';ctx.fillRect(l,t,r-l,b-t)}
 ctx.restore();
}
const woodlandFadeChunks=new Map(),woodlandFadeLimit=64,woodlandFadeCells=64;
function woodlandFadeChunk(ix,iy){
 const key=ix+','+iy;
 if(woodlandFadeChunks.has(key)){const v=woodlandFadeChunks.get(key);woodlandFadeChunks.delete(key);woodlandFadeChunks.set(key,v);return v}
 const values=new Float64Array(4096);
 const xWobble=[];
 for(let i=0;i<64;i++)xWobble.push(80*Math.sin(((ix*64+i)*6+3)/280));
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  const cx=(ix*64+i)*6+3,cy=(iy*64+j)*6+3;
  const wobble=90*Math.sin(cy/245)+40*Math.sin(cy/91+cx/310)+24*Math.sin(cx/133+cy/170);
  const wobbleY=xWobble[i]+32*Math.sin(cx/107+cy/270);
  const edge=Math.min(cx+wobble,3500+wobble-cx,cy+wobbleY,3100+wobbleY-cy,islandDepth(cx,cy)-20);
  const transition=Math.max(0,Math.min(1,(edge+230)/460));
  const fade=transition*transition*(3-2*transition);
  values[j*64+i]=fade;
 }
 woodlandFadeChunks.set(key,values);
 if(woodlandFadeChunks.size>woodlandFadeLimit)woodlandFadeChunks.delete(woodlandFadeChunks.keys().next().value);
 return values;
}
function rbTreeImage(id){
 const variation=Math.abs(id)%12;if(rbTileCache.tree.has(variation))return rbTileCache.tree.get(variation);
 const image=document.createElement('canvas');image.width=72;image.height=92;
 const g=image.getContext('2d'),p=(x,y,w,h,c)=>rbPixel(g,x,y,w,h,c);
 p(30,54,15,34,'#504c3f');p(33,55,9,33,'#846d52');p(35,66,3,21,'#b19b76');
 p(26,87,23,4,'#344e45');
 if(variation%4===1){
  for(let i=0;i<5;i++){
   const y=4+i*13,w=17+i*10,x=36-w/2;
   p(x,y,w,12,'#1f4b4d');p(x+3,y+2,w-6,8,i%2?'#39756a':'#356e66');
   p(x+5,y+3,w-12,3,'#84a499');p(x+1,y+10,w-2,4,'#29584f');
  }
 }else{
  const shapes=variation%4===0?
   [[8,39,30,26],[37,32,27,30],[17,15,40,36],[5,29,22,24],[44,26,21,25]]:
   [[17,25,29,35],[36,27,29,30],[8,43,35,23],[22,9,36,37]];
  for(let i=0;i<shapes.length;i++){
   const [x,y,w,h]=shapes[i];
   p(x-2,y+3,w+4,h-2,'#1f5045');p(x,y,w,h-6,i%2?'#33725d':'#356b55');
   p(x+3,y+3,w-7,h-12,i%3?'#47886e':'#549170');
   p(x+7,y+4,Math.max(7,w-15),5,'#8cad8c');
   p(x+4,y+h-9,w-9,4,'#265b4d');
  }
 }
 for(let i=0;i<10;i++){
  const x=8+(i*19+variation*13)%54,y=14+(i*11+variation*7)%46;
  p(x,y,3,3,i%3?'#9cb49a':'#668e7c');
 }
 rbTileCache.tree.set(variation,image);return image;
}
// Job 229: homestead visual unification — bible palette + shared contact shadow.
// Approved atlases stay; only local scenery treatment and shadow grammar change.
const homesteadStyle={moss:'#3f5a45',leaf:'#64885a',bark:'#5a4330',wood:'#b8894a',path:'#a89068',pathDeep:'#7a6540',parchment:'#f3ead2',outline:'#1d2420',shadow:'#24302866'};
function nearHomestead(x,y,radius){
 return Math.hypot(x-cottage.x,y-cottage.y)<(radius==null?campProtectionRadius:radius);
}
function nordicContactShadow(x,y,rx,ry){
 ellipse(x,y+(ry||5)*.2,rx||20,ry||5,homesteadStyle.shadow);
}
function drawHomesteadStyleLock(nightMix){
 // Visible Gate 1 wash around the cottage only. Collision and plots unchanged.
 if(!nearHomestead(cam.x,cam.y,980))return;
 const mix=nightMix||0;
 for(let i=0;i<40;i++){
  const a=i*2.39996,r=80+seeded(i+229)*300;
  const x=cottage.x+Math.cos(a)*r*(.55+seeded(i+40)*.5);
  const y=cottage.y+Math.sin(a)*r*(.45+seeded(i+70)*.55);
  if(Math.abs(x-cam.x)>900||Math.abs(y-cam.y)>700)continue;
  if(walkingLakeLevel(x,y)<1.05)continue;
  // Job 233: cooler navy night mix only (no purple wash); calmer day leaf wash.
  const col=mixColour(i%3?homesteadStyle.leaf:homesteadStyle.moss,i%2?'#39547c':'#2f4658',mix);
  
 }
 // Readable path grit: cottage south garden + west toward lake shore.
 ctx.save();ctx.globalAlpha=.42-mix*.12;ctx.strokeStyle=homesteadStyle.path;ctx.lineWidth=20;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(cottage.x-8,cottage.y+55);ctx.quadraticCurveTo(cottage.x+12,cottage.y+160,cottage.x-6,cottage.y+290);ctx.stroke();
 ctx.beginPath();ctx.moveTo(cottage.x-20,cottage.y+18);ctx.quadraticCurveTo(cottage.x-180,cottage.y+90,cottage.x-420,cottage.y+160);ctx.stroke();
 ctx.strokeStyle=homesteadStyle.pathDeep;ctx.lineWidth=8;
 ctx.beginPath();ctx.moveTo(cottage.x-8,cottage.y+55);ctx.quadraticCurveTo(cottage.x+12,cottage.y+160,cottage.x-6,cottage.y+290);ctx.stroke();
 ctx.beginPath();ctx.moveTo(cottage.x-20,cottage.y+18);ctx.quadraticCurveTo(cottage.x-180,cottage.y+90,cottage.x-420,cottage.y+160);ctx.stroke();
 ctx.restore();
 for(let i=0;i<22;i++){
  const t=i/21,x=cottage.x-8+(12)*Math.sin(t*Math.PI)*.5,y=cottage.y+55+t*235;
  if(Math.abs(x-cam.x)>900||Math.abs(y-cam.y)>700)continue;
  ellipse(x+(seeded(i+5)-.5)*14,y,5,2,homesteadStyle.parchment+'66');
 }
}
function rbDrawTree(o){
 const c=rbTreeImage(o.id),s=(o.size||1)*(.99+seeded(o.id*31)*.31);
 const homestead=nearHomestead(o.x,o.y);
 ctx.save();ctx.imageSmoothingEnabled=false;
 // A muted moss apron blends the existing trunk shadow into the woodland floor.
 ellipse(o.x+1,o.y+5,30*s,9*s,'#53764b30');
 ellipse(o.x+1,o.y+4,26*s,8*s,'#24423766');
 ctx.drawImage(c,Math.round(o.x-c.width*s/2),Math.round(o.y-c.height*s+4),Math.round(c.width*s),Math.round(c.height*s));
 if(homestead){
  // Soft Nordic canopy wash — keeps approved tree art, harmonises leaf colour at camp.
  ctx.globalAlpha=.22;ellipse(o.x+1,o.y+5,32*s,10*s,homesteadStyle.moss+'66');
  ctx.globalAlpha=.2;ellipse(o.x-2*s,o.y-c.height*s*.55,c.width*s*.38,c.height*s*.28,homesteadStyle.leaf);
  ctx.globalAlpha=.16;ellipse(o.x+6*s,o.y-c.height*s*.72,c.width*s*.3,c.height*s*.22,homesteadStyle.moss);
  ctx.globalAlpha=1;
 }
 ctx.restore();
}
// V163: six distinct hand-shaped rock silhouettes, deterministic by object ID.
function rbRockImage(id){
 const v=Math.abs(id)%6;if(rbTileCache.rock.has(v))return rbTileCache.rock.get(v);
 const c=document.createElement('canvas');c.width=64;c.height=48;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const p=(x,y,w,h,color)=>rbPixel(g,x,y,w,h,color);
 const shapes=[
 [[7,34],[11,20],[23,12],[41,13],[53,25],[57,37],[47,43],[13,42]],
 [[5,38],[9,31],[19,29],[22,12],[34,5],[43,15],[45,31],[58,36],[54,43],[9,44]],
 [[8,40],[12,31],[23,29],[26,20],[36,16],[45,26],[52,28],[57,39],[49,43],[12,44]],
 [[6,37],[10,18],[19,8],[32,7],[38,17],[47,16],[55,29],[56,40],[45,44],[13,43]],
 [[5,40],[9,32],[18,32],[23,24],[33,25],[37,13],[48,16],[54,31],[59,40],[49,44],[10,44]],
 [[8,39],[12,28],[20,20],[30,19],[36,25],[42,12],[52,20],[57,37],[48,44],[13,44]]
 ];
 const pts=shapes[v];g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fillStyle='#435a57';g.fill();
 g.save();g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.clip();
 p(9,25,43,11,'#647973');p(13,19,31,10,'#82938a');p(18,15,19,6,'#a8afa0');
 const cracks=[[[20,20],[27,27],[23,35]],[[34,12],[31,24],[39,31]],[[24,29],[34,33],[39,40]],[[20,12],[26,21],[23,30]],[[40,18],[35,29],[43,37]],[[17,25],[26,30],[30,39]]][v];
 g.beginPath();g.moveTo(...cracks[0]);g.lineTo(...cracks[1]);g.lineTo(...cracks[2]);g.strokeStyle='#405b59';g.lineWidth=2;g.stroke();
 p(14+v*3%21,24,9,4,'#526f59');p(18+v*4%19,21,5,3,'#779176');
 g.restore();rbTileCache.rock.set(v,c);return c;
}
function rbDrawRock(o){
 const c=rbRockImage(o.id),v=Math.abs(o.id)%6;
 const scale=(.78+v*.12)*(o.size||1);
 const homestead=nearHomestead(o.x,o.y);
 ctx.save();ctx.imageSmoothingEnabled=false;
 // Low-alpha lichen tint connects the rock shadow to the woodland ground.
 ellipse(o.x,o.y+7,29*scale,9,'#6178582c');
 ellipse(o.x,o.y+6,25*scale,7,'#283e3955');
 ctx.drawImage(c,Math.round(o.x-c.width*scale/2),Math.round(o.y-c.height*scale+8),Math.round(c.width*scale),Math.round(c.height*scale));
 if(homestead){
  ctx.globalAlpha=.2;ellipse(o.x,o.y+7,30*scale,9,homesteadStyle.moss+'55');
  ctx.globalAlpha=.18;ellipse(o.x-4*scale,o.y-10*scale,10*scale,5*scale,homesteadStyle.leaf);
  ctx.globalAlpha=1;
 }
 ctx.restore();
}
function rbDrawBush(o){
 const homestead=nearHomestead(o.x,o.y);
 ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));const p=(x,y,w,h,c)=>rbPixel(ctx,x,y,w,h,c);
 // Soft forest-floor moss behind the existing shrub shadow, with no new scenery.
 ellipse(0,6,33,11,'#547b4b2b');
 ellipse(0,5,29,9,'#23473870');
 const deep=homestead?homesteadStyle.moss:'#2e594d';
 const mid=homestead?homesteadStyle.leaf:'#407a63';
 const hi=homestead?'#96aa68':'#7da48a';
 for(const [bx,by] of [[-23,-15],[-8,-26],[9,-20],[18,-13],[-8,-9]]){
  p(bx-7,by-1,19,13,deep);p(bx-5,by-4,17,11,mid);
  p(bx-2,by-4,10,4,hi);p(bx+8,by+5,5,4,deep);
 }
 if(berryReady(o))for(const [x,y] of [[-19,-15],[-4,-26],[16,-12],[7,-18],[-13,-6]]){
  p(x,y,5,5,'#aa4e58');p(x+1,y,2,2,'#e0a89c');
 }
 if(homestead){ellipse(0,6,34,12,homesteadStyle.moss+'40')}
 ctx.restore();
}

// Matching detailed 16-bit-style wildflowers and mushroom patches.
function rbDrawFlower(o){
 // Visual-only woodland wildflower: preserve object ID, gather radius, regrowth and herb rewards.
 const f=flowerKind(o),x=o.x,y=o.y,phase=seeded(o.id*31+7)*6.283;
 const sway=Math.sin(time*.0011+phase)*1.1;
 const petals=f.name==='Moonbell'?5:f.name==='Frostleaf'?6:7;
 const bloomY=y-19-seeded(o.id*13+3)*5,bloomX=x+sway;
 ctx.save();
 ellipse(x,y+2,11,3,'#2e604e55');
 ctx.strokeStyle='#476e50';ctx.lineWidth=2;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-3,bloomY+11,bloomX,bloomY);ctx.stroke();
 ellipse(x-5,y-9,6,2.6,'#63875a');ellipse(x+5,y-7,6,2.4,'#789966');
 for(let j=0;j<petals;j++){
  const angle=phase*.14+j*Math.PI*2/petals;
  const px=bloomX+Math.cos(angle)*5.3,py=bloomY+Math.sin(angle)*5.3;
  ctx.save();ctx.translate(px,py);ctx.rotate(angle);
  ellipse(0,0,4.1,2.9,f.color);ctx.restore();
 }
 ellipse(bloomX,bloomY,3.2,3.2,'#e5c97d');
 ellipse(bloomX-1,bloomY-1,1.2,1.2,'#fff0b7');
 ctx.restore();
}
function rbDrawMushroom(o){
 const x=Math.round(o.x),y=Math.round(o.y),id=o.id||0;
 const cold=medicinalMushroom(o),cap=cold?'#799eaa':'#a6644f',light=cold?'#b0c6c6':'#cc9a73';
 ctx.save();ellipse(x,y+3,18,5,'#345d4b73');
 const p=(xx,yy,w,h,c)=>rbPixel(ctx,xx,yy,w,h,c);
 for(let i=0;i<3;i++){
  const px=x+(i-1)*11,py=y+(i%2)*2,hh=i===1?13:9;
  p(px-2,py-hh,4,hh,'#d8ccaa');
  p(px-5,py-hh-4,10,5,'#644d42');p(px-5,py-hh-6,10,5,cap);
  p(px-2,py-hh-7,5,2,light);p(px+3,py-hh-4,2,2,'#ddbc93');
 }
 ctx.restore();
}

// V120 unified high-detail pixel-prop vocabulary. All scenes, biomes, and
// collectible rocks use the SAME outlined palette and cached pixel canvases.
// Draw at full device resolution; never pixelate the whole moving screen.
const worldArtCache=new Map();
function worldPaint(kind,variant=0){
 const key=kind+':'+variant;if(worldArtCache.has(key)){const cached=worldArtCache.get(key);worldArtCache.delete(key);worldArtCache.set(key,cached);return cached}
 const tall=['tree','fir','palm','bareTree','snowFir','cottage','tent','cactus','sign','lantern'];
 const w=['cottage','tent'].includes(kind)?180:['tree','fir','palm','snowFir','bareTree'].includes(kind)?112:kind==='rock'?92:kind==='sign'?64:80;
 const h=['cottage','tent'].includes(kind)?126:tall.includes(kind)?142:kind==='rock'?66:70;
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 const p=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fill()};
 const outline='#293331',wood='#76543e',bark='#4c3c33',woodHi='#b48b5b',moss='#557d57',leaves='#567e50',light='#96aa68',rock='#748181',rockHi='#bec2af';
 let seed=variant*271+kind.length*113+37;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 // Hand-pixelled rounded shapes: no 20-pixel square canopy blocks.
 // Two-pixel horizontal runs retain a consistent 16-bit outline density.
 const disc=(cx,cy,rx,ry,color)=>{
  for(let yy=-Math.floor(ry);yy<=Math.floor(ry);yy+=2){
   const k=yy/ry;if(Math.abs(k)>1)continue;
   const half=Math.floor(rx*Math.sqrt(1-k*k));
   p(cx-half,cy+yy,half*2+1,2,color);
  }
 };

 if(['tree','fir','snowFir','palm','bareTree'].includes(kind)){
  const cx=w/2;
  p(cx-10,h-61,20,58,bark);p(cx-6,h-60,12,58,wood);
  for(let y=h-56;y<h-8;y+=13){p(cx+2,y,3,8,woodHi);p(cx-8,y+7,3,4,'#604736')}
  p(cx-17,h-10,15,6,bark);p(cx+3,h-10,21,7,bark);
  if(kind==='tree'){
   // Branches and roots are visible beneath the soft lobed crown.
   for(const dx of [-17,15])poly([[cx-5,h-55],[cx+dx,h-85],[cx+dx+6,h-83],[cx+8,h-43]],wood);
   const gold=variant%5===0;
   const blobs=[
    [25,66,25,23],[80,66,25,22],[53,61,32,29],
    [21,45,21,24],[86,47,22,22],[40,37,29,28],
    [68,31,28,25],[54,17,24,19]
   ];
   for(let i=0;i<blobs.length;i++){
    const [bx,by,rx,ry]=blobs[i];
    disc(bx,by+3,rx+3,ry+4,outline);
    disc(bx,by,rx,ry,'#345b40');
    disc(bx-2,by-3,rx-3,ry-4,gold?'#65824c':'#4d7851');
    disc(bx-4,by-7,Math.max(6,rx-9),Math.max(5,ry-10),gold?'#9fb76c':'#739a61');
    disc(bx+rx*.29,by+ry*.46,rx*.53,ry*.26,'#315944');
   }
   // Dithered leaf tips and warm sunlit leaves, clipped to existing canopy pixels.
   for(let i=0;i<190;i++){
    const xx=9+Math.floor(rng()*94),yy=10+Math.floor(rng()*84);
    const a=g.getImageData(xx,yy,1,1).data;
    if(a[3]<240)continue;
    const n=rng();
    p(xx,yy,rng()>.65?3:2,rng()>.72?2:1,
      n>.8?(gold?'#d2cd8e':'#b9c58a'):n>.36?'#91af70':'#406e4c');
   }
    }else if(kind==='fir'||kind==='snowFir'){
   const cold=kind==='snowFir';
   for(let layer=0;layer<5;layer++){
    const yy=7+layer*17,half=11+layer*10;
    poly([[cx,yy-2],[cx-half-4,yy+26],[cx-half+5,yy+23],[cx-half+11,yy+29],
      [cx,yy+26],[cx+half-11,yy+29],[cx+half-5,yy+23],[cx+half+4,yy+26]],outline);
    poly([[cx,yy+2],[cx-half,yy+22],[cx-half+7,yy+20],[cx,yy+24],[cx+half-7,yy+20],[cx+half,yy+22]],
      cold?'#3b666a':'#285b4f');
    poly([[cx-3,yy+3],[cx-half+8,yy+18],[cx+2,yy+19],[cx+half-12,yy+17]],
      cold?'#628b89':'#578e6a');
    p(cx-half+13,yy+16,10+layer*4,2,cold?'#dce8e8':'#9cbb83');
    if(cold){p(cx-half+11,yy+15,10+layer*4,3,'#e9f1eb');p(cx-5,yy+6,10,3,'#f9f8e7')}
   }
  }else if(kind==='palm'){
   poly([[cx-8,71],[cx,28],[cx+10,35],[cx+6,75]],wood);
   for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,dx=Math.cos(a)*45,dy=Math.sin(a)*20;
    poly([[cx,27],[cx+dx*.5,19+dy*.1],[cx+dx,40+dy],[cx+dx*.62,34+dy*.4]],'#3e805c');
    p(cx+dx*.7,33+dy,9,4,'#8aab67');
   }
   p(cx-4,21,8,12,'#9f7547');
  }else{
   for(let i=0;i<5;i++){const x=cx+(i-2)*10;
    poly([[cx,h-82],[x,h-112-(i%2)*20],[x+4,h-111-(i%2)*20],[cx+6,h-65]],bark);
   }
  }
 }else if(kind==='rock'||kind==='ore'||kind==='snowRock'||kind==='stonePiece'){
  const small=kind==='stonePiece',rw=small?25:83,rh=small?20:59,cx=w/2,yy=h-8;
  const aa=small?16:47;
  poly([[cx-aa,yy],[cx-aa+6,yy-rh*.55],[cx-10,yy-rh],[cx+aa*.5,yy-rh*.82],[cx+aa,yy-rh*.26],[cx+aa-4,yy+2]],outline);
  poly([[cx-aa+4,yy-3],[cx-aa+10,yy-rh*.58],[cx-10,yy-rh+5],[cx+aa*.5,yy-rh*.8],[cx+aa-4,yy-rh*.23]],rock);
  poly([[cx-aa+12,yy-rh*.54],[cx-10,yy-rh+6],[cx+12,yy-rh*.78],[cx+4,yy-rh*.42]],rockHi);
  // Small fractured facets and moss patches give rocks the same lighting language.
  poly([[cx-27,yy-7],[cx-20,yy-18],[cx-12,yy-17],[cx-5,yy-6]],'#526d5d');
  poly([[cx+10,yy-34],[cx+25,yy-28],[cx+17,yy-23]],'#c9c7b1');
  p(cx+11,yy-18,15,3,'#566867');p(cx-25,yy-7,14,3,'#42694e');
  for(let j=0;j<9;j++){
   const px=cx-28+Math.floor(rng()*57),py=yy-10-Math.floor(rng()*24);
   if(g.getImageData(px,py,1,1).data[3]>0)p(px,py,2,2,j%3?'#9fae98':'#55785e');
  }
  if(kind==='ore'){for(let i=0;i<6;i++)p(cx-28+(i*11)%56,yy-21-(i%3)*8,6,5,i%2?'#f7cf70':'#d89b40')}
  if(kind==='snowRock'){p(cx-23,yy-rh*.65,27,8,'#f4f4ea');p(cx+2,yy-rh*.45,20,6,'#d5e1e7')}
 }else if(kind==='bush'||kind==='flower'||kind==='mushroom'||kind==='reeds'||kind==='grass'||kind==='dryShrub'){
  if(kind==='bush'){
   // Layered rounded evergreen shrub rather than blocks, matching the trees.
   for(const [bx,by,rx,ry] of [[23,45,19,17],[40,35,24,24],[60,47,19,17],[52,25,20,20]]){
    disc(bx,by+2,rx+2,ry+3,outline);
    disc(bx,by,rx,ry,'#376f4c');
    disc(bx-3,by-5,rx-5,ry-7,'#649656');
    disc(bx-6,by-8,Math.max(3,rx-10),5,'#a6bc76');
   }
   for(let i=0;i<22;i++){
    const x=15+Math.floor(rng()*51),y=25+Math.floor(rng()*27);
    if(g.getImageData(x,y,1,1).data[3]>0)p(x,y,2,2,i%3?'#83ab69':'#416e4c');
   }
   for(let i=0;i<5;i++)p(15+i*11,40+(i%2)*10,4,4,'#ba6a5b');
    }else if(kind==='mushroom'){
   for(let i=0;i<3;i++){const x=13+i*20,y=h-12-(i%2)*8;
    p(x+6,y-22,8,23,'#e3cbb1');p(x,y-28,23,13,outline);p(x+2,y-30,19,12,i%2?'#b77252':'#b84d46');p(x+5,y-29,6,4,'#f3d5ae');
   }
  }else if(kind==='flower'){p(36,38,5,27,'#558357');p(26,48,14,5,'#67a45f');p(42,44,12,5,'#67a45f');
   for(const [x,y] of [[29,22],[41,22],[32,35],[41,34]])p(x,y,12,12,variant%2?'#bea5d2':'#edca74');
   p(36,29,8,8,'#f6e5ad');
  }else{
   for(let i=0;i<10;i++){
    const x=6+i*7,top=kind==='dryShrub'?30+Math.floor(rng()*23):18+Math.floor(rng()*23);
    p(x,h-12,4,9,kind==='dryShrub'?'#807044':'#346e52');
    p(x,top,3,h-12-top,kind==='dryShrub'?'#9b8154':'#69965e');
    p(x+3,top+10,4,3,'#b4b887');
    if(kind==='reeds'&&i%3===0)p(x,top-11,7,12,'#825b3d');
   }
  }
 }else if(kind==='cactus'){
  p(33,26,19,38,outline);p(36,21,14,43,'#4f8857');p(39,27,3,33,'#9abb72');
  p(18,37,19,11,outline);p(16,29,10,24,outline);p(19,31,7,20,'#488352');
  p(49,42,15,12,outline);p(56,29,9,24,outline);p(55,31,7,21,'#488352');
  for(let i=0;i<8;i++)p(20+i*5,32+i%4*6,3,2,'#d8d3a8');
  p(38,19,9,4,'#d99a87');
 }else if(kind==='log'||kind==='stump'||kind==='crate'||kind==='barrel'||kind==='sign'){
  if(kind==='log'){p(8,26,63,25,outline);p(11,24,57,24,wood);
   for(let i=0;i<6;i++)p(15+i*8,27+(i%3)*5,4,14,i%2?woodHi:'#684d36');
   p(56,27,12,19,'#cfaa79');p(59,31,6,12,'#8b683d');
  }else if(kind==='stump'){p(20,30,40,33,bark);p(23,27,35,31,wood);p(15,22,51,18,outline);p(18,20,45,15,'#c29a68');p(26,23,28,9,'#997247');p(32,25,17,5,'#d2b17f')}
  else if(kind==='crate'){p(10,15,60,47,outline);p(13,18,53,40,wood);p(15,20,49,5,woodHi);
   p(16,27,7,28,'#a57b4b');p(57,27,6,28,'#a57b4b');p(27,27,30,7,'#593f30');p(31,39,23,6,'#593f30')}
  else if(kind==='barrel'){p(18,13,44,48,outline);p(22,14,36,45,wood);p(25,17,7,40,woodHi);p(45,18,7,39,'#4e392e');
   for(const y of [22,47])p(20,y,40,7,'#545a5b');p(25,10,32,9,'#b68a59');p(29,11,22,5,'#725137')}
  else{p(37,22,9,45,bark);p(35,15,14,7,wood);p(12,7,58,25,outline);p(15,10,52,19,'#b89161');
   p(20,13,34,3,'#e2bd85');p(55,16,7,5,'#6d503b')}
 }else if(kind==='tent'||kind==='cottage'){
  if(kind==='tent'){
   // Warm canvas, angular top-down outline, folded flaps, proper seam details.
   poly([[5,105],[87,5],[173,105],[164,113],[14,113]],outline);
   poly([[13,104],[87,14],[163,104]],'#c9a777');
   poly([[27,99],[87,22],[148,99]],'#edd4a5');
   poly([[87,23],[89,103],[155,103]],'#d3b284');
   poly([[28,100],[61,62],[86,28],[72,78]],'#f9e2b5');
   poly([[87,52],[58,104],[90,104]],'#544536');
   poly([[61,102],[86,60],[84,104]],'#282f2b');
   p(85,10,6,99,'#866647');
   p(89,27,3,53,'#b28b62');
   // Rolled blanket near the open entrance.
   p(99,91,27,10,'#736b61');p(101,92,22,7,'#bca06b');
   for(let i=0;i<7;i++){const x=26+i*19;p(x,106,7,4,i%2?'#806346':'#977351')}
   // Guy ropes and wooden pegs give the shelter depth.
   for(const [x1,x2] of [[22,4],[155,176]]){
    poly([[x1,77],[x2,114],[x2+2,114],[x1+2,79]],'#786548');
    p(x2-2,110,6,8,'#79563a');
   }
  }else{
   // Timber-and-stone cottage with distinct dark outline and warm hearth light.
   p(12,58,156,60,outline);p(18,63,144,50,'#9e8c70');
   for(let i=0;i<11;i++){
    const x=22+i*13;
    p(x,68,4,43,i%2?'#574b3b':'#b4a17c');
    p(x+5,68,5,4,'#c3b08a');
   }
   p(16,108,148,9,'#625749');
   poly([[3,71],[91,7],[178,71],[166,76],[91,28],[13,76]],outline);
   poly([[11,67],[91,14],[170,67]],'#ab784a');
   poly([[24,62],[91,19],[159,63]],'#d1a468');
   // Three tiers of shingle-like thatch with broken, natural-looking edges.
   for(let tier=0;tier<5;tier++){
    const y=27+tier*8,left=78-tier*12,right=104+tier*12;
    for(let i=0;i<Math.ceil((right-left)/12);i++){
     const x=left+i*12+(tier%2)*5;
     p(x,y,10,5,i%3?'#c89959':'#e5bd7d');
     p(x+2,y+4,7,2,'#805e3f');
    }
   }
   // Central timber framing and arched front door.
   p(20,68,8,45,'#684b37');p(149,68,8,45,'#684b37');
   p(72,77,47,39,outline);p(76,78,39,38,'#5c4233');
   disc(95,79,18,14,'#5b4438');p(78,83,34,32,'#785641');
   p(93,82,3,31,'#9a704b');p(105,98,4,4,'#dabb75');
   for(const x of [32,135]){
    p(x-10,77,23,27,outline);p(x-6,80,16,20,'#ecc079');
    p(x-6,86,16,4,'#e9a24c');p(x,80,3,20,'#78543c');
    p(x-6,90,16,3,'#92613b');
   }
   // Chimney, masonry blocks, cottage greenery.
   p(122,2,17,31,'#596467');p(119,0,22,6,'#9e9e90');
   for(const [xx,yy] of [[21,108],[45,111],[142,109],[154,106]]){
    disc(xx,yy,11,7,'#375d43');disc(xx-2,yy-2,8,4,'#77975b');
   }
    }
 }else if(kind==='lantern'||kind==='campfire'){
  if(kind==='lantern'){p(27,11,26,50,outline);p(30,16,20,38,'#766a55');p(33,24,14,27,'#db9c39');
   p(36,29,8,19,'#ffdc6a');p(28,10,24,7,'#535452');p(31,5,18,6,'#97968a');
  }else{for(let i=0;i<9;i++){const x=12+i*7;p(x,h-14,12,9,'#556366');p(x+3,h-16,8,6,'#a2a49b')}
   p(34,14,14,34,'#e27930');p(39,10,7,28,'#ffd063');p(31,28,22,24,'#b45a2e');
   p(36,36,9,14,'#fff2ae');
  }
 }else if(kind==='shore'||kind==='water'){
  for(let yy=0;yy<h;yy+=8){p(0,yy,w,8,kind==='water'?'#3d849a':'#93b1a0');
   for(let i=0;i<3;i++){const x=Math.floor(rng()*w);p(x,yy+3,12,2,kind==='water'?'#85bcc4':'#bfd8cc')}}
  if(kind==='shore'){p(0,0,w,17,'#567b53');p(0,18,w,6,'#a2a17b');p(0,25,w,6,'#d0c9a2')}
 }
 worldArtCache.set(key,cv);if(worldArtCache.size>192)worldArtCache.delete(worldArtCache.keys().next().value);return cv;
}
// Exact illustrated assets extracted from the approved environment reference,
// rather than another approximated canvas-pixel remake. The old procedural
// renderers remain as an offline/load-failure fallback.
const approvedEnvironmentImage=new Image();
let approvedEnvironmentReady=false;
approvedEnvironmentImage.onload=()=>{
 approvedEnvironmentReady=approvedEnvironmentImage.naturalWidth===512&&approvedEnvironmentImage.naturalHeight===416;
 window.__haigenEnvironmentReady=approvedEnvironmentReady;
};
// V138: transparent, isolated original-art sprite atlas. Each sprite stays
// inside its existing rectangle and is centred on its old prop anchor.
// If the new file is inaccessible, retain the previous illustration as fallback.
let approvedEnvironmentFallback=false;
approvedEnvironmentImage.onerror=()=>{
 if(!approvedEnvironmentFallback){
  approvedEnvironmentFallback=true;
  approvedEnvironmentImage.src='./assets/haigen-approved-environment-atlas.webp?v=122-ground';
  return;
 }
 approvedEnvironmentReady=false;window.__haigenEnvironmentReady=false;
};
approvedEnvironmentImage.src='./assets/haigen-environment-clean-v138.webp?v=138';
const approvedEnvironmentFrames={
 tree:[0,0,136,127],fir:[145,0,105,151],bush:[262,0,96,83],
 rock:[369,0,92,68],stump:[266,95,88,74],
 mushroom:[362,83,90,74],tent:[0,169,206,138],
 cottage:[212,174,300,143],flowerBush:[0,316,92,83],
 ore:[101,322,91,76],logs:[202,322,105,75],
 barrel:[319,321,75,89],campfire:[404,324,100,85]
};
window.__haigenEnvironmentArtQA=()=>({
 build:138,ready:approvedEnvironmentReady,
 cleanAtlas:!approvedEnvironmentFallback,
 spriteCount:Object.keys(approvedEnvironmentFrames).length,
 source:approvedEnvironmentImage.src,
 sprites:['tree','fir','bush','rock','stump','mushroom','tent','cottage','flowerBush','ore','logs','barrel','campfire']
});
function drawApprovedEnvironmentSprite(kind,x,y,w,h){
 const asset=kind==='log'?'logs':kind;
 const crop=approvedEnvironmentFrames[asset];
 if(!approvedEnvironmentReady||!crop)return false;
 const [sx,sy,sw,sh]=crop;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(approvedEnvironmentImage,sx,sy,sw,sh,
   Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));
 ctx.restore();
 return true;
}
function worldSprite(kind,x,y,w,h,variant=0){
 if(!['tree','fir','rock'].includes(kind)&&drawApprovedEnvironmentSprite(kind,x,y,w,h))return true;
 const img=worldPaint(kind,variant%6);
 if(!img)return false;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(img,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));
 ctx.restore();return true;
}
// V195: layered, textured pixel-style town assets. Reuses existing world-object IDs.
function drawHamletScenery(o){
 const kind=o.type.slice(7),v=Math.abs(o.id||0)%5;
 const wall=['#cab392','#d2b99a','#c3a68a','#e0c2a3','#bca68c'][v];
 const timber=['#624630','#513b32','#5e4737','#775039','#594237'][v];
 const roof=['#525364','#674a46','#6b574c','#4b5961','#795845'][v];
 const tile=['#92909b','#ad806b','#a19277','#84929b','#b28d70'][v];
 ctx.save();ctx.translate(o.x,o.y);ctx.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const polygon=(pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()};
 const oval=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()};
 const windowAt=(x,y,w=19)=>{
  rect(x-3,y-3,w+6,26,'#5b3d2b');rect(x,y,w,20,'#f4be63');
  rect(x+2,y+2,w-4,9,'#ffdf94');rect(x+w/2-2,y,4,20,'#6d4c34');
  rect(x,y+9,w,3,'#62452f');rect(x-6,y+21,w+12,4,'#a98c6c');
 };
 oval(4,8,kind==='inn'?95:kind==='market'?78:75,20,'#27392f6a');
 // Local earth and cobbles help buildings feel rooted in the terrain.
 for(let i=0;i<10;i++){
  const dx=(seeded(o.id*11+i)*2-1)*68,dy=(seeded(o.id*7+i*5)*2-1)*19;
  rect(dx,dy,8+seeded(i+o.id)*7,3,i%2?'#96917a':'#b6a887');
 }
 if(kind==='well'){
  oval(0,-4,45,27,'#5a5c5e');oval(0,-10,42,21,'#a7a49b');
  oval(0,-12,30,14,'#303c45');oval(0,-15,21,8,'#437d89');
  for(let i=0;i<10;i++){const a=i*Math.PI/5;
   rect(Math.cos(a)*35-6,-13+Math.sin(a)*17,11,5,i%2?'#d0c5a9':'#767b79')}
  rect(-40,-75,7,61,timber);rect(33,-75,7,61,timber);
  polygon([[-49,-77],[0,-113],[49,-77],[41,-70],[0,-100],[-41,-70]],roof);
  rect(-44,-81,88,8,tile);rect(-2,-75,4,40,'#7a5130');
  rect(-9,-48,18,13,'#ae8961');rect(-6,-46,12,8,'#69513d');
  rect(20,2,16,8,'#b7a891');
 }else if(kind==='market'){
  rect(-62,-34,124,39,'#6b4932');rect(-53,-27,106,24,'#b89a69');
  rect(-56,-74,8,82,timber);rect(48,-74,8,82,timber);
  polygon([[-72,-84],[-56,-104],[56,-104],[72,-84]],roof);
  rect(-70,-83,140,18,'#eacaa3');
  for(let i=0;i<8;i++){
   rect(-70+i*18,-83,18,18,i%2?'#a4413b':'#e9d6b7');
   rect(-68+i*18,-69,15,4,i%2?'#7c2d2c':'#bb9880');
  }
  for(let i=0;i<6;i++){
   rect(-50+i*17,-35,13,11,i%2?'#9d663c':'#658742');
   oval(-44+i*17,-28,6,5,i%2?'#de8544':'#a7bd57');
  }
  rect(-48,-16,33,16,'#9a673f');rect(16,-16,34,16,'#80543a');
  rect(-45,-15,27,4,'#b88a58');
 }else{
  const inn=kind==='inn',barn=kind==='barn'||kind==='boathouse',shop=['shop','bakery','netmaker','chandlery','harbourmaster'].includes(kind);
  const w=inn?88:barn?82:shop?75:64;
  const eaves=-75,peak=inn?-157:barn?-141:-137;
  // Stone base, timber uprights, hand-plastered walls and cross bracing.
  rect(-w-5,-12,w*2+10,17,'#4d4d4b');
  rect(-w,-78,w*2,73,'#8d897f');
  rect(-w+5,-74,w*2-10,66,wall);
  for(let i=0;i<Math.floor(w*2/26);i++)
   rect(-w+5+i*26,-10,18,4,i%2?'#b9b29c':'#747a78');
  for(const x of [-w+8,w-14]){
   rect(x,-78,8,71,timber);
   rect(x+2,-74,2,59,'#98714b');
  }
  rect(-w,-58,w*2,9,timber);
  rect(-w,-14,w*2,7,timber);
  polygon([[-w-12,-73],[0,peak],[w+12,-73]],'#333943');
  polygon([[-w-7,-80],[0,peak+10],[w+7,-80]],roof);
  polygon([[0,peak+10],[w+7,-80],[w+3,-73],[0,peak+22]],tile);
  // Individual overlapping roof tiles, alternating warm highlights and shadow.
  for(let row=0;row<5;row++){
   const yy=peak+23+row*(Math.abs(peak+80)-25)/5;
   const frac=(yy-peak)/(Math.abs(peak+80));
   const span=w*frac;
   if(span<=0)continue;
   for(let i=-Math.floor(span/15);i<=Math.floor(span/15);i++){
    const tx=i*15+(row%2)*7;
    if(Math.abs(tx)>span-6)continue;
    rect(tx-5,yy,11,4,(i+row)%3===0?'#b1a6a0':'#373c46');
    rect(tx-5,yy+5,9,2,(i+v)%2?'#928e91':'#5f666b');
   }
  }
  rect(-w-7,-81,w*2+14,7,'#302f34');
  // Roof end grain and central timber finial.
  rect(-6,peak+13,12,11,'#674937');
  polygon([[-26,-91],[0,peak+30],[26,-91]],wall);
  rect(-3,peak+35,6,28,timber);
  if(barn){
   rect(-30,-58,60,62,'#493a2f');rect(-24,-53,48,56,'#926e49');
   rect(-25,-54,5,58,'#4d362a');rect(20,-54,5,58,'#4d362a');
   rect(-3,-52,6,55,'#503b2d');
   ctx.strokeStyle='#4f392b';ctx.lineWidth=5;ctx.beginPath();
   ctx.moveTo(-23,-47);ctx.lineTo(-4,0);ctx.moveTo(22,-47);ctx.lineTo(3,0);ctx.stroke();
   rect(-13,-116,26,16,'#664734');rect(-9,-112,18,9,'#e9c77e');
   for(let i=0;i<4;i++)rect(w-19+i*10,-22,8,18,'#d9b772');
  }else{
   rect(-15,-48,30,53,'#44372d');rect(-10,-43,20,47,'#855b40');
   rect(-4,-43,4,47,'#ad8457');rect(6,-21,4,4,'#f5d783');
   if(shop){
    windowAt(-w+14,-59,20);windowAt(w-36,-59,20);
    rect(-w+2,-57,w*2-4,9,'#6e3c38');
    for(let i=0;i<8;i++){const x=-w+4+i*(w*2-8)/8;
     rect(x,-55,(w*2-8)/8,22,i%2?'#f2dfbc':'#a84942')}
    rect(-w+13,-32,26,18,'#4c493b');rect(w-39,-32,26,18,'#4c493b');
    rect(-w+15,-29,22,12,'#c2934c');rect(w-37,-29,22,12,'#8fba64');
    rect(w-5,-103,36,14,'#a78c68');rect(w-2,-100,30,8,'#5b4135');
   }else{
    windowAt(-w+14,-57,20);windowAt(w-36,-57,20);
    rect(-w+9,-31,38,6,'#4c6d47');rect(w-42,-31,33,6,'#4c6d47');
    for(let i=0;i<6;i++){
     const lx=-w+12+i*6,rx=w-39+i*5;
     rect(lx,-35,4,5,i%2?'#e6a3a9':'#e7cc72');
     rect(rx,-35,4,5,i%2?'#cd7190':'#f0c77a');
    }
   }
   if(inn){
    rect(28,-119,45,16,'#3e312b');rect(31,-116,39,10,'#ead0a0');
    ctx.fillStyle='#533c2c';ctx.textAlign='center';ctx.font='bold 9px serif';ctx.fillText('SEA LANTERN',50,-107);
    rect(-w+20,-127,15,39,'#86654c');rect(-w+16,-129,23,7,'#54515b');
    rect(-w+17,-135,21,10,'#b6a5a1');
    rect(-w+22,-137,13,2,'#e0d3c4');
    rect(-4,peak+42,8,9,'#f0c26d');
   }
  }
  for(let i=0;i<5;i++){
   const dx=-w+14+i*(w*2-28)/5;
   rect(dx,0,6,6,i%2?'#aeb5a5':'#867f73');
  }
 }
 // V388: individually dressed Saltwick facades with distinct working identities.
 if(['fisher','bakery','netmaker','chandlery','harbourmaster','boathouse','cottage'].includes(kind)){
  const names={fisher:'FISHER',bakery:'BAKERY',netmaker:'NETS & ROPE',chandlery:'CHANDLERY',harbourmaster:'HARBOUR',boathouse:'BOATS',cottage:'COTTAGE'};
  rect(-51,-98,102,17,'#48382d');rect(-47,-95,94,11,'#e1c797');
  ctx.fillStyle='#443427';ctx.font='bold 10px Georgia';ctx.textAlign='center';ctx.fillText(names[kind],0,-86);
  if(kind==='fisher'||kind==='netmaker'){
   for(let n=0;n<4;n++){rect(-54+n*25,-30,3,27,'#967951');oval(-47+n*25,-16,8,5,'#8ca6a0')}
   if(kind==='netmaker'){ctx.strokeStyle='#d3c49c';ctx.lineWidth=2;for(let k=0;k<6;k++){ctx.beginPath();ctx.moveTo(-55+k*18,-46);ctx.lineTo(-38+k*18,-10);ctx.stroke()}}
  }
  if(kind==='bakery'){rect(-50,-26,100,15,'#a57952');for(let n=0;n<5;n++)oval(-38+n*19,-22,8,5,'#d6a45d');rect(49,-145,17,44,'#75635a')}
  if(kind==='chandlery'){for(let n=0;n<4;n++){rect(-50+n*31,-34,21,28,'#795e43');rect(-46+n*31,-29,13,13,n%2?'#b5a171':'#6d8e8b')}}
  if(kind==='harbourmaster'){rect(-50,-35,100,26,'#466477');rect(-45,-31,90,17,'#d3c9a8');ctx.fillStyle='#4e534c';ctx.font='bold 9px Georgia';ctx.fillText('TIDES & CHARTS',0,-19)}
  if(kind==='boathouse'){for(let n=0;n<3;n++){rect(-51+n*34,-23,26,16,'#8b6d4b');rect(-48+n*34,-19,20,5,'#c4a879')}}
  if(kind==='cottage'){for(let n=0;n<3;n++)oval(-36+n*35,-10,12,7,n%2?'#72915a':'#ad7770')}
 }
 ctx.restore();
}
// Issue #275: biome-specific full-size silhouettes on existing object anchors.
// Render only: no object generation, movement, collision, or save mutations.
// Coastal art-only treatment: existing resource IDs and collision footprints remain untouched.
// Sparse palms, no beach bushes, and shells/starfish instead of visible boulders.
function overhaulBeachScenery(o){
 if(expandedRegion(o.x,o.y)?.id!=='coast')return false;
 const t=o.type;
 if(!['tree','fir','palm','bareTree','bush','rock'].includes(t))return false;
 const id=Math.abs(Math.floor(o.id||0)),v=seeded(id*19+17);
 if(t==='bush')return true;
 if(t==='tree'||t==='fir'||t==='bareTree'||t==='palm'){
  if(t!=='palm'||v>.12)return true; // only occasional existing palms; no converted beach trees
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.size||1,o.size||1);
  ctx.fillStyle='#b8a17155';ctx.beginPath();ctx.ellipse(4,6,27,8,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#95744f';ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,4);ctx.quadraticCurveTo(14,-45,7,-88);ctx.stroke();
  ctx.strokeStyle='#d3b184';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(3,-4);ctx.quadraticCurveTo(18,-45,9,-85);ctx.stroke();
  for(let k=0;k<7;k++){const a=k*Math.PI*2/7;ctx.strokeStyle=k%2?'#477a59':'#6d9667';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(7,-88);ctx.quadraticCurveTo(7+Math.cos(a)*29,-103+Math.sin(a)*10,7+Math.cos(a)*53,-68+Math.sin(a)*18);ctx.stroke()}
  ctx.restore();return true;
 }
 if(t==='rock'){
  ctx.save();ctx.translate(o.x,o.y);ctx.scale(Math.min(1,o.size||1),Math.min(1,o.size||1));
  if(v<.23){ // starfish, five arms and a dotted centre
   ctx.fillStyle='#b86f55';ctx.beginPath();
   for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?6:15;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath();ctx.fill();
   ctx.fillStyle='#f2c9a0';for(let k=0;k<5;k++){const a=k*Math.PI*2/5;ctx.fillRect(Math.cos(a)*7-1,Math.sin(a)*7-1,2,2)}
  }else if(v<.8){ // scallop shell with fine radiating ribs
   ctx.fillStyle=v<.52?'#e9d6b9':'#d5a58e';ctx.beginPath();ctx.ellipse(0,0,13,9,-.2,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#aa8877';ctx.lineWidth=1.2;
   for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(0,6);ctx.lineTo(k*3,-7);ctx.stroke()}
  }else{ // small spiral shell
   ctx.fillStyle='#eee0c4';ctx.beginPath();ctx.ellipse(0,0,10,7,.4,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#bd9678';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(1,0,4,0,Math.PI*1.7);ctx.stroke();
  }
  ctx.restore();return true;
 }
 return false;
}
function overhaulBiomeScenery(o){
 const region=expandedRegion(o.x,o.y),biome=region?.id||'woodland',type=o.type;
 if(!['tree','fir','palm','bareTree','rock'].includes(type))return false;
 if(biome==='woodland')return false; // keep approved central woodland artwork
 const seed=Math.abs(Math.floor(o.id||0)),variant=seed%4,scale=o.size||1;
 const conifer=biome==='snow'||(biome==='downs'&&variant===0);
 const dead=biome==='wasteland'||biome==='fen';
 const tropical=biome==='rainforest'||(biome==='coast'&&type==='palm');
 const arid=biome==='desert'||biome==='eastDunes';
 const rock=type==='rock'||(arid&&type==='bareTree');
 const palette={
  snow:['#304b50','#50746e','#a9c9c8','#e4f0ed','#647f8b'],
  fen:['#293e32','#506c49','#8a9364','#a8ae84','#4e554e'],
  rainforest:['#184b35','#30764b','#70aa5b','#b0c977','#536c58'],
  downs:['#385a3b','#5c8751','#a5bc76','#d5cf93','#777d68'],
  desert:['#786044','#b08b60','#dfbc81','#eed7a1','#9b785b'],
  eastDunes:['#755d43','#a8855d','#ddbb82','#eed4a0','#987454'],
  coast:['#3a6556','#5b9472','#a6bb83','#e2d6a4','#8a8e80'],
  wasteland:['#363a39','#5b5852','#867b70','#a99b85','#66605a']
 }[biome];
 if(!palette)return false;
 const [shadow,mid,light,highlight,stone]=palette;
 const blob=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()};
 const poly=(pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()};
 ctx.save();ctx.translate(o.x,o.y);ctx.scale(scale,scale);
 blob(3,9,rock?37:31,rock?10:8,'#1b292850');
 if(rock){
  const w=31+variant*8,h=29+variant*7;
  poly([[-w,5],[-w*.8,-h*.5],[-w*.3,-h],[w*.35,-h*.85],[w,-h*.3],[w*.83,7]],stone);
  poly([[-w*.8,-h*.5],[-w*.3,-h],[w*.35,-h*.85],[w*.1,-h*.4],[-w*.5,-h*.2]],highlight);
  poly([[w*.35,-h*.85],[w,-h*.3],[w*.83,7],[w*.1,-h*.4]],mid);
  if(biome==='snow')poly([[-w*.8,-h*.5],[-w*.3,-h],[w*.35,-h*.85],[w*.58,-h*.55],[-w*.2,-h*.6]],'#f0f5ec');
  if(biome==='wasteland')for(let i=0;i<3;i++)blob(-15+i*14,-h*.45+i*3,3,2,shadow);
 }else if(conifer||type==='fir'){
  const h=130+variant*12,w=43+variant*4;
  ctx.fillStyle=stone;ctx.fillRect(-6,-45,12,52);
  for(let j=0;j<4;j++){
   const y=-17-j*26,spread=w-j*7;
   poly([[-spread,y],[0,-h+j*13],[spread,y]],j%2?shadow:mid);
   poly([[-spread*.72,y-5],[0,-h+j*13],[3,y-10]],light);
   if(biome==='snow')poly([[-spread*.67,y-12],[0,-h+j*13],[spread*.5,y-15]],highlight);
  }
 }else if(biome==='coast'&&type==='tree'){
  // Wind-shaped salt-tolerant coastal pines: lower, asymmetric canopies.
  ctx.strokeStyle=stone;ctx.lineWidth=12;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,6);ctx.quadraticCurveTo(-7,-36,-19,-65);ctx.stroke();
  for(let i=0;i<5;i++){
   const xx=-30+(i-2)*16,yy=-72-(i%2)*11;
   blob(xx,yy,25,13,i%2?shadow:mid);
   blob(xx-6,yy-5,15,7,light);
  }
  blob(-39,-92,24,12,mid);blob(-46,-97,13,6,highlight);
 }else if(biome==='fen'&&type==='tree'){
  // Crooked waterlogged alder with hanging moss and small canopy.
  ctx.strokeStyle=stone;ctx.lineWidth=11;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(-7,-57);ctx.lineTo(9,-104);ctx.moveTo(-6,-51);ctx.lineTo(-36,-77);ctx.moveTo(4,-80);ctx.lineTo(30,-94);ctx.stroke();
  for(let i=0;i<4;i++){
   const xx=-32+i*20,yy=-94-(i%2)*12;
   blob(xx,yy,19,14,i%2?shadow:mid);blob(xx-5,yy-5,11,7,light);
   ctx.strokeStyle='#8a9770';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(xx+9,yy+8);ctx.lineTo(xx+7,yy+25+variant*3);ctx.stroke();
  }
  for(let i=0;i<5;i++){const xx=-24+i*12;ctx.strokeStyle=mid;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx,5);ctx.lineTo(xx-4,-10-(i%3)*7);ctx.stroke();}
 }else if(dead||type==='bareTree'){
  ctx.strokeStyle=stone;ctx.lineCap='square';ctx.lineWidth=11;
  ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(variant*3-5,-117);ctx.moveTo(-3,-70);ctx.lineTo(-33,-106);ctx.moveTo(0,-88);ctx.lineTo(37,-127);ctx.stroke();
  ctx.strokeStyle=mid;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-33,-106);ctx.lineTo(-39,-128);ctx.moveTo(37,-127);ctx.lineTo(48,-142);ctx.stroke();
  if(biome==='fen')for(let i=0;i<3;i++)blob(-26+i*24,-91-i*9,14,8,shadow);
 }else if(tropical){
  ctx.fillStyle=stone;ctx.fillRect(-7,-73,14,80);
  for(let i=0;i<6;i++){
   const a=i*Math.PI*2/6,xx=Math.cos(a)*44,yy=-102+Math.sin(a)*24;
   blob(xx,yy,37,27,i%2?mid:shadow);blob(xx-8,yy-7,25,16,light);
  }
  blob(0,-132,37,28,mid);blob(-8,-143,23,14,highlight);
 }else if(arid){
  ctx.fillStyle=stone;ctx.fillRect(-5,-44,10,51);
  for(let i=0;i<4;i++){const xx=(i-1.5)*19;blob(xx,-53-(i%2)*16,26,16,i%2?mid:shadow);blob(xx-6,-61-(i%2)*16,15,9,light)}
 }else{
  ctx.fillStyle=stone;ctx.fillRect(-7,-64,14,71);
  for(let i=0;i<5;i++){const xx=(i-2)*23,yy=-85-(i%2)*22;blob(xx,yy,30,24,i%2?shadow:mid);blob(xx-6,yy-8,20,13,light)}
  blob(0,-118,35,25,mid);blob(-10,-127,21,12,highlight);
 }
 ctx.restore();return true;
}
function worldArtScenery(o){
 if(o.type.startsWith('hamlet-')){drawHamletScenery(o);return true}
 if(overhaulBeachScenery(o))return true;
 if(overhaulBiomeScenery(o))return true;
 const type=o.type;
 const map={tree:'tree',fir:'fir',palm:'palm',bareTree:'bareTree',cactus:'cactus',
  rock:'rock',bush:'bush',flower:'flower',mushroom:'mushroom'};
 const name=map[type];if(!name)return false;
 const size=o.size||1;
 const dimensions={
  tree:[150,142],fir:[107,156],palm:[112,139],bareTree:[100,124],cactus:[75,90],
  rock:[86,66],bush:[76,65],flower:[36,36],mushroom:[46,37]
 };
 const id=Math.abs(Math.floor(o.id||0)),v=id%6;
 // V162: rocks vary between loose stones, medium rocks and large boulders.
 // Their actual collision and harvest data are unchanged.
 const rockScale=type==='rock'?[.48,.67,.88,1.12,1.43,1.72][id%6]:1;
 // Alternate slender firs with round deciduous trees so the forest isn't one
 // wall of repeated circles. Slightly vary canopy sizes without touching trunks,
 // collisions, saves or the underlying landscape.
 const spriteName=type==='tree'&&id%7===0?'fir':name;
 const [w,h]=dimensions[spriteName];
 const isTree=type==='tree'||type==='fir';
 const campNear=isTree&&Math.hypot(o.x-cottage.x,o.y-cottage.y)<420;
 const canopyScale=isTree?(campNear?.70:.77)+seeded(id*43+78)*.16:1;
 if(type==='rock')rbDrawRock(o);
 else if(type==='cactus')drawRegionalScenery(o); // V173: use updated saguaro artwork, not the old cached sprite
 else worldSprite(spriteName,o.x,o.y,w*size*canopyScale*rockScale,h*size*canopyScale*rockScale,v);
 if(type==='rock'){
  const hits=Number(state.boulderHits[o.id])||0;
  if(hits){ctx.save();ctx.strokeStyle='#282f35';ctx.lineWidth=2.5;ctx.beginPath();
   ctx.moveTo(o.x-10,o.y-25);ctx.lineTo(o.x+3,o.y-16);ctx.lineTo(o.x-6,o.y-5);
   if(hits>=2){ctx.moveTo(o.x+3,o.y-16);ctx.lineTo(o.x+18,o.y-26)}
   ctx.stroke();ctx.restore()}
 }
 return true;
}


// V204: Spector artwork integration. Source sheet: assets/spectors-sheet.jpg
// The supplied image has a black matte; remove it once on load and cache each frame.
const spectorSheet=new Image();
const spectorFrames={};
let spectorReady=false;
spectorSheet.onload=()=>{
 const rows=[{name:'idle',y:0,n:8},{name:'move',y:143,n:8},{name:'alert',y:257,n:6},{name:'attack',y:376,n:8},{name:'hit',y:503,n:4},{name:'fade',y:630,n:6}];
 const bottoms=[143,257,376,503,630,768];
 rows.forEach((row,ri)=>{
  spectorFrames[row.name]=[];
  const step=139, left=139, width=136;
  for(let j=0;j<row.n;j++){
   const c=document.createElement('canvas');c.width=width;c.height=bottoms[ri]-row.y;
   const x=left+j*step;
   const g=c.getContext('2d',{willReadFrequently:true});
   g.drawImage(spectorSheet,x,row.y,width,c.height,0,0,width,c.height);
   const pixels=g.getImageData(0,0,width,c.height);
   for(let p=0;p<pixels.data.length;p+=4){
    const r=pixels.data[p],gr=pixels.data[p+1],b=pixels.data[p+2];
    const brightness=Math.max(r,gr,b);
    const alpha=Math.max(0,Math.min(255,(brightness-9)*6));
    pixels.data[p+3]=Math.min(pixels.data[p+3],alpha);
   }
   g.putImageData(pixels,0,0);spectorFrames[row.name].push(c);
  }
 });
 spectorReady=true;
};
spectorSheet.onerror=()=>{spectorReady=false};
spectorSheet.src='./assets/spectors-sheet.jpg';
function drawSpecterSheet(o){
 if(!spectorReady)return false;
 const g=ghostBehaviour.get(o.id);
 const mode=g?.mode==='chase'?'attack':g?.mode==='alert'?'alert':'move';
 const frames=spectorFrames[mode]||spectorFrames.idle;
 if(!frames?.length)return false;
 const tick=performance.now()/1000,idx=Math.floor(tick*7+(o.id%7))%frames.length;
 const hover=Math.sin(tick*1.6+o.id)*8;
 ctx.save();ctx.translate(0,hover-46);
 ctx.globalAlpha*=.86;ctx.shadowColor='#b9a1ff';ctx.shadowBlur=10;
 ctx.drawImage(frames[idx],-46,-46,92,92);
 ctx.restore();return true;
}

// V202: each rare specter independently wanders across the Ashen Expanse.
// Render-only movement: stable spawn IDs, no save migration, and biome-safe boundaries.
// V203: rare ghosts patrol the wasteland, pursue Haigen briefly and disengage.
const ghostBehaviour=new Map();
let ghostStunMs=0;
function wanderingSpecter(o){
 const r=expandedRegions.find(r=>r.id==='wasteland');
 if(!r)return o;
 let g=ghostBehaviour.get(o.id);
 if(!g){g={x:o.x,y:o.y,mode:'roam',cooldown:0,phase:seeded(o.id*31+7)*6.283};ghostBehaviour.set(o.id,g)}
 return {...o,x:g.x,y:g.y};
}
// Spectors emerge at dusk and retreat before daylight.
function spectorsActive(){const p=((state.daytime%180)+180)%180;return p>=90&&p<171}
function updateWastelandGhosts(dt){
 if(!spectorsActive()){ghostStunMs=0;for(const g of ghostBehaviour.values())g.mode='roam';return;}

 const r=expandedRegions.find(r=>r.id==='wasteland');
 if(!r)return;
 ghostStunMs=Math.max(0,ghostStunMs-dt);
 const step=Math.min(dt,50)/1000;
 for(const o of objects){
  if(o.type!=='specter'||worldEditorHidden.has(o.id))continue;
  let g=ghostBehaviour.get(o.id);
  if(!g){g={x:o.x,y:o.y,mode:'roam',cooldown:0,phase:seeded(o.id*31+7)*6.283};ghostBehaviour.set(o.id,g)}
  g.cooldown=Math.max(0,g.cooldown-dt);
  const distance=Math.hypot(state.x-g.x,state.y-g.y);
  const playerInWastes=expandedRegion(state.x,state.y)?.id==='wasteland';
  if(g.mode==='chase'&&(!playerInWastes||distance>460))g.mode='roam';
  else if(g.mode==='roam'&&playerInWastes&&distance<235&&g.cooldown<=0&&collapseRemaining<=0)g.mode='chase';
  let tx,ty,speed;
  if(g.mode==='chase'){tx=state.x;ty=state.y;speed=75*(1.45-.38*Math.min(1.4,o.size||1))}
  else{
   const t=performance.now()/1000;
   tx=r.x+r.w*(.18+seeded(o.id*13+2)*.64)+Math.sin(t*.035+g.phase)*r.w*.22;
   ty=r.y+r.h*(.18+seeded(o.id*23+4)*.64)+Math.cos(t*.029+g.phase)*r.h*.22;
   speed=22*(1.55-.42*Math.min(1.4,o.size||1));
  }
  const d=Math.hypot(tx-g.x,ty-g.y);
  if(d>1){
   const travel=Math.min(d,speed*step);
   const nx=clamp(g.x+(tx-g.x)/d*travel,r.x+90,r.x+r.w-90);
   const ny=clamp(g.y+(ty-g.y)/d*travel,r.y+90,r.y+r.h-90);
   if(expandedRegion(nx,ny)?.id==='wasteland'){g.x=nx;g.y=ny}
  }
  if(g.mode==='chase'&&distance<45&&g.cooldown<=0&&ghostStunMs<=0){
   if(takeDamage(8,'A wandering spirit',false,{x:g.x,y:g.y})){
    ghostStunMs=420;g.cooldown=4500;g.mode='roam';
    notify('👻 A chilling touch! Haigen is stunned.');
   }else{g.cooldown=1200;g.mode='roam'}
  }
 }
}
const woodlandSceneryArt=new Image();
woodlandSceneryArt.src='./assets/woodland-scenery-v333.webp';
// Tree-only white matte removal and edge colour decontamination, before downsampling.
function cleanForestMatte(p,w,h){
 const d=p.data,src=new Uint8ClampedArray(d);
 for(let i=0;i<d.length;i+=4){
  const lo=Math.min(src[i],src[i+1],src[i+2]),hi=Math.max(src[i],src[i+1],src[i+2]);
  if(lo>=238&&hi-lo<=24)d[i+3]=0;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;if(!d[i+3])continue;
  const lo=Math.min(src[i],src[i+1],src[i+2]);if(lo<115)continue;
  let edge=false,best=-1,score=Infinity;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
   if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;
   const j=(yy*w+xx)*4;if(!d[j+3]){edge=true;continue;}
   const m=Math.min(src[j],src[j+1],src[j+2]);if(m>=lo-25||m>190)continue;
   const s=dx*dx+dy*dy;if(s<score){score=s;best=j;}
  }
  if(!edge)continue;
  if(best>=0){
   let num=0,den=0;for(let k=0;k<3;k++){const f=255-src[best+k];num+=(255-src[i+k])*f;den+=f*f;}
   const a=Math.max(0,Math.min(1,num/Math.max(1,den)));
   if(a<.07){d[i+3]=0;continue;}
   if(a<.94){for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,255-(255-src[i+k])/a));d[i+3]=Math.round(src[i+3]*a);}
  }else if(lo>200){d[i+3]=Math.round(src[i+3]*Math.max(0,(238-lo)/38));}
 }
}
// Remove remaining light matte only along transparent silhouette boundaries.
function defringeForestEdges(p,w,h){
 const d=p.data,src=new Uint8ClampedArray(d);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;if(!src[i+3])continue;
  const lo=Math.min(src[i],src[i+1],src[i+2]),hi=Math.max(src[i],src[i+1],src[i+2]);
  if(lo<155||hi-lo>65)continue;
  let edge=false,best=-1,score=Infinity;
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
   const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h){edge=true;continue;}
   const j=(yy*w+xx)*4,dist=dx*dx+dy*dy;
   if(dist<=4&&src[j+3]<48)edge=true;
   if(src[j+3]>200&&Math.min(src[j],src[j+1],src[j+2])<lo-35&&dist<score){best=j;score=dist;}
  }
  if(!edge)continue;
  if(best>=0){let n=0,v=0;for(let k=0;k<3;k++){const f=255-src[best+k];n+=(255-src[i+k])*f;v+=f*f;}const a=Math.max(0,Math.min(1,n/Math.max(1,v)));for(let k=0;k<3;k++)d[i+k]=src[best+k];d[i+3]=Math.round(src[i+3]*a);}
  else if(lo>215&&hi-lo<35)d[i+3]=Math.round(src[i+3]*.35);
 }
}
function trimSceneryAlpha(c){
 const g=c.getContext('2d',{willReadFrequently:true}),p=g.getImageData(0,0,c.width,c.height).data;
 let l=c.width,t=c.height,r=-1,b=-1;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){if(p[(y*c.width+x)*4+3]>16){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}}
 if(r<l)return c;
 l=Math.max(0,l-2);t=Math.max(0,t-2);r=Math.min(c.width-1,r+2);b=Math.min(c.height-1,b+2);
 const out=document.createElement('canvas');out.width=r-l+1;out.height=b-t+1;out.getContext('2d').drawImage(c,l,t,out.width,out.height,0,0,out.width,out.height);return out;
}
const forestVarietySprites=['tree_rowan.png','tree_oak_01.png','tree_oak_02.png','tree_oak_03.png','tree_birch_01.png','tree_birch_02.png','tree_birch_03.png','pine_variant_01.png','pine_variant_02.png'].map((file)=>{
 const asset={canvas:null};const img=new Image();
 img.onload=()=>{try{const c=document.createElement('canvas');const scale=Math.min(1,384/Math.max(img.naturalWidth,img.naturalHeight));c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const p=g.getImageData(0,0,c.width,c.height);cleanForestMatte(p,c.width,c.height);defringeForestEdges(p,c.width,c.height);g.putImageData(p,0,0);const out=document.createElement('canvas');out.width=Math.max(1,Math.round(c.width*scale));out.height=Math.max(1,Math.round(c.height*scale));out.getContext('2d').drawImage(c,0,0,out.width,out.height);asset.canvas=trimSceneryAlpha(out);}catch(e){console.warn('Forest sprite',file,e);}};
 img.src='./'+file+'?v=457';return asset;
});
function forestVarietyIndex(o){if(o.type!=='tree'||(!rbWoodland(o.x,o.y)&&!(o.id>=710000&&o.id<711400))||seeded(o.id*73+19)<.35)return -1;const cluster=seeded(Math.floor(o.x/420)*137+Math.floor(o.y/420)*311+7);const v=seeded(o.id*97+31);return cluster<.15?0:cluster<.43?1+Math.floor(v*3):cluster<.73?4+Math.floor(v*3):7+Math.floor(v*2);}
function drawForestVariety(o){const i=forestVarietyIndex(o);if(i<0)return false;const c=forestVarietySprites[i].canvas;if(!c)return false;const h=136*(o.size||1)*(.88+seeded(o.id*37+5)*.27),w=h*c.width/c.height;ctx.save();ctx.globalAlpha*=foliageVisibility(o);ctx.imageSmoothingEnabled=true;ellipse(o.x,o.y+2,w*.13,h*.022,'#292a2728');ctx.drawImage(c,o.x-w/2,o.y-h+4,w,h);ctx.restore();return true;}
const saplingAtlas=new Image(),saplingFrames=[];
saplingAtlas.onload=()=>{const w=saplingAtlas.naturalWidth,h=saplingAtlas.naturalHeight;
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
 const c=document.createElement('canvas');c.width=Math.floor(w/4);c.height=Math.floor(h/3);const g=c.getContext('2d');g.drawImage(saplingAtlas,col*w/4,row*h/3,w/4,h/3,0,0,c.width,c.height);
 const p=g.getImageData(0,0,c.width,c.height);cleanCharacterMatte(p,c.width,c.height);g.putImageData(p,0,0);
 let l=c.width,r=0,t=c.height,b=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p.data[(y*c.width+x)*4+3]>48){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 saplingFrames.push({c,l,t,w:Math.max(1,r-l+1),h:Math.max(1,b-t+1)});
 }};
saplingAtlas.src='./sapling_growth.png';
function drawRegrowingSapling(o){
 if(saplingFrames.length!==12)return;
 const age=Date.now()-Number(state.harvestedAt[o.id]);if(!Number.isFinite(age)||age<0||age>=regrowMs.tree)return;
 const stage=Math.min(3,Math.floor(age/(regrowMs.tree/4))),variant=forestVarietyIndex(o),row=variant>=4&&variant<=6?1:variant>=7?2:0;
 const f=saplingFrames[row*4+stage],h=[24,40,62,88][stage]*(o.size||1),w=h*f.w/f.h;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(f.c,f.l,f.t,f.w,f.h,o.x-w/2,o.y-h,w,h);ctx.restore();
}
function drawWoodlandArtwork(o){
 if(drawForestVariety(o))return true;
 const type=o.type;
 if(!['tree','bareTree','fir','rock'].includes(type)||!woodlandSceneryArt.naturalWidth)return false;
 const variant=seeded(o.id*37+5);
 const cell=type==='rock'?(variant<.5?3:4):type==='bareTree'?(variant<.55?0:1):type==='fir'?5:2;
 const size=(type==='rock'?solidRadius(o)*2.45:(type==='bareTree'?114:type==='fir'?145:136)*(o.size||1))*(.94+variant*.12);
 ctx.save();ctx.globalAlpha*=foliageVisibility(o);ctx.imageSmoothingEnabled=false;
 // Job 6: woodland-only layered canopy shade, behind the existing artwork.
 // Three translucent ellipses avoid gradients, new assets and per-frame allocations.
 if(rbWoodland(o.x,o.y)&&type!=='rock'){
  const drift=(seeded(o.id*43+7)-.5)*size*.12;
  // Job 16: modulate existing canopy shade gently in daylight; no new layers.
  const shadeAlpha=ctx.globalAlpha;
  ctx.globalAlpha*=1-(1-nightStrength())*(.13+.09*Math.sin(time*.00012+o.x*.0009+o.y*.0006));
  ellipse(o.x+size*.13+drift,o.y+size*.035,size*.36,size*.105,'#263b2a12');
  ellipse(o.x+size*.07+drift,o.y+size*.025,size*.28,size*.077,'#2534271b');
  ellipse(o.x+drift*.4,o.y+2,size*.18,size*.047,'#1b292022');
  ctx.globalAlpha=shadeAlpha;
 }
 // Job 8: low moss at existing woodland trunks, behind original sprites.
 if(type!=='rock'&&rbWoodland(o.x,o.y)&&Math.hypot(o.x-cottage.x,o.y-cottage.y)>310&&
    homesteadPlots.every(p=>Math.hypot(o.x-p.x,o.y-p.y)>220)&&roadDistance(o.x,o.y)>115){
  ellipse(o.x-size*.12,o.y+3,size*.11,size*.025,'#486b4350');
  ellipse(o.x+size*.11,o.y+4,size*.08,size*.02,'#647a4650');
 }
 ellipse(o.x,o.y+2,size*(type==='rock'?.32:.22),size*.055,'#292a2748');
 // Job 18: move only the upper foliage pixels; keep the lower trunk and roots fixed.
 const sx=cell%3*192,sy=Math.floor(cell/3)*192,top=o.y-size+4;
 if(rbWoodland(o.x,o.y)&&(type==='tree'||type==='fir')){
  const gust=Math.max(0,Math.sin(time*.00018+o.x*.085+o.y*.065));
  const sway=Math.sin(time*.00065+o.x*.017+o.y*.023+seeded(o.id*29)*6.28)*(.25+gust*.75);
  const canopyH=124;
  ctx.drawImage(woodlandSceneryArt,sx,sy+canopyH,192,192-canopyH,o.x-size/2,top+size*canopyH/192,size,size*(192-canopyH)/192);
  ctx.save();
  // Job 19: overlap the canopy crop by 3 source pixels, then restore a fixed seam strip.
  const seam=3,seamY=top+size*(canopyH-seam)/192;
  ctx.beginPath();ctx.rect(o.x-size/2-3,top-3,size+6,size*canopyH/192+3);ctx.clip();
  ctx.drawImage(woodlandSceneryArt,sx,sy,192,canopyH,o.x-size/2+sway,top,size,size*canopyH/192);
  ctx.drawImage(woodlandSceneryArt,sx,sy+canopyH-seam,192,seam,o.x-size/2,seamY,size,size*seam/192);
  ctx.restore();
 }else ctx.drawImage(woodlandSceneryArt,sx,sy,192,192,o.x-size/2,top,size,size);
 if(type==='rock'&&state.boulderHits[o.id]){
  ctx.strokeStyle='#332f2a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(o.x-size*.08,o.y-size*.26);
  ctx.lineTo(o.x+2,o.y-size*.18);ctx.lineTo(o.x-3,o.y-size*.08);ctx.stroke();
 }
 ctx.restore();return true;
}
// V408: understated landmarks, painted directly on the eastern island.
function drawEasternIslandLandmarks(){
 ctx.save();ctx.translate(200,5600);
 const oval=(x,y,rx,ry,fill)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();};
 // Thrummaw's open fighting basin, deliberately free of obstructing scenery.



 // Oasis: shallow blue-green pool and wet banks.
 oval(8120,2250,185,112,'#aa97665c');
 oval(8120,2250,151,87,'#6eab9e');
 oval(8120,2250,115,62,'#8ac6b7');
 oval(8080,2228,40,16,'#b3dfce77');
 // Ruined sandstone temple: broken columns and weathered central platform.
 ctx.save();ctx.translate(8800,350);
 ctx.fillStyle='#b69a70';ctx.fillRect(-145,-65,290,125);
 ctx.fillStyle='#d8bd8b';ctx.fillRect(-128,-76,256,112);
 ctx.fillStyle='#a48b6a';ctx.fillRect(-105,-43,210,64);
 for(const x of [-120,-60,65,125]){ctx.fillStyle='#e3cca0';ctx.fillRect(x-12,-94,24,67);ctx.fillStyle='#99816a';ctx.fillRect(x-16,-96,32,11);}
 ctx.fillStyle='#554b42';ctx.fillRect(-31,-46,62,70);
 ctx.restore();
 // Wind-worn canyon ridges to the southeast, with a broad pass.
 for(const [x,y,w] of [[9310,2140,230],[9500,2450,220],[9300,2540,160]]){
  oval(x,y,w,39,'#aa856a88');oval(x-14,y-11,w*.75,20,'#e4c395aa');
 }
 ctx.restore();
}
const fungiSprites=[];
const fungiSheet=new Image();
fungiSheet.onload=()=>{
 const rows=[[0,232,[0,236,398,598,828,1028,1228,1536]],[232,430,[0,225,415,613,835,1020,1345,1536]],[430,620,[0,270,480,696,820,1050,1297,1536]],[620,820,[0,245,477,715,919,1125,1322,1536]],[820,1024,[0,312,482,654,839,1024,1225,1536]]];
 for(const [y,b,xs] of rows)for(let j=0;j<xs.length-1;j++){
 const x=xs[j],w=xs[j+1]-x,h=b-y,cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(fungiSheet,x*fungiSheet.naturalWidth/1536,y*fungiSheet.naturalHeight/1024,w*fungiSheet.naturalWidth/1536,h*fungiSheet.naturalHeight/1024,0,0,w,h);
 const p=g.getImageData(0,0,w,h);cleanForestMatte(p,w,h);g.putImageData(p,0,0);fungiSprites.push(cv);
 }
};
fungiSheet.src='./mushroom_sprite_sheet.png?v=461';
function drawNewFungi(o){
 if(o.type!=='mushroom'||(!rbWoodland(o.x,o.y)&&o.id<2000000)||!fungiSprites.length)return false;
 const im=fungiSprites[Math.floor(seeded(o.id*37+19)*fungiSprites.length)],w=42*(o.size||1),h=w*im.height/im.width;
 ctx.drawImage(im,o.x-w/2,o.y-h+5,w,h);return true;
}
function drawSceneryNearHaigen(o){
 if(o.type==='bush'){bush(o);return;}
 if(drawNewFungi(o))return;
 if(overhaulBeachScenery(o))return;
 // Route woodland flowers before the cached atlas path, which otherwise returns early.
 if(rbEnabled&&o.type==='flower'&&rbWoodland(o.x,o.y)){
  ctx.save();ctx.globalAlpha*=foliageVisibility(o);rbDrawFlower(o);ctx.restore();return;
 }
 if(drawWoodlandArtwork(o))return;
 if(o.type==='specter'){if(spectorsActive())drawRegionalScenery(wanderingSpecter(o));return}
 if(o.type.startsWith('hamlet-')){drawHamletScenery(o);return}
 if(rbEnabled){const alpha=foliageVisibility(o);ctx.save();ctx.globalAlpha*=alpha;const rendered=worldArtScenery(o);ctx.restore();if(rendered)return;}
 const woodland=rbEnabled&&rbWoodland(o.x,o.y);
 const renderer={tree:woodland?rbDrawTree:tree,rock:woodland?rbDrawRock:rock,bush:woodland?rbDrawBush:bush,flower:woodland?rbDrawFlower:flower,mushroom:woodland?rbDrawMushroom:mushroomPatch,
  cactus:drawRegionalScenery,palm:drawRegionalScenery,specter:drawRegionalScenery,
  fir:drawRegionalScenery,bareTree:drawRegionalScenery}[o.type];
 if(!renderer)return;
 const alpha=foliageVisibility(o);
 if(alpha<.997){ctx.save();ctx.globalAlpha*=alpha;renderer(o);ctx.restore()}
 else renderer(o);
}

function tree(o){
 const n=nightStrength(),form=Math.floor(seeded(o.id*91+17)*4),size=o.size||1;
 const width=.82+seeded(o.id*17+51)*.45,height=.76+seeded(o.id*29+11)*.9;
 const trunk=['#75583d','#806044','#92745a','#78654a'][form];
 const darkLeaves=['#278746','#2b8045','#438b48','#477e4e'];
 const lightLeaves=['#82c66b','#70b85d','#91ca74','#9cc880'];
 ctx.save();ctx.translate(o.x,o.y);ctx.scale(size*width,size*height);
 ellipse(3,10,29,9,'#25433450');
 ctx.fillStyle=mixColour(trunk,'#514f5e',n);ctx.fillRect(form===2?-7:-6,-60,form===2?14:12,69);
 ctx.strokeStyle=mixColour('#b09165','#6b6c7f',n);ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(-2,-49);ctx.lineTo(-2,0);ctx.stroke();
 const leaf=(x,y,rx,ry,k)=>{ellipse(x+3,y+4,rx,ry,mixColour('#265c40','#244b36',n));ellipse(x,y,rx,ry,mixColour(darkLeaves[(form+k)%4], '#315a41',n));ellipse(x-5,y-6,rx*.7,ry*.62,mixColour(lightLeaves[(form+k)%4],'#729275',n))};
 if(form===0){ // Rounded, mature broadleaf.
  leaf(-23,-70,31,26,0);leaf(24,-74,35,26,1);leaf(0,-99,41,31,2);
 }else if(form===1){ // Tall, narrow woodland tree.
  leaf(-12,-63,20,28,1);leaf(13,-73,22,31,0);leaf(-1,-109,26,36,2);
 }else if(form===2){ // Wide, uneven oak canopy with visible forked limbs.
  ctx.strokeStyle=mixColour(trunk,'#4c4c5b',n);ctx.lineWidth=8;
  ctx.beginPath();ctx.moveTo(0,-56);ctx.lineTo(-26,-76);ctx.moveTo(1,-55);ctx.lineTo(32,-79);ctx.stroke();
  leaf(-37,-76,36,23,1);leaf(36,-76,37,25,2);leaf(2,-97,39,30,0);leaf(-9,-113,23,19,3);
 }else{ // Small airy birch-like tree.
  ctx.strokeStyle='#d6ccab';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(1,-56);ctx.lineTo(1,-10);ctx.stroke();
  leaf(-18,-67,23,24,0);leaf(21,-81,22,26,2);leaf(0,-108,30,27,1);
 }
 for(let i=0;i<5;i++){const x=-19+seeded(o.id*13+i*37)*45,y=-92+seeded(o.id*17+i*29)*33;ellipse(x,y,2.8,2,mixColour('#c4db92','#abc49e',n))}
 ctx.restore();
}
function rock(o){
 const v=Math.floor(seeded(o.id*83+7)*4),w=(o.size||1)*(.74+seeded(o.id*41+4)*.57),h=(o.size||1)*(.7+seeded(o.id*23+16)*.55);
 const palettes=[['#9ca7a4','#ced0c1','#667f84'],['#8e8f92','#b8b6a7','#686a77'],['#9d9d86','#c9c5ae','#777b70'],['#7d9691','#a8bcb3','#637e79']];
 const [body,face,edge]=palettes[v];
 const shapes=[
  [[-29,1],[-22,-18],[-5,-27],[20,-18],[32,-4],[19,11],[-18,10]],
  [[-33,4],[-14,-24],[2,-19],[13,-31],[29,-10],[23,10],[-15,12]],
  [[-24,6],[-18,-12],[-5,-18],[8,-16],[22,-5],[29,10],[-12,12]],
  [[-33,4],[-23,-18],[7,-28],[25,-17],[30,0],[10,13],[-20,10]]
 ];
 ctx.save();ctx.translate(o.x,o.y);ctx.scale(w,h);
 ellipse(3,9,27,9,'#263f3c66');
 poly(shapes[v],body,edge);
 poly(v===2?[[-18,-12],[-5,-18],[8,-16],[15,-5],[-9,-4]]:[[-23,-15],[-4,-25],[19,-17],[7,-6],[-27,0]],face);
 ctx.strokeStyle='#56676665';ctx.lineWidth=2;ctx.beginPath();
 ctx.moveTo(-6,-5);ctx.lineTo(2,3);ctx.lineTo(7,9);ctx.stroke();
 ctx.restore();
}
// Pickable resource mushrooms are distinct from flowers and have visible stems/caps.
function mushroomPatch(o){
 const x=o.x,y=o.y,v=seeded(o.id*21+11),n=nightStrength(),medical=medicinalMushroom(o);
 ellipse(x,y+4,23,10,'#315b3f88');
 for(let i=0;i<3;i++){
  const xx=x+(i-1)*12,hh=(i===1?18:11)+v*5,yy=y+3+(i%2)*3;
  ctx.fillStyle=mixColour('#eee0bd','#b3aeac',n);
  ctx.fillRect(xx-3,yy-hh,6,hh);
  ellipse(xx,yy-hh,7+(i===1?4:1),4.8,medical?mixColour('#91c6d1','#697f9b',n):(i===1?mixColour('#b46e50','#88757b',n):mixColour('#cc9a67','#948b83',n)));
  ellipse(xx-3,yy-hh-2,2.4,1.3,'#e9c9a1');
 }
}

const woodlandBushImage=new Image();
woodlandBushImage.src='./woodland_bushes.png?v=475';
function bush(o){if(woodlandBushImage.complete&&woodlandBushImage.naturalWidth){
 const variants=[0,1,4,5,6,7,9,11],seed=seeded(o.x*17.13+o.y*31.71),idx=variants[Math.floor(seed*variants.length)%variants.length];
 const sw=woodlandBushImage.naturalWidth/4,sh=woodlandBushImage.naturalHeight/3,w=60+seed*22,h=w*sh/sw;
 ctx.drawImage(woodlandBushImage,(idx%4)*sw,Math.floor(idx/4)*sh,sw,sh,o.x-w/2,o.y-h+8,w,h);
 if(berryReady(o)){for(let i=0;i<4;i++){const x=o.x+(seeded(o.x+i*31)-.5)*w*.55,y=o.y-h*.38-seeded(o.y+i*19)*h*.25;ellipse(x,y,3,3,'#a62d36');ellipse(x-1,y-1,1,1,'#e98572')}}
 return;
 }const n=nightStrength(),v=Math.abs(Math.floor(o.x*.07+o.y*.03))%3;const tint=(day,dark)=>{if(n<=0)return day;if(n>=1)return dark;const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const a=rgb(day),b=rgb(dark);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*n).toString(16).padStart(2,'0')).join('')};ellipse(o.x,o.y+5,28,12,tint('#1e5b38','#234e37'));ellipse(o.x-14,o.y-12,20,20,tint('#5a994d',['#426b4d','#3a6856','#557350'][v]));ellipse(o.x+13,o.y-13,22,21,tint('#79b25c',['#679474','#579b70','#79976a'][v]));if(berryReady(o)){for(let i=0;i<5;i++)ellipse(o.x-19+i*9,o.y-16+(i%2)*8,4,4,tint('#db5570','#d98bad'))}else{for(let i=0;i<3;i++)ellipse(o.x-13+i*12,o.y-18+(i%2)*6,2.2,2.2,tint('#96b65c','#6f8770'))}}function flower(o){const f=flowerKind(o);ellipse(o.x,o.y,17,8,'#40794c');ctx.strokeStyle='#4c8750';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(o.x,o.y-22);ctx.stroke();for(let j=0;j<6;j++){let a=j*Math.PI/3;ellipse(o.x+Math.cos(a)*9,o.y-22+Math.sin(a)*9,6,6,f.color)}ellipse(o.x,o.y-22,5,5,'#f7e6a4')}function clearingGround(x,y){ctx.save();for(let i=0;i<13;i++){const a=i*2.399,r=Math.sqrt((i+.5)/13),px=x+Math.cos(a)*r*93,py=y+14+Math.sin(a)*r*39;ellipse(px,py,18+(i%4)*7,7+(i%3)*4,i%3===0?'#788b62':i%3===1?'#879a6c':'#9a9b73')}ctx.restore()}function startingClearing(x,y){ctx.strokeStyle='#8b633e';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x-37,y-9);ctx.lineTo(x-37,y-92);ctx.moveTo(x-37,y-92);ctx.lineTo(x+12,y-101);ctx.stroke();ctx.fillStyle='#ead39a';ctx.fillRect(x-36,y-89,57,27);ctx.font='bold 11px system-ui';ctx.fillStyle='#4c4531';ctx.textAlign='center';ctx.fillText('FIRST CAMP',x-7,y-72);for(let i=0;i<3;i++){ctx.fillStyle='#805a38';ctx.fillRect(x+27+i*11,y+7-i*3,31,8)}ctx.font='13px system-ui';ctx.fillStyle='#f7e8b1';ctx.fillText('Build your shelter',x,y-112)}function house(x,y){ellipse(x,y+24,105,43,'#173f32aa');ctx.fillStyle='#a27b4c';ctx.fillRect(x-69,y-85,138,109);poly([[x-91,y-78],[x,y-167],[x+91,y-78]],'#745346','#473e35');poly([[x-76,y-83],[x,y-149],[x+76,y-83]],'#b77b4e');ctx.fillStyle='#543c32';ctx.fillRect(x-17,y-34,34,58);ctx.fillStyle='#f6d18a';ctx.fillRect(x+32,y-50,25,27);ctx.fillStyle='#775139';ctx.fillRect(x+42,y-50,4,27);ctx.fillStyle='#a8b97b';ctx.fillRect(x-65,y-10,30,23);ctx.fillStyle='#dbbd7c';ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillText('HOME',x,y-177)}// V300: approved runestone asset, white matte removed once at load.
const approvedRunestone=new Image();let approvedRunestoneCanvas=null;
approvedRunestone.onload=()=>{
 try{
  const c=document.createElement('canvas');c.width=approvedRunestone.naturalWidth;c.height=approvedRunestone.naturalHeight;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(approvedRunestone,0,0);
  const frame=g.getImageData(0,0,c.width,c.height),d=frame.data;
  // Remove near-white photo background without touching the stone's carved artwork.
  const w=c.width,h=c.height,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
  const add=i=>{if(i<0||i>=w*h||seen[i])return;const k=i*4;if(d[k]>228&&d[k+1]>228&&d[k+2]>228){seen[i]=1;queue[tail++]=i}};
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1)}
  while(head<tail){const i=queue[head++],x=i%w,y=(i/w)|0;if(x>0)add(i-1);if(x<w-1)add(i+1);if(y>0)add(i-w);if(y<h-1)add(i+w)}
  for(let i=0;i<w*h;i++)if(seen[i])d[i*4+3]=0;
  g.putImageData(frame,0,0);approvedRunestoneCanvas=c;
 }catch(e){console.warn('Runestone transparency preparation:',e)}
};
approvedRunestone.src='./assets/849BC9B3-539E-482E-B763-C845385422D2.png';
function ruin(x,y){
 if(!approvedRunestoneCanvas){ellipse(x,y,70,30,'#304b3c');return}
 const w=202,h=253,left=x-w/2,top=y-h+18;
 ctx.drawImage(approvedRunestoneCanvas,left,top,w,h);
 // Only the existing luminous central inscription pulses, never redraw or substitute runes.
 const proximity=Math.max(0,1-Math.hypot(state.x-x,state.y-y)/290);
 const connected=!!document.getElementById('runeResult')&&document.getElementById('overlay')?.classList.contains('open');
 const pulse=(.12+.18*proximity+(connected?.45:0))*(.82+.18*Math.sin(time*.003));
 ctx.save();ctx.globalAlpha=Math.min(.7,.12+proximity*.24+(connected?.30:0));ctx.globalCompositeOperation='screen';ctx.shadowColor='#4bbdff';ctx.shadowBlur=18+proximity*22+(connected?25:0);ellipse(x,y-124,36+proximity*22,96,'#57bfff');ctx.restore();
 ctx.save();ctx.globalAlpha=pulse;ctx.globalCompositeOperation='screen';
 ctx.shadowColor='#58c9ff';ctx.shadowBlur=11;
 ctx.drawImage(approvedRunestoneCanvas,470,315,185,760,left+w*470/1122,top+h*315/1402,w*185/1122,h*760/1402);
 ctx.restore();
}const campfireArt=['stone','wood','burning'].map(k=>{const i=new Image();i.src='assets/campfire-'+k+'.png';return i});
function drawLayeredCampfire(s){
 const [stone,wood,burning]=campfireArt;
 if(!campfireArt.every(i=>i.complete&&i.naturalWidth))return false;
 const x=s.x,y=s.y,scale=.5;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(stone,x-45,y-74.5,90,74.5);
 if(s.lit===true){const frame=Math.floor(performance.now()/120)%8;ctx.drawImage(burning,frame*106,0,106,116,x-26.5,y-83,53,58);}
 else if(fireLoaded(s))ctx.drawImage(wood,x-25,y-61,50,36);
 ctx.restore();return true;
}
const nordicPosts=new Image(),nordicFlames=new Image();
const nordicPostFrames=[],nordicFlameFrames=[];
function sliceNordicTorch(img,count,out){
 const w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
 const d=g.getImageData(0,0,w,h).data;
 for(let k=0;k<count;k++){const x0=Math.round(k*w/count),x1=Math.round((k+1)*w/count);let l=x1,r=x0,t=h,b=0;
 for(let y=0;y<h;y++)for(let x=x0;x<x1;x++)if(d[(y*w+x)*4+3]>48){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 if(r<=l||b<=t)return;out.push({x:l,y:t,w:r-l+1,h:b-t+1});}
}
nordicPosts.onload=()=>sliceNordicTorch(nordicPosts,4,nordicPostFrames);
nordicFlames.onload=()=>sliceNordicTorch(nordicFlames,6,nordicFlameFrames);
nordicPosts.src='./nordic_torch_posts.png';nordicFlames.src='./nordic_torch_flames.png';
function drawNordicTorch(s){
 if(nordicPostFrames.length!==4||nordicFlameFrames.length!==6)return false;
 const seed=Math.abs(Math.round(s.x*17+s.y*31)),p=nordicPostFrames[seed%4],h=132,w=h*p.w/p.h;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(nordicPosts,p.x,p.y,p.w,p.h,s.x-w/2,s.y-h,w,h);
 if(s.lit!==false){const f=nordicFlameFrames[(Math.floor(time/125)+seed)%6],scale=34/Math.max(...nordicFlameFrames.map(q=>q.w)),fw=f.w*scale,fh=f.h*scale;
 ctx.drawImage(nordicFlames,f.x,f.y,f.w,f.h,s.x-fw/2,s.y-116-fh,fw,fh);}
 ctx.restore();return true;
}
function structure(s){if(s.kind==='trailLantern'&&drawNordicTorch(s))return;if(s.kind==='campfire'&&drawLayeredCampfire(s))return;if(s.kind==='trailLantern'||s.kind==='waymarker'){
  if(s.kind==='trailLantern'){ctx.save();ctx.translate(s.x,s.y);ellipse(0,1,12,5,'#29271e66');ctx.strokeStyle='#30251b';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-3,-99);ctx.stroke();ctx.strokeStyle='#89633d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-2,-2);ctx.lineTo(-5,-97);ctx.stroke();ctx.fillStyle='#40342a';ctx.fillRect(-11,-112,17,23);for(let j=0;j<3;j++){ctx.fillStyle='#9b8871';ctx.fillRect(-11,-108+j*6,17,2);}if(s.lit!==false){const flicker=Math.sin(time*.012+s.x)*4;ctx.fillStyle='#e56d25';ctx.beginPath();ctx.moveTo(-11,-109);ctx.quadraticCurveTo(-17,-125,-3+flicker,-145);ctx.quadraticCurveTo(14,-125,7,-109);ctx.fill();ctx.fillStyle='#ffce65';ctx.beginPath();ctx.moveTo(-6,-109);ctx.quadraticCurveTo(-9,-120,1,-132);ctx.quadraticCurveTo(9,-119,3,-109);ctx.fill();}ctx.restore();}else if(rbEnabled){worldSprite('sign',s.x,s.y,68,83)}
  else{ctx.fillStyle='#69513b';ctx.fillRect(s.x-4,s.y-55,8,55);ctx.fillStyle=s.kind==='trailLantern'?'#f1be68':'#be9965';ctx.fillRect(s.x-19,s.y-67,38,22)}
  if(s.kind==='trailLantern'&&s.lit!==false){ctx.save();ctx.globalAlpha=.15;ellipse(s.x,s.y-112,25,30,'#ffd681');ctx.restore()}
  return;
 }if(rbEnabled&&['shelter','campfire'].includes(s.kind)){if(s.kind==='shelter')worldSprite('tent',s.x,s.y,190,127);else worldSprite('campfire',s.x,s.y,90,70);return}if(s.kind==='shelter'){ellipse(s.x,s.y+15,78,28,'#284a3288');poly([[s.x-70,s.y+5],[s.x,s.y-88],[s.x+70,s.y+5]],'#96794c','#4e5839');poly([[s.x-54,s.y+3],[s.x,s.y-73],[s.x+5,s.y+3]],'#b7a16d');ctx.fillStyle='#453b2c';ctx.fillRect(s.x+5,s.y-28,36,33);ctx.strokeStyle='#755137';ctx.lineWidth=5;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(s.x-55+i*24,s.y+4);ctx.lineTo(s.x,s.y-76);ctx.stroke()}ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillStyle='#f3e2ad';ctx.fillText('🌿 Woodland shelter',s.x,s.y-103)}else if(s.kind==='garden'){ellipse(s.x,s.y,67,39,'#76593b');for(let i=0;i<6;i++){ellipse(s.x-38+i*15,s.y-8+(i%2)*15,9,10,'#5fb057')}}else if(s.kind==='campfire'){ellipse(s.x,s.y,43,23,'#4b473d');for(let i=0;i<7;i++)ellipse(s.x+Math.cos(i)*25,s.y+Math.sin(i)*14,9,7,'#9a9c8d');if(s.lit!==false){poly([[s.x-8,s.y],[s.x-4,s.y-36],[s.x+12,s.y-6],[s.x+5,s.y+3]],'#f1aa40');poly([[s.x-2,s.y],[s.x+2,s.y-21],[s.x+8,s.y-3]],'#ffe28c')}else{ctx.fillStyle='#72533d';ctx.fillRect(s.x-18,s.y-8,36,10)}}}const campStages=[
 {kind:'shelter',name:'🏕️ Leaf-and-log lean-to',wood:6,stone:0,twigs:2,leaves:3,desc:'A first shelter from the weather'},
 {kind:'hut',name:'🛖 Timber hut',wood:24,stone:12,twigs:8,leaves:10,desc:'Replace your lean-to with a cosy wooden hut'},
 {kind:'lodge',name:'🏠 Woodland homestead',wood:65,stone:45,twigs:15,leaves:15,desc:'A stone-and-timber homestead with a tiled roof'},
 {kind:'manor',name:'🏡 Woodland manor',wood:115,stone:110,twigs:25,leaves:20,desc:'An expanded two-wing manor'},
 {kind:'castle',name:'🏰 Haigen’s stronghold',wood:180,stone:240,twigs:35,leaves:25,desc:'A monumental fortified home earned through adventures'}
];
// Campsite details are decorative only: no save changes or invisible obstacles.
function drawCampDecor(){
 const x=cottage.x,y=cottage.y;
 ctx.save();
 // Well-trodden, soft-edged campsite clearing and stepping stones.
 for(let i=0;i<15;i++){const a=i*2.399,rx=105+seeded(6100+i)*110,ry=55+seeded(6200+i)*83;
  const px=x+Math.cos(a)*rx,py=y+Math.sin(a)*ry;
  if(Math.hypot(px-firstFire.x,py-firstFire.y)<62||Math.hypot(px-chickenNest.x,py-chickenNest.y)<54)continue;
  
 }
 // The new physical shed plot displays all stored wood.
 // Hanging lantern on a timber post. Glows gently when night falls.
 const lx=x-160,ly=y-49;
 ctx.strokeStyle='#795c42';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(lx,ly+37);ctx.lineTo(lx,ly-51);ctx.lineTo(lx+25,ly-51);ctx.stroke();
 ctx.strokeStyle='#d2b37b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(lx+25,ly-51);ctx.lineTo(lx+25,ly-37);ctx.stroke();
 const glow=nightStrength();if(glow>.01){ctx.save();ctx.globalAlpha=glow*.35;const gr=ctx.createRadialGradient(lx+25,ly-27,2,lx+25,ly-27,90);gr.addColorStop(0,'#ffe6a8');gr.addColorStop(1,'#ffe6a800');ctx.fillStyle=gr;ctx.fillRect(lx-65,ly-117,180,180);ctx.restore()}
 ellipse(lx+25,ly-26,9,12,'#77583d');ellipse(lx+25,ly-26,5,9,'#ffdd87');ellipse(lx+25,ly-26,2.5,5,'#fff3bc');
 // Small wildflowers and tufted grass soften the clearing edge.
 for(let i=0;i<28;i++){const a=i*2.399,px=x+Math.cos(a)*(192+seeded(6600+i)*36),py=y+Math.sin(a)*(115+seeded(6700+i)*28);
  ctx.strokeStyle='#4d8750';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py+5);ctx.lineTo(px,py-7);ctx.stroke();
  if(i%3===0)ellipse(px,py-8,3.5,3.5,i%2?'#f4d995':'#e8c4d3');
 }
 ctx.restore();
}
// The build pads are part of the ground, never an occluding foreground sprite.
function homesteadTier(p){
 if(p.kind==='coop')return state.coopTier;
 if(p.kind==='woodstore')return state.woodStorageTier;
 if(p.kind==='garden')return state.gardenTier;
 return state.jettyBuilt?1:0;
}
// Approved transparent woodland coop with detailed timberwork and enclosed run.
const woodlandCoopArt=new Image();woodlandCoopArt.decoding='async';
woodlandCoopArt.src='assets/coop-woodland.png?v=373';
// Shared timber, stone and foliage vocabulary for real built homestead plots.
const woodShedArt=new Image();woodShedArt.src='assets/wood_storage_empty.png?v=498';
function worldDrawHomestead(p,tier){
 if(!tier)return false;
 const x=p.x,y=p.y;
 ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=false;
 const f=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const roof=(width,height,color)=>{
  poly([[-width/2-10,-height],[-4,-height-40],[width/2+10,-height]],'#2d3631');
  poly([[-width/2-5,-height+2],[0,-height-33],[width/2+5,-height+2]],color);
  for(let i=0;i<9;i++){const yy=-height+4+i*3;const half=8+i*width/18;
   f(-half,yy,half*2,2,i%2?'#a4845d':'#806447')}
 };
 if(p.kind==='coop'){
  if(woodlandCoopArt.complete&&woodlandCoopArt.naturalWidth>0){
   // Scale up gradually as the keeper upgrades from a small coop to a full run.
   const w=[0,180,215,250][tier]||180;
   const h=w*woodlandCoopArt.naturalHeight/woodlandCoopArt.naturalWidth;
   ctx.save();ctx.imageSmoothingEnabled=false;
   ctx.drawImage(woodlandCoopArt,Math.round(-w/2),Math.round(15-h),w,h);
   ctx.restore();ctx.restore();return true;
  }
  const w=85+tier*12,h=73+tier*12;
  ellipse(0,12,w*.68,18,'#263e3266');
  f(-w/2-4,-h+5,w+8,h+14,'#2c3631');
  f(-w/2,-h+8,w,h+6,'#8c6b4a');
  for(let i=0;i<8;i++){const xx=-w/2+6+i*w/8;f(xx,-h+8,4,h+4,i%2?'#b48a56':'#684c35')}
  roof(w,h,'#9a774c');f(-15,-35,30,44,'#2d322f');f(-11,-31,23,37,'#553f2f');
  f(-8,-27,6,16,'#927048');f(7,-19,3,3,'#e4c58b');
  for(let i=0;i<6;i++){const px=-w/2+8+i*12;f(px,7,7,5,'#57493a')}
  if(tier>1){for(let i=0;i<9;i++){const xx=-w/2-13+i*15;f(xx,14,6,18,'#70573e');f(xx-3,12,12,5,'#b39467')}}
 }else if(p.kind==='woodstore'){
  if(woodShedArt.complete&&woodShedArt.naturalWidth>0){
 const w=[0,236,300,360][tier],h=w*woodShedArt.naturalHeight/woodShedArt.naturalWidth;
 ctx.save();ctx.translate(-w/2,11-h);ctx.scale(w/768,h/512);
 ctx.drawImage(woodShedArt,0,0,768,512);
 const slots=[];
 for(const [left,right,bottom,rows] of [[516,595,405,2],[410,485,405,2],[175,245,405,1],[420,595,305,3],[175,350,326,3]]){
 for(let row=0;row<rows;row++)for(let x=left+12;x<right-8;x+=23)slots.push([x+(row%2)*3,bottom-10-row*22]);
 }
 const ratio=Math.max(0,Math.min(1,state.woodStored/Math.max(1,woodStoreLimit())));
 const count=Math.ceil(ratio*slots.length);
 for(let i=0;i<count;i++){const [x,y]=slots[i];f(x-10,y-18,24,20,'#39271c');f(x-8,y-17,21,17,'#80502c');f(x-7,y-16,19,4,'#b47c46');ellipse(x+8,y-3,10,10,'#422b1c');ellipse(x+8,y-3,8,8,'#d49b59');ellipse(x+8,y-3,5,5,'#a66c37');ellipse(x+8,y-3,3,3,'#e0ac70');}
 ctx.restore();ctx.restore();return true;
 }
 // V372: layered timber-and-stone woodshed, drawn with the same warm,
  // hand-detailed pixel-art vocabulary as the approved cottage and garden.
  const w=[0,118,150,180][tier]||118,h=[0,89,110,130][tier]||89;
  const filled=Math.max(0,Number(state.woodStored)||0);
  const pick=(seed,arr)=>arr[Math.floor(seeded(seed)*arr.length)%arr.length];
  const plank=(px,py,pw,ph,k)=>{
   f(px,py,pw,ph,'#342820');f(px+2,py+1,pw-4,ph-2,pick(k,['#805534','#96683d','#ae7a46','#9f7040']));
   f(px+3,py+2,pw-6,2,'#d3a16a');f(px+4,py+ph-4,pw-8,2,'#60412c');
   for(let i=0;i<3;i++){const px2=px+8+i*(pw-16)/3;
    f(px2,py+4+(i%2)*2,Math.max(5,pw/9),1,'#c18f59');}
  };
  // Ground shadow, small stones and moss tucked beneath the foundation.
  ellipse(0,14,w*.73,20,'#1f34294e');
  for(let i=0;i<12;i++){
   const px=-w*.62+(i%7)*w*.2,py=(i%3)*4+7;
   ellipse(px,py,8+(i%3)*2,5,i%3?'#9a8d72':'#c0ae86');
   ellipse(px-3,py-1,3,1,'#d2c19c');
  }
  // Rear vertical cedar planking in a dark open-front shelter.
  f(-w*.48,-h+13,w*.96,h+5,'#312921');
  f(-w*.44,-h+11,w*.88,h+4,'#584330');
  for(let i=0;i<Math.floor(w/17);i++){
   const px=-w*.44+i*17;
   f(px,-h+14,15,h+1,i%3===0?'#755039':i%3===1?'#8b6040':'#674934');
   f(px+3,-h+16,2,h-4,'#ad7950');f(px+13,-h+16,1,h-4,'#423020');
  }
  f(-w*.45,-h+8,w*.9,6,'#3b3026');
  // Raised wooden log bed and rear cross braces.
  plank(-w*.47,-11,w*.94,11,117+tier);
  ctx.strokeStyle='#3b2c21';ctx.lineWidth=6;ctx.beginPath();
  ctx.moveTo(-w*.43,-h+20);ctx.lineTo(-w*.12,-16);
  ctx.moveTo(w*.43,-h+20);ctx.lineTo(w*.12,-16);ctx.stroke();
  // Real stacked firewood, with uneven length and individually ringed ends.
  // Several logs stay visible at low stock so the building still reads as a store.
  const maxLogs=tier===1?20:tier===2?34:48;
  const logs=Math.min(maxLogs,Math.ceil(maxLogs*Math.min(1,filled/Math.max(1,woodStoreLimit()))));
  const cols=tier===1?5:tier===2?7:9;
  const spacing=(w*.84-12)/(cols-1);
  const baseY=-17,stepY=12.4;
  for(let i=0;i<logs;i++){
   const col=i%cols,row=Math.floor(i/cols);
   const px=-w*.42+col*spacing+(row%2)*2;
   const py=baseY-row*stepY+(i%3)*.7;
   const diameter=10+(i%3);
   f(px-8,py-5,19,diameter,'#533522');
   f(px-7,py-6,18,diameter-2,pick(i*11+14,['#82552f','#a36e3a','#8c5e35','#b98348']));
   f(px-7,py-6,17,2,'#d7a46a');
   ellipse(px+12,py-.5,6.8,5.8,'#3a281f');
   ellipse(px+12,py-1,5.2,4.2,'#dcad6d');
   ellipse(px+12,py-1,3.8,3.0,'#a57646');
   ellipse(px+12,py-1,2.2,1.6,'#e7bd83');
   f(px+10,py-1,3,1,'#93633f');
  }
  // Structural posts and slightly crooked timber joints.
  for(const side of [-1,1]){
   const px=side*w*.47;
   f(px-6,-h-18,13,h+29,'#49321f');
   f(px-4,-h-18,9,h+24,'#9e6c42');
   f(px-3,-h-16,2,h+17,'#d0a06c');
   f(px-6,-h+7,13,5,'#62442c');
   f(px-3,-h+9,3,3,'#cfb082');
  }
  // Broad shingled shelter roof and shadowed gable, never a square asset.
  poly([[-w*.6,-h+1],[0,-h-51],[w*.60,-h+1]],'#342b24');
  poly([[-w*.58,-h],[0,-h-45],[w*.58,-h]],tier===1?'#846344':'#8c6e4b');
  poly([[-w*.56,-h+2],[0,-h-39],[w*.56,-h+2]],tier===3?'#99754c':'#9e7a50');
  // Small cedar shingles catch gold highlights like the thatched shelter.
  for(let row=0;row<7;row++){
   const yy=-h-34+row*6,spread=(row+1)*w*.075;
   for(let j=0;j<Math.floor(spread*2/11)+1;j++){
    const xx=-spread+j*11+((row%2)*5);
    if(Math.abs(xx)>spread)continue;
    const shade=pick(row*127+j*19+tier,['#b48a57','#c29b62','#d0a76d','#92704b']);
    f(xx,yy,11,5,shade);f(xx+2,yy+1,7,1,'#d9b984');
    f(xx+8,yy+3,3,1,'#694c31');
   }
  }
  ctx.strokeStyle='#5b422c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-w*.61,-h+5);ctx.lineTo(0,-h-46);ctx.lineTo(w*.61,-h+5);ctx.stroke();
  ctx.strokeStyle='#e2bd81';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-w*.58,-h+1);ctx.lineTo(0,-h-43);ctx.lineTo(w*.58,-h+1);ctx.stroke();
  // Moss along upper ridge and side corners; more growth as the shed matures.
  for(let i=0;i<15+tier*5;i++){
   const px=(seeded(i*7+45)-.5)*w*.94,py=-h-42+Math.abs(px)/(.52*w)*40;
   const rr=2+seeded(i*29+51)*4;
   ellipse(px,py,rr,rr*.55,i%3?'#64834d':'#a4b66b');
  }
  if(tier>=2){
   // Hanging lantern and neatly stacked split kindling.
   const lx=w*.45+7,ly=-h+21;
   f(lx-2,ly-25,4,10,'#4e3926');f(lx-9,ly-17,17,20,'#3c3027');
   f(lx-6,ly-14,12,13,'#f6c66e');f(lx-4,ly-12,8,8,'#ffe3a1');
   f(lx-8,ly+2,16,3,'#523a29');
   for(let j=0;j<5;j++){f(-w*.41+j*9,-11,4,11,j%2?'#a87b4d':'#755334');}
  }
  if(tier>=3){
   // Tidy stacking rack, wood axe, little barrel and flowers at the edges.
   for(let j=0;j<3;j++)plank(-w*.48+j*8,-30-j*8,16,8,j+300);
   const ax=-w*.52,ay=0;
   ctx.strokeStyle='#9c744d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+12,ay-37);ctx.stroke();
   poly([[ax+9,ay-38],[ax+24,ay-44],[ax+25,ay-31],[ax+11,ay-29]],'#bac1bd');
   f(w*.42,-14,20,20,'#735134');f(w*.42+2,-12,16,15,'#a87848');
   f(w*.42,-10,20,3,'#424646');f(w*.42,-1,20,3,'#424646');
  }
  // Useful physical sign, not another floating signpost.
  f(-27,-6,54,15,'#4d3428');f(-25,-5,50,12,'#a5784c');
  ctx.font='bold 9px system-ui';ctx.textAlign='center';
  ctx.fillStyle='#f4d9ab';ctx.fillText('WOOD '+Math.floor(filled),0,3);
 }else{ctx.restore();return false}
 ctx.restore();return true;
}
// Three approved, transparent garden images. The old renderer remains a loading fallback.
// Legacy garden artwork is loaded only if its retired renderer is explicitly invoked.
const gardenTierImages=[null];
function legacyGardenImage(tier){
 if(!gardenTierImages[tier]){const art=new Image();art.decoding='async';art.src='assets/garden-tier-'+tier+'.png?v=366';gardenTierImages[tier]=art;}
 return gardenTierImages[tier];
}

/* V367: the approved garden art stays in place. Only the matching planted crop row
   changes appearance, using plant pixels extracted from that exact illustrated sprite. */
const gardenCropLayouts={
 1:{
  cabbage:{xs:[83,141,200],y:85,rx:27,ry:23},
  tomatoes:{xs:[83,144,205],y:136,rx:24,ry:25,posts:[55,113,171,228],postY:109,postH:55},
  carrots:{xs:[84,143,202],y:185,rx:23,ry:24},
  potatoes:{xs:[101,182],y:232,rx:31,ry:25}
 },
 2:{
  cabbage:{xs:[88,133,178,222],y:126,rx:24,ry:18},
  tomatoes:{xs:[87,132,177,221],y:167,rx:21,ry:20,posts:[61,109,156,202,242],postY:144,postH:43},
  carrots:{xs:[76,103,133,165,194,223],y:205,rx:15,ry:21},
  potatoes:{xs:[87,132,178,223],y:240,rx:24,ry:21}
 },
 3:{
  cabbage:{xs:[87,126,165,206,244],y:122,rx:23,ry:18},
  tomatoes:{xs:[87,125,165,205,243],y:165,rx:20,ry:22,posts:[70,107,145,181,216,253],postY:137,postH:49},
  carrots:{xs:[76,94,113,130,149,167,186,205,223,243],y:200,rx:12,ry:20},
  potatoes:{xs:[91,128,164,202,244],y:237,rx:23,ry:21}
 }
};
const gardenCropSpriteCache=new Map();
function gardenTinyPlant(art,tier,crop,i,place){
 const key=tier+':'+crop+':'+i;
 if(gardenCropSpriteCache.has(key))return gardenCropSpriteCache.get(key);
 const cx=place.xs[i],cy=place.y,rx=place.rx,ry=place.ry;
 const x=Math.round(cx-rx),y=Math.round(cy-ry),w=rx*2,h=ry*2;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(art,x,y,w,h,0,0,w,h);
 const pixels=g.getImageData(0,0,w,h),d=pixels.data;
 const keep=new Uint8Array(w*h);
 for(let j=0;j<keep.length;j++){
  const k=j*4,r=d[k],gr=d[k+1],b=d[k+2];
  if(!d[k+3])continue;
  const leafy=gr>57&&gr>r*.77&&gr>b*1.12;
  const fruit=r>93&&r>gr*1.21&&r>b*1.17;
  const root=r>117&&gr>47&&r>gr*1.14&&gr>b*1.04;
  const bloom=crop==='potatoes'&&r>151&&gr>132&&b>105&&Math.abs(r-gr)<73;
  keep[j]=(leafy||((crop==='tomatoes')&&fruit)||((crop==='carrots'||crop==='potatoes')&&root)||bloom)?1:0;
 }
 const mask=new Uint8Array(keep);
 for(let yy=1;yy<h-1;yy++)for(let xx=1;xx<w-1;xx++){
  const j=yy*w+xx;
  if(mask[j])continue;
  if(keep[j-1]||keep[j+1]||keep[j-w]||keep[j+w])mask[j]=1;
 }
 for(let j=0;j<mask.length;j++)if(!mask[j])d[j*4+3]=0;
 g.putImageData(pixels,0,0);
 gardenCropSpriteCache.set(key,c);
 return c;
}
function drawGardenCropLifecycle(art,tier,x,y,width,height){
 const layout=gardenCropLayouts[tier];if(!layout)return;
 ctx.save();
 ctx.translate(x,y);ctx.scale(width/art.naturalWidth,height/art.naturalHeight);
 ctx.imageSmoothingEnabled=false;
 for(const crop of gardenCrops){
  const stage=gardenCropVisualStage(crop);
  if(stage==='ripe')continue; // Fully grown crops use the untouched illustrated asset.
  const place=layout[crop],progress=gardenCropProgress(crop);
  for(let i=0;i<place.xs.length;i++){
   const cx=place.xs[i],cy=place.y,rx=place.rx,ry=place.ry;
   // Organic tilled-soil patches cover only this crop's mature artwork.
   ctx.fillStyle='#442919';ctx.beginPath();ctx.ellipse(cx,cy,rx+1,ry+1,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#624029';ctx.beginPath();ctx.ellipse(cx,cy+2,rx-2,ry-3,0,0,Math.PI*2);ctx.fill();
   for(let j=0;j<17;j++){
    const a=(j*2.39996+i*.47+cy),rr=Math.sqrt((j+.4)/18);
    const px=cx+Math.cos(a)*rr*(rx-4),py=cy+Math.sin(a)*rr*(ry-5);
    ctx.fillStyle=j%4===0?'#9b7247':j%3===0?'#312216':'#805433';
    ctx.fillRect(Math.round(px),Math.round(py),j%5===0?3:2,j%3===0?2:1);
   }
  }
  if(stage==='planted'){
   // Tiny new seedlings; several distinct crops stay individually planted.
   for(let i=0;i<place.xs.length;i++){
    const cx=place.xs[i],bottom=place.y+place.ry*.62;
    ctx.fillStyle='#476b35';ctx.fillRect(cx-1,bottom-6,2,6);
    ctx.fillStyle='#84b65c';ctx.fillRect(cx-5,bottom-8,5,3);
    ctx.fillStyle='#6d9e4a';ctx.fillRect(cx+1,bottom-10,5,3);
   }
  }else if(stage==='growing'){
   const size=Math.max(.26,Math.min(.98,.26+.72*((progress-.28)/.72)));
   for(let i=0;i<place.xs.length;i++){
    const sprite=gardenTinyPlant(art,tier,crop,i,place);
    const cw=place.rx*2*size,ch=place.ry*2*size;
    ctx.drawImage(sprite,place.xs[i]-cw/2,place.y+place.ry-ch,cw,ch);
   }
  }
  if(crop==='tomatoes'){
   // Reinstate the approved wooden tomato trellis, not a replacement stick drawing.
   for(const px of place.posts)ctx.drawImage(art,px-3,place.postY,7,place.postH,px-3,place.postY,7,place.postH);
  }
 }
 ctx.restore();
}

function worldDrawGarden(p,tier){
 const level=Math.max(1,Math.min(3,Math.floor(tier)||1));
 const art=legacyGardenImage(level);
 if(art&&art.complete&&art.naturalWidth>0){
  const height=[0,260,305,354][level];
  const width=height*art.naturalWidth/art.naturalHeight;
  ctx.save();ctx.imageSmoothingEnabled=true;
  const left=p.x-width/2,top=p.y-height*.51;
  ctx.drawImage(art,left,top,width,height);
  drawGardenCropLifecycle(art,level,left,top,width,height);
  ctx.restore();
  // Keep harvesting feedback independent of the replaced garden artwork.
  for(let i=gardenHarvestBursts.length-1;i>=0;i--){
   const fx=gardenHarvestBursts[i],age=time-fx.at;
   if(age>1400){gardenHarvestBursts.splice(i,1);continue}
   const t=age/1400;
   ctx.save();ctx.globalAlpha=1-t;ctx.textAlign='center';
   ctx.font='bold 17px system-ui';ctx.fillStyle='#fff4c0';
   ctx.shadowColor='#f4c86d';ctx.shadowBlur=8;
   ctx.fillText('+'+fx.amount+' '+fx.crop,fx.x,fx.y-45-t*40);
   ctx.restore();
  }
  return;
 }

 const x=p.x,y=p.y,w=140+tier*17,h=112+tier*9;
 const rect=(xx,yy,ww,hh,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(xx),Math.round(yy),Math.round(ww),Math.round(hh))};
 const oval=(xx,yy,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(xx,yy,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);ctx.fill()};
 ctx.save();ctx.imageSmoothingEnabled=true;
 // Soft woodland kitchen garden: curved grass border, gravel paths and rich raised beds.
 oval(x,y+10,w+23,h+22,'#294b2d88');
 oval(x,y+4,w+14,h+13,'#66804a');
 oval(x,y+2,w+7,h+6,'#b4a078');
 for(let i=0;i<115;i++){
  const a=i*2.399963,r=Math.sqrt((i+.5)/115),xx=x+Math.cos(a)*r*(w+4),yy=y+Math.sin(a)*r*(h+3);
  oval(xx,yy,1.1+(i%3)*.55,.7+(i%4)*.35,i%4===0?'#d5c59b':i%3===0?'#8e865e':'#9e916c');
 }
 // Distinctive garden arch and flowering border make the new design unmistakable.
 ctx.strokeStyle='#775b3d';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x-w+25,y-h+7);ctx.lineTo(x-w+25,y-h-49);ctx.quadraticCurveTo(x-w+58,y-h-87,x-w+93,y-h-49);ctx.lineTo(x-w+93,y-h+7);ctx.stroke();
 ctx.strokeStyle='#a5b875';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-w+28,y-h-46);ctx.quadraticCurveTo(x-w+58,y-h-78,x-w+90,y-h-46);ctx.stroke();
 for(let i=0;i<12;i++){const a=i*2.4;oval(x-w+20+Math.cos(a)*8,y-h-12+Math.sin(a)*9,4,3,i%2?'#e3c46c':'#c5a1be');}
 // A narrow stone stepping path on the eastern side remains walkable.
 for(let i=0;i<5;i++)oval(x+w-7,y-h+24+i*(2*h-48)/4,8,5,i%2?'#c7bba0':'#d4c7a8');
 const crops=['cabbage','tomatoes','carrots','potatoes'];
 crops.forEach((crop,row)=>{
  const bh=(2*h-32)/4,top=y-h+12+row*bh,g=gardenCropProgress(crop);
  oval(x-1,top+bh*.48,w-12,bh*.49,'#4a3829');
  oval(x-1,top+bh*.44,w-19,bh*.39,'#735038');
  oval(x-1,top+bh*.40,w-25,bh*.31,'#69452f');
  // Soil furrows and wet highlights give each raised bed physical depth.
  for(let j=0;j<3;j++)rect(x-w+22,top+5+j*8,2*w-44,2,'#493523');
  for(let k=0;k<8;k++){
   const px=x-w+35+k*(2*w-70)/7,py=top+bh*.55;
   const phase=Math.max(.03,Math.min(1,g+(k%3-1)*.045));
   const sway=Math.sin(time*.002+k*1.9+row)*phase*2;
   const height=3+phase*23,green=phase>.6?'#6eb74f':'#5d9b46';
   oval(px+3,py+5,9*phase+2,3*phase+1,'#2c392b77');
   if(crop==='cabbage'){
    for(let leaf=0;leaf<5;leaf++){
     const angle=leaf*Math.PI*2/5;
     oval(px+Math.cos(angle)*phase*8+sway,py+Math.sin(angle)*phase*5-height*.35,3+phase*8,2+phase*6,leaf%2?'#458d50':'#83bd64');
    }
    if(phase>.65){oval(px+sway,py-height*.45,5+phase*6,4+phase*5,'#b1d68c');oval(px-2+sway,py-height*.48,2+phase*3,2+phase*3,'#d0e3a5')}
   }else if(crop==='tomatoes'){
    rect(px-1,py-height,3,height+4,'#5d8e45');
    rect(px-8,py-height*.65,17,2,'#438c45');
    for(const side of [-1,1]){oval(px+side*7+sway,py-height*.7,4+phase*4,2+phase*3,green);
     if(phase>.55){oval(px+side*6+sway,py-height*.32,2+phase*4,2+phase*4,phase>.83?'#e74c38':'#e6a94d');oval(px+side*6+sway,py-height*.32-3,2,2,'#347d3b')}
    }
   }else if(crop==='carrots'){
    rect(px-1+sway,py-height*.8,3,height*.8,'#438c3e');
    for(const side of [-1,1])oval(px+side*5+sway,py-height*.65,3+phase*5,2+phase*3,'#7ebd53');
    if(phase>.68){oval(px,py+2,3+phase*2,4+phase*4,'#ed963e');rect(px-2,py+2,4,3,'#f5b65c')}
   }else{
    rect(px+sway,py-height*.8,3,height*.8,'#5a9848');
    for(const side of [-1,1])oval(px+side*5+sway,py-height*.52,4+phase*5,3+phase*4,side===1?'#76b453':'#4f9648');
    if(phase>.7){for(const side of [-1,1])oval(px+side*5,py+2,3+phase*3,2+phase*3,'#a68a55')}
    if(phase>.85)oval(px,py-height*.62,2,2,'#d9d7a4');
   }
   // Sparkles appear only over fully ripe crops, not permanently.
   if(g>=1&&((Math.floor(time/380)+k*3+row*7)%11===0)){
    ctx.globalAlpha=.55+.4*Math.sin(time*.012+k);rect(px+9,py-height-7,3,3,'#fff3b1');ctx.globalAlpha=1;
   }
  }
  // Rounded timber edging with individual joints and softly lit upper rim.
  ctx.strokeStyle='#8b613d';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(x-1,top+bh*.48,w-12,bh*.49,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#c6a477';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x-1,top+bh*.48,w-14,bh*.46,0,Math.PI*1.05,Math.PI*1.95);ctx.stroke();
 });
 // Rustic rear fence, with deliberately uneven natural timber posts.
 for(let xx=x-w+4;xx<=x+w-4;xx+=20){const rise=13+(Math.round(xx)%4)*2;rect(xx,y-h-13-rise,5,rise+14,'#896343');rect(xx+1,y-h-12-rise,2,rise+10,'#b58d5c')}
 rect(x-w+2,y-h-17,2*w-4,4,'#b18c5c');
 if(tier>=2){rect(x+w-30,y+h-26,22,26,'#4c6c72');rect(x+w-32,y+h-29,26,5,'#9bb8b5')}
 if(tier>=3){rect(x-w+20,y-h-43,5,31,'#896444');rect(x-w+7,y-h-34,32,5,'#b28b58')}
 // Harvest burst: rising produce label and a spray of glowing particles.
 for(let i=gardenHarvestBursts.length-1;i>=0;i--){
  const fx=gardenHarvestBursts[i],age=time-fx.at;
  if(age>1400){gardenHarvestBursts.splice(i,1);continue}
  const t=age/1400;ctx.save();ctx.globalAlpha=1-t;
  ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff4c0';ctx.shadowColor='#f4c86d';ctx.shadowBlur=8;
  ctx.fillText('+'+fx.amount+' '+fx.crop,fx.x,fx.y-32-t*40);
  for(let k=0;k<14;k++){const angle=k*2.399,rad=12+t*(25+k%4*9);oval(fx.x+Math.cos(angle)*rad,fx.y-15+Math.sin(angle)*rad-t*26,2+(k%3),2+(k%3),k%2?'#eecf6e':'#8ed66a')}
  ctx.restore();
 }
 ctx.restore();
}
function onJetty(x,y){
 if(!state.jettyBuilt)return false;
 const dx=(x-jettyPlot.x)/68,dy=(y-(jettyPlot.y+11))/36;
 // Match the small oval ground landing, not the retired 136px wooden pier.
 return dx*dx+dy*dy<=1;
}
function walkingLakeLevel(x,y){return onJetty(x,y)||onLakeIsland(x,y)?1.1:lakeLevel(x,y)}
// A modest lakeside fishing landing. Save the large timber jetty design for the coastal harbour.
function worldDrawDock(p){
 const x=p.x,y=p.y;ctx.save();
 ellipse(x,y+14,71,38,'#8b76524a');
 ellipse(x,y+7,57,27,'#b6a07580');
 for(const [dx,dy,r] of [[-47,12,8],[38,24,6],[-26,-12,5],[48,-8,5]]){
  ellipse(x+dx,y+dy,r,r*.65,'#8f8b7a');
  ellipse(x+dx-1,y+dy-2,r*.65,r*.3,'#c2b9a1');
 }
 for(const dx of [-36,30]){
  ctx.strokeStyle='#5a4630';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x+dx,y-15);ctx.lineTo(x+dx+2,y+12);ctx.stroke();
  ctx.strokeStyle='#c2a17a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+dx-2,y-12);ctx.lineTo(x+dx+5,y-12);ctx.stroke();
 }
 ctx.strokeStyle='#c5a57a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x-34,y-10,12,0,Math.PI*1.7);ctx.stroke();
 ctx.restore();
}

function drawVikingFarm(){
 const p=gardenPlot; if(Math.abs(p.x-cam.x)>950||Math.abs(p.y-cam.y)>750)return;
 const tier=Math.max(1,Math.min(5,Number(state.gardenTier)||1));
 const img=vikingFarmImages[tier-1]; if(!img.complete||!img.naturalWidth)return;
 const {w,h}=farmDimensions();
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(img,p.x-w/2,p.y-h/2,w,h);
 if(state.gardenTier&&vikingCropAtlas.complete&&vikingCropAtlas.naturalWidth)gardenCrops.forEach((crop,row)=>{
 for(let k=0;k<gardenCapacity();k++){
 const growth=gardenCropProgress(crop,k),stage=gardenCropVisualStage(crop,k);
 const picked=Date.now()-(gardenSlot(crop,k)?.picked||0);
 if(stage==='empty'||stage==='picked')continue;
 const col=stage==='ripe'?2:Math.min(2,Math.floor(growth*3));
 const edges=[150,410,675,965,1250,1536],ys=[0,170,335,490,650,805,1024];
 const sx=edges[col],sy=ys[row],sw=edges[col+1]-sx,sh=ys[row+1]-sy;
 const scaleX=vikingCropAtlas.naturalWidth/1536,scaleY=vikingCropAtlas.naturalHeight/1024;
 const {x,y}=farmCropPoint(crop,k);
 const dw=Math.min(40,w*.065),dh=dw*sh/sw;
 const frame=cleanFarmFrame(row,col,sx*scaleX,sy*scaleY,sw*scaleX,sh*scaleY);ctx.drawImage(frame,x-dw/2,y-dh,dw,dh);
 }
 });
 ctx.restore();
}
const farmFrameCache=new Map();function cleanFarmFrame(row,col,sx,sy,sw,sh){const key=row+':'+col;if(farmFrameCache.has(key))return farmFrameCache.get(key);const cv=document.createElement('canvas');cv.width=Math.ceil(sw);cv.height=Math.ceil(sh);const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(vikingCropAtlas,sx,sy,sw,sh,0,0,cv.width,cv.height);const im=g.getImageData(0,0,cv.width,cv.height),p=im.data;for(let i=0;i<p.length;i+=4)if(Math.max(p[i],p[i+1],p[i+2])<22)p[i+3]=0;g.putImageData(im,0,0);farmFrameCache.set(key,cv);return cv;}
const vikingCropAtlas=new Image();vikingCropAtlas.src='a_clean_transparent_background_like_sprite_sheet.png';
const vikingFarmImages=Array.from({length:5},(_,i)=>{const img=new Image();img.src='viking_farm_'+(i+1)+'.png';return img});
function drawHomesteadPlotGround(p){
 if(Math.abs(p.x-cam.x)>950||Math.abs(p.y-cam.y)>750)return;
 const tier=homesteadTier(p),x=p.x,y=p.y;
 if(p.kind==='garden'||(p.kind==='woodstore'&&tier))return;
 if(tier&&p.kind==='jetty'){
  worldDrawDock(p);
  if(state.castAt){
   const bx=x-36+Math.sin(time*.002)*8,by=y+43+Math.sin(time*.003)*5;
   ellipse(bx,by,5,5,'#f2e7c9');
  }
  return;
 }
 ctx.save();
 if(p.kind==='garden'&&tier){
  // A walkable plot, not an object that can render over Haigen.
  const w=88+15*tier,h=56+8*tier;
  ellipse(x,y+9,w+8,h+6,'#345e3850');
  ctx.fillStyle='#765339';ctx.fillRect(x-w,y-h,2*w,2*h);
  ctx.fillStyle='#946b43';ctx.fillRect(x-w+7,y-h+7,2*w-14,2*h-14);
  // Raised planting beds become more substantial each time the garden upgrades.
  for(let row=0;row<3;row++){
   const yy=y-h+26+row*(2*h-36)/2;
   ctx.fillStyle=row%2?'#5e432e':'#694932';
   ctx.fillRect(x-w+16,yy-12,2*w-32,24);
   ctx.strokeStyle='#c39a63';ctx.lineWidth=tier>=2?5:3;
   ctx.strokeRect(x-w+16,yy-12,2*w-32,24);
   const growth= Math.max(.12,Math.min(1,1-(state.gardenReadyAt-Date.now())/gardenGrowthMs()));
   for(let c=0;c<6;c++){
    const xx=x-w+31+c*(2*w-62)/5;
    const size=3+growth*(tier>=3?12:9);
    ellipse(xx,yy-4,4+growth*2,3+growth*2,'#4d893f');
    ellipse(xx-3,yy-9-growth*3,size*.47,size*.55,tier>=2?'#76b74f':'#6aa64d');
    ellipse(xx+4,yy-8-growth*3,size*.52,size*.53,tier>=2?'#9cc86a':'#83b55a');
    if(gardenRipe()&&row===1)ellipse(xx,yy,3.8,4,'#e4a04f');
   }
  }
  ctx.strokeStyle='#e1c39a';ctx.lineWidth=3;ctx.setLineDash([7,8]);
  ctx.strokeRect(x-w-6,y-h-6,2*w+12,2*h+12);ctx.setLineDash([]);
  if(tier>=2){
   // Trellis poles and a water butt show the improved garden footprint.
   for(let sx of [-1,1]){
    ctx.strokeStyle='#84623d';ctx.lineWidth=5;ctx.beginPath();
    ctx.moveTo(x+sx*(w-10),y-h+5);ctx.lineTo(x+sx*(w-10),y-h-33);ctx.stroke();
   }
   ctx.strokeStyle='#92704b';ctx.lineWidth=4;ctx.beginPath();
   ctx.moveTo(x-w+10,y-h-30);ctx.lineTo(x+w-10,y-h-30);ctx.stroke();
   ellipse(x+w-14,y+h-13,13,9,'#557b77');
  }
  if(tier>=3){
   // A light glass cold frame around the north bed, with open walkways.
   ctx.strokeStyle='#9ab5a5';ctx.lineWidth=4;
   ctx.strokeRect(x-w+12,y-h+5,2*w-24,39);
   ctx.strokeStyle='#cce1ca';ctx.lineWidth=2;
   for(let i=1;i<5;i++){
    const xx=x-w+12+i*(2*w-24)/5;
    ctx.beginPath();ctx.moveTo(xx,y-h+5);ctx.lineTo(xx,y-h+44);ctx.stroke();
   }
  }
 }else if(p.kind==='jetty'){
  if(!tier){
   ellipse(x,y+7,58,24,'#d7bf8b');
   ctx.strokeStyle='#efdbaa';ctx.lineWidth=3;
   ctx.setLineDash([11,9]);ctx.strokeRect(x-42,y-17,84,28);ctx.setLineDash([]);

  }
 }else{
  ellipse(x,y+13,92,35,tier?'#869b6b':'#d0b68b');
  if(!tier){
   ctx.strokeStyle='#e9dfb4';ctx.lineWidth=3;
   ctx.setLineDash([12,9]);ctx.strokeRect(x-69,y-46,138,90);ctx.setLineDash([]);
  }
 }
 // Unbuilt plot names are ground labels too, so they can't cover Haigen's body.
 if(!tier){
  ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillStyle='#ffe9ab';
  ctx.fillText(state.lifeProject?.kind===p.kind?'Work site: '+p.name:p.name+' · Build',x,y-61);
 }
 ctx.restore();
}
// Layered, muted timber-and-stone building site, not a cartoon instant-build effect.
function drawLifeConstruction(p,foreground=false){
 const pr=state.lifeProject;
 if(!pr||pr.kind!==p.kind||homesteadTier(p)>0||Math.abs(p.x-cam.x)>950||Math.abs(p.y-cam.y)>750)return;
 const x=p.x,y=p.y,phase=Math.min(2,pr.stage);
 ctx.save();
 if(!foreground){
  ellipse(x,y+10,83,35,'#273d3277');
  ellipse(x,y+4,68,26,'#a58d69');
  ctx.strokeStyle='#6a5240';ctx.lineWidth=3;ctx.strokeRect(x-50,y-34,100,65);
  for(let i=0;i<12;i++){const a=i*2.399,r=24+i%3*12;ellipse(x+Math.cos(a)*r,y+Math.sin(a)*r*.5,5+i%3,3,'#b0a389')}
 }else{
  if(phase>=1){
   ctx.strokeStyle='#73563e';ctx.lineWidth=8;ctx.lineCap='round';
   for(const dx of [-44,44]){ctx.beginPath();ctx.moveTo(x+dx,y+13);ctx.lineTo(x+dx,y-52);ctx.stroke()}
   ctx.beginPath();ctx.moveTo(x-44,y-52);ctx.lineTo(x+44,y-52);ctx.stroke();
   ctx.strokeStyle='#c2a078';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-41,y-43);ctx.lineTo(x+41,y+10);ctx.stroke();
  }
  if(phase>=2){
   for(let i=0;i<5;i++){const px=x-42+i*17;ctx.fillStyle=i%2?'#725a44':'#8a7054';ctx.fillRect(px,y-36,15,46);ctx.strokeStyle='#483c31';ctx.lineWidth=1;ctx.strokeRect(px,y-36,15,46)}
   poly([[x-56,y-54],[x,y-84],[x+56,y-54]],'#586761');
  }
  if(lifeBuilderBusy&&dist(state,p)<180){
   ctx.save();ctx.translate(state.x+14,state.y-28);ctx.rotate(-.4+Math.sin(time*.013)*.43);
   ctx.strokeStyle='#856846';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(15,-19);ctx.stroke();
   ctx.fillStyle='#73807a';ctx.fillRect(9,-23,16,8);ctx.restore();
   for(let i=0;i<4;i++){const t=(time*.0011+i*.25)%1;ellipse(x-15+i*11,y-9-t*23,2.6*(1-t),1.8*(1-t),'#d8c7a36d')}
  }
  ctx.textAlign='center';ctx.font='600 12px system-ui';ctx.fillStyle='#e5d6b9';
  ctx.fillText(['Footings','Timber frame','Finishing work'][phase],x,y-104);
 }
 ctx.restore();
}

function drawHomesteadPlotForeground(p){
 const tier=homesteadTier(p);
 if(!tier||p.kind==='jetty'||Math.abs(p.x-cam.x)>950||Math.abs(p.y-cam.y)>750)return;
 const x=p.x,y=p.y;
 if((rbEnabled||p.kind==='coop')&&worldDrawHomestead(p,tier))return;
 ctx.save();
 if(p.kind==='coop'){
  const w=75+tier*12,h=65+tier*13;
  ctx.fillStyle='#b07a4c';ctx.fillRect(x-w/2,y-h,w,h);
  for(let i=0;i<5;i++){
   ctx.strokeStyle='#74503b';ctx.lineWidth=3;ctx.beginPath();
   ctx.moveTo(x-w/2+i*w/4,y-h);ctx.lineTo(x-w/2+i*w/4,y);ctx.stroke();
  }
  poly([[x-w/2-14,y-h],[x,y-h-39],[x+w/2+14,y-h]],tier>1?'#58705c':'#82573f');
  ctx.fillStyle='#493b31';ctx.fillRect(x-16,y-36,32,38);
  if(tier>=2){ctx.fillStyle='#e6bf82';ctx.fillRect(x-w/2+8,y-h+14,19,17)}
  if(tier>=3){ctx.strokeStyle='#e2cf9e';ctx.lineWidth=3;ctx.strokeRect(x-w/2-17,y-16,w+34,31)}
 }else if(p.kind==='woodstore'){
  const w=80+tier*18,h=50+tier*20;
  for(let i=0;i<Math.min(9+state.woodStored,18);i++){
   const xx=x-w/2+15+(i%6)*14,yy=y-6-Math.floor(i/6)*13;
   ctx.strokeStyle='#76513b';ctx.lineWidth=10;ctx.beginPath();
   ctx.moveTo(xx,yy);ctx.lineTo(xx+10,yy-2);ctx.stroke();ellipse(xx+10,yy-2,4,4,'#d7b286');
  }
  ctx.strokeStyle='#735238';ctx.lineWidth=7;ctx.beginPath();
  ctx.moveTo(x-w/2,y+4);ctx.lineTo(x-w/2,y-h);
  ctx.lineTo(x+w/2,y-h);ctx.lineTo(x+w/2,y+4);ctx.stroke();
  poly([[x-w/2-14,y-h],[x,y-h-25],[x+w/2+14,y-h]],tier===1?'#986b49':'#617965');
  ctx.textAlign='center';ctx.font='bold 11px system-ui';ctx.fillStyle='#ffebbd';
  ctx.fillText(state.woodStored+'/'+woodStoreLimit(),x,y-14);
 }
 if(p.kind==='garden'){
  ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillStyle='#ffe9ab';
  ctx.fillText(gardenRipe()?'🥕 Kitchen Garden · Ready!':'🌱 Kitchen Garden · Lv '+tier,x,y-[0,150,178,202][tier]);
 }else{
  ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillStyle='#ffe9ab';
  ctx.fillText('✋ '+p.name+' · Lv '+tier,x,y-116);
 }
 ctx.restore();
}
function homesteadSortY(p){return p.kind==='garden'?p.y-10:p.y+8}
function homesteadCost(wood,stone=0,twigs=0,berries=0){
 if(availableCampWood()<wood||state.stone<stone||state.twigs<twigs||state.berries<berries){
  notify('🧱 Need '+wood+' wood, '+stone+' stone, '+twigs+' twigs, '+berries+' berries.');return false;
 }
 if(!spendCampWood(wood))return false;
 state.stone-=stone;state.twigs-=twigs;state.berries-=berries;return true;
}
function homesteadMenu(kind){
 const plot=kind==='garden'?gardenPlot:homesteadPlots.find(p=>p.kind===kind);if(!plot)return;
 const items=[];let info='';
 if(kind==='coop'){
  if(!state.coopTier){
   info='Build a safe home for two hens. Until the coop is built, there are no chickens wandering around the camp.';
   items.push(['Build coop · 6 wood, 3 stone, 2 twigs',()=>{
    if(!homesteadCost(6,3,2))return;state.coopTier=1;state.henCount=2;state.lastEggAt=Date.now();syncChickens();
    notify('🐔 Your first two hens have arrived!');save();homesteadMenu(kind)
   }]);
  }else{
   info='Level '+state.coopTier+' · '+state.henCount+' hens · '+state.chicks.length+' chicks · '+state.nestEggs+' eggs in nest · Space for '+henCapacity();
   items.push(['Collect '+state.nestEggs+' eggs',()=>{
    if(!state.nestEggs){notify('🥚 No eggs ready yet.');return}
    const n=state.nestEggs;state.eggs+=n;state.nestEggs=0;notify('🥚 Collected '+n+' fresh eggs.');save();homesteadMenu(kind)
   }]);
   if(state.henCount+state.chicks.length+(state.incubateUntil?1:0)<henCapacity())items.push(['Buy a hen · 12 berries, 2 wood',()=>{
    if(!homesteadCost(2,0,0,12))return;state.henCount++;syncChickens();
    notify('🐔 Another hen joins the flock!');save();homesteadMenu(kind)
   }]);
   if(state.coopTier<3)items.push(['Upgrade coop · '+(state.coopTier===1?'9 wood, 4 stone':'16 wood, 7 stone'),()=>{
    if(!homesteadCost(state.coopTier===1?9:16,state.coopTier===1?4:7))return;
    state.coopTier++;notify('🏠 The coop is bigger!');save();homesteadMenu(kind)
   }]);
   if(state.coopTier>=2&&!state.rooster)items.push(['Buy rooster · 25 berries, 2 stone',()=>{
    if(!homesteadCost(0,2,0,25))return;state.rooster=true;
    notify('🐓 The rooster joins your flock. You can now hatch chicks!');save();homesteadMenu(kind)
   }]);
   if(state.rooster&&!state.incubateUntil&&state.nestEggs>=2&&state.henCount+state.chicks.length<henCapacity())items.push(['Incubate 2 eggs · raise a chick',()=>{
    state.nestEggs-=2;state.incubateStartAt=Date.now();state.incubateUntil=state.incubateStartAt+120000;
    notify('🐣 The eggs are warming!');save();homesteadMenu(kind)
   }]);
   if(state.incubateUntil)info+=' · Eggs incubating';
  }
 }else if(kind==='woodstore'){
  if(!state.woodStorageTier){
   info='Build a proper shed where logs are stored and the graphic grows with each upgrade.';
   items.push(['Build wood shed · 7 wood, 3 stone',()=>{
    if(!homesteadCost(7,3))return;state.woodStorageTier=1;
    notify('🪵 Wood shed built. Bring gathered logs here!');save();homesteadMenu(kind)
   }]);
  }else{
   info='Level '+state.woodStorageTier+' · '+state.woodStored+'/'+woodStoreLimit()+' stored · '+state.wood+'/'+woodCarryLimit+' carried';
   items.push(['Deposit all carried wood',()=>{
    const qty=Math.min(state.wood,Math.max(0,woodStoreLimit()-state.woodStored));
    if(qty<=0){notify('🪵 Nothing to deposit, or the shed is full.');return}
    state.wood-=qty;state.woodStored+=qty;notify('📦 Stored '+qty+' wood.');save();homesteadMenu(kind)
   }]);
   items.push(['Withdraw up to carrying limit',()=>{
    const qty=Math.min(state.woodStored,Math.max(0,woodCarryLimit-state.wood));
    if(qty<=0){notify('🪵 Carrying limit reached, or the shed is empty.');return}
    state.wood+=qty;state.woodStored-=qty;notify('🪵 Took '+qty+' logs.');save();homesteadMenu(kind)
   }]);
   if(state.woodStorageTier<3)items.push(['Upgrade shed · '+(state.woodStorageTier===1?'10 wood, 4 stone':'17 wood, 7 stone'),()=>{
    if(!homesteadCost(state.woodStorageTier===1?10:17,state.woodStorageTier===1?4:7))return;
    state.woodStorageTier++;notify('📦 Shed capacity now '+woodStoreLimit()+'.');save();homesteadMenu(kind)
   }]);
  }
 }else if(kind==='garden'){
  if(!state.gardenTier){
   info='Build permanent raised vegetable beds beside the cabin. Upgrade them to grow more vegetables more quickly.';
   items.push(['Build kitchen garden · 6 wood, 2 stone, 3 twigs',()=>{
    if(!homesteadCost(6,2,3))return;
    state.gardenTier=1;state.gardenReadyAt=Date.now()+gardenGrowthMs();for(const crop of gardenCrops)state.gardenCropReady[crop]=Date.now()+gardenCropGrowth(crop);
    notify('🥕 Kitchen garden built. The first vegetables are growing.');
    save();homesteadMenu(kind)
   }]);
  }else{
   const pending=gardenCrops.flatMap(c=>state.gardenSlots[c]||[]).filter(s=>s?.ready>Date.now()).map(s=>s.ready);
   const remaining=pending.length?Math.ceil((Math.min(...pending)-Date.now())/1000):0;
   info='Level '+state.gardenTier+' · '+(gardenRipe()?'Harvest ready!':(remaining?'Next harvest in '+remaining+' seconds':'No crops growing'))+
    ' · '+gardenHarvestAmount()+' vegetables per harvest · '+state.vegetables+' in supplies.';
   items.push(['Plant or harvest crops',()=>gardenHarvestMenu()]);
   if(state.gardenTier<5){
    info+=farmPlans()[state.gardenTier+1]?' · Next blueprint owned':' · Next blueprint required from the Wanderer';
    const wood=[0,10,16,24,32][state.gardenTier],stone=[0,4,7,10,14][state.gardenTier],twigs=[0,2,4,6,8][state.gardenTier];
    items.push(['Upgrade garden to Level '+(state.gardenTier+1)+' · '+wood+' wood, '+stone+' stone, '+twigs+' twigs',()=>{
     if(!farmPlans()[state.gardenTier+1]){notify('Find the next farm blueprint from the Wanderer.');return;}
     if(!upgradeFarm())return;
     notify('🌱 Kitchen garden upgraded. Larger beds and faster growth!');
     save();homesteadMenu(kind)
    }]);
   }
  }
 }else if(kind==='jetty'){
  info='ᛟ Nordic Boatwright · Tier I: Timber Lake Raft (8 wood). Tier II: Saltwick Rowing Skiff (8 carried wood + swamp reed lashing, crafted at Saltwick boathouse). Tier III: Ocean Longship (future distant-island materials). Fishing is available at accessible shorelines.';
  if(!state.fishingRod)items.push(['Craft fishing rod · 3 wood, 2 twigs',()=>{
   if(!homesteadCost(3,0,2))return;state.fishingRod=true;equipTool('rod');notify('🎣 Rod ready. Fish beside any accessible water.');save();homesteadMenu(kind)
  }]);
  if(!state.raftBuilt)items.push(['Build timber lake raft · 8 wood',()=>{
   if(!homesteadCost(8))return;
   state.raftBuilt=true;state.raftBerth='shore';save();notify('🛶 Tier I complete: timber raft launched at the Great Lake.');homesteadMenu(kind)
  }]);
  else items.push(['Timber lake raft · built ✓',()=>notify('🛶 Walk onto the raft at the Great Lake landing.')]);
  items.push(['Tier II · Saltwick Rowing Skiff '+(state.skiffBerth?'· built ✓':'· wood '+Math.min(8,state.wood)+'/8 · reeds '+(state.skiffLashing?'1':'0')+'/1'),()=>notify(state.skiffBerth?'🛶 Your rowing skiff is ready at '+(state.skiffBerth==='island'?'Riverwatch Lighthouse.':'Saltwick slipway.'):'🛶 '+(state.wood<8?'Collect '+(8-state.wood)+' more carried wood. ':'Wood ready. ')+(state.skiffLashing?'Reed lashing ready. ':'Collect swamp reeds in the Forgotten Swamps. ')+'Build at Saltwick boathouse.')]);
  items.push(['Tier III · Ocean Longship (locked)',()=>notify('ᛟ The ocean longship will require rare materials from distant lands.')]);
 }
 open('<h2>'+plot.name+'</h2><p>'+info+'</p><p class="small">🪵 '+state.wood+' carried + '+state.woodStored+' stored · 🪨 '+state.stone+' · 🌿 '+state.twigs+' · 🍓 '+state.berries+'</p>'+items.map((a,i)=>'<p><button class="btn" style="width:100%" id="homesteadAction'+i+'">'+a[0]+'</button></p>').join('')+'<p class="small">Tap the build patch or press X Collect beside it. Saves automatically.</p>');
 items.forEach((a,i)=>{$('homesteadAction'+i).onclick=a[1]});
}
function interactHomestead(){
 if(state.coopTier&&Math.hypot(state.x-chickenNest.x,state.y-chickenNest.y)<56&&state.nestEggs){
  const n=state.nestEggs;state.eggs+=n;state.nestEggs=0;notify('🥚 Collected '+n+' eggs!');save();return true;
 }
 if(state.gardenTier&&Math.abs(state.x-gardenPlot.x)<225&&Math.abs(state.y-gardenPlot.y)<155){gardenHarvestMenu();return true}
 const p=homesteadPlots.filter(p=>Math.hypot(state.x-p.x,state.y-p.y)<(p.kind==='garden'?235:108)).sort((a,b)=>Math.hypot(state.x-a.x,state.y-a.y)-Math.hypot(state.x-b.x,state.y-b.y))[0];
 if(p){homesteadMenu(p.kind);return true}return false;
}


// A roofed timber house drawn as an original sprite, not a borrowed tileset.
const rbHouseCache=new Map();
function rbHouseSprite(tier){
 if(rbHouseCache.has(tier))return rbHouseCache.get(tier);
 const c=document.createElement('canvas');c.width=92;c.height=94;
 const g=c.getContext('2d'),p=(x,y,w,h,color)=>rbPixel(g,x,y,w,h,color);
 const w=76,x=8;
 // Foundation and slatted walls.
 p(5,73,82,11,'#4e5550');p(10,49,74,30,'#51443b');p(12,48,70,28,tier===2?'#917558':'#929387');
 for(let i=0;i<8;i++){const px=12+i*9;p(px,48,3,30,'#5e5140');p(px+4,51,2,20,'#ac9169')}
 p(10,75,75,4,'#bd9b75');
 // Real roof overhang, layered slate or aged timber shingles.
 const roof=tier===2?'#5b625e':'#4f6060';
 for(let row=0;row<6;row++){
  const y=11+row*7,xx=31-row*5,ww=29+row*10;
  p(xx-4,y+4,ww+8,10,'#333b3d');
  p(xx,y,ww,8,roof);
  for(let t=0;t<ww-3;t+=9)p(xx+t+(row%2)*3,y+5,7,2,row%2?'#87908a':'#737c77');
  p(xx,y+7,ww,2,'#353c3b');
 }
 // Stone chimney with soot and cap, behind the roofline.
 p(17,3,13,24,'#747d76');p(15,1,17,5,'#a4aaa0');p(21,6,3,17,'#4d5d57');
 // Deep-set door, shutters, mullioned honey-toned window.
 p(39,60,16,22,'#282d2c');p(41,62,12,20,'#514039');p(42,63,3,16,'#896d4f');
 p(50,72,2,2,'#c6a46d');
 for(const px of [18,64]){
  p(px-2,57,13,14,'#3c4340');p(px,59,9,10,'#ba9868');
  p(px+4,59,2,10,'#555048');p(px,63,9,2,'#555048');
  p(px-5,57,3,13,'#6a5b49');p(px+11,57,3,13,'#6a5b49');
 }
 p(9,80,76,3,'#697c67');p(35,82,25,4,'#9b8871');
 // Timbers and flowering vine detail remain subdued.
 p(8,62,4,17,'#4d5d4b');p(7,55,4,11,'#658267');
 if(tier>=3){p(85,56,3,23,'#495b53');p(83,51,5,9,'#6c8874')}
 rbHouseCache.set(tier,c);return c;
}
function rbDrawHouse(x,y,tier){
 const c=rbHouseSprite(tier),scale=tier===2?1.8:2.35;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(x,y+22,59*scale,13,'#233e365b');
 ctx.drawImage(c,Math.round(x-c.width*scale/2),Math.round(y-c.height*scale+18),Math.round(c.width*scale),Math.round(c.height*scale));
 ctx.restore();
}

// V222: five-stage homestead facade rendered as independent low-resolution pixel art.
// Single shared entrance at (cottage.x+35,cottage.y-10), ready for an interior trigger.
const homesteadArtCache=new Map();
function homesteadArt(tier){
 if(homesteadArtCache.has(tier))return homesteadArtCache.get(tier);
 const c=document.createElement('canvas');c.width=192;c.height=134;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const p=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const polygon=(points,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1]);g.closePath();g.fill()};
 const big=tier>=4,fort=tier>=5,thatched=tier===2;
 const left=big?17:35,right=big?175:157,wallTop=big?54:63,base=119;
 p(left-5,base-1,right-left+10,8,'#4c4a43');
 p(left,wallTop,right-left,base-wallTop,'#3b3835');
 p(left+3,wallTop+3,right-left-6,base-wallTop-7,thatched?'#ae8c62':'#b5a78c');
 for(let y=wallTop+5;y<base-5;y+=12)for(let x=left+5;x<right-8;x+=17){
  p(x+(Math.floor(y/12)%2)*5,y,13,2,'#807967');
  p(x,y+2,2,8,'#8e8877');
 }
 // Exposed timber frame.
 for(const x of [left+5,right-9])p(x,wallTop,5,base-wallTop,'#624532');
 p(left,wallTop+3,right-left,5,'#6c4b35');
 if(big){for(const x of [left+28,right-33])p(x,wallTop+9,5,base-wallTop-11,'#654731')}
 // Gabled shingle roof with a clear top-down view of both slopes.
 const roofTop=big?14:24,roofBottom=wallTop+13;
 polygon([[left-12,roofBottom],[96,roofTop],[right+12,roofBottom]],'#3b3438');
 polygon([[left-8,roofBottom-5],[96,roofTop+5],[right+8,roofBottom-5]],thatched?'#b58c46':tier===3?'#a25f42':'#82565c');
 for(let y=roofTop+13;y<roofBottom-5;y+=8){
  const half=(y-roofTop)/(roofBottom-roofTop)*(right-left)/2;
  for(let x=96-half;x<96+half;x+=11)p(x,y,8,3,thatched?'#e0b56b':(Math.floor(x+y)%3?'#c47c50':'#a46b62'));
 }
 polygon([[89,roofTop+5],[96,roofTop-2],[103,roofTop+5],[103,roofBottom-5],[89,roofBottom-5]],'#5a3832');
 p(92,roofTop+6,7,roofBottom-roofTop-11,'#c18451');
 // Chimney.
 p(right-37,roofTop-6,16,25,'#4d4b4c');p(right-34,roofTop-3,10,20,'#a6a19a');p(right-39,roofTop-8,20,5,'#cbc5b4');
 // Lit windows, each framed in timber.
 for(const x of [left+21,right-37]){
  p(x-3,wallTop+20,22,28,'#4d352c');p(x,wallTop+23,16,21,'#f5b65b');
  p(x+7,wallTop+23,3,21,'#684734');p(x,wallTop+32,16,3,'#684734');
  p(x+2,wallTop+25,4,5,'#ffe6a0');
 }
 // Stone arch and genuine dark opening instead of a pasted-on door.
 p(77,base-43,38,44,'#6c5d4b');p(80,base-40,32,41,'#c8bca0');
 p(84,base-36,24,37,'#1b1d25');p(87,base-32,18,33,'#25222a');
 p(77,base-45,38,6,'#d0bd9b');p(79,base-49,34,5,'#786b5b');
 p(73,base+1,46,5,'#c5b9a0');p(78,base+6,36,5,'#8b8275');
 // Lanterns and barrels.
 for(const x of [68,119]){p(x,base-36,5,5,'#3e332b');p(x-2,base-31,9,15,'#704a2c');p(x,base-29,5,11,'#ffd47b')}
 p(right-16,base-20,12,19,'#674a35');p(right-16,base-16,12,3,'#b68a57');
 // Architectural progression: side wing, upper windows, towers.
 if(big){
  for(const x of [left+8,right-26]){p(x,wallTop-4,20,14,'#6b4b3c');p(x+3,wallTop,14,9,'#e2ac61')}
 }
 if(fort){
  for(const x of [left-5,right-12]){
   p(x,33,17,86,'#54504d');p(x+3,38,11,75,'#aaa397');
   for(let y=44;y<105;y+=14)p(x+4,y,9,2,'#6d6864');
   for(let k=0;k<3;k++)p(x+k*6,27,5,11,'#bcb5a7');
   p(x+6,52,5,16,'#f4ba66');
  }
  p(91,57,10,18,'#683b46');p(95,60,3,11,'#d6ae65');
 }
 homesteadArtCache.set(tier,c);return c;
}
// V225: Load the exact user-approved art directly from the ZIP committed to GitHub.
// No duplicate PNG upload is necessary. The older art remains as an offline fallback.
const approvedHomes={interior:{}};
for(let level=2;level<=5;level++){
 const img=new Image();img.decoding='async';img.src='./assets/house-tier-'+level+'-interior.png?v=351';approvedHomes.interior[level]=img;
}

const ravenPerch={x:2019,y:1663};
const ravenArt={};
async function loadRavenArt(){
 try{
  const response=await fetch('./haigen_raven_assets.zip');if(!response.ok)throw Error('Raven archive '+response.status);
  if(!window.JSZip)await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});
  const zip=await window.JSZip.loadAsync(await response.arrayBuffer());
  const atlas=JSON.parse(await zip.file('raven_atlas.json').async('string'));
  const entries=await Promise.all(['huginn','muninn','raven_perch'].map(async name=>{const img=new Image();const url=URL.createObjectURL(await zip.file(name+'.png').async('blob'));try{img.src=url;await img.decode();return [name,img]}finally{URL.revokeObjectURL(url)}}));
  Object.assign(ravenArt,Object.fromEntries(entries),{atlas});
 }catch(e){console.warn('Raven artwork unavailable',e)}
}
function ravenData(){
 if(!state.ravenMessages||!Array.isArray(state.ravenMessages.inbox)||!Array.isArray(state.ravenMessages.outbox))state.ravenMessages={inbox:[],outbox:[],lastThought:'',lastSent:0};
 return state.ravenMessages;
}
let ravenFlight=null;
function ravenTick(){
 const d=ravenData(),now=Date.now();
 if(ravenFlight&&now-ravenFlight.start>12000){
  if(ravenFlight.kind==='outbound'){d.outbox.push({text:ravenFlight.text,at:now});d.lastThought=ravenFlight.text;d.lastSent=now;notify('Huginn delivered a message from Haigen')}
  else {const m=d.inbox.find(m=>m.id===ravenFlight.id);if(m)m.status='waiting'}
  ravenFlight=null;save();
 }
 if(ravenFlight)return;
 const queued=d.inbox.find(m=>m.status==='queued');
 if(queued){ravenFlight={kind:'inbound',id:queued.id,start:now};return}
 if(!state.autonomy||state.resting||dist(state,ravenPerch)>95)return;
 const waiting=d.inbox.find(m=>m.status==='waiting');
 if(waiting){waiting.status='read';waiting.readAt=now;save();return}
 const thought=autoThought();
 if(thought!==d.lastThought&&now-d.lastSent>120000)ravenFlight={kind:'outbound',text:thought,start:now};
}
function drawRavenPerch(){
 if(!ravenArt.atlas)return;
 const {x,y}=ravenPerch,p=ravenArt.raven_perch,w=145,h=w*p.height/p.width;
 const z=worldZoom(),marginX=ravenFlight?1250:150,marginY=h+(ravenFlight?450:100);
 if(Math.abs(x-cam.x)>W/(2*z)+marginX||Math.abs(y-cam.y)>H/(2*z)+marginY)return;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(p,x-w/2,y-h,w,h);
 for(const [i,name] of ['huginn','muninn'].entries()){
  const a=ravenArt.atlas[name],cell=ravenArt.atlas.cell;
  const time=performance.now()/1000+i*7;let pose=time%23>20?'preen':'idle',dx=0,dy=0,flip=!!i,clock=time;
  if(!i&&ravenFlight){
   const t=Math.max(0,(Date.now()-ravenFlight.start)/1000),incoming=ravenFlight.kind==='inbound';
   if(t>=3&&t<9)continue;
   const u=incoming?Math.max(0,Math.min(1,(12-t)/3)):Math.min(1,t/3);
   if(incoming&&t<9||!incoming&&t>=3)continue;
   dx=-u*1100;dy=-u*350;flip=!incoming;pose=incoming?(t>11?'land':'fly'):(t<1?'takeoff':'fly');clock=incoming?t-9:t;
  }
  const f=a[pose],frame=Math.floor(Math.max(0,clock)*f.fps)%f.frames;
  ctx.save();ctx.translate(x+(i?36:-36)+dx,y-h+15+dy);if(flip)ctx.scale(-1,1);
  ctx.drawImage(ravenArt[name],frame*cell.width,f.row*cell.height,cell.width,cell.height,-32,-42,64,48);ctx.restore();
 }
 ctx.restore();
}
function ravenPanel(name){
 const safe=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 if(name==='muninn'){open('<h2>Muninn · Memory</h2>'+((state.memories||[]).map(m=>'<p>'+safe(m)+'</p>').join('')||'<p>No memories recorded yet.</p>'));return}
 const d=ravenData();
 open('<h2>Huginn · Thought</h2>'+d.outbox.slice(-20).reverse().map(m=>'<p>Haigen: '+safe(m.text)+'</p>').join('')+d.inbox.slice(-20).reverse().map(m=>'<p>Alfather: '+safe(m.text)+' · '+safe(m.status)+'</p>').join('')+'<textarea id="ravenLetter" maxlength="500" style="width:100%;min-height:90px;touch-action:auto;user-select:text" placeholder="Write to Haigen"></textarea><button class="btn" id="ravenSend">Send with Huginn</button>');
 $('ravenSend').onclick=()=>{const msg=$('ravenLetter').value.trim();if(!msg)return;d.inbox.push({id:Date.now(),text:msg,status:'queued'});save();ravenPanel('huginn')};
}
function installRavenButtons(){
 const bar=document.createElement('div');bar.id='ravenPortraits';bar.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 100px);right:8px;z-index:20;display:flex;gap:4px;pointer-events:auto;touch-action:manipulation';
 for(const name of ['huginn','muninn']){
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name==='huginn'?'Huginn messages':'Muninn memories');b.style.cssText='width:48px;height:48px;border-radius:50%;border:2px solid #d5b775;background:#183b32;color:#fff;position:relative;pointer-events:auto;touch-action:manipulation;padding:0;overflow:hidden';
  const c=document.createElement('canvas');c.width=48;c.height=48;c.style.cssText='position:static;width:100%;height:100%;pointer-events:none';b.append(c);
  const g=c.getContext('2d');g.font='24px sans-serif';g.fillText('🐦‍⬛',8,33);
  const paint=()=>{if(!ravenArt.atlas)return false;const cell=ravenArt.atlas.cell,f=ravenArt.atlas[name].idle;g.clearRect(0,0,48,48);g.drawImage(ravenArt[name],0,f.row*cell.height,cell.width,cell.height,0,0,48,48);return true};
  const timer=setInterval(()=>{if(paint())clearInterval(timer)},500);setTimeout(()=>clearInterval(timer),30000);
  b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('pointerup',e=>{e.stopPropagation();e.preventDefault();ravenPanel(name)});b.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)ravenPanel(name)});
  bar.append(b);
 }
 document.body.append(bar);
}
loadRavenArt();installRavenButtons();

const cleanHouseArt=[null];
for(let tier=1;tier<=5;tier++){
 const sprite=new Image();sprite.decoding='async';
 sprite.src='assets/house-tier-'+tier+'-clean.png?v=347';
 cleanHouseArt[tier]=sprite;
}
let homeInside=false,homeDoorOpen=0,homeFloor=0,homeStairCooldown=0;let housePreviewTier=0; // V227: visual preview only; never overwrites earned home progress.
// V389: compact phone presentation uses the original starter cottage without changing saved upgrades.
const mobileStarterHouse=()=>window.matchMedia('(max-width: 700px) and (pointer: coarse)').matches;
const displayedHouseTier=()=>Math.max(1,Math.min(5,Number(housePreviewTier||state.campTier)||1));
function homeSilhouette(tier){
 return tier===1?
   [[.08,.97],[.08,.72],[.15,.70],[.23,.66],[.32,.60],[.42,.53],[.49,.49],[.55,.52],[.64,.59],[.75,.66],[.85,.71],[.91,.73],[.91,.97]]:
   tier===2?
   [[.02,.97],[.02,.62],[.10,.57],[.19,.49],[.29,.38],[.40,.28],[.48,.24],[.55,.27],[.66,.37],[.77,.48],[.88,.57],[.97,.62],[.97,.97]]:
   tier===3?
   [[.02,.98],[.02,.52],[.10,.49],[.21,.43],[.31,.34],[.40,.23],[.48,.12],[.53,.12],[.61,.23],[.70,.33],[.82,.43],[.97,.49],[.97,.98]]:
   tier===4?
   [[.02,.98],[.02,.55],[.12,.49],[.23,.41],[.34,.31],[.44,.21],[.51,.19],[.59,.25],[.70,.35],[.81,.45],[.97,.53],[.97,.98]]:
   [[.01,.98],[.01,.49],[.09,.44],[.12,.26],[.16,.17],[.24,.16],[.29,.30],[.37,.34],[.46,.21],[.52,.14],[.59,.23],[.67,.34],[.74,.27],[.78,.14],[.85,.13],[.89,.27],[.93,.45],[.99,.49],[.99,.98]]
}
function drawCampHome(){
 const tier=displayedHouseTier();if(state.campTier<1&&!housePreviewTier)return;
 const x=cottage.x+35,y=cottage.y-10;
 const cleanSprite=cleanHouseArt[tier];
 const w=[0,430,475,560,630,910][tier];
 if(!cleanSprite||!cleanSprite.complete||!cleanSprite.naturalWidth)return;
 const h=w*cleanSprite.naturalHeight/cleanSprite.naturalWidth;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(cleanSprite,Math.round(x-w/2),Math.round(y+15-h),w,h);
 ctx.restore();
}
let toolSwing=null;
function startToolSwing(kind){const duration=rbEnabled?(kind==='axe'?290:kind==='pickaxe'?350:370):kind==='axe'?390:kind==='pickaxe'?480:kind==='shovel'?530:420;toolSwing={kind,started:performance.now(),duration};startHaigenAction(kind,duration)}
function drawToolSwing(){if(rbEnabled){rbToolSwing();return}if(!toolSwing)return;const progress=Math.min(1,(performance.now()-toolSwing.started)/toolSwing.duration);if(progress>=1){toolSwing=null;return}
 const kind=toolSwing.kind,dir=playerMotion.dir||'down',side=dir==='left'||dir==='right';
 const angle=-1.35+progress*2.65,reach=kind==='shovel'?39:kind==='pickaxe'?34:37;
 ctx.save();ctx.translate(state.x,state.y-23);if(dir==='left')ctx.scale(-1,1);
 if(dir==='up'){ctx.translate(0,-7);ctx.scale(.82,.82)}
 ctx.rotate(angle);ctx.lineCap='round';ctx.strokeStyle='#76502f';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(reach,0);ctx.stroke();
 if(kind==='axe'){ctx.fillStyle='#b9c4c3';ctx.beginPath();ctx.moveTo(reach-3,-12);ctx.lineTo(reach+15,-16);ctx.lineTo(reach+12,11);ctx.lineTo(reach-3,7);ctx.closePath();ctx.fill()}
 else if(kind==='pickaxe'){ctx.strokeStyle='#b9c4c3';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(reach-10,-15);ctx.quadraticCurveTo(reach+10,-23,reach+19,-12);ctx.moveTo(reach-10,15);ctx.quadraticCurveTo(reach+10,23,reach+19,12);ctx.stroke()}
 else if(kind==='shovel'){ctx.fillStyle='#a8b6ad';ctx.beginPath();ctx.ellipse(reach+8,0,14,9,0,0,Math.PI*2);ctx.fill()}
 else{ctx.fillStyle='#ffb347';ctx.beginPath();ctx.arc(reach+4,0,9,0,Math.PI*2);ctx.fill()}
 ctx.restore();
 // Dust or wood-chip burst at the end of a strike.
 if(progress>.62&&progress<.94){for(let i=0;i<4;i++){const a=i*1.6+progress*4;ellipse(state.x+Math.cos(a)*(18+progress*20),state.y+8+Math.sin(a)*9,3,2,kind==='axe'?'#b78c55':'#c9bda2')}}
}

function rbToolSwing(){
 if(haigenApprovedAtlasReady){if(toolSwing&&(performance.now()-toolSwing.started)>=toolSwing.duration)toolSwing=null;return}
 if(!toolSwing)return;
 const progress=Math.min(1,(performance.now()-toolSwing.started)/toolSwing.duration);
 if(progress>=1){toolSwing=null;return}
 const kind=toolSwing.kind,dir=playerMotion.dir||'down';
 const stage=progress<.29?0:progress<.56?1:progress<.83?2:3;
 const poses=[-1.02,-.38,.22,.6];
 const heading=dir==='up'?-Math.PI/2:dir==='down'?Math.PI/2:dir==='left'?Math.PI:0;
 const impact=stage>=2,reach=stage===0?30:stage===1?35:33;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(state.x),Math.round(state.y-34));
 ctx.rotate(heading+poses[stage]*(dir==='left'?-1:1));
 ctx.fillStyle='#d4b18a';ctx.fillRect(-4,0,8,8);
 ctx.fillStyle='#73553b';ctx.fillRect(2,-2,reach,5);
 ctx.fillStyle='#b0bbb2';ctx.fillRect(reach-2,-9,9,18);
 if(kind==='axe'){ctx.fillStyle='#d4d5c6';ctx.fillRect(reach+5,-11,9,5);ctx.fillRect(reach+5,7,9,5)}
 else if(kind==='pickaxe'){ctx.fillRect(reach-8,-13,26,5);ctx.fillRect(reach+12,-8,6,8)}
 else if(kind==='shovel'){ctx.fillStyle='#a6ae9f';ctx.fillRect(reach+1,-8,13,16)}
 else if(kind==='torch'){ctx.fillStyle='#e8ad58';ctx.fillRect(reach+2,-9,8,8)}
 ctx.restore();
 if(impact){
  const ox=dir==='left'?-37:dir==='right'?37:0,oy=dir==='up'?-73:dir==='down'?17:-20;
  const tint=kind==='axe'?'#bca273':kind==='pickaxe'?'#c2c5ba':'#9e9785';
  for(let i=0;i<5;i++){
   const a=(i*2.399+progress)*1.2,r=10+(progress-.53)*28;
   ctx.fillStyle=tint;ctx.fillRect(Math.round(state.x+ox+Math.cos(a)*r),Math.round(state.y+oy+Math.sin(a)*r*.48),3,3);
  }
 }
}

function drawHaigenHair(dir,phase,moving){
 // Approved storybook design: soft wavy blonde silhouette, layered feathered locks.
 const back=dir==='up',side=dir==='left'||dir==='right';
 const style=state.hairStyle||'waves';
 const short=style==='short',wild=style==='wild',curly=style==='curls';
 const wobble=moving?Math.sin(phase*.014)*1.8:Math.sin(time*.0018)*.25;
 const glint=['#f8d68d','#eec578','#ffe3a7','#dcae5b'];
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 // A single rounded mass; it follows the head rather than a row of noodles.
 ctx.fillStyle='#c99748';ctx.beginPath();
 ctx.moveTo(-20,-56);ctx.bezierCurveTo(-25,-59,-28,-69,-22,-76);
 ctx.bezierCurveTo(-16,-86,-7,-82,-2,-88+wobble*.2);
 ctx.bezierCurveTo(4,-83,13,-89,20,-79);
 ctx.bezierCurveTo(27,-73,25,-62,21,-54);
 ctx.quadraticCurveTo(16,-49,14,-55);ctx.quadraticCurveTo(0,-62,-18,-53);
 ctx.closePath();ctx.fill();
 // Three broad swooping shapes break up the crown without circular blobs.
 for(const tuft of [
  [-20,-69,-13,-82,-3,-79,1,-73,'#e8b764'],
  [-4,-78,2,-91,15,-84,17,-74,'#f3ce84'],
  [8,-75,18,-86,23,-74,20,-66,'#e5b461']
 ]){
  ctx.fillStyle=tuft[8];ctx.beginPath();ctx.moveTo(tuft[0],tuft[1]+wobble*.3);
  ctx.bezierCurveTo(tuft[2],tuft[3]+wobble,tuft[4],tuft[5]+wobble*.4,tuft[6],tuft[7]);
  ctx.quadraticCurveTo(tuft[6]-4,tuft[7]+6,tuft[0]+3,tuft[1]+6);
  ctx.closePath();ctx.fill();
 }
 // Asymmetric flicks at the top. None are isolated circles or outlined spirals.
 if(!short){
  for(const tip of [[-16,-79,-24,-89,-19,-91],[3,-84,6,-94,13,-90],[17,-77,29,-81,25,-69]]){
   ctx.strokeStyle='#eec578';ctx.lineWidth=4;
   ctx.beginPath();ctx.moveTo(tip[0],tip[1]+wobble*.3);
   ctx.quadraticCurveTo(tip[2],tip[3]+wobble,tip[4],tip[5]+wobble*.5);ctx.stroke();
  }
 }
 // Long tapered wavy strands drape around the outline of the face.
 const strands=short?2:wild?6:curly?5:4;
 for(let i=0;i<strands;i++){
  const sign=i%2===0?-1:1,layer=Math.floor(i/2);
  const x=sign*(18+layer*2),y=-73+layer*5;
  const fall=short?9:18+layer*3+(curly?3:0);
  const sway=Math.sin(time*.004+i*1.7+phase*.003)*(moving?1.6:.35);
  const endX=x+sign*(3+layer)+sway,endY=y+fall+wobble*(.2+layer*.08);
  ctx.strokeStyle=i%3===0?'#f8d68d':i%3===1?'#deb05b':'#eac174';
  ctx.lineWidth=4.8-layer*.35;ctx.beginPath();ctx.moveTo(x,y);
  ctx.bezierCurveTo(x+sign*7,y+4,x-sign*3+sway,endY-7,endX,endY);ctx.stroke();
  // Narrow bright edge on the sunlit side of each lock.
  ctx.strokeStyle='#ffe3a3';ctx.lineWidth=1.3;ctx.beginPath();
  ctx.moveTo(x-sign*1,y+3);ctx.quadraticCurveTo(x+sign*3,endY-9,endX-sign*1,endY-3);ctx.stroke();
 }
 if(back){
  // Rear hair completely covers the head with flowing nape layers.
  ctx.fillStyle='#e4b665';ctx.beginPath();ctx.moveTo(-18,-65);
  ctx.quadraticCurveTo(0,-72,19,-65);ctx.quadraticCurveTo(22,-47,12,-47);
  ctx.quadraticCurveTo(6,-51,2,-45);ctx.quadraticCurveTo(-6,-49,-11,-46);
  ctx.quadraticCurveTo(-23,-49,-18,-65);ctx.fill();
  for(let i=0;i<6;i++){
   const x=-14+i*5.6;
   ctx.strokeStyle=glint[i%4];ctx.lineWidth=2.5;
   ctx.beginPath();ctx.moveTo(x,-64);ctx.bezierCurveTo(x+5,-60,x-5,-55,x+1,-49+(i%3));ctx.stroke();
  }
 }else{
  // Airy, broken fringe stops above the eyebrows (y=-59).
  for(const lock of [[-15,-71,-8,-66,-10,-61],[-6,-76,1,-67,0,-62],[5,-75,12,-67,9,-62],[15,-70,19,-64,16,-60]]){
   ctx.strokeStyle=glint[Math.abs(lock[0])%4];ctx.lineWidth=short?3:4.1;
   ctx.beginPath();ctx.moveTo(lock[0],lock[1]+wobble*.3);
   ctx.quadraticCurveTo(lock[2],lock[3],lock[4],lock[5]+wobble*.2);ctx.stroke();
  }
 }
 ctx.restore();
}
function drawSleepingHaigen(x,y){if(drawApprovedRestingHaigen(x,y))return;ctx.save();ctx.translate(x,y);ellipse(0,8,53,15,'#254d3977');ctx.save();ctx.translate(0,-7);ctx.rotate(-.09);ellipse(0,0,43,12,'#713e40');ellipse(36,-5,16,15,'#f3c69e');ellipse(35,-17,16,9,'#d7ae79');ctx.strokeStyle='#b88c5a';ctx.lineWidth=1;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(23+i*6,-19);ctx.lineTo(26+i*6,-13);ctx.stroke()}ctx.strokeStyle='#54483c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(41,-5,4,.1,Math.PI-.1);ctx.stroke();ellipse(-33,2,12,6,'#514b35');ctx.restore();const breath=Math.sin(time*.003)*2;ctx.fillStyle='#e9e5d3';ctx.font='bold 16px system-ui';ctx.fillText('z',54,-24+breath);ctx.font='bold 11px system-ui';ctx.fillText('z',65,-37+breath);ctx.restore()}

// V114 original pixel-art vertical slice. No third-party tiles or licensing dependency.
// Deterministic sprite canvases are generated once, then drawn nearest-neighbour on the main canvas.
let rbEnabled=true;
try{rbEnabled=localStorage.getItem('haigenV121PreviewVisualStyle')!=='classic'}catch(_){}
document.body.classList.toggle('rebirth-art',rbEnabled);resize();
function toggleRebirthArt(){
 rbEnabled=!rbEnabled;document.body.classList.toggle('rebirth-art',rbEnabled);resize();
 try{localStorage.setItem('haigenV121PreviewVisualStyle',rbEnabled?'rebirth':'classic')}catch(_){}
 $('artBtn').textContent=rbEnabled?'🎨 Classic look':'🎨 Rebirth look';
 notify(rbEnabled?'🌲 Rebirth art enabled.':'🎨 Classic art enabled.');
}
const rbSpriteCache=new Map();
function rbPixel(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function rbSprite(kind,dir,frame,coat){
 const key=[kind,dir,frame,coat||''].join(':');
 if(rbSpriteCache.has(key)){const cached=rbSpriteCache.get(key);rbSpriteCache.delete(key);rbSpriteCache.set(key,cached);return cached}
 const canvas=document.createElement('canvas');canvas.width=30;canvas.height=40;
 const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
 const p=(x,y,w,h,c)=>rbPixel(g,x,y,w,h,c);
 const dark='#28312f',edge='#333c38',shadow='#202b2b',light='#e5c594';
 const step=frame===1?-2:frame===2?2:0,side=dir==='left'||dir==='right',back=dir==='up';
 if(kind==='boy'){
  const coatColor=coat||'#40565a',coatLight=coat?'#8a9b8c':'#65777b';
  // Two independently moving boots. Feet stay grounded: no toy-like bouncing.
  p(7+step,32,7,5,shadow);p(17-step,32,7,5,shadow);
  p(8+step,32,5,2,'#7a7770');p(18-step,32,5,2,'#7a7770');
  p(8+step,25,5,8,'#49434a');p(18-step,25,5,8,'#49434a');
  if(side){p(9,24,12,5,dark)}else{p(8,24,16,5,dark);p(15,25,2,5,'#272d33')}
  // Compact tunic with dark outline and light catching shoulders.
  p(6,15,20,12,edge);p(8,16,16,9,coatColor);
  p(9,17,4,3,coatLight);p(8,24,16,2,'#27373c');
  const arm=frame===1?-2:frame===2?2:0;
  if(side){
   p(7,17+arm,4,10,'#344749');p(23,17-arm,4,10,'#344749');
   p(6,25+arm,5,3,'#d6a788');p(23,25-arm,4,3,'#d6a788');
  }else{
   p(3,17+arm,5,9,coatColor);p(24,17-arm,5,9,coatColor);
   p(4,25+arm,4,3,'#d6a788');p(24,25-arm,4,3,'#d6a788');
  }
  // Head shapes are truly direction-specific, rather than one face drifting sideways.
  if(side){
   // Built facing right. Left is mirrored at display time.
   p(10,2,13,3,'#b18a52');p(8,5,17,12,'#c79b5e');
   p(11,9,13,9,'#e7b793');p(23,12,4,4,'#e7b793');
   p(21,11,2,3,'#2e393d');p(25,15,2,2,'#b98275');
   p(8,5,5,7,'#d5ab67');p(13,3,10,4,'#e4bf77');
   p(10,16,4,5,'#b18a52');
  }else if(back){
   p(8,3,17,15,'#ac7b47');p(5,7,22,12,'#b68850');
   p(8,4,16,5,'#e4c17e');p(10,11,12,6,'#bf995c');
   p(8,14,4,5,'#c9975d');p(23,13,3,6,'#b68850');
   p(9,18,14,3,'#26343a');
  }else{
   p(8,3,17,4,'#b78b50');p(6,7,21,11,'#be9254');
   p(10,8,15,11,'#ecc19e');p(6,12,4,5,'#d9a78b');
   p(8,5,18,5,'#e2b66c');p(7,7,4,7,'#b58954');
   p(10,12,3,3,'#394547');p(21,12,3,3,'#394547');
   p(15,15,3,2,'#c59180');p(14,18,5,1,'#936d63');
   p(7,3,5,4,'#d4a45e');p(21,4,5,5,'#c59656');
  }
  // Small travel satchel with a diagonal strap, visible on back and side.
  if(back){p(9,17,3,9,'#b69461');p(16,20,9,7,'#765b42')}
  else if(side){p(9,21,6,6,'#765a41');p(11,18,3,6,'#bd9a63')}
 }else if(kind==='rabbit'){
  // Natural cream rabbit, distinct back/side/front views, independently animated paws.
  p(9,30,7,3,'#8a8374');p(19,30,6,3,'#8a8374');
  p(7,21,19,11,'#9b9487');p(10,19,15,11,'#d3cbb9');
  if(side){
   p(9,3,5,17,'#918b81');p(18,1,5,18,'#a29a8d');
   p(11,5,2,11,'#c8918f');p(20,4,2,12,'#c8918f');
   p(10,15,17,13,'#d3cbb9');p(22,21,6,4,'#ede2d0');
   p(22,18,2,3,'#3b3a37');p(27,22,2,2,'#ab797a');
   p(7,26,5,6,'#f1e7d6');
  }else{
   p(8,2,6,18,'#958b7f');p(19,2,6,18,'#a49a8e');
   if(!back){p(10,5,2,12,'#d79f9b');p(21,5,2,12,'#d79f9b')}
   p(8,16,18,14,'#d8cbbc');
   if(!back){p(12,21,2,3,'#393d38');p(21,21,2,3,'#393d38');p(17,26,3,2,'#c9898e')}
   else p(13,20,10,7,'#b9ac99');
  }
 }else if(kind==='fox'){
  // Fox has long sloping muzzle and large tail; no rounded plush-toy anatomy.
  p(4,24,10,9,'#9a5837');p(20,24,7,9,'#814a36');
  p(10,20,16,12,'#b6673d');
  if(side){
   p(3,21,12,6,'#9b5339');p(0,20,6,5,'#f0d3a3');
   p(11,11,12,13,'#b96b3e');p(18,15,10,9,'#d2864c');
   p(25,19,5,4,'#efe0b7');p(27,18,2,2,shadow);
   p(9,6,6,11,'#995436');p(18,6,6,10,'#995436');
   p(14,14,3,3,'#e8c98d');p(21,15,2,3,shadow);
  }else{
   p(8,8,7,10,'#915136');p(20,8,6,10,'#95543a');
   p(10,13,15,12,'#c37a45');p(13,21,10,7,'#f0dcad');
   if(!back){p(12,18,3,3,shadow);p(21,18,3,3,shadow);p(17,24,3,2,shadow)}
   else p(15,19,6,10,'#ad663d');
   p(24,27,5,5,'#f4dcc1');
  }
 }
 rbSpriteCache.set(key,canvas);if(rbSpriteCache.size>192)rbSpriteCache.delete(rbSpriteCache.keys().next().value);return canvas;
}

// V117 approved Haigen: source art from the family-approved character turnaround.
// The 192x288 transparent atlas uses 48x72 cells:
// Row 0 front, row 1 back, row 2 walking right, row 3 pointing (96x72)
// and sleeping (96x72). Left-facing poses mirror right-facing artwork.
const haigenApprovedAtlas=new Image();
let haigenApprovedAtlasReady=false;
let haigenApprovedWalkAtlas=null;
// V118: match the fuller, parent-approved side silhouette in every view.
// Normalize all twelve poses ONCE, retaining their 72px frame height and
// exact grounded foot baseline. No frame-by-frame width/height changes.
function buildChunkyHaigenAtlas(img){
 if(img.naturalWidth!==192||img.naturalHeight!==288)return null;
 const atlas=document.createElement('canvas');atlas.width=192;atlas.height=216;
 const g=atlas.getContext('2d',{willReadFrequently:true});
 if(!g)return null;
 g.imageSmoothingEnabled=false;
 const source=document.createElement('canvas');
 source.width=192;source.height=216;
 const sx=source.getContext('2d',{willReadFrequently:true});
 if(!sx)return null;
 sx.drawImage(img,0,0);
 for(let row=0;row<3;row++)for(let frame=0;frame<4;frame++){
  const cellX=frame*48,cellY=row*72;
  const data=sx.getImageData(cellX,cellY,48,72).data;
  let minX=48,maxX=-1,minY=72,maxY=-1;
  for(let y=0;y<72;y++)for(let x=0;x<48;x++){
   if(data[(y*48+x)*4+3]===0)continue;
   if(x<minX)minX=x;if(x>maxX)maxX=x;
   if(y<minY)minY=y;if(y>maxY)maxY=y;
  }
  if(maxX<minX)continue;
  const sourceW=maxX-minX+1,sourceH=maxY-minY+1;
  const chunkyW=42;
  g.drawImage(source,cellX+minX,cellY+minY,sourceW,sourceH,
   cellX+3,cellY+72-sourceH,chunkyW,sourceH);
 }
 return atlas;
}
haigenApprovedAtlas.decoding='async';
haigenApprovedAtlas.onload=()=>{
 haigenApprovedAtlasReady=haigenApprovedAtlas.naturalWidth===192&&haigenApprovedAtlas.naturalHeight===288;
 if(haigenApprovedAtlasReady){
  try{haigenApprovedWalkAtlas=buildChunkyHaigenAtlas(haigenApprovedAtlas)}
  catch(e){haigenApprovedWalkAtlas=null;console.warn('Haigen pose normalisation skipped',e)}
 }
};
haigenApprovedAtlas.onerror=()=>{haigenApprovedAtlasReady=false;haigenApprovedWalkAtlas=null};
haigenApprovedAtlas.src='./assets/haigen-approved-atlas.png?v=117';

// V119 Haigen animation contract: 4-facing body, 3/4 side frames, outfit,
// held item and timed action are independent, and all share a planted baseline.
let haigenVisualAction=null,haigenKnock=null;
const haigenCostumeAtlases=new Map();

// Full 16-frame replacement atlas taken from the approved V119 turnaround.
// Down, up, right and left have distinct artwork including both shoes.
// The earlier atlas stays loaded for the trusted sleeping pose and safe fallback.
const haigenMovementAtlas=new Image();
let haigenMovementReady=false;
haigenMovementAtlas.decoding='async';
haigenMovementAtlas.onload=()=>{
 haigenMovementReady=haigenMovementAtlas.naturalWidth===192&&haigenMovementAtlas.naturalHeight===288;
 haigenCostumeAtlases.clear();
};
let haigenReferenceFallbackUsed=false;
haigenMovementAtlas.onerror=()=>{
 haigenMovementReady=false;
 if(!haigenReferenceFallbackUsed){
  haigenReferenceFallbackUsed=true;
  haigenMovementAtlas.src='./assets/haigen-v119-movement-atlas.png?v=119';
 }
};
haigenMovementAtlas.src='./assets/haigen-reference-walk-atlas.webp?v=122-direction';
let haigenPreviousFacing='down',haigenTurnFrom='down',haigenTurnAt=-10000;
function startHaigenAction(kind,duration=650){
 haigenVisualAction={kind,start:performance.now(),duration};
}
function haigenActiveAction(){
 if(!haigenVisualAction)return null;
 const t=(performance.now()-haigenVisualAction.start)/haigenVisualAction.duration;
 if(t>=1){haigenVisualAction=null;return null}
 return {...haigenVisualAction,progress:Math.max(0,t)};
}
// Approved region-specific Haigen character outfits (same dimensions and animation rows).
const travelKits=['snow','beach','desert','swim','downs','fen','wasteland'];
const travelAtlases=new Map();
const travelSheet=new Image();
let travelSheetReady=false;
travelSheet.onload=()=>{
 travelSheetReady=travelSheet.naturalWidth===192&&travelSheet.naturalHeight===travelKits.length*288;
 window.__haigenTravelAtlasesReady=travelSheetReady?travelKits.length:0;
};
function getTravelAtlas(kind){
 if(travelAtlases.has(kind))return travelAtlases.get(kind);
 const i=travelKits.indexOf(kind);
 if(!travelSheetReady||i<0)return null;
 const c=document.createElement('canvas');c.width=192;c.height=288;
 const g=c.getContext('2d');if(!g)return null;
 g.imageSmoothingEnabled=false;
 g.drawImage(travelSheet,0,i*288,192,288,0,0,192,288);
 travelAtlases.set(kind,c);return c;
}
travelSheet.src='./assets/haigen-region-outfits.png?v=129';
function haigenOutfit(){
 const region=expandedRegion(state.x,state.y)?.id;
 if(region==='snow')return 'snow';
 if(region==='desert'||region==='eastDunes')return 'desert';
 if(region==='coast')return 'beach';
 if(region==='jungle'||region==='rainforest')return 'jungle';
 if(region==='fen')return 'fen';
 if(region==='wasteland')return 'wasteland';
 if(region==='downs')return 'downs';
 return 'woodland';
}
// Repaint only the cloth pixels in a cached sprite sheet. Facial features,
// approved blonde hair and original thick hoodie/three-quarter outlines remain.
// Each 48x72 cell keeps the EXACT same draw width and foot baseline.
function haigenCostumeAtlas(base,kind){
 const regional=getTravelAtlas(kind);if(regional)return regional;
 const newSheet=base===haigenMovementAtlas;
 const rows=newSheet?4:3;
 const sheetHeight=rows*72;
 const key=kind+(newSheet?':rebuilt':base===haigenApprovedWalkAtlas?':chunky':':original');
 if(haigenCostumeAtlases.has(key))return haigenCostumeAtlases.get(key);
 const c=document.createElement('canvas');c.width=192;c.height=sheetHeight;
 const g=c.getContext('2d',{willReadFrequently:true});if(!g)return base;
 g.imageSmoothingEnabled=false;
 g.drawImage(base,0,0,192,sheetHeight,0,0,192,sheetHeight);
 // The reference's third DOWN walk cell accidentally faces BACK.
 // Copy the approved forward idle pose here until that one source frame is redrawn.
 const referenceMovement=newSheet&&!haigenReferenceFallbackUsed;
 if(referenceMovement)g.drawImage(base,0,0,48,72,96,0,48,72);
 // Clean the bright edge specks from the extracted transparent atlas.
 // Restrict to silhouettes; do not erase pale trainers or golden hair highlights
 // that are surrounded by opaque pixels.
 if(newSheet){
  // The extracted reference atlas contained connected near-white JPEG-edge
  // fringe. Flood only the outside of each 48x72 frame, not internal eyes,
  // highlights, warm skin, trainers or blonde hair.
  const image=g.getImageData(0,0,192,sheetHeight),d=image.data;
  const W=192,CW=48,CH=72;
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
   const visited=new Uint8Array(CW*CH),queue=[];
   const canClear=(xx,yy)=>{
    const k=((row*CH+yy)*W+col*CW+xx)*4;
    const a=d[k+3],r=d[k],gr=d[k+1],b=d[k+2];
    if(a<80)return true;
    const delta=Math.max(r,gr,b)-Math.min(r,gr,b);
    if(yy>=61&&Math.min(r,gr,b)<243)return false;
    return delta<48&&r+gr+b>618;
   };
   const put=(x,y)=>{
    if(x<0||x>=CW||y<0||y>=CH)return;
    const k=y*CW+x;if(visited[k]||!canClear(x,y))return;
    visited[k]=1;queue.push(k);
   };
   for(let x=0;x<CW;x++){put(x,0);put(x,CH-1)}
   for(let y=0;y<CH;y++){put(0,y);put(CW-1,y)}
   for(let q=0;q<queue.length;q++){
    const i=queue[q],xx=i%CW,yy=Math.floor(i/CW);
    const k=((row*CH+yy)*W+col*CW+xx)*4;
    d[k+3]=0;
    put(xx-1,yy);put(xx+1,yy);put(xx,yy-1);put(xx,yy+1);
   }
  }
  g.putImageData(image,0,0);
 }

 const palette={
  snow:[[71,48,37],[180,93,40],[229,146,65]],
  desert:[[67,58,42],[157,130,85],[210,181,125]],
  beach:[[41,58,65],[72,120,134],[124,173,178]],
  fen:[[37,56,41],[77,108,73],[128,152,99]],
  downs:[[40,59,44],[83,113,77],[142,156,98]],
  wasteland:[[45,45,50],[87,82,82],[136,129,126]]
 };
 if(palette[kind]){
  const data=g.getImageData(0,0,192,sheetHeight);
  for(let y=0;y<sheetHeight;y++){
   const cy=y%72;if(cy<36||cy>60)continue;
   for(let x=0;x<192;x++){
    const p=(y*192+x)*4,r=data.data[p],gg=data.data[p+1],b=data.data[p+2],a=data.data[p+3];
    if(a<60)continue;
    // Recolour charcoal cloth, never warm skin or golden blonde hair.
    if(r>153||r>gg+28||gg>b+29||b<r-16)continue;
    const bright=(r+gg+b)/3;
    const colours=palette[kind],t=bright<48?0:bright<88?1:2,col=colours[t];
    for(let c0=0;c0<3;c0++)data.data[p+c0]=col[c0];
   }
  }
  g.putImageData(data,0,0);
 }
 const p=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 for(let row=0;row<rows;row++)for(let frame=0;frame<4;frame++){
  const ox=frame*48,oy=row*72,side=row>=2,walk=frame%2;
  // Full black-and-cream trainers, explicitly finished on every pose.
  const feet=side?(frame===1?[[12,67],[33,65]]:frame===3?[[13,65],[34,67]]:[[17,67],[31,67]]):
   (walk?[[12,66],[30,68]]:[[12,68],[30,68]]);
  if(!newSheet)for(const [fx,fy] of feet){
   const sx=ox+fx-5,sy=oy+66;
   p(sx,sy,11,3,'#27262c');
   p(sx-1,sy+3,13,2,'#e0d7ca');
   p(sx+1,sy-1,8,2,'#62646a');
  }
  // Region outfits are accessories on the SAME character, not a new body.
  if(kind==='snow'){
   // Substantial padded winter coat, outlined hood and cuffed sleeves.
   // Leave the centre of the hair/face untouched so Haigen stays recognisable.
   p(ox+5,oy+33,7,21,'#a4552d');p(ox+37,oy+33,7,21,'#974b2b');
   p(ox+7,oy+35,6,18,'#ec9a42');p(ox+35,oy+35,6,18,'#d47936');
   p(ox+11,oy+40,27,17,'#dc8238');p(ox+13,oy+42,23,12,'#ed9e4d');
   p(ox+13,oy+54,24,3,'#674a3b');p(ox+14,oy+44,2,13,'#855735');
   // Insulated boots sit on the already shared shoe baseline.
   p(ox+10,oy+62,12,4,'#51433a');p(ox+28,oy+62,12,4,'#51433a');
   // Orange hood curves around his blonde hair in every facing direction.
   p(ox+7,oy+18,5,18,'#a85730');p(ox+38,oy+18,5,18,'#934824');
   p(ox+9,oy+14,4,15,'#e58d37');p(ox+36,oy+14,4,15,'#d0782c');
   p(ox+11,oy+10,7,5,'#ba672f');p(ox+31,oy+10,7,5,'#b4612e');
   p(ox+13,oy+13,3,13,'#f0ba78');p(ox+33,oy+13,3,13,'#f0ba78');
   if(row===1){p(ox+10,oy+17,29,9,'#c36e2f');p(ox+13,oy+21,22,3,'#f0aa61')}
   // A glimpse of dark fur lining protects the cheeks and neck.
   else{p(ox+12,oy+29,4,4,'#4b403e');p(ox+34,oy+29,4,4,'#4b403e')}
  }else if(kind==='desert'){
   p(ox+11,oy+36,27,5,'#cfb27f');p(ox+10,oy+41,6,8,'#85724f');
   p(ox+33,oy+41,6,8,'#85724f');p(ox+13,oy+13,23,4,'#cfba88');
   if(row!==1)p(ox+11,oy+29,10,3,'#ead1a0');
  }else if(kind==='beach'){
   p(ox+10,oy+45,28,4,'#4c858d');p(ox+13,oy+54,21,4,'#2b5363');
   p(ox+11,oy+58,11,3,'#323b45');p(ox+28,oy+58,10,3,'#323b45');
  }else if(kind==='fen'){p(ox+13,oy+36,24,3,'#8d9671')}
  else if(kind==='wasteland'){p(ox+9,oy+40,30,3,'#a29481')}
 }
 // V122: build an actual LEFT animation row, once per costume.
 // The imported reference has TWO right-facing side rows. Runtime mirroring
 // wasn't robust enough, so bake the missing direction into the cached atlas.
 if(newSheet){
  const right=document.createElement('canvas');right.width=192;right.height=72;
  const rg=right.getContext('2d');rg.imageSmoothingEnabled=false;
  rg.drawImage(c,0,144,192,72,0,0,192,72);
  g.clearRect(0,216,192,72);
  for(let f=0;f<4;f++){
   g.save();g.translate((f+1)*48,216);g.scale(-1,1);
   g.drawImage(right,f*48,0,48,72,0,0,48,72);
   g.restore();
  }
 }
 haigenCostumeAtlases.set(key,c);return c;
}
function haigenSpriteStatus(){
 const action=haigenActiveAction();
 const knock=haigenKnock&&haigenKnock.remaining>0?haigenKnock:null;
 const useHands=action&&['eat','medicine','cook'].includes(action.kind);
 let equip=useHands?'':state.equipped==='hands'?'':state.equipped;
 if(state.autonomy&&!homeInside&&!useHands){
  const kind=action?.kind;
  const actionTool={axe:'axe',pickaxe:'pickaxe',shovel:'shovel',torch:'torch',
   cast:'rod',reel:'rod',land:'rod',net:'net',catch:'net',release:'net',craft:'hammer'};
  if(actionTool[kind])equip=actionTool[kind];
  else if(state.autoFreeJob?.kind==='mine'&&state.tools.pickaxe)equip='pickaxe';
  else if(state.autoFreeJob?.kind==='wood'&&state.tools.axe)equip='axe';
  else if(state.autoFreeJob?.kind==='fish'&&state.fishingRod)equip='rod';
  else if(state.autoFreeJob?.kind==='net'&&state.tools.net)equip='net';
  else if(state.autoFreeJob?.kind==='build')equip='hammer';
 }
 return {action,knock,equip:homeInside?(state.equipped==='hands'?'':state.equipped):equip,outfit:haigenOutfit()};
}
// V120 coherent pixel props: cached 40x60 atlases with grips anchored in hands.
// Pose changes are four distinct 10-12fps phases: windup, contact, follow-through, recovery.
const haigenToolAtlases=new Map();
function haigenToolSprite(kind){
 if(haigenToolAtlases.has(kind))return haigenToolAtlases.get(kind);
 const c=document.createElement('canvas');c.width=40;c.height=60;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const p=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fill()};
 const stroke=(pts,col,width=1)=>{g.strokeStyle=col;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.stroke()};
 const dark='#242a31',metal='#81939c',metalMid='#b0bec1',metalHi='#ecdfc9';
 const wood='#795137',woodHi='#b98252',woodDark='#493528';
 // Every upright shaft has the same true grip: (20,48).
 // Keep blade/head on the OUTSIDE of the right hand, never over the face.
 if(['axe','pickaxe','shovel','torch','net','hammer'].includes(kind)){
  p(18,16,6,40,woodDark);p(19,14,4,40,wood);
  p(20,22,1,28,woodHi);p(18,49,6,3,'#99734d');
  p(18,52,6,2,woodDark);
 }
 if(kind==='axe'){
  // Outward-facing cleaver blade; pointed cheek, bright bevel, visible wooden eye.
  poly([[17,9],[24,7],[29,5],[37,4],[35,10],[35,17],[38,23],[29,22],[24,19],[17,19]],dark);
  poly([[20,10],[27,8],[36,6],[33,12],[33,18],[36,21],[28,19],[20,17]],metal);
  poly([[28,8],[35,7],[32,12],[32,18],[35,20],[29,18]],metalMid);
  p(31,10,2,8,metalHi);p(18,10,5,9,'#58686c');
  p(19,16,3,5,woodDark);
 }else if(kind==='pickaxe'){
  // Long hooked pick on both sides, contrasting socket and handle.
  poly([[2,9],[10,6],[18,7],[23,6],[31,7],[38,10],[33,13],[27,11],[23,14],[18,14],[13,11],[7,13]],dark);
  poly([[4,9],[12,8],[19,9],[22,8],[30,9],[36,10],[30,11],[24,10],[20,13],[17,12],[12,10],[8,11]],metal);
  p(14,8,15,2,metalHi);p(18,10,6,8,'#586b70');p(20,12,2,5,metalMid);
  poly([[3,10],[8,11],[5,17]],metalHi);poly([[35,10],[30,11],[35,17]],metalMid);
 }else if(kind==='shovel'){
  // Spade head with sharp point, not a grey brick above the wrist.
  poly([[14,4],[25,4],[30,12],[28,21],[20,28],[12,21],[10,12]],dark);
  poly([[16,6],[23,6],[27,13],[26,20],[20,25],[14,19],[13,13]],metal);
  poly([[17,7],[21,7],[22,20],[18,22],[15,18]],metalHi);
  p(17,24,7,3,'#536466');
 }else if(kind==='hammer'){
  poly([[5,8],[35,8],[37,13],[34,22],[6,22],[3,16]],dark);
  p(7,10,27,10,metal);p(9,10,22,3,metalHi);
  p(5,14,5,7,'#617176');p(31,13,5,7,'#53646a');
  p(17,17,8,8,woodDark);
 }else if(kind==='torch'){
  p(14,15,12,15,dark);p(16,16,8,12,'#a66b39');p(18,16,4,12,'#d59756');
  poly([[20,0],[27,9],[26,15],[20,20],[13,14],[15,7]],'#d66a2e');
  poly([[21,3],[25,10],[22,17],[17,14],[18,8]],'#f6b43c');
  poly([[21,7],[23,11],[20,15],[18,11]],'#fff1a3');
 }else if(kind==='net'){
  g.strokeStyle=dark;g.lineWidth=5;g.beginPath();g.ellipse(20,12,15,11,0,0,Math.PI*2);g.stroke();
  g.strokeStyle='#b5a27a';g.lineWidth=3;g.beginPath();g.ellipse(20,12,13,9,0,0,Math.PI*2);g.stroke();
  for(let k=-2;k<=2;k++){
   stroke([[10+k*4,5],[11+k*4,19]],'#b5c6b5',.8);
   stroke([[8,8+k*3],[32,8+k*3]],'#a8b5ae',.75);
  }
  p(18,21,4,5,'#806349');
 }else if(kind==='rod'){
  // Curved rod extends outward, with visible reel and line/bobber.
  stroke([[18,55],[18,43],[22,29],[29,13],[35,5]],dark,4);
  stroke([[18,54],[19,42],[23,29],[30,13],[35,5]],woodHi,2);
  p(12,40,13,12,dark);p(14,42,9,8,'#9aaeb4');p(16,43,5,5,'#e4dbbf');
  stroke([[35,6],[38,19],[37,40]],'#c9d1c7',.85);
  p(34,39,6,6,'#d15948');p(35,38,4,2,metalHi);
 }else if(kind==='frog'){
  p(9,21,23,16,dark);p(11,20,20,13,'#5a9c4c');
  p(13,16,8,7,'#74b960');p(24,16,8,7,'#75b35b');
  p(16,18,3,3,metalHi);p(27,18,3,3,metalHi);
  p(18,19,1,2,dark);p(28,19,1,2,dark);
  p(11,31,7,5,'#448143');p(25,31,10,5,'#448143');
 }
 haigenToolAtlases.set(kind,c);return c;
}

function haigenDrawPixelTool(kind,dir,frame,action,scale,left,top){
 if(!kind)return;
 const key=action?.kind||'',progress=Math.min(1,Math.max(0,action?.progress||0));
 const isTool=['axe','shovel','pickaxe','torch','rod','net','hammer'].includes(kind);
 const working=key===kind||(kind==='hammer'&&key==='craft')||
  (kind==='rod'&&['cast','reel','land'].includes(key))||
  (kind==='net'&&['catch','release'].includes(key));
 const dirName=dir==='left'?'left':dir==='right'?'right':dir==='up'?'up':'down';
 const phase=Math.min(3,Math.floor(progress*4));
 ctx.save();ctx.imageSmoothingEnabled=false;
 // Base local coords: Haigen's fixed 48x72 sprite; left mirrors the entire grip.
 if(dirName==='left'){ctx.translate(left+48*scale,top);ctx.scale(-scale,scale)}
 else{ctx.translate(left,top);ctx.scale(scale,scale)}
 const p=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
 const outfit=haigenOutfit();
 // The green cold-weather coat uses the downs/fen atlas, not only the snow atlas.
 const gloved=['snow','downs','fen','wasteland'].includes(outfit);
 const skin=gloved?'#45434a':'#e7b78e',skinShadow=gloved?'#292b32':'#ae7b60';
 const sleeve=outfit==='snow'?'#a4552d':outfit==='downs'||outfit==='fen'?'#506b59':outfit==='wasteland'?'#666369':'#35313c';
 // Keep the winter coat's cream fur cuff between the orange sleeve and dark glove.
 const cuff=outfit==='snow'?'#e5d8c3':gloved?'#343b3a':'#56505b';
 const shoulder=dirName==='up'?[19,41]:dirName==='down'?[35,42]:[33,43];
 const hand=dirName==='up'?[21,49]:dirName==='down'?[38,48]:[36,48];
 // Wrist moves through a planted, four-phase animation. No floating fist.
 const wristShift=working?[[0,0],[-2,-9],[4,3],[0,1]][phase]:[0,0];
 const wristX=hand[0]+wristShift[0],wristY=hand[1]+wristShift[1];
 if(['eat','medicine','cook'].includes(key)){
  const rise=Math.sin(progress*Math.PI)*14,hy=hand[1]-rise;
  p(shoulder[0]-2,shoulder[1]-2,5,7,sleeve);
  p(hand[0]-3,hy-2,7,5,cuff);p(hand[0]-2,hy-1,5,5,skin);
  if(key==='eat'){p(hand[0]-2,hy-11,9,7,'#ab7c47');p(hand[0],hy-10,5,3,'#e5bb79')}
  if(key==='medicine'){p(hand[0],hy-13,6,12,'#628e82');p(hand[0]+1,hy-11,3,7,'#a9d2b9')}
  if(key==='cook'){p(hand[0],hy-24,3,23,'#846345');p(hand[0]-5,hy-28,13,5,'#bbc3b7')}
  ctx.restore();return;
 }
 if(kind==='frog'){
  ctx.drawImage(haigenToolSprite('frog'),17,19,25,32);
  p(36,47,5,5,cuff);p(37,48,4,4,skin);
  ctx.restore();return;
 }
 if(!isTool){ctx.restore();return}
 // Degrees in local, right-facing coordinates. Tool heads point OUT from the
 // body in idle, then sweep from windup to contact and recover.
 const motions={
  axe:[.45,-.72,1.38,.43],
  pickaxe:[.32,-.87,1.43,.31],
  shovel:[.43,-.29,1.16,.42],
  torch:[.20,.25,.65,.20],
  rod:[.45,-.55,1.15,.45],
  net:[.46,-.65,1.30,.44],
  hammer:[.42,-.76,1.37,.43]
 };
 const poses=motions[kind],ease=t=>t*t*(3-2*t);
 // Three continuous segments with smooth interpolation: raise, strike, settle.
 let angle=poses[0];
 if(working){
  const u=progress*3,i=Math.min(2,Math.floor(u));
  angle=poses[i]+(poses[i+1]-poses[i])*ease(Math.min(1,u-i));
 }
 if(dirName==='up')angle+=.10;
 if(dirName==='down')angle-=.06;
 const gripX=wristX,gripY=wristY;
 const toolScale=kind==='rod'?.71:kind==='net'?.69:kind==='torch'?.68:.70;
 const bob=!working&&frame%2?-.6:0;
 ctx.save();
 ctx.translate(gripX,gripY+bob);
 ctx.rotate(angle);ctx.scale(toolScale,toolScale);
 // Origin is the actual wooden grip at source pixel (20,48), not image centre.
 ctx.drawImage(haigenToolSprite(kind),-20,-48,40,60);
 ctx.restore();
 // A few small pixels connect sleeve -> real grip. NO 12x10 cube hand.
 p(shoulder[0]-2,shoulder[1]-2,5,6,sleeve);
 p(Math.round((shoulder[0]+gripX)/2)-2,Math.round((shoulder[1]+gripY)/2)-2,5,5,sleeve);
 p(gripX-3,gripY-3,6,6,cuff);
 p(gripX-2,gripY-2,4,4,skin);
 p(gripX+1,gripY+1,1,1,skinShadow);
 // Only a subtle assisting fist on heavy-tool impact.
 if(working&&phase===2&&['axe','pickaxe','shovel','hammer'].includes(kind)){
  p(gripX-8,gripY-9,5,5,sleeve);
  p(gripX-6,gripY-8,4,4,skin);
 }
 // Flecks appear only at the impact phase, never while holding still.
 if(working&&phase===2&&['axe','pickaxe','shovel','hammer'].includes(kind)){
  const dust=kind==='axe'?'#c4a16c':kind==='pickaxe'?'#aebdb6':'#b9ac88';
  for(let i=0;i<3;i++)p(gripX+15+i*4,gripY-4-(i%2)*5,2,2,dust);
 }
 // Diagnostic snapshot allows browser assertions for every equipped item.
 window.__haigenToolProbe={kind,dir:dirName,working,phase,angle,
  grip:[gripX,gripY],handSize:[4,4],pivot:[20,48],toolScale};
 ctx.restore();
}

// Approved level-one artwork: four independently drawn directions, idle plus three walk poses.
const haigenApprovedSheets=new Map();
// Clothing selection is independent of house tier; level one is the default for old saves.
window.__setHaigenClothingLevel=function(level){state.clothingLevel=Math.max(1,Math.min(4,Math.floor(Number(level)||1)));save();return state.clothingLevel;};
function haigenSheet(name){
 if(!haigenApprovedSheets.has(name)){const img=new Image();img.src='./'+name+'.png';haigenApprovedSheets.set(name,img);}
 return haigenApprovedSheets.get(name);
}
const gatheringArt=new Image();gatheringArt.src='./haigen_inca_crouching.png';
const gatheringUntil=[0,0],gatheringFrames=new Map();
function gatheringPose(inca=false){gatheringUntil[inca?1:0]=performance.now()+550;}
function drawGathering(x,y,dir,inca,h){
 const row=inca?1:0,col=({down:0,left:1,right:2,up:3})[dir]??0;
 if(performance.now()>gatheringUntil[row]||!gatheringArt.naturalWidth)return false;
 const key=row*4+col;
 if(!gatheringFrames.has(key)){
 const w=Math.floor(gatheringArt.naturalWidth/4),hh=Math.floor(gatheringArt.naturalHeight/2),c=document.createElement('canvas');c.width=w;c.height=hh;const g=c.getContext('2d');g.drawImage(gatheringArt,col*w,row*hh,w,hh,0,0,w,hh);
 const d=g.getImageData(0,0,w,hh).data;let l=w,r=0,t=hh,b=0;for(let j=0;j<hh;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>128){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j);}
 if(r<=l||b<=t)return false;gatheringFrames.set(key,{c,l,t,w:r-l+1,h:b-t+1});
 }
 const f=gatheringFrames.get(key),dh=h*.72,dw=dh*f.w/f.h;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(f.c,f.l,f.t,f.w,f.h,x-dw/2,y-dh,dw,dh);ctx.restore();return true;
}
function drawHaigenLevelOne(x,y,actor,status,deepWater){
 if(deepWater)return false;
 const motion=actor||playerMotion,dir=motion.dir||'down',row=({down:0,left:1,right:2,up:3})[dir]??0;
 if(!motion.moving&&drawGathering(x,y+7,dir,false,120))return true;
 let frame=motion.moving?1+Math.floor((motion.anim||0)/150)%3:0;
 const tool=({rod:'fishing_rod',axe:'axe',pickaxe:'pickaxe',shovel:'shovel',torch:'torch',net:'net',spear:'spear',slingshot:'slingshot'})[status.equip];
 const actions={axe:'axe_chop',pickaxe:'pickaxe_mine',shovel:'shovel_dig_v2',cast:'fishing_cast',reel:'fishing_cast',land:'fishing_cast',net:'net_swing',catch:'net_swing',spear:'spear_attack',slingshot:'slingshot_fire'};
 const outfits={snow:'snow',desert:'desert',beach:'beach',jungle:'jungle'};
 const clothingLevel=Math.max(1,Math.min(4,Math.floor(Number(state.clothingLevel)||1)));
 let name=({2:'haigen_level_02_sprite_sheet',3:'haigen_level_03_sprite_sheet',4:'haigen_level_05_sprite_sheet'})[clothingLevel]||'haigen_green_eyes';
 if(outfits[status.outfit])name='haigen_'+outfits[status.outfit]+'_gear_sprite_sheet';
 const baseName=name,baseFrame=frame;
 if(status.knock){name='haigen_level_01_damage_final';frame=Math.min(3,1+Math.floor((performance.now()-status.knock.started)/85));}
 else if(status.action){const action=actions[status.action.kind];if(action){name='haigen_level_01_'+action;frame=Math.max(0,Math.min(3,Math.floor((status.action.progress||0)*4)));}}
 else if(status.equip){if(tool)name='haigen_level_01_'+tool+'_walk_idle';}
 
 let img=haigenSheet(name);
 if((!img.complete||!img.naturalWidth)&&name!==baseName){name=baseName;frame=baseFrame;img=haigenSheet(name);}
 if(!img.complete||!img.naturalWidth)return false;
 const wide=img.naturalWidth/img.naturalHeight>1.4;
 const cell=img.naturalHeight/4,offset=(img.naturalWidth-cell*4)/2;
 const sx=Math.round(offset+frame*cell),sy=Math.round(row*cell),sw=Math.round(offset+(frame+1)*cell)-sx,sh=Math.round((row+1)*cell)-sy;
 // Cache transparent cells; remove only near-black pixels connected to the cell boundary.
 const key=name+':'+row+':'+frame;
 if(!haigenApprovedSheets.has(key)){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=Math.min(160,Math.round(cell));
  const g=canvas.getContext('2d',{willReadFrequently:true});if(!g)return false;
  g.imageSmoothingEnabled=false;
  g.drawImage(img,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
  if(wide&&(name==='haigen_basic_sprite_sheet'||name==='haigen_level_02_sprite_sheet')){
   const w=canvas.width,h=canvas.height,p=g.getImageData(0,0,w,h),d=p.data,seen=new Uint8Array(w*h),queue=[];
   const add=(i)=>{if(seen[i])return;seen[i]=1;const j=i*4;if(d[j]<25&&d[j+1]<25&&d[j+2]<25){d[j+3]=0;queue.push(i);}};
   for(let i=0;i<w;i++){add(i);add((h-1)*w+i);}for(let i=0;i<h;i++){add(i*w);add(i*w+w-1);}
   for(let k=0;k<queue.length;k++){const i=queue[k];if(i%w)add(i-1);if(i%w<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}
   g.putImageData(p,0,0);
  }
  const pixels=g.getImageData(0,0,canvas.width,canvas.height).data;
  let bottom=-1;outer:for(let yy=canvas.height-1;yy>=0;yy--)for(let xx=0;xx<canvas.width;xx++)if(pixels[(yy*canvas.width+xx)*4+3]>128){bottom=yy;break outer;}
  canvas.footOffset=bottom>=0?canvas.height-1-bottom:0;
  haigenApprovedSheets.set(key,canvas);
  let count=0;for(const value of haigenApprovedSheets.values())if(value instanceof HTMLCanvasElement)count++;
  if(count>96)for(const [oldKey,value] of haigenApprovedSheets){if(value instanceof HTMLCanvasElement&&oldKey!==key){haigenApprovedSheets.delete(oldKey);break;}}
 }
 const sprite=haigenApprovedSheets.get(key),w=120,h=120;
 ctx.save();ctx.imageSmoothingEnabled=false;nordicContactShadow(x+1,y+7,20,6);
 ctx.drawImage(sprite,Math.round(x-w/2),Math.round(y-h+7+(sprite.footOffset||0)*h/sprite.height),w,h);ctx.restore();
 window.__haigenSpriteProbe={dir,row,frame,mirrored:false,bakedLeft:false,source:name};
 return true;
}
function drawApprovedHaigen(x,y,actor,deepWater=false){
 const status=haigenSpriteStatus();
 if(drawHaigenLevelOne(x,y,actor,status,deepWater))return true;
 if(!haigenApprovedAtlasReady&&!haigenMovementReady)return false;
 const newSheet=haigenMovementReady;
 const base=newSheet?haigenMovementAtlas:haigenApprovedWalkAtlas||haigenApprovedAtlas;
 const spriteAtlas=haigenCostumeAtlas(base,deepWater?'swim':status.outfit); // Use the approved swimming sprite; legacy drawn-on snorkel overlay stays removed.
 const motion=actor||playerMotion,dir=motion.dir||'down',moving=!!motion.moving;
 const frame=status.knock?1+Math.floor((performance.now()-status.knock.started)/85)%2: moving?Math.floor((motion.anim||0)/150)%4:0;
 // Very short three-quarter turn-in frames, only when crossing an axis.
 if(actor!==trollRoomPlayer&&dir!==haigenPreviousFacing){
  haigenTurnFrom=haigenPreviousFacing;
  haigenPreviousFacing=dir;haigenTurnAt=performance.now();
 }
 const transition=actor!==trollRoomPlayer&&performance.now()-haigenTurnAt<94&&moving;
 const oldSide=haigenTurnFrom==='left'||haigenTurnFrom==='right';
 const newVertical=dir==='up'||dir==='down';
 const displayDir=newSheet&&transition&&oldSide&&newVertical?haigenTurnFrom:dir;
 // The V121 reference and legacy V119 fallback have opposite left/right row ordering.
 const referenceMovement=newSheet&&!haigenReferenceFallbackUsed;
 // Inspecting the actual approved sheet proves left art was never supplied.
  // Actual source atlas: both side rows face RIGHT, so LEFT must mirror row 2.
 // V122: independent, complete atlas directions. No render-time mirroring.
 const row=displayDir==='up'?1:displayDir==='left'?3:displayDir==='right'?2:0;
 // Match Haigen's original on-screen stature (not the shrunken V121 view).
  // Keep the same foot baseline and let the wrist-mounted props inherit scale.
  const scale=1.67,w=48*scale,h=72*scale;
 const left=Math.round(x-w/2),top=Math.round(y-h+7);
 ctx.save();ctx.imageSmoothingEnabled=false;
 nordicContactShadow(x+1,y+7,20,6);
 // Keep 3/4 right/left artwork, complete feet, and constant 48x72 sprite box.
 if(displayDir==='up'&&status.equip)haigenDrawPixelTool(status.equip,displayDir,frame,status.action,scale,left,top);
 // Draw from the baked left/right row with an identical foot baseline.
 // Keep approved art but let Haigen dip into the spade's strike.
 const bend=status.action?.kind==='shovel'?Math.sin(status.action.progress*Math.PI)*5:0;
 ctx.drawImage(spriteAtlas,frame*48,row*72,48,72,left,top+bend,w,h-bend);
 window.__haigenSpriteProbe={dir:displayDir,row,mirrored:false,bakedLeft:true,scale,frame};
 // Exact-pixel check of all four LEFT frames against mirrored RIGHT frames.
 window.__haigenAtlasQA=()=>{
  if(!haigenMovementReady)return {ready:false};
  const atlas=haigenCostumeAtlas(haigenMovementAtlas,haigenOutfit());
  const g=atlas.getContext('2d',{willReadFrequently:true});
  const pixels=g.getImageData(0,0,192,288).data;
  let mismatches=0;
  for(let f=0;f<4;f++)for(let y=0;y<72;y++)for(let x=0;x<48;x++){
   const l=((216+y)*192+f*48+x)*4;
   const r=((144+y)*192+f*48+47-x)*4;
   for(let c=0;c<4;c++)if(pixels[l+c]!==pixels[r+c])mismatches++;
  }
  return {ready:true,frames:4,bakedLeftMatchesRightMirror:mismatches===0,mismatches};
 };
 if(displayDir!=='up'&&status.equip)haigenDrawPixelTool(status.equip,displayDir,frame,status.action,scale,left,top);
 if(!status.equip&&status.action&&['eat','medicine','cook'].includes(status.action.kind))
  haigenDrawPixelTool('hands',displayDir,frame,status.action,scale,left,top);
 // Swimming visuals come exclusively from the approved swim sprite atlas.
 if(status.knock){
  ctx.fillStyle='#fff4ad';
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3+(performance.now()-status.knock.started)*.016;
   const sx=x+Math.cos(a)*25,sy=top+12+Math.sin(a)*11;
   ctx.fillRect(sx,sy,5,5);
  }
 }
 ctx.restore();return true;
}
const haigenSleepFinal=new Image();
haigenSleepFinal.src='./haigen_sleep_final.png?v=b6e2b147';
function drawApprovedRestingHaigen(x,y){
 if(!haigenSleepFinal.complete||!haigenSleepFinal.naturalWidth)return false;
 const w=126,h=w*haigenSleepFinal.naturalHeight/haigenSleepFinal.naturalWidth;
 const breath=1+0.012*Math.sin(time*.003);
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.translate(x,y+7-h/2);ctx.rotate(.10);ctx.drawImage(haigenSleepFinal,-w/2,-h*breath/2,w,h*breath);
 ctx.restore();return true;
}

function rbDrawActor(x,y,type,actor,deepWater){
 if(type==='boy'&&drawApprovedHaigen(x,y,actor,deepWater))return;
 const moving=!!(actor||playerMotion).moving,motion=actor||playerMotion;
 const dir=motion.dir||'down',frame=moving?1+Math.floor((motion.anim||0)/150)%2:0;
 const coat=type==='boy'?(regionWardrobe[expandedRegion(state.x,state.y)?.id]||null):null;
 const sprite=rbSprite(type,dir,frame,coat);
 const scale=type==='boy'?2.15:type==='rabbit'?1.9:2.15;
 const sx=Math.round(x-sprite.width*scale*.5),sy=Math.round(y-sprite.height*scale+6);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(x+2,y+7,type==='boy'?20:21,6,'#203b3370');
 if(dir==='left'){ctx.translate(sx+sprite.width*scale,0);ctx.scale(-1,1);ctx.drawImage(sprite,0,sy,sprite.width*scale,sprite.height*scale)}
 else ctx.drawImage(sprite,sx,sy,sprite.width*scale,sprite.height*scale);
 if(deepWater&&type==='boy'){ellipse(x,y-47,5,3,'#c3e0d6')}
 ctx.restore();
}


// Fox-only asset-loading placeholder: never expose the old generic companion sprite.
function drawSkolliLockedFallback(px,py,actor){
 const dir=actor?.dir||'right',flip=dir==='left'?-1:1,bob=actor?.moving?Math.sin((actor.anim||0)*.012)*3:0;
 ctx.save();ctx.translate(px,py-bob);ctx.scale(flip,1);
 ellipse(0,3,29,7,'#1b312c70');
 ctx.fillStyle='#8d6845';ctx.beginPath();ctx.moveTo(-19,-29);ctx.quadraticCurveTo(-69,-55,-62,-4);ctx.quadraticCurveTo(-53,7,-25,-17);ctx.fill();
 ctx.fillStyle='#c4a071';ctx.beginPath();ctx.moveTo(-62,-4);ctx.quadraticCurveTo(-46,0,-38,-18);ctx.lineTo(-47,-17);ctx.fill();
 ellipse(1,-28,35,24,'#996a42');ellipse(18,-28,19,18,'#be875b');
 ctx.fillStyle='#dfb788';ctx.beginPath();ctx.moveTo(2,-33);ctx.lineTo(28,-44);ctx.lineTo(35,-28);ctx.lineTo(8,-20);ctx.fill();
 ctx.fillStyle='#8b6246';ctx.beginPath();ctx.moveTo(4,-42);ctx.lineTo(-1,-83);ctx.lineTo(20,-58);ctx.lineTo(27,-78);ctx.lineTo(40,-44);ctx.fill();
 ctx.fillStyle='#d2ad83';ctx.beginPath();ctx.moveTo(8,-59);ctx.lineTo(5,-72);ctx.lineTo(16,-58);ctx.moveTo(27,-59);ctx.lineTo(29,-68);ctx.lineTo(37,-51);ctx.fill();
 ctx.fillStyle='#e9d4aa';ctx.beginPath();ctx.moveTo(12,-33);ctx.lineTo(45,-31);ctx.lineTo(35,-19);ctx.lineTo(24,-20);ctx.fill();
 ellipse(19,-50,3,4,'#282a27');ellipse(35,-26,4,3,'#282a27');
 ctx.strokeStyle='#3a3b32';ctx.lineWidth=3;
 for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(-19+i*13,-15);ctx.lineTo(-21+i*13,0);ctx.stroke();}
 ctx.restore();
}
function character(x,y,type,actor,deepWater=false){
 if(type==='boy'&&!actor&&!deepWater&&!playerMotion.moving&&haigenLeisure?.seated&&dist(state,haigenLeisure.goal)<24&&drawSiblingLeisure(x,y,0,haigenLeisure,110))return;
 if(type==='fox'){if(drawApprovedSkolli(x,y,actor))return;drawSkolliLockedFallback(x,y,actor);return}
 if(type==='rabbit'&&drawIllustratedCompanion(x,y,type,actor))return;
 // Original companion renderer remains as a fallback if the sprite asset fails.
 // Preserve Dylan and Skölli's original detailed ears, faces, tail and movement.
 // V120's 30x40 Rebirth placeholders turned them into featureless rectangles.
 // Route only Haigen through the V121 replacement atlas until companion art is approved.
 if(rbEnabled&&type==='boy'){rbDrawActor(x,y,type,actor,deepWater);return}
 const motion=actor||playerMotion,dir=motion.dir||'down',moving=!!motion.moving,phase=motion.anim||0;
 const gait=moving?Math.sin(phase*(type==='rabbit'?.018:type==='fox'?.014:.012)):0;
 const hop=moving?(type==='rabbit'?Math.abs(gait)*8:type==='fox'?Math.abs(gait)*3:Math.abs(gait)*2):0;
 ctx.save();ctx.translate(x,y-hop);
 if(actor&&actor.mode==='pouncing')ctx.translate(0,-Math.sin(Math.max(0,Math.min(1,1-actor.t/650))*Math.PI)*22);
 if(actor&&actor.mode==='resting')ctx.scale(1,.86);
 ellipse(2,12+hop,type==='boy'?23:18,9,'#173b2e77');
 const side=dir==='left'||dir==='right',back=dir==='up';
 if(side&&dir==='left')ctx.scale(-1,1);
 if(type==='boy'){
  // Painterly miniature based on the approved 5-view character sheet.
  const step=moving?gait*3.6:0;
  // Calves, socks and high-top trainers with curved silhouettes.
  for(const sign of [-1,1]){
   const px=sign*10+step*sign;
   ellipse(px,3,5.4,12,'#e9b38e');
   ctx.fillStyle='#252329';ctx.fillRect(px-5,2,10,7);
   ellipse(px,10,9,8,'#29272e');ellipse(px+sign*2,14,10,3,'#eee3d1');
   ctx.strokeStyle='#c3b4a0';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(px-3,8);ctx.lineTo(px+3,8);ctx.moveTo(px-3,11);ctx.lineTo(px+3,11);ctx.stroke();
  }
  // Soft shorts rather than blocky squares.
  ctx.fillStyle='#37333a';ctx.beginPath();ctx.moveTo(-16,-19);
  ctx.quadraticCurveTo(0,-23,16,-19);ctx.lineTo(15,4);ctx.lineTo(2,4);
  ctx.lineTo(0,-8);ctx.lineTo(-2,4);ctx.lineTo(-15,4);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#655a5c';ctx.lineWidth=1;ctx.beginPath();
  ctx.moveTo(-13,0);ctx.lineTo(-4,0);ctx.moveTo(5,0);ctx.lineTo(13,0);ctx.stroke();
  // Sleeves taper into little hands; no rectangular arms.
  for(const sign of [-1,1]){
   ctx.save();ctx.translate(sign*18,-27+step*.22);ctx.rotate(sign*(.1+step*.007));
   ellipse(sign*2,0,8,19,'#302e35');ellipse(sign*3,15,5.4,6,'#f0bf9e');
   ctx.strokeStyle='#514a52';ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(-6,10);ctx.lineTo(7,10);ctx.stroke();ctx.restore();
  }
  // Region-aware travel clothing; the original charcoal outfit remains in the woodland.
  const travelRegion=expandedRegion(state.x,state.y);
  const travelCoat=travelRegion?regionWardrobe[travelRegion.id]:'#343138';
  // Rounded hoodie with folds and gathered waist.
  ctx.fillStyle=travelCoat;ctx.beginPath();ctx.moveTo(-14,-42);
  ctx.quadraticCurveTo(-23,-37,-19,-24);ctx.lineTo(-18,-12);
  ctx.quadraticCurveTo(0,-9,18,-12);ctx.lineTo(19,-24);
  ctx.quadraticCurveTo(23,-37,14,-42);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#514b55';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(-15,-16);ctx.quadraticCurveTo(0,-12,15,-16);ctx.stroke();
  if(back){
   ctx.fillStyle='#25242b';ctx.beginPath();ctx.moveTo(-17,-40);
   ctx.quadraticCurveTo(0,-51,17,-40);ctx.quadraticCurveTo(11,-28,0,-27);
   ctx.quadraticCurveTo(-11,-28,-17,-40);ctx.fill();
   ctx.strokeStyle='#55515a';ctx.lineWidth=1.3;ctx.beginPath();
   ctx.moveTo(-13,-38);ctx.quadraticCurveTo(0,-32,13,-38);ctx.stroke();
  }else{
   ctx.fillStyle='#242229';ctx.beginPath();ctx.moveTo(-15,-39);
   ctx.quadraticCurveTo(0,-47,15,-39);ctx.quadraticCurveTo(8,-30,0,-30);
   ctx.quadraticCurveTo(-8,-30,-15,-39);ctx.fill();
   ctx.strokeStyle='#a59b92';ctx.lineWidth=1.3;
   ctx.beginPath();ctx.moveTo(-5,-35);ctx.lineTo(-6,-24);
   ctx.moveTo(5,-35);ctx.lineTo(6,-24);ctx.stroke();
   ctx.strokeStyle='#58515b';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.moveTo(-10,-20);ctx.quadraticCurveTo(0,-18,10,-20);ctx.stroke();
  }
  // Warm face with gently shaded cheeks, proportionate eyes and expressive mouth.
  ctx.fillStyle='#e9b38f';ctx.fillRect(-6,-45,12,10);
  ellipse(0,-54,19.4,22,'#f1c5a4');
  ellipse(-12,-48,6,7,'#f4d0b2');ellipse(12,-48,6,7,'#f4d0b2');
  if(side){
   ellipse(-18,-53,4,6,'#e9b190');
   ellipse(12,-51,3.7,5.1,'#fbf1e2');
   ellipse(13,-51,2.8,4.2,'#70513c');
   ellipse(14,-52,1.3,2.1,'#25262a');
   ctx.fillStyle='#f1c5a4';ctx.beginPath();ctx.moveTo(16,-49);
   ctx.quadraticCurveTo(23,-46,20,-44);ctx.lineTo(14,-43);ctx.fill();
   ctx.strokeStyle='#8c6155';ctx.lineWidth=1.5;ctx.beginPath();
   ctx.moveTo(13,-39);ctx.quadraticCurveTo(17,-37,20,-40);ctx.stroke();
  }else if(!back){
   ellipse(-19,-51,4,6,'#e9b190');ellipse(19,-51,4,6,'#e9b190');
   for(const ex of [-8,8]){
    ctx.strokeStyle='#ab8066';ctx.lineWidth=1.7;ctx.beginPath();
    ctx.moveTo(ex-4,-61);ctx.quadraticCurveTo(ex,-63,ex+4,-60);ctx.stroke();
    ellipse(ex,-54,4.1,5.6,'#fff6ed');
    ellipse(ex+.6,-53.5,2.8,4,'#79583f');
    ellipse(ex+1,-53.5,1.5,2.8,'#292b2d');
    ellipse(ex+.5,-55.6,1.1,1.3,'#fffaf1');
   }
   ellipse(-12,-46,5.8,3,'#e9a48d66');ellipse(12,-46,5.8,3,'#e9a48d66');
   ellipse(0,-48,2,2.6,'#d99b80');
   const feeling=mood();
   ctx.strokeStyle='#925c56';ctx.lineWidth=1.6;ctx.beginPath();
   if(feeling==='happy')ctx.arc(0,-41.5,4.6,.15,Math.PI-.15);
   else if(feeling==='hurt'||feeling==='hungry')ctx.arc(0,-37,3.8,Math.PI*1.14,Math.PI*1.86);
   else{ctx.moveTo(-4,-41);ctx.quadraticCurveTo(0,-38.8,4,-41)}ctx.stroke();
   if(feeling==='sleepy'){
    ctx.strokeStyle='#775b4d';ctx.lineWidth=2;
    for(const ex of [-8,8]){ctx.beginPath();ctx.moveTo(ex-4,-53);ctx.lineTo(ex+4,-53);ctx.stroke()}
   }
  }
  drawHaigenHair(dir,phase,moving);
  if(travelRegion){ctx.save();ctx.fillStyle=travelCoat;ctx.strokeStyle='#ece3cb';ctx.lineWidth=2;
   if(travelRegion.id==='snow'){ctx.beginPath();ctx.arc(0,-53,25,Math.PI*1.05,Math.PI*1.95);ctx.stroke();ctx.fillRect(-18,-32,36,7)}
   else if(travelRegion.id==='desert'){ctx.fillRect(-19,-34,38,7);ctx.fillStyle='#e6d7b4';ctx.fillRect(-18,-24,36,5)}
   else if(travelRegion.id==='fen'){ctx.fillRect(-17,-12,34,7);ctx.fillStyle='#444e3e';ctx.fillRect(-17,7,13,7);ctx.fillRect(5,7,13,7)}
   else if(travelRegion.id==='coast'){ctx.fillStyle='#f3dfae';ctx.fillRect(-18,-23,36,6)}
   else if(travelRegion.id==='wasteland'){ctx.beginPath();ctx.moveTo(-19,-37);ctx.lineTo(0,-10);ctx.lineTo(18,-37);ctx.stroke()}
   ctx.restore()}
  // Keep the selected tool visibly in Haigen's hand between swings.
  // The separate swing animation takes over during a strike.
  if(state.equipped!=='hands'&&state.tools?.[state.equipped]&&!(toolSwing&&performance.now()-toolSwing.started<toolSwing.duration)){
   const kind=state.equipped,bob=moving?Math.sin(phase*.012)*2:0;
   ctx.save();ctx.translate(side?21:back?19:22,-25+bob);ctx.rotate(side?-.15:.14);
   ctx.strokeStyle='#795233';ctx.lineWidth=5;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(2,-30);ctx.stroke();
   if(kind==='axe'){ctx.fillStyle='#b8c4c5';ctx.beginPath();ctx.moveTo(-4,-33);ctx.lineTo(-15,-40);ctx.lineTo(-16,-23);ctx.lineTo(-4,-27);ctx.closePath();ctx.fill()}
   else if(kind==='pickaxe'){ctx.strokeStyle='#aebcbd';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-17,-32);ctx.quadraticCurveTo(0,-42,18,-31);ctx.stroke()}
   else if(kind==='shovel'){ctx.fillStyle='#aebbb5';ctx.beginPath();ctx.ellipse(2,-38,9,13,0,0,Math.PI*2);ctx.fill()}
   else if(kind==='torch'){ctx.fillStyle='#ffb54b';ctx.beginPath();ctx.arc(2,-35,9+Math.sin(time*.015)*2,0,Math.PI*2);ctx.fill()}
   ctx.restore();
  }
  // No legacy snorkel overlay: the swim sprite already contains its equipment.
 }else if(type==='rabbit'){
  // Dylan: round marshmallow body, expressive ears and twitchy little nose.
  const twitch=Math.sin(time*.028+phase*.004)*1.4;
  const earFlick=Math.sin(time*.003+phase*.001)>.96?6:0;
  const nibble=actor&&(actor.mode==='nibbling'||actor.mode==='foraging');
  const squish=moving?1-Math.abs(gait)*.075:1;
  ctx.save();ctx.scale(1,squish);
  if(back){
   ellipse(0,0,10,10,'#fcf3e6');
   ellipse(-7,-7,18,18,'#c9b9a4');ellipse(9,-7,16,18,'#d8c9b4');
  }else{
   ellipse(-15,-5,13,15,'#d5c4ae');
   ellipse(0,-9,21,19,'#d6c7b4');ellipse(2,-5,13,11,'#f6e8d5');
   ellipse(-17,1,9,8,'#f6eee0');
  }
  // Profile ears overlap in depth; front/back ears sit apart.
  for(let j=0;j<2;j++){
   const sign=j===0?-1:1,ex=side?(j===0?-5:3):sign*10;
   ctx.save();ctx.translate(ex,-38);
   ctx.rotate((side?.16:sign*.13)+sign*earFlick*.015+(moving?gait*.08:0));
   ellipse(0,-7,side&&j===0?6.4:8,25,side&&j===0?'#bba993':'#c8b49c');
   if(!back)ellipse(0,-8,side?3.2:4.5,18,'#d99fa0');
   ellipse(0,-19,4,7,'#f2dfcd');ctx.restore();
  }
  // Profile needs a projecting muzzle and ONE cheek, not two frontal cheeks.
  if(back){ellipse(0,-25,17,16,'#d5c2ab')}
  else if(side){
   ellipse(-2,-25,17,16,'#e6d6bf');
   ellipse(-7,-18,12,9,'#f5e7d5');
   ellipse(10,-22,13,9,'#f3e5d4');ellipse(19,-19,10,6,'#f8ead8');
   ellipse(4,-29,4.5,5.5,'#fffaf2');ellipse(5,-29,2.7,3.5,'#312b2c');
   ellipse(5,-30,1,1,'#fff');
   ellipse(26,-19+twitch*.2,3.5,2.8,'#d98b97');
   ctx.strokeStyle='#a38c7f';ctx.lineWidth=1.1;ctx.beginPath();
   ctx.moveTo(18,-17);ctx.lineTo(32,-20);ctx.moveTo(18,-15);ctx.lineTo(32,-13);ctx.stroke();
  }else{
   ellipse(0,-25,17,16,'#e6d6bf');
   ellipse(-9,-22,9,8,'#f3e5d4');ellipse(9,-22,9,8,'#f3e5d4');
   {
    for(const eyeX of [-8,8]){ellipse(eyeX,-29,4,5,'#fff8ed');ellipse(eyeX+.6,-29,2.5,3.7,'#30302c');ellipse(eyeX,-30,1,1.4,'#fff')}
    ellipse(twitch*.3,-19,3.5,2.5,'#d98992');
    ctx.strokeStyle='#8c6b60';ctx.lineWidth=1.25;ctx.beginPath();
    ctx.moveTo(0,-17);ctx.lineTo(0,-13);ctx.moveTo(0,-13);ctx.quadraticCurveTo(-4,-10,-6,-14);
    ctx.moveTo(0,-13);ctx.quadraticCurveTo(4,-10,6,-14);ctx.stroke();
   }
   for(const sign of [-1,1]){
    ctx.strokeStyle='#aa9a87';ctx.lineWidth=.9;ctx.beginPath();
    ctx.moveTo(sign*8,-17);ctx.lineTo(sign*19,-18);ctx.moveTo(sign*8,-15);ctx.lineTo(sign*18,-12);ctx.stroke();
   }
  }
  ellipse(-13+gait*2,5,10,6,'#b7a58f');ellipse(12-gait*2,5,10,6,'#b7a58f');
  if(nibble){ellipse(5,-12+twitch,5,3,'#f9ebd8');ellipse(11,-9+twitch,3,2,'#8dab63')}
  ctx.restore();
 }else{
  // Skölli: big fox brush, cream bib, clever eyebrows and triangular fluffy cheeks.
  const wag=(moving?Math.sin(phase*.012)*9:Math.sin(time*.005)*5);
  ctx.save();
  if(back){
   ctx.save();ctx.translate(wag*.3,-3);ctx.rotate(wag*.015);
   ellipse(0,8,14,30,'#c96b36');ellipse(0,24,12,11,'#fff0d5');ctx.restore();
  }else if(side){
   ctx.save();ctx.translate(-33,-10+wag*.18);ctx.rotate(wag*.012);
   ellipse(-6,0,27,13,'#ce7038');ellipse(-25,0,12,10,'#fff0d5');ctx.restore();
  }else{
   ellipse(wag*.35,6,14,22,'#bf6633');ellipse(wag*.35,18,10,10,'#fff0d5');
  }
  ellipse(-13+gait*3,6,9,8,'#8e482f');ellipse(12-gait*3,6,9,8,'#8e482f');
  ellipse(0,-10,24,21,'#d87539');ellipse(0,-7,15,17,'#f7e5cb');
  // Soft irregular fur tips give Skölli's chest a readable furry silhouette.
  for(const sign of [-1,1]){
   poly([[sign*13,-18],[sign*26,-14],[sign*13,-9]],'#f4e5cc');
   poly([[sign*12,-6],[sign*20,2],[sign*7,1]],'#f1dfc5');
  }
  // Distinct fox profiles, no forward-facing face components on a sideways fox.
  for(const sign of [-1,1])poly([[sign*11,-18],[sign*25,-23],[sign*18,-10]],'#f5e6ce');
  if(side){
   poly([[-9,-35],[-3,-54],[5,-37]],'#b95531');
   poly([[7,-37],[16,-57],[24,-31]],'#b95531');
   poly([[11,-39],[16,-49],[20,-36]],'#edaa85');
   ellipse(6,-29,19,17,'#e98141');
   ellipse(17,-22,14,8,'#fff0d4');ellipse(29,-22,3.6,3,'#342c2b');
   ellipse(10,-32,4.8,5.4,'#fff1d5');ellipse(12,-32,2.7,3.6,'#2c3130');
   ellipse(12,-33,1.1,1.3,'#fff9e8');
   ctx.strokeStyle='#7b4930';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(7,-39);ctx.quadraticCurveTo(12,-42,16,-39);ctx.stroke();
  }else{
   for(const sign of [-1,1]){
    poly([[sign*8,-36],[sign*18,-58],[sign*24,-35]],'#b95531');
    poly([[sign*13,-38],[sign*18,-51],[sign*20,-39]],'#edaa85');
   }
   ellipse(0,-28,21,18,'#e98141');
   if(back)ellipse(0,-29,13,10,'#dc793d');
   else{
    ellipse(0,-19,15,10,'#fff0d8');
    ellipse(-10,-30,5.5,6,'#fff1df');ellipse(10,-30,5.5,6,'#fff1df');
    ellipse(-9,-29,3.2,4.2,'#2b3530');ellipse(9,-29,3.2,4.2,'#2b3530');
    ellipse(-10,-30,1.1,1.4,'#fff');ellipse(8,-30,1.1,1.4,'#fff');
    ctx.strokeStyle='#9a522f';ctx.lineWidth=2.1;ctx.beginPath();
    ctx.moveTo(-16,-40);ctx.lineTo(-6,-38);ctx.moveTo(6,-38);ctx.lineTo(16,-40);ctx.stroke();
    ellipse(0,-19,4,3,'#342e2c');
    ctx.strokeStyle='#8f5c4a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-4,-15);ctx.quadraticCurveTo(0,-11,4,-15);ctx.stroke();
   }
  }
  if(actor&&actor.mode==='sniffing'){
   const sniff=Math.sin(time*.023)*2;
   ellipse(side?29:0,side?-22+sniff:-17+sniff,side?3.6:4,3,'#43352e');
  }
  ctx.restore();
 }
 ctx.restore()
}
// Decorative woodland life uses fixed positions so existing saves and resources stay unchanged.
const campDebris=[];
for(let i=0;i<100&&campDebris.length<7;i++){
 const angle=seeded(93270+i*31)*Math.PI*2,rad=220+seeded(93271+i*23)*120;
 const x=cottage.x+Math.cos(angle)*rad,y=cottage.y+Math.sin(angle)*rad;
 if(roadDistance(x,y)<87||Math.hypot(x-firstFire.x,y-firstFire.y)<115)continue;
 if(campDebris.some(d=>Math.hypot(x-d.x,y-d.y)<65))continue;
 campDebris.push({id:campDebris.length,x,y,kind:['brush','branches','stones'][campDebris.length%3]});
}
function remainingCampDebris(){
 return state.campClearingDone?[]:campDebris.filter(d=>!state.campClearingPicked.includes(d.id));
}
function drawCampDebris(d){
 ellipse(d.x,d.y+6,22,7,'#233d2b50');
 if(d.kind==='stones'){
  poly([[d.x-21,d.y+3],[d.x-12,d.y-16],[d.x+3,d.y-17],[d.x+21,d.y+5]],'#a4a095');
  ellipse(d.x+12,d.y,8,5,'#c5b69c');
 }else if(d.kind==='branches'){
  ctx.strokeStyle='#7b5b3f';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();
  ctx.moveTo(d.x-20,d.y+8);ctx.lineTo(d.x+18,d.y-16);
  ctx.moveTo(d.x-15,d.y-13);ctx.lineTo(d.x+15,d.y+7);ctx.stroke();
 }else{
  for(const [ox,oy,r] of [[-13,0,10],[10,-4,11],[-2,-11,12]])ellipse(d.x+ox,d.y+oy,r,r*.7,'#5d7751');
 }
 ctx.fillStyle='#fff0b7';ctx.font='bold 14px system-ui';ctx.textAlign='center';
 ctx.fillText('✋',d.x,d.y-28+Math.sin(time*.003+d.id)*2);
}
function collectCampDebris(d){
 if(state.campClearingDone||state.campClearingPicked.includes(d.id))return;
 state.campClearingPicked.push(d.id);
 if(d.kind==='stones')state.stone+=2;
 else if(d.kind==='branches'){gainWood(1);state.twigs+=2}
 else{state.twigs+=2;state.leaves+=2}
 if(remainingCampDebris().length===0){
  state.campClearingDone=true;
  state.fallen=state.fallen.filter(o=>!campsiteProtected(o));
  notify('🏕️ Campsite cleared! This area will remain open for building.');
  memory('Haigen cleared his First Clearing and protected the campsite from regrowth.');
 }else notify('🏕️ Clear the Campsite: '+state.campClearingPicked.length+'/'+campDebris.length);
 save();
}
// Extend the living woodland to the west bank, keeping stable resource IDs.
for(const o of objects){if(eastWoodland(o.x,o.y)){if(o.type==='bareTree')o.type='tree';if(o.type==='specter')o.type='bush';}}
for(let i=0;i<1800;i++){
 const id=8200000+i,x=3000+seeded(id*3)*1800,y=1100+seeded(id*3+1)*3800,v=seeded(id*3+2);
 if(!eastWoodland(x,y)||easternRiverDepth(x,y)<55||islandDepth(x,y)<100||inPond(x,y,40)||roadDistance(x,y)<95||!canPlaceScenery({x,y}))continue;
 if(easternBridges.some(b=>Math.abs(y-b.y)<100&&Math.abs(x-easternRiverX(b.y))<300))continue;
 const type=v<.42?'tree':v<.65?'bush':v<.83?'mushroom':v<.94?'flower':'rock';
 objects.push({id,x,y,type,size:.8+seeded(id+5)*.4});
}
for(const a of regionalWildlife){if(a.region==='wasteland'&&eastWoodland(a.x,a.y)){const x=easternRiverX(a.y)+easternRiverWidth(a.y)+160+seeded(a.id+17)*220;a.x=a.homeX=a.targetX=x;}}
const woodlandDetails=[];for(let i=0;i<340;i++){const x=85+seeded(5500+i*3)*2830,y=85+seeded(5501+i*3)*2830;if(inPond(x,y,22)||Math.hypot(x-cottage.x,y-cottage.y)<150)continue;woodlandDetails.push({x,y,kind:['moss','moss','log','fungi','fern','stump'][i%6],seed:i})}
// Keep both harvestable scenery and decorative forest-floor objects off paths.
for(let i=objects.length-1;i>=0;i--){const o=objects[i];if(o.id!==runeGuardianId&&roadDistance(o.x,o.y)<(o.type==='tree'?110:o.type==='rock'?90:75))objects.splice(i,1)}
for(let i=woodlandDetails.length-1;i>=0;i--){const o=woodlandDetails[i];if(roadDistance(o.x,o.y)<(o.kind==='log'||o.kind==='stump'?95:72)||!canPlaceScenery(o))woodlandDetails.splice(i,1)}
const woodlandCritters=[];
const birds=[];for(let flock=0;flock<14;flock++){const cx=400+seeded(23000+flock*2)*3350,cy=400+seeded(23001+flock*2)*3350,count=flock%3===0?1:2+flock%4;for(let j=0;j<count;j++){const x=cx+(j-2)*25,y=cy+(j%2)*19;birds.push({x,y,homeX:cx,homeY:cy,flock,phase:flock*1.6+j*2.3,air:0,flightUntil:0,landAt:0,vx:0,vy:0,heading:flock*.9,peckAt:j*700})}}
// Pond residents: independent of saved game state; always return to their lake.
// Pond ecosystem. The entire lifecycle is stored in the existing save.
const ducks=Array.from({length:7},(_,i)=>{const a=i*2.399,r=.27+(i%4)*.1;return {
 x:pond.x+Math.cos(a)*pond.rx*r,y:pond.y+Math.sin(a)*pond.ry*r,
 phase:i*1.73,heading:a,air:0,flightUntil:0,flightCooldown:5000+i*1500,
 wing:0,kind:i===0||i===2||i===4?'female':'mallard',size:i===6?.85:1
}});
// V294: mini-island is reserved for the osprey family. Ducks nest on mainland shores.
const duckNestSites=[2.55,-2.38,1.98,-1.75].map(a=>lakeEdgePoint(a,.94));
function chooseDuckNestSite(family,generation){return duckNestSites[(family+generation*2)%duckNestSites.length]}
function duckLakeDestination(seed,phase,level=.67){
 const a=phase+seed*.53,r=lakeRadius(a)*level;
 const x=pond.x+Math.cos(a)*pond.rx*r,y=pond.y+Math.sin(a)*pond.ry*r;
 return onLakeIsland(x,y)?{x:lakeIsland.x+lakeIsland.rx+38,y:lakeIsland.y}:{x,y};
}
function newPondFamily(i){return {stage:'gather',elapsed:0,generation:1,eggs:0,clutch:8+i*2,
 nestX:chooseDuckNestSite(i,1).x,nestY:chooseDuckNestSite(i,1).y,twigs:0,reeds:0,
 chicks:[],hatchCount:0,parentsLeaving:false};}
if(!Array.isArray(state.pondFamilies)||state.pondFamilies.length!==2)state.pondFamilies=[newPondFamily(0),newPondFamily(1)];
for(let i=0;i<2;i++){
 const f=state.pondFamilies[i],fallback=newPondFamily(i);
 for(const k of Object.keys(fallback))if(f[k]===undefined)f[k]=fallback[k];
 if(!Array.isArray(f.chicks))f.chicks=[];
 // Migrate existing saves: evict any old duck nests from the osprey island.
 if(onLakeIsland(f.nestX,f.nestY)){
  const site=duckNestSites[i%duckNestSites.length];
  f.nestX=site.x;f.nestY=site.y;
  if(['lay','incubate','hatch'].includes(f.stage)){
   f.stage='gather';f.elapsed=0;f.eggs=0;f.hatchCount=0;f.twigs=0;f.reeds=0;
  }
 }
}
function pondPoint(x,y,limit=.73){
 const lx=(x-pond.x)/pond.rx,ly=(y-pond.y)/pond.ry,a=Math.atan2(ly,lx);
 const level=lakeLevel(x,y);
 if(level<=limit)return {x,y};
 const radius=lakeRadius(a)*limit;
 return {x:pond.x+Math.cos(a)*pond.rx*radius,y:pond.y+Math.sin(a)*pond.ry*radius};
}
function moveDuckToward(d,x,y,step,speed){
 const dx=x-d.x,dy=y-d.y,len=Math.max(1,Math.hypot(dx,dy));
 d.heading=Math.atan2(dy,dx);
 d.x+=dx/len*Math.min(len,speed*step);d.y+=dy/len*Math.min(len,speed*step);
}
// V146: A temporary wake per family follows real turns in the pond.
const duckBroodWake146=[[],[]];
function duckBroodPoint146(wake,distance,x,y,heading){
 let remaining=distance;
 for(let i=wake.length-1;i>0;i--){
  const a=wake[i],b=wake[i-1],length=Math.hypot(a.x-b.x,a.y-b.y);
  if(length<.001)continue;
  if(remaining<=length){
   const mix=remaining/length;
   return {x:a.x+(b.x-a.x)*mix,y:a.y+(b.y-a.y)*mix,
    heading:Math.atan2(a.y-b.y,a.x-b.x)};
  }
  remaining-=length;
 }
 const oldest=wake[0]||{x,y};
 return {x:oldest.x-Math.cos(heading)*remaining,
  y:oldest.y-Math.sin(heading)*remaining,heading};
}
function updateDucks(dt){
 const step=Math.min(dt,50)/1000;
 for(let familyIndex=0;familyIndex<2;familyIndex++){
  const f=state.pondFamilies[familyIndex],mum=ducks[familyIndex*2],dad=ducks[familyIndex*2+1];
  f.elapsed+=dt;
  const nest=f;
  // Nest is on sheltered shore. Ducks collect nearby reeds, leaves and twigs.
  if(f.stage==='gather'){
   if(f.elapsed>6500){f.elapsed-=6500;f.twigs=Math.min(7,f.twigs+1);f.reeds=Math.min(7,f.reeds+1)}
   const a=time*.001+familyIndex*2.5;
   const target=pondPoint(f.nestX+Math.sin(a)*75,f.nestY+Math.cos(a)*48,.94);
   moveDuckToward(mum,target.x,target.y,step,29);
   moveDuckToward(dad,mum.x+20,mum.y+12,step,23);
   mum.carry=f.twigs<7?'twig':'reed';
   if(f.twigs>=7&&f.reeds>=7){f.stage='lay';f.elapsed=0;mum.carry=null}
  }else if(f.stage==='lay'){
   moveDuckToward(mum,f.nestX,f.nestY,step,33);
   moveDuckToward(dad,pond.x+(familyIndex?-.4:.4)*pond.rx,pond.y,step,21);
   mum.carry=null;
   const count=Math.min(f.clutch,Math.floor(f.elapsed/8500));
   f.eggs=Math.max(f.eggs,count);
   if(f.eggs>=f.clutch){f.stage='incubate';f.elapsed=0}
  }else if(f.stage==='incubate'){
   moveDuckToward(mum,f.nestX,f.nestY,step,35);
   const a=time*.0004+familyIndex;
   moveDuckToward(dad,pond.x+Math.cos(a)*pond.rx*.35,pond.y+Math.sin(a)*pond.ry*.35,step,17);
   if(f.elapsed>135000){f.stage='hatch';f.elapsed=0}
  }else if(f.stage==='hatch'){
   moveDuckToward(mum,f.nestX,f.nestY,step,26);
   const count=Math.min(f.clutch,Math.floor(f.elapsed/2300));
   while(f.hatchCount<count){
    const j=f.hatchCount++,p=pondPoint(f.nestX+(j%4-2)*10,f.nestY+26+Math.floor(j/4)*9,.69);
    f.chicks.push({x:p.x,y:p.y,age:0,phase:j*1.43,sex:j%2?'female':'male'});
   }
   f.eggs=Math.max(0,f.clutch-f.hatchCount);
   if(f.hatchCount>=f.clutch){f.stage='rear';f.elapsed=0}
  }else if(f.stage==='rear'){
   // V146: ducklings follow the mother's actual wake in a relaxed single file.
   // They regroup naturally when she stops, rather than permanently swarming her.
   const rain=state.weather?.rain||0;
   const alert=Math.hypot(mum.x-state.x,mum.y-state.y)<140;
   const a=time*(rain>.55?.000055:.00012)+familyIndex*2.8;
   const centre=rain>.55
    ?pondPoint(f.nestX+(pond.x-f.nestX)*.18,f.nestY+(pond.y-f.nestY)*.18,.89)
    :duckLakeDestination(familyIndex,a,.63+.16*Math.sin(time*.000041+familyIndex));
   const oldX=mum.x,oldY=mum.y;
   // Short pauses break up the artificial perpetual procession.
   const pausePhase=(time*.001+familyIndex*14.7)%34;
   const takingBreak=pausePhase>26.5&&pausePhase<31;
   if(!takingBreak)moveDuckToward(mum,centre.x,centre.y,step,rain>.55?15:alert?26:22);
   const mumSpeed=Math.hypot(mum.x-oldX,mum.y-oldY)/Math.max(.001,step);
   mum.swimSpeed=mumSpeed;
   const slowed=mumSpeed<9;
   f.broodMode=alert?'huddle':slowed?'rest':rain>.55?'shelter':'follow';
   const tightnessTarget=(slowed||alert)?1:0;
   f.broodTightness=Math.max(0,Math.min(1,(f.broodTightness||0)+(tightnessTarget-(f.broodTightness||0))*Math.min(1,dt/2100)));
   const wake=duckBroodWake146[familyIndex];
   const last=wake[wake.length-1];
   if(!last||Math.hypot(last.x-mum.x,last.y-mum.y)>3){
    wake.push({x:mum.x,y:mum.y});
    if(wake.length>155)wake.shift();
   }
   moveDuckToward(dad,mum.x+Math.cos(a+2)*56,mum.y+Math.sin(a+2)*46,step,rain>.55?12:17);
   for(let j=0;j<f.chicks.length;j++){
    const ch=f.chicks[j];
    ch.age=Math.min(1,(ch.age||0)+dt/390000);
    const trailDistance=26+j*(21+ch.age*10)+Math.sin(ch.phase*1.7)*3;
    const path=duckBroodPoint146(wake,trailDistance,mum.x,mum.y,mum.heading);
    // Each duckling has its own meander and occasional slight detour.
    const drift=Math.sin(time*.0009+ch.phase*2.2)*9
     +Math.sin(time*.00036+ch.phase*3.1)*5;
    const detour=Math.sin(time*.00057+ch.phase*1.9)>.94?10*((j%2)?-1:1):0;
    const looseSide=drift+detour;
    const looseX=path.x-Math.sin(path.heading)*looseSide;
    const looseY=path.y+Math.cos(path.heading)*looseSide;
    const groupRow=Math.floor(j/3),groupCol=j%3-1;
    const groupBehind=25+groupRow*(17+ch.age*4);
    const groupSide=groupCol*(22+ch.age*9)+Math.sin(time*.001+ch.phase)*4;
    const tightX=mum.x-Math.cos(mum.heading)*groupBehind-Math.sin(mum.heading)*groupSide;
    const tightY=mum.y-Math.sin(mum.heading)*groupBehind+Math.cos(mum.heading)*groupSide;
    const mix=f.broodTightness;
    const target=pondPoint(looseX*(1-mix)+tightX*mix,looseY*(1-mix)+tightY*mix,.92);
    let dx=target.x-ch.x,dy=target.y-ch.y;
    // Even at rest siblings should not overlap into a single yellow blob.
    for(let k=0;k<f.chicks.length;k++){
     if(k===j)continue;
     const other=f.chicks[k],ox=ch.x-other.x,oy=ch.y-other.y;
     const distance=Math.hypot(ox,oy),space=19+ch.age*13;
     if(distance>.1&&distance<space){
      dx+=ox/distance*(space-distance)*.85;
      dy+=oy/distance*(space-distance)*.85;
     }
    }
    const distance=Math.hypot(dx,dy);
    const speed=alert?49:slowed?27:Math.max(33,mumSpeed+12)+Math.min(24,distance*.12);
    const travel=Math.min(distance,step*speed);
    const vx=distance>.01?dx/distance*travel:0,vy=distance>.01?dy/distance*travel:0;
    ch.x+=vx;ch.y+=vy;ch.vx=vx;ch.vy=vy;
    ch.foraging=!alert&&slowed&&Math.sin(time*.004+ch.phase)>.58;
    ch.alarmed=alert;
   }
   if(f.elapsed>410000){f.stage='depart';f.elapsed=0;f.parentsLeaving=true}
  }else if(f.stage==='depart'){
   // Both parents visibly fly off; one grown daughter takes their pond home,
   // and an unrelated incoming drake forms the next pair.
   for(const d of [mum,dad]){
    d.air=Math.min(1,d.air+step*1.7);d.wing+=dt*.022;
    d.heading=familyIndex?Math.PI*1.16:-.4;
    d.x+=Math.cos(d.heading)*step*195;d.y+=Math.sin(d.heading)*step*195;
   }
   // Grown siblings scatter to other wetlands; one daughter remains to inherit the nest.
   const heir=f.chicks.find(ch=>ch.sex==='female')||f.chicks[0];
   for(let j=0;j<f.chicks.length;j++){
    const ch=f.chicks[j];if(ch===heir)continue;
    ch.flying=true;ch.departAlt=Math.min(38,(ch.departAlt||0)+step*28);
    ch.x+=Math.cos(familyIndex?Math.PI*1.25:-.3)*step*(110+j*3);
    ch.y+=Math.sin(familyIndex?Math.PI*1.25:-.3)*step*(110+j*3);
   }
   if(f.elapsed>5600){
    const successor=f.chicks.find(ch=>ch.sex==='female')||f.chicks[0];
    if(successor){mum.x=successor.x;mum.y=successor.y}
    else{mum.x=pond.x;mum.y=pond.y}
    dad.x=pond.x+(familyIndex?-.25:.25)*pond.rx;dad.y=pond.y-35;
    mum.air=0;dad.air=0;mum.kind='female';dad.kind='mallard';
    const nextGen=(f.generation||1)+1,site=newPondFamily(familyIndex);
    const newNest=chooseDuckNestSite(familyIndex,nextGen);
    Object.assign(f,site,{generation:nextGen,nestX:newNest.x,nestY:newNest.y,clutch:8+((nextGen+familyIndex)%3)});
    mum.flightCooldown=time+16000;dad.flightCooldown=time+16000;
   }
  }
 }
 // Unpaired visiting ducks continue to explore and graze independently.
 for(let i=4;i<ducks.length;i++){
  const d=ducks[i],a=time*.00017+d.phase;
  const point=duckLakeDestination(i,a,.67+.18*Math.sin(time*.000043+i));
  moveDuckToward(d,point.x,point.y,step,18);
 }
 for(let i=0;i<ducks.length;i++){
  const d=ducks[i],f=state.pondFamilies[Math.floor(i/2)];
  if(i<4&&f.stage==='depart')continue;
  const distance=Math.hypot(d.x-state.x,d.y-state.y);
  const isNesting=i<4&&i%2===0&&['lay','incubate','hatch'].includes(f.stage);
  if(!isNesting&&distance<100&&time>d.flightCooldown&&d.air<.05){
   d.flightUntil=time+1700;d.flightCooldown=time+19000;
  }
  if(time<d.flightUntil){
   d.air=Math.min(1,d.air+step*2.1);d.wing+=dt*.02;
   const point=pondPoint(d.x+Math.cos(d.heading)*step*82,d.y+Math.sin(d.heading)*step*82,.76);
   d.x=point.x;d.y=point.y;
  }else{d.air=Math.max(0,d.air-step*1.6);d.wing+=dt*.002}
  d.foraging=time%11000<2700||(state.weather?.rain||0)>.45&&Math.sin(time*.004+d.phase)>.2;
 }
}
// V132: correct buoyancy, hidden walking feet and faint under-water paddle.
function drawDuckWater132(x,y,phase,size=1){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 const paddle=Math.sin(phase*1.7);
 ellipse(-9,4+paddle*2,6,2,'#438eae25');
 ellipse(10,4-paddle*2,6,2,'#438eae25');
 ellipse(0,-3,30,5,'#438eae55');
 ctx.strokeStyle='#d8f6e4bd';ctx.lineWidth=1.65;
 ctx.beginPath();ctx.ellipse(0,1,30+Math.sin(phase)*2,7,0,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='#c9f2de6b';ctx.beginPath();
 ctx.moveTo(-23,0);ctx.quadraticCurveTo(-33,-4,-42,2);
 ctx.moveTo(23,0);ctx.quadraticCurveTo(34,-4,42,2);ctx.stroke();
 ctx.restore();
}
// V145: one reliable waterfowl renderer using the clean, approved original art.
// Motion atlas contains terrestrial poses, not swimming or flight frames.
function drawWaterfowlWing145(scale,phase,near,female=false){
 ctx.save();
 ctx.translate(-13*scale,-25*scale);
 ctx.scale(scale,scale);
 const flap=Math.sin(phase*.013);
 ctx.rotate((near?-.13:-.38)+flap*(near?.15:.11));
 ctx.fillStyle=female?(near?'#a27c5c':'#78563e'):(near?'#ae9073':'#796958');
 ctx.strokeStyle=female?(near?'#d6b18b':'#b49a7f'):(near?'#e5c29a':'#b29b83');
 ctx.lineWidth=1.2;
 ctx.beginPath();
 ctx.moveTo(4,4);
 ctx.bezierCurveTo(-8,-7,-24,-25,-48,-45);
 ctx.quadraticCurveTo(-52,-43,-45,-29);
 ctx.lineTo(-52,-34);
 ctx.quadraticCurveTo(-48,-22,-39,-16);
 ctx.lineTo(-46,-19);
 ctx.quadraticCurveTo(-40,-8,-29,-5);
 ctx.lineTo(-36,-6);
 ctx.quadraticCurveTo(-20,8,-2,9);
 ctx.closePath();ctx.fill();ctx.stroke();
 // Feather markings stay within the wing silhouette, never detached blue lines.
 ctx.strokeStyle=female?'#614734':near?'#765d4e':'#5a5048';ctx.lineWidth=1.1;
 ctx.beginPath();
 ctx.moveTo(-7,1);ctx.quadraticCurveTo(-25,-11,-43,-34);
 ctx.moveTo(-10,4);ctx.quadraticCurveTo(-28,-6,-39,-19);
 ctx.stroke();
 ctx.restore();
}
// V146: the original woodland atlas contains a drake but not a hen.
// Make a permanent cached, recoloured hen from that same high-quality sprite,
// retaining feather detail and silhouette rather than painting over the bird.
let femaleDuckArt146=null;
function femaleDuckSprite146(){
 if(femaleDuckArt146)return femaleDuckArt146;
 if(!illustratedFaunaReady)return null;
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=76;
 const c=canvas.getContext('2d',{willReadFrequently:true});
 c.drawImage(illustratedFaunaAtlas,0,76,96,76,0,0,96,76);
 const pixels=c.getImageData(0,0,96,76),d=pixels.data;
 for(let y=0;y<76;y++)for(let x=0;x<96;x++){
  const i=(y*96+x)*4,r=d[i],g=d[i+1],b=d[i+2],alpha=d[i+3];
  if(alpha<32)continue;
  // Recolour iridescent green head/neck to mottled tawny female plumage.
  const head=x>57&&y<48;
  if(head&&g>r*1.10&&g>b*1.04&&g>38){
   const variation=((x*7+y*11)%19)-9;
   const shade=Math.max(0,Math.min(255,92+g*.42+variation));
   d[i]=Math.min(255,shade+19);
   d[i+1]=Math.max(0,shade*.72);
   d[i+2]=Math.max(0,shade*.48);
  }else if(x<67&&y>24&&y<65&&Math.max(r,g,b)-Math.min(r,g,b)<55&&r>65){
   // Change grey drake flanks into warm cryptic-brown hen feathers.
   const variation=((x*5+y*13)%17)-8;
   d[i]=Math.min(255,r*.96+12+variation);
   d[i+1]=Math.min(255,g*.83+variation*.7);
   d[i+2]=Math.min(255,b*.68+variation*.35);
  }
 }
 c.putImageData(pixels,0,0);
 femaleDuckArt146=canvas;
 return canvas;
}
function drawWaterfowl145(kind,x,y,scale,dir,pose,phase){
 const female=kind==='duckFemale',adult=kind==='duck'||female;
 const femaleArt=female?femaleDuckSprite146():null;
 const src=femaleArt||(adult?illustratedFaunaAtlas:illustratedExtraFauna);
 const ready=female?!!femaleArt:adult?illustratedFaunaReady:illustratedExtraReady;
 const sourceX=femaleArt?0:adult?0:192,sourceY=femaleArt?0:adult?76:228;
 // Sprite feet begin below these source rows. Crop at the source, not with a
 // world-space rectangle that also hides the breast or the whole duckling.
 const cropHeight=adult?55:58;
 const afloat=pose==='swim',flying=pose==='fly';
 const visibleHeight=(afloat||flying)?cropHeight:76;
 const bob=afloat?Math.sin(phase)*1.1:pose==='walk'?Math.abs(Math.sin(phase))*.9:0;
 ctx.save();ctx.translate(Math.round(x),Math.round(y+bob));
 if(dir==='left')ctx.scale(-1,1);
 if(pose==='walk')ellipse(0,3,Math.max(6,scale*27),Math.max(2,scale*4),'#18392b40');
 if(flying)drawWaterfowlWing145(scale,phase,false,female);
 if(ready){
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(src,sourceX,sourceY,96,visibleHeight,
   -48*scale,-visibleHeight*scale,96*scale,visibleHeight*scale);
 }else{
  // Simple temporary fallback until the original sprites finish loading.
  const yellow=!adult;
  ellipse(-5*scale,-15*scale,31*scale,16*scale,yellow?'#f5cb71':female?'#a47c56':'#a38d75');
  ellipse(19*scale,-28*scale,13*scale,13*scale,yellow?'#ffe39b':female?'#986d50':'#427d68');
  poly([[29*scale,-26*scale],[41*scale,-23*scale],[29*scale,-20*scale]],'#dca04b');
  ellipse(22*scale,-30*scale,2*scale,2*scale,'#202c2b');
  if(pose==='walk'){ctx.strokeStyle='#d29b4d';ctx.lineWidth=Math.max(1,scale*2);
   ctx.beginPath();ctx.moveTo(-9*scale,-2*scale);ctx.lineTo(-10*scale,7*scale);
   ctx.moveTo(9*scale,-2*scale);ctx.lineTo(10*scale,7*scale);ctx.stroke()}
 }
 if(flying)drawWaterfowlWing145(scale,phase,true,female);
 ctx.restore();
}
// V396: approved fixed-grid mallard and duckling PNGs. Never sample across cells.
const mallardLandAtlas=new Image(),mallardFlightAtlas=new Image(),ducklingAtlas=new Image();
let mallardLandReady=false,mallardFlightReady=false,ducklingReady=false;
mallardLandAtlas.onload=()=>{mallardLandReady=mallardLandAtlas.naturalWidth===1792&&mallardLandAtlas.naturalHeight===880};
mallardFlightAtlas.onload=()=>{mallardFlightReady=mallardFlightAtlas.naturalWidth===1792&&mallardFlightAtlas.naturalHeight===896};
ducklingAtlas.onload=()=>{ducklingReady=ducklingAtlas.naturalWidth===1792&&ducklingAtlas.naturalHeight===896};
mallardLandAtlas.src='./assets/haigen_mallard_ground_water_atlas.png?v=396';
mallardFlightAtlas.src='./assets/haigen_mallard_flight_atlas.png?v=396';
ducklingAtlas.src='./assets/haigen_ducklings_fixed_8x4.png?v=396';
function drawPondAtlas(image,row,col,cellW,cellH,x,y,width,height,flip){
 ctx.save();ctx.imageSmoothingEnabled=false;
 const dx=Math.round(x-width/2),dy=Math.round(y-height*.82);
 if(flip){ctx.translate(dx+width,0);ctx.scale(-1,1);ctx.drawImage(image,col*cellW,row*cellH,cellW,cellH,0,dy,width,height)}
 else ctx.drawImage(image,col*cellW,row*cellH,cellW,cellH,dx,dy,width,height);
 ctx.restore();
}
function drawDuck(d){
 const afloat=d.air<.08&&lakeLevel(d.x,d.y)<1;
 const flying=d.air>=.08;
 // Female ducks keep their existing female artwork; the new male atlas is a drake.
 if(d.kind!=='female'){
  const flip=Math.cos(d.heading)<0;
  if(flying&&mallardFlightReady){
   const frame=Math.floor(time/125+d.phase*3)%16;
   const row=frame<8?1:2,col=frame%8;
   drawPondAtlas(mallardFlightAtlas,row,col,224,224,d.x,d.y-d.air*54,70*d.size,60*d.size,flip);
   return;
  }
  if(!flying&&mallardLandReady){
   const frame=Math.floor(time/185+d.phase*2)%8;
   const row=afloat?2:1;
   drawPondAtlas(mallardLandAtlas,row,frame,224,176,d.x,d.y,64*d.size,51*d.size,flip);
   return;
  }
 }

 const dir=Math.cos(d.heading)<0?'left':'right';
 const size=.80*d.size;
 const phase=time*.006+d.phase;
 if(afloat){
  // Torso sits at the surface. Source-cropped legs cannot flash through.
  drawWaterfowl145(d.kind==='female'?'duckFemale':'duck',d.x,d.y-1,size,dir,'swim',phase);
  drawDuckWater132(d.x,d.y,time*.006+d.phase,d.size*.78);
 }else if(flying){
  const altitude=d.air*(52+Math.sin(time*.003+d.phase)*5);
  drawWaterfowl145(d.kind==='female'?'duckFemale':'duck',d.x,d.y-altitude,size,dir,'fly',time*.022+d.wing);
 }else{
  drawWaterfowl145(d.kind==='female'?'duckFemale':'duck',d.x,d.y,size,dir,'walk',phase);
 }
 window.__v145DuckLastFrame={afloat,flying,waterline:d.y,size,feetVisible:!afloat&&!flying};
}

function drawDuckNest(f){
 if(f.stage==='gather'&&f.twigs<2)return;
 const hatch=f.stage==='hatch',stage=hatch?Math.max(2,Math.min(6,2+Math.floor((f.elapsed%2300)/460))):0;
 drawNest132(f.nestX,f.nestY,Math.min(4,f.eggs),stage,.79);
 if(f.eggs>4&&['lay','incubate','hatch'].includes(f.stage)){
  ctx.save();ctx.font='bold 11px system-ui';ctx.fillStyle='#fff0d1';ctx.textAlign='center';
  ctx.fillText(f.eggs+' eggs',f.nestX,f.nestY-33);ctx.restore();
 }
}
function drawDuckling(ch){
 const growth=Math.min(1,Math.max(0,ch.age||0));
 const atlasFlying=!!(ch.flying||ch.departAlt);
 const atlasAfloat=!atlasFlying&&lakeLevel(ch.x,ch.y)<1;
 if(ducklingReady&&!atlasFlying){
  const frame=Math.floor(time/175+ch.phase*3)%8;
  const row=atlasAfloat?2:((ch.vx||0)**2+(ch.vy||0)**2>.03?1:0);
  const size=35+growth*13;
  drawPondAtlas(ducklingAtlas,row,frame,224,224,ch.x,ch.y,size,size,(ch.vx||0)<0);
  return;
 }

 const scale=.30+growth*.22;
 const flying=!!(ch.flying||ch.departAlt);
 const afloat=!flying&&lakeLevel(ch.x,ch.y)<1;
 const dir=(ch.vx||0)<0?'left':'right';
 const phase=time*.009+ch.phase;
 if(afloat){
  drawWaterfowl145('duckling',ch.x,ch.y-1,scale,dir,'swim',phase);
  drawDuckWater132(ch.x,ch.y,phase,.31+growth*.17);
 }else if(flying){
  drawWaterfowl145('duckling',ch.x,ch.y-(ch.departAlt||0),scale,dir,'fly',phase);
 }else{
  drawWaterfowl145('duckling',ch.x,ch.y,scale,dir,'walk',phase);
 }
 window.__v145DucklingLastFrame={afloat,flying,waterline:ch.y,scale,feetVisible:!afloat&&!flying};
}

const frogs=[];for(let i=0;i<22;i++){const a=i*2.39996,edge=i<15;const x=edge?pond.x+Math.cos(a)*pond.rx*(.82+seeded(9900+i)*.32):2100+Math.cos(a)*240;const y=edge?pond.y+Math.sin(a)*pond.ry*(.82+seeded(9950+i)*.32):2420+Math.sin(a)*150;frogs.push({id:i,x,y,homeX:x,homeY:y,phase:i*1.7,hopAt:i*420,hopUntil:0,fromX:x,fromY:y,toX:x,toY:y,sex:i%2===0?'male':'female',colour:i%2===0?'#63a64b':'#a18a54'})}
for(let i=0;i<235;i++){
 const area=i<165?'woodland':i<210?'downs':'fen';
 const x=area==='woodland'?240+seeded(8000+i*3)*3640:area==='downs'?4390+seeded(8000+i*3)*1440:3760+seeded(8000+i*3)*1800;
 const y=area==='woodland'?240+seeded(8001+i*3)*3640:area==='downs'?510+seeded(8001+i*3)*2160:3390+seeded(8001+i*3)*1130;
 if(inPond(x,y,30)||islandDepth(x,y)<90)continue;
 const kind=area==='fen'?'firefly':area==='downs'?(i%4===0?'butterfly':'firefly'):i%5===0?'squirrel':i%3===0?'butterfly':'firefly';
 if(kind==='firefly'&&roadDistance(x,y)<100)continue;
 woodlandCritters.push({x,y,homeX:x,homeY:y,kind,phase:i*1.73,scaredUntil:0})
}
for(let i=0;i<36;i++){const x=3300+seeded(830000+i*3)*1350,y=1200+seeded(830001+i*3)*3500;if(!eastWoodland(x,y)||easternRiverDepth(x,y)<75||inPond(x,y,40)||islandDepth(x,y)<100)continue;woodlandCritters.push({x,y,homeX:x,homeY:y,kind:i%3===0?'squirrel':i%3===1?'butterfly':'firefly',phase:i*1.73,scaredUntil:0});}
function drawWoodlandDetail(o){const x=o.x,y=o.y;if(o.kind==='log'&&!looseWoodReady(o))return;if(rbEnabled&&['log','stump','fungi','grass'].includes(o.kind)){worldSprite(o.kind==='fungi'?'mushroom':o.kind==='grass'?'grass':o.kind,x,y,o.kind==='log'?66:44,o.kind==='stump'?45:38,o.id||0);return}if(o.kind==='moss'){ellipse(x,y,22,9,'#52844b');ellipse(x-8,y-4,13,6,'#7da660');ellipse(x+8,y-2,10,6,'#659652')}
else if(o.kind==='log'){ellipse(x,y+7,39,11,'#345d39');ctx.save();ctx.translate(x,y);ctx.rotate(.12);ctx.fillStyle='#765337';ctx.fillRect(-31,-8,60,17);ellipse(29,0,9,9,'#c6a57b');ellipse(29,0,5,5,'#98754d');ctx.restore();ellipse(x-12,y-8,15,4,'#74a05c')}
else if(o.kind==='fungi'){for(let j=0;j<3;j++){const xx=x+j*13-13;ctx.fillStyle='#e4d6b2';ctx.fillRect(xx-2,y-11-(j%2)*5,4,13);ellipse(xx,y-12-(j%2)*5,8,5,medicinalMushroom(o)?'#91b9c9':j===1?'#b85b44':'#d39a68')}}
else if(o.kind==='stump'){ellipse(x,y+6,23,10,'#365e3d');ctx.fillStyle='#79563b';ctx.fillRect(x-14,y-17,28,22);ellipse(x,y-17,15,7,'#b9946a');ellipse(x,y-17,9,4,'#8b6849')}
else{for(let j=-2;j<=2;j++){ctx.strokeStyle='#4f8c4b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+j*7,y-14,x+j*12,y-25+Math.sin(time*.001+o.seed)*3);ctx.stroke()}}}
const smoothLight=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function nightStrength(){const p=(state.daytime%180+180)%180;
 return p<72?0:p<90?smoothLight((p-72)/18):p<162?1:1-smoothLight((p-162)/18);
}
function mixColour(day,night,amount){
 const a=Math.max(0,Math.min(1,amount)),da=day.replace('#',''),na=night.replace('#','');
 const hex=n=>parseInt(n,16),channel=i=>Math.round(hex(da.slice(i,i+2))*(1-a)+hex(na.slice(i,i+2))*a).toString(16).padStart(2,'0');
 return '#'+channel(0)+channel(2)+channel(4);
}

// V378: Woodland squirrel behaviour only; preserves approved six-pose wildlife art.
function squirrelTreeNear(c){
 if(c.squirrelTreeChecked)return c.squirrelTree||null;
 c.squirrelTreeChecked=true;
 let nearest=null,best=205*205;
 for(const o of objects){
  if(o.type!=='tree'&&o.type!=='fir')continue;
  const dx=o.x-c.homeX,dy=o.y-c.homeY,d2=dx*dx+dy*dy;
  if(d2>=best||!canPlaceScenery(o)||state.removed.includes(o.id)||campsiteProtected(o))continue;
  nearest={x:o.x,y:o.y,id:o.id};best=d2;
 }
 c.squirrelTree=nearest;return nearest;
}
function squirrelGoTo(c,target,dt,speed){
 if(!target)return true;
 const dx=target.x-c.x,dy=target.y-c.y,d=Math.hypot(dx,dy);
 if(d<7)return true;
 const step=Math.min(d,Math.min(dt,48)*speed),nx=c.x+dx/d*step,ny=c.y+dy/d*step;
 if(islandDepth(nx,ny)<92||inPond(nx,ny,12)||Math.hypot(nx-c.homeX,ny-c.homeY)>230)return true;
 c.squirrelFacing=dx<0?'left':'right';
 c.x=nx;c.y=ny;c.squirrelSteps=(c.squirrelSteps||0)+step;return false;
}
function startSquirrelFlee(c,duration=2900,threat=state){
 c.scaredUntil=time+duration;
 if((c.squirrelHeight||0)>8){
  c.squirrelMode='perch';c.squirrelNextAt=c.scaredUntil+850;return;
 }
 c.squirrelMode='flee';c.squirrelHeight=0;c.squirrelClimbAfter=false;
 const tree=squirrelTreeNear(c);
 if(tree)c.squirrelDestination={x:tree.x+12,y:tree.y+5};
 else{
  const angle=Math.atan2(c.y-threat.y,c.x-threat.x);
  c.squirrelDestination={x:c.homeX+Math.cos(angle)*105,y:c.homeY+Math.sin(angle)*105};
 }
}
function updateSquirrel(c,dt){
 if(!c.squirrelMode){
  c.squirrelMode='forage';c.squirrelHeight=0;c.squirrelFacing=c.phase%2<1?'left':'right';
  c.squirrelNextAt=time+700+seeded(c.phase+31)*2850;c.squirrelSteps=0;
 }
 // Job 21: alert at a distance, flee only when Haigen or Skolli comes close.
 const skolli=companions[1],haigenDistance=dist(c,state);
 const skolliDistance=skolli?dist(c,skolli):Infinity;
 const threat=skolliDistance<haigenDistance?skolli:state;
 const threatDistance=Math.min(haigenDistance,skolliDistance);
 const alertRadius=145+seeded(c.phase+71)*35;
 // Job 28: nearby startled deer or a passing low bird briefly draw a squirrel's attention.
 const wildlifeAlert=rbWoodland(c.x,c.y)&&(
  woodlandDeer.some(d=>time<d.scaredUntil&&Math.hypot(c.x-d.x,c.y-d.y)<145)||
  birds.some(b=>b.air>.15&&b.air<.85&&Math.hypot(c.x-b.x,c.y-b.y)<65));
 if(wildlifeAlert&&c.squirrelMode==='forage'&&time>=c.squirrelNextAt){
  c.squirrelMode='watch';c.squirrelNextAt=time+650+seeded(c.phase+91)*500;
 }
 if(threatDistance<105&&time>c.scaredUntil)startSquirrelFlee(c,2200+seeded(c.phase+Math.floor(time/1800))*1100,threat);
 else if(threatDistance<alertRadius&&['forage','watch'].includes(c.squirrelMode)&&time>c.squirrelNextAt){
  c.squirrelMode='watch';c.squirrelFacing=threat.x<c.x?'left':'right';
  c.squirrelNextAt=time+750+seeded(c.phase+73)*900;
 }
 const mode=c.squirrelMode;
 if(mode==='flee'){
  if(squirrelGoTo(c,c.squirrelDestination,dt,.21)){
   const tree=squirrelTreeNear(c);
   if(tree&&Math.hypot(c.x-tree.x-12,c.y-tree.y-5)<20)c.squirrelMode='climb';
   else{c.squirrelMode='watch';c.squirrelNextAt=time+850}
  }
  return;
 }
 if(mode==='climb'){
  c.squirrelHeight=Math.min(65,(c.squirrelHeight||0)+Math.min(dt,48)*.16);
  if(c.squirrelHeight>=65){c.squirrelMode='perch';c.squirrelNextAt=Math.max(time+2400,c.scaredUntil+700)}
  return;
 }
 if(mode==='perch'){
  if(time>=c.squirrelNextAt&&time>=c.scaredUntil)c.squirrelMode='descend';
  return;
 }
 if(mode==='descend'){
  c.squirrelHeight=Math.max(0,(c.squirrelHeight||0)-Math.min(dt,48)*.13);
  if(c.squirrelHeight<=0){c.squirrelMode='watch';c.squirrelNextAt=time+900+seeded(c.phase+Math.floor(time/1100)+37)*1050}
  return;
 }
 if(mode==='scamper'){
  if(squirrelGoTo(c,c.squirrelDestination,dt,.092)||time>=c.squirrelNextAt){
   const tree=squirrelTreeNear(c);
   if(c.squirrelClimbAfter&&tree&&Math.hypot(c.x-tree.x-12,c.y-tree.y-5)<18)c.squirrelMode='climb';
   else{c.squirrelMode='forage';c.squirrelNextAt=time+1300+seeded(c.phase+Math.floor(time/1300)+41)*2100}
   c.squirrelClimbAfter=false;
  }
  return;
 }
 // Job 30: occasional curiosity about nearby grounded birds uses the watch pose only.
 if(mode==='forage'&&threatDistance>190&&time>=c.squirrelNextAt&&rbWoodland(c.x,c.y)&&
    seeded(c.phase+Math.floor(time/16000)+30)>.91&&birds.some(b=>b.air<.03&&Math.hypot(c.x-b.x,c.y-b.y)<110)){
  c.squirrelMode='watch';c.squirrelNextAt=time+1000+seeded(c.phase+30)*850;return;
 }
 // Job 31: occasionally watch a nearby squirrel without moving towards it.
 if(mode==='forage'&&threatDistance>190&&time>=c.squirrelNextAt&&time>=(c.socialNextAt||0)&&rbWoodland(c.x,c.y)){
  c.socialNextAt=time+18000+seeded(c.phase+31)*16000;
  const peer=woodlandCritters.find(other=>other!==c&&other.kind==='squirrel'&&Math.hypot(c.x-other.x,c.y-other.y)<110);
  if(peer&&seeded(c.phase+Math.floor(time/18000)+31)>.65){c.squirrelFacing=peer.x<c.x?'left':'right';c.squirrelMode='watch';c.squirrelNextAt=time+750+seeded(c.phase+31)*600;return}
 }
 // Job 32: brief shared forage near a calm squirrel; no destination or path changes.
 if(mode==='forage'&&threatDistance>190&&time>=c.squirrelNextAt&&time>=(c.groupForageNextAt||0)&&rbWoodland(c.x,c.y)){
  c.groupForageNextAt=time+17000+seeded(c.phase+32)*13000;
  const peer=woodlandCritters.find(other=>other!==c&&other.kind==='squirrel'&&other.squirrelMode==='forage'&&Math.hypot(c.x-other.x,c.y-other.y)<85);
  if(peer&&seeded(c.phase+Math.floor(time/17000)+32)>.72){c.squirrelFacing=peer.x<c.x?'left':'right';c.squirrelNextAt=time+900+seeded(c.phase+32)*700;return}
 }
 // Job 33: briefly notice a nearby scurrying squirrel, without joining its route.
 if(mode==='forage'&&threatDistance>190&&time>=c.squirrelNextAt&&time>=(c.movementNoticeNextAt||0)&&rbWoodland(c.x,c.y)){
  c.movementNoticeNextAt=time+16000+seeded(c.phase+33)*14000;
  const passer=woodlandCritters.find(other=>other!==c&&other.kind==='squirrel'&&other.squirrelMode==='scamper'&&Math.hypot(c.x-other.x,c.y-other.y)<95);
  if(passer&&seeded(c.phase+Math.floor(time/16000)+33)>.7){c.squirrelFacing=passer.x<c.x?'left':'right';c.squirrelMode='watch';c.squirrelNextAt=time+650+seeded(c.phase+33)*450;return}
 }
 // Quiet squirrels pause using the existing watch pose; threats still take priority above.
 if(mode==='forage'&&threatDistance>190&&time>=c.squirrelNextAt&&seeded(c.phase+Math.floor(time/13000))>(woodlandDailyPhase()===1?.78:woodlandDailyPhase()===3?.72:.91)){
  c.squirrelMode='watch';c.squirrelNextAt=time+2500+seeded(c.phase+9)*2500;return;
 }
 if(time<c.squirrelNextAt)return;
 // Job 29: a frightened squirrel watches briefly before resuming forage.
 if(mode==='watch'&&time<c.scaredUntil+900){c.squirrelNextAt=c.scaredUntil+900+seeded(c.phase+29)*450;return}
 if(mode==='watch'){c.squirrelMode='forage';c.squirrelNextAt=time+(woodlandDailyPhase()===0?550:900)+seeded(c.phase+Math.floor(time/900)+43)*1450;return}
 // Independent, stable rhythms per squirrel; preserve existing modes and destinations.
 const roll=seeded(c.phase+Math.floor(time/1800)*.73+47),tree=squirrelTreeNear(c);
 if(tree&&roll<.20){
  c.squirrelMode='scamper';c.squirrelDestination={x:tree.x+12,y:tree.y+5};
  c.squirrelNextAt=time+5000;c.squirrelClimbAfter=true;
 }else if(roll<.76){
  c.squirrelMode='scamper';c.squirrelClimbAfter=false;
  c.squirrelDestination={x:c.homeX+(seeded(c.phase+Math.floor(time/2100)+53)*160-80),y:c.homeY+(seeded(c.phase+Math.floor(time/2300)+59)*140-70)};
  c.squirrelNextAt=time+2600;
 }else{c.squirrelMode='watch';c.squirrelNextAt=time+650+seeded(c.phase+Math.floor(time/700)+61)*950}
}

function drawWoodlandCritter(c){
 if(c.kind==='squirrel'){
  const mode=c.squirrelMode||'forage',moving=['scamper','flee','climb','descend'].includes(mode);
  const action=mode==='flee'?'flee':mode==='scamper'||mode==='climb'||mode==='descend'?'walk':mode==='watch'||mode==='perch'?'alert':'forage';
  const rise=c.squirrelHeight||0,sway=mode==='perch'?Math.sin(time*.006+c.phase)*1.6:0;
  const x=c.x+sway,y=c.y-rise;
  const tilt=mode==='climb'?(c.squirrelFacing==='left'?.10:-.10):mode==='descend'?(c.squirrelFacing==='left'?-.07:.07):mode==='perch'?Math.sin(time*.004+c.phase)*.045:mode==='watch'?Math.sin(time*.003+c.phase)*.032:0;
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  worldFaunaDraw('squirrel',0,0,c.squirrelFacing||'right',moving,(c.squirrelSteps||0)*145+time*.36+c.phase*240,.8,action);
  ctx.restore();
  if(mode==='forage'&&Math.sin(time*.008+c.phase)>.34){
   const side=c.squirrelFacing==='left'?-1:1;
   ellipse(x+side*13,y-5+Math.sin(time*.021+c.phase)*1.4,3.6,4,'#906138');
   ellipse(x+side*13,y-9+Math.sin(time*.021+c.phase)*1.4,2.1,1.5,'#c9a16a');
  }
  window.__lastSquirrelAnimation={mode,tree:!!c.squirrelTree,height:Math.round(rise),moving};
  return;
 }

 if(c.hiddenUntil&&time<c.hiddenUntil)return;
 if(c.kind==='butterfly'){
  // Job 13: individual flight/rest cycles, visiting existing nearby woodland flowers.
  // Render-only: no changes to critter coordinates, population or save data.
  if(!c.butterflyFlowerChecked){
   c.butterflyFlowerChecked=true;
   let best=115*115;
   for(const o of objects){
    if(o.type!=='flower'||!rbWoodland(o.x,o.y))continue;
    const d2=(o.x-c.x)**2+(o.y-c.y)**2;
    if(d2<best){best=d2;c.butterflyFlower=o}
   }
  }
  const flower=c.butterflyFlower;
  const validFlower=flower&&!state.removed.includes(flower.id)&&flowerHasHabitat(flower);
  const phase=time*(.00075+seeded(c.phase+73)*.00055)+c.phase;
  const visitWave=Math.sin(phase*.19+seeded(c.phase+83)*6.28);
  const visit=validFlower?Math.max(0,Math.min(1,(visitWave+.35)/1.15)):0;
  const restWave=Math.sin(phase*.28+seeded(c.phase+79)*6.28);
  const rest=Math.max(0,Math.min(1,(restWave-.55)/.35))*visit;
  const x=c.x+(validFlower?(flower.x-c.x)*visit:0)+(1-rest)*(Math.sin(phase*.83)*33+Math.sin(phase*1.67)*9);
  const y=c.y+(validFlower?(flower.y-c.y)*visit:0)-(65*(1-visit)+19*visit)*(1-rest)-9*rest-Math.sin(phase*2.1)*7*(1-rest);
  const flap=Math.sin(time*.034+c.phase*3),wing=Math.max(.18,Math.abs(flap));
  ctx.save();ctx.translate(x,y);ctx.scale(Math.sin(phase*.7)<0?-1:1,1);
  ctx.fillStyle='#bd844b';ctx.beginPath();ctx.ellipse(-8,-4,10*wing,13,-.35,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e7b56b';ctx.beginPath();ctx.ellipse(8,-4,10*wing,13,.35,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#4a3b35';ctx.fillRect(-1,-10,3,18);ctx.restore();
  return;
 }
 if(illustratedFaunaReady&&['squirrel','butterfly'].includes(c.kind)){
  worldFaunaDraw(c.kind,c.x+Math.sin(time*.0013+c.phase)*22,c.y-(c.kind==='butterfly'?38+Math.sin(time*.004+c.phase)*13:0),Math.sin(time*.0011+c.phase)<0?'left':'right',time<c.scaredUntil||c.kind==='butterfly',time+c.phase*220,.8,time<c.scaredUntil?'flee':c.kind==='butterfly'?'fly':'forage');return;
 }
 const scared=time<c.scaredUntil,wiggle=Math.sin(time*.004+c.phase);
 if(c.kind==='squirrel'){
  const run=scared?1:Math.sin(time*.0009+c.phase)>.5?.45:0;
  const leap=Math.max(0,Math.sin(time*.007+c.phase))*run*14;
  const climb=Math.sin(time*.0008+c.phase)>.83?24+Math.sin(time*.002+c.phase)*12:0;
  const x=c.x+Math.sin(time*.0018+c.phase)*3*run,y=c.y-leap-climb;
  const facing=Math.sin(time*.001+c.phase)>0?1:-1;
  ctx.save();ctx.translate(x,y);ctx.scale(facing,1);
  ellipse(1,7,18,5,'#254d3855');
  const flick=Math.sin(time*.005+c.phase)*(scared?12:4);
  ctx.strokeStyle='#855334';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-9,-13);ctx.bezierCurveTo(-25,-28,-31+flick,-47,-17+flick,-48);ctx.stroke();
  ctx.strokeStyle='#b97a45';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-9,-14);ctx.bezierCurveTo(-24,-29,-28+flick,-44,-17+flick,-48);ctx.stroke();
  ellipse(-17+flick,-48,6,6,'#e8b97b');ellipse(0,-12,13,17,'#ad7146');ellipse(5,-10,7,11,'#dfb98c');
  ellipse(7,-29,11,11,'#bd8453');ellipse(0,-23,5,8,'#e6b587');ellipse(12,-27,3,4,'#f2c5a2');
  poly([[-2,-34],[-1,-45],[5,-38]],'#a86b42');poly([[11,-36],[18,-44],[18,-31]],'#a86b42');
  ellipse(4,-37,3,4,'#e7b69b');ellipse(16,-37,3,4,'#e7b69b');
  ellipse(12,-30,2.2,2.2,'#252d26');ellipse(19,-25,2.5,2,'#513b32');
  ellipse(3,-1,5,3,'#845431');ellipse(12,0,5,3,'#845431');if(!scared&&Math.sin(time*.0011+c.phase)>.35){const nib=Math.sin(time*.025+c.phase)*2;ellipse(13,-19+nib,4,5,'#b98a58');ellipse(17,-18+nib,2,3,'#e3b987');}if(!scared&&Math.sin(time*.0008+c.phase)>.94){ellipse(12,-30,3,1,'#3e342e');}ctx.restore();
 }else if(c.kind==='butterfly'){
  const x=c.x+Math.sin(time*.001+c.phase)*18,y=c.y-24+wiggle*8;const flutter=.55+.45*Math.abs(Math.sin(time*.019+c.phase));
  ellipse(x-7,y-4,8*flutter,11,'#e8a54f');ellipse(x+7,y-4,8*flutter,11,'#d58cb7');ellipse(x-6,y+5,5*flutter,7,'#f5d78c');ellipse(x+6,y+5,5*flutter,7,'#f5b6d4');ellipse(x-8,y-5,2,2,'#fff0c2');ellipse(x+8,y-5,2,2,'#fff0c2');ellipse(x,y,2,11,'#463b32');ctx.strokeStyle='#463b32';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-8);ctx.lineTo(x-4,y-14);ctx.moveTo(x,y-8);ctx.lineTo(x+4,y-14);ctx.stroke();
 }else{
  const night=nightStrength(),woodland=rbWoodland(c.homeX,c.homeY);
  // Job 14: woodland fireflies only. Analytic motion avoids per-frame searches or allocations.
  const phase=c.phase,pace=woodland?.00075+seeded(phase+101)*.00065:.0012;
  const gather=woodland?Math.max(0,Math.sin(time*.00019+Math.floor(phase/4)*2.1))*.32:0;
  const drift=night>.35?25:0;
  const x=c.x+Math.sin(time*pace+phase)*23+Math.sin(time*.00037+phase*2)*10+Math.sin(time*.00027+phase)*drift
   +(woodland?Math.sin(phase*2.3)*gather*26:0);
  const y=c.y-22+Math.cos(time*(woodland?.0011+seeded(phase+107)*.0008:.0017)+phase)*14;
  if(woodland&&night<.12)return;
  if(night<.35&&roadDistance(x,y)<47)return;
  const pulse=(.55+.45*Math.sin(time*(woodland?.002+seeded(phase+109)*.002:.003)+phase))*(woodland?night:(.48+night*.52));
  ctx.save();ctx.globalAlpha=pulse;ctx.shadowBlur=13+night*16;
  ctx.shadowColor=c.phase%3<1?'#b9f5a0':'#f9df7c';
  ellipse(x,y,5.8,5.8,'#ffe79c55');ellipse(x,y,2.7,2.7,c.phase%3<1?'#d7ffb1':'#fff0a3');ctx.restore();
 }
}

 // V121: original V65 pond frogs get pixel-sharp art without losing funny kicks.
 const frogPixelCache=new Map();
 function pixelFrog(colour,hop,frame,blink){
  const brown=colour==='#a18a54',key=[brown,hop,frame,blink].join(':');
  if(frogPixelCache.has(key))return frogPixelCache.get(key);
  const c=document.createElement('canvas');c.width=112;c.height=64;
  const g=c.getContext('2d');if(!g)return null;g.imageSmoothingEnabled=false;
  const ink='#29332b',body=brown?'#a18a54':'#63a64b';
  const limb=brown?'#857347':'#4b873c',toe=brown?'#c2ad6c':'#a1ce74';
  const shine=brown?'#dfcf9c':'#b5de83',shade=brown?'#77643d':'#367442';
  const p=hop?frame/11:0,kick=hop?Math.sin(Math.PI*Math.min(1,p*1.12)):0;
  const crouch=hop?(p<.13?(1-p/.13)*3:p>.84?(p-.84)/.16*3:0):0;
  const oval=(x,y,rx,ry,color)=>{
   g.fillStyle=color;
   for(let j=-Math.ceil(ry);j<=Math.ceil(ry);j++){
    const t=j/ry;if(Math.abs(t)>1)continue;
    const dx=rx*Math.sqrt(1-t*t);
    g.fillRect(Math.round(x-dx),Math.round(y+j),Math.max(1,Math.round(dx*2)),1);
   }
  };
  function limbLine(ax,ay,bx,by,color,width){
   g.beginPath();g.moveTo(Math.round(ax),Math.round(ay));g.lineTo(Math.round(bx),Math.round(by));
   g.lineCap='square';g.lineWidth=width+2;g.strokeStyle=ink;g.stroke();
   g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  g.save();g.translate(56,31+Math.round(crouch));
  const stretch=hop?Math.sin(Math.PI*p)*.12:0;g.scale(1+stretch,1-stretch*.45);
  // The same exaggerated V65 knee-and-foot arcs: three flicking toes per foot.
  for(const side of [-1,1]){
   const kx=side*(13+kick*10),ky=3+kick*5;
   const fx=side*(18+kick*22),fy=5+kick*9;
   limbLine(side*7,0,kx,ky,limb,5);limbLine(kx,ky,fx,fy,limb,4);
   for(let t=-1;t<=1;t++)limbLine(fx,fy,fx+side*5,fy+t*3+2,toe,1.5);
  }
  oval(0,-4,13,10,ink);oval(0,-5,11,8,body);
  oval(0,-1,7,4,brown?'#c5b782':'#a3cd77');oval(-3,-9,6,2,shine);oval(6,-7,3,2,shade);
  for(const side of [-1,1]){
   limbLine(side*7,-2,side*10,6,limb,3);limbLine(side*10,6,side*14,7,limb,2);
   for(let t=-1;t<=1;t++)limbLine(side*14,7,side*(17+t),9,toe,1);
   oval(side*7,-10,6,6,ink);oval(side*7,-11,4.5,4.5,body);
   if(blink){g.fillStyle=ink;g.fillRect(side*7-3,-12,6,2)}
   else{oval(side*7,-11,3,3,'#e5e4ba');oval(side*7+.7,-11,1.8,2,ink)}
  }
  g.restore();frogPixelCache.set(key,c);return c;
 }
 function drawPixelFrog(f,x,y,bodyY,facing,p,arc,jumping){
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=.38-arc*.18;
  ellipse(x,y+6,12-arc*4,4-arc,'#274a39');ctx.globalAlpha=1;
  if(!jumping&&f.landedAt&&time-f.landedAt<440){
   const t=(time-f.landedAt)/440;ctx.globalAlpha=(1-t)*.55;
   ctx.strokeStyle='#d9f0c0';ctx.lineWidth=1.4;ctx.beginPath();
   ctx.ellipse(x,y+5,8+t*17,3+t*6,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  }
  const frame=jumping?Math.min(11,Math.floor(p*12)):0;
  const blink=!jumping&&Math.sin(time*.0011+f.phase)>.992;
  const sprite=pixelFrog(f.colour,jumping,frame,blink);
  if(sprite){
   const size=.86,dy=jumping?0:Math.sin(time*.002+f.phase)*.5;
   ctx.translate(Math.round(x),Math.round(bodyY+dy));ctx.scale(facing,1);
   ctx.drawImage(sprite,-56*size,-31*size,112*size,64*size);
  }
  ctx.restore();
 }
function drawFrog(f){
 if(state.carriedFrogId===f.id)return;
 const jumping=f.hopUntil>time;
 const duration=f.hopDuration||450;
 const p=jumping?Math.max(0,Math.min(1,1-(f.hopUntil-time)/duration)):1;
 const eased=p*p*(3-2*p),arc=jumping?Math.sin(Math.PI*p):0;
 const gx=jumping?f.fromX+(f.toX-f.fromX)*eased:f.x;
 const gy=jumping?f.fromY+(f.toY-f.fromY)*eased:f.y;
 const rise=arc*(f.scaredHop?31:23);
 const dx=(f.toX||gx)-(f.fromX||gx),dy=(f.toY||gy)-(f.fromY||gy);
 const facing=Math.abs(dx)>1?(dx>=0?1:-1):1;
 const bodyY=gy-rise;
 // Restore the original V65 expressive frog drawing and its silly jointed
 // rear legs, toe flicks, blink and landing squash. The generic square-faced
 // Rebirth frog art was hiding those original animations.
 // The classic frog animation is now the shared renderer in both art modes.
 ctx.save();
 // Ground shadow stays put as the frog springs up; it shrinks in midair.
 ctx.globalAlpha=.38-arc*.18;
 ellipse(gx,gy+6,12-arc*4,4-arc,'#274a39');
 ctx.globalAlpha=1;
 // Tiny concentric landing ripples near water, no expensive particle systems.
 if(!jumping&&f.landedAt&&time-f.landedAt<440){
  const t=(time-f.landedAt)/440;
  ctx.save();ctx.globalAlpha=(1-t)*.55;ctx.strokeStyle='#d9f0c0';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.ellipse(gx,gy+5,8+t*17,3+t*6,0,0,Math.PI*2);ctx.stroke();ctx.restore();
 }
 ctx.translate(gx,bodyY);ctx.scale(facing,1);
 const stretch=jumping?Math.sin(p*Math.PI)*.12:0;
 const crouch=jumping?(p<.13?(1-p/.13)*3:p>.84?(p-.84)/.16*3:0):Math.sin(time*.002+f.phase)*.5;
 ctx.save();ctx.translate(0,crouch);ctx.scale(1+stretch,1-stretch*.45);
 const hind=f.colour==='#a18a54'?'#857347':'#4b873c';
 const toes=f.colour==='#a18a54'?'#c2ad6c':'#a1ce74';
 // Jointed hind legs: crouched before launch, extended behind in flight,
 // then tucked again as the frog comes down.
 const kick=jumping?Math.sin(Math.PI*Math.min(1,p*1.12)):0;
 for(const side of [-1,1]){
  const hipX=side*7,hipY=0;
  const kneeX=side*(13+kick*10),kneeY=3+kick*5;
  const footX=side*(18+kick*22),footY=5+kick*9;
  ctx.strokeStyle=hind;ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(hipX,hipY);ctx.lineTo(kneeX,kneeY);ctx.lineTo(footX,footY);ctx.stroke();
  ctx.strokeStyle=toes;ctx.lineWidth=1.8;
  for(let toe=-1;toe<=1;toe++){ctx.beginPath();ctx.moveTo(footX,footY);ctx.lineTo(footX+side*5,footY+toe*3+2);ctx.stroke()}
 }
 ellipse(0,-4,12,9,f.colour);
 ellipse(0,-1,7,4,'#d1d9a166');
 // Forelegs brace for landing; front toes spread naturally.
 for(const side of [-1,1]){
  ctx.strokeStyle=hind;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(side*7,-2);ctx.lineTo(side*10,6);ctx.lineTo(side*14,7);ctx.stroke();
  ctx.strokeStyle=toes;ctx.lineWidth=1.2;for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(side*14,7);ctx.lineTo(side*(17+j),9);ctx.stroke()}
 }
 ellipse(-7,-10,5,5,f.colour);ellipse(7,-10,5,5,f.colour);
 const blink=!jumping&&Math.sin(time*.0011+f.phase)>.992;
 if(blink){ellipse(-7,-11,2.7,.7,'#27392b');ellipse(7,-11,2.7,.7,'#27392b')}
 else{ellipse(-7,-11,2.5,2.5,'#e5e4ba');ellipse(7,-11,2.5,2.5,'#e5e4ba');ellipse(-6.4,-11,1.25,1.7,'#1d3024');ellipse(7.6,-11,1.25,1.7,'#1d3024')}
 ellipse(0,-5,1.3,.8,'#335b3a');
 if(!jumping&&f.eatingUntil>time){
  const p=1-(f.eatingUntil-time)/440,reach=Math.sin(Math.PI*Math.max(0,Math.min(1,p)))*24;
  ctx.strokeStyle='#e77e90';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(reach,-12);ctx.stroke();
  if(p<.58){ellipse(25,-13,2,2,'#282a24');ellipse(27,-15,1.5,1,'#b8d2c4')}
 }
 ctx.restore();ctx.restore();
}
// Amphibians remain in pond or marsh habitat, including when startled.
function frogHabitat(f,x,y){
 if(f.habitat==='marsh')return Math.hypot((x-2100)/280,(y-2420)/185)<=1;
 // Frogs can roam the entire connected lake, its reeds, shallow water and banks.
 const level=lakeLevel(x,y);return level<1.18&&!onLakeIsland(x,y);
}
function frogReturnPoint(f,x,y){
 // V260: never teleport a frog to a distant shoreline after lake expansion.
 // A failed hop stays put; the next hop can choose another direction.
 if(frogHabitat(f,x,y))return {x,y};
 return {x:f.x,y:f.y};
}
function updateFrogs(){return window.HaigenUpdateFrogs({updateFrogLifecycle,frogs,state,lilyBeds,lakeReedBeds,time,seeded,caveTrolls,dist,frogHabitat,pond,frogReturnPoint});}
// V271: flocking birds fly between suitable habitats, land and forage for worms.
const birdFlockPlans=new Map();
function birdLandingSuitable(x,y){
 return x>WORLD_MIN+120&&x<WORLD-120&&y>WORLD_MIN+120&&y<WORLD-120
  &&!inPond(x,y,70)&&!onLakeIsland(x,y)
  &&Math.hypot(x-cottage.x,y-cottage.y)>120;
}
function chooseBirdLanding(flock,originX,originY){
 for(let k=0;k<28;k++){
  const seed=flock*197+k*31+Math.floor(time/18000)*7;
  const a=seeded(seed)*Math.PI*2,r=400+seeded(seed+1)*1600;
  const x=Math.max(WORLD_MIN+130,Math.min(WORLD-130,originX+Math.cos(a)*r));
  const y=Math.max(WORLD_MIN+130,Math.min(WORLD-130,originY+Math.sin(a)*r));
  if(birdLandingSuitable(x,y))return {x,y};
 }
 return {x:originX,y:originY};
}
// Distant ambient birds use a bounded lower-frequency simulation.
const birdUpdateDebt=new WeakMap();
function updateBirds(dt){return window.HaigenUpdateBirds(dt,{birds,state,worldZoom,cam,W,H,companions,birdUpdateDebt,time,seeded,rbWoodland,woodlandDeer,birdFlockPlans,chooseBirdLanding,WORLD_MIN,WORLD,birdLandingSuitable,woodlandDailyPhase});}
// V394: the original art is arranged in 8 columns but its rows are NOT 128px high.
// Repack each COMPLETE source row into an independent 160px-high destination row.
// This eliminates the previous clipping/adjacent-row fragments without changing bird AI.
const songbirdAtlas=new Image(),robinAtlas=new Image();
let songbirdReady=false,robinReady=false,songbirdGameSheet=null,robinGameSheet=null;
const songbirdBands=[[14,127],[158,267],[296,392],[414,540],[551,674],[683,802],[819,917],[928,1022]];
const robinBands=[[18,130],[159,267],[297,393],[410,532],[551,672],[679,789],[804,904],[921,1016]];
function repackBirdAtlas(image,bands){
 if(image.naturalWidth!==1536||image.naturalHeight!==1024)return null;
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1280;
 const context=canvas.getContext('2d');if(!context)return null;
 context.imageSmoothingEnabled=false;
 for(let row=0;row<8;row++){
  const [first,last]=bands[row],sourceY=Math.max(0,first-2);
  const sourceHeight=Math.min(1024,last+3)-sourceY;
  // All source frames have blank horizontal gaps, and each source band is isolated.
  context.drawImage(image,0,sourceY,1536,sourceHeight,0,row*160+152-sourceHeight,1536,sourceHeight);
 }
 return canvas;
}
songbirdAtlas.onload=()=>{
 songbirdGameSheet=repackBirdAtlas(songbirdAtlas,songbirdBands);
 songbirdReady=!!songbirdGameSheet;
};
robinAtlas.onload=()=>{
 robinGameSheet=repackBirdAtlas(robinAtlas,robinBands);
 robinReady=!!robinGameSheet;
};
songbirdAtlas.onerror=()=>{songbirdReady=false};
robinAtlas.onerror=()=>{robinReady=false};
songbirdAtlas.src='./assets/haigen_songbird_repaired_8x8.png?v=394';
robinAtlas.src='./assets/haigen_robin_repaired_8x8.png?v=394';
window.__birdAtlasDiagnostics=()=>({
 version:394,cellWidth:192,cellHeight:160,columns:8,rows:8,
 songbirdReady,robinReady,
 songbirdSize:songbirdGameSheet?[songbirdGameSheet.width,songbirdGameSheet.height]:null,
 robinSize:robinGameSheet?[robinGameSheet.width,robinGameSheet.height]:null
});
function drawBird(b){
 if(b.hiddenUntil&&time<b.hiddenUntil)return;
 const flying=b.air>.04,landing=flying&&b.air<.4;
 const alt=flying?b.air*(72+Math.sin(time*.003+b.phase)*11):0;
 const x=b.x,y=b.y-alt;
 const robin=b.flock%2===1,atlas=robin?robinGameSheet:songbirdGameSheet;
 const ready=robin?robinReady:songbirdReady;
 if(ready){
  const t=time+b.phase*173;
  let row=0,col=0;
  if(flying){
   if(b.air<.36&&!landing){row=3;col=2+Math.floor(t/105)%6}
   else if(landing){row=5;col=4+Math.floor(t/115)%4}
   else {row=4+Math.floor(t/900)%2;col=Math.floor(t/110)%8}
  }else if(time<(b.wormUntil||0)){row=2;col=4+Math.floor(t/150)%4}
  else if(b.pecking){row=2;col=Math.floor(t/180)%5}
  else {row=2;col=Math.floor(t/180)%5}
  // Atlas frames include complete birds, worms and wings. No overlay artwork.
  ctx.save();
  if(b.vx<-.5){ctx.translate(x,0);ctx.scale(-1,1);ctx.translate(-x,0)}
  const w=flying?58:49,h=flying?43:37;
  // Exact 192x160 isolated frames. Wings, feet and worms are fully contained.
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(atlas,col*192,row*160,192,160,Math.round(x-w/2),Math.round(y-h*.92),w,h);
  ctx.restore();return;
 }
 // Existing illustrated artwork remains the loading/error fallback.
 if(illustratedFaunaReady){
  drawIllustratedFauna('bird',x,y,b.vx<0?'left':'right',flying,time+b.phase*200,
   flying?1.04:.94,flying?'fly':b.pecking?'peck':'rest');
 }
}
// Gentle fictional weather cycle; saved alongside Haigen's other world state.
if(!state.weather||typeof state.weather!=='object')state.weather={mode:'clear',elapsed:0,until:95000,rain:0};
if(!Number.isFinite(state.weather.wetness))state.weather.wetness=0;
function updateWeather(dt){
 const w=state.weather;
 w.elapsed+=dt;
 if(w.elapsed>=w.until){
  w.elapsed=0;
  if(w.mode==='clear'){
   w.mode='rain';w.until=36000+Math.random()*38000;
   notify('🌧️ Rain is pattering through the woods!');
  }else{
   w.mode='clear';w.until=120000+Math.random()*135000;
   notify('🌤️ The rain has stopped. Everything smells fresh.');
  }
 }
 const target=w.mode==='rain'?1:0;
 w.wetness=Math.max(0,Math.min(1,(w.wetness||0)+(target?dt/8000:-dt/100000)));
 w.rain=Math.max(0,Math.min(1,(Number(w.rain)||0)+Math.sign(target-(Number(w.rain)||0))*dt/4500));
}
// Subtle aftermath: reflective track puddles, tiny snails and drying droplets.
function drawWetGround(){
 const wet=state.weather.wetness||0;
 if(wet<.025)return;
 ctx.save();ctx.globalAlpha=wet*.48;
 for(let i=0;i<75;i++){
  const x=WORLD_MIN+70+seeded(14000+i*3)*(WORLD_SPAN-140),y=WORLD_MIN+70+seeded(14001+i*3)*(WORLD_SPAN-140);
  if(Math.abs(x-cam.x)>750||Math.abs(y-cam.y)>610||inPond(x,y,20))continue;
  if(roadDistance(x,y)>95)continue;
  ellipse(x,y,8+seeded(i+14100)*13,3+seeded(i+14101)*3,'#629bac');
  ctx.strokeStyle='#d1e8d7';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(x-6,y-1);ctx.lineTo(x+5,y-1);ctx.stroke();
  if(state.weather.rain>.25&&i%5===0){
   const t=(time*.012+i*17)%35;ctx.strokeStyle='#d5f2f2';ctx.beginPath();
   ctx.ellipse(x,y,2+t*.4,1+t*.15,0,0,Math.PI*2);ctx.stroke();
  }
 }
 ctx.restore();
 // Rain-loving snails wander out, but never become collectible objects.
 for(let i=0;i<13;i++){
  const x=WORLD_MIN+180+seeded(i*5+15550)*(WORLD_SPAN-360),y=WORLD_MIN+180+seeded(i*7+15500)*(WORLD_SPAN-360);
  if(Math.abs(x-cam.x)>740||Math.abs(y-cam.y)>610||inPond(x,y,24))continue;
  const move=Math.sin(time*.00023+i)*7;
  ctx.save();ctx.globalAlpha=wet*.95;
  ellipse(x+move,y+4,11,3,'#284a3e55');
  ellipse(x+move,y,9,4,'#85a278');
  ellipse(x-2+move,y-5,6,7,'#b18a65');
  ctx.strokeStyle='#795d4c';ctx.lineWidth=1.5;ctx.beginPath();
  ctx.arc(x-2+move,y-5,3,0,Math.PI*1.65);ctx.stroke();
  ctx.strokeStyle='#85a278';ctx.lineWidth=1.2;ctx.beginPath();
  ctx.moveTo(x+5+move,y-2);ctx.lineTo(x+7+move,y-8);ctx.moveTo(x+7+move,y-2);ctx.lineTo(x+11+move,y-8);ctx.stroke();
  ctx.restore();
 }
}
function drawPondMist(night){
 if(night<.15)return;
 const opacity=(night-.15)*.16*(1-(state.weather.rain||0)*.55);
 ctx.save();ctx.globalAlpha=opacity;
 for(let i=0;i<7;i++){
  const x=pond.x-pond.rx*.67+i*pond.rx*.23+Math.sin(time*.0003+i)*13;
  const y=pond.y-pond.ry*.12+Math.cos(time*.0004+i)*23;
  ellipse(x,y,75,10,'#b4c4e1');
 }
 ctx.restore();
}
function drawRain(){
 const strength=state.weather.rain;
 if(strength<.025)return;
 const zoom=worldZoom();
 const left=cam.x-W/(2*zoom),top=cam.y-H/(2*zoom),width=W/zoom,height=H/zoom;
 ctx.save();
 ctx.strokeStyle='rgba(190,220,248,'+(strength*.35)+')';
 ctx.lineWidth=1.4;ctx.lineCap='round';
 const count=Math.floor(72*strength);
 const drift=time*.42;
 for(let i=0;i<count;i++){
  const x=left+((seeded(i*3+1840)*width+drift*.21)%width);
  const y=top+((seeded(i*7+1200)*height+drift*(.9+seeded(i+892)*.3))%height);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-6,y+17);ctx.stroke();
 }
 // Raindrops create moving tiny rings where they meet pond water.
 ctx.strokeStyle='rgba(215,246,253,'+(strength*.37)+')';
 for(let i=0;i<22;i++){
  const a=i*2.399,rad=.2+seeded(i+450)*.68,cycle=(time*.025+i*19)%60;
  const x=pond.x+Math.cos(a)*pond.rx*rad,y=pond.y+Math.sin(a)*pond.ry*rad;
  ctx.beginPath();ctx.ellipse(x,y,2+cycle*.15,1+cycle*.05,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
function updateWoodlandCritters(dt){updateFrogs();updateBirds(dt);updateDucks(dt);for(const c of woodlandCritters){if(c.kind==='squirrel'){updateSquirrel(c,dt);continue}if(dist(c,state)<115&&time>c.scaredUntil)c.scaredUntil=time+rand(1900,3300)}}

// A DOM speech bubble is tied to Haigen's screen location, not world pixels.
// Paragraph wrapping, touch visibility and font size remain stable at any zoom.
// V426: prefer above Haigen; if that collides with HUD/controls, use a side safe zone.
let lastVisibleSpeech='';

let incaSpeechLast='',incaSpeechUntil=0,incaSpeechRepeat=0;
function updateIncaSpeech(){
 let el=$('incaSpeech');
 if(!el){el=document.createElement('div');el.id='incaSpeech';el.setAttribute('aria-label','Inca thought');el.className='haigen-speech';el.style.visibility='hidden';document.body.appendChild(el);}
 const a=incaActor,m=state.incaMind,now=performance.now();
 if(!a.ready||a.room||!m||visitorRoom||homeInside||trollStumpInside||mountainInside||uiPanelOpen()){el.style.visibility='hidden';return;}
 const msg=String(m.thought||'');
 if(msg!==incaSpeechLast||now>=incaSpeechRepeat){incaSpeechLast=msg;incaSpeechUntil=now+4500;incaSpeechRepeat=now+18000;el.textContent=msg;}
 const z=worldZoom(),px=(a.x-cam.x)*z+W/2,py=(a.y-cam.y)*z+H/2;
 if(!msg||now>incaSpeechUntil||px<0||px>W||py<0||py>H){el.style.visibility='hidden';return;}
 const pad=Math.min(120,W*.23);let x=clamp(px,pad,W-pad),y=py-142*z-14;
 const haigen=$('haigenSpeech');
 if(haigen&&haigen.style.visibility==='visible'&&Math.abs(x-parseFloat(haigen.style.left))<190&&Math.abs(y-parseFloat(haigen.style.top))<75)y-=65;
 if(y<145){x=clamp(px+(px<W/2?115:-115),pad,W-pad);y=clamp(py-20,145,H-110);}
 el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';el.style.visibility='visible';
}
function updateHaigenSpeech(){
 const el=$('haigenSpeech');
 if(!el)return;
 const show=!visitorRoom&&!homeInside&&!trollStumpInside&&!cameraDetached&&state.autonomy&&autoBubbleTimer>0&&!uiPanelOpen()&&collapseRemaining<=0;
 if(!show){el.style.visibility='hidden';return}
 const zoom=worldZoom();
 const px=(state.x-cam.x)*zoom+W/2;
 const py=(state.y-cam.y)*zoom+H/2;
 if(px<-120||px>W+120||py<-120||py>H+120){el.style.visibility='hidden';return}
 const msg=String(autoBubble||'');
 if(msg!==lastVisibleSpeech){el.textContent=msg;lastVisibleSpeech=msg}
 const padding=Math.min(154,Math.max(16,W*.04));
 const topSafe=Math.min(168,Math.max(96,H*.19));
 const bottomSafe=Math.max(150,H*.24);
 // Clear the full 120-world-unit sprite and its speech pointer at every zoom.
 const headY=py-Math.max(58,120*zoom+12);
 let sx=clamp(px,padding,W-padding);
 let sy=headY;
 // If the preferred head anchor sits inside the HUD band or would cover Haigen's torso, shift aside.
 const coversPlayer=Math.abs(sx-px)<42&&sy>py-36;
 if(sy<topSafe+28||coversPlayer){
  const side=px<W*.55?1:-1;
  sx=clamp(px+side*Math.min(132,W*.32),padding,W-padding);
  sy=clamp(py-18,topSafe+20,H-bottomSafe);
 }else{
  sy=clamp(sy,topSafe+12,H-bottomSafe);
 }
 el.style.left=Math.round(sx)+'px';
 el.style.top=Math.round(sy)+'px';
 el.style.visibility='visible';
}

function ensureWorldLocator(){let el=document.getElementById('worldLocator');if(!el){el=document.createElement('div');el.id='worldLocator';el.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 220px);right:12px;z-index:28;background:#15231ee8;color:#ffe9ae;border:1px solid #b99762;border-radius:9px;padding:7px 10px;font:600 12px system-ui;text-align:right;pointer-events:auto';el.innerHTML='<div id="worldXY"></div><button id="jumpToTroll" style="margin-top:5px;background:#58442e;color:#fff1ce;border:1px solid #b99762;border-radius:5px;padding:5px">🌳 Go to troll stump</button>';document.body.appendChild(el);const krBtn=document.createElement('button');krBtn.id='findKrakkle';krBtn.textContent='🦀 Find Krakkle';krBtn.style.cssText='display:block;margin-top:5px;background:#58442e;color:#fff1ce;border:1px solid #b99762;border-radius:5px;padding:5px';krBtn.onclick=()=>{cam.x=-2500;cam.y=7750;cameraDetached=true;notify('🦀 Camera moved to Krakkle on Saltwick Beach. Haigen continues exploring.');};el.appendChild(krBtn);document.getElementById('jumpToTroll').onclick=()=>{state.x=trollStumpHome.x;state.y=trollStumpHome.y+95;cam.x=state.x;cam.y=state.y;state.autonomy=false;notify('At the troll stump');};}document.getElementById('worldXY').textContent='X '+Math.round(state.x)+' · Y '+Math.round(state.y);}

// V391 woodland floor pass: restrained painterly texture, denser only in wild woodland.
// Stable world-coordinate marks; no tile outlines, image filters or gameplay changes.
// One exact road distance per fixed woodland sample, shared across frames.
const woodlandFloorDistances=new Float64Array(38*33).fill(NaN);
function drawWoodlandFloorV391(nightMix){
 const zoom=worldZoom(),halfW=W/(2*zoom)+110,halfH=H/(2*zoom)+110,step=94;
 const x0=Math.floor((cam.x-halfW)/step),x1=Math.ceil((cam.x+halfW)/step);
 const y0=Math.floor((cam.y-halfH)/step),y1=Math.ceil((cam.y+halfH)/step);
 // Each decorative sample is inside its own 94-unit grid cell. If every
 // sampled cell misses the woodland rectangle, none can draw anything.
 // Keep the original per-sample rbWoodland() check for all visible cells.
 if((x1+1)*step<=0||x0*step>=3500||(y1+1)*step<=0||y0*step>=3100)return;
 const hash=(x,y,k)=>{let v=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};
 ctx.save();ctx.lineCap='round';
 // Grid samples are always inside [gx*step,(gx+1)*step). Clamp only
 // impossible outer grid indices; keep every candidate inside woodland.
 const gxStart=Math.max(x0,0),gxEnd=Math.min(x1,Math.ceil(3500/step)-1);
 const gyStart=Math.max(y0,0),gyEnd=Math.min(y1,Math.ceil(3100/step)-1);
 for(let gx=gxStart;gx<=gxEnd;gx++)for(let gy=gyStart;gy<=gyEnd;gy++){
  const x=gx*step+hash(gx,gy,1)*step,y=gy*step+hash(gx,gy,2)*step;
  if(!rbWoodland(x,y))continue;
  const nearHome=Math.hypot(x-cottage.x,y-cottage.y)<310;
  // Job 233: quieter floor flecks near home so paths and hero read clearly.
  const density=nearHome?.28:.78;
  if(hash(gx,gy,3)>density)continue;
  // Road distance is pure and only used by surviving decorative samples.
  // Avoid scanning every road segment for rejected woodland cells.
  const sampleIndex=gx*33+gy;
  if(Number.isNaN(woodlandFloorDistances[sampleIndex])){
   const routeDistance=roadDistance(x,y);
   woodlandFloorDistances[sampleIndex]=routeDistance;
  }
  const routeDistance=woodlandFloorDistances[sampleIndex];
  const dark=nightMix*.48;
  // Fade floor strokes at road edges rather than drawing grass over the paths.
  const routeFade=coastSmooth(45,125,routeDistance);
  ctx.globalAlpha=(nearHome?.26:.55)*(1-dark)*routeFade;
  for(let j=0;j<(nearHome?2:5);j++){
   const px=x+(hash(gx,gy,j+10)-.5)*65,py=y+(hash(gx,gy,j+20)-.5)*37;
   const len=3+hash(gx,gy,j+30)*7;
   ctx.strokeStyle=j%3===0?'#a49c68':j%3===1?'#294d2b':'#627850';
   ctx.lineWidth=1.2+hash(gx,gy,j+40)*1.6;
   ctx.beginPath();ctx.moveTo(px-len*.55,py+2);ctx.quadraticCurveTo(px,py-len,px+len*.45,py+1);ctx.stroke();
  }
  // Job 9: restrained, deterministic woodland sun flecks; no lighting system changes.
  if(nightMix<.38&&!nearHome&&hash(gx,gy,90)>.88&&routeDistance>115&&
   homesteadPlots.every(p=>Math.hypot(x-p.x,y-p.y)>220)){
   ctx.globalAlpha=.13*(1-nightMix/.38);
   ctx.fillStyle='#e4d8a0';ctx.beginPath();
   ctx.ellipse(x+8,y-7,17,5,-.3,0,Math.PI*2);ctx.fill();
   ctx.beginPath();ctx.ellipse(x-12,y+9,8,2.5,-.3,0,Math.PI*2);ctx.fill();
  }
  // Job 7: sparse, non-colliding woodland fern and moss details.
  // Painted paths are rendered after this floor pass; keep a generous route buffer.
  if(!nearHome&&hash(gx,gy,70)>.76&&routeDistance>115&&
   homesteadPlots.every(p=>Math.hypot(x-p.x,y-p.y)>220)){
   const spread=9+hash(gx,gy,71)*7;
   ctx.globalAlpha=.32*(1-dark);
   ctx.fillStyle='#405d3e';
   ctx.beginPath();ctx.ellipse(x,y+3,spread*1.1,3.2,0,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=hash(gx,gy,72)>.5?'#416c49':'#66835a';
   ctx.lineWidth=1.5;
   for(let leaf=0;leaf<5;leaf++){
    const a=-Math.PI+.4+leaf*(Math.PI-.8)/4;
    // Jobs 10/15: retain the existing frond sway; slow spatial gusts add quiet pauses.
    const gust=Math.max(0,Math.sin(time*.00018+gx*.085+gy*.065));
    const breeze=Math.sin(time*.00065+gx*1.7+gy*2.3+leaf*.45)*(.35+gust*1.65);
    const tipX=x+Math.cos(a)*spread+breeze,tipY=y-5-Math.sin(a)*spread*.75;
    ctx.beginPath();ctx.moveTo(x,y+2);ctx.quadraticCurveTo((x+tipX)/2,tipY-3,tipX,tipY);ctx.stroke();
    ctx.beginPath();ctx.moveTo(tipX-2,tipY+2);ctx.lineTo(tipX+2,tipY-1);ctx.stroke();
   }
  }
  // Jobs 8/17: retain existing litter art; cluster it near real woodland trees.
  if(!nearHome&&hash(gx,gy,80)>.77&&routeDistance>115&&
   homesteadPlots.every(p=>Math.hypot(x-p.x,y-p.y)>220)){
   let nearTree=false;
   const cx=Math.floor(x/solidCellSize),cy=Math.floor(y/solidCellSize);
   for(let dx=-1;dx<=1&&!nearTree;dx++)for(let dy=-1;dy<=1&&!nearTree;dy++){
    for(const o of solidCells.get((cx+dx)+','+(cy+dy))||[]){
     if((o.type==='tree'||o.type==='fir'||o.type==='bareTree')&&
        !state.removed.includes(o.id)&&Math.hypot(x-o.x,y-o.y)<105){nearTree=true;break}
    }
   }
   if(nearTree){
   ctx.globalAlpha=.27*(1-dark);
   ctx.fillStyle='#6b5940';ctx.beginPath();ctx.ellipse(x,y+3,13,4,0,0,Math.PI*2);ctx.fill();
   for(let k=0;k<4;k++){
    const a=hash(gx,gy,81+k)*6.283,px=x+Math.cos(a)*11,py=y+Math.sin(a)*7;
    ctx.fillStyle=k%2?'#87734b':'#9b8659';ctx.beginPath();ctx.ellipse(px,py,3.3,1.4,a,0,Math.PI*2);ctx.fill();
   }
   }
  }
  if(!nearHome&&hash(gx,gy,55)>.79){
   ctx.fillStyle='#a98a55';ctx.globalAlpha=.5*(1-dark);
   for(let j=0;j<3;j++){const a=j*2.3+hash(gx,gy,56)*6.28;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*12,y+Math.sin(a)*8,3.4,1.7,a,0,Math.PI*2);ctx.fill()}
  }
 }
 ctx.restore();
}


// V424: coherent, zoom-aware marsh dressing. Decorative art never blocks movement.
function drawFenDetail(night){
 const z=worldZoom(),left=cam.x-W/(2*z)-120,right=cam.x+W/(2*z)+120;
 const top=cam.y-H/(2*z)-120,bottom=cam.y+H/(2*z)+120;
 const size=105;
 ctx.save();ctx.lineCap='round';
 for(let iy=Math.floor(top/size);iy<=Math.floor(bottom/size);iy++)
 for(let ix=Math.floor(left/size);ix<=Math.floor(right/size);ix++){
  const x=fenPlantX(ix,iy);
  const y=fenPlantY(ix,iy);
  if(expandedRegion(x,y)?.id!=='fen'||fenTrailDistance(x,y)<90||fenArenaDistance(x,y)<220)continue;
  const v=seeded(ix*293+iy*499+9021),wet=fenWater(x,y);
  if(wet>.35){
   ctx.strokeStyle='rgba(145,174,132,.25)';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.ellipse(x,y,13+v*15,5+v*3,0,0,Math.PI*2);ctx.stroke();
   if(v>.25&&v<.8){
    ctx.fillStyle='#728c57';ctx.beginPath();ctx.ellipse(x,y,9+v*5,5+v*3,-.25,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#3e695b';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+13,y-4);ctx.lineTo(x+13,y+4);ctx.closePath();ctx.fill();
    if(v>.6){ctx.fillStyle='#d9c5a3';ctx.beginPath();ctx.arc(x-3,y-2,2.5,0,Math.PI*2);ctx.fill()}
   }
  }else{
   if(v<.65){
    ctx.strokeStyle=v<.3?'#64764c':'#83936a';ctx.lineWidth=2;
    for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(x+k*4,y+5);ctx.quadraticCurveTo(x+k*5-5,y-8-v*8,x+k*6-3,y-16-v*14);ctx.stroke()}
    if(v<.22){ctx.fillStyle='#806e4d';ctx.fillRect(x-2,y-20,4,9)}
   }else{
    
    
   }
  }
 }
 // A raised, uninterrupted route through the heart of the swamp.
 ctx.beginPath();
 for(let y=Math.floor(top/30)*30;y<=bottom+30;y+=30){const x=fenTrailX(y);if(y===Math.floor(top/30)*30)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
 // A narrow, translucent silt fringe softens the raised path against wet ground.
 // The original three path bands and all traversable geometry are unchanged.
 ctx.strokeStyle='#6d7456';ctx.globalAlpha=.24;ctx.lineWidth=250;ctx.stroke();ctx.globalAlpha=1;
 ctx.strokeStyle='#4d503b';ctx.lineWidth=230;ctx.stroke();
 ctx.strokeStyle='#85795b';ctx.lineWidth=200;ctx.stroke();
 ctx.strokeStyle='#a39671';ctx.lineWidth=158;ctx.stroke();

 // Wide, unobstructed fighting grounds for both swamp guardians.
 for(const [bx,by] of [[-3150,450],[-2200,2150]]){
  if(Math.abs(bx-cam.x)>1250||Math.abs(by-cam.y)>1000)continue;
  ctx.fillStyle='#4c5b42';ctx.beginPath();ctx.ellipse(bx,by,345,250,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#788568';ctx.lineWidth=17;ctx.stroke();
  for(let k=0;k<22;k++){const a=k*2.399,r=Math.sqrt((k+1)/23);
   ctx.fillStyle=k%3?'#6b7855':'#405a45';ctx.beginPath();
   ctx.ellipse(bx+Math.cos(a)*r*290,by+Math.sin(a)*r*195,19,8,a,0,Math.PI*2);ctx.fill();
  }
 }
 // Rotten fallen logs, lily patches, ripples and distant mist. All decorative.
 const t=performance.now()*.001;
 for(let i=0;i<115;i++){
  const x=-3890+seeded(54000+i*3)*2300,y=-1480+seeded(54001+i*3)*4600;
  if(expandedRegion(x,y)?.id!=='fen'||Math.abs(x-cam.x)>1050||Math.abs(y-cam.y)>850||fenTrailDistance(x,y)<150||fenArenaDistance(x,y)<330)continue;
  const wet=fenWater(x,y),v=seeded(54002+i*3);
  if(wet>.38){
   ctx.fillStyle='#7f9d60';ctx.beginPath();ctx.ellipse(x,y,8+v*6,5+v*3,-.3,0,Math.PI*1.85);ctx.lineTo(x,y);ctx.fill();
   ctx.strokeStyle='#9cb4a066';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x+13,y+4,17+Math.sin(t+i)*2,7,0,0,Math.PI*2);ctx.stroke();
  }else if(i%4===0){
   ctx.save();ctx.translate(x,y);ctx.rotate(v*2);
   ctx.fillStyle='#293d3288';ctx.beginPath();ctx.ellipse(0,9,70,15,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#594b38';ctx.fillRect(-61,-10,122,20);
   ctx.fillStyle='#827454';ctx.fillRect(-58,-9,116,5);
   for(let j=0;j<5;j++){ctx.strokeStyle='#a09165';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-48+j*24,-7);ctx.lineTo(-42+j*24,7);ctx.stroke()}
   ctx.restore();
  }
  if(i%6===0){ctx.fillStyle='rgba(182,209,188,'+(.035+.018*Math.sin(t*.35+i))+')';ctx.beginPath();ctx.ellipse(x+Math.sin(t*.12+i)*20,y,105,20,0,0,Math.PI*2);ctx.fill();
   if(night>.3){ctx.fillStyle='rgba(203,238,158,'+(night*(.25+.2*Math.sin(t*1.4+i)))+')';ctx.beginPath();ctx.arc(x,y-20+Math.sin(t+i)*8,2.6,0,Math.PI*2);ctx.fill()}
  }
 }
 // Root bridges crossing the shallows at irregular intervals.
 for(let y=-1300;y<3300;y+=740){
  const x=fenTrailX(y);
  if(y<top-80||y>bottom+80)continue;
  ctx.save();ctx.translate(x,y);ctx.rotate(.12);
  ctx.fillStyle='#3c382d';ctx.fillRect(-95,-22,190,44);
  for(let k=-4;k<=4;k++){ctx.fillStyle=k%2?'#77654b':'#89765a';ctx.fillRect(k*20-8,-18,17,36)}
  ctx.strokeStyle='#292f28';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-95,-24);ctx.lineTo(95,-24);ctx.moveTo(-95,24);ctx.lineTo(95,24);ctx.stroke();ctx.restore();
 }
 ctx.restore();
}


// World overhaul #275: deterministic, render-only biome texture clusters.
// World-space hash means visual positions never enter save state or change collisions.
function overhaulBiomeFloor(nightMix){
 // Fewer decorative cells on touch devices, without changing gameplay or saved scenery.
 const mobileScenery=window.matchMedia&&window.matchMedia('(pointer: coarse)').matches;
 const cell=mobileScenery?240:148,extentX=W/(2*worldZoom())+230,extentY=H/(2*worldZoom())+230;
 const hash=(a,b,k)=>seeded(a*71.19+b*193.73+k*31.7);
 const palettes={
  downs:['#8cae61','#587a45','#b4bf75'],desert:['#d4b577','#b68e59','#f2d99a'],
  coast:['#d5bd87','#9f9771','#eee0ae'],wasteland:['#77736c','#504e4b','#9a8875'],
  snow:['#b7cbd0','#8da5af','#eff4eb'],fen:['#4c6a59','#34594d','#81937a'],
  rainforest:['#285b43','#1c4938','#63936b'],eastDunes:['#d6b47c','#ad8b56','#efd49a']
 };
 const minX=Math.floor((cam.x-extentX)/cell),maxX=Math.ceil((cam.x+extentX)/cell);
 const minY=Math.floor((cam.y-extentY)/cell),maxY=Math.ceil((cam.y+extentY)/cell);
 ctx.save();ctx.globalAlpha*=1-nightMix*.34;ctx.lineCap='round';
 for(let gy=minY;gy<=maxY;gy++)for(let gx=minX;gx<=maxX;gx++){
  const x=gx*cell+hash(gx,gy,1)*cell,y=gy*cell+hash(gx,gy,2)*cell;
  const r=expandedRegion(x,y);if(!r)continue;const id=r.id,p=palettes[id]||['#577c4f','#385b40','#8b9b5e'];
  // Cluster instead of uniform noise: one broad footprint, then local grouped details.
  const radius=18+hash(gx,gy,3)*48,ry=9+hash(gx,gy,4)*24;

  // Landscape composition: a few deterministic clustered silhouettes per biome.
  // All silhouettes are ground decals, not new objects or collision footprints.
  const landmark=hash(gx,gy,91),group=hash(Math.floor(gx/3),Math.floor(gy/3),92);
  if(landmark>.68&&group>.34){
   const ox=x+(hash(gx,gy,93)-.5)*42,oy=y+(hash(gx,gy,94)-.5)*20;
   ctx.save();ctx.translate(ox,oy);
   const stone=id==='snow'||id==='wasteland'||id==='desert'||id==='eastDunes';
   if(id==='coast'){
    // Beachcombing details: a few shells, starfish and sea-worn driftwood pieces.
    // Ground-only decoration; no extra resource nodes or collision.
    for(let k=0;k<3;k++){
     const bx=(k-1)*23+hash(gx,gy,100+k)*7,by=(k%2)*9;
     const shape=hash(gx,gy,115+k);
     if(shape<.23){
      ctx.fillStyle='#c68163';ctx.beginPath();
      for(let arm=0;arm<10;arm++){const a=-Math.PI/2+arm*Math.PI/5,rad=arm%2?3.8:10;const xx=bx+Math.cos(a)*rad,yy=by+Math.sin(a)*rad;if(!arm)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.closePath();ctx.fill();
      ctx.fillStyle='#f4caa6';ctx.fillRect(bx-1,by-1,2,2);
     }else if(shape<.83){
      ctx.fillStyle=shape<.5?'#f1dfc4':'#dfb69f';ctx.beginPath();ctx.ellipse(bx,by,10,7,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#b48d7c';ctx.lineWidth=1;
      for(let rib=-2;rib<=2;rib++){ctx.beginPath();ctx.moveTo(bx,by+5);ctx.lineTo(bx+rib*3,by-6);ctx.stroke();}
     }else{
      ctx.strokeStyle='#b9a27e';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(bx-10,by+3);ctx.quadraticCurveTo(bx,by-3,bx+11,by);ctx.stroke();
     }
    }
   }else if(stone){
    const stoneBase=id==='snow'?'#728993':id==='wasteland'?'#55504b':id==='coast'?'#958b78':'#ac8c63';
    const stoneLight=id==='snow'?'#d6e6e8':id==='wasteland'?'#948578':id==='coast'?'#c4b8a0':'#dec398';
    for(let k=0;k<3;k++){
     const bx=(k-1)*13+hash(gx,gy,100+k)*7,by=k%2*7,sz=7+hash(gx,gy,110+k)*9;
     ctx.fillStyle=stoneBase;ctx.beginPath();ctx.moveTo(bx-sz,by+4);ctx.lineTo(bx-sz*.6,by-sz*.55);ctx.lineTo(bx+sz*.35,by-sz);ctx.lineTo(bx+sz,by+2);ctx.closePath();ctx.fill();
     ctx.fillStyle=stoneLight;ctx.beginPath();ctx.moveTo(bx-sz*.6,by-sz*.55);ctx.lineTo(bx+sz*.35,by-sz);ctx.lineTo(bx,by-sz*.3);ctx.closePath();ctx.fill();
    }
   }else{
    const dark=id==='fen'?'#263d35':id==='rainforest'?'#194330':id==='woodland'?'#31543b':'#4b6841';
    const light=id==='fen'?'#6d8870':id==='rainforest'?'#3b8159':id==='woodland'?'#67945b':'#89a65b';
    for(let k=0;k<4;k++){
     const bx=(k-1.5)*12+hash(gx,gy,120+k)*5,by=k%2*5,sz=8+hash(gx,gy,130+k)*9;
     
     ctx.fillStyle=light;ctx.fillRect(bx-3,by-sz*.4,5+sz*.45,3);
     if(id==='fen'){ctx.strokeStyle='#9caa79';ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx-3,by-sz*1.3);ctx.stroke();}
     if(id==='rainforest'){ctx.fillStyle='#a1b778';ctx.fillRect(bx+3,by-sz*.5,4,4);}
    }
   }
   ctx.restore();
  }
  const count=(mobileScenery?1:3)+Math.floor(hash(gx,gy,7)*(mobileScenery?3:5));
  for(let n=0;n<count;n++){
   const px=x+(hash(gx,gy,n+10)-.5)*radius*1.65;
   const py=y+(hash(gx,gy,n+20)-.5)*ry*1.8;
   const h=3+hash(gx,gy,n+30)*8;
   ctx.strokeStyle=p[n%3];ctx.fillStyle=p[(n+1)%3];
   if(id==='desert'||id==='eastDunes'||id==='coast'){
    ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px-7,py+2);ctx.quadraticCurveTo(px,py-2-h*.4,px+10,py);ctx.stroke();
    if(n%3===0){ctx.fillRect(px,py,3,2);ctx.fillRect(px+6,py+2,2,2)}
   }else if(id==='snow'){
    ctx.fillRect(px,py,5+h*.6,2);ctx.fillRect(px+3,py-2,2,2);
   }else if(id==='wasteland'){
    ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px-4,py+3);ctx.lineTo(px+1,py-h*.5);ctx.lineTo(px+6,py+1);ctx.stroke();
   }else if(id==='fen'){
    ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py+4);ctx.lineTo(px-2,py-h);ctx.moveTo(px+3,py+3);ctx.lineTo(px+5,py-h*.8);ctx.stroke();
   }else{
    ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(px,py+3);ctx.lineTo(px-3,py-h);ctx.moveTo(px,py+3);ctx.lineTo(px+4,py-h*.75);ctx.stroke();
    if(id==='rainforest'&&n%3===0){ctx.fillRect(px-5,py-h,7,3)}
   }
  }
 }
 ctx.restore();
}
// Static scenery chunk index: keep original object identities and ordering for saves and depth ties.
const sceneryChunkSize=512;
let sceneryChunkIndex=null,sceneryChunkCount=-1;
function sceneryInView(x,y,halfW,halfH){
 if(!sceneryChunkIndex||sceneryChunkCount!==objects.length){
  sceneryChunkIndex=new Map();sceneryChunkCount=objects.length;
  objects.forEach((o,i)=>{const key=Math.floor(o.x/sceneryChunkSize)+','+Math.floor(o.y/sceneryChunkSize);if(!sceneryChunkIndex.has(key))sceneryChunkIndex.set(key,[]);sceneryChunkIndex.get(key).push({o,i})});
 }
 const found=[];
 for(let cy=Math.floor((y-halfH)/sceneryChunkSize);cy<=Math.floor((y+halfH)/sceneryChunkSize);cy++)
  for(let cx=Math.floor((x-halfW)/sceneryChunkSize);cx<=Math.floor((x+halfW)/sceneryChunkSize);cx++){
   const bucket=sceneryChunkIndex.get(cx+','+cy);if(bucket)for(const entry of bucket)found.push(entry);
  }
 return found.sort((a,b)=>a.i-b.i).map(entry=>entry.o);
}
function draw(){if(frostholdRoom){drawFrostholdRoom();return}ensureWorldLocator();const energyHud=$('energyMeter');if(energyHud)energyHud.textContent='💤 Energy '+Math.ceil(state.energy)+'/100'+(state.resting?' · Resting':'');const questHud=$('campQuestHud');if(questHud)questHud.textContent=state.campClearingDone?'🏕️ Campsite secure ✓':'🏕️ Clear campsite '+state.campClearingPicked.length+'/'+campDebris.length+' · X Collect brush';const homeHud=$('homesteadHud');if(homeHud)homeHud.textContent='🪵 '+state.wood+'/'+woodCarryLimit+' · 📦 '+state.woodStored+'/'+woodStoreLimit()+' · 🪨 '+state.stone+' · 🥚 '+state.eggs+' · 🐟 '+state.fish+' · 🥩 '+state.rawMeat+' · 🥕 '+state.vegetables+' · 🩵 '+state.medicinalMushrooms+' · 🧪 '+state.antidotes;const restButton=$('restBtn');if(restButton)restButton.textContent=state.resting?'🌤️ Wake up':'💤 Rest';const dayHud=$('day');if(dayHud)dayHud.title=state.weather?.mode==='rain'?'Rain falling over Haigen’s world':'Clear weather';const hungerHud=$('hungerMeter');if(hungerHud){hungerHud.textContent='🍲 Hunger '+Math.ceil(state.hunger)+'/100';hungerHud.style.color=state.hunger<=20?'#ff9990':state.hunger<=45?'#ffd47b':'#f3d18b'}const hp=$('lifeMeter'),fill=$('lifeFill');if(hp&&fill){hp.firstChild.textContent='❤️ Health '+Math.ceil(state.health)+'/100'+(state.poisonMs>0?' · 🟢 POISONED':'')+(collapseRemaining>0?' · 💤 RESCUE':'');hp.setAttribute('aria-valuenow',String(Math.ceil(state.health)));fill.style.width=state.health+'%';fill.style.background=state.health>60?'#73c977':state.health>30?'#e9bd59':'#e35c55'}ctx.clearRect(0,0,W,H);const zoom=worldZoom();ctx.save();ctx.translate(W/2,H/2);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);
 if(cameraZoom<.18){drawWideCamera(zoom);ctx.restore();$('haigenSpeech').style.visibility='hidden';return}
 const nightMix=0;ctx.fillStyle=mixColour('#7f9f64','#283c65',nightMix);ctx.fillRect(cam.x-W/(2*zoom)-120,cam.y-H/(2*zoom)-120,W/zoom+240,H/zoom+240);drawExpandedTerrain(nightMix);drawFenDetail(nightMix);overhaulBiomeFloor(nightMix);drawEmberGround();ctx.save();/* V154: do not clip actors and shoreline to obsolete original-island outline; expanded coast lies beyond it. *//* Woodland floor now baked into continuous terrain; retire cell overlays. */if(!woodlandFloorTile)drawHomesteadStyleLock(nightMix);if(!draw.groundPatchLayout){draw.groundPatchLayout=Array.from({length:410},(_,i)=>({x:WORLD_MIN+seeded(i+950)*WORLD_SPAN,y:WORLD_MIN+seeded(i+1200)*WORLD_SPAN,rx:30+seeded(i+800)*90,ry:18+seeded(i+700)*65,shade:i%2}))}for(const p of draw.groundPatchLayout){if(Math.abs(p.x-cam.x)>1100||Math.abs(p.y-cam.y)>850||expandedRegion(p.x,p.y)||!expandedRegion(p.x,p.y))continue;ellipse(p.x,p.y,p.rx,p.ry,mixColour(p.shade?'#8bb06c':'#648c58',p.shade?'#2f4658':'#39547c',nightMix)+'66')}for(const l of landmarks){if(Math.abs(l.x-cam.x)>1300||Math.abs(l.y-cam.y)>1000||(woodlandFloorTile&&rbWoodland(l.x,l.y)))continue;ctx.save();ctx.translate(l.x,l.y);ctx.scale(l.kind==='highlands'?620:510,l.kind==='highlands'?400:360);
const tint=ctx.createRadialGradient(0,0,.04,0,0,1),shade=l.kind==='highlands'?'#829480':l.kind==='marsh'?'#6e9d83':'#5b9564';
tint.addColorStop(0,shade+'cc');tint.addColorStop(.67,shade+'77');tint.addColorStop(1,shade+'00');
ctx.fillStyle=tint;ctx.fillRect(-1,-1,2,2);ctx.restore();for(const p of l.detailOffsets){const px=l.x+p.x,py=l.y+p.y;if(!expandedRegion(px,py))continue;if(l.kind==='highlands'){poly([[px-42,py+20],[px,py-62],[px+44,py+20]],p.shape?'#a6aaa0':'#c1bdb0')}else if(l.kind==='marsh'){ellipse(px,py,32,14,p.shade?'#80b9a4':'#507f6b')}else{ellipse(px,py-28,32,42,p.shade?'#477c4e':'#396a49')}}ctx.fillStyle='#f5e5b5';ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.fillText(l.name,l.x,l.y-285)}sacredGrovePath();path();sacredGroveGround();drawWetGround();drawEasternIslandLandmarks();if(window.__gloamAddon)window.__gloamAddon.drawGround();if(window.__thrummaw)window.__thrummaw.ground();if(window.__krakkle)window.__krakkle.draw();if(window.__swampBosses)window.__swampBosses.draw();drawCampDecor();drawDigPatches();drawMountainRiver(nightMix);lakeShape(1.055);ctx.fillStyle='#d9c89c';ctx.fill();lakeShape();ctx.fillStyle=mixColour('#69b6bd','#446b91',nightMix);ctx.fill();ctx.save();// V266: the cabin's eastern approach is a broad shallow shelf; depths migrate west.
lakeShape();ctx.clip();
ctx.save();ctx.translate(-360,-110);
lakeShape(.73);ctx.fillStyle=mixColour('#398eaa','#37577c',nightMix);ctx.fill();
ctx.restore();
// V278: extend the medium-depth blue as a curved inlet around the island,
// without painting over the island itself.
ctx.save();ctx.beginPath();
ctx.moveTo(lakeIsland.x-320,lakeIsland.y-235);
ctx.bezierCurveTo(lakeIsland.x-90,lakeIsland.y-340,lakeIsland.x+235,lakeIsland.y-270,lakeIsland.x+320,lakeIsland.y-85);
ctx.bezierCurveTo(lakeIsland.x+360,lakeIsland.y+100,lakeIsland.x+180,lakeIsland.y+250,lakeIsland.x-90,lakeIsland.y+230);
ctx.bezierCurveTo(lakeIsland.x-270,lakeIsland.y+215,lakeIsland.x-355,lakeIsland.y+100,lakeIsland.x-320,lakeIsland.y-235);
ctx.closePath();ctx.fillStyle=mixColour('#398eaa','#37577c',nightMix);ctx.fill();
ctx.restore();
ctx.save();ctx.translate(-610,-160);
lakeShape(.44);ctx.fillStyle=mixColour('#236c91','#243c68',nightMix);ctx.fill();
ctx.restore();ctx.restore();
// V282: soft rounded river entry, avoiding the old sharp triangular fan.
ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
const mouth=mountainRiverPoints.slice(-8);
ctx.beginPath();mouth.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
ctx.strokeStyle=mixColour('#398eaa','#37577c',nightMix);ctx.lineWidth=150;ctx.stroke();
ctx.restore();
drawLilyBeds(zoom);drawLakeHabitat();drawFrogNursery();drawPondMist(nightMix);// V290: persistent schooling fish. Positions and headings are advanced incrementally;
// no trigonometric location resets, teleports, or edge-based pop-in/pop-out.
// Job 228: Nordic 16-bit lake fish species. Runtime schools only — fishLifecycle save schema unchanged.
const lakeFishSpeciesCatalog={
 perch:{id:'perch',body:'#9a8538',belly:'#e4d28a',stripe:'#4a3c1c',eye:'#101820',outline:'#2a2416',len:22,ht:10,space:18,speed:46,depth:[.35,.78]},
 char:{id:'char',body:'#2f6a66',belly:'#b6ebe0',stripe:'#1a3836',eye:'#0c1418',outline:'#142426',len:24,ht:10,space:24,speed:42,depth:[.18,.55]},
 minnow:{id:'minnow',body:'#b7c2c8',belly:'#f4f8fa',stripe:'#7a8890',eye:'#152028',outline:'#3a454c',len:15,ht:7,space:13,speed:52,depth:[.62,.95]},
 pikelet:{id:'pikelet',body:'#4e6644',belly:'#d0e0a8',stripe:'#2c3a26',eye:'#101810',outline:'#1c2818',len:34,ht:9,space:38,speed:48,depth:[.4,.88]}
};
function pickLakeFishSpecies(x,y,seed){
 const depth=lakeLevel(x,y);
 const roll=seeded(seed+11);
 if(roll>.92&&depth>.4&&depth<.9)return 'pikelet';
 if(depth>.7)return roll>.45?'minnow':'perch';
 if(depth<.4)return roll>.35?'char':'perch';
 return roll>.55?'perch':(roll>.25?'char':'minnow');
}
function makeLakeFishSchool(s,x,y,heading,count,sizeBase){
 const species=pickLakeFishSpecies(x,y,s*91+Math.floor(x)+Math.floor(y));
 const catalog=lakeFishSpeciesCatalog[species];
 const n=species==='pikelet'?1+((s+count)%2):count;
 return {x,y,heading,turn:0,wander:s*1.73,species,
  fish:Array.from({length:n},(_,j)=>({
   x:x+Math.cos(j*2.4)*j*(catalog.space*.35),
   y:y+Math.sin(j*2.4)*j*(catalog.space*.35),
   heading,phase:s*3.1+j*1.4,
   size:(sizeBase||.85)+seeded(s*37+j+221)*.35*(species==='minnow'?.8:species==='pikelet'?1.2:1),
   species
  }))};
}
if(!draw.lakeFishSchools){
 draw.lakeFishSchools=Array.from({length:14},(_,s)=>{
  const a=s*2.399963+.25, r=.17+.072*(s%9);
  const x=pond.x+Math.cos(a)*pond.rx*lakeRadius(a)*r;
  const y=pond.y+Math.sin(a)*pond.ry*lakeRadius(a)*r;
  const heading=a+Math.PI/2;
  return makeLakeFishSchool(s,x,y,heading,6+s%5,.7);
 });
 draw.lakeFishLastTime=time;
}
// V292: freshwater fish life cycle. Game-time incubation is deliberately accelerated.
// Clutches and generations are held in state so ordinary save/load retains them.
if(!state.fishLifecycle||typeof state.fishLifecycle!=='object')state.fishLifecycle={clutches:[],nextSpawn:time+75000,spawned:0};
const fishLife=state.fishLifecycle;
if(!Array.isArray(fishLife.clutches))fishLife.clutches=[];
if(!Number.isFinite(fishLife.nextSpawn))fishLife.nextSpawn=time+75000;
if(!Number.isFinite(fishLife.spawned))fishLife.spawned=0;
if(!Number.isFinite(fishLife.lastTime))fishLife.lastTime=time;
const fishLifeDt=Math.max(0,Math.min(200,time-fishLife.lastTime));
fishLife.lastTime=time;
fishLife.clutches=fishLife.clutches.filter(c=>c&&Number.isFinite(c.x)&&Number.isFinite(c.y)&&Number.isFinite(c.age)&&c.age<650000);
for(const clutch of fishLife.clutches){
 clutch.age+=fishLifeDt;
 if(clutch.age>510000&&!clutch.recruited){
  clutch.recruited=true;
  // Juveniles mature into a small, independent roaming shoal.
  if(draw.lakeFishSchools.length<24){
   const s=draw.lakeFishSchools.length,a=clutch.id*2.39996;
   const heading=a+.5,x=clutch.x,y=clutch.y;
   draw.lakeFishSchools.push(makeLakeFishSchool(s,x,y,heading,3+clutch.id%3,.55));
  }
 }
}
if(time>=fishLife.nextSpawn){
 fishLife.nextSpawn=time+150000+seeded(fishLife.spawned+87)*90000;
 if(draw.lakeFishSchools.length<24&&fishLife.clutches.filter(c=>c.age<510000).length<6){
  const id=++fishLife.spawned;
  // Spawn on the eastern shallow shelf among aquatic plants, not in open water.
  let site=null;
  for(let k=0;k<eastReedSamples.length;k++){
   const p=eastReedSamples[(id*41+k*7)%eastReedSamples.length];
   if(p&&safeLakeShallows(p.x,p.y)&&!onLakeIsland(p.x,p.y)){site=p;break}
  }
  if(site)fishLife.clutches.push({id,x:site.x,y:site.y,age:0,recruited:false});
 }
}
drawLakeFish();
drawFishNursery();
drawOspreyFamily();
function drawOspreyFamily(){
 // V293: one territorial osprey pair; real prey removal, nesting and fledging.
 // Game-time breeding is accelerated; young disperse to avoid runaway predators.
 if(!state.ospreyFamily||typeof state.ospreyFamily!=='object')
  state.ospreyFamily={age:0,stage:'courting',food:0,catches:0,chicks:0,cycles:0,lastTime:time};
 const family=state.ospreyFamily;
 if(!Number.isFinite(family.age))family.age=0;
 if(!Number.isFinite(family.food))family.food=0;
 if(!Number.isFinite(family.catches))family.catches=0;
 if(!Number.isFinite(family.cycles))family.cycles=0;
 const dt=Math.max(0,Math.min(80,time-(family.lastTime||time)))/1000;
 family.lastTime=time;
 family.age+=dt;
 // V294: ospreys claim the central mini-island; no duck nesting here.
 const nestX=lakeIsland.x,nestY=lakeIsland.y-10;
 const schools=draw.lakeFishSchools||[];
 const phase=family.age;
 const stages=['courting','eggs','chicks','fledglings'];
 const cycleDuration=540;
 const cycleTime=phase%cycleDuration;
 family.stage=cycleTime<80?'courting':cycleTime<185?'eggs':cycleTime<380?'chicks':'fledglings';
 family.cycles=Math.floor(phase/cycleDuration);
 // Hunting success is tied to actual shoals, with a long cooldown.
 // Excess fish are preferred, but parents can also feed on a healthy baseline stock.
 if(!Number.isFinite(family.nextHunt))family.nextHunt=phase+22;
 if(!Number.isFinite(family.huntTarget))family.huntTarget=0;
 if(phase>=family.nextHunt){
  family.nextHunt=phase+38+seeded(Math.floor(phase)+family.catches)*26;
  if(schools.length>0){
   let idx=0;
   for(let k=1;k<schools.length;k++)if(schools[k].fish.length>schools[idx].fish.length)idx=k;
   const prey=schools[idx];
   family.huntTarget=idx;
   // One captured fish per successful hunt; fish population genuinely decreases.
   if(prey.fish.length>3){prey.fish.pop();family.food++;family.catches++}
   else if(schools.length>6){schools.splice(idx,1);family.food++;family.catches++}
  }
 }
 // Chicks only thrive if the parents bring back enough real fish.
 family.chicks=family.stage==='chicks'||family.stage==='fledglings'
  ?Math.min(2,Math.floor(family.food/3)):0;
 // Dispersal: fledglings depart, no permanent accumulation of hunting adults.
 if(cycleTime<dt&&family.cycles>0)family.food=0;
 // Raised nesting platform on the island, visible above its grassy surface.
 ctx.save();ctx.translate(nestX,nestY);
 ctx.fillStyle='#63523e';ctx.fillRect(-7,-65,14,56);
 ctx.strokeStyle='#8b7250';ctx.lineWidth=6;ctx.beginPath();
 ctx.moveTo(-32,-50);ctx.lineTo(32,-50);ctx.moveTo(-23,-38);ctx.lineTo(23,-38);ctx.stroke();
 ctx.translate(0,-64);
 ellipse(0,0,45,14,'#554633');
 for(let k=0;k<16;k++){
  const a=k*2.39996;
  ctx.strokeStyle=k%2?'#806747':'#a08758';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(Math.cos(a)*38,Math.sin(a)*9);
  ctx.lineTo(Math.cos(a+1.1)*42,Math.sin(a+1.1)*12);ctx.stroke();
 }
 if(family.stage==='eggs'){
  ellipse(-9,-3,5,7,'#e8d9b3');ellipse(6,-4,5,7,'#e8d9b3');
 }else if(family.stage==='chicks'&&family.chicks){
  for(let j=0;j<family.chicks;j++){
   if(drawOspreySprite(4,-12+j*24,-10,0,25))continue;
   ellipse(-10+j*20,-8,9,11,'#b7aa8d');
   ellipse(-10+j*20,-14,5,5,'#ddd3b9');
   poly([[-5+j*20,-14],[2+j*20,-12],[-5+j*20,-10]],'#d1a44c');
  }
 }
 ctx.restore();
 // Two parents fly on continuous paths. Diving is a smooth approach to actual fish,
 // not an instantaneous visual teleport.
 for(let bird=0;bird<2;bird++){
  const t=phase*(.38+bird*.045)+bird*2.7;
  const target=schools.length?schools[(family.huntTarget+bird)%schools.length]:null;
  const hunting=(t%45)>19&&(t%45)<35&&!!target;
  const mix=hunting?Math.sin(Math.PI*((t%45)-19)/16):0;
  const patrolX=nestX+Math.cos(t*.33+bird*2.5)*(280+bird*95);
  const patrolY=nestY+Math.sin(t*.41+bird*2.5)*(170+bird*65);
  const x=patrolX*(1-mix)+(target?target.x:patrolX)*mix;
  const y=patrolY*(1-mix)+(target?target.y:patrolY)*mix;
  const airY=y-26*(1-mix);
  const previous=ospreyFlightHistory[bird];
  let heading=previous?.heading??Math.atan2(-Math.sin(t*.33+bird*2.5)*.33*(280+bird*95),-Math.cos(t*.41+bird*2.5)*.41*(170+bird*65));
  if(previous&&Math.hypot(x-previous.x,airY-previous.y)>.001)
   heading=Math.atan2(x-previous.x,previous.y-airY);
  ospreyFlightHistory[bird]={x,y:airY,heading};
  const beat=(phase*.88+bird*.43)%2.4;
  const pose=mix>.67?3:beat<1?[0,1,0,2][Math.floor(beat*4)]:0;
  if(drawOspreySprite(pose,x,airY,heading,132))continue;
  const wing=Math.sin(time*.009+bird*1.3)*10;
  ctx.save();ctx.translate(x,y-26*(1-mix));ctx.rotate(Math.sin(t*.4)*.25);
  // Wide articulated wings, pale head, dark eye stripe and hooked beak.
  poly([[-4,0],[-33,-14-wing],[-58,-10-wing*.6],[-34,3]],'#5b4a3c');
  poly([[4,0],[33,-14-wing],[58,-10-wing*.6],[34,3]],'#5b4a3c');
  ellipse(0,0,11,17,'#e5e1d0');ellipse(0,-12,8,8,'#f1e9d5');
  ellipse(-5,-13,2,2,'#292e2a');ellipse(5,-13,2,2,'#292e2a');
  poly([[-3,-19],[3,-19],[0,-25]],'#c4a14e');
  poly([[-5,13],[0,24],[5,13]],'#655346');
  ctx.restore();
 }
 // Young practise short flights around the nest before dispersal.
 if(family.stage==='fledglings'&&family.chicks){
  for(let j=0;j<family.chicks;j++){
   const t=phase*1.3+j*Math.PI;
   const x=nestX+Math.cos(t)*75,y=nestY+Math.sin(t)*46-12;
   if(drawOspreySprite(5,x,y,Math.atan2(-75*Math.sin(t),-46*Math.cos(t)),61))continue;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t)*.3);
   ellipse(0,0,7,10,'#c4b69d');
   poly([[-4,0],[-17,-6*Math.sin(t*4)-7],[-9,4]],'#695b4d');
   poly([[4,0],[17,-6*Math.sin(t*4)-7],[9,4]],'#695b4d');
   ctx.restore();
  }
 }
}
function drawNordicFishSprite(fish,speciesId,alpha){
 const spec=lakeFishSpeciesCatalog[speciesId]||lakeFishSpeciesCatalog.perch;
 const beat=Math.sin(time*.02+(fish.phase||0));
 ctx.save();
 ctx.translate(fish.x,fish.y);
 ctx.rotate(fish.heading||0);
 ctx.imageSmoothingEnabled=false;
 ctx.globalAlpha=alpha==null?.94:alpha;
 const sc=(fish.size||1)*1.45;
 ctx.scale(sc,sc);
 const out=spec.outline||'#1d2420';
 // Depth shadow
 ctx.fillStyle='#16384a55';ctx.fillRect(-6,4,14,4);
 // Pixel fish facing +X: tapered head, full mid, forked tail with beat.
 const rows=[
  [ -10, -1, 3, 2],[ -9, -2, 5, 4],[ -7, -3, 8, 6],[ -4, -3, 10, 6],[ 2, -2, 7, 4],[ 6, -1, 4, 2]
 ];
 // outline
 ctx.fillStyle=out;
 for(const [x,y,w,h] of rows)ctx.fillRect(x-1,y-1,w+2,h+2);
 // forked tail
 ctx.fillRect(-14,-3+beat,4,2);ctx.fillRect(-14,1+beat,4,2);ctx.fillRect(-12,-2+beat,3,4);
 // body fill
 ctx.fillStyle=spec.body;
 for(const [x,y,w,h] of rows)ctx.fillRect(x,y,w,h);
 ctx.fillRect(-13,-2+beat,3,1);ctx.fillRect(-13,1+beat,3,1);
 // belly band
 ctx.fillStyle=spec.belly;ctx.fillRect(-6,1,12,2);ctx.fillRect(-3,2,8,1);
 // species accents
 if(spec.id==='perch'){ctx.fillStyle=spec.stripe;for(let k=0;k<3;k++)ctx.fillRect(-5+k*4,-2,2,5)}
 else if(spec.id==='char'){ctx.fillStyle=spec.stripe;ctx.fillRect(-8,-3,14,1);ctx.fillStyle='#e0b56a';for(let k=0;k<4;k++)ctx.fillRect(-4+k*3,0,1,1)}
 else if(spec.id==='pikelet'){ctx.fillStyle=spec.stripe;ctx.fillRect(-9,0,16,1);ctx.fillRect(4,-4,2,3)}
 else{ctx.fillStyle='#ffffffcc';ctx.fillRect(-1,-2,5,1)}
 // dorsal + eye + snout tip
 ctx.fillStyle=spec.body;ctx.fillRect(-1,-5,4,2);
 ctx.fillStyle=spec.eye;ctx.fillRect(7,-1,2,2);
 ctx.fillStyle='#f7fbff';ctx.fillRect(7,-1,1,1);
 ctx.fillStyle=spec.belly;ctx.fillRect(9,-1,2,2);
 ctx.restore();
}
function drawFishNursery(){
 for(const clutch of fishLife.clutches){
  if(clutch.age>=510000)continue;
  const age=clutch.age;
  // Eggs 0-90s, yolk-sac larvae 90-150s, fry 150-330s, juveniles 330-510s.
  const stage=age<90000?0:age<150000?1:age<330000?2:3;
  const survivors=stage===0?15:stage===1?11:stage===2?8:5;
  const nurserySpecies=pickLakeFishSpecies(clutch.x,clutch.y,clutch.id*17);
  for(let j=0;j<survivors;j++){
   const angle=j*2.399963+clutch.id*.4;
   const spread=stage===0?5+Math.sqrt(j)*3:stage===1?10+Math.sqrt(j)*5:
    stage===2?16+Math.sqrt(j)*8:26+Math.sqrt(j)*11;
   const drift=stage<2?0:Math.sin(time*.001+j*1.7+clutch.id)*12;
   const x=clutch.x+Math.cos(angle)*spread+drift;
   const y=clutch.y+Math.sin(angle)*spread+Math.cos(time*.0009+j)*6*(stage>=2);
   if(!inPond(x,y)||onLakeIsland(x,y))continue;
   if(stage===0){ctx.save();ctx.globalAlpha=.72;ellipse(x,y,2.8,2.8,'#d9c99a');ellipse(x-.5,y-.5,.8,.8,'#806e50');ctx.restore()}
   else if(stage===1){ctx.save();ctx.globalAlpha=.72;ellipse(x,y,4,2,'#c8d1ac');ellipse(x+2,y,1.5,1.5,'#e3cb88');ctx.restore()}
   else{
    drawNordicFishSprite({x,y,heading:angle+.4*Math.sin(time*.001+j),phase:j+clutch.id,size:stage===2?.35:.55},nurserySpecies,.78);
   }
  }
 }
}
function lakeFishThreats(){
 const threats=[];
 if(state.raftAfloat||state.skiffAtSea)threats.push({x:state.x,y:state.y,r:state.skiffAtSea?120:95});
 else if(walkingLakeLevel(state.x,state.y)<1)threats.push({x:state.x,y:state.y,r:72});
 if(state.raftBuilt&&!state.raftAfloat){
  try{const r=raftEnds();if(r&&r.ready){const p=(state.raftBerth==='island'?r.b:r.a);if(p)threats.push({x:p.x,y:p.y,r:55})}}catch(e){}
 }
 return threats;
}
function drawLakeFish(){
 const schools=draw.lakeFishSchools;
 const dt=Math.max(0,Math.min(50,time-draw.lakeFishLastTime||0))/1000;
 draw.lakeFishLastTime=time;
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const safe=(x,y,margin=.98)=>lakeLevel(x,y)<margin&&!onLakeIsland(x,y);
 const threats=lakeFishThreats();
 const viewPad=220;
 const camX=cam?.x??state.x,camY=cam?.y??state.y;
 const halfW=(typeof W==='number'?W:900)/(typeof zoom==='number'&&zoom?zoom:1)/2+viewPad;
 const halfH=(typeof H==='number'?H:1600)/(typeof zoom==='number'&&zoom?zoom:1)/2+viewPad;
 for(let s=0;s<schools.length;s++){
  const school=schools[s];
  if(!school.species)school.species=pickLakeFishSpecies(school.x,school.y,s*17);
  const catalog=lakeFishSpeciesCatalog[school.species]||lakeFishSpeciesCatalog.perch;
  const onScreen=Math.abs(school.x-camX)<halfW&&Math.abs(school.y-camY)<halfH;
  if(dt){
   school.wander+=dt*(.13+.025*s);
   const wanderTurn=Math.sin(school.wander*1.4+s)*.55+
    Math.sin(school.wander*.71+s*2.1)*.36;
   let desired=school.heading+wanderTurn*dt*1.7;
   // Prefer each species' depth band.
   const depthNow=lakeLevel(school.x,school.y);
   const [dMin,dMax]=catalog.depth;
   if(depthNow<dMin||depthNow>dMax){
    const towardCentre=Math.atan2(pond.y-school.y,pond.x-school.x);
    desired=depthNow>dMax?towardCentre:towardCentre+Math.PI;
   }
   // Look ahead, steer away from banks and the island before reaching them.
   const look=200;
   const aheadX=school.x+Math.cos(school.heading)*look;
   const aheadY=school.y+Math.sin(school.heading)*look;
   if(!safe(aheadX,aheadY,.92)){
    const towardCentre=Math.atan2(pond.y-school.y,pond.x-school.x);
    const left=school.heading+.85,right=school.heading-.85;
    const leftSafe=safe(school.x+Math.cos(left)*look,school.y+Math.sin(left)*look,.98);
    const rightSafe=safe(school.x+Math.cos(right)*look,school.y+Math.sin(right)*look,.98);
    desired=leftSafe&&!rightSafe?left:rightSafe&&!leftSafe?right:towardCentre;
   }
   // Soft flee from Haigen, raft and skiff.
   for(const threat of threats){
    const dx=school.x-threat.x,dy=school.y-threat.y,d=Math.hypot(dx,dy)||1;
    if(d<threat.r){desired=Math.atan2(dy,dx);break}
   }
   // Smoothly rotate rather than reverse or jump to a new location.
   school.heading+=Math.max(-1.35*dt,Math.min(1.35*dt,wrap(desired-school.heading)));
   const speed=(catalog.speed||44)+7*Math.sin(school.wander*.8+s)+(threats.some(t=>Math.hypot(school.x-t.x,school.y-t.y)<t.r)?18:0);
   const nx=school.x+Math.cos(school.heading)*speed*dt;
   const ny=school.y+Math.sin(school.heading)*speed*dt;
   if(safe(nx,ny,1.01)){school.x=nx;school.y=ny}
   else school.heading+=1.5*dt;
  }
  const count=school.fish.length;
  // Cohesion / separation / alignment targets for a natural shoal.
  let cx=0,cy=0,ax=0,ay=0;
  for(const f of school.fish){cx+=f.x;cy+=f.y;ax+=Math.cos(f.heading);ay+=Math.sin(f.heading)}
  cx/=Math.max(1,count);cy/=Math.max(1,count);
  const align=Math.atan2(ay,ax)||school.heading;
  for(let j=0;j<count;j++){
   const fish=school.fish[j];
   if(!fish.species)fish.species=school.species;
   const sep=catalog.space||16;
   const rank=j-(count-1)/2;
   const lateral=rank*sep*.55+Math.sin(time*.0011+fish.phase)*sep*.28;
   const trailing=sep*.45+Math.abs(rank)*sep*.4+Math.cos(time*.0008+fish.phase)*sep*.25;
   let tx=school.x-Math.cos(school.heading)*trailing-Math.sin(school.heading)*lateral;
   let ty=school.y-Math.sin(school.heading)*trailing+Math.cos(school.heading)*lateral;
   // Cohesion pull toward shoal centre; separation from neighbours.
   tx+=(cx-fish.x)*.08;ty+=(cy-fish.y)*.08;
   for(let k=0;k<count;k++){
    if(k===j)continue;
    const other=school.fish[k];
    const dx=fish.x-other.x,dy=fish.y-other.y,d=Math.hypot(dx,dy)||.001;
    if(d<sep*.7){tx+=dx/d*(sep*.7-d)*.35;ty+=dy/d*(sep*.7-d)*.35}
   }
   if(!safe(tx,ty,1.02)){tx=school.x;ty=school.y}
   if(dt){
    const dx=tx-fish.x,dy=ty-fish.y;
    const distance=Math.hypot(dx,dy);
    let targetAngle=distance>2?Math.atan2(dy,dx):align;
    targetAngle+=wrap(align-targetAngle)*.25;
    for(const threat of threats){
     const tdx=fish.x-threat.x,tdy=fish.y-threat.y,td=Math.hypot(tdx,tdy)||1;
     if(td<threat.r*1.15){targetAngle=Math.atan2(tdy,tdx);break}
    }
    fish.heading+=Math.max(-3.1*dt,Math.min(3.1*dt,wrap(targetAngle-fish.heading)));
    const velocity=Math.min(118,Math.max(24,distance*1.7));
    const nx=fish.x+Math.cos(fish.heading)*velocity*dt;
    const ny=fish.y+Math.sin(fish.heading)*velocity*dt;
    if(safe(nx,ny,1.03)){fish.x=nx;fish.y=ny}
    else fish.heading+=1.8*dt;
   }
   if(onScreen)drawNordicFishSprite(fish,fish.species||school.species,.9);
  }
 }
}
// Sparse rising bubbles, anchored to the actual pond rather than the whole world.
for(let i=0;i<11;i++){
 const a=i*2.399,px=pond.x+Math.cos(a)*pond.rx*(.12+(i%4)*.13);
 const py=pond.y+Math.sin(a)*pond.ry*(.12+(i%4)*.13);
 const travel=(time*.018+i*27)%105;
 ctx.save();ctx.globalAlpha=.12+.36*(1-travel/105);
 ctx.strokeStyle='#e3faf5';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.arc(px+Math.sin(time*.003+i)*5,py-travel,2+(i%3),0,Math.PI*2);ctx.stroke();
 ctx.restore();
}
for(let i=0;i<13;i++){const a=i*2.399,bx=pond.x+Math.cos(a)*pond.rx*lakeRadius(a)*.96,by=pond.y+Math.sin(a)*pond.ry*lakeRadius(a)*.96;ctx.strokeStyle='#4e9566';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(bx,by+9);ctx.lineTo(bx+Math.sin(time*.001+i)*5,by-22);ctx.stroke()}if(!state.raftAfloat)drawRaft();function trollDoorwayTree(o){return (o.type==='tree'||o.type==='fir'||o.type==='bareTree'||o.kind==='tree'||o.kind==='fir')&&Math.abs(o.x-trollStumpHome.x)<310&&o.y>trollStumpHome.y-120&&o.y<trollStumpHome.y+310;}
const visible=sceneryInView(cam.x,cam.y,W/zoom/2+150,H/zoom/2+150).filter(o=>Math.abs(o.x-cam.x)<W/zoom/2+150&&Math.abs(o.y-cam.y)<H/zoom/2+150&&!trollDoorwayTree(o)&&!worldEditorHidden.has(o.id)&&!o.type.startsWith('hamlet-')&&!state.removed.includes(o.id)&&canPlaceScenery(o)&&flowerHasHabitat(o)&&!campsiteProtected(o));drawVikingFarm();homesteadPlots.forEach(p=>{drawHomesteadPlotGround(p);drawLifeConstruction(p,false)});drawLandingPath();const drawables=[...sceneryInView(cam.x,cam.y,W/zoom/2+150,H/zoom/2+150).filter(o=>o.type==='tree'&&state.removed.includes(o.id)&&!worldEditorHidden.has(o.id)&&!campsiteProtected(o)&&canPlaceScenery(o)&&!expandedRegion(o.x,o.y)&&o.x<easternRiverX(o.y)-easternRiverWidth(o.y)).map(o=>({y:o.y,draw:()=>drawRegrowingSapling(o)})),...(state.haigenLookout?[{y:state.haigenLookout.y+65,draw:drawHaigenLookout}]:[]),...(state.fishRoast?[{y:state.fishRoast.y+5,draw:drawFishRoast}]:[]),... (landingSite()?[{y:landingSite().y+100,draw:drawLanding}]:[]),...homesteadPlots.filter(p=>homesteadTier(p)>0&&p.kind!=='jetty').map(p=>({y:homesteadSortY(p),draw:()=>drawHomesteadPlotForeground(p)})),...homesteadPlots.filter(p=>state.lifeProject?.kind===p.kind&&homesteadTier(p)===0).map(p=>({y:homesteadSortY(p),draw:()=>drawLifeConstruction(p,true)})),...remainingCampDebris().map(d=>({y:d.y,draw:()=>drawCampDebris(d)})),...state.meatDrops.filter(o=>Math.abs(o.x-cam.x)<W/zoom/2+150&&Math.abs(o.y-cam.y)<H/zoom/2+150).map(o=>({y:o.y,draw:()=>drawMeatDrop(o)})),...state.stoneDrops.filter(o=>Math.abs(o.x-cam.x)<W/zoom/2+150&&Math.abs(o.y-cam.y)<H/zoom/2+150).map(o=>({y:o.y,draw:()=>drawStonePiece(o)})),...state.fallen.filter(o=>!landingClear(o)&&!campsiteProtected(o)&&islandDepth(o.x,o.y)>70&&Math.abs(o.x-cam.x)<W/zoom/2+150&&Math.abs(o.y-cam.y)<H/zoom/2+150).map(o=>({y:o.y,draw:()=>{ellipse(o.x,o.y+5,17,8,'#385e39');if(o.kind==='log'){ctx.save();ctx.translate(o.x,o.y);ctx.rotate((Math.abs(o.x*7+o.y*3)%9-4)*.035);ctx.fillStyle='#302f29';ctx.fillRect(-26,-10,54,22);ctx.fillStyle='#79563b';ctx.fillRect(-24,-9,49,19);ctx.fillStyle='#a47a50';ctx.fillRect(-22,-8,46,5);ctx.fillStyle='#56432f';for(let j=0;j<4;j++)ctx.fillRect(-18+j*11,-2+(j%2)*5,3,7);ellipse(25,1,10,11,'#3b322a');ellipse(25,1,8,9,'#d0ad79');ellipse(25,1,5,6,'#96734f');ellipse(25,1,2,3,'#d0ad79');ctx.restore()}else if(o.kind==='twig'){ctx.strokeStyle='#745039';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(o.x-15,o.y+9);ctx.lineTo(o.x+15,o.y-12);ctx.moveTo(o.x-6,o.y);ctx.lineTo(o.x-9,o.y-12);ctx.stroke()}else{for(let j=0;j<5;j++)ellipse(o.x+(j-2)*7,o.y+(j%2)*5,7,4,j%2?'#6da04b':'#93b85e')}}})),...visible.filter(o=>!landingClear(o)&&(o.type!=='specter'||spectorsActive())).map(o=>({y:o.type==='specter'?o.y+145:o.y,draw:()=>drawSceneryNearHaigen(o)})),...worldEditorData.placed.filter(o=>!worldEditorGroundKinds.has(o.type)&&Math.abs(o.x-cam.x)<W/zoom/2+250&&Math.abs(o.y-cam.y)<H/zoom/2+250).map(o=>({y:o.y,draw:()=>worldEditorSprite(o)})),{y:6600,draw:drawRiverwatchLighthouse},...objects.filter(o=>o.type.startsWith('hamlet-')&&!worldEditorHidden.has(o.id)&&Math.abs(o.x-cam.x)<W/zoom/2+190&&Math.abs(o.y-cam.y)<H/zoom/2+190).map(o=>({y:o.y,draw:()=>drawHamletScenery(o)})),...woodlandDetails.filter(o=>!landingClear(o)&&!trollDoorwayTree(o)&&(o.kind!=='fungi'||woodlandFungiReady(o))&&canPlaceScenery(o)&&!campsiteProtected(o)&&!homesteadPlots.some(p=>Math.hypot(o.x-p.x,o.y-p.y)<120)&&Math.abs(o.x-cam.x)<1150&&Math.abs(o.y-cam.y)<900).map(o=>({y:o.y,draw:()=>drawWoodlandDetail(o)})),...woodlandCritters.filter(o=>islandDepth(o.x,o.y)>80&&Math.abs(o.x-cam.x)<1150&&Math.abs(o.y-cam.y)<900).map(o=>({y:o.y,draw:()=>drawWoodlandCritter(o)})),...frogs.filter(f=>Math.abs(f.x-cam.x)<1150&&Math.abs(f.y-cam.y)<900).map(f=>({y:f.y,draw:()=>drawFrog(f)})),{y:ruins.y,draw:()=>ruin(ruins.x,ruins.y)},...state.structures.filter(s=>s.kind!=='shelter'&&s.kind!=='hut'&&s.kind!=='lodge'&&s.kind!=='castle').map(s=>({y:s.y,draw:()=>structure(s)})),...((state.campTier>0||housePreviewTier>0)?[{y:homeInside?-999999:cottage.y-30,draw:drawCampHome}]:[]),{y:ravenPerch.y,draw:drawRavenPerch},...(window.__gloamAddon?[{y:window.__gloamAddon.y,draw:()=>window.__gloamAddon.drawBoss()}]:[]),...(window.__thrummaw?[{y:window.__thrummaw.y,draw:()=>window.__thrummaw.creature()}]:[]),...(travelCamp&&state.resting?[{y:travelCamp.y+1,draw:drawTravelCamp}]:[]),{y:state.y+1,draw:()=>{if(homeInside||trollStumpInside)return;ctx.save();
 if(collapseRemaining<=0&&time<damageFlashUntil)ctx.globalAlpha*=Math.floor(time/95)%2===0?.34:1;
 const depth=walkingLakeLevel(state.x,state.y),seaDepth=islandDepth(state.x,state.y);if(state.raftAfloat){drawRaft();character(state.x,state.y-8,'boy')}else if(state.skiffAtSea){drawSkiff();character(state.x,state.y,'boy')}else if(depth>=1&&seaDepth<0){character(state.x,state.y,'boy');ctx.save();ctx.fillStyle='rgba(58,157,179,'+Math.min(.62,.16+(-seaDepth/62)*.38)+')';ctx.beginPath();ctx.ellipse(state.x,state.y+3,24,10,0,Math.PI,Math.PI*2);ctx.lineTo(state.x+24,state.y+4);ctx.ellipse(state.x,state.y+4,24,9,0,0,Math.PI);ctx.fill();ctx.strokeStyle='#d8f6edaa';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(state.x,state.y+3,27,7,0,0,Math.PI*2);ctx.stroke();ctx.restore()}else if(depth<1){ctx.save();ctx.beginPath();ctx.rect(state.x-50,state.y-100,100,100);ctx.clip();ctx.translate(0,depth<.55?30:depth<.82?18:7);((state.resting||collapseRemaining>0)?drawSleepingHaigen(state.x,state.y):character(state.x,state.y,'boy',null,depth<.82));ctx.restore();ellipse(state.x,state.y+3,depth<.55?29:23,depth<.55?7:5,'#b3e4dc99');ctx.strokeStyle='#e4f7e8a9';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(state.x,state.y+3,depth<.55?35:26,depth<.55?12:8,0,0,Math.PI*2);ctx.stroke()}else if(state.resting||collapseRemaining>0)drawSleepingHaigen(state.x,state.y);else if(paintingNow)paintHaigen();else character(state.x,state.y,'boy');ctx.restore()}},...chickens.map(h=>({y:h.y,draw:()=>drawHen(h)})),...companions.map(c=>({y:c.y,draw:()=>{const depth=lakeLevel(c.x,c.y);if(depth<1){ctx.save();ctx.beginPath();ctx.rect(c.x-48,c.y-85,96,87);ctx.clip();ctx.translate(0,depth<.65?21:10);character(c.x,c.y,c.kind,c);ctx.restore();ellipse(c.x,c.y+3,23,6,'#b3e4dc99');ctx.strokeStyle='#e4f7e8a9';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(c.x,c.y+3,28,9,0,0,Math.PI*2);ctx.stroke()}else character(c.x,c.y,c.kind,c)}}))];drawables.push(...state.pondFamilies.filter(f=>f.stage!=='gather'||f.twigs>=2).map(f=>({y:f.nestY,draw:()=>drawDuckNest(f)})));drawables.push(...state.pondFamilies.flatMap(f=>f.chicks).filter(ch=>Math.abs(ch.x-cam.x)<1100&&Math.abs(ch.y-cam.y)<900).map(ch=>({y:ch.y,draw:()=>drawDuckling(ch)})));drawables.push(...ducks.filter(d=>Math.abs(d.x-cam.x)<1100&&Math.abs(d.y-cam.y)<900).map(d=>({y:d.y,draw:()=>drawDuck(d)})));drawables.push(...birds.filter(b=>islandDepth(b.x,b.y)>50&&Math.abs(b.x-cam.x)<1100&&Math.abs(b.y-cam.y)<900).map(b=>({y:b.y,draw:()=>drawBird(b)})));if(state.coopTier){drawables.push({y:chickenNest.y,draw:drawChickenNest});if(state.rooster)drawables.push({y:coopPlot.y+52,draw:drawRooster})}// Queue deer and regional wildlife by ground position alongside rocks and the troll stump.
drawables.push(...woodlandDeer.filter(a=>Math.abs(a.x-cam.x)<=1050&&Math.abs(a.y-cam.y)<=800).map(a=>({y:a.y,draw:()=>worldFaunaDraw('stag',a.x,a.y,a.face<0?'left':'right',a.walking,a.gait*150,2.1,time<a.scaredUntil?'flee':time<a.alertUntil?'alert':a.walking?'walk':'forage')})));
drawables.push(...regionalWildlife.filter(a=>animalAlive(a)&&Math.abs(a.x-cam.x)<=1050&&Math.abs(a.y-cam.y)<=800).map(a=>({y:a.y,draw:()=>drawWildAnimal(a)})));
drawables.push(...beasts.filter(animalAlive).map(b=>({y:b.y,draw:()=>drawBeast(b)})));for(const t of caveTrolls){if(t.room==='woods'&&Math.abs(t.x-cam.x)<1050&&Math.abs(t.y-cam.y)<800)drawables.push({y:t.y,draw:()=>drawTrollSprite(t.sprite,t.x,t.y,trollSpriteSize,t.dir,t.walking,t.clock)});}for(const e of elfResidents)if(e.room==='woods')drawables.push({y:e.y,draw:()=>drawElf(e,e.x,e.y,120)});artDrawables(drawables);workshopDrawables(drawables);if(nico.ready)drawables.push({y:nico.y,draw:drawNico});if(wanderer.ready)drawables.push({y:wanderer.y,draw:drawWanderer});drawables.push({y:abandonedTrollStump.y+24,draw:drawAbandonedTrollStump},{y:trollStumpHome.y+24,draw:drawTrollStump});if(state.skiffBerth&&!state.skiffAtSea)drawSkiff();if(incaActor.ready&&!incaActor.room&&Math.abs(incaActor.x-cam.x)<W/(2*zoom)+220&&Math.abs(incaActor.y-cam.y)<H/(2*zoom)+220)drawables.push({y:incaActor.y,draw:drawInca});if(amyActor.ready&&Math.abs(amyActor.x-cam.x)<W/(2*zoom)+220&&Math.abs(amyActor.y-cam.y)<H/(2*zoom)+220)drawables.push({y:amyActor.y,draw:drawAmy});if(ironsideActor.ready&&Math.abs(ironsideActor.x-cam.x)<W/(2*zoom)+220&&Math.abs(ironsideActor.y-cam.y)<H/(2*zoom)+220)drawables.push({y:ironsideActor.y,draw:drawIronside});sacredGroveQueue(drawables);queueEmberDwarves(drawables);drawables.forEach((o,i)=>{o.depthOrder=i});
drawFrosthold();drawEmberMountain();drawables.sort((a,b)=>a.y-b.y||a.depthOrder-b.depthOrder).forEach(o=>o.draw());drawFrostholdForeground();worldEditorOutline();if(!state.skiffAtSea)drawPaddleSplash();if(window.__gloamAddon)window.__gloamAddon.drawEffects();drawStoryMarker();drawWardenOmen();drawRain();drawToolSwing();updateHaigenSpeech();updateIncaSpeech();const darkness=nightStrength();if(darkness>.005){
 // Night is now painted into the landscape itself: no purple fog/filter.
 // A very light midnight tint preserves individual object colours and bright flowers.
 const viewX=cam.x-W/zoom,viewY=cam.y-H/zoom,viewW=W/zoom*2,viewH=H/zoom*2;
 ctx.save();ctx.globalAlpha=darkness*.17;ctx.fillStyle='#0a1740';
 ctx.fillRect(viewX,viewY,viewW,viewH);ctx.restore();
 // Light sources are drawn AFTER the blue night wash so their warm colours survive.
 const glow=(x,y,r,strength,phase=0)=>{
  if(Math.abs(x-cam.x)>W/zoom+ r||Math.abs(y-cam.y)>H/zoom+r)return;
  const flicker=1+.065*Math.sin(time*.011+phase)+.04*Math.sin(time*.026+phase*2.7);
  const radius=r*flicker,alpha=darkness*strength;
  ctx.save();ctx.globalCompositeOperation='screen';
  const g=ctx.createRadialGradient(x,y,3,x,y,radius);
  g.addColorStop(0,'rgba(255,221,144,'+(alpha*.9)+')');
  g.addColorStop(.19,'rgba(255,163,72,'+(alpha*.53)+')');
  g.addColorStop(.52,'rgba(240,121,48,'+(alpha*.17)+')');
  g.addColorStop(1,'rgba(240,121,48,0)');
  ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  ctx.restore();
 };
 // Every lit campfire contributes independently; extinguished fires do not glow.
 for(const fire of state.structures){
  if(fire.kind==='campfire'&&fire.lit===true)glow(fire.x,fire.y-14,205,.85,fire.x*.01);
 }
 // The campsite lantern flickers gently in the wind.
 glow(cottage.x-135,cottage.y-75,145,.7,2.4);
 // Cottage windows and the ancient rune receive distinct light colours.
 const softGlow=(x,y,r,colour,amount)=>{
  if(Math.abs(x-cam.x)>W/zoom+r||Math.abs(y-cam.y)>H/zoom+r)return;
  ctx.save();ctx.globalCompositeOperation='screen';
  const light=ctx.createRadialGradient(x,y,2,x,y,r);
  light.addColorStop(0,colour.replace('ALPHA',String(darkness*amount)));
  light.addColorStop(1,colour.replace('ALPHA','0'));
  ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
 };
 if((state.mothlightMs||0)>0)softGlow(state.x,state.y-40,230,'rgba(139,235,255,ALPHA)',.9);
 if(state.campTier>=2){
  const width=state.campTier===2?100:state.campTier===3?145:205;
  const height=state.campTier===2?95:state.campTier===3?128:165;
  for(const sign of [-1,1])
   softGlow(cottage.x+35+sign*(width*.31),cottage.y-10-height+48,100,'rgba(255,194,104,ALPHA)',.42);
 }
 if(!state.removed.includes(runeGuardianId))
  softGlow(ruins.x,ruins.y-39,115,'rgba(145,182,255,ALPHA)',.48+.07*Math.sin(time*.003));
 // The pond carries a faint animated silver trail from the moon.
 for(let i=0;i<8;i++){
  const px=pond.x-45+i*13+Math.sin(time*.0008+i)*5;
  const py=pond.y-35+i*12;
  softGlow(px,py,22,'rgba(174,217,255,ALPHA)',.10);
 }
 // A carried torch illuminates Haigen's immediate surroundings.
 if(state.equipped==='torch'&&state.tools.torch>0)glow(state.x+12,state.y-38,190,.9,7.2);
 // Gentle moonlight around the player prevents pitch-black navigation.
 ctx.save();ctx.globalCompositeOperation='screen';
 const moon=ctx.createRadialGradient(state.x,state.y,15,state.x,state.y,155);
 moon.addColorStop(0,'rgba(143,185,240,'+(darkness*.15)+')');
 moon.addColorStop(1,'rgba(143,185,240,0)');
 ctx.fillStyle=moon;ctx.fillRect(state.x-155,state.y-155,310,310);ctx.restore();
} ctx.restore();ctx.restore();const regionLabel=$('regionName');if(regionLabel){const place=expandedRegion(state.x,state.y)?.name||'Haigen’s Woodlands';regionLabel.textContent=place+(state.autonomy&&autoJobLabel?' · 🤖 '+autoJobLabel:'');}const day=1+Math.floor(state.daytime/180),phase=(()=>{const p=(state.daytime%180+180)%180;return p<45?'Morning':p<72?'Afternoon':p<90?'Sunset':p<162?'Night':'Sunrise'})();$('day').textContent=`Day ${day} • ${phase} • ${state.weather.mode==='rain'?'🌧️ Showers':'🌤️ Clear'}`;$('resources').textContent=`🪵 ${state.wood}   🪨 ${state.stone}   🍓 ${state.berries}   🪓 ${state.tools.axe}   🔦 ${state.tools.torch}   🍲 ${state.food}   🌿 ${state.twigs}   🍃 ${state.leaves}   🥚 ${state.eggs}   🍄 ${state.mushrooms}   🌼 ${Object.values(state.herbs).reduce((a,b)=>a+b,0)}   🧪 ${state.potions}`;}function controllerMove(){if(!navigator.getGamepads)return {x:0,y:0};const pad=Array.from(navigator.getGamepads()||[]).find(p=>p&&p.connected);if(!pad)return {x:0,y:0};const axis=i=>Math.abs(pad.axes[i]||0)>.18?pad.axes[i]:0;const down=i=>pad.buttons[i]&&pad.buttons[i].pressed?1:0;let x=axis(0),y=axis(1);if(pad.mapping==='standard'){x+=down(15)-down(14);y+=down(13)-down(12)}return {x,y}}const playerMotion={dir:'down',moving:false,anim:0};function trackMotion(m,x0,y0,x1,y1,dt){const dx=x1-x0,dy=y1-y0,amount=Math.hypot(dx,dy);m.moving=amount>.25;if(m.moving){const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');if(!m.dir||m.dir===dir){m.pendingDir=null;m.dir=dir;}else{if(m.pendingDir!==dir){m.pendingDir=dir;m.dirMs=0;}m.dirMs+=dt;if(m.dirMs>=120){m.dir=dir;m.pendingDir=null;}}m.anim=(m.anim||0)+dt}else{m.pendingDir=null;m.anim=0;}}// Shared-layout safety mode: pause device-local world edits without deleting saved layouts.
const worldLayoutEditingPaused=true;
// V192: on-device visual world editor. Layout is separate from story saves.
const worldEditorKindGroups=[
 ['Buildings',[
  ['hamlet-house','Cottage'],['hamlet-shop','Shop'],['hamlet-inn','Inn'],
  ['hamlet-market','Market'],['hamlet-barn','Barn'],['hamlet-well','Well'],
  ['lighthouse','Lighthouse'],['bridge','Bridge'],['lantern','Lantern']
 ]],
 ['Nature',[
  ['tree','Broadleaf tree'],['fir','Pine tree'],['bareTree','Dead tree'],
  ['palm','Palm'],['rock','Boulder'],['bush','Bush'],
  ['flower','Wildflowers'],['mushroom','Mushrooms'],['cactus','Cactus'],['specter','Specter']
 ]],
 ['Ground & gardens',[
  ['path','Dirt path'],['cobble','Cobblestones'],['grass','Meadow patch'],
 ]]
];
const worldEditorValidKinds=new Set(worldEditorKindGroups.flatMap(g=>g[1].map(k=>k[0])));
const worldEditorGroundKinds=new Set(['path','cobble','grass','garden','bridge']);
// V200: ghosts are rare encounters, not general wasteland ground cover.
// Deterministic filter keeps only a small scattering without changing save IDs.
const naturallySpawnedGhosts=objects.filter(o=>o.type==='specter').sort((a,b)=>seeded(a.id*73+200)-seeded(b.id*73+200));
const permittedGhostIds=new Set(naturallySpawnedGhosts.slice(0,5).map(o=>o.id));
for(let i=objects.length-1;i>=0;i--){
 if(objects[i].type==='specter'&&!permittedGhostIds.has(objects[i].id))objects.splice(i,1);
}
// Woodland Job 3: selectively remove unedited procedural trail obstacles only.
// Preserve stable IDs, hand-moved scenery, buildings, trees and other regions.
{
 const editedIds=new Set();
 try{
  const saved=JSON.parse((worldLayoutEditingPaused?null:localStorage.getItem('haigenWorldEditorLayoutV1'))||'{}');
  if(saved.moves&&typeof saved.moves==='object')for(const id of Object.keys(saved.moves))editedIds.add(Number(id));
 }catch(e){}
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(o.id>=4400||editedIds.has(o.id)||!(o.type==='rock'||o.type==='bush'))continue;
  if(o.x<100||o.x>2900||o.y<100||o.y>2900)continue;
  if(Math.hypot(o.x-cottage.x,o.y-cottage.y)<520)continue;
  if(roadDistance(o.x,o.y)>52)continue;
  if(seeded(o.id*59+426)<.55)objects.splice(i,1);
 }
}
// V408 woodland pass 1: gently open walking routes without changing other regions.
// Keep stable IDs and exempt all saved editor moves.
{
 let editedIds=new Set();
 try{
  const saved=JSON.parse((worldLayoutEditingPaused?null:localStorage.getItem('haigenWorldEditorLayoutV1'))||'{}');
  if(saved.moves&&typeof saved.moves==='object')editedIds=new Set(Object.keys(saved.moves).map(Number));
 }catch(e){}
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(o.id>=4400||editedIds.has(o.id)||o.type!=='bush')continue;
  if(o.x<100||o.x>2900||o.y<100||o.y>2900)continue;
  if(Math.hypot(o.x-cottage.x,o.y-cottage.y)<520)continue;
  if(roadDistance(o.x,o.y)>75)continue;
  if(seeded(o.id*47+408)<.42)objects.splice(i,1);
 }
}
// Job 233 Heartland Readability: declutter rocks/bushes/flowers/mushrooms near cottage
// and space woodland rocks into small formations. Survivor IDs stay; no renumbering.
// Landmarks, NPCs, bosses, trees (V385), editor moves, and outer-region IDs (>=4400) exempt.
{
 const editedIds=new Set();
 try{
  const saved=JSON.parse((worldLayoutEditingPaused?null:localStorage.getItem('haigenWorldEditorLayoutV1'))||'{}');
  if(saved.moves&&typeof saved.moves==='object')for(const id of Object.keys(saved.moves))editedIds.add(Number(id));
 }catch(e){}
 const propTypes=new Set(['rock','bush','flower','mushroom']);
 const heartlandR=450;
 const candidates=objects.filter(o=>propTypes.has(o.type)&&!editedIds.has(o.id)&&o.id<4400
  &&Math.hypot(o.x-cottage.x,o.y-cottage.y)<heartlandR);
 candidates.sort((a,b)=>a.id-b.id);
 const survivors=[];
 const spatial=new Map();
 const cellSize=96;
 const nearby=(o,minGap)=>{
  const cx=Math.floor(o.x/cellSize),cy=Math.floor(o.y/cellSize);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   for(const p of spatial.get((cx+dx)+','+(cy+dy))||[]){
    if(Math.hypot(o.x-p.x,o.y-p.y)<minGap)return p;
   }
  }
  return null;
 };
 for(const o of candidates){
  const campDist=Math.hypot(o.x-cottage.x,o.y-cottage.y);
  const onPath=roadDistance(o.x,o.y)<70;
  // Stronger cull on path corridors and inner clearing; keep some garden flora.
  const cullChance=onPath?.78:campDist<280?.62:.42;
  if(seeded(o.id*91+233)<cullChance)continue;
  const spacing=o.type==='rock'?78:o.type==='bush'?66:44;
  const hit=nearby(o,spacing);
  if(hit){
   // Believable rock formations: allow a tight pair within 36–78u of a kept rock.
   if(!(o.type==='rock'&&hit.type==='rock'&&Math.hypot(o.x-hit.x,o.y-hit.y)>36&&seeded(o.id*17+hit.id)<.55))continue;
  }
  survivors.push(o);
  const key=Math.floor(o.x/cellSize)+','+Math.floor(o.y/cellSize);
  if(!spatial.has(key))spatial.set(key,[]);
  spatial.get(key).push(o);
 }
 const keepIds=new Set(survivors.map(o=>o.id));
 const candidateIds=new Set(candidates.map(o=>o.id));
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(candidateIds.has(o.id)&&!keepIds.has(o.id))objects.splice(i,1);
 }
 // Outer woodland rocks: thin isolated noise into spaced formations (still ID-stable).
 const outerRocks=objects.filter(o=>o.type==='rock'&&!editedIds.has(o.id)&&o.id<4400
  &&o.x>=0&&o.x<3500&&o.y>=0&&o.y<3100&&!expandedRegion(o.x,o.y)
  &&Math.hypot(o.x-cottage.x,o.y-cottage.y)>=heartlandR);
 outerRocks.sort((a,b)=>a.id-b.id);
 const rockKeep=[];
 const rockSpatial=new Map();
 const rockNear=(o,minGap)=>{
  const cx=Math.floor(o.x/cellSize),cy=Math.floor(o.y/cellSize);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   for(const p of rockSpatial.get((cx+dx)+','+(cy+dy))||[]){
    if(Math.hypot(o.x-p.x,o.y-p.y)<minGap)return p;
   }
  }
  return null;
 };
 for(const o of outerRocks){
  if(roadDistance(o.x,o.y)<95&&seeded(o.id*53+233)<.55)continue;
  const hit=rockNear(o,92);
  if(hit){
   if(!(Math.hypot(o.x-hit.x,o.y-hit.y)>40&&seeded(o.id*19+hit.id)<.48))continue;
  }else if(seeded(o.id*61+233)<.28)continue;
  rockKeep.push(o);
  const key=Math.floor(o.x/cellSize)+','+Math.floor(o.y/cellSize);
  if(!rockSpatial.has(key))rockSpatial.set(key,[]);
  rockSpatial.get(key).push(o);
 }
 const rockKeepIds=new Set(rockKeep.map(o=>o.id));
 const outerRockIds=new Set(outerRocks.map(o=>o.id));
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i];
  if(outerRockIds.has(o.id)&&!rockKeepIds.has(o.id))objects.splice(i,1);
 }
}
const worldEditorStorageKey='haigenWorldEditorLayoutV1';
const worldEditorBuiltinById=new Map(objects.map(o=>[o.id,o]));
const worldEditorBuiltinBuildings=objects.filter(o=>o.type.startsWith('hamlet-'));
function worldEditorNormalise(raw){
 const result={format:'haigen-world-layout',version:1,placed:[],hidden:[],moves:{}};
 if(!raw||typeof raw!=='object')return result;
 if(Array.isArray(raw.placed)){
  const used=new Set();
  for(const v of raw.placed.slice(0,2200)){
   if(!v||!worldEditorValidKinds.has(v.type)||!Number.isFinite(v.x)||!Number.isFinite(v.y))continue;
   const id=Number(v.id);
   if(!Number.isInteger(id)||id<30000||used.has(id))continue;
   used.add(id);
   result.placed.push({id,type:v.type,x:clamp(v.x,WORLD_MIN,WORLD),y:clamp(v.y,WORLD_MIN,WORLD),size:1});
  }
 }
 if(Array.isArray(raw.hidden))result.hidden=raw.hidden.filter(id=>Number.isInteger(id)&&id!==runeGuardianId&&worldEditorBuiltinById.has(id)).slice(0,10000);
 if(raw.moves&&typeof raw.moves==='object'){
  for(const [key,v] of Object.entries(raw.moves).slice(0,3000)){
   const id=Number(key);
   if(id===runeGuardianId||!worldEditorBuiltinById.has(id)||!v||![v.x,v.y,v.ox,v.oy].every(Number.isFinite))continue;
   result.moves[key]={x:clamp(v.x,WORLD_MIN,WORLD),y:clamp(v.y,WORLD_MIN,WORLD),ox:v.ox,oy:v.oy};
  }
 }
 return result;
}
let worldEditorData=(()=>{try{return worldEditorNormalise(JSON.parse((worldLayoutEditingPaused?null:localStorage.getItem(worldEditorStorageKey))||'null'))}catch(_){return worldEditorNormalise(null)}})();
// V199: one-time surgical cleanup of the unwanted Riverwatch editor settlement.
// Preserve the rest of the player's layout and keep a recovery copy.
(function cleanupRiverwatchEditorLayout(){
 const flag='haigenRiverwatchCleanupV199';
 try{
  if(localStorage.getItem(flag)==='done')return;
  const inArea=o=>o&&o.x>=3250&&o.x<=5700&&o.y>=4900&&o.y<=7000;
  const unwanted=new Set(['path','cobble','garden','grass','hamlet-house','hamlet-shop','hamlet-inn','hamlet-barn','hamlet-market','hamlet-well']);
  const old=worldEditorData.placed;
  const remaining=old.filter(o=>!(inArea(o)&&unwanted.has(o.type)));
  if(remaining.length!==old.length){
   localStorage.setItem('haigenRiverwatchLayoutBackupV199',JSON.stringify(worldEditorData));
   worldEditorData.placed=remaining;
   localStorage.setItem(worldEditorStorageKey,JSON.stringify(worldEditorData));
  }
  localStorage.setItem(flag,'done');
 }catch(err){console.warn('Riverwatch cleanup could not complete',err)}
})();
let worldEditorHidden=new Set(worldEditorData.hidden);
regenerate();setInterval(regenerate,15000);
for(const [id,record] of Object.entries(worldEditorData.moves)){
 const o=worldEditorBuiltinById.get(Number(id));if(o){o.x=record.x;o.y=record.y}
}
// Thin generated scenery at its source so drawing, harvesting and collision agree.
function openAshenCrossings(){
 const spacing=230,buckets=new Map(),keep=[];
 for(const o of objects){
  const bridgeApproach=easternBridges.some(b=>Math.abs(o.y-b.y)<105&&Math.abs(o.x-easternRiverX(b.y))<440);
  const bank=easternRiverDepth(o.x,o.y);
  const river=bank<400;
  const ashen=expandedRegion(o.x,o.y)?.id==='wasteland';
  if((!ashen&&!river&&!bridgeApproach)||worldEditorData.moves[o.id]||
     !['rock','tree','fir','bareTree','stump','palm','cactus'].includes(o.type)){
   keep.push(o);continue;
  }
  if(bridgeApproach||bank<85||roadDistance(o.x,o.y)<145)continue;
  const gx=Math.floor(o.x/spacing),gy=Math.floor(o.y/spacing);
  let crowded=false;
  for(let x=gx-1;x<=gx+1&&!crowded;x++)for(let y=gy-1;y<=gy+1&&!crowded;y++){
   crowded=(buckets.get(x+','+y)||[]).some(p=>Math.hypot(p.x-o.x,p.y-o.y)<spacing);
  }
  if(crowded)continue;
  const key=gx+','+gy;if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(o);keep.push(o);
 }
 objects.length=0;for(const o of keep)objects.push(o);
}
openAshenCrossings();
let worldEditorActive=false,worldEditorMode='select',worldEditorKind='hamlet-house',worldEditorMinimised=false,worldEditorPanel=null,worldEditorDrag=null,worldEditorSelected=null,worldEditorDeleteButton=null;
let worldEditorHoldTimer=null;
const worldEditorTouches=new Map();
const worldEditorUndo=[];
function worldEditorSave(){
 try{localStorage.setItem(worldEditorStorageKey,JSON.stringify(worldEditorData));return true}
 catch(err){notify('Editor storage is full. Export your layout before continuing.');return false}
}
function worldEditorHistory(){worldEditorUndo.push(JSON.stringify(worldEditorData));if(worldEditorUndo.length>30)worldEditorUndo.shift()}
function worldEditorRefresh(){
 worldEditorHidden=new Set(worldEditorData.hidden);
 if(typeof rebuildWorldEditorSolids==='function')rebuildWorldEditorSolids();
 worldEditorSave();
 if(worldEditorPanel)worldEditorDrawPanel();
}
function worldEditorReplace(raw){
 for(const [id,m] of Object.entries(worldEditorData.moves)){
  const o=worldEditorBuiltinById.get(Number(id));if(o){o.x=m.ox;o.y=m.oy}
 }
 worldEditorData=worldEditorNormalise(raw);
 for(const [id,m] of Object.entries(worldEditorData.moves)){
  const o=worldEditorBuiltinById.get(Number(id));if(o){o.x=m.x;o.y=m.y}
 }
 worldEditorSelected=null;
 worldEditorRefresh();
}
function worldEditorScreenPoint(e){
 const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
 return {x:clamp(cam.x+((e.clientX-r.left)*W/r.width-W/2)/z,WORLD_MIN,WORLD),
         y:clamp(cam.y+((e.clientY-r.top)*H/r.height-H/2)/z,WORLD_MIN,WORLD)};
}
function worldEditorPick(x,y){
 // Test the full visible artwork, not just the tiny point at its feet.
 const z=worldZoom(),ranked=[];
 const consider=(o,prefer)=>{
  if(worldEditorHidden.has(o.id)||state.removed.includes(o.id)||o.id===runeGuardianId)return;
  const building=o.type.startsWith('hamlet-'),tower=o.type==='lighthouse';
  const upper=building?(o.type==='hamlet-inn'?132:112):tower?235:
   o.type==='tree'||o.type==='fir'||o.type==='palm'?145:o.type==='bareTree'?118:60;
  const width=building?(o.type==='hamlet-inn'?92:71):tower?52:
   o.type==='tree'?66:o.type==='fir'?47:44;
  const dx=Math.abs((o.x-x)*z),vertical=(o.y-y)*z;
  const halfW=Math.max(18,width*z),top=Math.max(22,upper*z),bottom=Math.max(19,18*z);
  if(dx>halfW||vertical < -bottom||vertical>top)return;
  const score=dx/halfW+Math.abs(vertical-top*.44)/Math.max(20,top)+(prefer?0:.15);
  ranked.push({o,score});
 };
 for(const o of worldEditorData.placed)consider(o,true);
 for(const o of objects){
  if(Math.abs(o.x-x)>190/Math.max(.18,z)||Math.abs(o.y-y)>245/Math.max(.18,z))continue;
  if(Math.hypot(o.x-cottage.x,o.y-cottage.y)<380)continue;
  consider(o,o.type.startsWith('hamlet-'));
 }
 ranked.sort((a,b)=>a.score-b.score);
 return ranked[0]?.o||null;
}
function worldEditorPlace(x,y,kind){
 if(worldEditorData.placed.length>=2200){notify('Editor object limit reached. Export or delete objects.');return null}
 if(!worldEditorGroundKinds.has(kind)&&kind!=='lighthouse'&&(islandDepth(x,y)<70||easternRiverDepth(x,y)<80)){
  notify('Place buildings and scenery on dry land.');return null;
 }
 const id=Math.max(29999,...worldEditorData.placed.map(o=>o.id))+1;
 const o={id,type:kind,x,y,size:1};worldEditorData.placed.push(o);worldEditorSelected=o;
 return o;
}
function worldEditorMove(o,x,y){
 if(!o)return;
 if(worldEditorBuiltinById.has(o.id)){
  const key=String(o.id);
  if(!worldEditorData.moves[key])worldEditorData.moves[key]={ox:o.x,oy:o.y,x:o.x,y:o.y};
  worldEditorData.moves[key].x=x;worldEditorData.moves[key].y=y;
 }
 o.x=x;o.y=y;
}
function worldEditorErase(o){
 if(!o)return;
 worldEditorHistory();
 if(worldEditorBuiltinById.has(o.id)){
  if(!worldEditorData.hidden.includes(o.id))worldEditorData.hidden.push(o.id);
 }else worldEditorData.placed=worldEditorData.placed.filter(p=>p.id!==o.id);
 worldEditorSelected=null;worldEditorRefresh();
}
// V197: textured cobblework, painted tracks, planted flower meadows and allotments.
function worldEditorGround(left,right,top,bottom){
 for(const o of worldEditorData.placed){
  if(!worldEditorGroundKinds.has(o.type)||o.x<left-150||o.x>right+150||o.y<top-150||o.y>bottom+150)continue;
  ctx.save();ctx.translate(o.x,o.y);ctx.imageSmoothingEnabled=false;
  const r=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const oval=(x,y,rx,ry,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()};
  if(o.type==='path'){
   oval(0,2,44,31,'#67684b88');oval(0,0,42,28,'#ab8e60');
   for(let i=0;i<35;i++){
    const x=(seeded(o.id*17+i*3)*2-1)*39,y=(seeded(o.id*9+i*5)*2-1)*26;
    if(x*x/(41*41)+y*y/(27*27)>1)continue;
    r(x,y,4+seeded(i*13+o.id)*9,2+seeded(o.id*7+i)*4,i%3?'#cbb089':'#786345');
   }
  }else if(o.type==='cobble'){
   oval(0,3,45,32,'#54584a99');oval(0,-1,43,29,'#6f7270');
   ctx.save();ctx.beginPath();ctx.ellipse(0,-1,42,28,0,0,Math.PI*2);ctx.clip();
   for(let row=0;row<6;row++)for(let i=0;i<7;i++){
    const x=-47+i*16+(row%2)*8,y=-29+row*11;
    r(x,y,14,9,(row+i)%3===0?'#c9c2b3':(row+i)%2?'#a3a09a':'#818989');
    r(x+2,y+1,9,2,'#dfd6c4');r(x+4,y+7,8,1,'#585e5c');
   }
   ctx.restore();
  }else if(o.type==='grass'){
   oval(0,5,44,26,'#61954744');
   for(let i=0;i<44;i++){
    const x=(seeded(o.id*17+i*11)*2-1)*42,y=(seeded(o.id*13+i*7)*2-1)*23;
    r(x,y,3,6+seeded(o.id*37+i)*8,i%3===0?'#a4bc67':i%3===1?'#407f46':'#76a55a');
    if(i%9===0){oval(x+1,y-5,4,3,'#d7b7ce');r(x,y-7,2,2,'#f3da9c')}
   }
  }else if(o.type==='garden'){
   r(-48,-36,96,72,'#584734');r(-43,-32,86,63,'#876145');
   for(let col=0;col<4;col++){
    r(-37+col*21,-28,15,58,'#ad7e4c');
    for(let row=0;row<5;row++){
     const x=-29+col*21,y=-23+row*12;
     oval(x,y,7,5,(col+row)%3===0?'#a2b453':(col+row)%2?'#53864a':'#76a554');
     oval(x+3,y-2,4,3,'#adcf79');
    }
   }
   r(-51,-39,102,5,'#caa878');r(-51,34,102,5,'#caa878');
   for(let i=0;i<6;i++){r(-50+i*19,-43,5,11,'#e5c48d');r(-50+i*19,31,5,11,'#e5c48d')}
   r(-51,-43,5,86,'#b99a6d');r(46,-43,5,86,'#b99a6d');
  }else if(o.type==='bridge'){
   r(-115,-42,230,84,'#443628');r(-110,-35,220,70,'#795b3c');
   for(let i=-104;i<=100;i+=16){
    r(i,-32,13,64,Math.floor(i/16)%2?'#ad8452':'#c79d68');
    r(i,-32,3,64,'#d4ad77');r(i,-13,13,3,'#88653d');
   }
   r(-119,-45,238,8,'#543c2e');r(-119,37,238,8,'#543c2e');
   for(let x=-110;x<=109;x+=33){
    r(x,-50,9,18,'#4a372b');r(x,34,9,18,'#4a372b');
    r(x+1,-48,3,14,'#ad885b');
   }
  }
  ctx.restore();
 }
}
// V196: detailed, reusable editor palette scenery drawn in the playable world.
function drawWorldEditorNatureArt(o){
 if(o.type==='bush'){bush(o);return true;}

 if(overhaulBeachScenery(o))return;
 if(drawWoodlandArtwork(o))return;
 const type=o.type,v=seeded(o.id*19+11),s=o.size||1;
 if(type==='specter'){drawRegionalScenery(o);return}
 ctx.save();ctx.translate(o.x,o.y);ctx.scale(s,s);ctx.imageSmoothingEnabled=false;
 const fill=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const oval=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()};
 const poly=(points,color)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()};
 const branch=(pts,width,color)=>{ctx.strokeStyle=color;ctx.lineCap='square';ctx.lineWidth=width;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()};
 const shade=expandedRegion(o.x,o.y)?.id;
 if(type==='tree'){
  oval(4,10,42,14,'#23472d75');
  poly([[-17,5],[-10,-63],[0,-97],[10,-67],[18,5],[5,3],[0,-19],[-9,6]],'#5b3e2b');
  poly([[1,-90],[9,-68],[13,4],[3,2]],'#a06b44');
  branch([[-4,-68],[-30,-108],[-46,-115]],9,'#6e4b33');
  branch([[6,-58],[28,-109],[40,-119]],8,'#64452f');
  branch([[-3,-32],[-22,-7]],7,'#88603c');
  const dark=shade==='wasteland'?'#56545e':'#315b3c';
  const base=shade==='rainforest'?'#397745':'#497b46';
  const light=shade==='rainforest'?'#83b958':'#94b94f';
  const blobs=[[-35,-111,31],[-14,-137,34],[16,-145,35],[42,-120,32],[-48,-88,27],
   [-17,-94,39],[21,-101,38],[43,-85,27],[-6,-161,26]];
  blobs.forEach(([x,y,r],i)=>oval(x,y,r,r*.72,i%3===0?dark:i%2?base:light));
  for(let i=0;i<55;i++){
   const px=(seeded(o.id*71+i*9)*2-1)*65,py=-155+seeded(o.id*67+i*11)*84;
   if(Math.hypot(px,py+119)>68)continue;
   fill(px,py,4+seeded(i)*5,3,i%3?'#a7c86a':'#2d6041');
  }
 }else if(type==='fir'){
  oval(2,7,34,12,'#26463577');
  fill(-8,-102,17,111,'#775741');fill(3,-95,5,100,'#ab835c');
  for(let j=0;j<5;j++){
   const y=-41-j*27,w=54-j*8;
   poly([[-w,y],[0,y-89],[w,y]],j%2?'#315c4b':'#417861');
   poly([[-w+10,y-4],[0,y-78],[0,y-12]],'#6c9a79');
   for(let k=-2;k<=2;k++)fill(k*w/3,y-14-((k+2)%2)*9,12,4,'#8fb39b');
  }
  if(shade==='snow')for(let j=0;j<5;j++){
   const y=-43-j*27,w=52-j*8;
   poly([[-w,y],[0,y-88],[w,y]],'#cadbdb75');
  }
 }else if(type==='bareTree'){
  oval(3,10,30,12,'#2d292b70');
  poly([[-15,5],[-10,-48],[-20,-85],[-6,-79],[4,-127],[13,-70],[20,5]],'#3d3232');
  poly([[2,-118],[11,-70],[16,5],[6,1]],'#75605b');
  branch([[-9,-59],[-39,-87],[-52,-105]],9,'#493939');
  branch([[-37,-85],[-34,-121],[-46,-137]],5,'#51403d');
  branch([[7,-93],[40,-117],[57,-144]],8,'#493839');
  branch([[39,-116],[52,-104],[71,-110]],5,'#6a4d49');
  branch([[3,-33],[34,-64],[39,-87]],7,'#59433e');
  branch([[36,-67],[58,-63]],4,'#59433e');
  fill(-3,-53,7,18,'#302a2c');fill(12,-39,6,12,'#8b726a');
  if(shade==='wasteland'){for(let i=0;i<7;i++)fill((seeded(i+o.id)*2-1)*32,-70-i*11,5,4,'#a181b766')}
 }else if(type==='palm'){
  oval(0,8,43,11,'#5f795766');
  branch([[0,6],[9,-54],[24,-116]],15,'#755138');
  branch([[3,0],[14,-56],[26,-116]],7,'#c19a62');
  for(let k=0;k<9;k++){
   const a=k*Math.PI*2/9,vx=Math.cos(a)*88,vy=Math.sin(a)*26;
   branch([[25,-116],[25+vx*.44,-131+vy],[25+vx,-92+vy]],8,k%2?'#3f7c52':'#4d9461');
   for(let j=0;j<5;j++){
    const t=j/5,x=25+vx*(.45+t*.5),y=-129+vy*(.6+t*.45)+t*34;
    branch([[x,y],[x-9,y+10]],3,'#8eba71');
   }
  }
  for(let j=0;j<3;j++)oval(19+j*6,-106+j*3,5,7,'#87603f');
 }else if(type==='rock'){
  const scale=.85+(Math.abs(o.id)%5)*.12;ctx.scale(scale,scale);
  oval(5,12,53,19,'#283c3877');
  poly([[-58,5],[-48,-28],[-19,-57],[13,-64],[47,-41],[59,-5],[43,10]],'#46505a');
  poly([[-48,-28],[-19,-57],[13,-64],[5,-26],[-13,-5],[-58,5]],'#a1aab0');
  poly([[13,-64],[47,-41],[59,-5],[43,10],[-13,-5],[5,-26]],'#667783');
  poly([[-58,5],[-13,-5],[43,10]],'#404a54');
  poly([[-38,-24],[-21,-47],[-13,-42]],'#d5d4c6');
  branch([[5,-26],[22,-20],[17,-7]],3,'#394451');
  for(let j=0;j<9;j++){
   const xx=-38+seeded(o.id+j*5)*80,yy=-4+seeded(o.id+j*9)*10;
   fill(xx,yy,9,4,j%2?'#729461':'#9eae79');
  }
 }else if(type==='bush'){
  oval(2,8,43,12,'#30472f77');
  for(const [x,y,r] of [[-28,-17,21],[-8,-34,25],[20,-31,25],[38,-12,20],[3,-11,29]]){
   oval(x,y,r,r*.76,'#315c3b');
   oval(x-7,y-7,r*.7,r*.48,'#62934b');
  }
  for(let i=0;i<26;i++){
   const x=(seeded(o.id+i*4)*2-1)*47,y=-38+seeded(o.id*2+i*3)*28;
   fill(x,y,5,4,i%6===0?'#de6a60':i%3?'#8eb657':'#b4c576');
  }
 }else if(type==='mushroom'){
  oval(0,7,41,10,'#29443675');
  for(let i=0;i<5;i++){
   const x=-28+i*14,y=(i%2)*-7;
   fill(x-3,-14+y,11,24,'#ded1aa');
   oval(x+2,-17+y,15,10,i%2?'#be6a44':'#ae3940');
   fill(x-9,-20+y,7,4,'#eedcaf');fill(x+2,-23+y,5,4,'#f7e6c1');
   fill(x-4,-13+y,3,4,'#6d3b37');
  }
 }else if(type==='flower'){
  oval(0,6,34,8,'#42683a55');
  for(let i=0;i<12;i++){
   const x=(seeded(o.id*17+i*11)*2-1)*36,y=(seeded(o.id*3+i*7)*2-1)*17;
   branch([[x,5],[x,-14+y]],2,'#548448');
   for(let j=0;j<5;j++){
    const a=j*Math.PI*2/5;
    oval(x+Math.cos(a)*5,-15+y+Math.sin(a)*5,3.5,3.5,
     i%3===0?'#f5e0aa':i%3===1?'#a58dca':'#f6b6ba');
   }
   oval(x,-15+y,3,3,'#e5c25c');
  }
 }else if(type==='cactus'){
  oval(3,8,27,10,'#7b825477');
  branch([[0,5],[0,-105]],24,'#265c41');
  branch([[0,3],[0,-107]],16,'#488762');
  branch([[-4,-49],[-26,-48],[-27,-75]],15,'#2c6b48');
  branch([[8,-67],[31,-64],[32,-90]],15,'#347450');
  branch([[1,-104],[1,-5]],3,'#88ad77');
  for(let i=0;i<16;i++){fill(-14,-i*7,3,2,'#d6d5a2');fill(11,-i*7+3,4,2,'#bdd89b')}
  fill(-7,-112,14,6,'#cf9c8c');
 }
 ctx.restore();
}
function worldEditorSprite(o){
 if(o.type.startsWith('hamlet-'))drawHamletScenery(o);
 else if(o.type==='lighthouse')drawRiverwatchLighthouse(o.x,o.y);
 else if(o.type==='lantern'){
  ctx.save();ctx.translate(o.x,o.y);ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#243a325c';ctx.beginPath();ctx.ellipse(4,9,23,8,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#4a3630';ctx.fillRect(-8,-92,16,100);
  ctx.fillStyle='#9f7957';ctx.fillRect(0,-89,5,92);
  ctx.fillStyle='#302b2d';ctx.fillRect(-16,-118,32,32);
  ctx.fillStyle='#f5d37a';ctx.fillRect(-10,-112,20,22);
  ctx.fillStyle='#fff0b4';ctx.fillRect(-5,-107,10,13);
  for(const x of [-13,8]){ctx.fillStyle='#6f5642';ctx.fillRect(x,-116,5,30)}
  ctx.fillStyle='#3e3a3f';ctx.fillRect(-21,-125,42,9);
  ctx.beginPath();ctx.moveTo(-22,-125);ctx.lineTo(0,-145);ctx.lineTo(22,-125);ctx.closePath();ctx.fill();
  ctx.fillStyle='#b99b69';ctx.fillRect(-4,-150,8,6);ctx.restore();
 }else if(o.type==='specter'||['tree','fir','bareTree','palm','rock','bush','flower','mushroom','cactus'].includes(o.type))drawWorldEditorNatureArt(o);
 else if(!worldEditorGroundKinds.has(o.type))drawSceneryNearHaigen(o);
}
function worldEditorSelectionButtonPosition(){
 if(!worldEditorDeleteButton)return;
 const o=worldEditorSelected;
 if(!worldEditorActive||!o){worldEditorDeleteButton.style.display='none';return}
 const rect=gameCanvas.getBoundingClientRect(),z=worldZoom();
 const elevation=o.type==='lighthouse'?246:o.type.startsWith('hamlet-')?145:
  ['tree','fir','palm','bareTree'].includes(o.type)?145:70;
 const x=rect.left+(W/2+(o.x-cam.x)*z)*rect.width/W;
 const y=rect.top+(H/2+(o.y-elevation-cam.y)*z)*rect.height/H;
 if(x<rect.left-18||x>rect.right+18||y<rect.top-55||y>rect.bottom+20){
  worldEditorDeleteButton.style.display='none';return;
 }
 worldEditorDeleteButton.style.display='block';
 worldEditorDeleteButton.style.left=Math.round(clamp(x-47,rect.left+5,rect.right-100))+'px';
 worldEditorDeleteButton.style.top=Math.round(clamp(y-45,rect.top+4,rect.bottom-44))+'px';
}
function worldEditorOutline(){
 worldEditorSelectionButtonPosition();
 if(!worldEditorActive||!worldEditorSelected)return;
 const o=worldEditorSelected;
 ctx.save();ctx.strokeStyle='#ffe477';ctx.lineWidth=3/worldZoom();
 ctx.setLineDash([12/worldZoom(),8/worldZoom()]);ctx.beginPath();ctx.ellipse(o.x,o.y,65,34,0,0,Math.PI*2);ctx.stroke();
 ctx.setLineDash([]);ctx.restore();
}
function worldEditorBuildingBlocks(x,y){
 const relevant=worldEditorBuiltinBuildings.concat(worldEditorData.placed);
 for(const o of relevant){
  if(worldEditorHidden.has(o.id)||!o.type.startsWith('hamlet-')&&o.type!=='lighthouse')continue;
  const w=o.type==='lighthouse'?35:o.type==='hamlet-inn'?72:55,h=o.type==='lighthouse'?40:42;
  if(Math.abs(x-o.x)<w+8&&y<o.y+6&&y>o.y-h-12)return true;
 }
 return false;
}
// V213: compact illustrated palette; no external assets or save-format changes.
let worldEditorCategory='Buildings';
const editorArt={
 'hamlet-house':'🏡','hamlet-shop':'🏪','hamlet-inn':'🏠','hamlet-market':'🏬','hamlet-barn':'🏚️','hamlet-well':'🪣',
 lighthouse:'🗼',bridge:'🌉',lantern:'🏮',tree:'🌳',fir:'🌲',bareTree:'🌿',palm:'🌴',
 rock:'🪨',bush:'🌱',flower:'🌼',mushroom:'🍄',cactus:'🌵',specter:'👻',
 path:'🟫',cobble:'🧱',grass:'🌾',garden:'🥕'
};
// V215: isolated lightweight previews; never call game renderer from editor UI.
const editorPreviewCache=new Map();
function editorPreview(kind){
 if(editorPreviewCache.has(kind))return editorPreviewCache.get(kind);
 const symbol=editorArt[kind]||'◆';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="52" viewBox="0 0 64 52"><rect width="64" height="52" rx="8" fill="#304a3d"/><ellipse cx="32" cy="45" rx="24" ry="4" fill="#1b2b25"/><text x="32" y="34" text-anchor="middle" font-size="29">'+symbol+'</text></svg>';
 const result='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 editorPreviewCache.set(kind,result);return result;
}
// V217: editor-only player navigation and safe relocation.
function worldEditorFindSafeHaigenSpot(cx,cy){
 for(let radius=0;radius<=260;radius+=24){
  const steps=radius===0?1:Math.max(12,Math.ceil(radius/14));
  for(let i=0;i<steps;i++){
   const angle=i*2*Math.PI/steps;
   const x=clamp(cx+Math.cos(angle)*radius,WORLD_MIN+50,WORLD-50);
   const y=clamp(cy+Math.sin(angle)*radius,WORLD_MIN+50,WORLD-50);
   if(islandDepth(x,y)<130||walkingLakeLevel(x,y)<1.25||easternRiverDepth(x,y)<100||blockedBySolid(x,y))continue;
   if(typeof animals!=='undefined'&&animals.some(a=>hostileTypes.has(a.type)&&Math.hypot(a.x-x,a.y-y)<175))continue;
   return {x,y};
  }
 }
 return null;
}
function worldEditorBringHaigenHere(){
 const spot=worldEditorFindSafeHaigenSpot(cam.x,cam.y);
 if(!spot){notify('No safe ground nearby. Pan to a clearer area and try again.');return}
 leaveSkiffBehind();state.x=spot.x;state.y=spot.y;state.resting=false;state.autonomy=false;
 autoDestination=null;autoPause=1000;cam.x=spot.x;cam.y=spot.y;
 cameraDetached=true;save();notify('Haigen has arrived safely.');
}
function worldEditorFindHaigen(){
 cam.x=state.x;cam.y=state.y;cameraDetached=true;
 notify('Camera centred on Haigen.');
}
function worldEditorDrawPanel(){
 if(!worldEditorPanel)return;
 const previousScroll=worldEditorPanel.scrollTop;
 const pos=worldEditorSelected?' · '+Math.round(worldEditorSelected.x)+', '+Math.round(worldEditorSelected.y):'';
 const html=['<div style="display:flex;align-items:center;gap:5px;justify-content:space-between"><b>🗺️ WORLD EDITOR</b>',
 '<button data-editor-action="min" style="font-size:14px">',worldEditorMinimised?'Expand':'Minimise','</button>',
 '<button data-editor-action="close">Done ✓</button></div>',
 '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:7px"><button data-editor-action="find-haigen">◎ Find Haigen</button><button data-editor-action="bring-haigen">📍 Bring Haigen Here</button></div>',
 '<div style="font-size:12px;margin:5px 0">',worldEditorMode==='place'?'Tap empty ground to place. Tap existing objects to select.':worldEditorMode==='pan'?'One finger pans · two fingers zoom':'Tap to select · hold briefly to drag · swipe empty ground to pan',pos,'</div>',
 '<div style="display:flex;gap:4px;flex-wrap:wrap">'];
 for(const [mode,label] of [['select','◎ Select'],['place','＋ Place'],['pan','✋ Pan']])
  html.push('<button data-editor-mode="'+mode+'" style="background:'+(worldEditorMode===mode?'#8a6a35':'#38433a')+'">'+label+'</button>');
 html.push('<button data-editor-action="undo" '+(worldEditorUndo.length?'':'disabled')+'>↶ Undo</button></div>');
 if(!worldEditorMinimised){
  html.push('<div style="display:flex;gap:5px;flex-wrap:wrap;margin:9px 0">');
  for(const [group] of worldEditorKindGroups)
   html.push('<button data-editor-category="'+group+'" style="background:'+(worldEditorCategory===group?'#84632d':'#38433a')+'">'+group+'</button>');
  html.push('</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px">');
  for(const [group,kinds] of worldEditorKindGroups){
   if(group!==worldEditorCategory)continue;
   for(const [kind,label] of kinds)
    html.push('<button data-editor-kind="'+kind+'" style="display:flex;align-items:center;gap:7px;text-align:left;min-width:0;min-height:64px;background:'+(worldEditorKind===kind?'#84632d':'#38433a')+'"><img alt="" src="'+editorPreview(kind)+'" style="width:54px;height:46px;flex:0 0 54px;object-fit:contain;border-radius:6px"><span style="overflow-wrap:anywhere">'+label+'</span></button>');
  }
  html.push('</div>');
  html.push('<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:10px">',
   '<button data-editor-action="save">💾 Save</button>',
   '<button data-editor-action="export">⬇ Export JSON</button>',
   '<button data-editor-action="import">⬆ Import JSON</button>',
   '<button data-editor-action="reset">Reset layout</button></div>',
   '<p style="font-size:11px;color:#ddcdb0;margin:7px 0 0">Saved only in this browser. Export a JSON backup to share or publish it later. Original game saves stay separate.</p>');
 }
 worldEditorPanel.innerHTML=html.join('');
 worldEditorPanel.scrollTop=previousScroll;
 worldEditorPanel.querySelectorAll('button').forEach(btn=>{
  btn.style.cssText+=';border:1px solid #bfa16b;border-radius:6px;padding:7px 8px;font:600 12px system-ui;cursor:pointer;color:#fff2d1;background-color:#38433a;opacity:1;-webkit-text-fill-color:#fff2d1';
  btn.onclick=()=>{
   if(btn.dataset.editorCategory){worldEditorCategory=btn.dataset.editorCategory;worldEditorDrawPanel();return}
   if(btn.dataset.editorMode){worldEditorMode=btn.dataset.editorMode;worldEditorDrawPanel();return}
   if(btn.dataset.editorKind){worldEditorKind=btn.dataset.editorKind;worldEditorMode='place';worldEditorMinimised=false;worldEditorDrawPanel();return}
   const action=btn.dataset.editorAction;
   if(action==='find-haigen'){worldEditorFindHaigen();return}
   if(action==='bring-haigen'){worldEditorBringHaigenHere();return}
   if(action==='close'){worldEditorClose();return}
   if(action==='min'){worldEditorMinimised=!worldEditorMinimised;worldEditorDrawPanel();return}
   if(action==='save'){worldEditorSave();notify('World layout saved on this device.');return}
   if(action==='undo'){const h=worldEditorUndo.pop();if(h){worldEditorReplace(JSON.parse(h));notify('Last edit undone.')}return}
   if(action==='reset'){
    if(confirm('Reset just the world editor layout? Haigen’s progress will not be deleted.')){
     worldEditorHistory();worldEditorReplace(null);notify('Custom layout reset.');
    }
    return;
   }
   if(action==='export'){
    const json=JSON.stringify(worldEditorData,null,2),blob=new Blob([json],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='haigens-world-layout.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Layout exported as JSON.');return;
   }
   if(action==='import'){
    const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
    input.onchange=async()=>{
     try{const file=input.files[0];if(!file)return;const parsed=JSON.parse(await file.text());
      if(parsed.format!=='haigen-world-layout')throw new Error('Not a Haigen world editor layout.');
      if(!confirm('Replace the current editor layout with this file?'))return;
      worldEditorHistory();worldEditorReplace(parsed);notify('World layout imported.');
     }catch(error){notify('Could not import layout: '+String(error.message||error))}
    };input.click();
   }
  };
 });
}
function worldEditorOpen(){
 if(worldLayoutEditingPaused){notify('World editing is temporarily paused so devices share the same layout.');return}
 if(worldEditorActive)return;
 close();worldEditorActive=true;cameraDetached=true;worldEditorMinimised=false;
 worldEditorPanel=document.createElement('div');
 worldEditorPanel.id='haigenWorldEditor';
 worldEditorPanel.style.cssText='position:fixed;z-index:9999;left:8px;top:clamp(105px,24dvh,240px);width:min(338px,calc(100vw - 16px));max-height:55dvh;overflow-y:auto;box-sizing:border-box;background:rgba(22,32,28,.96);color:#f4e9d1;border:2px solid #b58b50;border-radius:12px;padding:10px;box-shadow:0 7px 22px #0009;font:13px system-ui;touch-action:pan-y';
 document.body.appendChild(worldEditorPanel);
 worldEditorDeleteButton=document.createElement('button');
 worldEditorDeleteButton.type='button';
 worldEditorDeleteButton.textContent='✕ Delete';
 worldEditorDeleteButton.setAttribute('aria-label','Delete selected world object');
 worldEditorDeleteButton.style.cssText='position:fixed;z-index:10001;display:none;border:2px solid #e3b69b;border-radius:10px;background:#9f3534;color:white;font:bold 14px system-ui;padding:10px 13px;box-shadow:0 3px 12px #000a;touch-action:manipulation';
 worldEditorDeleteButton.onclick=e=>{
  e.preventDefault();e.stopPropagation();
  if(worldEditorSelected)worldEditorErase(worldEditorSelected);
 };
 document.body.appendChild(worldEditorDeleteButton);
 worldEditorMode='select';worldEditorDrawPanel();
 notify('World Editor: tap an object to select; hold to drag; tap Delete above it to remove.');
}
function worldEditorClose(){
 worldEditorActive=false;worldEditorDrag=null;worldEditorSelected=null;cameraDetached=true;
 if(worldEditorHoldTimer)clearTimeout(worldEditorHoldTimer);worldEditorHoldTimer=null;worldEditorTouches.clear();
 worldEditorSave();if(worldEditorPanel)worldEditorPanel.remove();worldEditorPanel=null;
 if(worldEditorDeleteButton)worldEditorDeleteButton.remove();worldEditorDeleteButton=null;
 notify('World Editor closed. Layout saved on this device.');
}

// V424: clear only fen collision clutter; keep save IDs and all other regions intact.
for(let i=objects.length-1;i>=0;i--){
 const o=objects[i];if(expandedRegion(o.x,o.y)?.id!=='fen')continue;
 const solid=['tree','rock','fir','palm','bareTree','cactus'].includes(o.type);
 const nearPath=fenTrailDistance(o.x,o.y)<185;
 const nearArena=fenArenaDistance(o.x,o.y)<365;
 const v=seeded(o.id*13+771);
 if((nearPath||nearArena)&&['tree','rock','fir','palm','bareTree','cactus','bush'].includes(o.type)||
    (solid&&v>.19)||(o.type==='bush'&&v>.38))objects.splice(i,1);
}
let idleTime=0;// Solid objects use a small spatial hash for efficient iPad collision checks.
const solidCellSize=128,solidCells=new Map();
const solidTypes=new Set(['tree','rock','fir','palm','bareTree','cactus']);
// The beach is walkable: decorative shells, starfish and hidden legacy vegetation
// do not create invisible walls. Keep source IDs and saves unchanged.
function beachScenerySolid(o){
 if(expandedRegion(o.x,o.y)?.id!=='coast')return true;
 return o.type==='palm'&&seeded(Math.abs(Math.floor(o.id||0))*19+17)<=.12;
}
function tidySceneryPlacement(){
 const trees=new Set(['tree','fir','palm','bareTree']),plants=new Set(['flower','bush','mushroom','herb','grass','fern']);
 const all=objects.concat(worldEditorData.placed).filter(o=>!worldEditorHidden.has(o.id));
 const c=document.createElement('canvas');c.width=c.height=2600;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(paintedTrails,0,0);const pixels=g.getImageData(0,0,2600,2600).data;
 function onTrail(x,y,r){for(let a=0;a<9;a++){const angle=a*2.399,rr=a===0?0:r;const px=Math.round((x+Math.cos(angle)*rr)/3),py=Math.round((y+Math.sin(angle)*rr)/3);if(px>=0&&py>=0&&px<2600&&py<2600&&pixels[(py*2600+px)*4+3]>85)return true;}return false;}
 const trunks=all.filter(o=>trees.has(o.type));
 function dry(p){const margin=trees.has(p.type)?45*(p.size||1):18;return !inPond(p.x,p.y,margin)&&mountainRiverDistance(p.x,p.y)>margin&&islandDepth(p.x,p.y)>margin;}
 function move(o,valid){if(dry(o)&&valid(o))return;const x=o.x,y=o.y;for(let k=0;k<480;k++){const a=k*2.399+seeded(o.id)*6.28,r=25+Math.floor(k/12)*35;const p={...o,x:x+Math.cos(a)*r,y:y+Math.sin(a)*r};if(dry(p)&&canPlaceScenery(p)&&valid(p)){o.x=p.x;o.y=p.y;return;}}if(!dry(o)){const list=objects.includes(o)?objects:worldEditorData.placed;const i=list.indexOf(o);if(i>=0)list.splice(i,1);}}
 for(const o of trunks)move(o,p=>!onTrail(p.x,p.y,42*(p.size||1))&&!trunks.some(t=>t!==o&&Math.hypot(t.x-p.x,t.y-p.y)<70));
 for(const o of all.filter(o=>plants.has(o.type)||['rock','stump','log','twig'].includes(o.type)))move(o,p=>!onTrail(p.x,p.y,12)&&!trunks.some(t=>Math.abs(t.x-p.x)<48*(t.size||1)&&p.y>t.y-125*(t.size||1)&&p.y<t.y+12));
}
let sceneryTidied=false;
function rebuildWorldEditorSolids(){
 if(!sceneryTidied&&window.__haigenTrailsReady){sceneryTidied=true;tidySceneryPlacement();}
 solidCells.clear();
 for(const o of objects.concat(worldEditorData.placed)){
  if(sacredGroveClear(o)||habitatClearance(o)||!solidTypes.has(o.type)||worldEditorHidden.has(o.id)||!beachScenerySolid(o))continue;
  if(expandedRegion(o.x,o.y)?.id==='fen'&&(
    fenTrailDistance(o.x,o.y)<185||fenArenaDistance(o.x,o.y)<370||
    seeded(o.id*37+42024)<.77))continue;
  const key=Math.floor(o.x/solidCellSize)+','+Math.floor(o.y/solidCellSize);
  if(!solidCells.has(key))solidCells.set(key,[]);
  solidCells.get(key).push(o);
 }
}
rebuildWorldEditorSolids();
function solidRadius(o){
 const v=seeded(o.id*31+13),size=o.size||1;
 if(o.type==='rock')return (24+Math.abs(o.id%6)*3.8)*(.78+Math.abs(o.id%6)*.12)*size;
 if(o.type==='tree')return (12+v*5)*size;
 if(o.type==='palm'||o.type==='bareTree')return 13*size;
 if(o.type==='fir')return 16*size;
 return 11*size;
}
// Built structures have solid foundations; empty build pads and the jetty remain walkable.
function homeExteriorBlocked(xx,yy){
  if(!(state.campTier>0||housePreviewTier>0))return false;
  const tier=displayedHouseTier(),hx=cottage.x+35,hy=cottage.y-10;
  const drawW=[0,430,475,430,630,910][tier],sprite=cleanHouseArt[tier];
  const drawH=sprite?.naturalWidth?drawW*sprite.naturalHeight/sprite.naturalWidth:[0,403,436,462,501,683][tier];
  const footprints=[null,[.30,.70,.04,.18],[.43,.78,.05,.22],[.44,.78,.05,.23],[.44,.77,.05,.25],[.46,.76,.04,.26]];
  const [half,base,inset,depth]=footprints[tier];
  const bottom=hy+15-drawH*(1-base),top=bottom-drawH*depth;
  return Math.abs(xx-hx)<drawW*(half-inset)&&yy>top&&yy<bottom&&!(tier>=2&&Math.abs(xx-hx)<26&&yy>bottom-30);
}
function blockedByHomestead(x,y){
 if(farmFenceBlocked(x,y))return true;
 if(state.coopTier){
  const w=75+state.coopTier*12,h=65+state.coopTier*13;
  if(Math.abs(x-coopPlot.x)<w/2+11&&y>coopPlot.y-h-11&&y<coopPlot.y+10)return true;
 }
 if(state.woodStorageTier){
  const w=[0,236,300,360][state.woodStorageTier],h=w*2/3;
  if(Math.abs(x-woodPlot.x)<w*.43+10&&y>woodPlot.y+11-h*.48-10&&y<woodPlot.y+11)return true;
 }
 return false;
}

function easternRiverWalkBlocked(x,y){
 if(easternRiverDepth(x,y)>-8)return false;
 // Cross only on the deck of a genuine fixed bridge.
 return !easternBridges.some(bridge=>Math.abs(y-bridge.y)<=27&&Math.abs(x-easternRiverX(bridge.y))<=111);
}
// Frosthold phase 1: fixed world-space footprint; no save schema changes.
const frosthold={x:0,y:-4800,w:960,h:760,gate:100};
const frostholdArt=new Image();frostholdArt.src='./frosthold-exterior.png';
function frostholdBounds(){return {x:-2160,y:-6500,w:4320,h:2880}}
function frostholdPixel(x,y){const b=frostholdBounds();return {u:(x-b.x)*1536/b.w,v:(y-b.y)*1024/b.h}}
function frostholdWorld(u,v){const b=frostholdBounds();return {x:b.x+u*b.w/1536,y:b.y+v*b.h/1024}}
function frostholdSceneryClear(o){const {u,v}=frostholdPixel(o.x,o.y);return u>-35&&u<1571&&v>-35&&v<1059||Math.abs(u-768)<90&&v>=1024&&v<1190}
function frostholdArtReady(){return frostholdArt.complete&&frostholdArt.naturalWidth>0}
function frostholdWalls(){
 const {x,y,w,h,gate}=frosthold,l=x-w/2,t=y-h/2,b=y+h/2;
 return [[l,t,w,48],[l,t,48,h],[l+w-48,t,48,h],[l,b-48,w/2-gate/2,48],[x+gate/2,b-48,w/2-gate/2,48],[x-180,t+110,360,190]];
}
function drawFrostholdForeground(){if(!frostholdArtReady())return;const b=frostholdBounds(),p=frostholdPixel(state.x,state.y);ctx.save();ctx.beginPath();let mask=false;for(const [u,v,w,h,depth] of [[55,500,145,350,850],[1330,500,150,350,850],[195,710,405,160,870],[940,710,390,160,870],[600,655,95,195,850],[840,655,100,195,850],[695,700,145,80,820]]){if(p.v>=depth||p.v<v-70||p.u<u-50||p.u>u+w+50)continue;const q=frostholdWorld(u,v);ctx.rect(q.x,q.y,w*b.w/1536,h*b.h/1024);mask=true}if(mask){ctx.clip();ctx.drawImage(frostholdArt,b.x,b.y,b.w,b.h)}ctx.restore()}
const frostholdArtSolids=[[0,0,1536,210],[0,210,200,660],[1330,210,206,660],[0,870,670,154],[866,870,670,154],[195,720,400,155],[940,720,390,155],[600,655,95,195],[840,655,100,195],[450,210,250,75],[835,210,255,75],[375,440,70,100],[1090,440,70,100],[210,550,130,135],[1190,550,135,135],[470,485,100,70],[965,485,100,70]];
function frostholdBlocked(x,y){if(frostholdArtReady()){const {u,v}=frostholdPixel(x,y);return ((u-767.5)/86)**2+((v-582.5)/46)**2<1||frostholdArtSolids.some(([a,b,w,h])=>u>a-4&&u<a+w+4&&v>b-4&&v<b+h+4)}return frostholdWalls().some(([a,b,w,h])=>x>a-10&&x<a+w+10&&y>b-10&&y<b+h+10)}
// Shared doorway metadata for subsequent interior transitions.
const frostholdRooms={keep:{name:'Central Keep',furniture:[[180,60,120,48,'#705348'],[55,65,55,100,'#665345'],[370,65,55,100,'#665345']]},barracks:{name:'Barracks',furniture:[[45,55,65,95,'#8c6551'],[370,55,65,95,'#8c6551'],[45,190,65,95,'#8c6551'],[370,190,65,95,'#8c6551']]},gatehouse:{name:'Gatehouse',furniture:[[45,55,75,120,'#695749'],[360,55,75,120,'#695749'],[180,75,120,45,'#806c58']]},hall:{name:'Great Hall',furniture:[[80,85,75,180,'#78583e'],[325,85,75,180,'#78583e'],[190,55,100,45,'#59483e']]}};
const frostholdDoors=Object.freeze([{id:'keep',x:0,y:-4868,returnX:0,returnY:-4850},{id:'barracks',x:-255,y:-4770,returnX:-255,returnY:-4745},{id:'hall',x:255,y:-4770,returnX:255,returnY:-4745},{id:'gatehouse',x:0,y:-4500,returnX:0,returnY:-4475}]);
const frostholdArtDoors=[['keep',768,292,768,320],['hall',500,405,500,425],['barracks',1030,405,1030,425],['gatehouse',768,790,768,820]].map(([id,u,v,ru,rv])=>{const p=frostholdWorld(u,v),r=frostholdWorld(ru,rv);return {id,...p,returnX:r.x,returnY:r.y}});
function frostholdDoorNear(x,y){return (frostholdArtReady()?frostholdArtDoors:frostholdDoors).find(d=>Math.hypot(x-d.x,y-d.y)<(frostholdArtReady()?85:35))||null}
function frostholdFoundationChecks(){
 const {x,y,w,h}=frosthold,t=y-h/2,b=y+h/2;
 return {gateOpen:!frostholdBlocked(x,b-24),westWall:frostholdBlocked(x-w/2+24,y),eastWall:frostholdBlocked(x+w/2-24,y),keepSolid:frostholdBlocked(x,t+200),courtOpen:!frostholdBlocked(x,y),doorReturnClear:frostholdDoors.every(d=>!frostholdBlocked(d.returnX,d.returnY)),land: islandDepth(x,y)>0};
}

function drawEmberGround(){
 const z=worldZoom(),ex=W/(2*z)+100,ey=H/(2*z)+100;if(Math.abs(cam.x-6600)>2400+ex||Math.abs(cam.y-2350)>1800+ey)return;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(let gy=Math.floor((cam.y-ey)/85);gy<=Math.ceil((cam.y+ey)/85);gy++)for(let gx=Math.floor((cam.x-ex)/85);gx<=Math.ceil((cam.x+ex)/85);gx++){
 const n=gx*173+gy*389,x=gx*85+seeded(n)*70,y=gy*85+seeded(n+1)*70;if(emberBiomeWeight(x,y)<.65||islandDepth(x,y)<90||emberLavaAt(x,y)||seeded(n+2)<.4)continue;
 const a=12+seeded(n+3)*30,b=a*.48,h=a*(.55+seeded(n+4)*1.15);
 const facet=(pts,color)=>{ctx.fillStyle=color;ctx.beginPath();pts.forEach(([u,v],i)=>i?ctx.lineTo(x+u,y+v):ctx.moveTo(x+u,y+v));ctx.closePath();ctx.fill()};
 ctx.fillStyle='#19171a88';ctx.beginPath();ctx.ellipse(x+5,y+3,a*1.15,b,0,0,Math.PI*2);ctx.fill();
 facet([[-a,0],[-a*.7,-h*.75],[-a*.15,-h],[a*.55,-h*.83],[a,-b],[a*.65,b],[-a*.55,b]],'#28262b');
 facet([[-a*.7,-h*.75],[-a*.15,-h],[a*.55,-h*.83],[a*.2,-h*.45],[-a*.45,-h*.35]],'#625954');
 facet([[-a*.7,-h*.75],[-a*.45,-h*.35],[-a*.55,b],[-a,0]],'#484146');
 facet([[-a*.45,-h*.35],[a*.2,-h*.45],[a*.65,b],[-a*.55,b]],'#3b3639');
 facet([[a*.2,-h*.45],[a*.55,-h*.83],[a,-b],[a*.65,b]],'#201f24');
 ctx.strokeStyle='#8a7467';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-a*.7,y-h*.75);ctx.lineTo(x-a*.15,y-h);ctx.lineTo(x+a*.55,y-h*.83);ctx.stroke();
 if(seeded(n+5)>.65){ctx.strokeStyle='#a34c2d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-a*.3,y-h*.3);ctx.lineTo(x-a*.05,y-h*.05);ctx.lineTo(x-a*.2,y+b*.4);ctx.stroke();}
 }
 for(const side of [-1,1]){for(const [width,color] of [[100,'#241c1b'],[76,'#773021'],[54,'#df4b19'],[30,'#ff8c27'],[9,'#ffd16a']]){ctx.beginPath();for(let y=2200;y<=3450;y+=15){const x=emberLavaX(y,side);if(y===2200)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}}
 ctx.restore();
}
const dwarfImages={};
for(const kind of ['stand','walk'])for(const dir of ['front','back','left','right']){const img=new Image();img.src=kind==='walk'&&dir==='right'?'./dwarf_01_walk_right.png':'./dwarf_'+kind+'_'+dir+'.png';dwarfImages[kind+dir]=img;}
const emberDwarves=[{name:'Brokkr',x:6680,y:2600,phase:0},{name:'Sindri',x:6920,y:2700,phase:2.1,variant:2},{name:'Dave Ironroot',x:6760,y:2780,phase:3.4,variant:3},{name:'Dwarf woman',x:6860,y:2830,phase:4.8,variant:4}];
const dwarfSecondArt=new Image();dwarfSecondArt.src='./dwarf_02_sprite_sheet.png';
const dwarfExtraArt={3:new Image(),4:new Image()};dwarfExtraArt[3].src='./dwarf_03_sprite_sheet.png';dwarfExtraArt[4].src='./dwarf_04_sprite_sheet.png';
const dwarfVerticalWalks={};
for(const variant of [2,3,4]){
 for(const dir of ['front','back']){
  const image=new Image();
  image.src='./dwarf_0'+variant+'_walk_'+dir+'.png';
  dwarfVerticalWalks[variant+dir]=image;
 }
}
const dwarfFrames=new Map();
function drawEmberDwarf(d){
 const verticalWalk=d.moving&&dwarfVerticalWalks[d.variant+d.dir];
 if(d.variant>=2&&!verticalWalk?.naturalWidth){const im=d.variant===2?dwarfSecondArt:dwarfExtraArt[d.variant];if(!im.naturalWidth)return;const side=d.dir==='left'||d.dir==='right',walk=side&&d.moving;const row=walk?(d.dir==='right'?1:2):0,n=walk?6:4,idx=walk?Math.floor(d.clock/150)%6:({front:0,right:1,back:2,left:3})[d.dir]??0;const bounds=[[0,.38],[.39,.67],[.68,.96]][row],sw=im.naturalWidth/n,sh=im.naturalHeight*(bounds[1]-bounds[0]),h=105,w=h*sw/sh;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,idx*sw,im.naturalHeight*bounds[0],sw,sh,d.x-w/2,d.y-h+5,w,h);ctx.restore();return;}
 const key=(d.moving?'walk':'stand')+d.dir,img=verticalWalk||dwarfImages[key];if(!img?.naturalWidth)return;
 const frame=d.moving?Math.floor(d.clock/150)%6:0,k=(d.variant||1)+key+frame;
 if(!dwarfFrames.has(k)){const n=d.moving?6:1,sw=img.naturalWidth/n,c=document.createElement('canvas');c.width=Math.round(sw);c.height=img.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,frame*sw,0,sw,img.naturalHeight,0,0,c.width,c.height);const p=g.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,b=-1,rr=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p[(y*c.width+x)*4+3]>128){l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);b=Math.max(b,y);}if(b<0)return;dwarfFrames.set(k,{c,l,t,w:rr-l+1,h:b-t+1});}
 const f=dwarfFrames.get(k),h=105,w=h*f.w/f.h;ctx.save();ctx.imageSmoothingEnabled=false;nordicContactShadow(d.x,d.y+5,24,7);ctx.drawImage(f.c,f.l,f.t,f.w,f.h,d.x-w/2,d.y-h+5,w,h);ctx.restore();
}
function queueEmberDwarves(drawables){
 const now=performance.now();
 for(const d of emberDwarves){
  const dt=Math.min(50,Math.max(0,now-(d.lastTick||now)));d.lastTick=now;d.clock=now;d.moving=false;
  if(!d.home){d.home={x:d.x,y:d.y};d.waitUntil=now+1000+Math.random()*5000;}
  if(!d.target&&now>=d.waitUntil){
   for(let j=0;j<10;j++){const a=Math.random()*Math.PI*2,rad=70+Math.random()*310;const p={x:d.home.x+Math.cos(a)*rad,y:d.home.y+Math.sin(a)*rad};if(!autoStand(p.x,p.y))continue;const path=awakeningRoute(p,18,d);if(path.length){d.target=p;d.path=path;break;}}
   if(!d.target)d.waitUntil=now+3000+Math.random()*5000;
  }
  if(d.target){
   const p=d.path[0];if(!p||dist(d,d.target)<=18){d.target=null;d.path=[];d.waitUntil=now+3000+Math.random()*12000;}
   else{const dx=p.x-d.x,dy=p.y-d.y,len=Math.hypot(dx,dy),step=Math.min(len,dt*.055);if(len<1)d.path.shift();else{const x=d.x+dx/len*step,y=d.y+dy/len*step;if(autoStand(x,y)){d.x=x;d.y=y;d.moving=step>0;d.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'front':'back');}else{d.target=null;d.path=[];d.waitUntil=now+2000+Math.random()*4000;}}}
  }
  d.dir=d.dir||'front';if(Math.abs(d.x-cam.x)<1300&&Math.abs(d.y-cam.y)<1000)drawables.push({y:d.y,draw:()=>drawEmberDwarf(d)});
 }
}
const emberMountainArt=new Image();emberMountainArt.src='./ember_mountain_clean.png';
function emberMountainBlocked(x,y){return emberMountainArt.naturalWidth>0&&Math.pow((x-6800)/1060,2)+Math.pow((y-1800)/520,2)<1;}
function drawEmberMountain(){if(!emberMountainArt.naturalWidth)return;const w=2400,h=w*emberMountainArt.naturalHeight/emberMountainArt.naturalWidth;ctx.save();const g=ctx.createRadialGradient(6800,2200,100,6800,2200,1450);g.addColorStop(0,'#423a32aa');g.addColorStop(1,'#423a3200');ctx.fillStyle=g;ctx.fillRect(5350,750,2900,2900);ctx.drawImage(emberMountainArt,5600,2400-h,w,h);ctx.restore();}
function drawFrosthold(){if(frostholdArtReady()){const b=frostholdBounds();ctx.drawImage(frostholdArt,b.x,b.y,b.w,b.h);return}
 const {x,y,w,h}=frosthold,l=x-w/2,t=y-h/2,b=y+h/2;
 if(Math.abs(cam.x-x)>w/2+W/worldZoom()||Math.abs(cam.y-y)>h/2+H/worldZoom())return;
 ctx.save();
 const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
 rect(l,t,w,h,'#b8cbd1');
 for(let j=0;j<h;j+=24)for(let i=0;i<w;i+=32){const n=(i*17+j*13)%97;rect(l+i,t+j,Math.min(31,w-i),Math.min(23,h-j),n<30?'#a8bdc6':n<65?'#c0d0d5':'#b3c5cc')}
 rect(x-54,t+300,108,h-300,'#849da9');
 for(let j=t+304;j<b;j+=18){rect(x-51,j,102,15,'#a4b8c1');rect(x-2,j,2,15,'#748e9b')}
 function masonry(a,b,ww,hh){
 rect(a+8,b+9,ww,hh,'#829ba9');rect(a,b,ww,hh,'#425968');
 for(let j=12;j<hh-4;j+=16)for(let i=4;i<ww-4;i+=25){const k=(j*11+i*7)%53;rect(a+i,b+j,Math.min(23,ww-i-3),Math.min(14,hh-j-2),k<18?'#657d8c':k<35?'#526b7b':'#738a98')}
 rect(a,b,ww,10,'#e2edf0');rect(a,b+10,ww,4,'#9bb7c5');
 }
 // Courtyard circulation: cross-axis paths, raised keep approach and side courts.
 rect(l+64,t+390,w-128,72,'#829ba8');
 for(let i=l+66;i<l+w-64;i+=26){rect(i,t+394,23,64,'#a7bbc4');rect(i,t+426,23,2,'#738d9a')}
 for(const side of [-1,1]){
 const cx=x+side*255;
 rect(cx-95,t+475,190,165,'#8da6b1');
 rect(cx-89,t+481,178,153,'#cbd9dd');
 for(let j=0;j<153;j+=25)for(let i=0;i<178;i+=29)rect(cx-87+i,t+483+j,Math.min(26,176-i),Math.min(22,151-j),'#b5c8cf');
 for(const dx of [-75,75]){rect(cx+dx-5,t+488,10,17,'#465c68');rect(cx+dx-7,t+482,14,8,'#eeb46e')}
 }
 for(let j=0;j<7;j++){rect(x-68,t+300+j*8,136,7,j%2?'#9bb0ba':'#b9ccd3');rect(x-68,t+307+j*8,136,1,'#536f7e')}
 for(const [a,b,ww,hh] of frostholdWalls())masonry(a,b,ww,hh);
 function tower(a,b,ww,hh){
 masonry(a,b,ww,hh);rect(a+7,b+9,ww-14,hh-25,'#344b5b');
 rect(a+13,b+15,ww-26,hh-37,'#607b8b');
 for(let i=0;i<ww;i+=24){rect(a+i,b-7,Math.min(15,ww-i),18,'#6c8494');rect(a+i,b-7,Math.min(15,ww-i),5,'#edf4f5')}
 rect(a+ww/2-5,b+hh-25,10,17,'#263c4c');
 }
 for(const a of [l,l+w-48])for(const z of [t,b-48])tower(a,z,48,48);
 const kx=x-180,ky=t+110;
 tower(kx,ky,72,190);tower(kx+288,ky,72,190);
 rect(kx+76,ky+10,208,110,'#344f62');
 for(let j=0;j<110;j+=12)rect(kx+80,ky+10+j,200,2,'#718b9b');
 rect(x-4,ky+8,8,112,'#d7e6ed');
 rect(x-32,ky+145,64,45,'#283c49');rect(x-27,ky+150,54,40,'#65554b');
 for(const a of [x-46,x+38]){rect(a,ky+150,8,20,'#344655');rect(a-2,ky+145,12,9,'#f5b76b')}
 for(const a of [x-98,x+50])tower(a,b-48,48,48);
 // Layered Nordic architectural detailing, aligned with the existing collision footprint.
 function banner(bx,by){rect(bx-2,by-3,30,4,'#b8a27a');rect(bx,by,26,45,'#263e58');rect(bx+3,by+3,20,37,'#365a78');rect(bx+11,by+8,4,24,'#c7dbe5');rect(bx+6,by+13,14,4,'#c7dbe5');rect(bx+5,by+42,16,5,'#365a78');rect(bx+10,by+47,6,4,'#365a78')}
 function roof(ax,ay,ww,hh){ctx.beginPath();ctx.moveTo(ax-8,ay+hh);ctx.lineTo(ax+ww/2,ay);ctx.lineTo(ax+ww+8,ay+hh);ctx.closePath();ctx.fillStyle='#243d50';ctx.fill();for(let j=8;j<hh;j+=9){const half=(ww/2+8)*j/hh;rect(ax+ww/2-half,ay+j,half*2,2,'#536e82')}ctx.strokeStyle='#e0edf2';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(ax-8,ay+hh);ctx.lineTo(ax+ww/2,ay);ctx.lineTo(ax+ww+8,ay+hh);ctx.stroke();rect(ax+ww/2-2,ay-12,4,15,'#9cabb4')}
 for(const ax of [kx,kx+288]){roof(ax,ky-43,72,62);banner(ax+23,ky+88);for(let j=35;j<150;j+=43){rect(ax+31,ky+j,10,22,'#243744');rect(ax+33,ky+j+4,6,14,'#e1ad68')}}
 roof(kx+76,ky-38,208,78);
 for(const bx of [x-118,x+92])banner(bx,ky+112);
 for(const [ax,ay,ww,hh] of frostholdWalls()){for(let i=12;i<ww-8;i+=29){const len=5+((i*7+hh)%13);rect(ax+i,ay+11,3,len,'#b8dce8');rect(ax+i+1,ay+11,1,len,'#e9f5f8')}if(ww>100){for(let i=18;i<ww-12;i+=36){rect(ax+i,ay-5,20,12,'#607b8a');rect(ax+i,ay-5,20,4,'#edf4f5')}}}
 for(const ax of [l+75,l+w-75])for(const ay of [t+350,t+530]){rect(ax-6,ay,12,25,'#384c59');rect(ax-10,ay-6,20,9,'#8c7959');rect(ax-5,ay-4,10,5,'#ffca82')}
 for(const d of frostholdDoors){if(d.id==='keep')continue;rect(d.x-24,d.y-30,48,30,'#415968');rect(d.x-14,d.y-25,28,25,'#785b43');rect(d.x-24,d.y-30,48,5,'#e4eff2')}
 ctx.restore();
}
// Ground footprint of the Great Stump, normalized to its rendered artwork.
// Leave the central path and staircase open; the upper trunk is overhead scenery.
function greatStumpBlocked(x,y){
 const a=abandonedTrollStump,u=(x-a.x)/a.width+.5,v=(y-a.y+a.height-24)/a.height;
 if(u<0||u>1||v<.36||v>1)return false;
 const left=[[.22,.36],[.49,.36],[.49,.64],[.45,.69],[.44,.76],[.40,.80],[.43,.88],[.39,.88],[.35,.84],[.29,.92],[.25,.93],[.26,.87],[.20,.91],[.15,.88],[.10,.91],[.12,.83],[.07,.85],[.09,.78],[.01,.77],[.02,.70],[.10,.61],[.16,.50]];
 const right=[[.51,.36],[.76,.36],[.82,.48],[.90,.60],[.96,.69],[.99,.77],[.93,.77],[.89,.75],[.88,.84],[.84,.82],[.82,.85],[.76,.83],[.72,.88],[.68,.86],[.69,.93],[.63,.91],[.59,.85],[.55,.88],[.50,.88],[.53,.80],[.55,.75],[.56,.69],[.51,.64]];
 return caveContains(left,u,v)||caveContains(right,u,v);
}
function blockedBySolid(x,y){if(emberMountainBlocked(x,y)||emberLavaAt(x,y))return true;if(workshopExteriorBlocked(x,y))return true;if(sacredGroveBlocked(x,y))return true;if(greatStumpBlocked(x,y))return true;if(landingBlocked(x,y))return true;if(frostholdBlocked(x,y))return true;if(window.__gloamAddon?.arena(x,y))return false;
 if(easternRiverWalkBlocked(x,y))return true;
 if(worldEditorBuildingBlocks(x,y))return true;
 if(islandDepth(x,y)<-105)return true; // V157: generous walkable shallows, deep sea still gated by flippers
 if(walkingLakeLevel(x,y)<.475&&!onLakeIsland(x,y))return true; // Match darkest pond fill at .48, with small tolerance for pixel-snapped shoreline
 if(blockedByHomestead(x,y))return true;
 // V303: stone's lower carved pedestal is physically solid; leave room to approach its front.
 if(Math.abs(x-ruins.x)<62&&y>ruins.y-83&&y<ruins.y+24)return true;
 const cx=Math.floor(x/solidCellSize),cy=Math.floor(y/solidCellSize);
 for(let ix=cx-1;ix<=cx+1;ix++)for(let iy=cy-1;iy<=cy+1;iy++){
  const bucket=solidCells.get(ix+','+iy);if(!bucket)continue;
  for(const o of bucket){
   const dx=x-o.x,dy=(y-o.y)*.92,rad=solidRadius(o)+10;
   if(dx*dx+dy*dy>=rad*rad)continue;
   if(state.removed.includes(o.id)||stumpEntranceClear(o)||campsiteProtected(o)||frostholdSceneryClear(o)||landingClear(o))continue;
   if(dx*dx+dy*dy<rad*rad)return true;
  }
 }
 return false;
}
function resolveSolidMovement(startX,startY,endX,endY){
 if(!blockedBySolid(endX,endY))return {x:endX,y:endY};
 // Old saves can load inside an obstacle. Allow walking out rather than trapping Haigen.
 if(blockedBySolid(startX,startY))return {x:endX,y:endY};
 // Axis-separated movement slides smoothly along trunks and rock faces.
 let x=startX,y=startY;
 if(!blockedBySolid(endX,y))x=endX;
 if(!blockedBySolid(x,endY))y=endY;
 // When neither single-axis attempt works, stay outside the solid.
 return {x,y};
}

// V171: autonomous navigation recovery. Never teleport during manual play.
let autoStuckMs=0,autoStuckNoticeAt=0,autoRecoveryUntil=0,autoRecoveryGoal=null,autoRecoveryOrigin=null,autoRecoveryElapsed=0;
function recoverAutonomousHaigen(dt,oldX,oldY){
 if(!state.autonomy||state.resting||paintingNow||homeInside){loopSamples=[];loopStrikes=0;}else if(time>=loopSampleAt){loopSampleAt=time+250;loopSamples.push({x:state.x,y:state.y});if(loopSamples.length>32)loopSamples.shift();if(loopSamples.length>=24&&time-loopLastAt>8000){let travel=0;for(let i=1;i<loopSamples.length;i++)travel+=dist(loopSamples[i],loopSamples[i-1]);const start=loopSamples[0],end=loopSamples[loopSamples.length-1],span=Math.max(...loopSamples.map(p=>dist(p,start)));if(travel>45&&dist(start,end)<Math.max(18,travel*.22)&&span<125){loopLastAt=time;loopStrikes++;learnedJourney=null;for(const p of loopSamples)loopAvoid.set(Math.round(p.x/56)+','+Math.round(p.y/56),time+90000);for(const [k,v] of loopAvoid)if(v<=time)loopAvoid.delete(k);awakeningRoutes.clear();awakeningPath=[];autoRouteRetryAt=0;rapidBumps=0;navProgressWindow=0;if(loopStrikes>=2){if(autoNav.key)blockedAutoGoals.set(autoNav.key,time+90000);if(autoJobId==='farm-bed'){farmRouteCooldown=time+90000;farmRouteAttempt=null;}state.autoFreeJob=null;independentAgenda.remaining=0;autoDestination=null;autoResetNav();autoRecoveryGoal=null;for(const r of [140,220,320]){for(let k=0;k<12;k++){const a=k*Math.PI/6,p={x:state.x+Math.cos(a)*r,y:state.y+Math.sin(a)*r};if(autoStand(p.x,p.y)&&awakeningRoute(p,12).length){autoRecoveryGoal=p;break;}}if(autoRecoveryGoal)break;}if(autoRecoveryGoal){autoRecoveryUntil=time+5000;autoPause=0;}loopStrikes=0;}loopSamples=[];}else if(span>125)loopStrikes=0;}}

 if(!state.autonomy||state.resting||paintingNow||homeInside||autoPause>0){autoStuckMs=0;autoRecoveryOrigin=null;autoRecoveryElapsed=0;return}
 if(!autoRecoveryOrigin)autoRecoveryOrigin={x:state.x,y:state.y};
 autoRecoveryElapsed+=dt;
 if(autoRecoveryElapsed>=4500){const stalled=dist(state,autoRecoveryOrigin)<18;autoRecoveryOrigin={x:state.x,y:state.y};autoRecoveryElapsed=0;if(stalled&&autoNav.key&&time>=autoRecoveryUntil){if(autoJobId==='farm-bed'){farmRouteCooldown=time+90000;farmRouteAttempt=null;}autoResetNav();autoDestination=null;state.autoFreeJob=null;independentAgenda.remaining=0;autoRecoveryGoal=null;for(const radius of [90,150,220]){for(let k=0;k<16;k++){const p={x:state.x+Math.cos(k*Math.PI/8)*radius,y:state.y+Math.sin(k*Math.PI/8)*radius};if(autoStand(p.x,p.y)&&awakeningRoute(p,12).length){autoRecoveryGoal=p;break;}}if(autoRecoveryGoal)break;}if(autoRecoveryGoal){autoRecoveryUntil=time+3500;autoRouteRetryAt=0;autoPause=0;return;}}}
 const moved=Math.hypot(state.x-oldX,state.y-oldY);
 autoStuckMs=moved<.3?autoStuckMs+dt:0;
 if(autoStuckMs<6500)return;
 if(!blockedBySolid(state.x,state.y)){autoStuckMs=0;autoResetNav();autoDestination=null;return;}
 autoStuckMs=0;
 // Search in expanding rings for clear, walkable terrain.
 const ox=state.x,oy=state.y;
 for(const radius of [65,110,165,230,320,440]){
  for(let k=0;k<24;k++){
   const a=k*Math.PI/12+radius*.003,x=ox+Math.cos(a)*radius,y=oy+Math.sin(a)*radius;
   if(x<WORLD_MIN+60||x>WORLD-60||y<WORLD_MIN+60||y>WORLD-60)continue;
   if(blockedBySolid(x,y)||islandDepth(x,y)<35||walkingLakeLevel(x,y)<.85)continue;
   state.x=x;state.y=y;autoDestination=null;autoPause=1200;
   if(time>autoStuckNoticeAt){autoStuckNoticeAt=time+15000;think('These trees have boxed me in. I found a way out!',3500,true);notify('🌲 Haigen escaped a blocked route.')}
   return;
  }
 }
 autoDestination=null;autoPause=1800;
}
function update(dt){
 tickMeatDecay();
 tickEinar(dt);workshopDoorCooldown=Math.max(0,workshopDoorCooldown-dt);if(workshopInside){updateWorkshop(dt);return;}if(workshopEnter())return;
 if(workshopPreview&&!workshopPreviewClosed&&workshopArt.complete&&workshopArt.naturalWidth){workshopInside=true;updateWorkshop(dt);return;}
 for(const f of state.structures)if(f.kind==='campfire')tickFire(f,dt);
 tickFire(shipHearth(landingSite()),dt);
 fishRoastTick(dt);if(frostholdRoom){updateFrostholdRoom(dt);return}frostholdEntryCooldown=Math.max(0,frostholdEntryCooldown-dt);if(!frostholdEntryCooldown&&!state.autonomy&&frostholdArtReady()){const p=frostholdPixel(state.x,state.y);if(frostholdArtDoors.some(d=>Math.hypot(state.x-d.x,state.y-d.y)<24)&&frostholdInteract())return;}updateRooster(dt);if(state.mothlightMs>0)state.mothlightMs=Math.max(0,state.mothlightMs-dt);paintingNow=false;updateCaveResidents(dt);updateElves(dt);if(trollDoorCooldown>0)trollDoorCooldown=Math.max(0,trollDoorCooldown-dt);if(mountainInside){updateMountain(dt);return}if(trollDoorCooldown===0&&!state.autonomy&&!homeInside&&!visitorRoom&&Math.hypot(state.x-trollStumpHome.x,state.y-trollStumpHome.y+12)<75){enterMountain();if(mountainInside)return}if(trollStumpInside){updateNico(dt);state.daytime+=dt*.00015;const pad=controllerMove();checkShoulders();checkActions();if(!trollStumpInside)return;if(supperElapsed){tickSupper(dt);return}let dx=joy.x+pad.x+(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),dy=joy.y+pad.y+(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);const mag=Math.hypot(dx,dy);trollRoomPlayer.moving=mag>.08;if(mag>.08){dx/=Math.max(1,mag);dy/=Math.max(1,mag);const nx=trollRoomPlayer.x+dx*dt*.00019,ny=trollRoomPlayer.y+dy*dt*.00019;if(trollRoomWalkable(nx,trollRoomPlayer.y))trollRoomPlayer.x=nx;if(trollRoomWalkable(trollRoomPlayer.x,ny))trollRoomPlayer.y=ny;trollRoomPlayer.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');trollRoomPlayer.steps+=dt;if(inTreasureCave){
 if(dy>0&&trollRoomPlayer.y>=.94)leaveTrollRoom();
}else if(dy<0&&trollRoomPlayer.y<=.23){
 changeTrollChamber(true);
}else if(dy>0&&trollRoomPlayer.y>=.94)leaveTrollRoom();}time+=dt;return}if(trollDoorCooldown===0&&trollStumpDoorNear()&&!state.autonomy){enterTrollRoom();return}tickArtMarket(dt);updateNico(dt);updateWanderer(dt);updateSurvival(dt);updateWastelandGhosts(dt);if(ghostStunMs>0){time+=dt;return}if(collapseRemaining>0){time+=dt;return}state.energy=Math.max(0,Math.min(100,state.energy+(state.resting?dt*.012:-dt*.00042)));if(state.resting){state.health=Math.min(100,state.health+dt*.0015);if(state.energy>=90&&state.autonomy&&state.health>=77&&state.poisonMs<=0){state.resting=false;think('I dreamed Dylan was in charge. Terrifying.',4400,true)} }state.fun=Math.max(0,state.fun-dt*.000035);state.activity=Math.max(0,state.activity-dt*.00005);state.hungerClock+=dt;if(state.hungerClock>=1000){const ticks=Math.floor(state.hungerClock/1000);state.hungerClock-=ticks*1000;const oldHunger=state.hunger;state.hunger=Math.max(0,state.hunger-ticks*.069);if(oldHunger>45&&state.hunger<=45)notify('🍎 Haigen is getting hungry. Gather food or cook a meal!');if(oldHunger>20&&state.hunger<=20)notify('🥣 Haigen needs something to eat soon.');if(state.hunger===0)state.health=Math.max(10,state.health-ticks*.012)}updateWeather(dt);mindTick(dt);storyTick();updateTrolls(dt);updateRegionalWildlife(dt);updateWoodlandCritters(dt);updateChickens(dt);checkFishingBite();updateBeasts(dt);// Old saves could retain an outdoor sleep pose directly on the house roof.
 // Wake Haigen there so he can approach the proper door and rest in bed.
 if(state.autonomy&&state.resting&&!homeInside&&state.campTier>1&&
    Math.hypot(state.x-(cottage.x+35),state.y-(cottage.y-10))<310){
  state.resting=false;travelCamp=null;
 }
 const prevPlayerX=state.x,prevPlayerY=state.y;time+=dt;stepHaigenKnock(dt);state.daytime+=dt*.00015;const pad=controllerMove();checkShoulders();checkActions();const pads=navigator.getGamepads?Array.from(navigator.getGamepads()||[]):[];const connected=pads.filter(p=>p&&p.connected);const debug=$('padDebug');if(debug){const active=connected[0];debug.textContent=active?'🎮 Connected · stick '+pad.x.toFixed(2)+', '+pad.y.toFixed(2)+' · AI '+(state.autonomy?'ON':'OFF'):'🎮 No controller detected · AI '+(state.autonomy?'ON':'OFF')}const playerInput=controlledSibling!=='inca'&&(Math.hypot(pad.x,pad.y)>0.38||Math.hypot(joy.x,joy.y)>0.12||!!(keys.d||keys.a||keys.w||keys.s||keys.ArrowRight||keys.ArrowLeft||keys.ArrowUp||keys.ArrowDown));if(playerInput){idleTime=0}else if(!state.skiffAtSea&&!state.raftAfloat&&!state.autonomy&&!state.resting){idleTime+=dt;if(idleTime>15000){idleTime=0;setAutonomy(true);notify('🌲 Haigen has resumed his own adventures.')}}if(state.resting&&playerInput){state.resting=false;notify('🌤️ Haigen wakes up!')}if(state.autonomy&&playerInput){setAutonomy(false);idleTime=0;}if(state.autonomy&&!(haigenKnock&&haigenKnock.remaining>0)){autonomousTick(dt)}let dx=joy.x+pad.x+(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),dy=joy.y+pad.y+(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);if(controlledSibling==='inca'){dx=0;dy=0;}let mag=Math.hypot(dx,dy);if(state.raftAfloat){raftMove(dt,dx,dy)}else if(raftWalkBoard(dx,dy)){}else if(state.skiffAtSea){skiffMove(dt,dx,dy)}else if(!state.autonomy&&!state.resting&&!(haigenKnock&&haigenKnock.remaining>0)&&mag>.05){state.activity=Math.min(100,state.activity+dt*.002);state.fun=Math.min(100,state.fun+dt*.0005);dx/=Math.max(1,mag);dy/=Math.max(1,mag);const swim=walkingLakeLevel(state.x,state.y)<.82,sea=islandDepth(state.x,state.y)<0;state.x=clamp(state.x+dx*dt*(swim?.115:sea?.135:.19),WORLD_MIN+50,WORLD-50);state.y=clamp(state.y+dy*dt*(swim?.115:sea?.135:.19),WORLD_MIN+50,WORLD-50);state.steps+=dt*.19}if(!homeInside&&!state.skiffAtSea&&!state.raftAfloat){const safePos=resolveSolidMovement(prevPlayerX,prevPlayerY,state.x,state.y);state.x=safePos.x;state.y=safePos.y;}
// Homestead collision and persistent entry/exit. Door is the only passage.
if(state.campTier>0||housePreviewTier>0){
 const hx=cottage.x+35,hy=cottage.y-10,tier=displayedHouseTier();
 // V238: one shared geometry for doorways, room coordinates and floor transitions.
 const widths=[0,430,475,560,630,910],heights=[0,403,436,462,501,683];
 const width=widths[tier]||330,height=heights[tier]||310;
 const halfWidth=width*.43,front=hy+13,back=hy-height*.78;
 // Tier 1 approved cottage artwork has its door at ~30% of the facade width (not 36%).
 // Keep interior staircase geometry independent so the working room collision remains intact.
 const doorFractions=[0,.5,.5,.5,.5,.5];
 const exteriorDoorX=hx+(doorFractions[tier]-.5)*width;
 // Interior stairs remain centred on their own artwork, independent of the exterior facade.
 const interiorDoorX=hx;
 const doorX=homeInside?interiorDoorX:exteriorDoorX;
 const doorHalf=26;
 const withinDoor=Math.abs(state.x-doorX)<=doorHalf;
 const exteriorSprite=cleanHouseArt[tier],exteriorWidth=tier===3?430:width;
 const exteriorHeight=exteriorSprite?.naturalWidth?exteriorWidth*exteriorSprite.naturalHeight/exteriorSprite.naturalWidth:height;
 const doorstep=hy+15-exteriorHeight*(1-[0,.70,.78,.78,.77,.76][tier]);
 const crossedIn=!homeInside&&tier>=2&&homeStairCooldown===0&&Math.abs(state.x-exteriorDoorX)<Math.max(26,exteriorWidth*.075)&&state.y<prevPlayerY&&state.y<=doorstep+24&&state.y>=doorstep-35;
 const exitThreshold=back+(front-back)*.90;
 const crossedOut=homeInside&&homeFloor===0&&homeStairCooldown===0&&withinDoor&&state.y>=back+(front-back)*.84&&(state.y>prevPlayerY||(!state.autonomy&&dy>.05));
 const roomX=(state.x-(hx-halfWidth))/(halfWidth*2);
 const roomY=(state.y-back)/(front-back);
 const oldRoomX=(prevPlayerX-(hx-halfWidth))/(halfWidth*2);
 const oldRoomY=(prevPlayerY-back)/(front-back);
 homeStairCooldown=Math.max(0,homeStairCooldown-dt);
 if(crossedIn&&tier>=2){
  stepIntoHome(interiorDoorX,front);
 }else if(crossedOut){
  homeInside=false;autonomousHomeVisit=false;homeFloor=0;homeDoorOpen=1;
  state.x=exteriorDoorX;state.y=doorstep+38;homeStairCooldown=500;
  notify('🚪 Haigen steps outside.');
 }else if(!homeInside){
  // Do not let the player bypass the entrance through walls or roof.
  // Ground footprint only: roof overhang and decorative doorstep are not solid.
  const solid=homeExteriorBlocked;
  const nx=state.x,ny=state.y;
  if(solid(nx,ny)&&!solid(prevPlayerX,prevPlayerY)){
   state.x=prevPlayerX;state.y=prevPlayerY;
   if(!solid(nx,prevPlayerY))state.x=nx;
   if(!solid(state.x,ny))state.y=ny;
  }
 }else if(tier>=3){
  homeFloor=0;
  const blocked=(xx,yy)=>Math.abs(xx-hx)<=doorHalf&&yy>=back+(front-back)*.80&&yy<=front?false:(tier===3?tier3Blocked:tier===4?tier4Blocked:longhouseBlocked)(.06+.88*(xx-hx+halfWidth)/(2*halfWidth),.07+.88*(yy-back)/(front-back));
  const nx=state.x,ny=state.y;
  if(blocked(nx,ny)){
   state.x=prevPlayerX;state.y=prevPlayerY;
   if(!blocked(nx,prevPlayerY))state.x=nx;
   if(!blocked(state.x,ny))state.y=ny;
   if(blocked(state.x,state.y)){state.x=hx;state.y=back+(front-back)*.86;}
  }
 }else{
  // V240: hard containment recovery. Previous collision only rejected NEW
  // invalid positions; once already outside a wall, sliding could never recover.
  // Clamp feet into the room before checking furniture or staircase triggers.
  const safeLeft=hx-halfWidth+halfWidth*2*.32;
  const safeRight=hx+halfWidth-halfWidth*2*.32;
  const safeBack=back+(front-back)*(homeFloor===1?.16:(tier<=2?.38:.25));
  const frontLimit=(xx)=>Math.abs(xx-doorX)<=doorHalf*.85?.945:.80;
  const safeFront=back+(front-back)*frontLimit(state.x);
  state.x=Math.max(safeLeft,Math.min(safeRight,state.x));
  state.y=Math.max(safeBack,Math.min(safeFront,state.y));
  const stairTier=false;homeFloor=0;
  // Stairs are walkable, with a transition at the upper landing.
  const inStairLane=roomX>=.32&&roomX<=.41;
  const atTop=inStairLane&&roomY<=.34&&oldRoomY>.34;
  const atBottom=homeFloor===1&&roomX<=.39&&roomY>=.30&&roomY<=.78&&oldRoomX>.39;
  if(stairTier&&homeStairCooldown===0&&homeFloor===0&&atTop){
   homeFloor=1;homeStairCooldown=850;
   state.x=hx-halfWidth*.22;state.y=back+(front-back)*.55;
   notify('Haigen climbs upstairs.');
  }else if(stairTier&&homeStairCooldown===0&&homeFloor===1&&atBottom){
   homeFloor=0;homeStairCooldown=850;
   state.x=hx-halfWidth*.44;state.y=back+(front-back)*.44;
   notify('Haigen goes downstairs.');
  }else{
   const inBox=(x1,y1,x2,y2)=>roomX>x1&&roomX<x2&&roomY>y1&&roomY<y2;
   const wall=roomX<.32||roomX>.68||roomY<(homeFloor===1?.16:(tier<=2?.38:(inStairLane?.25:.31)))||roomY>frontLimit(state.x);
   // Tier-specific footprint masks leave a continuous corridor to the stairs.
   const bed=tier<=2&&inBox(.15,.34,.39,.77);
   const hearth=inBox(.62,.13,.78,.34);
   const table=tier===2&&inBox(.69,.49,.82,.73);
   const grandTable=tier>=3&&inBox(.39,.44,.73,.78);
   const storage=tier>=2&&inBox(.82,.53,.91,.82);
   const upstairsBed=homeFloor===1&&inBox(.61,.20,.86,.52);
   const upstairsChest=homeFloor===1&&inBox(.46,.12,.53,.28);
   const stairSide=stairTier&&inBox(.055,.12,.085,.55);
   const blocked=secondBedBlocked(tier,.06+.88*roomX,.07+.88*roomY)||wall||(homeFloor===0&&(bed||hearth||table||grandTable||storage||stairSide))||(homeFloor===1&&(upstairsBed||upstairsChest));
   if(blocked){
    // Slide against furniture instead of sticking diagonally.
    const blockedAt=(xx,yy)=>{
     const rx=(xx-(hx-halfWidth))/(halfWidth*2),ry=(yy-back)/(front-back);
     const box=(x1,y1,x2,y2)=>rx>x1&&rx<x2&&ry>y1&&ry<y2;
     return secondBedBlocked(tier,.06+.88*rx,.07+.88*ry)||rx<.32||rx>.68||ry<(homeFloor===1?.16:(tier<=2?.38:(rx>=.32&&rx<=.41?.25:.31)))||ry>frontLimit(xx)||
      (homeFloor===0&&((tier<=2&&box(.15,.34,.39,.77))||box(.62,.13,.78,.34)||(tier===2&&box(.69,.49,.82,.73))||(tier>=3&&box(.39,.44,.73,.78))||(tier>=2&&box(.82,.53,.91,.82))||(stairTier&&box(.055,.12,.085,.55))))||
      (homeFloor===1&&(box(.61,.20,.86,.52)||box(.46,.12,.53,.28)));
    };
    const nx=state.x,ny=state.y;
    state.x=prevPlayerX;state.y=prevPlayerY;
    if(!blockedAt(nx,prevPlayerY))state.x=nx;
    if(!blockedAt(state.x,ny))state.y=ny;
   }
  }
  // Final invariant after sliding: the feet never occupy the back wall,
  // fireplace facade or outer frame, even after a rejected furniture move.
  const floorTop=back+(front-back)*(homeFloor===1?.16:(tier<=2?.38:(state.x>=hx-halfWidth+halfWidth*2*.32&&state.x<=hx-halfWidth+halfWidth*2*.41?.25:.31)));
  state.x=Math.max(safeLeft,Math.min(safeRight,state.x));
  state.y=Math.max(floorTop,Math.min(back+(front-back)*frontLimit(state.x),state.y));
 }
 homeDoorOpen=Math.max(0,homeDoorOpen-dt/900);
}
recoverAutonomousHaigen(dt,prevPlayerX,prevPlayerY);trackMotion(playerMotion,prevPlayerX,prevPlayerY,state.x,state.y,dt);if(window.__gloamAddon)window.__gloamAddon.update(dt);if(window.__thrummaw)window.__thrummaw.update(dt);if(window.__krakkle)window.__krakkle.update(dt);if(window.__swampBosses)window.__swampBosses.update(dt);
// With a joystick/gamepad, face the requested direction, not the axis
// selected by wall-slide collision. AI walking still follows real motion.
if(!state.autonomy&&!state.resting&&playerMotion.moving&&mag>.13){
 playerMotion.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
}
window.__haigenMotionQA={
 inputX:dx,inputY:dy,worldX:state.x,worldY:state.y,
 dir:playerMotion.dir,moving:playerMotion.moving,auto:state.autonomy
};
for(const c of companions){const oldX=c.x,oldY=c.y;c.t-=dt;c.anim=(c.anim||0)+dt;const rabbit=c.kind==='rabbit',distance=dist(c,state);
// V319: Skölli keeps watch at the runestone, but rushes to Haigen when danger approaches.
if(!rabbit){
 const threat=beasts.find(b=>animalAlive(b)&&(dist(b,state)<255||(b.kind==='wolf'&&dist(b,companions[0])<215))&&b.mode!=='retreating')||
  (!c.gift&&c.mode!=='called'&&c.mode!=='delivering'&&c.mode!=='returning'&&beasts.find(b=>animalAlive(b)&&b.mode!=='retreating'&&dist(b,c)<220));
 if(threat){c.threatWatchUntil=0;c.gift=null;c.mode='defending';c.target={x:threat.x,y:threat.y};c.t=900}
 else if(c.mode==='defending'){c.mode='watching';c.target=null;c.t=rand(1000,2000);c.threatWatchUntil=time+c.t}
 else if(!c.gift&&c.mode!=='called'&&c.mode!=='delivering'&&c.mode!=='returning'&&time>=(c.threatWatchUntil||0)&&dist(c,ruins)>160){c.mode='returning';c.target={x:ruins.x+38,y:ruins.y+42};c.t=6000}
 else if(!c.gift&&c.mode==='returning'&&dist(c,ruins)<80){
  const safeToWatch=!beasts.some(b=>animalAlive(b)&&b.mode!=='retreating'&&dist(b,c)<220);
  c.mode=safeToWatch&&Math.random()<.35?'watching':'resting';c.target=null;c.t=c.mode==='watching'?rand(1800,3600):rand(3200,8000)
 }
}
if(c.gift){if(dist(c,state)<85){const gift=c.gift;c.gift=null;c.mode='watching';c.target=null;c.t=rand(2800,5000);if(gift==='leaves')state.leaves+=1;else if(gift==='twigs')state.twigs+=1;else if(gift==='wood')gainWood(1);else if(gift==='berries')state.berries+=1;mindEvent('gift',rabbit?'Dylan':'Skölli');notify((rabbit?'🐇 Dylan':'🦊 Skölli')+' brought Haigen '+(gift==='berries'?'some berries':gift==='leaves'?'a handful of leaves':gift==='twigs'?'a twig':'a stick')+'! 🎁');save()}
else{c.mode='delivering';c.target={x:clamp(state.x+(rabbit?30:-35),WORLD_MIN+60,WORLD-60),y:clamp(state.y+30,WORLD_MIN+60,WORLD-60)};c.t=7000}}
if(!c.gift&&!c.target&&(c.mode==='nibbling'||c.mode==='sniffing'||c.mode==='watching')&&c.t<=0&&time>(c.nextGiftAt||0)&&Math.random()<.075){c.gift=rabbit?(Math.random()<.7?'leaves':'twigs'):(Math.random()<.6?'wood':'berries');c.nextGiftAt=time+rand(150000,300000);c.mode='delivering';c.target={x:state.x,y:state.y};c.t=7000}

// Dylan flees Greyfang with a real running animation, then resumes his normal routine.
if(rabbit&&c.fleeUntil>time&&c.fleePredator){
 const dx=c.x-c.fleePredator.x,dy=c.y-c.fleePredator.y,d=Math.hypot(dx,dy)||1;
 const tx=clamp(c.x+dx/d*165,WORLD_MIN+65,WORLD-65),ty=clamp(c.y+dy/d*165,WORLD_MIN+65,WORLD-65);
 if(lakeLevel(tx,ty)>1.025){c.mode='fleeing';c.target={x:tx,y:ty};c.t=1250;c.gift=null;}
}
if(rabbit&&c.mode==='fleeing'&&c.fleeUntil<=time){
 c.mode='watching';c.target=null;c.t=rand(1100,2600);c.fleePredator=null;
}
if(c.mode==='called'&&c.target&&dist(c,c.target)<38){c.mode='watching';c.t=rand(1600,3200);c.target=null}
if(!c.gift&&c.mode!=='called'&&c.mode!=='returning'&&c.mode!=='fleeing'&&rabbit&&distance>330){c.mode='returning';c.target={x:clamp(state.x+(rabbit?42:-70),WORLD_MIN+60,WORLD-60),y:clamp(state.y+55,WORLD_MIN+60,WORLD-60)};c.t=6000}
if(c.mode==='returning'&&distance<105&&rabbit){c.mode='watching';c.target=null;c.t=rand(1300,3000)}
if(rabbit){
 if(c.alertForageUntil&&time>=c.alertForageUntil){
  if(c.mode==='watching'&&c.target)c.mode='foraging';
  c.alertForageUntil=0;
 }else if(c.alertForageUntil&&(c.mode!=='watching'||!c.target))c.alertForageUntil=0;
 if(c.mode==='foraging'&&c.target&&!(c.fleeUntil>time)&&time>=(c.nextPredatorAlertAt||0)&&beasts.some(b=>animalAlive(b)&&b.kind==='wolf'&&b.mode!=='retreating'&&dist(b,c)<300)&&Math.random()<.012){c.mode='watching';c.alertForageUntil=time+rand(500,950);c.nextPredatorAlertAt=time+rand(7000,12000)}
}
const arrived=c.target&&!(rabbit&&c.alertForageUntil>time)&&dist(c,c.target)<(c.mode==='stalking'?46:24);
if(arrived){if(c.mode==='foraging'){c.mode='nibbling';c.postMealWatchMs=rabbit&&Math.random()<.3?rand(500,900):0;c.t=rand(2400,5200)-c.postMealWatchMs;c.target=null;c.nibbles=(c.nibbles||0)+1}
else if(c.mode==='stalking'){c.mode='pouncing';c.t=650;c.pounceX=c.target.x;c.pounceY=c.target.y;c.target=null}
else if(c.mode==='investigating'){c.mode='sniffing';c.t=rand(1600,3400);c.target=null}
else if(c.mode!=='called'&&c.mode!=='returning'){c.mode='watching';c.t=rand(2600,5400);c.target=null}}
if(rabbit&&c.mode!=='nibbling'&&c.postMealWatchMs)c.postMealWatchMs=0;
if(rabbit&&c.mode==='nibbling'&&c.t<=0&&c.postMealWatchMs&&!c.target&&!c.gift){c.mode='watching';c.t=c.postMealWatchMs;c.postMealWatchMs=0}
if(!rabbit&&c.mode!=='watching'&&c.threatWatchUntil)c.threatWatchUntil=0;
if(c.t<=0&&!c.target&&!c.gift&&c.mode!=='called'&&c.mode!=='returning'&&c.mode!=='defending'&&c.mode!=='fleeing'&&(rabbit||c.mode!=='watching'||time>=(c.threatWatchUntil||0))){const nearby=objects.filter(o=>!state.removed.includes(o.id)&&dist(o,c)<(rabbit?220:310)&&!inPond(o.x,o.y,28)&&o.type!=='tree');
const choose=types=>{const list=nearby.filter(o=>types.includes(o.type));return list.length?list[Math.floor(Math.random()*list.length)]:null};
const roll=Math.random();c.target=null;
if(rabbit&&roll<.42){if(c.avoidForageUntil&&time>=c.avoidForageUntil){c.avoidForageTarget=null;c.avoidForageUntil=0}const foods=nearby.filter(o=>o.type==='flower'||o.type==='bush');const alternatives=foods.filter(o=>!(c.avoidForageTarget&&o.x===c.avoidForageTarget.x&&o.y+22===c.avoidForageTarget.y));const candidates=alternatives.length?alternatives:foods;const food=candidates.length?candidates[Math.floor(Math.random()*candidates.length)]:null;if(food){c.mode='foraging';c.target={x:food.x,y:food.y+22};c.t=12000;c.nextForagePauseAt=time+rand(2500,5000)}}
else if(!rabbit&&roll<.16&&dist(c,ruins)<110){const tx=ruins.x+rand(-75,75),ty=ruins.y+rand(-75,75);if(lakeLevel(tx,ty)>=.76&&![.25,.5,.75,1].some(t=>blockedBySolid(c.x+(tx-c.x)*t,c.y+(ty-c.y)*t)||lakeLevel(c.x+(tx-c.x)*t,c.y+(ty-c.y)*t)<.76)){c.mode='investigating';c.target={x:tx,y:ty};c.patrolTarget=c.target;c.patrolStallMs=0;c.t=5000}}
else if(!rabbit&&roll<.35){const prey=choose(['bush','mushroom']);if(prey){c.mode='stalking';c.target={x:prey.x+rand(-25,25),y:prey.y+rand(-15,15)};c.t=12000}}
if(!c.target){if(roll<.28&&(rabbit||!beasts.some(b=>animalAlive(b)&&b.mode!=='retreating'&&dist(b,c)<220))){c.mode='resting';c.t=rand(2800,6500)}
else if(roll<.53){c.mode='watching';c.t=rand(2800,5200)}
else if(roll<.77){c.mode='sniffing';c.t=rand(2400,4600)}
else{c.mode='investigating';c.target={x:clamp(c.x+rand(-110,110),WORLD_MIN+60,WORLD-60),y:clamp(c.y+rand(-95,95),WORLD_MIN+60,WORLD-60)};c.t=5000}}}
if(c.mode==='pouncing'&&c.t<=0){c.mode='watching';c.t=rand(2500,5000)}
if(rabbit&&c.mode==='foraging'&&c.target&&time>=(c.nextForagePauseAt||Infinity)){c.foragePauseUntil=time+rand(450,900);c.nextForagePauseAt=time+rand(4500,8500)}
if(c.target){const d=dist(c,c.target);if(rabbit&&((c.mode==='foraging'&&time<(c.foragePauseUntil||0))||(c.mode==='watching'&&c.alertForageUntil>time))){c.moving=false}else if(d>3){const speed=c.mode==='fleeing'?.19:c.mode==='called'?.105:c.mode==='defending'?.35:c.mode==='delivering'?.065:c.mode==='returning'?.09:c.mode==='stalking'?.027:rabbit?.044:.039;const step=Math.min(d,dt*speed);const nx=c.x+(c.target.x-c.x)/d*step,ny=c.y+(c.target.y-c.y)/d*step;const limit=rabbit?1.025:.76;if(lakeLevel(nx,ny)>=limit){c.facing=c.target.x>=c.x?1:-1;c.x=nx;c.y=ny;c.moving=true}else{c.target=null;c.mode='watching';c.t=rand(1800,3500);c.moving=false}}else c.moving=false}else c.moving=false;
if(c.mode==='pouncing'){const nx=c.x+(c.pounceX-c.x)*Math.min(1,dt*.004),ny=c.y+(c.pounceY-c.y)*Math.min(1,dt*.004);if(lakeLevel(nx,ny)> (rabbit?1.025:.76)){c.x=nx;c.y=ny}else{c.mode='watching';c.t=2500}}
if(rabbit){
 const foragingOrAlert=c.mode==='foraging'||(c.mode==='watching'&&c.alertForageUntil>time);
 if(foragingOrAlert&&c.target){
  if(c.forageTrackedTarget!==c.target){c.forageTrackedTarget=c.target;c.forageStallMs=0}
  else if(c.mode==='foraging'&&time>=(c.foragePauseUntil||0)&&dist(c,c.target)>24){
   const progress=dist({x:oldX,y:oldY},c.target)-dist(c,c.target);
   c.forageStallMs=progress<.3?(c.forageStallMs||0)+dt:0;
   if(c.forageStallMs>1800){c.avoidForageTarget={x:c.target.x,y:c.target.y};c.avoidForageUntil=time+12000;c.target=null;c.mode='watching';c.t=rand(1800,3500);c.forageTrackedTarget=null;c.forageStallMs=0}
  }
 }else{c.forageTrackedTarget=null;c.forageStallMs=0}
}
if(!rabbit){
 if(c.mode==='investigating'&&c.target&&c.target===c.patrolTarget){
  c.patrolStallMs=Math.hypot(c.x-oldX,c.y-oldY)<.3? (c.patrolStallMs||0)+dt:0;
  if(c.patrolStallMs>1200){c.target=null;c.mode='watching';c.t=rand(1800,3500);c.patrolTarget=null;c.patrolStallMs=0}
 }else{c.patrolTarget=null;c.patrolStallMs=0}
}
trackMotion(c,oldX,oldY,c.x,c.y,dt);
}const activePad=navigator.getGamepads&&Array.from(navigator.getGamepads()||[]).find(p=>p&&p.connected);const rightX=activePad&&Math.abs(activePad.axes[2]||0)>.2?activePad.axes[2]:0,rightY=activePad&&Math.abs(activePad.axes[3]||0)>.2?activePad.axes[3]:0;const smoothing=Math.min(1,dt*((rightX||rightY)? .008 : .005));look.x+=(rightX*270-look.x)*smoothing;look.y+=(rightY*210-look.y)*smoothing;// Follow the player, but honour active finger pans. Once released, return smoothly.
// Pan feels direct under the finger. Release holds the view briefly before a gentle recenter.
// Direct pan: no following force while fingers are on the canvas.
const draggingCamera=cameraTouches.size>0;
// Manual panning pauses follow. Walking resumes it after the release hold,
// while autonomous exploration resumes it after the existing idle interval.
if(draggingCamera)cameraLastPanAt=performance.now();
const cameraHolding=!draggingCamera&&performance.now()-cameraReleaseAt<950;
const cameraViewBlocked=worldEditorActive||visitorRoom||homeInside||trollStumpInside||autonomousHomeVisit;
if(cameraDetached&&!draggingCamera&&!cameraHolding&&!cameraViewBlocked&&
   (controlledSibling==='inca'?(Math.hypot(pad.x+joy.x,pad.y+joy.y)>.12||!!(keys.d||keys.a||keys.w||keys.s||keys.ArrowRight||keys.ArrowLeft||keys.ArrowUp||keys.ArrowDown)):(playerInput||(state.autonomy&&performance.now()-cameraLastPanAt>=CAMERA_IDLE_RETURN_MS)))){
 cameraDetached=false;
}
if(!draggingCamera&&!cameraHolding&&!cameraDetached&&!cameraViewBlocked){
 const zoom=Math.max(.01,worldZoom());
 const follow=1-Math.exp(-dt/240);
 // A small screen-relative zone prevents camera motion on every footstep.
 const zoneX=Math.min(64,W*.08)/zoom;
 const zoneY=Math.min(48,H*.07)/zoom;
 const portraitLift=presentationPortraitFraming()?Math.min(110,H*.075)/zoom:0;
 const focusActor=controlledSibling==='inca'&&incaActor.ready?incaActor:state;
  const focusX=focusActor.x+look.x;
  const focusY=focusActor.y+look.y-portraitLift;
 const targetX=clamp(focusX-clamp(focusX-cam.x,-zoneX,zoneX),WORLD_MIN,WORLD);
 const targetY=clamp(focusY-clamp(focusY-cam.y,-zoneY,zoneY),WORLD_MIN,WORLD);
 cam.x+=(targetX-cam.x)*follow;
 cam.y+=(targetY-cam.y)*follow;
 if(Math.abs(cam.x-targetX)<.25)cam.x=targetX;
 if(Math.abs(cam.y-targetY)<.25)cam.y=targetY;
}if(near(ruins,130)&&!state.discoveries.includes('runestone')){state.discoveries.push('runestone');memory('Haigen discovered an ancient runestone in the eastern woods!')}if(near(pond,180)&&!state.discoveries.includes('pond')){state.discoveries.push('pond');memory('Haigen found the shimmering woodland pond.')}if(state.wood>=3&&state.stone>=2&&!state.quests.collect){state.quests.collect=true;memory('First supplies gathered! Haigen can now build a campfire.')}if(state.friends.skolli>=40&&!state.quests.friend){state.quests.friend=true;memory('Skölli is beginning to trust Haigen.')}}
// Chapter I: The Silent Pond. Persistent, gentle narrative embedded in the sandbox.
if(!state.story||typeof state.story!=='object')state.story={chapter:1,stage:0,trust:0,wardenSeen:false};
state.story.stage=Math.max(0,Math.min(6,Number(state.story.stage)||0));
// V273: retire the obsolete blocked-stream quest after the lake expansion.
// Preserve the prior chapter stage for a future mountain-river storyline.
if(!state.story.oldStreamQuestRetired){
 state.story.oldStreamStage=state.story.stage;
 state.story.oldStreamQuestRetired=true;
}
state.story.stage=6;
state.story.boarHelp=false;
state.story.boarArrived=false;
state.story.trust=Math.max(0,Number(state.story.trust)||0);
// Preserve already-completed chapter progress when adding Bristleback's role.
state.story.boarHelp=state.story.oldStreamQuestRetired?false:(state.story.stage>=5||!!state.story.boarHelp);
state.story.boarArrived=state.story.oldStreamQuestRetired?false:(state.story.stage>=5||!!state.story.boarArrived);
const storyPlaces={
 tracks:{x:1195,y:1605},
 blockage:{x:1135,y:1908},
 heart:{x:1210,y:1765}
};
const storySteps=[
 {title:'The forest is listening',objective:'Explore the woodland and approach the eastern edge of the pond.',place:{x:1195,y:1615}},
 {title:'Dylan notices something',objective:'Investigate the strange tracks on the pond’s eastern bank. Press Collect nearby.',place:storyPlaces.tracks},
 {title:'Skölli follows the scent',objective:'Inspect the tangled roots at the southern inlet. Press Collect nearby.',place:storyPlaces.blockage},
 {title:'The water cannot get through',objective:'Gather 4 wood and 2 stone to clear and brace the blocked inlet.',place:storyPlaces.blockage},
 {title:'Mend the old waterway',objective:'Return to the tangled roots and press Collect to repair the inlet.',place:storyPlaces.blockage},
 {title:'A voice beneath the water',objective:'Investigate the glowing heartstone on the eastern bank. Press Collect nearby.',place:storyPlaces.heart},
 {title:'The Silent Pond is restored',objective:'The water flows again. Explore freely; the Warden is watching.',place:storyPlaces.heart}
];
function storyStep(){
 if(state.story.oldStreamQuestRetired)return {title:'The Great Lake',objective:'Explore the lake and its wildlife. A future river will flow from the icy mountains.',place:{x:pond.x,y:pond.y}};
 if(state.story.stage===4&&!state.story.boarHelp){
  const boar=beasts.find(b=>b.kind==='boar');
  return {title:'A friend with tremendous shoulders',objective:'Find Bristleback in Mossfen Marsh and ask him to help move the roots. Press Collect nearby.',place:{x:boar.x,y:boar.y}};
 }
 if(state.story.stage===4&&state.story.boarHelp&&!state.story.boarArrived)
  return {title:'Bristleback is coming!',objective:'Return to the blocked stream and meet Bristleback there.',place:storyPlaces.blockage};
 return storySteps[state.story.stage]||storySteps[6];
}
// Discovery / Story journal chapter line must match live retired vs active quest state.
function chapterJournalBlurb(){
 const step=storyStep();
 if(state.story.oldStreamQuestRetired){
  return '<p><b>📜 Story:</b> '+safeText(step.title)+' — between chapters. '+safeText(step.objective)+'</p>';
 }
 return '<p><b>📜 Current chapter:</b> '+safeText(step.title)+'. '+safeText(step.objective)+'</p>';
}
function storyAdvance(next,speech,entry){
 if(next<=state.story.stage)return;
 state.story.stage=next;mindEvent('quest',next);
 if(entry&&state.memories&&!state.memories.includes(entry))state.memories.unshift(entry);
 if(state.memories)state.memories=state.memories.slice(0,80);
 if(speech)think(speech,6000,true);
 if(speech)notify('📜 '+speech);
 save();
}
function storyNearbyPoint(){
 const stage=state.story.stage;
 if(stage===1)return {point:storyPlaces.tracks,label:'Dylan’s tracks'};
 if(stage===2)return {point:storyPlaces.blockage,label:'tangled inlet'};
 if(stage===4&&!state.story.boarHelp)return {point:beasts.find(b=>b.kind==='boar'),label:'Bristleback'};
 if(stage===4)return {point:storyPlaces.blockage,label:'tangled inlet'};
 if(stage===5)return {point:storyPlaces.heart,label:'heartstone'};
 return null;
}
function storyInteract(){
 if(state.story.oldStreamQuestRetired)return false;
 const stage=state.story.stage,node=storyNearbyPoint();
 if(!node||dist(state,node.point)>100)return false;
 if(stage===1){
  storyAdvance(2,'Dylan found tiny prints... and one ENORMOUS one. Oh dear.',
   'Dylan spotted unfamiliar tracks by the pond. The reeds were strangely quiet.');
  return true;
 }
 if(stage===2){
  storyAdvance(3,'Skölli says these roots smell wrong. We can repair the inlet!',
   'Skölli traced the disturbance to a stream blocked by roots and fallen stone.');
  return true;
 }
 if(stage===4){
  if(!state.story.boarHelp){
   const boar=beasts.find(b=>b.kind==='boar');
   if(dist(state,boar)>115)return false;
   state.story.boarHelp=true;boar.mode='helping';boar.t=16000;boar.cooldown=30000;
   state.story.trust+=5;
   think('Bristleback snorts. Then he nods. That is a very large yes!',6200,true);
   notify('🐗 Bristleback agreed! Meet him at the blocked stream.');
   if(!state.memories.includes('Bristleback agreed to help open the old stream.'))state.memories.unshift('Bristleback agreed to help open the old stream.');
   save();return true;
  }
  if(!state.story.boarArrived){
   if(time>=(state.story.nextWaitingAt||0)){
    notify('🐗 Bristleback is on his way. Watch the woodland path!');
    state.story.nextWaitingAt=time+4500;
   }
   return true;
  }
  if(state.wood<4||state.stone<2){notify('🪵 Bring 4 wood and 2 stone to brace the reopened stream.');return true}
  state.wood-=4;state.stone-=2;
  state.story.restoredAt=time;
  state.story.trust+=10;
  storyAdvance(5,'Bristleback heaves the roots aside! The water is flowing again!',
   'With Bristleback’s strength, Haigen opened the stream and restored the pond’s water.');
  const boar=beasts.find(b=>b.kind==='boar');boar.mode='retreating';boar.t=4600;boar.cooldown=27000;
  return true;
 }
 if(stage===5){
  state.story.trust+=15;
  state.story.wardenSeen=true;
  state.story.wardenAt=time;
  state.story.wardenMessage='Little wanderer. You have undone my work.';
  state.story.wardenAt=time;
  storyAdvance(6,'The stone whispered: “He who would still the forest has awakened.”',
   'The heartstone revealed the Hollow Warden and the forest’s first warning.');
  return true;
 }
 return false;
}
function storyTick(){
 if(state.story.oldStreamQuestRetired)return;
 if(state.story.stage===0&&dist(state,{x:1180,y:1640})<260){
  storyAdvance(1,'That part of the pond is far too quiet. Dylan, what did you see?',
   'The eastern inlet of the pond had gone silent. Haigen began to investigate.');
 }
 if(state.story.stage===3&&state.wood>=4&&state.stone>=2){
  storyAdvance(4,'We have enough supplies! Let’s mend the old waterway.',
   'Haigen gathered enough wood and stone to repair the blocked inlet.');
 }
}
function storyJournal(){
 const stage=state.story.stage,step=storyStep();
 const campIntro=state.campClearingDone?'<p>✅ First Clearing protected from regrowth.</p>':'<h3>🏕️ First task: Clear the Campsite</h3><p>Collect the 7 brush, branch and stone piles around your starting camp using ✋ Collect. '+state.campClearingPicked.length+'/'+campDebris.length+' cleared. When finished, the campsite remains open for building.</p>';
 const homestead='<h3>🏡 Build your Homestead</h3><p>Three build patches: Chicken Coop by the hut, Wood Storage by the clearing and Fishing Jetty on the lake. Tap the patches or press X Collect nearby to build and upgrade them.</p><p>🐇 Dylan notices small mysteries. 🦊 Skölli tracks the things nobody else can smell. The woodland remembers what you do.</p>';
 const quietHands='<p><b>Woodland trust:</b> '+state.story.trust+'</p><h3>✨ The Quiet Hands</h3><p>'+safeText(['Haigen has not noticed who is changing the world.','Haigen is noticing changes he cannot explain.','He suspects two unseen makers are shaping the world.','He has written a message to the unseen makers.'][haigenMind.storyStage])+'</p>';
 // Live play retires Silent Pond; do not present Chapter I as an active objective.
 if(state.story.oldStreamQuestRetired){
  open('<h2>📜 The Forest That Forgot</h2><p><b>Between chapters</b></p><p>'+safeText(step.title)+'</p><p><b>Now:</b> '+safeText(step.objective)+'</p>'+
   campIntro+homestead+quietHands+
   '<p>✨ The Silent Pond mystery is retired for now. A mountain-river chapter will continue the Hollow Warden’s story.</p>'+
   '<button class="btn" id="storyMapBtn">🗺️ Map</button>');
  $('storyMapBtn').onclick=showMap;
  return;
 }
 const inventory=stage===3||stage===4?'<p><b>Repair materials:</b> 🪵 '+Math.min(state.wood,4)+'/4 wood · 🪨 '+Math.min(state.stone,2)+'/2 stone</p>':'';
 open('<h2>📜 The Forest That Forgot</h2><p><b>Chapter I: The Silent Pond</b></p><p>'+safeText(step.title)+'</p><p><b>Next:</b> '+safeText(step.objective)+'</p>'+inventory+
 campIntro+homestead+quietHands+
 (stage===6?'<p>✨ The first chapter is complete. The Hollow Warden’s story will continue in a future chapter.</p>':'<p class="small">Follow the golden story marker. Explore on your own, and use ✋ Collect when you reach a clue.</p>')+
 '<button class="btn" id="storyGuideBtn">🤖 Let Haigen investigate</button> <button class="btn" id="storyMapBtn">🗺️ Map</button>');
 $('storyGuideBtn').onclick=()=>{
  close();
  state.playerInstruction={type:'story',label:'Investigate the Silent Pond',original:'Investigate the woodland mystery'};
  autoDestination=null;autoPause=0;state.resting=false;setAutonomy(true,true);
  think('On the case! Dylan, Skölli, bring your detective faces.',4600,true);save();
 };
 $('storyMapBtn').onclick=showMap;
}
// Physical evidence is visible before it is collected, not just text in a menu.
function drawStoryClues(){
 if(state.story.oldStreamQuestRetired)return;
 const stage=state.story.stage;
 if(stage===0||stage>4)return;
 ctx.save();
 if(stage<=1){
  const p=storyPlaces.tracks;
  for(let i=0;i<7;i++){
   const x=p.x-57+i*18,y=p.y+29-i*8;
   ctx.save();ctx.translate(x,y);ctx.rotate(.35);
   ellipse(0,0,5,8,'#6f5c49');ellipse(-7,-5,3,3,'#826b4e');
   ellipse(0,-9,3,3,'#826b4e');ellipse(7,-5,3,3,'#826b4e');ctx.restore();
  }
  // Dylan's discoverable hint, placed beside the tracks rather than on his face.
  if(dist(companions[0],p)<170){
   const d=companions[0];
   ctx.font='bold 15px system-ui';ctx.fillStyle='#e8d9a5';ctx.textAlign='center';
   ctx.fillText('?',d.x,d.y-70-Math.sin(time*.003)*3);
  }
 }else if(stage===2){
  const b=storyPlaces.blockage;
  for(let i=0;i<13;i++){
   const t=i/13,x=storyPlaces.tracks.x+(b.x-storyPlaces.tracks.x)*t+Math.sin(i*1.9)*22;
   const y=storyPlaces.tracks.y+(b.y-storyPlaces.tracks.y)*t;
   ellipse(x,y,3.8+Math.sin(time*.003+i),2.7,'#b3c5a1');
  }
  if(dist(companions[1],b)<195){
   const f=companions[1];ctx.font='bold 17px system-ui';ctx.textAlign='center';
   ctx.fillStyle='#c4ebd8';ctx.fillText('!',f.x,f.y-75);
  }
 }
 ctx.restore();
}
function drawSilentPond(){
 if(state.story.oldStreamQuestRetired)return;
 const stage=state.story.stage,restored=stage>=5,wet=state.weather?.rain||0;
 const restoredAt=Number.isFinite(state.story.restoredAt)?state.story.restoredAt:-12000;
 const healing=restored?Math.max(0,Math.min(1,(time-restoredAt)/6500)):0;
 const px=1122,py=1849;
 ctx.save();
 // The sick inlet is localised; the ducks and the rest of the pond still live normally.
 ellipse(px,py,88,34,mixColour('#334e66','#5fbaa7',healing)+'bb');
 // An old stream bed points back towards the woods; water resumes flowing after repair.
 ctx.strokeStyle=restored?mixColour('#536b72','#70d1cb',healing):'#3a4a58';
 ctx.lineWidth=restored?13:9;ctx.lineCap='round';ctx.beginPath();
 ctx.moveTo(px+40,py+2);ctx.quadraticCurveTo(px+92,py+46,px+188,py+49);ctx.stroke();
 if(restored){
  for(let i=0;i<6;i++){
   const t=(time*.00015+i/6)%1;
   const x=px+40+148*t,y=py+2+68*t-22*t*t;
   ellipse(x,y,5*healing,2*healing,'#c5faf0');
  }
 }
 for(let i=0;i<13;i++){
  const x=px-70+i*11,y=py+8+Math.sin(i*2.5)*13;
  ctx.strokeStyle=restored?'#8cb978':'#6e7355';ctx.lineWidth=2.5;ctx.beginPath();
  ctx.moveTo(x,y+12);ctx.quadraticCurveTo(x+Math.sin(time*.001+i)*4,y-7,x+4,y-22-(i%4)*4);ctx.stroke();
 }
 if(!restored){
  for(let i=0;i<7;i++){
   const x=px-40+i*15,y=py-10+(i%3)*12;
   ctx.strokeStyle='#645643';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();
   ctx.moveTo(x-18,y-7);ctx.quadraticCurveTo(x+7,y+12,x+29,y-8);ctx.stroke();
  }
  ellipse(px+18,py,33,12,'#797a73');
 }else{
  for(let i=0;i<7;i++){
   const x=px-65+i*20,y=py+Math.sin(time*.002+i)*5;
   ctx.strokeStyle='#d1fff2';ctx.globalAlpha=.5+.2*Math.sin(time*.002+i);
   ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-8,y);ctx.lineTo(x+11,y-2);ctx.stroke();
  }
  for(let i=0;i<6;i++){
   ellipse(px-70+i*25,py-27+(i%2)*10,4,4,i%2?'#f2df8a':'#a8eabb');
  }
 }
 if(stage>=5){
  const glow=.5+.5*Math.sin(time*.003);
  ctx.save();ctx.shadowColor='#a9eafa';ctx.shadowBlur=16+glow*15;
  ellipse(storyPlaces.heart.x,storyPlaces.heart.y-17,14,18,'#9dc7c4');
  ctx.font='bold 22px serif';ctx.fillStyle='#edffff';ctx.textAlign='center';
  ctx.fillText('ᛉ',storyPlaces.heart.x,storyPlaces.heart.y-12);ctx.restore();
 }
 ctx.restore();
}
function drawStoryMarker(){
 if(state.story.oldStreamQuestRetired)return;
 const stage=state.story.stage;
 if(stage>=6)return;
 const p=storyStep().place,hover=Math.sin(time*.004)*4;
 if(Math.abs(p.x-cam.x)>1100||Math.abs(p.y-cam.y)>900)return;
 ctx.save();ctx.translate(p.x,p.y-42+hover);ctx.shadowColor='#ffe7a0';ctx.shadowBlur=17;
 ellipse(0,0,14,14,'#f5d27b');ctx.shadowBlur=0;
 ctx.font='bold 18px system-ui';ctx.fillStyle='#493c29';ctx.textAlign='center';ctx.fillText('!',0,6);
 ctx.restore();
}
function drawWardenOmen(){
 const t=time-(state.story.wardenAt||0);
 if(!state.story.wardenSeen||t<0||t>18000)return;
 const x=1420,y=1950,a=Math.min(1,t/2200)*Math.min(1,(18000-t)/3000);
 ctx.save();ctx.globalAlpha=Math.max(0,.65*a);ctx.translate(x,y);
 ellipse(0,15,36,9,'#172b3555');
 ctx.fillStyle='#24313c';ctx.beginPath();ctx.moveTo(-24,12);ctx.lineTo(-17,-53);ctx.lineTo(-7,-80);
 ctx.lineTo(10,-80);ctx.lineTo(23,-53);ctx.lineTo(26,12);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#242c37';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();
 ctx.moveTo(-7,-75);ctx.lineTo(-25,-106);ctx.lineTo(-40,-115);ctx.moveTo(7,-75);ctx.lineTo(25,-106);ctx.lineTo(40,-115);ctx.stroke();
 ellipse(-5,-57,2,3,'#b5dff4');ellipse(5,-57,2,3,'#b5dff4');
 ctx.shadowColor='#8ba9ea';ctx.shadowBlur=14;
 ctx.font='bold 15px system-ui';ctx.fillStyle='#dce6ff';ctx.textAlign='center';
 ctx.fillText('YOU HAVE UNDONE MY WORK',0,-135);
 ctx.restore();
}
function closest(){// Nearby mushrooms take priority over ambient wildlife when gathering.
const mushroom=objects.concat(worldEditorData.placed).filter(o=>!worldEditorHidden.has(o.id)&&o.type==='mushroom'&&canPlaceScenery(o)&&!campsiteProtected(o)&&!state.removed.includes(o.id)&&dist(o,state)<75).sort((a,b)=>dist(a,state)-dist(b,state))[0];if(mushroom)return {o:mushroom,d:dist(mushroom,state),type:'resource'};
const frog=frogs.find(f=>dist(f,state)<55);if(frog)return {o:frog,d:dist(frog,state),type:'frog'};const critter=woodlandCritters.filter(o=>dist(o,state)<70).sort((a,b)=>dist(a,state)-dist(b,state))[0];if(critter)return {o:critter,d:dist(critter,state),type:'critter'};if(state.coopTier&&dist(state,chickenNest)<58&&state.nestEggs>0)return {o:chickenNest,d:dist(state,chickenNest),type:'eggs'};let candidates=state.fallen.filter(o=>near(o,100)).map(o=>({o,d:dist(o,state)-20,type:'fallen'}));candidates.push(...objects.filter(o=>!campsiteProtected(o)&&flowerHasHabitat(o)&&!state.removed.includes(o.id)&&near(o,90)).map(o=>({o,d:dist(o,state),type:'resource'})));for(let c of companions)if(near(c,110))candidates.push({o:c,d:dist(c,state),type:'friend'});for(let f of state.structures)if(f.kind==='campfire'&&near(f,100))candidates.push({o:f,d:dist(f,state),type:'fire'});if(near(cottage,125))candidates.push({o:cottage,d:dist(cottage,state),type:'home'});if(near(firstFire,90)&&!state.structures.some(q=>q.kind==='campfire'&&dist(q,firstFire)<80))candidates.push({o:firstFire,d:dist(firstFire,state),type:'fireSite'});if(near(ruins,100))candidates.push({o:ruins,d:dist(ruins,state),type:'ruins'});return candidates.sort((a,b)=>a.d-b.d)[0]}
const abandonedTrollStumpImage=new Image();abandonedTrollStumpImage.src='./assets/Stump.png';
const trollStumpHome={x:3712,y:493,width:540,height:360};

/* Great Stump elf residents: independent indoor/outdoor routines. */
// Remove only border-connected neutral matte and its antialiased fringe.
const cleanCharacterMatte=window.HaigenCharacterSprites.cleanCharacterMatte;
const {elfResidents,drawElf,updateElves}=window.HaigenElves({ctx,cleanCharacterMatte,getStump:()=>abandonedTrollStump,nightStrength:(...a)=>nightStrength(...a),trollRoomWalkable:(...a)=>trollRoomWalkable(...a),trollFacing:(...a)=>trollFacing(...a),blockedBySolid:(...a)=>blockedBySolid(...a),awakeningRoute:(...a)=>awakeningRoute(...a)});
const trollStumpImage=new Image();trollStumpImage.src='./assets/troll-cave.png';
var stumpPositionReady=false;
let trollStumpInside=false;
let trollDoorCooldown=0;
// Paintings keep their seed so the cart, gallery and buyer display the same work.
const artCart={x:2184,y:1973},artSeat={x:2079,y:2008};
const artProps=new Image();artProps.src='./assets/painters-cart.webp';
const atelier=state.atelier??={works:[],purse:0,stash:66,next:1};
const artVisitors=['Bram','Pip','Orla'];
const artSubjects=['Woodland','Great Lake','Mushroom patch','Mothlight'];
const artNames=[['Under the Birches','The Quiet Path'],['Water at Dusk','The Far Bank'],['A Family of Caps','Under the Ferns'],['A Light Between Trees','The Lantern Moth']];
const artCache=new Map();
let paintWait=3000,paintTravel=0,paintingNow=false,guest=null,guestWait=9000;
function acceptHaigenPainting(p){
 if(!p||typeof p.title!=='string'||!Array.isArray(p.strokes)||p.strokes.length<10||p.strokes.length>90||atelier.originalPending)return false;
 const strokes=p.strokes.filter(a=>Array.isArray(a)&&['rect','oval','line','curve','poly'].includes(a[0])&&/^#[0-9a-f]{6}$/i.test(a[1])&&(a[0]==='poly'?a.length>=8&&a.length<=32&&a.length%2===0:a.length===(a[0]==='curve'?9:a[0]==='line'?7:6))&&a.slice(2).every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=300)&&(a[0]==='poly'?true:a[0]==='curve'?a[8]>0:a[0]==='line'?a[6]>0:a[4]>0&&a[5]>0));
 if(strokes.length<10)return false;
 atelier.originalPending={id:atelier.next++,seed:0,kind:0,title:p.title.slice(0,80),inspiration:String(p.inspiration||'').slice(0,240),strokes,price:6,day:1+Math.floor(state.daytime/180)};
 save();return true;
}
function chooseCanvas(){
 const text=state.diaryEntries.slice(-4).map(e=>e.text).join(' ').toLowerCase();
 const clues=[/tree|wood|path/,/lake|fish|osprey/,/mushroom|fung|cap/,/nico|moth|lantern/];
 const choices=artSubjects.map((_,i)=>i);
 clues.forEach((re,i)=>{if(re.test(text))choices.push(i,i,i)});
 const seed=Math.floor(Math.random()*4294967295),kind=choices[Math.floor(Math.random()*choices.length)];
 return {id:atelier.next++,seed,kind,title:artNames[kind][seed%2],price:3+seed%3,day:1+Math.floor(state.daytime/180)};
}
function artPicture(work){
 const cacheKey=[work.id,work.seed,work.kind].join(':');
 if(artCache.has(cacheKey)){const cached=artCache.get(cacheKey);artCache.delete(cacheKey);artCache.set(cacheKey,cached);return cached}
 const c=document.createElement('canvas');c.width=144;c.height=100;
 const g=c.getContext('2d');if(Array.isArray(work.strokes)){
 g.fillStyle='#e8d8b8';g.fillRect(0,0,144,100);
 for(const a of work.strokes){const [shape,col,x,y,w,h,width]=a;g.fillStyle=col;g.strokeStyle=col;if(shape==='rect')g.fillRect(x,y,w,h);else if(shape==='oval'){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}else if(shape==='line'){g.lineWidth=width;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(w,h);g.stroke()}else if(shape==='curve'){g.lineWidth=a[8];g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(w,h,a[6],a[7]);g.stroke()}else if(shape==='poly'){g.beginPath();g.moveTo(x,y);for(let i=4;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}}
 artCache.set(cacheKey,c);return c;
 }let seed=work.seed;
 function roll(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*n}
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function oval(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
 const k=work.kind,night=k===3,sky=night?'#26344e':['#b3c9b1','#e9b991','#bfc6a2'][k];
 rect(0,0,144,100,sky);oval(27+roll(90),17+roll(10),8,8,night?'#ebe8b2':'#ffdf97');
 for(let i=0;i<28;i++)oval(roll(150),50+roll(6),10+roll(15),10+roll(22),night?'#283d47':'#648778');
 rect(0,55,144,45,k===1?'#658b99':night?'#22393e':'#526b46');
 if(k===1){
  for(let i=0;i<64;i++)rect(roll(144),56+roll(46),2+roll(14),1,roll(2)>1?'#abc9bd':'#789e9b');
 }else{
  for(let i=0;i<14;i++){
   const x=roll(145),y=31+roll(37);rect(x,y,3,18+roll(20),night?'#35383c':'#80664c');
   oval(x,y,5+roll(9),6+roll(11),night?'#2d5150':'#577b53');
  }
  if(k===2)for(let i=0;i<9;i++){
   const x=12+roll(120),y=64+roll(25),r=3+roll(6);
   rect(x-1,y,3,r+2,'#e3cba3');oval(x,y,r,r*.52,'#b15637');rect(x-1,y-2,2,1,'#ffe1ae');
  }
  if(night){const x=48+roll(50),y=33+roll(25);for(const side of [-1,1]){
   oval(x+side*8,y-3,8,5,'#b8f4e7');oval(x+side*5,y+4,5,4,'#83bdd0');
  }rect(x-1,y-6,2,14,'#e3d59a')}
 }
 for(let i=0;i<500;i++)rect(roll(144),roll(100),1+roll(3),1,roll(2)>1?'#ffedbf24':'#1715281c');
 g.fillStyle='#fff3d9';g.font='italic 8px Georgia';g.fillText('H.',130,95);
 artCache.set(cacheKey,c);
 if(artCache.size>32)artCache.delete(artCache.keys().next().value);
 return c;
}
function paintAI(dt){
 if(homeInside||dist(state,artSeat)>640||state.resting)return false;
 if(atelier.works.filter(w=>!w.buyer).length>=4&&!atelier.originalPending&&!atelier.draft?.strokes)return false;
 if(!atelier.draft){
  paintWait-=dt;if(paintWait>0&&!atelier.originalPending)return false;
  atelier.draft=atelier.originalPending||chooseCanvas();delete atelier.originalPending;atelier.progress=0;paintTravel=0;
 }
 autoPlan('paint at my easel','paint');
 if(!autoTravel(artSeat,dt,8)){
  paintTravel+=dt;if(paintTravel>24000){if(atelier.draft?.strokes)atelier.originalPending=atelier.draft;delete atelier.draft;paintWait=20000;paintTravel=0}
  return true;
 }
 paintingNow=true;paintTravel=0;atelier.progress+=dt;
 if(atelier.progress>=11000){
  const work=atelier.draft;atelier.works.push(work);delete atelier.draft;atelier.progress=0;
  paintWait=100000+Math.random()*80000;paintingNow=false;
  haigenLifeRecord('I painted “'+work.title+'” and put it on my cart.'+(work.inspiration?' Inspiration: '+work.inspiration:''),'discovery');save();
 }
 return true;
}
function sellPainting(work,name){
 if(!work||work.buyer||work===atelier.works.find(w=>Array.isArray(w.strokes))||atelier.stash<work.price)return false;
 work.buyer=name;atelier.stash-=work.price;atelier.purse+=work.price;save();
 notify(name+' bought “'+work.title+'” for '+work.price+' gold.');return true;
}
function tickArtMarket(dt){} // Only resident trolls visit the stall.
function artDrawables(list){
 if(homeInside)return;
 const prop=artProps.naturalWidth;
 list.push({y:artCart.y+8,draw(){
  if(!prop)return;
  const x=artCart.x-57,y=artCart.y-128;
  ctx.drawImage(artProps,55,26,328,391,x,y,114,136);
  atelier.works.filter(w=>!w.buyer).slice(0,2).forEach((w,i)=>{
   const left=x+27+i*34;ctx.drawImage(artPicture(w),left,y+70,27,21);
   ctx.save();ctx.fillStyle='#f5d9a1';ctx.fillRect(left+12,y+92,15,9);ctx.fillStyle='#442d1a';ctx.font='bold 8px Georgia';ctx.fillText(w.price+'g',left+13,y+99);ctx.restore();
  });
 }},{y:artSeat.y-1,draw(){
  if(prop)ctx.drawImage(artProps,530,24,255,392,artSeat.x+16,artSeat.y-78,53,81);
  if(atelier.draft&&atelier.progress>0){
   ctx.save();ctx.globalAlpha=Math.min(1,atelier.progress/11000);ctx.drawImage(artPicture(atelier.draft),artSeat.x+34,artSeat.y-55,21,16);ctx.restore();
  }
 }});
 if(guest)list.push({y:guest.y,draw(){drawTrollSprite(guest.id+2,guest.x,guest.y,trollSpriteSize,guest.dir,guest.phase!=='admire',guest.clock);
 if(guest.phase==='admire'){ctx.save();ctx.fillStyle='#f8ead1';ctx.font='12px Georgia';ctx.textAlign='center';ctx.fillText('“Lovely…”',guest.x,guest.y-59);ctx.restore()}}});
}
function paintHaigen(){
 // Job 230: keep upright painting silhouette from Job 227, but do not redraw the
 // seat — artDrawables already owns the easel stool at artSeat. Duplicate stools
 // muddied the iPhone silhouette. Atelier timing, economy and saves unchanged.
 const x=state.x,y=state.y;
 const dab=Math.sin(atelier.progress*.009);
 ctx.save();
 character(x,y,'boy',{dir:'right',moving:false,anim:0});
 // Palette belongs in the off hand; brush begins at the raised shoulder and
 // ends on the canvas side. No brush or motion originates at the waist.
 ctx.lineCap='round';ctx.lineJoin='round';
 ctx.fillStyle='#b38a58';ctx.beginPath();ctx.ellipse(x-14,y-47,11,7,-.25,0,Math.PI*2);ctx.fill();
 for(const [dx,dy,c] of [[-19,-48,'#426e54'],[-12,-51,'#c68a52'],[-7,-46,'#8b5c54']]){
  ctx.fillStyle=c;ctx.fillRect(x+dx,y+dy,4,3);
 }
 ctx.strokeStyle='#b58b69';ctx.lineWidth=5;
 ctx.beginPath();ctx.moveTo(x+7,y-57);ctx.lineTo(x+18,y-54+dab*2);ctx.stroke();
 ctx.strokeStyle='#61432c';ctx.lineWidth=2.5;
 ctx.beginPath();ctx.moveTo(x+18,y-54+dab*2);ctx.lineTo(x+35,y-57+dab*3);ctx.stroke();
 ctx.fillStyle='#e9d5a5';ctx.fillRect(x+34,y-59+dab*3,3,4);
 ctx.restore();
}
function artGallery(selected){
 open('<h2>Haigen’s painting cart</h2><p>Coin purse · '+atelier.purse+' gold</p><div id="artWorks"></div>');
 const box=$('artWorks');
 if(!atelier.works.length){box.textContent='The display ledge is empty. Haigen paints at the stool beside the cart when he has time to himself.';return}
 if(selected){
  const back=document.createElement('button');back.className='btn';back.textContent='‹ All paintings';back.onclick=()=>artGallery();box.before(back);
 }
 const items=selected?[selected]:atelier.works.slice().reverse();
 box.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px';
 for(const w of items){
  const b=document.createElement('button');b.className='btn';b.style.cssText='display:grid;gap:5px;text-align:left;white-space:normal;padding:9px';
  const pic=document.createElement('canvas');pic.width=144;pic.height=100;pic.getContext('2d').drawImage(artPicture(w),0,0);pic.style.cssText='width:100%;image-rendering:pixelated';
  const title=document.createElement('strong');title.textContent=w.title;
  const meta=document.createElement('small');meta.textContent='Day '+w.day+' · '+(w.buyer?'Bought by '+w.buyer:w.price+' gold');
  b.append(pic,title,meta);b.onclick=()=>artGallery(selected?null:w);box.append(b);
 }
}
const nicoTales=[
 ['The borrowed moon','“There used to be two moons in the Great Lake. One night a frog swallowed the little one. Look closely the next time a tadpole turns over.”'],
 ['The seventh spoon','“I counted the spoons after supper. Six were dry. The seventh had lake water in it. That is a long way to carry a spoon without spilling.”'],
 ['A moth’s promise','“My first lantern was empty. I carried it for a whole winter before she moved in. Now I leave the latch open. She always comes back.”'],
 ['The path home','“If you get lost, look for smoke caught in the low branches. It drifts there from your chimney. That’s how I found your house the first time.”']
];
function nicoStall(story=null,message=''){
 const goods=[
  ['Healing potion','potions',1,'purse',3,'gold'],
  ['Healing potion','potions',1,'mushrooms',4,'mushrooms'],
  ['3 mana','mana',3,'purse',2,'gold'],
  ['3 mana','mana',3,'berries',5,'berries'],
  ['Mothlight charm','mothCharm',1,'purse',6,'gold'],
  ['Mothlight charm','mothCharm',1,'crystal',2,'crystals']
 ];
 function wallet(key){return key==='purse'?atelier:key==='crystal'?state.minerals:state}
 const stock=goods.map(([name,item,qty,key,price,label],i)=>{
  const owned=item==='mothCharm'&&state.mothCharm;
  const available=wallet(key)[key]||0;
  return '<button class="btn" data-nico-buy="'+i+'" '+(owned||available<price?'disabled':'')+'>'+name+' · '+(owned?'Owned':price+' '+label)+'</button>';
 }).join(' ');
 open('<h2>Nico the Mothkeeper</h2><p>Woodland ally · '+atelier.purse+' gold · '+(state.mana||0)+' mana</p>'+
  (story?'<h3>'+story[0]+'</h3><p>'+story[1]+'</p>':'')+
  '<button class="btn" id="nicoStory">Hear a woodland story</button><h3>Trade</h3>'+stock+
  '<p>A mothlight charm spends 1 mana to light the woods for a minute. Cast it from your backpack.</p><p>'+message+'</p>');
 $('nicoStory').onclick=()=>{
  const index=state.nicoTaleIndex??(state.seventhChairHeard?1:0);
  const tale=nicoTales[index%nicoTales.length];state.nicoTaleIndex=(index+1)%nicoTales.length;
  if(!(state.nicoTalesHeard||=[]).includes(tale[0])){
   state.nicoTalesHeard.push(tale[0]);haigenLifeRecord('Nico told me “'+tale[0]+'”. '+tale[1],'mystery');
  }
  save();nicoStall(tale);
 };
 $('modalBody').querySelectorAll('[data-nico-buy]').forEach(b=>b.onclick=()=>{
  const [name,item,qty,key,price]=goods[Number(b.dataset.nicoBuy)],bag=wallet(key);
  if((bag[key]||0)<price||(item==='mothCharm'&&state.mothCharm))return;
  bag[key]-=price;state[item]=(state[item]||0)+qty;save();nicoStall(story,'Received '+name+'.');
 });
}
function placeArtCart(){
 // A saved camp can contain player-built scenery. Find a usable aisle before placing the props.
 for(let ring=0;ring<6;ring++)for(let i=0;i<(ring?12:1);i++){
  const dx=Math.round(Math.cos(i*Math.PI/6)*ring*40),dy=Math.round(Math.sin(i*Math.PI/6)*ring*40);
  if([[2079,2008],[2090,2008]].every(([x,y])=>autoStand(x+dx,y+dy))){
   artSeat.x+=dx;artSeat.y+=dy;return;
  }
 }
}

const nicoFrames={"stand_down":[0,0,320,320],"stand_left":[320,0,320,320],"stand_right":[640,0,320,320],"stand_up":[960,0,320,320],"step_a_down":[0,320,320,320],"step_a_left":[320,320,320,320],"step_a_right":[640,320,320,320],"step_a_up":[960,320,320,320],"step_b_down":[0,640,320,320],"step_b_left":[320,640,320,320],"step_b_right":[640,640,320,320],"step_b_up":[960,640,320,320],"release_down":[0,960,320,320],"release_left":[320,960,320,320],"release_right":[640,960,320,320],"release_up":[960,960,320,320],"mothwatch_down":[0,1280,320,320],"mothwatch_left":[320,1280,320,320],"mothwatch_right":[640,1280,320,320],"mothwatch_up":[960,1280,320,320],"wave_down":[0,1600,320,320],"wave_left":[320,1600,320,320],"wave_right":[640,1600,320,320],"wave_up":[960,1600,320,320],"windup_down":[0,1920,320,320],"windup_left":[320,1920,320,320],"windup_right":[640,1920,320,320],"windup_up":[960,1920,320,320],"recover_down":[0,2240,320,320],"recover_left":[320,2240,320,320],"recover_right":[640,2240,320,320],"recover_up":[960,2240,320,320]};
const nicoAnimations={"idle_down":{"frames":["stand_down","mothwatch_down"],"durationsMs":[1700,750],"loop":true},"walk_down":{"frames":["step_a_down","stand_down","step_b_down","stand_down"],"durationsMs":[135,95,135,95],"loop":true},"wave_down":{"frames":["stand_down","wave_down","stand_down"],"durationsMs":[120,550,140],"loop":false},"cast_down":{"frames":["windup_down","release_down","recover_down","stand_down"],"durationsMs":[200,190,270,120],"loop":false},"idle_left":{"frames":["stand_left","mothwatch_left"],"durationsMs":[1700,750],"loop":true},"walk_left":{"frames":["step_a_left","stand_left","step_b_left","stand_left"],"durationsMs":[135,95,135,95],"loop":true},"wave_left":{"frames":["stand_left","wave_left","stand_left"],"durationsMs":[120,550,140],"loop":false},"cast_left":{"frames":["windup_left","release_left","recover_left","stand_left"],"durationsMs":[200,190,270,120],"loop":false},"idle_right":{"frames":["stand_right","mothwatch_right"],"durationsMs":[1700,750],"loop":true},"walk_right":{"frames":["step_a_right","stand_right","step_b_right","stand_right"],"durationsMs":[135,95,135,95],"loop":true},"wave_right":{"frames":["stand_right","wave_right","stand_right"],"durationsMs":[120,550,140],"loop":false},"cast_right":{"frames":["windup_right","release_right","recover_right","stand_right"],"durationsMs":[200,190,270,120],"loop":false},"idle_up":{"frames":["stand_up","mothwatch_up"],"durationsMs":[1700,750],"loop":true},"walk_up":{"frames":["step_a_up","stand_up","step_b_up","stand_up"],"durationsMs":[135,95,135,95],"loop":true},"wave_up":{"frames":["stand_up","wave_up","stand_up"],"durationsMs":[120,550,140],"loop":false},"cast_up":{"frames":["windup_up","release_up","recover_up","stand_up"],"durationsMs":[200,190,270,120],"loop":false}};
// Nico patrols the clearing beyond the stump steps. Use the same foot collisions as Haigen.
const nicoArt=new Image();
nicoArt.src='./assets/nico-mothkeeper.webp';
const nicoRevealArt=new Image();
nicoRevealArt.src='./assets/nico-white-hair.webp';
const nico={hoodTime:0,hoodDown:false,x:2660,y:2370,ready:false,dir:'down',action:'idle',elapsed:0,wait:1800,
 homeX:2660,homeY:2370,target:null,greeted:false};
function nicoGround(x,y){
 return x>=0&&x<4200&&y>=0&&y<3100&&!expandedRegion(x,y)&&!blockedBySolid(x,y)&&walkingLakeLevel(x,y)>=1&&islandDepth(x,y)>=0&&
 !(x>cottage.x-215&&x<cottage.x+285&&y>cottage.y-420&&y<cottage.y+12)&&
 !(Math.abs(x-trollStumpHome.x)<155&&y>trollStumpHome.y-180&&y<trollStumpHome.y+30);
}
function placeNico(){
 const p=state.nicoPosition;if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&nicoGround(p.x,p.y)){Object.assign(nico,{x:p.x,y:p.y,ready:true});return true}
 for(let radius=0;radius<=256;radius+=32){
  for(let i=0;i<(radius?12:1);i++){
   const x=2660+Math.round(radius*Math.cos(i*Math.PI/6));
   const y=2370+Math.round(radius*Math.sin(i*Math.PI/6));
   if(!nicoGround(x,y))continue;
   Object.assign(nico,{x,y,homeX:x,homeY:y,ready:true});
   return true;
  }
 }
 return false;
}
function nicoAction(action){
 nico.action=action;nico.elapsed=0;
}
// Search a few woodland trail junctions per tick, checking the terrain between them.
function nicoTrailStep(){
 if(!nico.search){
  const goal=nico.goal,first={x:nico.x,y:nico.y,cost:0,rank:0,parent:null};
  nico.search={open:[first],seen:new Set([first.x+','+first.y]),count:0};
 }
 const search=nico.search;
 for(let i=0;i<6&&search.open.length&&search.count<1800;i++){
  let best=0;for(let j=1;j<search.open.length;j++)if(search.open[j].rank<search.open[best].rank)best=j;
  const node=search.open.splice(best,1)[0];search.count++;
  if(dist(node,nico.goal)<55){
   const route=[];for(let p=node;p.parent;p=p.parent)route.push(p);
   nico.route=route.reverse();nico.search=null;nico.goal=null;return;
  }
  for(const [dx,dy] of [[40,0],[-40,0],[0,40],[0,-40],[40,40],[40,-40],[-40,40],[-40,-40]]){
   const x=node.x+dx,y=node.y+dy,key=x+','+y;
   if(search.seen.has(key)||!nicoGround(x,y))continue;
   if(![.25,.5,.75].every(f=>nicoGround(node.x+dx*f,node.y+dy*f)))continue;
   search.seen.add(key);
   const cost=node.cost+Math.hypot(dx,dy);
   search.open.push({x,y,parent:node,cost,rank:cost+dist({x,y},nico.goal)*1.4});
  }
 }
 if(!search.open.length||search.count>=1800){nico.search=null;nico.goal=null;nico.retryWoods=true;nico.wait=1400}
}
function wanderNico(dt){
 if(!nico.route?.length){
  if(nico.action==='walk')nicoAction('idle');
  if(nico.wait>0){nico.wait-=dt;return}
  if(!nico.goal){
   const camp={x:artCart.x,y:artCart.y+45};
   const anywhere={x:100+Math.random()*3650,y:100+Math.random()*2950};
   const places=[camp,{x:2660,y:2370},{x:2350,y:1950},anywhere];
   nico.goal=!nico.retryWoods&&(!state.nicoVisitedCamp||Math.random()<.27)&&dist(nico,camp)>160?camp:places[Math.floor(Math.random()*places.length)];
   nico.retryWoods=false;
   if(!nicoGround(nico.goal.x,nico.goal.y)){nico.goal=null;nico.retryWoods=true;nico.wait=300;return}
  }
  nicoTrailStep();return;
 }
 const target=nico.route[0],dx=target.x-nico.x,dy=target.y-nico.y,d=Math.hypot(dx,dy);
 const step=Math.min(d,dt*.067),x=nico.x+dx/d*step,y=nico.y+dy/d*step;
 if(!nicoGround(x,y)){nico.route=[];nico.retryWoods=true;nico.wait=500;return}
 nico.x=x;nico.y=y;nico.dir=trollFacing(dx,dy);if(nico.action!=='walk')nicoAction('walk');
 if(dist(nico,artCart)<150)state.nicoVisitedCamp=true;
 state.nicoPosition={x,y};
 if(step>=d){nico.route.shift();if(!nico.route.length)nico.wait=3500+Math.random()*6500}
}

const wandererArt=new Image();
wandererArt.src='./assets/merchant/merchant-complete.png';
function drawWanderer(){
 if(!wanderer.ready||homeInside||!wandererArt.naturalWidth)return;
 const row=({down:0,left:1,right:2,up:3})[wanderer.dir]??0;
 const col=wanderer.action==='walk'?1+Math.floor(time/250)%2:0;
 const size=160;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(wanderer.x,wanderer.y,13,5,'#1a312b67');
 ctx.drawImage(wandererArt,col*256,row*256,256,256,wanderer.x-size/2,wanderer.y-size*228/256,size,size);
 ctx.restore();
}
const wanderer={x:0,y:0,ready:false,dir:'down',action:'idle',wait:0,target:null,tradeWait:0};
const wandererGoods=[['vegetables',3,2,6],['eggs',2,2,4],['berries',5,1,10],['mushrooms',3,2,6],['fish',1,2,2]];
function wandererTrade(field,qty,price,buy){
 const wallet=Number(atelier.purse)||0, count=Number(state[field])||0;
 if(buy?wallet<price:count<qty)return false;
 state[field]=count+(buy?qty:-qty);atelier.purse=wallet+(buy?-price:price);livingSocial('The Wanderer','trade',(buy?'Bought ':'Sold ')+qty+' '+field+' for '+price+' gold.');return true;
}

function wandererBuySeed(crop){if(!gardenCrops.includes(crop)||!wanderer.ready||homeInside||dist(wanderer,state)>=100||!(atelier.purse>=2))return false;atelier.purse-=2;state.gardenSeeds[crop]++;livingSocial('The Wanderer','seed','Bought '+crop+' seed for 2 gold.');return true;}

// Workshop preview uses local coordinates only; no changes to earned state.
const abandonedWorkshopArt=new Image();abandonedWorkshopArt.src='./assets/workshop_abandoned.png';
const einarArt=new Image();einarArt.src='./assets/einar_sprites.png';
const einar={x:800,y:2280,dir:0,clock:0,wait:0,target:null,moving:false};
function tickEinar(dt){if(workshopPlan().departed)return;dt=Math.min(dt,50);einar.clock+=dt;if(einar.wait>0){einar.wait-=dt;einar.moving=false;return;}if(!einar.target){const a=Math.random()*Math.PI*2;einar.target={x:864+Math.cos(a)*95,y:2290+Math.sin(a)*65};}const dx=einar.target.x-einar.x,dy=einar.target.y-einar.y,d=Math.hypot(dx,dy);if(d<4){einar.target=null;einar.wait=1800+Math.random()*4500;einar.moving=false;return;}const step=Math.min(d,dt*.035),x=einar.x+dx/d*step,y=einar.y+dy/d*step;if(blockedBySolid(x,y)){einar.target=null;einar.wait=700;return;}einar.x=x;einar.y=y;einar.moving=true;einar.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?0:2);}
function drawEinar(){if(!einarArt.naturalWidth)return;const scaleX=einarArt.naturalWidth/1536,scaleY=einarArt.naturalHeight/1024;const row=einar.dir;const centers=[375,532,690,847,1005,1160];const idleCenters=[530,690,855,1025];const bounds=[[256,449],[449,628],[628,826],[826,1020]];const frame=einar.moving?Math.floor(einar.clock/150)%6:0;const cx=einar.moving?centers[frame]:idleCenters[row];const [top,bottom]=einar.moving?bounds[row]:[0,256];const sw=einar.moving?154:150,sh=bottom-top,dh=135,dw=sw/sh*dh;ctx.drawImage(einarArt,(cx-sw/2)*scaleX,top*scaleY,sw*scaleX,sh*scaleY,einar.x-dw/2,einar.y-dh,dw,dh);}
const workshopExterior=new Image();workshopExterior.src='./assets/workshop_exterior.png';
const workshopTest=new URLSearchParams(location.search).get('workshopTest')==='1';
let workshopDoorCooldown=0,workshopWorldEntry=false;
function currentWorkshopArt(){return workshopTest||workshopPlan().built?workshopExterior:abandonedWorkshopArt;}
function workshopVisible(){const a=currentWorkshopArt();return a.complete&&a.naturalWidth>0;}
function workshopExteriorBlocked(x,y){if(!workshopVisible())return false;const p=workshopPlan(),dx=x-p.x,dy=y-p.y;return Math.abs(dx)<247&&dy>-195&&dy<0&&!(Math.abs(dx)<41&&dy>-52);}
function workshopDrawables(list){if(!workshopPlan().departed)list.push({y:einar.y,draw:drawEinar});if(!workshopVisible())return;const p=workshopPlan(),a=currentWorkshopArt(),w=572,h=w*a.naturalHeight/a.naturalWidth;list.push({y:p.y,draw(){ctx.drawImage(a,p.x-w/2,p.y-h+12,w,h);}});}
function workshopEnter(){if(!(workshopTest||workshopPlan().built)||!workshopVisible()||workshopDoorCooldown||state.autonomy||homeInside||visitorRoom||mountainInside||trollStumpInside||frostholdRoom||!workshopArt.naturalWidth)return false;const p=workshopPlan();if(Math.abs(state.x-p.x)>24||Math.abs(state.y-p.y)>24)return false;workshopWorldEntry=true;workshopInside=true;Object.assign(workshopPlayer,{x:760,y:840,dir:'up',moving:false});return true;}
function workshopLeave(){if(incaVisit?.kind==='workshop'){workshopPreviewClosed=true;finishIncaVisit();return;}workshopInside=false;workshopPreviewClosed=true;if(workshopWorldEntry){const p=workshopPlan();state.x=p.x;state.y=p.y+32;workshopDoorCooldown=1000;workshopWorldEntry=false;}}
const workshopArt=new Image();workshopArt.src='./assets/workshop_interior.png';
const workshopPreview=new URLSearchParams(location.search).get('workshopPreview')==='1';
let workshopInside=false,workshopPreviewClosed=false;
const workshopPlayer={x:760,y:840,dir:'up',moving:false,steps:0};
const workshopSolids=[[65,180,110,475],[205,330,295,125],[285,405,70,78],[510,350,110,105],[420,480,360,175],[1010,370,220,95],[1060,500,120,135],[1210,440,245,200],[1200,620,205,135],[970,720,440,150],[70,665,460,205]];
function workshopWalkable(x,y){if(x>=680&&x<=850&&y>=850&&y<=1000)return true;if(x<105||x>1430||y<400||y>855)return false;return !workshopSolids.some(([a,b,w,h])=>x>a-12&&x<a+w+12&&y>b-12&&y<b+h+12);}
function updateWorkshop(dt){const p=controllerMove();let dx=joy.x+p.x+(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),dy=joy.y+p.y+(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);const m=Math.hypot(dx,dy);workshopPlayer.moving=m>.08;if(m>.08){dx/=Math.max(1,m);dy/=Math.max(1,m);const x=workshopPlayer.x+dx*Math.min(dt,50)*.20,y=workshopPlayer.y+dy*Math.min(dt,50)*.20;if(workshopWalkable(x,workshopPlayer.y))workshopPlayer.x=x;if(workshopWalkable(workshopPlayer.x,y))workshopPlayer.y=y;workshopPlayer.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');workshopPlayer.steps+=dt;if(workshopPlayer.y>980&&dy>0){workshopLeave();}}}
function drawWorkshop(){const w=ctx.canvas.width,h=ctx.canvas.height,sc=Math.min(w/1536,h/1024);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#100e12';ctx.fillRect(0,0,w,h);ctx.translate((w-1536*sc)/2,(h-1024*sc)/2);ctx.scale(sc,sc);ctx.drawImage(workshopArt,0,0,1536,1024);ctx.save();ctx.translate(workshopPlayer.x,workshopPlayer.y);ctx.scale(.7,.7);workshopPlayer.anim=workshopPlayer.steps;if(incaVisit?.kind==='workshop')drawInca(workshopPlayer,0,0,127.5);else if(!drawApprovedHaigen(0,0,workshopPlayer,false))character(0,0,'boy',workshopPlayer,false);ctx.restore();ctx.restore();}

function workshopPlan(){return state.workshopPlan??={x:864,y:2183,blueprint:false,hammer:false,built:false};}
function buyWorkshopPlan(){return false;}
function farmPlans(){return state.farmBlueprints??={};}
function farmPlanPrice(t){return [0,0,8,15,24,36][t]||0;}
function rotatingFarmPlan(){const day=Math.max(0,Math.floor(state.daytime/180));const t=2+Math.floor(day/2)%4;return day>=2*(t-2)&&!farmPlans()[t]&&state.gardenTier<t?t:0;}
function buyFarmPlan(t){if(t!==rotatingFarmPlan()||!t||!wanderer.ready||homeInside||dist(wanderer,state)>=100||atelier.purse<farmPlanPrice(t))return false;atelier.purse-=farmPlanPrice(t);farmPlans()[t]=true;livingSocial('The Wanderer','blueprint','Purchased farm level '+t+' blueprint.');save();return true;}
function upgradeFarm(){return window.HaigenConstructionTasks.upgradeFarm({state,farmPlans,homesteadCost,relocateFarmStructures,gardenGrowthMs,save})}
function wandererShop(message=''){
 const farmOffer=rotatingFarmPlan();
 const goods=[['food',1,3],['wood',5,4],['stone',3,4],['berries',5,3]];
 const buttons=(rows,buy)=>rows.map(([f,q,p],i)=>'<button class="btn" data-wanderer="'+(buy?'b':'s')+i+'" '+((buy?(Number(atelier.purse)||0)<p:(Number(state[f])||0)<q)?'disabled':'')+'>'+ (buy?'Buy ':'Sell ')+q+' '+f+' · '+p+' gold</button>').join(' ');
 open('<h2>The Wanderer</h2><p>Coin purse: '+atelier.purse+' gold</p><h3>Buy supplies</h3>'+buttons(goods,true)+'<h3>Seeds · 2 gold each</h3>'+gardenCrops.map(c=>'<button class="btn" data-wseed="'+c+'" '+(atelier.purse<2?'disabled':'')+'>Buy '+c+' seed</button>').join(' ')+'<h3>Rotating blueprints</h3>'+(farmOffer?'<button class="btn" id="buyFarmPlan">Farm level '+farmOffer+' blueprint · '+farmPlanPrice(farmOffer)+' gold</button>':'<p>No new farm plans in this shipment.</p>')+'<h3>Sell produce</h3>'+buttons(wandererGoods,false)+'<p>'+message+'</p>');
 const farmButton=$('buyFarmPlan');if(farmButton)farmButton.onclick=()=>{if(buyFarmPlan(farmOffer))wandererShop('Farm blueprint purchased.');};
 const planButton=$('modalBody').querySelector('[data-workshop-plan]');if(planButton)planButton.onclick=()=>{if(buyWorkshopPlan())wandererShop('Every great builder starts somewhere, lad. Take this hammer too!');};
 $('modalBody').querySelectorAll('[data-wseed]').forEach(b=>b.onclick=()=>{if(wandererBuySeed(b.dataset.wseed))wandererShop('Seed purchased.')});
 $('modalBody').querySelectorAll('[data-wanderer]').forEach(b=>b.onclick=()=>{
  if(!wanderer.ready||dist(wanderer,state)>=100||homeInside)return;
  const id=b.dataset.wanderer,buy=id[0]==='b',row=(buy?goods:wandererGoods)[Number(id.slice(1))];
  if(row&&wandererTrade(row[0],row[1],row[2],buy))wandererShop('Trade complete.');
 });
}
function speakToWanderer(){
 if(!wanderer.ready||homeInside||dist(wanderer,state)>=85)return false;
 wandererShop();return true;
}

function updateWanderer(dt){
 if(!wanderer.ready){
  const p=state.wandererPosition;
  if(p&&nicoGround(p.x,p.y))Object.assign(wanderer,p,{ready:true});
  else for(let ring=1;ring<10&&!wanderer.ready;ring++)for(let i=0;i<12;i++){
   const x=artCart.x+ring*45*Math.cos(i*Math.PI/6),y=artCart.y+ring*45*Math.sin(i*Math.PI/6);
   if(nicoGround(x,y)){Object.assign(wanderer,{x,y,ready:true});break}
  }
  if(!wanderer.ready)return;
 }
 dt=wildlifeBudget(wanderer,dt,false);
 if(!dt)return;
 wanderer.tradeWait=Math.max(0,wanderer.tradeWait-dt);
 if(!homeInside&&dist(wanderer,state)<85){
  wanderer.action='idle';wanderer.dir=trollFacing(state.x-wanderer.x,state.y-wanderer.y);
  if(state.autonomy&&!wanderer.tradeWait){
   wanderer.tradeWait=30000;
   const surplus=wandererGoods.find(([f,q,p,reserve])=>(Number(state[f])||0)>=q+reserve);
   const seed=state.gardenTier&&gardenCrops.find(c=>!state.gardenSeeds[c]&&gardenEmptySlot(c)!==undefined);
   if(buyWorkshopPlan())notify('Haigen bought his workshop blueprint and received a hammer.');
   else if(rotatingFarmPlan()===state.gardenTier+1&&buyFarmPlan(rotatingFarmPlan()))notify('Haigen purchased a farm blueprint.');
   else if(seed&&wandererBuySeed(seed))notify('Haigen bought '+seed+' seed.');
   else if(surplus&&wandererTrade(surplus[0],surplus[1],surplus[2],false))notify('Haigen sold '+surplus[0]+' to the Wanderer.');
   else if(state.hunger<55&&(state.food||0)<1&&wandererTrade('food',1,3,true))notify('Haigen bought a meal from the Wanderer.');
  }
  return;
 }
 if(wanderer.wait>0){wanderer.wait-=dt;wanderer.action='idle';return}
 if(!wanderer.target){
  for(let i=0;i<12;i++){
   const angle=Math.random()*Math.PI*2,d=80+Math.random()*220,x=wanderer.x+Math.cos(angle)*d,y=wanderer.y+Math.sin(angle)*d;
   if([.25,.5,.75,1].every(f=>nicoGround(wanderer.x+(x-wanderer.x)*f,wanderer.y+(y-wanderer.y)*f))){wanderer.target={x,y};break}
  }
  if(!wanderer.target){wanderer.wait=1500;return}
 }
 const dx=wanderer.target.x-wanderer.x,dy=wanderer.target.y-wanderer.y,d=Math.hypot(dx,dy);
 if(d<2){wanderer.target=null;wanderer.wait=2500;wanderer.action='idle';return}
 const step=Math.min(d,dt*.045),x=wanderer.x+dx/d*step,y=wanderer.y+dy/d*step;
 if(!nicoGround(x,y)){wanderer.target=null;wanderer.wait=1000;wanderer.action='idle';return}
 Object.assign(wanderer,{x,y,dir:trollFacing(dx,dy),action:'walk'});state.wandererPosition={x,y};
}

// Lightweight independent mage: no player HUD or survival simulation.
function nicoThink(dt){
 const m=state.nicoMind??={mana:100,moths:{},thought:'Exploring the woodland'};
 m.mana=Math.min(100,(Number(m.mana)||0)+dt*.0015);
 nico.spellWait=Math.max(0,(nico.spellWait||0)-dt);
 nico.followTime=Math.max(0,(nico.followTime||0)-dt);
 nico.thinkWait=Math.max(0,(nico.thinkWait||0)-dt);
 const kids=[];if(!homeInside&&!trollStumpInside&&!workshopInside&&!mountainInside&&!frostholdRoom&&!visitorRoom&&!state.raftAfloat&&!state.skiffAtSea)kids.push({actor:state,name:'Haigen',needs:state});
 if(incaActor.ready&&!incaActor.room&&!incaVisit)kids.push({actor:incaActor,name:'Inca',needs:incaMind().needs});
 const nearby=kids.filter(k=>dist(nico,k.actor)<155);
 const cast=(target,cost,color,thought)=>{m.mana-=cost;nico.spellWait=18000;nico.dir=trollFacing(target.x-nico.x,target.y-nico.y);nicoAction('cast');nico.magic={x:target.x,y:target.y,color};m.thought=thought;save();return true};
 if(!nico.spellWait&&m.mana>=20){
 const hurt=nearby.find(k=>k.needs.health>0&&k.needs.health<75);
 if(hurt){hurt.needs.health=Math.min(100,hurt.needs.health+18);return cast(hurt.actor,20,'#8ee9ad','Healing '+hurt.name)}
 const threat=[...beasts,...regionalWildlife].find(a=>animalAlive(a)&&(a.kind==='wolf'||a.kind==='boar'&&state.story?.stage!==4||hostileTypes.has(a.type))&&dist(nico,a)<180&&(dist(nico,a)<90||nearby.some(k=>dist(k.actor,a)<110)));
 if(threat&&m.mana>=28){const id=animalId(threat),hp=Math.max(0,animalHp(threat)-3);if(hp){state.wildlifeHp[id]=hp;threat.hitFlash=time+240;}else{state.defeatedWildlife[id]=Date.now();delete state.wildlifeHp[id];if(threat.kind){threat.mode='retreating';threat.cooldown=0}dropMeat(threat)}return cast(threat,28,'#b7a1ff','Protecting the woodland')}
 if(state.gardenTier&&dist(nico,gardenPlot)<Math.max(200,farmDimensions().w*.65)&&m.mana>=25&&Date.now()>(m.growthAt||0)){
 const now=Date.now();let changed=false;for(const crop of gardenCrops)for(const slot of state.gardenSlots[crop]||[]){if(slot?.ready>now+60000){slot.ready-=Math.min(300000,(slot.ready-now)*.15);changed=true}}
 if(changed){m.growthAt=now+300000;return cast(gardenPlot,25,'#b5e878','Encouraging the crops')}
 }
 }
 if(nico.thinkWait)return false;nico.thinkWait=5000;
 if(!nico.followTime&&nearby.length&&Math.random()<.12){nico.followName=nearby[Math.floor(Math.random()*nearby.length)].name;nico.followTime=45000+Math.random()*45000;}
 const follow=nico.followTime&&kids.find(k=>k.name===nico.followName);
 if(follow){const d=dist(nico,follow.actor);if(d>650){nico.followTime=0;}else if(d>120){const x=follow.actor.x+(nico.x-follow.actor.x)/d*85,y=follow.actor.y+(nico.y-follow.actor.y)/d*85;if(nicoGround(x,y)){nico.goal={x,y};nico.route=[];nico.search=null;nico.wait=0;m.thought='Exploring with '+follow.name;}}}
 else if(Math.random()<.18){const species=['Silver moth','Moon moth','Amber moth','Woodland moth'];const name=species[Math.floor(Math.random()*species.length)];m.moths[name]=(m.moths[name]||0)+1;m.thought='Studying a '+name.toLowerCase();nico.wait=2500;save();}
 return false;
}
function updateNico(dt){

 if(!nico.ready&&!placeNico())return;
 dt=wildlifeBudget(nico,dt,nico.action==='cast'||nico.action==='wave'||!!nico.hoodTime);
 if(!dt)return;
 const distance=homeInside||trollStumpInside?Infinity:dist(nico,state);
 const dx=state.x-nico.x,dy=state.y-nico.y;
 const toward={up:dy,down:-dy,left:dx,right:-dx}[playerMotion.dir]||0;
 if(distance<78&&(distance<6||toward>=distance*.55))nico.hoodDown=true;
 if(distance>102)nico.hoodDown=false;
 nico.hoodTime=clamp(nico.hoodTime+(nico.hoodDown?dt:-dt),0,660);
 if(nico.hoodTime&&distance<106&&distance>1)nico.dir=trollFacing(dx,dy);
 nico.elapsed+=dt;
 if(nico.action==='cast'||nico.action==='wave'){
  if(nico.elapsed>=800){nico.magic=null;nicoAction('idle');}
  return;
 }
 if(nicoThink(dt))return;
 if(distance<106&&!nico.followTime){
  nico.target=null;
  nico.dir=trollFacing(state.x-nico.x,state.y-nico.y);
  if(!nico.greeted){
   nico.greeted=true;nicoAction('wave');
   notify('Nico the Mothkeeper · X to speak');
  }else if(nico.action!=='idle')nicoAction('idle');
  return;
 }
 if(distance>150)nico.greeted=false;
 wanderNico(dt);
}
function speakToNico(){
 if(!nico.ready||homeInside||dist(nico,state)>=106)return false;
 if(nico.action==='cast'){nicoStall();return true}
 nico.dir=trollFacing(state.x-nico.x,state.y-nico.y);
 nico.target=null;nico.greeted=true;nicoAction('cast');
 if(!state.metNico){
  state.metNico=true;
  haigenLifeRecord('I met Nico on the woodland trail. There is a blue moth living in his staff. It turned towards the pantry.','mystery');
  save();
 }
 notify(state.seventhChairHeard?'Nico: “Two knocks? Listen. My moth heard them too.”':'Nico: “Watch the moth. She always turns towards whoever is calling.”');
 nicoStall();
 return true;
}
function drawNico(){
 if(!nico.ready||!nicoArt.naturalWidth||homeInside)return;
 const animation=nicoAnimations[nico.action+'_'+nico.dir];
 const total=animation.durationsMs.reduce((a,b)=>a+b,0);
 let phase=animation.loop?nico.elapsed%total:Math.min(nico.elapsed,total-1),i=0;
 while(i<animation.frames.length-1&&phase>=animation.durationsMs[i])phase-=animation.durationsMs[i++];
 const [x,y,w,h]=nicoFrames[animation.frames[i]];
 const size=108;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ellipse(nico.x,nico.y,15,4,'#1a312b67');
 if(nico.hoodTime>0&&nicoRevealArt.naturalWidth){
  const col={down:0,left:1,right:2,up:3}[nico.dir];
  const cast=nico.action==='cast'&&nico.elapsed>=200&&nico.elapsed<470;
  const row=nico.hoodTime<220?0:nico.hoodTime<440?1:cast?3:2;
  ctx.drawImage(nicoRevealArt,col*160,row*160,160,160,nico.x-size/2,nico.y-size*300/320,size,size);
 }else ctx.drawImage(nicoArt,x/2,y/2,w/2,h/2,nico.x-size/2,nico.y-size*300/320,size,size);
 if(nico.magic){const p=nico.magic,t=Math.min(1,nico.elapsed/650);ctx.globalAlpha=1-t*.65;ctx.strokeStyle=p.color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(nico.x,nico.y-45);ctx.lineTo(nico.x+(p.x-nico.x)*t,nico.y-45+(p.y-nico.y+30)*t);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y-15,12+25*t,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}

const trollInteriorArt=new Image();trollInteriorArt.src='./2712EEB7-35E1-4F5A-8D92-28467A5ACADC.png';
function drawAbandonedTrollStump(){const old=abandonedTrollStump;if(abandonedTrollStumpImage.complete&&abandonedTrollStumpImage.naturalWidth)ctx.drawImage(abandonedTrollStumpImage,old.x-old.width/2,old.y-old.height+24,old.width,old.height);}
function drawTrollStump(){const t=trollStumpHome;if(!trollStumpImage.complete||!trollStumpImage.naturalWidth)return;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(trollStumpImage,t.x-t.width/2,t.y-t.height+24,t.width,t.height);ctx.restore();}
function trollStumpDoorNear(){const a=abandonedTrollStump;return Math.abs(state.x-a.x)<a.width*.045&&Math.abs(state.y-(a.y-a.height*.30+24))<25;}
// Independent, controllable room coordinates; never overwrite Haigen's outdoor position.
const trollRoomPlayer={x:.50,y:.79,dir:'up',moving:false,steps:0};
const treasureCaveArt=new Image();
treasureCaveArt.src='./3EFAF5FA-736B-4498-B836-BCD6AEAC90D5.png';
let inTreasureCave=false;
let supperElapsed=0;
const supperSeats=[[295,263],[336,261],[376,268],[300,340],[338,340],[374,341]];
function supperTime(){
 const phase=state.daytime%180;
 return phase>=83&&phase<112;
}
function chairNear(){
 return !inTreasureCave&&Math.hypot(trollRoomPlayer.x*547-255,trollRoomPlayer.y*600-306)<37;
}
function supperSet(){
 return trollStumpInside&&!inTreasureCave&&(supperElapsed>0||supperTime());
}
function chairAction(){return false; /* abandoned stump: old supper event disabled */
 if(state.seventhChairHeard||!chairNear())return false;
 if(supperElapsed)return true;
 if(!supperTime()){
  state.daytime=Math.floor(state.daytime/180)*180+(state.daytime%180>=112?263:83);
  notify('At dusk six trolls come to supper. The seventh stool is yours.');
  save();return true;
 }
 supperElapsed=1;
 trollRoomPlayer.moving=false;trollRoomPlayer.dir='right';
 return true;
}
function tickSupper(dt){
 if(!supperElapsed)return;
 const before=supperElapsed;
 supperElapsed+=dt;
 for(const beat of [850,1600]){
  if(before<beat&&supperElapsed>=beat&&soundMode)soundTone(142,.14,.38,'triangle',48);
 }
 if(supperElapsed>=3800){
  supperElapsed=0;state.seventhChairHeard=true;
  haigenLifeRecord('Six trolls, seven bowls. I sat in the spare chair. Someone behind the pantry wall knocked twice.','mystery');
  save();notify('Two knocks from behind the pantry wall. Haigen wrote it down.');
 }
}
function saveTrollPosition(){
 if(trollStumpInside){
  const {x,y,dir}=trollRoomPlayer;
  state.stumpPosition={x,y,dir,vault:inTreasureCave};
 }else delete state.stumpPosition;
}
function restoreTrollPosition(){
 const p=state.stumpPosition;
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!trollRoomWalkable(p.x,p.y,p.vault===true))return;
 trollStumpInside=true;inTreasureCave=p.vault===true;state.autonomy=false;
 Object.assign(trollRoomPlayer,{x:p.x,y:p.y,dir:['left','right','up','down'].includes(p.dir)?p.dir:'up'});
}
function changeTrollChamber(toVault){
 inTreasureCave=toVault;
 const spawn=toVault?{x:.50,y:.82,dir:'up'}:{x:.51,y:.32,dir:'down'};
 Object.assign(trollRoomPlayer,spawn,{moving:false,steps:0});
 notify(toVault?'The Trolls’ Hoard':'Back in the trolls’ home.');
}
function leaveTrollRoom(){supperElapsed=0;if(inTreasureCave){changeTrollChamber(false);return}trollStumpInside=false;trollDoorCooldown=1600;state.x=abandonedTrollStump.x;state.y=abandonedTrollStump.y+125;notify('Back outside the troll stump.')}
// Foot positions use a 547 by 600 reference rendering of the complete cave PNG.
const caveFloorOutline=[
 [241,462],[240,420],[230,401],[216,391],[195,390],[175,399],
 [148,382],[112,382],[110,353],[87,353],[84,367],[71,357],[68,330],
 [97,325],[106,312],[106,235],[128,225],[147,214],[157,210],
 [185,205],[241,205],[270,202],[286,192],[290,163],[315,163],
 [320,190],[335,203],[367,215],[420,221],[448,228],[453,238],
 [452,255],[438,267],[441,297],[470,321],[484,327],[480,337],
 [452,340],[450,366],[421,372],[392,380],[368,387],[337,385],
 [306,390],[288,406],[282,423],[282,462]
];
const caveTableOutline=[
 [249,289],[266,284],[272,270],[280,270],[283,249],[307,249],
 [309,269],[320,269],[322,247],[348,247],[350,269],[362,269],
 [364,254],[388,254],[390,270],[403,272],[405,284],[422,287],
 [422,316],[402,319],[397,344],[360,350],[285,350],[275,336],[270,319],[248,318]
];
function caveContains(outline,x,y){
 let inside=false;
 for(let i=0,j=outline.length-1;i<outline.length;j=i++){
  const [ax,ay]=outline[i],[bx,by]=outline[j];
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
}
// Foot-level boundary traced on a 600 x 400 reference of the vault artwork.
const treasureFloorOutline=[
 [281,387],[281,346],[269,334],[249,326],[218,324],[175,317],
 [146,324],[120,316],[91,322],[70,312],[106,300],[141,283],
 [153,261],[141,240],[146,225],[130,207],[127,190],[146,181],
 [164,191],[190,203],[218,206],[244,201],[267,209],[298,205],
 [325,214],[350,208],[386,211],[415,198],[442,173],[459,169],
 [454,192],[434,211],[435,234],[419,262],[435,281],[438,297],
 [465,309],[498,318],[483,327],[464,321],[441,326],[417,321],
 [389,323],[360,316],[334,324],[314,341],[313,387]
];
function trollRoomWalkable(x,y,vault=inTreasureCave){
 const floor=vault?[[.45,.98],[.45,.85],[.36,.81],[.18,.79],[.10,.72],[.18,.65],[.23,.59],[.35,.60],[.55,.60],[.73,.59],[.81,.66],[.90,.72],[.82,.79],[.64,.81],[.55,.85],[.55,.98]]:[[.45,.98],[.45,.85],[.32,.81],[.18,.80],[.15,.73],[.18,.67],[.18,.43],[.23,.36],[.43,.35],[.47,.27],[.47,.19],[.55,.19],[.55,.27],[.60,.35],[.79,.39],[.81,.48],[.80,.65],[.87,.74],[.79,.80],[.65,.81],[.55,.85],[.55,.98]];
 if(!caveContains(floor,x,y))return false;
 if(vault)return true;
 if(((x-.30)/.085)**2+((y-.51)/.105)**2<1)return false;
 if(caveContains([[.42,.46],[.70,.46],[.73,.63],[.69,.74],[.48,.74],[.42,.64]],x,y))return false;
 return true;
}
function enterTrollRoom(){
 Object.assign(trollRoomPlayer,{x:.50,y:.84,dir:'up',moving:false,steps:0});
 trollStumpInside=true;trollDoorCooldown=1300;state.autonomy=false;
 notify('An abandoned home. A tunnel leads deeper.');
}
// Reference-art pixels. A few common aisle points let residents pass around the hearth and table.
const indoorAisles=[
 [[119,326],[123,228],[239,224],[240,305],[235,359],[293,231],[410,235],[430,315],[419,356],[294,367],[262,391],[262,421],[284,218],[303,200]],
 [[161,251],[220,287],[300,250],[386,236],[391,299],[298,323],[298,348]]
];
function indoorResident(sprite,vault,speed,places){
 const [x,y,dir]=places[0];
 return {sprite,vault,speed,places,x,y,dir,walking:false,clock:Math.random()*400,
  wait:1200+Math.random()*4500,route:[],last:0,previous:-1};
}
const caveTrolls=[
 indoorResident(2,false,19,[[124,283,'right'],[204,215,'up'],[239,274,'left'],[272,235,'right'],[212,327,'up']]),
 indoorResident(4,false,28,[[355,363,'up'],[432,298,'right'],[238,310,'right'],[158,346,'down'],[389,230,'down']]),
 indoorResident(3,true,17,[[180,232,'up'],[149,216,'left'],[263,221,'up'],[333,238,'up'],[224,288,'left']]),
 indoorResident(5,true,23,[[420,287,'right'],[384,222,'up'],[301,313,'down'],[211,266,'up'],[440,304,'right']])
];
function indoorClear(t,x,y){
 const w=t.vault?600:547,h=t.vault?400:600;
 return [[0,0],[-3,0],[3,0],[0,-2],[0,2]].every(([dx,dy])=>trollRoomWalkable((x+dx)/w,(y+dy)/h,t.vault));
}
function indoorLane(t,a,b){
 const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));
 for(let i=1;i<=count;i++){
  const f=i/count;
  if(!indoorClear(t,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f))return false;
 }
 return true;
}
const aisleVisibility=[new Map(),new Map()];
function indoorRoute(t,end){
 const nodes=[[t.x,t.y],end,...indoorAisles[Number(t.vault)]];
 if(indoorLane(t,nodes[0],end))return [end];
 const cost=nodes.map(()=>Infinity),parent=[],visited=new Set();cost[0]=0;
 while(true){
  let best=-1;
  for(let i=0;i<nodes.length;i++)if(!visited.has(i)&&cost[i]<Infinity&&(best<0||cost[i]<cost[best]))best=i;
  if(best<0)return [];
  if(best===1)break;
  visited.add(best);
  for(let i=1;i<nodes.length;i++){
   if(visited.has(i))continue;
   const length=cost[best]+Math.hypot(nodes[i][0]-nodes[best][0],nodes[i][1]-nodes[best][1]);
   if(length>=cost[i])continue;
   const fixed=i>=2&&best>=2,cache=aisleVisibility[Number(t.vault)];
   const key=Math.min(i,best)*32+Math.max(i,best);
   let clear=fixed?cache.get(key):undefined;
   if(clear===undefined){clear=indoorLane(t,nodes[best],nodes[i]);if(fixed)cache.set(key,clear);}
   if(clear){cost[i]=length;parent[i]=best;}
  }
 }
 const route=[];
 for(let i=1;i!==0;i=parent[i])route.unshift(nodes[i]);
 return route;
}
// Interests lead each resident to different parts of the rooms and woodland.
const trollInterests=[
 ['bush','tree'],['rock','ore'],['mushroom','bush'],['rock','stump'],
 ['fallen','mushroom'],['tree','rock']
];
const indoorInterests=[
 [[125,239,'left'],[210,214,'up'],[238,312,'right'],[285,365,'up'],[206,348,'down']],
 [[167,231,'left'],[250,222,'up'],[335,236,'up'],[415,277,'right'],[298,314,'down']]
];
const trollDoors={
 home:[{x:303,y:171,to:'vault'},{x:262,y:452,to:'woods'}],
 vault:[{x:298,y:375,to:'home'}]
};
for(const t of caveTrolls){t.homeVault=t.vault;t.room=t.vault?'vault':'home';}
const {changeTrollLocation,chooseIndoorGoal,stepIndoorResident}=window.HaigenTrollIndoor({getHome:()=>trollStumpHome,trollDoors,indoorInterests,indoorRoute:(...a)=>indoorRoute(...a),indoorClear:(...a)=>indoorClear(...a),trollFacing});
function trollOutdoorSystem(){return window.HaigenTrollOutdoor({farmDimensions,gardenPlot,trollStumpHome,state,caveTrolls,farmTask,frogs,time,blockedBySolid,walkingLakeLevel,dist,atelier,artCart,nicoGround,objects,trollInterests,gardenCropRipe,notify,save,sellPainting,trollHabitats,trollFacing,islandDepth});}
function trollFarmRoute(t,g){return trollOutdoorSystem().trollFarmRoute(t,g);}
function outdoorGoal(t){return trollOutdoorSystem().outdoorGoal(t);}
function stepWoodlandResident(t,dt){return trollOutdoorSystem().stepWoodlandResident(t,dt);}
function noticeHaigen(t,dt){
 const sameRoom=trollStumpInside&&t.room===(inTreasureCave?'vault':'home');
 if(sameRoom){
  const x=trollRoomPlayer.x*(t.vault?600:547),y=trollRoomPlayer.y*(t.vault?400:600);
  const dx=x-t.x,dy=y-t.y,d=Math.hypot(dx,dy);
  t.noticeIn=(t.noticeIn??(600+Math.random()*2300))-dt;
  if(t.curiousFor>0)t.curiousFor-=dt;
  if(t.curiousFor>0||t.noticeIn<=0){
   if(t.noticeIn<=0){
    t.noticeIn=1800+Math.random()*2100;
    if(!t.watchDistance&&!t.to&&d<225&&Math.random()<.58&&
       caveTrolls.filter(other=>other.room===t.room&&other.curiousFor>0).length<2){
     t.curiousFor=5000+Math.random()*6000;
     t.curiosityAngle=(Math.random()-.5)*1.5;
     t.watchDistance=30+Math.random()*20;
    }
   }
   if(t.curiousFor>0&&d<260){
    if(d<t.watchDistance+9){
     t.route=[];t.dir=trollFacing(dx,dy);return true;
    }
    if(!t.watchPoint||Math.hypot(x-t.watchPoint[0],y-t.watchPoint[1])>22||!t.route.length){
     t.watchPoint=[x,y];t.route=[];
     const angle=Math.atan2(-dy,-dx)+t.curiosityAngle;
     for(const offset of [0,.8,-.8,1.6,-1.6]){
      const a=angle+offset,end=[x+Math.cos(a)*t.watchDistance,y+Math.sin(a)*t.watchDistance];
      if(caveTrolls.some(other=>other!==t&&other.room===t.room&&Math.hypot(other.x-end[0],other.y-end[1])<23))continue;
      t.route=indoorRoute(t,end);
      if(t.route.length)break;
     }
    }
    if(t.route.length){
     t.wait=0;t.pace=t.speed;t.look=trollFacing(dx,dy);stepIndoorResident(t,dt);return true;
    }
    t.curiousFor=-1;
   }
  }
 }
 if(t.watchDistance){
  t.watchDistance=0;t.curiousFor=0;t.watchPoint=null;t.route=[];t.wait=900+Math.random()*2000;
  t.noticeIn=6500+Math.random()*8500;
 }
 return false;
}
const caveResidentDebt=new WeakMap();
function caveResidentBudget(t,dt){
 const elapsed=Math.min(150,(caveResidentDebt.get(t)||0)+dt);
 if(!mountainInside&&elapsed<100){caveResidentDebt.set(t,elapsed);return 0}
 caveResidentDebt.set(t,0);return mountainInside?Math.min(50,elapsed):elapsed;
}
function caveFoodinis(){return state.caveFoodinis||(state.caveFoodinis=[])}
function updateFoodinis(dt){for(const f of caveFoodinis()){if(f.hopLeft>0){const p=Math.min(1,dt/f.hopLeft);f.x+=(f.tx-f.x)*p;f.y+=(f.ty-f.y)*p;f.hopLeft=Math.max(0,f.hopLeft-dt);continue;}f.wait=(f.wait||0)-dt;if(f.wait>0)continue;const t=caveTrolls.find(t=>t.room==='mountain'&&dist(t,f)<100);const a=t?Math.atan2(f.y-t.y,f.x-t.x)+(Math.random()-.5):Math.random()*Math.PI*2;const r=25+Math.random()*55;const x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;if(mountainWalkable(x,y)&&mountainWalkable((x+f.x)/2,(y+f.y)/2)){f.tx=x;f.ty=y;f.hopLeft=350;}f.wait=t?250:900+Math.random()*2500;}}
function updateCaveResidents(frameDt){
 updateFoodinis(frameDt);
 for(const t of caveTrolls){
  // Cave coordinates are local, not world coordinates. Keep all residents responsive while visiting.
  const dt=t.room==='woods'?wildlifeBudget(t,frameDt,false):t.room==='mountain'?caveResidentBudget(t,frameDt):frameDt;
  if(!dt)continue;
  if(t.room==='woods'){
   if(!mountainInside&&!homeInside&&!visitorRoom&&!trollStumpInside&&Math.hypot(t.x-state.x,t.y-state.y)<95&&Date.now()>(t.nextTalk||0)){t.nextTalk=Date.now()+90000;if(Math.random()<.3){notify(['','','Bram','Pip','Orla','Tor'][t.sprite]+': Good day, Haigen!');t.wait=2500;}}
   if(t.wait>0){t.wait-=dt;t.walking=false;continue}
   stepWoodlandResident(t,dt);continue;
  }
  if(t.room!=='mountain'){t.nextOutingAt=time+3000+Math.random()*18000;t.room='mountain';t.routeIndex=0;t.node=0;const p=mountainRoutes[t.routeIndex][0];t.x=p[0];t.y=p[1];t.wait=1000+t.sprite*700;t.direction=1;}
  t.walking=false;if(t.wait>0){t.wait-=dt;continue}
  if(t.frogMeal&&t.node>=2){if(t.caughtFrog&&Math.random()<.35&&mountainWalkable(t.x,t.y)){caveFoodinis().push({...t.caughtFrog,x:t.x,y:t.y,wait:0,hopLeft:0});if(mountainInside)notify('A frog has performed a Foodini!');}t.caughtFrog=null;t.frogMeal=false;t.nextFrogHunt=time+900000;t.wait=12000;continue;}
  const prey=caveFoodinis().filter(f=>dist(t,f)<180).sort((a,b)=>dist(t,a)-dist(t,b))[0];if(prey&&time>(t.nextCaveHunt||0)){const d=dist(t,prey);if(d<9&&!prey.hopLeft){caveFoodinis().splice(caveFoodinis().indexOf(prey),1);t.nextCaveHunt=time+120000;t.wait=9000;continue;}if(d>0){const step=Math.min(d,dt*.045),x=t.x+(prey.x-t.x)/d*step,y=t.y+(prey.y-t.y)/d*step;if(mountainWalkable(x,y)){t.dir=trollFacing(x-t.x,y-t.y);t.x=x;t.y=y;t.walking=true;t.clock+=dt;continue;}}}
  const route=mountainRoutes[t.routeIndex],p=route[t.node],dx=p[0]-t.x,dy=p[1]-t.y,d=Math.hypot(dx,dy),step=Math.min(d,dt*.035);
  if(d>1){t.x+=dx/d*step;t.y+=dy/d*step;t.dir=trollFacing(dx,dy);t.walking=true;t.clock+=dt;continue}
  if(t.node===route.length-1)t.direction=-1;if(t.node===0){t.direction=1;if(time<(t.nextOutingAt||0)&&!t.frogMeal){t.wait=1000;continue;}}
  if(t.node===0&&time>(t.nextOutingAt||0)&&!t.frogMeal){t.outingUntil=time+300000+Math.random()*900000;t.room='woods';const exits=Array.from({length:12},(_,i)=>({x:trollStumpHome.x+Math.cos(i*Math.PI/11)*150,y:trollStumpHome.y+125+Math.sin(i*Math.PI/11)*100}));const exit=exits.filter(p=>!blockedBySolid(p.x,p.y)&&walkingLakeLevel(p.x,p.y)>=1).sort((a,b)=>dist(a,{x:trollStumpHome.x,y:trollStumpHome.y+125})-dist(b,{x:trollStumpHome.x,y:trollStumpHome.y+125}))[0];if(!exit){t.room='mountain';t.nextOutingAt=time+5000;continue;}t.x=exit.x;t.y=exit.y;t.goal=null;t.leg=null;t.stops=0;t.headingHome=false;continue}
  t.node+=t.direction;t.wait=700+Math.random()*2500;
 }
}

// Independent mountain cavern, coordinates in approved 1536x1024 artwork.
const mountainArt=new Image();mountainArt.src='./assets/troll-cavern-base.png';
let mountainInside=false;
const mountainPlayer={x:1390,y:825,dir:'left',moving:false,steps:0,anim:0};
const mountainRoutes=[
[[1390,825],[1320,865],[1230,902],[1110,925],[1040,900],[1010,845],[1040,785],[1120,750],[1210,750]],
[[1040,785],[950,755],[900,700],[880,650],[860,595],[810,570],[750,570],[680,575],[610,575],[550,555],[490,510],[430,465],[400,410],[405,355],[410,300],[350,285],[240,285],[125,285]],
[[430,465],[370,485],[315,530],[230,550],[125,550]],
[[810,570],[890,530],[900,470],[925,420],[970,365],[1070,365],[1150,330],[1200,280],[1290,245],[1400,245]],
[[970,365],[880,350],[790,350],[730,305],[680,245],[630,185],[700,145],[820,145],[950,145],[1050,150]],
[[900,700],[835,755],[780,810],[740,870],[650,915],[550,925],[430,925],[350,895],[300,835],[230,805],[140,805]],
[[1150,330],[1210,390],[1260,450],[1360,485],[1410,530]]
];
// Coordinates traced from the approved 1648 x 928 terrain, normalized to the existing canvas.
const cavernFloors=[
[[90,510],[290,525],[450,535],[600,475],[630,400],[750,375],[790,310],[820,220],[800,180],[900,180],[970,220],[950,300],[860,370],[760,425],[900,460],[1100,510],[1250,550],[1390,545],[1490,600],[1590,645],[1460,680],[1300,720],[1110,750],[980,820],[1000,928],[700,928],[650,820],[420,840],[250,810],[350,755],[700,710],[650,650],[450,625],[230,590],[100,560]],
[[90,180],[210,165],[650,170],[700,190],[620,220],[540,230],[410,250],[180,235],[100,215]],
[[1040,190],[1200,155],[1500,170],[1580,200],[1590,270],[1510,300],[1300,290],[1100,265],[1000,240]],
[[425,245],[535,230],[625,365],[535,400]],
[[1530,290],[1630,290],[1490,610],[1370,570]],
[[95,470],[220,470],[275,525],[95,545]],
[[1280,480],[1370,480],[1400,550],[1260,550]]
];
function cavernInPolygon(x,y,p){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
function mountainWalkable(x,y){return cavernFloors.some(p=>cavernInPolygon(x*1648/1536,y*928/1024,p))}
function enterMountain(){if(!mountainArt.complete||!mountainArt.naturalWidth){notify('Cave artwork loading.');return}visitorRoom=null;mountainInside=true;state.autonomy=false;cameraDetached=false;Object.assign(mountainPlayer,{x:780,y:960,dir:'left',moving:false,steps:0});trollDoorCooldown=1300;}
function leaveMountain(){if(incaVisit?.kind==='mountain'){finishIncaVisit();return;}mountainInside=false;state.x=trollStumpHome.x;state.y=trollStumpHome.y+125;cam.x=state.x;cam.y=state.y;trollDoorCooldown=1600;}
function updateMountain(dt){const p=controllerMove();let dx=joy.x+p.x+(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),dy=joy.y+p.y+(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);const m=Math.hypot(dx,dy);mountainPlayer.moving=m>.08;if(m>.08){dx/=Math.max(1,m);dy/=Math.max(1,m);const x=mountainPlayer.x+dx*Math.min(dt,50)*.14,y=mountainPlayer.y+dy*Math.min(dt,50)*.14;if(mountainWalkable(x,mountainPlayer.y))mountainPlayer.x=x;if(mountainWalkable(mountainPlayer.x,y))mountainPlayer.y=y;mountainPlayer.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');mountainPlayer.steps+=dt;if(dy>0&&mountainPlayer.y>=1005&&mountainPlayer.x>660&&mountainPlayer.x<920&&trollDoorCooldown===0)leaveMountain()}checkActions();}
function mountainView(){const w=ctx.canvas.width,h=ctx.canvas.height,sc=Math.min(w/1536,h/1024)*3.2;return {sc,x:Math.min(0,Math.max(w-1536*sc,w/2-mountainPlayer.x*sc)),y:Math.min(0,Math.max(h-1024*sc,h/2-mountainPlayer.y*sc))}}
function drawMountain(){const v=mountainView();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#100e12';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.translate(v.x,v.y);ctx.scale(v.sc,v.sc);ctx.imageSmoothingEnabled=false;ctx.drawImage(mountainArt,0,0,1536,1024);for(const f of caveFoodinis()){const y=f.y-(f.hopLeft>0?Math.sin(f.hopLeft/350*Math.PI)*9:0);ellipse(f.x,f.y,9,3,'#161b1680');ellipse(f.x,y-5,8,5,f.colour||'#63a64b');ellipse(f.x-4,y-9,3,3,f.colour||'#63a64b');ellipse(f.x+4,y-9,3,3,f.colour||'#63a64b');ellipse(f.x-4,y-10,1,1,'#171b12');ellipse(f.x+4,y-10,1,1,'#171b12');}const residents=caveTrolls.filter(t=>t.room==='mountain'&&mountainWalkable(t.x,t.y)).sort((a,b)=>a.y-b.y);const paint=t=>drawTrollSprite(t.sprite,t.x,t.y,78,t.dir,t.walking,t.clock);for(const t of residents)if(t.y<=mountainPlayer.y)paint(t);ctx.save();ctx.translate(mountainPlayer.x,mountainPlayer.y);ctx.scale(.52,.52);mountainPlayer.anim=mountainPlayer.steps;if(incaVisit?.kind==='mountain')drawInca(mountainPlayer,0,0,127.5);else if(!drawApprovedHaigen(0,0,mountainPlayer,false))character(0,0,'boy',mountainPlayer,false);ctx.restore();for(const t of residents)if(t.y>mountainPlayer.y)paint(t);ctx.restore();}
ctx.canvas.addEventListener('click',e=>{if(controlledSibling==='inca')return;if(mountainInside){const r=ctx.canvas.getBoundingClientRect(),v=mountainView(),x=((e.clientX-r.left)*ctx.canvas.width/r.width-v.x)/v.sc,y=((e.clientY-r.top)*ctx.canvas.height/r.height-v.y)/v.sc;if(x>660&&x<920&&y>980)leaveMountain();return}if(visitorRoom||trollStumpInside||homeInside||worldEditorActive||trollDoorCooldown>0)return;const r=ctx.canvas.getBoundingClientRect(),x=cam.x+((e.clientX-r.left)*W/r.width-W/2)/worldZoom(),y=cam.y+((e.clientY-r.top)*H/r.height-H/2)/worldZoom();if(Math.abs(x-trollStumpHome.x)<trollStumpHome.width*.5&&y>=trollStumpHome.y-trollStumpHome.height&&y<=trollStumpHome.y+32)enterMountain();else if(Math.abs(x-abandonedTrollStump.x)<abandonedTrollStump.width*.5&&y>=abandonedTrollStump.y-abandonedTrollStump.height&&y<=abandonedTrollStump.y+32){visitorRoom='stump';visitorDoor=null;visitorInnerDoor=null;}});
function drawTrollStumpInterior(visiting=false){
 if(!visiting&&!trollStumpInside)return;
 const vault=visiting?visitorRoom==='vault':inTreasureCave;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 const w=ctx.canvas.width,h=ctx.canvas.height;
 ctx.fillStyle='#21170f';ctx.fillRect(0,0,w,h);
 let ox=0,oy=0,iw=w,ih=h;
 const art=vault?treasureCaveArt:trollInteriorArt;
 if(art.complete&&art.naturalWidth){
  const sc=Math.min(w/art.width,h/art.height);
  iw=art.width*sc;ih=art.height*sc;ox=(w-iw)/2;oy=(h-ih)/2;
  if(!vault&&!visiting){ox=Math.min(0,Math.max(w-iw,w/2-iw*trollRoomPlayer.x));oy=Math.min(0,Math.max(h-ih,h/2-ih*trollRoomPlayer.y));}
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(art,ox,oy,iw,ih);

 }
 if(!vault){
  const bought=atelier.works.filter(w=>w.buyer).slice(-2);
  bought.forEach((work,i)=>{const x=ox+iw*(.65+i*.048),y=oy+ih*.225;ctx.fillStyle='#624226';ctx.fillRect(x-2,y-2,iw*.043+4,ih*.027+4);ctx.drawImage(artPicture(work),x,y,iw*.043,ih*.027)});
 }
 const px=ox+iw*(supperElapsed?259/547:trollRoomPlayer.x),py=oy+ih*(supperElapsed?306/600:trollRoomPlayer.y);
 // Render the actual Haigen actor with the same game character renderer, not a static picture.
 if(!visiting)trollRoomPlayer.anim=trollRoomPlayer.steps;
 const dining=false;
 if(dining){
  ctx.save();ctx.translate(ox,oy);ctx.scale(iw/547,ih/600);
  for(const [x,y] of [[291,278],[334,276],[378,280],[303,299],[338,301],[373,300],[275,290]]){
   ctx.fillStyle='#61391d';ctx.beginPath();ctx.ellipse(x,y,5,3.6,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#d9ae68';ctx.beginPath();ctx.ellipse(x,y-1.4,4.8,2.4,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#a35c25';ctx.beginPath();ctx.ellipse(x,y-1.4,3.6,1.45,0,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }
 const guests=[];
 const elves=vault?[]:elfResidents.filter(e=>e.room==='stump').sort((a,b)=>a.y-b.y);
 for(const e of elves)if(e.y<=trollRoomPlayer.y)drawElf(e,ox+e.x*iw,oy+e.y*ih,120*Math.max(1.15,Math.min(1.9,iw/650)));
 const residents=guests.map(t=>({...t,x:t.x/(t.vault?600:547),y:t.y/(t.vault?400:600)})).sort((a,b)=>a.y-b.y);
 // Room artwork uses backing pixels, while the outdoor camera draws in world units.
 const residentSize=trollSpriteSize*baseCameraScale()*(h/H)*(state.bigTrollMode?3:1);
 const paintResident=t=>drawTrollSprite(t.sprite,ox+t.x*iw,oy+t.y*ih,residentSize,t.dir,t.walking,t.clock);
 for(const t of residents)if(t.y<=trollRoomPlayer.y)paintResident(t);
 if(!visiting||(trollStumpInside&&!inTreasureCave)){ctx.save();ctx.translate(px,py);const scale=Math.max(1.15,Math.min(1.9,iw/650));ctx.scale(scale,scale);
 if(!drawApprovedHaigen(0,0,trollRoomPlayer,false))character(0,0,'boy',trollRoomPlayer,false);ctx.restore();}
 for(const t of residents)if(t.y>trollRoomPlayer.y)paintResident(t);
 for(const e of elves)if(e.y>trollRoomPlayer.y)drawElf(e,ox+e.x*iw,oy+e.y*ih,120*Math.max(1.15,Math.min(1.9,iw/650)));
 ctx.fillStyle='#dfb978';ctx.textAlign='center';ctx.font='bold 24px system-ui';
 ctx.fillText(vault?'Great Stump Hoard':'Great Stump',w/2,Math.max(95,h*.12));
 if(visiting){
  // Invisible interactive hit areas, matching the visible cave doorways.
  const outerX=.50,outerY=.93;
  drawIncaVisit(ox,oy,iw,ih);setVisitorDoorBounds(ox+iw*outerX,oy+ih*outerY,iw*.22,ih*.14);
  if(!vault){const bx=ox+iw*.52,by=oy+ih*.22;visitorInnerDoor={x:bx-iw*.065,y:by-ih*.12,w:iw*.13,h:ih*.24};}
  else visitorInnerDoor=null;
  ctx.restore();return}
 const action=!state.seventhChairHeard&&chairNear();
 const caption=supperElapsed>=1600?'Knock. Knock. From behind the pantry wall.':supperElapsed>=850?'Knock.':supperElapsed?'The spoon in the seventh bowl trembles.':action?'The seventh chair · X or tap below':inTreasureCave?'Walk with joystick or controller · X to return':state.seventhChairHeard?'The pantry is quiet.':'Abandoned stump · Explore the tunnel';
 ctx.font='17px system-ui';ctx.fillText(caption,w/2,h-130,w*.86);
 ctx.fillStyle='#715332';ctx.fillRect(w/2-85,h-110,170,60);
 ctx.fillStyle='#fff0c9';ctx.font='bold 22px system-ui';ctx.fillText(supperElapsed?'LISTEN':action?(supperTime()?'SIT':'WAIT FOR SUPPER'):inTreasureCave?'RETURN':'EXIT',w/2,h-72);
 ctx.restore();
}
ctx.canvas.addEventListener('pointerdown',e=>{if(visitorRoom||!trollStumpInside)return;const rect=ctx.canvas.getBoundingClientRect();const x=(e.clientX-rect.left)*ctx.canvas.width/rect.width,y=(e.clientY-rect.top)*ctx.canvas.height/rect.height;if(Math.abs(x-ctx.canvas.width/2)<110&&y>=ctx.canvas.height-110&&y<=ctx.canvas.height-50){interact()}});
// Saltwick's marked coastal passage skirts the mainland before turning in toward the lighthouse.
const skiffRoute = [
 {x:3450,y:8450}, {x:3500,y:8500}, {x:3620,y:8240}, {x:3780,y:8000},
 {x:4040,y:7700}, {x:4330,y:7600}, {x:4700,y:7480}, {x:5100,y:7350},
 {x:5400,y:7070}, {x:5600,y:6820}, {x:5740,y:6720}, {x:5850,y:6680}, {x:5870,y:6630}
];
const skiffDistances = [0];
for(let i=1;i<skiffRoute.length;i++){
 const a=skiffRoute[i-1], b=skiffRoute[i];
 skiffDistances.push(skiffDistances[i-1]+Math.hypot(b.x-a.x,b.y-a.y));
}
const skiffRouteLength=skiffDistances[skiffDistances.length-1];
let skiffDistance=0, skiffHeading=0, skiffVisualHeading=null, skiffStroke=0, skiffRowing=false, skiffOarSwing=0, skiffRouteChecked=false;

function skiffLanding(berth){
 if(berth!=='island'&&berth!=='saltwick')return null;
 const island=berth==='island', x=island?5940:3430, y=island?6630:8390;
 // Build Mode can place a solid at a berth. Find nearby dry ground with room to walk away.
 for(let radius=0;radius<=75;radius+=15){
  for(let i=0;i<(radius?12:1);i++){
   const a=i*Math.PI/6, lx=x+radius*Math.cos(a), ly=y+radius*Math.sin(a);
   if(islandDepth(lx,ly)<15||blockedBySolid(lx,ly))continue;
   if([[14,0],[-14,0],[0,14],[0,-14]].every(([ox,oy])=>!blockedBySolid(lx+ox,ly+oy)))return {x:lx,y:ly};
  }
 }
 return null;
}
function skiffCourseClear(){
 if(skiffRouteChecked)return true;
 for(let i=1;i<skiffRoute.length;i++){
  const a=skiffRoute[i-1], b=skiffRoute[i], steps=Math.ceil((skiffDistances[i]-skiffDistances[i-1])/10);
  for(let j=0;j<=steps;j++){
   const t=j/steps;
   if(islandDepth(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)>-5)return false;
  }
 }
 skiffRouteChecked=true;
 return true;
}
function skiffInteract(){
 if(!['saltwick','island'].includes(state.skiffBerth))return false;
 if(state.skiffAtSea){
  const berth=skiffDistance<=1?'saltwick':skiffDistance>=skiffRouteLength-1?'island':null;
  if(!berth){notify('🛶 Row to either shore to step out.');return true}
  const landing=skiffLanding(berth);
  if(!landing){notify('🛶 This landing is blocked. You can row back.');return true}
  if(!finishSkiffCrossing(berth,landing))return true;
  notify(berth==='island'?'🗼 Lighthouse island. Your skiff is moored here.':'🛶 Back on the Saltwick shore.');
  return true;
 }
 const island=state.skiffBerth==='island', water=skiffRoute[island?skiffRoute.length-1:0];
 if(Math.hypot(state.x-water.x,state.y-water.y)>165)return false;
 const shore=skiffLanding(state.skiffBerth);
 if(!shore||Math.hypot(state.x-shore.x,state.y-shore.y)>95)return false;
 if(islandDepth(state.x,state.y)<5||blockedBySolid(state.x,state.y)){notify('🛶 Board from dry ground beside the skiff.');return true}
 if(!skiffCourseClear()){notify('🛶 This passage has no clear channel.');return true}
 if(state.autonomy)setAutonomy(false);
 state.resting=false;idleTime=0;
 if(!beginSkiffCrossing())return true;
 skiffDistance=island?skiffRouteLength:0;
 const next=skiffRoute[island?skiffRoute.length-2:1];
 skiffHeading=Math.atan2(next.y-water.y,next.x-water.x);skiffVisualHeading=skiffHeading;
 state.x=water.x;state.y=water.y;
 notify(island?'🛶 Row southwest along the marked channel.':'🛶 Row east along the marked channel.');
 return true;
}
function skiffMove(dt,dx,dy){
 const mag=Math.hypot(dx,dy);skiffRowing=false;
 let segment=1;
 while(segment<skiffRoute.length-1&&skiffDistance>=skiffDistances[segment])segment++;
 const a=skiffRoute[segment-1], b=skiffRoute[segment], length=skiffDistances[segment]-skiffDistances[segment-1];
 const ux=(b.x-a.x)/length, uy=(b.y-a.y)/length;
 const force=mag>.10?(dx*ux+dy*uy)/Math.max(mag,1):0;
 const previous=skiffDistance;
 skiffDistance=clamp(previous+force*.32*dt,0,skiffRouteLength);
 while(segment<skiffRoute.length-1&&skiffDistance>skiffDistances[segment])segment++;
 while(segment>1&&skiffDistance<skiffDistances[segment-1])segment--;
 const start=skiffRoute[segment-1], end=skiffRoute[segment];
 const t=(skiffDistance-skiffDistances[segment-1])/(skiffDistances[segment]-skiffDistances[segment-1]);
 state.x=start.x+(end.x-start.x)*t;state.y=start.y+(end.y-start.y)*t;
 if(skiffDistance!==previous){
  skiffRowing=true;
  skiffHeading=Math.atan2(end.y-start.y,end.x-start.x)+(force<0?Math.PI:0);
  skiffStroke+=Math.abs(skiffDistance-previous)*.05;
  if(skiffDistance===0||skiffDistance===skiffRouteLength)notify('🪢 At the mooring. Press Collect to step ashore.');
 }
}
function drawSkiff(){
 const island=state.skiffBerth==='island';
 if(!island&&state.skiffBerth!=='saltwick')return;
 const occupied=state.skiffAtSea, p=occupied?state:skiffRoute[island?skiffRoute.length-1:0];
 if(Math.abs(p.x-cam.x)>W/worldZoom()/2+55||Math.abs(p.y-cam.y)>H/worldZoom()/2+60)return;
 if(occupied){
  const rangeX=W/worldZoom()/2+16, rangeY=H/worldZoom()/2+16;
  for(const mark of skiffRoute){
   const x=mark.x+12,y=mark.y+15;
   if(Math.abs(x-cam.x)>rangeX||Math.abs(y-cam.y)>rangeY)continue;
   ellipse(x,y+1,7,3,'#395665');ellipse(x,y-2,5,4,'#ac7954');
   ctx.fillStyle='#574735';ctx.fillRect(x-1,y-14,2,11);
   poly([[x,y-14],[x+8,y-12],[x,y-9]],'#e9d7a4');
  }
 }
 // Smooth visual direction changes at bends and while reversing, without changing route steering.
 if(occupied){
  if(skiffVisualHeading===null)skiffVisualHeading=skiffHeading;
  const turn=Math.atan2(Math.sin(skiffHeading-skiffVisualHeading),Math.cos(skiffHeading-skiffVisualHeading));
  skiffVisualHeading+=turn*.20;
 }else skiffVisualHeading=null;
 const targetSwing=occupied&&skiffRowing?Math.sin(skiffStroke)*.48:0;
 skiffOarSwing+=(targetSwing-skiffOarSwing)*.24;
 if(!occupied)skiffOarSwing=0;
 ctx.save();ctx.translate(p.x,p.y+3);ctx.scale(1,.74);ctx.rotate(occupied?skiffVisualHeading:-.25);
 // Low-cost wake: three short strokes trail behind the moving hull, none at rest.
 if(occupied&&skiffRowing){
  ctx.strokeStyle='rgba(194,224,225,.42)';ctx.lineWidth=1.6;
  for(let i=0;i<3;i++){
   const x=-31-i*9,spread=8+i*4;
   ctx.beginPath();ctx.moveTo(x,-spread);ctx.quadraticCurveTo(x-6,-spread-3,x-11,-spread-1);
   ctx.moveTo(x,spread);ctx.quadraticCurveTo(x-6,spread+3,x-11,spread+1);ctx.stroke();
  }
 }
 ellipse(-1,4,29,12,'#254a567a');
 for(const side of [-1,1]){
  // Actual travel drives the stroke; oars ease into a resting position when stopped.
  const swing=skiffOarSwing;
  ctx.save();ctx.translate(0,side*7);ctx.rotate(side*swing);
  ctx.fillStyle='#aa8054';ctx.fillRect(-1,side<0?-17:0,3,17);
  ctx.fillStyle='#c79c62';ctx.fillRect(-2,side<0?-22:15,5,8);ctx.restore();
 }
 poly([[-30,-2],[-21,-9],[-9,-13],[12,-12],[25,-7],[33,-1],[23,6],[10,11],[-10,12],[-23,7]],'#44382f');
 poly([[-27,-2],[-11,-10],[12,-9],[28,-1],[11,7],[-11,8]],'#bd8a50');
 poly([[-23,-2],[-10,-7],[12,-6],[23,-1],[9,5],[-11,5]],'#70503a');
 ctx.fillStyle='#d8aa6a';ctx.fillRect(-11,-7,4,13);ctx.fillRect(8,-7,4,12);
 ctx.restore();
}

// The fen renderer and the gathering action use the same planted reed locations.
function fenPlantX(ix,iy){return (ix+.2+seeded(ix*103+iy*311)*.6)*105}
function fenPlantY(ix,iy){return (iy+.2+seeded(ix*71-iy*107)*.6)*105}
function gatherSkiffLashing(){
 if(state.skiffBerth||state.skiffLashing||expandedRegion(state.x,state.y)?.id!=='fen')return false;
 const col=Math.floor(state.x/105),row=Math.floor(state.y/105);
 for(let iy=row-1;iy<=row+1;iy++)for(let ix=col-1;ix<=col+1;ix++){
  const x=fenPlantX(ix,iy),y=fenPlantY(ix,iy);
  if(Math.hypot(x-state.x,y-state.y)>75||expandedRegion(x,y)?.id!=='fen'||
     fenTrailDistance(x,y)<90||fenArenaDistance(x,y)<220||fenWater(x,y)>.35||
     seeded(ix*293+iy*499+9021)>=.65)continue;
  state.skiffLashing=true;
  save();notify('Haigen twists the swamp reeds into a lashing. Bring it to the Saltwick boathouse with 8 wood.');
  return true;
 }
 return false;
}
const skiffBoathouse=objects.find(o=>o.id===280009);
function skiffWorkshop(){
 const house=skiffBoathouse;
 if(!house||worldEditorHidden.has(house.id)||dist(state,house)>135)return false;
 if(state.skiffBerth==='island'){
  open('<h2>Saltwick boathouse</h2><p>Your skiff is at Riverwatch Lighthouse.</p><button class="btn" id="recallSkiff">Bring skiff back to Saltwick</button>');
  $('recallSkiff').onclick=()=>{if(state.skiffAtSea||dist(state,house)>135)return;state.skiffBerth='saltwick';save();close();notify('Your skiff is back at the southeast slipway.')};
  return true;
 }
 if(state.skiffBerth){
  notify('Your skiff is at the southeast slipway. Look for SKIFF on the map.');
  return true;
 }
 const ready=state.wood>=8&&state.skiffLashing;
 open('<h2>Saltwick boathouse</h2><p>Build a rowing skiff for the passage to Riverwatch Lighthouse.</p>'+
  '<p>Wood: '+Math.min(8,state.wood)+'/8 · Reed lashing: '+(state.skiffLashing?'1':'0')+'/1</p>'+
  '<p>Gather wood in the woodland. Use Collect beside a clump of reeds in the Forgotten Swamps to twist a lashing.</p>'+
  '<button class="btn" id="buildSaltwickSkiff" '+(ready?'':'disabled')+'>Build rowing skiff</button>');
 $('buildSaltwickSkiff').onclick=()=>{
  if(state.skiffBerth||state.wood<8||!state.skiffLashing||dist(state,house)>135)return;
  state.wood-=8;delete state.skiffLashing;state.skiffBerth='saltwick';save();
  close();notify('Skiff built! Walk southeast to the slipway marked SKIFF on your map. Use Collect to board.');
 };
 return true;
}

/* Job 80: self-contained lake raft, separate from the coastal skiff. */
const raft={ready:false,checked:false,a:null,b:null,stroke:0,moving:false,pace:0,facing:1,heading:0,visualHeading:0,landingRipple:null};
function raftRipple(x,y){raft.landingRipple={x,y,at:Date.now()}}
function drawRaftRipple(){
 const ripple=raft.landingRipple;if(!ripple)return;
 const age=Date.now()-ripple.at;if(age>650){raft.landingRipple=null;return}
 if(Math.abs(ripple.x-cam.x)>W/worldZoom()/2+75||Math.abs(ripple.y-cam.y)>H/worldZoom()/2+75)return;
 ctx.save();ctx.strokeStyle='rgba(203,232,224,'+(.45*(1-age/650))+')';ctx.lineWidth=1.8;
 for(let i=0;i<2;i++){const radius=12+age*.055+i*13;ctx.beginPath();ctx.ellipse(ripple.x,ripple.y+10,radius,radius*.42,0,0,Math.PI*2);ctx.stroke()}
 ctx.restore();
}
function raftEnds(){
 if(raft.checked)return raft;
 raft.checked=true;
 const y=lakeIsland.y,b={x:lakeIsland.x+lakeIsland.rx*.65,y};
 // Find the first dry, walkable bank immediately after continuous open water.
 // The irregular lake's radial level is discontinuous at some shore angles:
 // requiring a narrow 1.04–1.2 band can make the raft impossible to build.
 let wetSeen=false;
 for(let x=lakeIsland.x+lakeIsland.rx+20;x<pond.x+pond.rx*9;x+=8){
  const level=lakeLevel(x,y);
  if(level<.95){wetSeen=true;continue}
  if(!wetSeen||level<=1.02||x-b.x<=lakeIsland.rx*2)continue;
  let clear=true;
  for(let q=b.x+lakeIsland.rx*.6;q<x-20;q+=12){
   if(lakeLevel(q,y)>1.02){clear=false;break}
  }
  if(clear&&!blockedBySolid(x,y)&&onLakeIsland(b.x,b.y)){
   raft.a={x,y};raft.b=b;raft.ready=true;break;
  }
  // Don't silently select a more distant bank beyond intervening land.
  if(level>1.02)break;
 }
 return raft;
}
function raftInteract(){
 if(state.skiffAtSea||homeInside||visitorRoom||worldEditorActive)return false;
 const r=raftEnds();if(!r.ready)return false;
 if(state.raftAfloat){
  const berth=Math.hypot(state.x-r.a.x,state.y-r.a.y)<110?'shore':Math.hypot(state.x-r.b.x,state.y-r.b.y)<110?'island':null;
  if(!berth){notify('Paddle to a mooring before stepping ashore.');return true}
  const p=berth==='shore'?r.a:r.b;
  if(blockedBySolid(p.x,p.y)){notify('Landing blocked.');return true}
  state.x=p.x;state.y=p.y;state.raftAfloat=false;state.raftBerth=berth;raft.moving=false;raftRipple(p.x,p.y);save();notify('🪢 Raft moored.');return true;
 }
 const berth=state.raftBerth||'shore',p=berth==='shore'?r.a:r.b;
 if(Math.hypot(state.x-p.x,state.y-p.y)>110)return false;
 if(!state.raftBuilt){
  if(berth!=='shore')return false;
  open('<h2>ᛟ Timber Lake Raft</h2><p>Eight seasoned logs, lashed and cross-braced, with a carved paddle.</p><p>Wood: '+state.wood+'/8</p><button class="btn" id="raftBuild" '+(state.wood>=8?'':'disabled')+'>Build raft</button>');
  $('raftBuild').onclick=()=>{if(state.raftBuilt||state.wood<8)return;state.wood-=8;state.raftBuilt=true;state.raftBerth='shore';close();save();notify('🛶 Raft built. Collect to board.');};return true;
 }
 state.raftAfloat=true;state.autonomy=false;state.x=p.x;state.y=p.y;raft.stroke=0;raft.moving=false;save();raftRipple(p.x,p.y);notify('🛶 Paddle to the island. Collect to disembark.');return true;
}
// Walking onto the built raft boards automatically. Stepping toward dry land docks automatically.
function raftWalkBoard(dx,dy){
 if(!state.raftBuilt||state.raftAfloat||state.skiffAtSea||homeInside||visitorRoom||worldEditorActive||state.autonomy||state.resting)return false;
 const r=raftEnds();if(!r.ready)return false;
 const berth=state.raftBerth==='island'?'island':'shore',p=berth==='island'?r.b:r.a;
 const towardWater=berth==='shore'?-1:1;
 // The raft is drawn at its mooring; walking toward the water from any close approach boards it.
 if(Math.hypot(dx,dy)<.12||Math.hypot(state.x-p.x,state.y-p.y)>62)return false;
 // Require the player to step toward the moored raft, not press Collect.
 const tx=p.x-state.x,ty=p.y-state.y,range=Math.hypot(tx,ty);
 if(range>12?(dx*tx+dy*ty)/Math.max(.001,Math.hypot(dx,dy)*range)<.35:dx*towardWater<.12)return false;
 state.raftAfloat=true;state.autonomy=false;state.x=p.x;state.y=p.y;raft.moving=false;raft.facing=towardWater;raft.heading=towardWater<0?Math.PI:0;raft.visualHeading=raft.heading;raft.stroke=0;save();raftRipple(p.x,p.y);
 notify('🛶 Aboard. Steer freely; paddle into a bank to step ashore.');return true;
}
function raftMove(dt,dx,dy){
 const r=raftEnds();if(!r.ready){state.raftAfloat=false;raft.moving=false;notify('The raft has returned to its mooring.');return}
 const mag=Math.hypot(dx,dy);raft.moving=false;
 if(mag<=.10)return;
 const vx=dx/Math.max(1,mag),vy=dy/Math.max(1,mag),speed=dt*.24;
 const nx=state.x+vx*Math.min(speed,12),ny=state.y+vy*Math.min(speed,12);
 const atIsland=onLakeIsland(nx,ny),atMainland=lakeLevel(nx,ny)>1.02;
 // Shore exit is based on actual terrain, not a fixed left/right endpoint.
 if((atIsland||atMainland)&&!blockedBySolid(nx,ny)&&((lakeLevel(state.x,state.y)<1.01&&!onLakeIsland(state.x,state.y))||(atMainland&&lakeLevel(nx,ny)>lakeLevel(state.x,state.y)&&lakeLevel(state.x,state.y)>1.02)||(atIsland&&onLakeIsland(state.x,state.y)&&Math.hypot(nx-lakeIsland.x,ny-lakeIsland.y)<Math.hypot(state.x-lakeIsland.x,state.y-lakeIsland.y)))){
  // A shallow bank is an exit, regardless of approach direction.
  const berth=atIsland?'island':'shore';
  state.x=nx;state.y=ny;state.raftAfloat=false;state.raftBerth=berth;raft.moving=false;raftRipple(nx,ny);
  notify('🪢 Stepped ashore.');save();return;
 }
 // Remain on lake water; don't sail through mountains, islands or unrelated terrain.
 if(lakeLevel(nx,ny)>1.06&&!onLakeIsland(nx,ny)&&!(lakeLevel(state.x,state.y)>1.02&&lakeLevel(nx,ny)<lakeLevel(state.x,state.y)))return;
 // Reject solid objects even while afloat; never paddle through a shore structure.
 if(blockedBySolid(nx,ny)&&!(lakeLevel(nx,ny)<.98&&!onLakeIsland(nx,ny)))return;
 const oldX=state.x,oldY=state.y;
 state.x=nx;state.y=ny;raft.moving=true;raft.pace=1;
 raft.heading=Math.atan2(vy,vx);
 if(Math.abs(vx)>.1)raft.facing=Math.sign(vx);
 raft.stroke+=Math.hypot(state.x-oldX,state.y-oldY)*.095;
}
function drawRaft(){
 drawRaftRipple();
 const r=raftEnds();if(!r.ready)return;
 // The first raft has a natural shore landing, with a mooring stake and cleared approach.
 const shore=r.a;
 if(Math.abs(shore.x-cam.x)<W/worldZoom()/2+100&&Math.abs(shore.y-cam.y)<H/worldZoom()/2+100){
  ctx.save();ellipse(shore.x+26,shore.y,65,34,'#9b85635c');
  for(const [dx,dy] of [[32,-15],[46,12],[16,18]]){
   ellipse(shore.x+dx,shore.y+dy,7,4,'#a9a08a');
  }
  ctx.strokeStyle='#59422e';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(shore.x+7,shore.y-15);ctx.lineTo(shore.x+7,shore.y+8);ctx.stroke();
  ctx.strokeStyle='#d3b68c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(shore.x+7,shore.y-8,6,.2,Math.PI*1.9);ctx.stroke();ctx.restore();
 }

 if(!state.raftBuilt){
  const p=r.a;
  if(Math.abs(p.x-cam.x)>W/worldZoom()/2+90||Math.abs(p.y-cam.y)>H/worldZoom()/2+90)return;
  ctx.save();ctx.translate(p.x,p.y);ellipse(0,5,26,11,'#4d382b');ctx.strokeStyle='#e4c88a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,5,35,18,0,0,Math.PI*2);ctx.stroke();
  for(let i=-2;i<=2;i++){ctx.strokeStyle=i%2?'#a8875c':'#d0ae78';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-20,i*5);ctx.lineTo(20,i*5);ctx.stroke()}
  ctx.fillStyle='#f5d7a2';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText('BUILD RAFT · 8 WOOD',0,-29);ctx.font='11px system-ui';ctx.fillText('Collect (X) to build',0,-44);ctx.restore();return;
 }
 const p=state.raftAfloat?state:(state.raftBerth==='island'?r.b:r.a);
 if(Math.abs(p.x-cam.x)>W/worldZoom()/2+80||Math.abs(p.y-cam.y)>H/worldZoom()/2+80)return;
 // Contextual, non-interactive hints only; no change to boarding or docking rules.
 const nearRaft=Math.hypot(state.x-p.x,state.y-p.y)<125;
 if(!state.raftAfloat&&nearRaft){
  ctx.save();ctx.font='bold 12px system-ui';ctx.textAlign='center';
  ctx.fillStyle='#f3e5bd';ctx.strokeStyle='#28352b';ctx.lineWidth=3;
  const hint='WALK ONTO RAFT';ctx.strokeText(hint,p.x,p.y-48);ctx.fillText(hint,p.x,p.y-48);
  ctx.restore();
 }else if(state.raftAfloat){
  const nearShore=Math.min(Math.hypot(state.x-r.a.x,state.y-r.a.y),Math.hypot(state.x-r.b.x,state.y-r.b.y))<125;
  if(nearShore){
   ctx.save();ctx.font='bold 12px system-ui';ctx.textAlign='center';
   ctx.fillStyle='#f3e5bd';ctx.strokeStyle='#28352b';ctx.lineWidth=3;
   const hint='PADDLE INTO SHORE TO STEP OFF';
   ctx.strokeText(hint,p.x,p.y-55);ctx.fillText(hint,p.x,p.y-55);ctx.restore();
  }
 }
 ctx.save();ctx.translate(p.x,p.y+10);const afloat=!!state.raftAfloat,rowing=afloat&&raft.moving;
 // Rotate the complete hull and paddle for north, south, east and west movement.
 if(afloat){
  // Smooth heading across wraparound without changing actual steering or collisions.
  const turn=Math.atan2(Math.sin(raft.heading-raft.visualHeading),Math.cos(raft.heading-raft.visualHeading));
  raft.visualHeading+=turn*.22;
  ctx.rotate(raft.visualHeading+Math.PI/2);
 }
 const pulse=rowing?Math.sin(raft.stroke*2.1):0;
 // Time-based idle motion keeps the raft alive when the paddle stroke is stationary.
 const idleWave=afloat?Math.sin(Date.now()*.0017):0;
 ctx.translate(0,afloat?(rowing?Math.sin(raft.stroke*.65)*1.25:idleWave*1.5):0);
 if(afloat){
  if(!rowing){
   // A faint waterline ring expands and contracts beneath the moored-in-place hull.
   ctx.strokeStyle='rgba(188,225,217,.20)';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.ellipse(0,10,39+idleWave*2,14+idleWave,0,0,Math.PI*2);ctx.stroke();
  }
  // Small, low-cost wake behind the stern, tied to actual paddling distance.
  if(rowing){
   ctx.strokeStyle='rgba(209,237,226,.42)';ctx.lineWidth=1.7;
   for(let i=0;i<3;i++){
    const spread=12+i*8+Math.abs(pulse)*3,trail=29+i*12;
    ctx.beginPath();ctx.moveTo(-spread,trail);ctx.quadraticCurveTo(0,trail+8,spread,trail);ctx.stroke();
   }
  }
  for(let side of [-1,1]){const xx=side*35;ctx.strokeStyle='rgba(192,225,220,'+(rowing?.45:.22)+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(xx,9,rowing?12+Math.abs(pulse)*7:11,5,0,0,Math.PI*2);ctx.stroke();if(rowing){ctx.beginPath();ctx.arc(xx+side*8,5-pulse*3,2.2,0,Math.PI*2);ctx.stroke()}}}ellipse(0,9,38,12,'#24495788');const raftPlank=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 for(let i=-4;i<=4;i++){const y=i*5.4,tip=32-Math.abs(i)*1.3;poly([[-tip+4,y-3],[-tip,y],[tip,y],[tip-4,y+4],[-tip+4,y+4]],i%2?'#967047':'#ae8658');ctx.strokeStyle='#4e392b';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-tip+5,y+1);ctx.lineTo(tip-5,y+1);ctx.stroke();for(const x of [-19,19]){raftPlank(x-2,y-3,4,7,'#6e5336');raftPlank(x-1,y-3,1,7,'#d8b781')}}
 for(const x of [-21,21]){raftPlank(x-3,-26,6,52,'#55402d');raftPlank(x-1,-26,2,52,'#b99a68')}
 // Directional paddle sprite: mirrored left/right with alternating blade and arm poses.
 ctx.save();ctx.scale(afloat?1:(raft.facing<0?-1:1),1);ctx.translate(afloat?19:0,afloat?-6:0);
 const phase=rowing?Math.sin(raft.stroke*2.1):0;
 ctx.rotate(rowing?phase*.48:(afloat?-.2:0));
 if(afloat){ctx.strokeStyle='#b48b62';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-12,-19);ctx.lineTo(-1,-13);ctx.lineTo(5,-7+phase*4);ctx.stroke();}
 raftPlank(-2,-36,4,54,'#6e5135');poly([[-5,15],[5,15],[7,31],[-7,31]],'#c5a173');
 ctx.restore();ctx.restore();
}

// Frosthold interiors use independent local coordinates; world save stays at the safe doorway.
Object.assign(frostholdRooms,{
 royal:{name:'Royal Chambers',furniture:[[55,65,105,115,'#78576c'],[325,65,100,65,'#80634b'],[185,65,100,40,'#9a8258']]},
 tower:{name:'Watchtower',furniture:[[55,55,80,65,'#80634b'],[345,55,80,65,'#80634b']]},
 dungeon:{name:'Dungeon Entrance',furniture:[[45,65,100,190,'#43505b'],[335,65,100,190,'#43505b']]}
});
const frostholdInteriorLinks={keep:[{id:'royal',x:145,y:48},{id:'tower',x:335,y:48},{id:'dungeon',x:240,y:290}]};
const frostholdResidents=[{room:'gatehouse',name:'Gatekeeper',route:[[145,140],[320,140],[320,300],[145,300]]},{room:'barracks',name:'Shield Guard',route:[[160,100],[320,100],[320,300],[160,300]]},{room:'hall',name:'Steward',route:[[180,130],[300,130],[300,300],[180,300]]},{room:'keep',name:'Huscarl',route:[[125,180],[350,180],[350,310],[125,310]]}];
let frostholdClock=0;
function frostholdResidentPosition(n){const t=(frostholdClock/4000)%n.route.length,i=Math.floor(t),f=t-i,a=n.route[i],b=n.route[(i+1)%n.route.length];return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f}}
Object.assign(frostholdRooms,{cells:{name:'Frozen Cells',furniture:[[32,75,130,55,'#48535b'],[318,75,130,55,'#48535b'],[32,190,130,55,'#48535b'],[318,190,130,55,'#48535b']]},crypt:{name:'Ancient Crypt',furniture:[[70,80,90,120,'#59626b'],[320,80,90,120,'#59626b'],[195,120,90,65,'#647784']]}});
frostholdInteriorLinks.dungeon=[{id:'cells',x:240,y:55}];
frostholdInteriorLinks.cells=[{id:'crypt',x:240,y:55}];
let frostholdRoom=null;let frostholdEntryCooldown=0;
function frostholdInteract(){
 if(frostholdRoom){
 const link=(frostholdInteriorLinks[frostholdRoom.id]||[]).find(d=>Math.hypot(d.x-frostholdRoom.x,d.y-frostholdRoom.y)<30);
 if(link){frostholdRoom={id:link.id,x:240,y:340,parent:{...frostholdRoom,x:link.x,y:Math.min(330,link.y+32)}};notify(frostholdRooms[link.id].name);return true}
 if(frostholdRoom.y<340||Math.abs(frostholdRoom.x-240)>38){notify('Approach a doorway.');return true}
 if(frostholdRoom.parent){frostholdRoom=frostholdRoom.parent;notify(frostholdRooms[frostholdRoom.id].name);return true}
 if(incaVisit?.kind==='frosthold'){finishIncaVisit();return true;}
 frostholdRoom=null;frostholdEntryCooldown=1500;notify('Back outside Frosthold.');return true
 }
 if(homeInside||visitorRoom||trollStumpInside||mountainInside||worldEditorActive||collapseRemaining>0)return false;
 const d=frostholdDoorNear(state.x,state.y);if(!d||frostholdEntryCooldown>0)return false;
 state.autonomy=false;cameraDetached=false;state.x=d.returnX;state.y=d.returnY;cam.x=state.x;cam.y=state.y;
 frostholdRoom={id:d.id,x:240,y:340};notify('Frosthold: '+frostholdRooms[d.id].name);return true;
}
function frostholdRoomClear(id,x,y){if((frostholdInteriorLinks[id]||[]).some(d=>Math.hypot(x-d.x,y-d.y)<22))return true;if(Math.abs(x-240)<=30&&y>=330&&y<=368)return true;return x>=32&&x<=448&&y>=44&&y<=368&&!frostholdRooms[id].furniture.some(([a,b,w,h])=>x>a-8&&x<a+w+8&&y>b-8&&y<b+h+8)}
function updateFrostholdRoom(dt){frostholdClock+=dt;
 const pad=controllerMove();checkActions();if(!frostholdRoom)return;
 let dx=joy.x+pad.x+(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),dy=joy.y+pad.y+(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);
 const n=Math.max(1,Math.hypot(dx,dy)),step=Math.min(dt,50)*.12;
 const clear=(x,y)=>frostholdRoomClear(frostholdRoom.id,x,y);
 const nx=clamp(frostholdRoom.x+dx/n*step,32,448),ny=clamp(frostholdRoom.y+dy/n*step,44,368);
 if(clear(nx,frostholdRoom.y))frostholdRoom.x=nx;
 if(clear(frostholdRoom.x,ny))frostholdRoom.y=ny;
 const link=(frostholdInteriorLinks[frostholdRoom.id]||[]).find(d=>Math.hypot(d.x-frostholdRoom.x,d.y-frostholdRoom.y)<15&&dx*(d.x-frostholdRoom.x)+dy*(d.y-frostholdRoom.y)>0);if(link){frostholdInteract();return;}
 if(dy>.08&&frostholdRoom.y>=354&&Math.abs(frostholdRoom.x-240)<=30){frostholdInteract();return;}
 frostholdRoom.moving=Math.hypot(dx,dy)>.08;if(frostholdRoom.moving){frostholdRoom.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');frostholdRoom.steps=(frostholdRoom.steps||0)+dt;frostholdRoom.anim=frostholdRoom.steps;}
}
function drawFrostholdRoom(){
 const scale=Math.min(W/480,H/400);ctx.save();ctx.clearRect(0,0,W,H);ctx.fillStyle='#18232e';ctx.fillRect(0,0,W,H);ctx.translate((W-480*scale)/2,(H-400*scale)/2);ctx.scale(scale,scale);
 ctx.fillStyle='#526674';ctx.fillRect(16,16,448,368);
 for(let y=32;y<368;y+=24)for(let x=32;x<448;x+=32){ctx.fillStyle=(x+y)%3?'#83949d':'#748995';ctx.fillRect(x,y,30,22)}
 const chamber=frostholdRoom.id;const rug=['keep','royal','hall'].includes(chamber);if(rug){ctx.fillStyle='#344c62';ctx.fillRect(210,112,60,218);ctx.strokeStyle='#b5a27b';ctx.lineWidth=2;ctx.strokeRect(214,116,52,210);for(let y=130;y<320;y+=28){ctx.beginPath();ctx.moveTo(240,y-8);ctx.lineTo(251,y);ctx.lineTo(240,y+8);ctx.lineTo(229,y);ctx.closePath();ctx.stroke()}}ctx.fillStyle='#263b49';ctx.fillRect(16,16,448,24);ctx.fillRect(16,16,16,368);ctx.fillRect(448,16,16,368);ctx.fillRect(16,368,200,16);ctx.fillRect(264,368,200,16);
 for(const [a,b,w,h,c] of frostholdRooms[frostholdRoom.id].furniture){ctx.fillStyle='#34444b';ctx.fillRect(a+4,b+5,w,h);ctx.fillStyle=c;ctx.fillRect(a,b,w,h);ctx.fillStyle='#ad9274';ctx.fillRect(a,b,w,5)}
 for(const d of frostholdInteriorLinks[frostholdRoom.id]||[]){ctx.fillStyle='#27333d';ctx.fillRect(d.x-18,d.y-12,36,24);ctx.fillStyle='#c9b18a';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText(frostholdRooms[d.id].name,d.x,d.y+23)}
 for(let x=48;x<448;x+=48){ctx.fillStyle='#b5cbd4';ctx.fillRect(x,36,24,4);ctx.fillStyle='#334b5c';ctx.fillRect(x+10,40,4,8)}ctx.fillStyle='#b68a58';ctx.fillRect(216,368,48,16);
 ctx.fillStyle='#f3e5c8';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('Frosthold · '+frostholdRooms[frostholdRoom.id].name,240,28);ctx.fillText('X: Enter doorway / leave at south exit',240,395);
 for(const n of frostholdResidents.filter(n=>n.room===frostholdRoom.id)){const p=frostholdResidentPosition(n);ctx.fillStyle='#455a70';ctx.fillRect(p.x-8,p.y-17,16,19);ctx.fillStyle='#b6c5cf';ctx.fillRect(p.x-7,p.y-25,14,9);ctx.fillStyle='#f3e5c8';ctx.font='10px system-ui';ctx.textAlign='center';ctx.fillText(n.name,p.x,p.y-30)}
 ctx.save();ctx.translate(frostholdRoom.x,frostholdRoom.y);ctx.scale(.65,.65);if(incaVisit?.kind==='frosthold')drawInca(frostholdRoom,0,0,127.5);else if(!drawApprovedHaigen(0,0,frostholdRoom,false))character(0,0,'boy',frostholdRoom,false);ctx.restore();
 for(const x of [42,438])for(const y of [55,300]){const g=ctx.createRadialGradient(x,y,2,x,y,65);g.addColorStop(0,'rgba(255,195,110,.35)');g.addColorStop(1,'rgba(255,195,110,0)');ctx.fillStyle=g;ctx.fillRect(x-65,y-65,130,130);ctx.fillStyle='#ffc27a';ctx.fillRect(x-2,y-5,4,9)}
 ctx.restore();
}

function useShipFire(f){
 if(dist(state,f)>112||homeInside){notify('Bring Haigen to the longship entrance to tend the hearth.');return}
 if(f.lit){notify('The longship hearth is burning.');return}
 if(!tendFire(f,state))notify('Need 3 wood in the wood store.');
}
function findEinarPouch(){const p=workshopPlan();if(!p.metEinar||p.pouch||p.departed||Math.hypot(state.x-775,state.y-2300)>45)return false;p.pouch=true;recordDigPatch(state.x,state.y);memory('I found Astrid’s leather pouch, with her ring and a lock of hair.');notify('Found Astrid’s keepsake. Return it to Einar.');save();return true;}
function talkEinar(){const p=workshopPlan();if(p.pouch&&!p.departed){p.blueprint=true;p.hammer=true;p.departed=true;renderHotbar();memory('Einar entrusted me with his workshop, hammer and plans.');open('<h2>Einar</h2><p>You found her. Thank you, lad. Take my hammer and plans. The workshop is yours. Give it a new life.</p>');save();return;}p.metEinar=true;open('<h2>Einar, the carpenter</h2><p>My workshop has been cold since Astrid passed. I lost her little leather pouch in the soft ground southwest of the workshop. I cannot leave without it. Would you look for it?</p>');save();}
function repairWorkshop(){const p=workshopPlan();if(p.built||!p.hammer||!p.blueprint||Math.hypot(state.x-p.x,state.y-p.y)>100){notify('Approach the workshop to repair it.');return;}const stage=p.repairStage||0;const costs=[[0,0],[20,10],[10,5]],names=['Debris cleared','Framework and roof repaired','Workshop restored'];const [wood,stone]=costs[stage];if(availableCampWood()<wood||state.stone<stone){notify('Repairs require '+wood+' wood and '+stone+' stone.');return;}spendCampWood(wood);state.stone-=stone;p.repairStage=stage+1;startToolSwing('hammer');soundEffect('chop');if(p.repairStage===3){p.built=true;memory('I restored Einar’s workshop.');}notify(names[stage]);save();}
function interact(){if(controlledSibling==='inca'){if(!incaVisit)beginIncaVisit();else if(incaVisit.kind==='frosthold')frostholdInteract();return;}const wp=workshopPlan();if(!workshopInside&&!homeInside&&wp.hammer&&!wp.built&&Math.hypot(state.x-wp.x,state.y-wp.y)<65){open('<h2>Workshop restoration</h2><p>Stage '+(wp.repairStage||0)+' of 3 complete.</p><p>Equip the hammer and use it here. Clear debris, then repair the frame (20 wood, 10 stone) and finish (10 wood, 5 stone).</p>');return;}if(!workshopInside&&!homeInside&&!workshopPlan().departed&&dist(state,einar)<65){talkEinar();return;}if(workshopInside){workshopLeave();return;}if(workshopEnter())return;const hearth=shipHearth(landingSite());
 if(hearth&&!homeInside&&!mountainInside&&!trollStumpInside&&dist(state,hearth)<=112){useShipFire(hearth);return}
 if(frostholdInteract())return;if(mountainInside){leaveMountain();return}if(trollStumpInside){if(!chairAction())leaveTrollRoom();return}if(trollDoorCooldown===0&&trollStumpDoorNear()){enterTrollRoom();return}if(collapseRemaining>0)return;if(!homeInside&&!visitorRoom&&!worldEditorActive&&(raftInteract()||skiffInteract()||skiffWorkshop()||gatherSkiffLashing()))return;if(!homeInside&&dist(state,artCart)<80){artGallery();return}if(speakToWanderer()||speakToNico())return;if(Math.hypot(state.x-ruins.x,state.y-ruins.y)<175){runeResearchPanel();return}if(collectMeat())return;const stone=state.stoneDrops.filter(o=>dist(state,o)<99).sort((a,b)=>dist(state,a)-dist(state,b))[0];if(stone){collectStonePiece(stone);return}const debris=remainingCampDebris().filter(d=>dist(d,state)<93).sort((a,b)=>dist(a,state)-dist(b,state))[0];if(debris){collectCampDebris(debris);return}if(interactHomestead())return;const foraging=[
 ...objects.concat(worldEditorData.placed).filter(o=>!worldEditorHidden.has(o.id)&&(o.type==='mushroom'||o.type==='bush')&&canPlaceScenery(o)&&!campsiteProtected(o)&&!state.removed.includes(o.id)&&dist(o,state)<94).map(o=>({o,d:dist(o,state),kind:o.type})),
 ...woodlandDetails.filter(o=>o.kind==='fungi'&&woodlandFungiReady(o)&&!campsiteProtected(o)&&dist(o,state)<94).map(o=>({o,d:dist(o,state),kind:'fungi'}))
 ].sort((a,b)=>a.d-b.d)[0];
 const loose=woodlandDetails.filter(o=>looseWoodReady(o)&&dist(o,state)<95).sort((a,b)=>dist(a,state)-dist(b,state))[0];
 if(loose){collectLooseWood(loose);return}
 if(foraging){
  if(foraging.kind==='bush')pickBerries(foraging.o);
  else if(foraging.kind==='fungi')pickWoodlandFungi(foraging.o);
  else{if(harvest(foraging.o))gatherMushroom(foraging.o)}
  save();return;
 }
 if(storyInteract())return;let c=closest();if(c&&c.type==='frog'){c.o.hopAt=0;notify('🐸 Ribbit! The little frog hops away.');return}if(c&&c.type==='critter'){if(c.o.kind==='squirrel')startSquirrelFlee(c.o,4500);else c.o.scaredUntil=time+4500;notify(c.o.kind==='squirrel'?'🐿️ The squirrel darts up a tree!':c.o.kind==='butterfly'?'🦋 The butterfly flutters away!':'✨ The little firefly dances away!');return}if(c&&c.type==='eggs'){if(state.nestEggs>0){const count=state.nestEggs;state.eggs+=count;state.nestEggs=0;notify('🥚 Collected '+count+' fresh egg'+(count===1?'':'s')+'! Total: '+state.eggs);save()}else notify('🐔 No eggs yet. The hens need some time.');return}if(!c){notify('Move closer and press X to gather mushrooms, berries or supplies.');return}if(c.type==='fallen'){const item=c.o;if(item.kind==='log'&&state.wood>woodCarryLimit-2){notify('🪵 You need room for 2 logs. Visit your wood shed first.');return}if(item.kind==='log')gainWood(2);if(item.kind==='twig')state.twigs+=2;if(item.kind==='leaves')state.leaves+=3;state.fallen=state.fallen.filter(o=>o.id!==item.id);notify(item.kind==='log'?'🪵 Collected 2 wood':item.kind==='twig'?'🌿 Collected 2 twigs':'🍃 Collected 3 leaves');save();return}if(c.type==='resource'){let o=c.o;if(['cactus','palm','fir','bareTree'].includes(o.type)){notify('🌿 This is part of the local habitat. Leave it growing!');return}if(o.type==='tree'){notify('🪓 Equip your axe and press RT to chop trees.');return}if(o.type==='rock'){notify('⛏️ Too large to carry. Break this boulder with your pickaxe, then collect the pieces.');return}if(!harvest(o)){save();return}if(o.type==='flower')gatherFlower(o);if(o.type==='mushroom'){gatherMushroom(o)}if(o.type==='tree'){let amount=state.tools.axe?4:2;const received=gainWood(amount);notify('🪵 Collected '+received+' wood!')}if(o.type==='bush'){/* pickBerries already granted fruit without uprooting the shrub. */}}else if(c.type==='friend'){let f=c.o;if(state.berries>0){state.berries--;state.friends[f.kind==='fox'?'skolli':'heri']=Math.min(100,state.friends[f.kind==='fox'?'skolli':'heri']+8);mindEvent('gift',f.name);notify(`🍓 ${f.name} enjoyed a berry! Friendship grew.`)}else{notify(`${f.name} is ${f.mode}. Bring berries to make friends!`)}}else if(c.type==='fire'){let fire=c.o;if(!fireLoaded(fire)){if(!loadCampfire(fire))notify('Need 3 wood in the wood store.')}else if(fire.lit!==true){lightCampfire(fire)}else if(state.fish||state.fishRoast){interactFishRoast(fire)}else if(state.berries>=2){state.berries-=2;state.food++;notify('🍲 Cooked a berry meal!')}else notify('The campfire is burning.')}else if(c.type==='home'){campBuild();return}else if(c.type==='fireSite'){notify('🔥 This is the fire pit. Open Build to make your first campfire.')}else{notify('ᚠ An ancient rune. What secrets does this forest hold?')}save()}$('eatBtn').addEventListener('click',eatFood);$('healBtn').addEventListener('click',healSelf);$('restBtn').addEventListener('click',toggleRest);$('styleBtn').addEventListener('click',hairstyleMenu);$('mailBtn').addEventListener('click',haigenNotes);$('cookBtn').addEventListener('click',cookingStation);
// Terrain follows the existing broad landscape colours; mining sites regrow after a short rest.
function terrainAt(x,y){const region=expandedRegion(x,y);if(region)return region.id;const high=Math.hypot((x-1540)/620,(y-480)/400),marsh=Math.hypot((x-2100)/510,(y-2420)/360),grove=Math.hypot((x-2470)/510,(y-1280)/360);if(high<1)return 'highlands';if(marsh<1)return 'marsh';if(grove<1)return 'grove';if(inPond(x,y,45))return 'shore';return 'woodland'}

// V374: Persistent patches, rare finds and slow grass regrowth.
// No extra sprites are substituted for Haigen's approved walking atlas.
const DIG_PATCH_LIFETIME=7*60*1000;
state.digPatches=Array.isArray(state.digPatches)?state.digPatches.filter(p=>
 p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.at)&&
 Date.now()-p.at>=0&&Date.now()-p.at<DIG_PATCH_LIFETIME
).slice(-28):[];
state.buriedArtifacts=Array.isArray(state.buriedArtifacts)?
 state.buriedArtifacts.filter(a=>a&&typeof a.name==='string').slice(-40):[];
state.digNextAt=Number(state.digNextAt)||Date.now()+48000;
function validDigSpot(x,y){
 if(!autoStand(x,y)||islandDepth(x,y)<155||walkingLakeLevel(x,y)<1.13)return false;
 if(roadDistance(x,y)<80)return false;
 if(Math.hypot(x-cottage.x,y-cottage.y)<260)return false;
 if(homesteadPlots.some(p=>Math.hypot(x-p.x,y-p.y)<160))return false;
 if(Math.hypot(x-trollStumpHome.x,y-trollStumpHome.y)<180)return false;
 if(Math.hypot(x-ruins.x,y-ruins.y)<110)return false;
 if(['highlands','coast'].includes(terrainAt(x,y)))return false;
 if(state.digPatches.some(p=>Math.hypot(p.x-x,p.y-y)<110&&Date.now()-p.at<DIG_PATCH_LIFETIME))return false;
 return true;
}
function recordDigPatch(x,y){
 const at=Date.now();
 state.digPatches=state.digPatches.filter(p=>at-p.at<DIG_PATCH_LIFETIME);
 // Reworked spots renew their bare-earth state instead of stacking ugly dark circles.
 const existing=state.digPatches.find(p=>Math.hypot(p.x-x,p.y-y)<50);
 if(existing){existing.at=at;existing.x=x;existing.y=y}
 else state.digPatches.push({x,y,at,seed:Math.floor(x*13+y*7)%991});
 if(state.digPatches.length>28)state.digPatches.splice(0,state.digPatches.length-28);
}
function drawDigPatches(){
 const now=Date.now(),zoom=worldZoom(),rangeX=W/(2*zoom)+85,rangeY=H/(2*zoom)+85;
 for(const p of state.digPatches){
  const age=now-p.at;if(age<0||age>=DIG_PATCH_LIFETIME)continue;
  if(Math.abs(p.x-cam.x)>rangeX||Math.abs(p.y-cam.y)>rangeY)continue;
  const t=age/DIG_PATCH_LIFETIME;
  const soil=t<.40?1:t<.79?1-(t-.40)/.39*.72:(1-t)/.21*.28;
  ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=Math.max(0,Math.min(1,soil));
  // Rough-edged dark loam beneath a crescent of displaced earth, not a perfect oval.
  ctx.fillStyle='#2b251b';ctx.beginPath();
  for(let i=0;i<=20;i++){
   const angle=i*Math.PI*2/20;
   const ripple=.88+.12*seeded((p.seed||33)+i*43),rx=31*ripple,ry=15*ripple;
   const xx=Math.cos(angle)*rx,yy=Math.sin(angle)*ry;
   if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)
  }ctx.closePath();ctx.fill();
  ctx.fillStyle='#6c4931';ctx.beginPath();ctx.ellipse(-2,2,26,10,-.05,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#996e44';ctx.beginPath();ctx.ellipse(13,-8,19,5,-.18,Math.PI,Math.PI*2);ctx.lineTo(29,-8);ctx.closePath();ctx.fill();
  // Individual clods and pebbles are stable from frame to frame.
  for(let j=0;j<18;j++){
   const a=seeded((p.seed||0)+j*29)*Math.PI*2;
   const r=Math.sqrt(seeded((p.seed||0)+j*31+7));
   const xx=Math.cos(a)*r*29,yy=Math.sin(a)*r*14;
   ctx.fillStyle=j%3?'#a17b52':'#3d2d21';
   ctx.fillRect(Math.round(xx),Math.round(yy),j%4===0?5:3,j%3===0?3:2);
  }
  ctx.restore();
  // Grass appears progressively through the disturbed soil, then fully takes over.
  const grass=Math.max(0,Math.min(1,(t-.30)/.66));
  if(grass>0){
   ctx.save();ctx.globalAlpha=grass;
   for(let j=0;j<26;j++){
    const angle=seeded((p.seed||0)+j*23)*Math.PI*2;
    const r=Math.sqrt(seeded((p.seed||0)+j*41+9));
    const xx=p.x+Math.cos(angle)*r*29,yy=p.y+Math.sin(angle)*r*14;
    ctx.strokeStyle=j%4===0?'#b1c47d':j%3===0?'#63894d':'#729d5d';
    ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(xx,yy+2);
    ctx.lineTo(xx-2,yy-2-(j%4));ctx.moveTo(xx,yy+2);
    ctx.lineTo(xx+2,yy-1-(j%3));ctx.stroke();
   }
   ctx.restore();
  }
 }
}
function diggingArtifactFind(x,y){
 // Rare discoveries are written to a collection, not invented currency or quest flags.
 if(Math.random()>=.052)return '';
 const names=['Weathered bronze button','Ancient pottery fragment','Carved stone bead',
  'Old iron buckle','Fossilised shell','Tiny rune-marked token'];
 const name=names[Math.floor(Math.random()*names.length)];
 state.buriedArtifacts.push({name,x:Math.round(x),y:Math.round(y),at:Date.now()});
 state.buriedArtifacts=state.buriedArtifacts.slice(-40);
 if(!state.discoveries.includes(name))state.discoveries.push(name);
 mindWrite('I unearthed '+name.toLowerCase()+' while carefully digging in the soil.','discovery');
 memory('🏺 Haigen discovered a '+name.toLowerCase()+' buried beneath the woodland.');
 return name;
}
function diggingTasks(){return window.HaigenDiggingTasks({state,homeInside,trollStumpInside,seeded,validDigSpot,autoResetNav,autoPlan,dist,autoTravel,renderHotbar,playerMotion,startHaigenAction,recordDigPatch,findEinarPouch,terrainAt,soundEffect,notify,memory,diggingArtifactFind,think,save})}
function autoDiggingTick(dt,job,finish){return diggingTasks().autoDiggingTick(dt,job,finish)}
function digGround(tool,autonomous=false){return diggingTasks().digGround(tool,autonomous)}
// First catch-and-release interaction, preserving the existing frog lifecycle.
// Later challenge modes can consume the same actions and stable frog IDs.
function haigenUseNet(){
 if(!state.tools.net){notify('🦋 Craft a catching net first.');return false}
 if(state.carriedFrogId>=0){
  const frog=frogs[state.carriedFrogId];
  if(!frog){state.carriedFrogId=-1;save();return false}
  const desired={x:state.x+(playerMotion.dir==='left'?-52:52),y:state.y+12};
  // A frog must return to appropriate wet ground, not be dropped in a desert.
  const pos=frogReturnPoint(frog,desired.x,desired.y);
  if(Math.hypot(pos.x-state.x,pos.y-state.y)>150){
   notify('🐸 Take your little passenger back near a safe pond or marsh to release it.');return false;
  }
  frog.x=pos.x;frog.y=pos.y;frog.fromX=pos.x;frog.fromY=pos.y;
  frog.toX=pos.x;frog.toY=pos.y;frog.hopUntil=0;frog.hopAt=time+1400;frog.safeUntil=time+5500;
  state.carriedFrogId=-1;state.frogsReleased++;
  startHaigenAction('release',850);
  notify('🐸 Released gently back into its habitat!');save();return true;
 }
 // Choose the nearest target, with a short no-recapture period for frogs.
 const targets=[
  ...frogs.filter(f=>(!f.safeUntil||time>=f.safeUntil)&&Math.hypot(state.x-f.x,state.y-f.y)<110)
   .map(f=>({kind:'frog',creature:f,d:dist(state,f)})),
  ...woodlandCritters.filter(c=>c.kind==='butterfly'&&!(c.hiddenUntil&&time<c.hiddenUntil)&&Math.hypot(c.x-state.x,c.y-state.y)<100)
   .map(c=>({kind:'butterfly',creature:c,d:dist(state,c)}))
 ].sort((a,b)=>a.d-b.d);
 const target=targets[0];
 if(target?.kind==='frog'){
  state.carriedFrogId=target.creature.id;
  startHaigenAction('catch',950);
  notify('🐸 Gently scooped up a frog. Return to the pond and use the net to release it.');save();return true;
 }
 if(target?.kind==='butterfly'){
  target.creature.hiddenUntil=time+20000;state.butterfliesCaught++;
  startHaigenAction('net',850);
  notify('🦋 Caught a butterfly! It will flutter free again shortly.');save();return true;
 }
 startHaigenAction('net',650);
 notify('🦋 Sweep the net near a butterfly or frog, or return a carried frog to the water.');return false;
}
function fishableWaterAt(x,y){
 return inPond(x,y)||mountainRiverDistance(x,y)<0||easternRiverDepth(x,y)<0||fenWater(x,y)>.72||islandDepth(x,y)<0;
}
function nearFishableWater(x,y){
 // A shoreline requires dry ground under Haigen and nearby water.
 // Keep the lake, mountain river, eastern river, fen and open sea distinct.
 if(fishableWaterAt(x,y))return false;
 for(let a=0;a<24;a++){
  const theta=a*Math.PI/12,px=x+Math.cos(theta)*64,py=y+Math.sin(theta)*64;
  if(fishableWaterAt(px,py))return true;
 }
 return false;
}
function haigenUseRod(){
 if(!state.fishingRod){notify('🎣 Craft a fishing rod at the boat landing.');return false}
 if(!nearFishableWater(state.x,state.y)){
  notify('🎣 Stand near accessible water to cast your line.');return false;
 }
 if(!state.castAt){
  state.castAt=Date.now();
  state.biteAt=state.castAt+5500+Math.floor(Math.random()*4000);
  state.biteNotified=false;
  startHaigenAction('cast',1050);
  notify('🎣 Cast! Watch the float for a bite.');save();return true;
 }
 if(Date.now()<state.biteAt){
  startHaigenAction('reel',650);
  notify('🎣 No bite just yet. Give it a moment.');return false;
 }
 const qty=Math.random()<.25?2:1;
 state.fish+=qty;state.castAt=0;state.biteAt=0;state.biteNotified=false;
 startHaigenAction('land',1400);
 notify('🐟 Haigen landed '+qty+' fish!');save();return true;
}
function useTool(){if(controlledSibling==='inca')return;if(state.equipped==='hammer'&&workshopPlan().hammer){repairWorkshop();return;}if(state.skiffAtSea||collapseRemaining>0)return;if(state.autonomy)setAutonomy(false);if(window.__krakkle&&window.__krakkle.strike())return;if(window.__swampBosses&&window.__swampBosses.strike())return;if(window.__thrummaw&&window.__thrummaw.useTool&&window.__thrummaw.useTool())return;if(window.__gloamAddon&&window.__gloamAddon.useTool())return;if(state.equipped==='net'){haigenUseNet();return}if(state.equipped==='rod'){haigenUseRod();return}if(hitWildlife()){if(state.equipped!=='hands')startToolSwing(state.equipped);return}if(state.equipped!=='hands'&&state.tools[state.equipped])startToolSwing(state.equipped);if(state.equipped==='pickaxe'&&state.tools.pickaxe){const rock=objects.filter(o=>o.type==='rock'&&!state.removed.includes(o.id)&&!campsiteProtected(o)&&dist(o,state)<130).sort((a,b)=>dist(a,state)-dist(b,state))[0];if(rock){breakBoulder(rock);return}digGround('pickaxe');return}if(state.equipped==='shovel'&&state.tools.shovel){digGround('shovel');return}if(state.equipped==='axe'&&state.tools.axe){const tree=objects.filter(o=>o.type==='tree'&&!campsiteProtected(o)&&!state.removed.includes(o.id)&&near(o,145)).sort((a,b)=>dist(a,state)-dist(b,state))[0];if(tree){soundEffect('chop',tree);const hits=(state.treeHits[tree.id]||0)+1;state.treeHits[tree.id]=hits;if(hits>=3){harvest(tree);mindEvent('gather','tree');delete state.treeHits[tree.id];if(tree.id===runeGuardianId)memory('ᚠ Haigen cleared the guardian tree and uncovered the ancient rune stone!');const base=Date.now()+'-'+tree.id;for(const [i,kind] of ['log','log','twig','leaves'].entries())state.fallen.push({id:base+'-'+i,x:clamp(tree.x+(i-1.5)*23,WORLD_MIN+50,WORLD-50),y:clamp(tree.y+20+(i%2)*25,WORLD_MIN+50,WORLD-50),kind});notify('🌲 TIMBER! Collect logs, twigs and leaves with X.')}else notify('🪓 Chop! '+hits+'/3 hits.');save()}else{soundEffect('swing');notify('🪓 Swing! Move closer to a tree.')}}else if(state.equipped==='torch'&&state.tools.torch){soundEffect('swing');notify('🔦 Haigen raises his torch.')}else notify('✋ Equip a tool using LB/RB or the hotbar.')}let gamepadXHeld=false,gamepadRTHeld=false;let gamepadStartHeld=false,gamepadBHeld=false;
let menuAHeld=false, menuDirection=0, menuRepeatAt=0, menuChoice=null;
let viewSince=null, viewOpened=false;
const menuOpen=()=>$('overlay').classList.contains('open');
function focusChoice(choice){
 if(menuChoice===choice)return;
 menuChoice?.classList.remove('pad-choice');
 menuChoice=choice;
 if(choice){
  choice.classList.add('pad-choice');
  choice.scrollIntoView({block:'nearest'});
 }
}
function navigateMenu(p,now,confirm){
 const choices=Array.from($('modalBody').querySelectorAll('button:not(:disabled)')).filter(b=>b.getClientRects().length);
 if(!choices.length){focusChoice(null);return}
 const direction=p.buttons[12]?.pressed||p.axes[1]<-.55?-1:p.buttons[13]?.pressed||p.axes[1]>.55?1:0;
 if(!choices.includes(menuChoice))focusChoice(choices[0]);
 if(direction&&(direction!==menuDirection||now>=menuRepeatAt)){
  focusChoice(choices[clamp(choices.indexOf(menuChoice)+direction,0,choices.length-1)]);
  menuRepeatAt=now+(direction===menuDirection?150:380);
 }
 menuDirection=direction;
 if(confirm)menuChoice.click();
}
function regionDestinations(){
 return [{id:'ember',name:'The Ember Mountains',x:6800,y:2600},{id:'woodland',name:'Haigen’s Woodlands',x:1500,y:1500},...expandedRegions.map(r=>({id:r.id,name:r.name,x:r.x+r.w*.5,y:r.y+r.h*.5}))];
}
function travelToPoint(point){
 state.autonomy=false;state.resting=false;
 leaveSkiffBehind();cam.x=state.x=point.x;cam.y=state.y=point.y;
 close();notify('Arrived at '+point.name);
}
function markPlaytestSpot(){
 const region=expandedRegion(state.x,state.y)?.name||'Ancient Woodland';
 state.playtestMarker={name:region,build:GAME_BUILD,x:state.x,y:state.y};
 save();notify('Marker saved · '+region+' · '+Math.round(state.x)+', '+Math.round(state.y));
}
function playtestMenu(){
 const m=state.playtestMarker;
 const valid=m&&Number.isFinite(m.x)&&Number.isFinite(m.y);
 open('<h2>Playtest</h2><button class="btn" id="returnMarker" '+(valid?'':'disabled')+'>Return to last marker</button><p id="markerDetails"></p><button class="btn" id="jumpRegion">Jump to region</button>');
 $('markerDetails').textContent=valid?m.name+' · V'+m.build+' · '+Math.round(m.x)+', '+Math.round(m.y):'Tap View while exploring to save a marker.';
 $('returnMarker').onclick=()=>travelToPoint(m);
 $('jumpRegion').onclick=()=>{
  open('<h2>Jump to region</h2>');
  for(const point of regionDestinations()){
   const button=document.createElement('button');button.className='btn';button.textContent=point.name;
   button.onclick=()=>travelToPoint(point);$('modalBody').appendChild(button);
  }
 };
}
function menuController(){
 const p=navigator.getGamepads&&Array.from(navigator.getGamepads()||[]).find(p=>p&&p.connected);
 if(!p){viewSince=null;viewOpened=false;gamepadStartHeld=gamepadBHeld=menuAHeld=false;menuDirection=0;focusChoice(null);return}
 const now=performance.now(),pressed=i=>!!p.buttons[i]?.pressed;
 const start=pressed(9),back=pressed(1),accept=pressed(0),view=pressed(8);
 if(start&&!gamepadStartHeld){if(menuOpen())close();else showMap()}
 else if(back&&!gamepadBHeld&&menuOpen())close();
 else if(menuOpen()){
  navigateMenu(p,now,accept&&!menuAHeld);
  const y=p.axes[3]||0;
  if($('worldMap')&&Math.abs(y)>.35&&now-mapZoomLast>90){changeMapZoom(-y*.28);mapZoomLast=now}
 }else{
  focusChoice(null);menuDirection=0;
  if(view){
   if(viewSince===null)viewSince=now;
   if(!viewOpened&&now-viewSince>=550){viewOpened=true;playtestMenu()}
  }else if(viewSince!==null&&!viewOpened)markPlaytestSpot();
 }
 if(!view){viewSince=null;viewOpened=false}
 gamepadStartHeld=start;gamepadBHeld=back;menuAHeld=accept;
}
function checkActions(){const p=navigator.getGamepads&&Array.from(navigator.getGamepads()||[]).find(p=>p&&p.connected);const x=!!(p&&p.buttons&&p.buttons[2]&&p.buttons[2].pressed),rt=!!(p&&p.buttons&&p.buttons[7]&&(p.buttons[7].pressed||p.buttons[7].value>.55));if(x&&!gamepadXHeld){if(controlledSibling!=='inca'&&state.autonomy)setAutonomy(false);interact()}if(rt&&!gamepadRTHeld)useTool();gamepadXHeld=x;gamepadRTHeld=rt}function call(){for(let c of companions){c.target={x:clamp(state.x+rand(-60,60),WORLD_MIN+60,WORLD-60),y:clamp(state.y+rand(-60,60),WORLD_MIN+60,WORLD-60)};c.mode='called';c.t=7000}notify('📣 You called Dylan and Skölli! Skölli may take his time...')}let mapZoom=1,mapBase=null;function showMap(){mapZoom=1;open('<h2>🗺️ Haigen’s World</h2><p class="small">Choose whether Haigen travels with the camera. Pinch to zoom. Press B to exit.</p><div style="display:flex;gap:10px;align-items:center;justify-content:space-between;margin:10px 0"><button class="btn" id="mapCloseBtn" type="button">✕ Close map (B)</button><div><button class="btn" id="mapZoomOut" type="button">−</button> <span id="mapZoomLabel">1.0×</span> <button class="btn" id="mapZoomIn" type="button">+</button></div></div><label style="display:flex;align-items:center;gap:10px;margin:10px 0;padding:8px 10px;border:1px solid #a98c62;border-radius:8px"><input id="mapBringHaigen" type="checkbox" style="width:20px;height:20px;accent-color:#cda76c"> <span>⚔️ Bring Haigen with me (teleport)</span></label><canvas id="worldMap" width="560" height="560" style="width:100%;height:auto;aspect-ratio:1;background:#93b47b;border:2px solid #e8d4a1;border-radius:12px"></canvas><p class="small">🏕️ First Clearing · 🐟 Lake · ᚠ Rune stone · ⛰️ Highlands · 🌳 Grove · 🌿 Marsh</p><p class="small">Default: camera only. Tick Bring Haigen to move him safely too. Tap Haigen’s marker to return to him.</p>');$('mapCloseBtn').onclick=close;const canvas=$('worldMap'),g=canvas.getContext('2d'),sc=canvas.width/WORLD_SPAN;const mini=islandOverview();g.drawImage(mini,0,0,560,560);g.save();g.translate(-WORLD_MIN*sc,-WORLD_MIN*sc);
for(const r of expandedRegions){g.fillStyle='#35483f';g.font='bold 9px system-ui';g.textAlign='center';g.fillText(r.name,(r.x+r.w*.5)*sc,(r.y+r.h*.5)*sc);g.textAlign='left'}for(const l of landmarks){g.beginPath();g.ellipse(l.x*sc,l.y*sc,(l.kind==='highlands'?620:510)*sc,(l.kind==='highlands'?400:360)*sc,0,0,Math.PI*2);g.fillStyle=l.kind==='highlands'?'#85928a':l.kind==='marsh'?'#6a9b87':'#51865b';g.fill()}g.beginPath();for(let i=0;i<=96;i++){const a=i*Math.PI*2/96,rad=lakeRadius(a),x=(pond.x+Math.cos(a)*pond.rx*rad)*sc,y=(pond.y+Math.sin(a)*pond.ry*rad)*sc;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fillStyle='#448caa';g.fill();
g.save();g.lineCap='round';g.lineJoin='round';g.beginPath();mountainRiverPoints.forEach((p,i)=>i?g.lineTo(p.x*sc,p.y*sc):g.moveTo(p.x*sc,p.y*sc));g.strokeStyle='#3f9fba';g.lineWidth=Math.max(2,110*sc);g.stroke();g.restore();for(const o of objects){if(o.type!=='tree'||o.x>4200||o.y>4200||islandDepth(o.x,o.y)<25||state.removed.includes(o.id))continue;g.fillStyle='#4d8051';g.fillRect(o.x*sc,o.y*sc,2,2)}for(const [p,label,color] of [[cottage,'CAMP','#f9e6a0'],[ruins,'RUNE','#e5c6f7'],[landmarks[0],'HIGHLANDS','#e7e4d4'],[state.story.oldStreamQuestRetired?null:storyStep().place,'QUEST','#f9bd64']]){if(!p)continue;g.fillStyle=color;g.beginPath();g.arc(p.x*sc,p.y*sc,4,0,Math.PI*2);g.fill();g.font='bold 10px system-ui';g.fillText(label,p.x*sc+7,p.y*sc-6)}for(const l of landmarks.slice(1)){g.fillStyle='#f4eed3';g.font='bold 10px system-ui';g.fillText(l.name,l.x*sc+6,l.y*sc-6)}for(const b of state.structures){g.fillStyle=b.kind==='campfire'?'#efaa5a':'#fff0bc';g.fillRect(b.x*sc-2,b.y*sc-2,4,4)}for(const bridge of easternBridges){const bx=easternRiverX(bridge.y)*sc,by=bridge.y*sc;g.fillStyle='#dfb678';g.fillRect(bx-7,by-2,14,4)}if(state.skiffBerth){
 const dock=skiffLanding(state.skiffBerth);
 if(dock){g.fillStyle='#172e39';g.fillRect(dock.x*sc-3,dock.y*sc-3,6,6);g.font='bold 9px system-ui';g.fillText('SKIFF',dock.x*sc+5,dock.y*sc-2)}
}g.restore();mapBase=document.createElement('canvas');mapBase.width=560;mapBase.height=560;mapBase.getContext('2d').drawImage(canvas,0,0);canvas.style.touchAction='none';const pointers=new Map();let pinch=0;canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});});canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(pointers.size===2){const q=[...pointers.values()],d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);if(pinch)changeMapZoom((d/pinch-1)*mapZoom);pinch=d;}});canvas.addEventListener('pointerup',e=>{const p=pointers.get(e.pointerId),single=pointers.size===1;pointers.delete(e.pointerId);pinch=0;if(!single||!p||Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>12)return;const rect=canvas.getBoundingClientRect(),u=clamp((e.clientX-rect.left)/rect.width,0,1),v=clamp((e.clientY-rect.top)/rect.height,0,1),size=560/mapZoom,sc=560/WORLD_SPAN,cx=clamp((state.x-WORLD_MIN)*sc-size/2,0,560-size),cy=clamp((state.y-WORLD_MIN)*sc-size/2,0,560-size);const hx=((state.x-WORLD_MIN)*sc-cx)*560/size,hy=((state.y-WORLD_MIN)*sc-cy)*560/size;if(Math.hypot(u*560-hx,v*560-hy)<22){cam.x=state.x;cam.y=state.y;cameraDetached=false;close();notify('🧭 Camera following Haigen.');return;}const tx=clamp(WORLD_MIN+(cx+u*size)/sc,WORLD_MIN,WORLD),ty=clamp(WORLD_MIN+(cy+v*size)/sc,WORLD_MIN,WORLD);if($('mapBringHaigen').checked){const spot=worldEditorFindSafeHaigenSpot(tx,ty);if(!spot){notify('⚠️ No safe landing spot here. Choose clearer ground.');return;}leaveSkiffBehind();state.x=spot.x;state.y=spot.y;state.resting=false;autoDestination=null;autoPause=1000;cam.x=spot.x;cam.y=spot.y;cameraDetached=false;save();close();notify('⚔️ Haigen travelled with you to safe ground.');return;}cam.x=tx;cam.y=ty;cameraDetached=true;cameraLastPanAt=performance.now();close();notify('🗺️ Camera moved. Haigen keeps exploring.');});canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);pinch=0;});$('mapZoomIn').onclick=()=>changeMapZoom(.5);$('mapZoomOut').onclick=()=>changeMapZoom(-.5);drawMapZoom()}$('regionsQuickBtn').onclick=showMap;
setInterval(()=>{const map=$('worldMap');if(map&&mapBase&&map.getClientRects().length&&$('overlay')?.classList.contains('open'))drawMapZoom()},220);
function changeMapZoom(delta){if(!mapBase||!$('worldMap'))return;mapZoom=clamp(mapZoom+delta,1,6);drawMapZoom()}function drawMapZoom(){const c=$('worldMap');if(!c||!mapBase)return;const g=c.getContext('2d'),size=560/mapZoom,sc=560/WORLD_SPAN,cx=clamp((state.x-WORLD_MIN)*sc-size/2,0,560-size),cy=clamp((state.y-WORLD_MIN)*sc-size/2,0,560-size);g.clearRect(0,0,560,560);g.imageSmoothingEnabled=true;g.drawImage(mapBase,cx,cy,size,size,0,0,560,560);const px=((state.x-WORLD_MIN)*sc-cx)*560/size,py=((state.y-WORLD_MIN)*sc-cy)*560/size,pulse=2+Math.sin(Date.now()*.006)*1.5;g.fillStyle='#ffe46e';g.strokeStyle='#1d302b';g.lineWidth=2;g.beginPath();g.arc(px,py,6+pulse,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#fff5d7';g.font='bold 12px system-ui';g.fillText('HAIGEN',Math.min(490,px+12),Math.max(15,py-9));$('mapZoomLabel').textContent=mapZoom.toFixed(1)+'×'}function safeText(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function mood(){if(state.health<35)return 'hurt';if(state.energy<25)return 'sleepy';if(state.hunger<25)return 'hungry';if(state.fun<25)return 'bored';if(state.health>75&&state.energy>55&&state.hunger>45&&state.fun>55)return 'happy';return 'thoughtful'}
function hairstyleMenu(){const styles=[['waves','🌾 Soft waves'],['curls','🌀 Bouncy curls'],['short','✂️ Short & tousled'],['wild','🌪️ Wild bedhead']];open('<h2>💇 Haigen\'s hair</h2><p>Pick a style. It stays until you choose another.</p>'+styles.map(([id,name])=>'<div class="item"><b>'+name+'</b><button class="btn" data-hair="'+id+'">'+(state.hairStyle===id?'Wearing ✓':'Choose')+'</button></div>').join(''));document.querySelectorAll('[data-hair]').forEach(b=>b.onclick=()=>{state.hairStyle=b.dataset.hair;save();hairstyleMenu()})}
// V112 Backpack preview: real inventory, no enforced capacity until progression rules are agreed.
// V134 · Development tools only. Does NOT unlock story stages or defeat Gloamjaw.
const devStock=[
 ['wood','🪵 Wood',14,14],['stone','🪨 Stone',40,20],['twigs','🌿 Twigs',40,20],
 ['leaves','🍃 Leaves',40,20],['berries','🍓 Berries',30,15],
 ['mushrooms','🍄 Mushrooms',20,10],['medicinalMushrooms','🩵 Medicinal fungi',12,6],
 ['eggs','🥚 Eggs',16,8],['vegetables','🥕 Vegetables',18,9],
 ['fish','🐟 Fish',12,6],['rawMeat','🥩 Meat',16,8],
 ['food','🍲 Meals',16,8],['potions','🌿 Healing salves',12,6],
 ['antidotes','🧪 Antidotes',12,6],['arrows','🏹 Arrows',240,120]
];
const devMinerals=['clay','flint','iron','copper','quartz','crystal'];
function devProvisionEquipment(){
 for(const kind of ['axe','torch','shovel','pickaxe','net'])state.tools[kind]=Math.max(1,Number(state.tools[kind])||0);
 state.fishingRod=true;
 for(const kind of ['bow','crossbow'])state.tools[kind]=3;
 state.arrows=Math.max(240,Number(state.arrows)||0);
 renderHotbar();save();
}
function devRefillStock(firstTime=false){
 for(const [kind,,target,increment] of devStock){
  const current=Math.max(0,Number(state[kind])||0),limit=kind==='wood'?woodCarryLimit:9999;
  state[kind]=Math.min(limit,firstTime?Math.max(current,target):Math.min(9999,current+increment));
 }
 for(const mineral of devMinerals)state.minerals[mineral]=Math.max(Number(state.minerals[mineral])||0,firstTime?8:(Number(state.minerals[mineral])||0)+8);
 for(const herb of flowerKinds.map(f=>f.name))state.herbs[herb]=Math.max(Number(state.herbs[herb])||0,firstTime?6:(Number(state.herbs[herb])||0)+6);
 save();
}
function devKit(){
 const safe=typeof safeText==='function'?safeText:(v=>String(v));
 const items=devStock.map(([kind,label,,qty])=>'<div class="item"><span>'+label+' <b>× '+Math.max(0,Math.floor(Number(state[kind])||0))+'</b></span><button class="btn" data-dev-item="'+kind+'">+'+qty+'</button></div>').join('');
 const minerals=devMinerals.map(k=>'<div class="item"><span>'+safe(k)+' × '+Math.max(0,Number(state.minerals[k])||0)+'</span><button class="btn" data-dev-mineral="'+k+'">+8</button></div>').join('');
 const gear=toolSlots.map(t=>'<button class="btn" style="margin:3px;min-width:102px" data-dev-equip="'+t.id+'">'+safe(t.name)+(state.equipped===t.id?' ✓':'')+'</button>').join('');
 open('<h2>🧰 DEV KIT · World Builder</h2><p class="small">Development sandbox: every weapon and item is available immediately. Boss testing can be reset without changing the quest or your saved world.</p>'+
 '<p><b>Access:</b> '+(state.devKitEnabled?'Enabled':'Disabled')+'</p>'+
 '<button class="btn" data-dev-action="toggle">'+(state.devKitEnabled?'Disable new developer grants':'Enable developer access')+'</button> '+
 '<button class="btn" data-dev-action="everything">Unlock all tools + refill items</button>'+ 
 '<button class="btn" data-dev-action="bigTrolls" aria-pressed="'+!!state.bigTrollMode+'">Big Troll Mode · '+(state.bigTrollMode?'On':'Off')+'</button>'+
 '<h3>🌿 Boss testing</h3><div class="item"><div><b>Gloamjaw</b><div class="small">Restore his 180 HP, clear the previous attack and reset his awareness. Reusable after every defeat.</div></div><button class="btn" data-dev-action="reviveGloamjaw">Revive Boss</button></div>'+
 '<h3>⚔️ Weapons & tools</h3><div style="display:flex;flex-wrap:wrap;gap:4px">'+gear+'</div>'+
 '<p class="small">Bow and crossbow are upgraded to level 3. No boss defeat is required while developing.</p>'+
 '<h3>🎒 Add inventory items</h3>'+items+'<h3>⛏️ Minerals</h3>'+minerals+
 '<button class="btn" data-dev-action="herbs">+6 of each herb</button> '+
 '<button class="btn" data-dev-action="heal">Restore Haigen’s health, hunger and energy</button>'+
 '<p class="small">The existing story, quest, companions and saves are preserved. Turn off grants when testing normal progression.</p>');
 const body=$('modalBody');
 body.querySelectorAll('[data-dev-equip]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.devEquip;
  if(!state.devKitEnabled){notify('Enable the DEV KIT to unlock equipment.');return}
  devProvisionEquipment();equipTool(id);devKit();
 });
 body.querySelectorAll('[data-dev-item]').forEach(btn=>btn.onclick=()=>{
  if(!state.devKitEnabled)return;
  const entry=devStock.find(item=>item[0]===btn.dataset.devItem);if(!entry)return;
  const field=entry[0],limit=field==='wood'?woodCarryLimit:9999;
  state[field]=Math.min(limit,Math.max(0,Number(state[field])||0)+entry[3]);save();devKit();
 });
 body.querySelectorAll('[data-dev-mineral]').forEach(btn=>btn.onclick=()=>{
  if(!state.devKitEnabled)return;
  const mineral=btn.dataset.devMineral;if(!devMinerals.includes(mineral))return;
  state.minerals[mineral]=(Number(state.minerals[mineral])||0)+8;save();devKit();
 });
 body.querySelectorAll('[data-dev-action]').forEach(btn=>btn.onclick=()=>{
  const action=btn.dataset.devAction;
  if(action==='toggle'){
   state.devKitEnabled=!state.devKitEnabled;setCameraZoom(cameraZoom);
   if(state.devKitEnabled)devProvisionEquipment();
  }else if(action==='bigTrolls'){state.bigTrollMode=!state.bigTrollMode;}
  else if(!state.devKitEnabled)return;
  else if(action==='everything'){devProvisionEquipment();devRefillStock();}
  else if(action==='reviveGloamjaw'){
   if(!window.__gloamAddon?.revive?.()){notify('🌿 Gloamjaw is not ready yet.');return}
  }
  else if(action==='herbs'){for(const f of flowerKinds)state.herbs[f.name]=(Number(state.herbs[f.name])||0)+6;}
  else if(action==='heal'){state.health=100;state.energy=100;state.hunger=100;state.poisonMs=0;state.resting=false;}
  save();devKit();
 });
}
function devInitialAccess(){
 if(!state.devKitEnabled)return;
 devProvisionEquipment();
 if(!state.devKitWelcomeGranted){
  state.devKitWelcomeGranted=true;devRefillStock(true);
 }
}
window.__haigenDeveloper=()=>({
 active:state.devKitEnabled,
 tools:Object.fromEntries(toolSlots.map(t=>[t.id,t.id==='rod'?state.fishingRod:(t.id==='hands'||state.tools[t.id]>0)])),
 inventory:Object.fromEntries(devStock.map(([k])=>[k,Number(state[k])||0])),
 goal:haigenMind.lastGoal
});
// Norse travelling smith: a working, save-backed trading foundation near the homestead.
// Village placement and dedicated forge artwork follow the map collision audit.
const vikingForgeStock=[
 {id:'seax',name:'Iron seax',cost:25,wood:0,stone:0,detail:'A practical iron knife'},
 {id:'axe',name:'Bearded axe',cost:55,wood:2,stone:0,detail:'A forged axe with a wooden haft'},
 {id:'shield',name:'Round shield',cost:45,wood:4,stone:0,detail:'A timber shield with an iron boss'},
 {id:'spear',name:'Iron-tipped spear',cost:35,wood:3,stone:0,detail:'A long ash-wood shaft'},
 {id:'sword',name:'Iron sword',cost:140,wood:1,stone:0,detail:'A costly warrior weapon'},
 {id:'cloak',name:'Wool cloak',cost:30,wood:0,stone:0,detail:'A warm woven travelling cloak'},
 {id:'boots',name:'Leather shoes',cost:20,wood:0,stone:0,detail:'Practical stitched footwear'}
];
const vikingTradeGoods=[
 {id:'berries',name:'Basket of berries',field:'berries',qty:8,pay:3},
 {id:'mushrooms',name:'Dried mushrooms',field:'mushrooms',qty:5,pay:4},
 {id:'fish',name:'Fresh fish',field:'fish',qty:3,pay:6},
 {id:'wood',name:'Timber bundle',field:'wood',qty:5,pay:5},
 {id:'stone',name:'Building stone',field:'stone',qty:6,pay:3}
];
function vikingForge(){
 if(Math.hypot(state.x-cottage.x,state.y-cottage.y)>450){notify('Visit the travelling smith near your homestead to trade.');return}
 const kit=state.vikingKit??={};
 const purse=Math.max(0,Math.floor(Number(atelier.purse)||0));
 const rows=vikingForgeStock.map(g=>{
  const owned=!!kit[g.id],afford=purse>=g.cost&&(Number(state.wood)||0)>=g.wood;
  return '<div class="item"><span><b>'+safeText(g.name)+'</b><br><small>'+safeText(g.detail)+'</small><br><small>'+g.cost+' gold'+(g.wood?' + '+g.wood+' wood':'')+'</small></span><button class="btn" data-forge="'+g.id+'" '+(owned||!afford?'disabled':'')+'>'+(owned?'Owned':'Buy')+'</button></div>';
 }).join('');
 const equipped=state.vikingEquipped??={};
 const ownedRows=vikingForgeStock.filter(g=>kit[g.id]).map(g=>'<div class="item"><span>'+safeText(g.name)+'</span><button class="btn" data-equip="'+g.id+'">'+(equipped[g.id]?'Unequip':'Equip')+'</button></div>').join('');
 const trade=vikingTradeGoods.map(g=>{
  const have=Math.max(0,Math.floor(Number(state[g.field])||0));
  return '<div class="item"><span>'+safeText(g.name)+' <small>('+have+' owned)</small><br><small>'+g.qty+' for '+g.pay+' gold</small></span><button class="btn" data-sell="'+g.id+'" '+(have<g.qty?'disabled':'')+'>Sell</button></div>';
 }).join('');
 open('<h2>⚒️ Norse travelling smith</h2><p>Woodland homestead trade post. Permanent village and forge artwork are still to come.</p><p><b>Coin purse:</b> '+purse+' gold · <b>Wood:</b> '+Math.max(0,Math.floor(Number(state.wood)||0))+'</p><h3>Forged wares and clothing</h3>'+rows+'<h3>My equipment</h3>'+(ownedRows||'<p>No purchases yet.</p>')+'<h3>Sell gathered goods</h3>'+trade);
 $('modalBody').querySelectorAll('[data-forge]').forEach(b=>b.onclick=()=>{
  const g=vikingForgeStock.find(x=>x.id===b.dataset.forge);
  if(!g||kit[g.id]||!Number.isFinite(atelier.purse)||atelier.purse<g.cost||(Number(state.wood)||0)<g.wood)return;
  atelier.purse-=g.cost;state.wood-=g.wood;kit[g.id]=true;
  mindWrite('I traded with the Norse smith for '+g.name+'.','memory');
  save();vikingForge();
 });
 $('modalBody').querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{
  const g=vikingForgeStock.find(x=>x.id===b.dataset.equip);
  if(!g||!kit[g.id])return;
  if(g.id!=='cloak'&&g.id!=='boots'&&g.id!=='shield'){
   for(const weapon of ['seax','axe','spear','sword'])equipped[weapon]=false;
  }
  equipped[g.id]=!equipped[g.id];save();vikingForge();
 });
 $('modalBody').querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{
  const g=vikingTradeGoods.find(x=>x.id===b.dataset.sell);
  if(!g||(Number(state[g.field])||0)<g.qty)return;
  state[g.field]-=g.qty;atelier.purse=Math.max(0,Math.floor(Number(atelier.purse)||0))+g.pay;
  mindWrite('I traded '+g.name+' for '+g.pay+' coins at the woodland smith.','memory');
  save();vikingForge();
 });
}

function haigenWardrobe(){
 const level=Math.max(1,Math.min(4,Math.floor(Number(state.clothingLevel)||1)));
 const names=['Woodland basics','Clothing level 2','Clothing level 3','Clothing level 4'];
 open('<h2>Haigen’s wardrobe</h2><p class="small">Preview clothing levels freely while artwork is being tested. Regional gear and equipped tool animations may temporarily override the selected outfit.</p>'+names.map((name,i)=>'<div class="item"><span>'+name+'</span><button class="btn" data-wardrobe-level="'+(i+1)+'" '+(level===i+1?'disabled':'')+'>'+(level===i+1?'Selected':'Wear')+'</button></div>').join('')+'<button class="btn" id="wardrobeBack">Back to backpack</button>');
 document.querySelectorAll('[data-wardrobe-level]').forEach(b=>b.onclick=()=>{state.clothingLevel=Number(b.dataset.wardrobeLevel);save();close();notify('Clothing level '+state.clothingLevel+' selected.');});
 $('wardrobeBack').onclick=backpack;
}
function backpack(){
 const n=v=>Math.max(0,Math.floor(Number(v)||0));
 const groups=[
  {title:'🍓 Food & forage',items:[
   ['🍲 Prepared meals',state.food],['🍓 Berries',state.berries],['🥕 Vegetables',state.vegetables],
   ['🥚 Eggs',state.eggs],['🐟 Fish',state.fish],['🥩 Raw meat',state.rawMeat],
   ['🍄 Mushrooms',state.mushrooms],['🩵 Medicinal fungi',state.medicinalMushrooms]
  ]},
  {title:'🪵 Materials',items:[
   ['🪵 Carried wood',state.wood],['🪨 Stone',state.stone],...(state.skiffLashing?[['🌿 Reed lashing',1]]:[]),
   ['🌿 Twigs',state.twigs],['🍃 Leaves',state.leaves]
  ].concat(Object.entries(state.minerals||{}).map(([name,count])=>['🪨 '+name,count]))},
  {title:'🏺 Unearthed artefacts',items:Object.entries((state.buriedArtifacts||[]).reduce((counts,a)=>{
   counts[a.name]=(counts[a.name]||0)+1;return counts;
  },{})).map(([name,count])=>['🏺 '+name,count])},
  {title:'🌿 Medicine & herbs',items:[
   ['🌿 Healing salves',state.potions],['🧪 Antidotes',state.antidotes]
  ].concat(Object.entries(state.herbs||{}).map(([name,count])=>['🌸 '+name,count]))},
  {title:'🧰 Equipment',items:[
   ['🪓 Axes',state.tools?.axe],['🔦 Torches',state.tools?.torch],
   ['🥄 Shovels',state.tools?.shovel],['⛏️ Pickaxes',state.tools?.pickaxe],['🦋 Nets',state.tools?.net],['🎣 Fishing rods',state.fishingRod?1:0],['🏹 Bows · level',state.tools?.bow],['⚙️ Crossbows · level',state.tools?.crossbow],['🏹 Arrows',state.arrows],...vikingForgeStock.filter(g=>state.vikingKit?.[g.id]).map(g=>['⚔️ '+g.name+(state.vikingEquipped?.[g.id]?' (equipped)':''),1])
  ]}
 ];
 const contents=groups.map(group=>{
  const items=group.items.filter(([,quantity])=>n(quantity)>0);
  const lines=items.length?items.map(([label,quantity])=>'<div class="item"><span>'+safeText(label)+'</span><b>× '+n(quantity)+'</b></div>').join(''):'<p class="small">Nothing collected yet.</p>';
  return '<h3>'+group.title+'</h3>'+lines;
 }).join('');
 const store=state.woodStorageTier?'<p class="small">📦 Wood shed (not carried): '+n(state.woodStored)+' / '+n(woodStoreLimit())+'</p>':'';
 open('<h2>🎒 Haigen’s Backpack</h2><p>Coin purse · '+atelier.purse+' gold</p><p class="small">Everything he is carrying, grouped by type. Backpack space limits and upgrades are not active yet, so existing saves keep their resources.</p>'+store+contents);
 if(state.mothCharm){
  const button=document.createElement('button');button.className='btn';button.textContent='Cast mothlight · 1 mana ('+(state.mana||0)+' available)';
  button.disabled=!(state.mana>=1)||state.mothlightMs>0;
  button.onclick=()=>{if(!(state.mana>=1)||state.mothlightMs>0)return;state.mana--;state.mothlightMs=60000;close();notify('Your mothlight charm shines for one minute.')};
  $('modalBody').append(button);
 }
 const wardrobeButton=document.createElement('button');wardrobeButton.className='btn';wardrobeButton.textContent='👕 Wardrobe · clothing level '+(state.clothingLevel||1);wardrobeButton.onclick=haigenWardrobe;$('modalBody').append(wardrobeButton);
 const forgeButton=document.createElement('button');forgeButton.className='btn';forgeButton.textContent='⚒️ Visit Norse smith (near homestead)';forgeButton.disabled=Math.hypot(state.x-cottage.x,state.y-cottage.y)>450;forgeButton.onclick=vikingForge;$('modalBody').append(forgeButton);
}

function haigenNorseCodex(){
 const entries=norseLore.map(e=>'<div class="item"><div><b>'+safeText(e.topic)+'</b><p>'+safeText(e.fact)+'</p></div></div>').join('');
 open('<h2>ᚠ Haigen’s Norse lorebook</h2><p>Myth, sagas and Viking-age history. Stories are not presented as proven historical events.</p>'+entries);
}
function haigenNotes(){
 const icons={thought:'💭 Thought',idea:'🔧 Idea',plan:'🗺️ Plan',memory:'📖 Memory',discovery:'🌍 Discovery',mystery:'✨ Mystery',growth:'🌱 Growth',reflection:'🔍 Reflection'};
 const entries=haigenMind.notes.length?haigenMind.notes.map(n=>'<div class="item"><div><b>'+safeText(icons[n.type]||'💭 Thought')+' · Day '+n.day+'</b><p>'+safeText(n.text)+'</p></div></div>').join(''):'<p>Haigen is still exploring. His notes will appear as he notices things.</p>';
 const legacy=state.requests.length?'<details><summary>Older messages (preserved)</summary>'+state.requests.slice(-12).map(q=>'<p>✉️ '+safeText(q.text)+'</p>').join('')+'</details>':'';
 open('<h2>🧠 Haigen’s Notebook</h2><p>His own simulated memories, observations and development ideas.</p><p><b>Curiosity</b> '+Math.round(haigenMind.curiosity)+' · <b>Courage</b> '+Math.round(haigenMind.courage)+' · <b>Trust</b> '+Math.round(haigenMind.trust)+'</p><p><b>Personality:</b> '+safeText(mindTemperament())+' · <b>Mood:</b> '+safeText(mindMood())+'</p><p><b>Patience:</b> '+Math.round(haigenMind.patience)+' · <b>Kindness:</b> '+Math.round(haigenMind.kindness)+'</p><p><b>Learned from:</b> '+haigenMind.habits.injury+' injuries · '+haigenMind.habits.rescues+' rescues · '+haigenMind.habits.craft+' builds · '+haigenMind.habits.companionship+' friendly moments</p><p><b>Favourite activity:</b> '+safeText(mindFavourite()||'Still exploring')+'</p><p><b>Completed jobs:</b> '+state.autoSteps+'</p><p><b>Next idea:</b> '+safeText(autoJobLabel||haigenMind.lastGoal||mindWish()[1])+'</p><p><b>Explored:</b> '+safeText(haigenMind.visited.map(k=>expandedRegions.find(r=>r.id===k)?.name||'Haigen’s Woodlands').join(', ')||'Still looking around')+'</p><h3>🏡 My building project</h3><p>'+safeText(lifeProjectSummary())+'</p><p class="small">Completed: '+safeText(state.lifeProjectsDone.map(k=>lifeBlueprints[k]?.name).filter(Boolean).join(', ')||'No finished projects yet')+'</p><h3>What experience taught me</h3>'+haigenMind.experiences.slice(0,5).map(e=>'<p class="small">Day '+e.day+': '+safeText(e.text)+'</p>').join('')+'<h3>My notes to the builders</h3>'+entries+legacy);
 const loreButton=document.createElement('button');loreButton.className='btn';loreButton.textContent='ᚠ Read Norse lorebook';loreButton.onclick=haigenNorseCodex;$('modalBody').append(loreButton);
}
function open(html){$('modalBody').innerHTML=html;$('overlay').classList.add('open');silenceWorldToast()}function close(){$('overlay').classList.remove('open');save()}// Job 207: display-only Boatwright milestones, derived from existing progress.
function boatwrightJournal(){
 const wood=Math.max(0,Number(state.wood)||0),raft=!!state.raftBuilt,skiff=state.skiffBerth==='saltwick'||state.skiffBerth==='island',lashing=!!state.skiffLashing;
 return '<h3>ᛟ Nordic Boatwright · Voyage milestones</h3>'+
  '<p><b>Tier I · Timber Lake Raft:</b> '+(raft?'✓ Built · Great Lake crossing':'Gather '+Math.max(0,8-wood)+' more wood ('+Math.min(8,wood)+'/8) · build at the Great Lake landing or homestead jetty')+'</p>'+
  '<p><b>Tier II · Saltwick Rowing Skiff:</b> '+(skiff?'✓ Built · '+(state.skiffAtSea?'underway · row toward Saltwick or Riverwatch Lighthouse to land':state.skiffBerth==='island'?'moored at Riverwatch Lighthouse · return to Saltwick boathouse to recall it':'moored at Saltwick · use Collect to board at the southeast slipway marked SKIFF on your map'):wood>=8&&lashing?'Materials ready · build at Saltwick boathouse': 'Wood '+Math.min(8,wood)+'/8'+(wood<8?' · gather '+(8-wood)+' more carried wood':'')+' · swamp reed lashing '+(lashing?'ready':'needed · use Collect beside reeds in the Forgotten Swamps')+' · build at Saltwick boathouse')+'</p>'+
  '<p><b>Tier III · Ocean Longship:</b> Locked · future distant-island materials (not yet craftable)</p>';
}
function journal(){open(`<h2>📖 The Discovery Journal</h2>${chapterJournalBlurb()}<p>Every woodland adventure becomes part of your story.</p><p><b>🐇 Dylan friendship:</b> ${state.friends.heri}/100<br><b>🦊 Skölli friendship:</b> ${state.friends.skolli}/100</p><h3>Region: ${expandedRegion(state.x,state.y)?.name||'Haigen’s Woodlands'}</h3><p>Explore the new roads to discover six surrounding landscapes.</p>${boatwrightJournal()}<h3>Haigen's thoughts and plans</h3><p>${autoThought()}</p><p><b>Mode:</b> ${state.autonomy?'Haigen is adventuring independently':'You are in control'}</p>${trollHabitats.some(t=>state.discoveries.includes(t.name))?'<h3>Troll sightings</h3><p>'+trollHabitats.filter(t=>state.discoveries.includes(t.name)).map(t=>t.name).join(' · ')+'</p>':''}<h3>Botanical discoveries</h3><p>${state.discoveries.filter(n=>flowerKinds.some(f=>f.name===n)).map(n=>{const f=flowerKinds.find(x=>x.name===n);return f.icon+' '+n+' ('+(state.herbs[n]||0)+') · '+f.use}).join('<br>')||'Explore the woods and collect flowers with X!'}</p><h3>My diary</h3><p>Haigen writes automatically as he discovers and wonders. Open 🐦‍⬛ Raven Post for his letters.</p><p>Mood: ${mood()} · Fun: ${Math.ceil(state.fun)}/100 · Activity: ${Math.ceil(state.activity)}/100</p><textarea id="diaryText" maxlength="800" rows="3" style="width:100%;box-sizing:border-box" placeholder="Today I felt..."></textarea><button class="btn" id="diarySave">📖 Add diary entry</button>${state.diaryEntries.slice(-100).reverse().map(e=>`<p>📝 ${safeText(e.text)}</p>`).join('')}<h3>Memories</h3>${state.memories.map(m=>`<p style="border-bottom:1px solid #ffffff33;padding-bottom:9px">${safeText(m)}</p>`).join('')}`);$('diarySave').onclick=()=>{const v=$('diaryText').value.trim();if(!v)return;state.diaryEntries.push({text:v.slice(0,800),at:Date.now(),mood:mood()});save();journal()}}const recipes=[{kind:'vegetableMeal',name:'🥕 Garden vegetable stew',wood:0,stone:0,vegetables:3,desc:'Cook your vegetable harvest into a filling meal'},{kind:'meatMeal',name:'🍖 Campfire roast',wood:0,stone:0,rawMeat:1,desc:'Cook collected meat into a hearty meal'},{kind:'antidote',name:'🧪 Woodland antidote',wood:0,stone:0,medicinalMushrooms:1,herbs:1,desc:'Combine one blue medicinal mushroom and a flower to cure poison'},{kind:'eggMeal',name:'🍳 Fried eggs',wood:0,stone:0,eggs:2,desc:'Turn two eggs into one hearty meal'},{kind:'fishMeal',name:'🐟 Grilled fish',wood:0,stone:0,fish:1,desc:'Cook a fresh fish caught from the jetty'},{kind:'salve',name:'🌿 Woodland salve',wood:0,stone:0,herbs:2,mushrooms:1,desc:'A healing remedy made from wildflowers and mushrooms'},{kind:'tea',name:'🍵 Forest tea',wood:0,stone:0,herbs:1,berries:2,desc:'A restorative woodland brew'},{kind:'mushroomMeal',name:'🍄 Mushroom stew',wood:0,stone:0,mushrooms:3,desc:'A nourishing meal from gathered fungi'},{kind:'shovel',name:'🥄 Digging shovel',wood:4,stone:0,twigs:2,desc:'Dig soft earth for clay, flint and buried finds'},{kind:'pickaxe',name:'⛏️ Rough flint pickaxe',wood:5,stone:0,twigs:3,desc:'Break large boulders into small stone pieces you can collect'},{kind:'axe',name:'🪓 Stone axe',wood:2,stone:2,desc:'Collect twice as much wood'},{kind:'torch',name:'🔦 Torch',wood:2,stone:1,desc:'A useful tool for future dark adventures'},{kind:'net',name:'🦋 Catch-and-release net',wood:2,stone:0,twigs:3,leaves:2,desc:'Catch butterflies and carry a frog back to its pond before releasing it'},{kind:'meal',name:'🍲 Berry meal',wood:0,stone:0,berries:3,desc:'Prepare food from gathered berries'},{kind:'campfire',name:'🔥 Stone-ring campfire',wood:2,stone:2,twigs:2,desc:'Build a fire circle in the First Clearing'},{kind:'shelter',name:'🏕️ Leaf-and-log lean-to',wood:6,stone:0,twigs:2,leaves:3,desc:'Your first home: a woodland shelter of timber, twigs and leaves'}];recipes.push(...campStages.slice(1));function availableRecipes(){return recipes.map((r,i)=>({r,i})).filter(({r})=>!campStages.some(t=>t.kind===r.kind)||campStages[state.campTier]?.kind===r.kind)}
function recipeCard({r,i},attr){return `<div class="item"><div><b>${r.name}</b><div class="small">${r.desc}<br>🪵 ${r.wood} · 🪨 ${r.stone} · 🌿 ${r.twigs||0} · 🍃 ${r.leaves||0}${r.berries?' · 🍓 '+r.berries:''}${r.mushrooms?' · 🍄 '+r.mushrooms:''}${r.herbs?' · 🌼 '+r.herbs:''}${r.eggs?' · 🥚 '+r.eggs:''}${r.fish?' · 🐟 '+r.fish:''}${r.rawMeat?' · 🥩 '+r.rawMeat:''}${r.vegetables?' · 🥕 '+r.vegetables:''}${r.medicinalMushrooms?' · 🩵 '+r.medicinalMushrooms:''}</div></div><button class="btn" data-${attr}="${i}">Build</button></div>`}
function campBuild(){const choices=availableRecipes().filter(({r})=>campStages.some(t=>t.kind===r.kind)||r.kind==='campfire');open(`<h2>🏕️ Upgrade First Clearing</h2><p><b>Earned home: Level ${state.campTier} of 5</b> · Viewing Level ${housePreviewTier||state.campTier}</p><div class="item"><div><b>🏡 House artwork preview</b><div class="small">Switch between all five designs without losing upgrades or materials.</div></div><button class="btn" id="housePrev">◀</button><button class="btn" id="houseNext">▶</button><button class="btn" id="houseEarned">Earned</button></div><p>${state.campTier>=5?'All home upgrades completed.':'Each upgrade advances to the next level once, provided you have the materials.'}</p><p class="small">You have 🪵 ${state.wood} carried · 📦 ${state.woodStored} stored · 🪨 ${state.stone} stone · 🌿 ${state.twigs} twigs · 🍃 ${state.leaves} leaves</p>${choices.map(v=>recipeCard(v,'camp-recipe')).join('')}<p class="small">Press B to return to the woodland.</p>`);document.querySelectorAll('[data-camp-recipe]').forEach(b=>b.onclick=()=>build(+b.dataset.campRecipe));$('housePrev').onclick=()=>{housePreviewTier=Math.max(1,(housePreviewTier||state.campTier)-1);campBuild()};$('houseNext').onclick=()=>{housePreviewTier=Math.min(5,(housePreviewTier||state.campTier)+1);campBuild()};$('houseEarned').onclick=()=>{housePreviewTier=0;campBuild()}}
const craftCategories=[
 {id:'tools',title:'🪓 Weapons & Tools',subtitle:'Equipment for gathering, mining and exploring',kinds:['axe','torch','shovel','pickaxe','net']},
 {id:'building',title:'🏕️ Buildings & Upgrades',subtitle:'Improve your campsite as you progress',kinds:['shelter','hut','lodge','manor','castle','campfire']},
 {id:'remedies',title:'🌿 Remedies & Food',subtitle:'Prepare useful meals and woodland remedies',kinds:['antidote','salve','tea','mushroomMeal','meal','eggMeal','fishMeal','meatMeal','vegetableMeal']}
];
function craft(category){if(!category){open(`<h2>🔨 Crafting & Building</h2><p>Choose what you'd like to make.</p>${craftCategories.map(c=>`<div class="item"><div><b>${c.title}</b><div class="small">${c.subtitle}</div></div><button class="btn" data-category="${c.id}">Open</button></div>`).join('')}<p class="small">New building plans appear as Haigen upgrades his camp.</p>`);document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>craft(b.dataset.category));return}
const selected=craftCategories.find(c=>c.id===category);if(!selected){craft();return}
if(category==='building'){campBuild();return}
const choices=availableRecipes().filter(({r})=>selected.kinds.includes(r.kind));
open(`<h2>${selected.title}</h2><p>${selected.subtitle}</p><button class="btn" id="craftBack" type="button">← All categories</button>${choices.map(v=>recipeCard(v,'recipe')).join('')||'<p>Nothing available yet.</p>'}<p class="small">🪵 ${state.wood} carried · 📦 ${state.woodStored} stored · 🪨 ${state.stone} stone · 🌿 ${state.twigs} twigs · 🍃 ${state.leaves} leaves</p>${category==='tools'?'<p class="small">Your crafted tools appear in the hotbar.</p>':''}${category==='remedies'?'<p class="small">🍓 '+state.berries+' berries · 🍄 '+state.mushrooms+' edible mushrooms · 🩵 '+state.medicinalMushrooms+' medicinal · 🥩 '+state.rawMeat+' raw meat · 🧪 '+state.antidotes+' antidotes</p>':''}<p class="small">Press B to return to the woodland.</p>`);
document.getElementById('craftBack').onclick=()=>craft();document.querySelectorAll('[data-recipe]').forEach(b=>b.onclick=()=>build(+b.dataset.recipe))}
function build(i){return window.HaigenConstructionTasks.build({recipes,campsiteFire,interactFishRoast,close,dist,state,cottage,notify,campStages,availableCampWood,firstFire,clamp,rand,WORLD_MIN,WORLD,placementAllowed,spendCampWood,save,startHaigenAction,equipTool,mindEvent,memory,set previewTier(v){housePreviewTier=v}},i)}
function help(){open(`<h2>🌲 Welcome to Haigen's World</h2><p><b>Your adventure:</b> Explore the woodland, collect materials, build structures, discover secrets and befriend Dylan and Skölli.</p><p>🎮 <b>Move:</b> Drag the on-screen joystick, use an Xbox controller's left stick or D-pad, or use WASD / arrow keys.<br>✨ <b>Interact:</b> Stand near a tree, rock, bush, friend or landmark and tap Interact.<br>🍓 <b>Friends:</b> Collect berries and give them to your companions.<br>🔨 <b>Build:</b> Craft a campfire, garden or shelter.<br>📖 <b>Journal:</b> Remember your adventures.</p><p><b>First quest:</b> Clear the campsite debris piles, then chop trees, gather supplies and build a lean-to shelter. Then build a stone-ring campfire!</p><p class="small">Version 0.4 • Offline-friendly after loading • Progress stored in this browser, not synced between devices.</p><button class="btn" id="resetBtn">Reset saved world</button>`);$('resetBtn').onclick=()=>{if(confirm('Start a new world? This deletes your local progress.')){localStorage.removeItem('wandererV127PreviewSave');location.reload()}}}function joyMove(e){const rect=$('joy').getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;let x=(e.clientX-cx)/43,y=(e.clientY-cy)/43,m=Math.hypot(x,y);joy={x:x/Math.max(1,m),y:y/Math.max(1,m)};$('stick').style.transform=`translate(${joy.x*32}px,${joy.y*32}px)`}const j=$('joy');j.addEventListener('pointerdown',e=>{e.preventDefault();j.setPointerCapture(e.pointerId);joyMove(e)});j.addEventListener('pointermove',e=>{if(j.hasPointerCapture(e.pointerId)){e.preventDefault();joyMove(e)}});j.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});function release(){joy={x:0,y:0};$('stick').style.transform='translate(0,0)'}j.addEventListener('pointerup',release);j.addEventListener('pointercancel',release);function typingInField(target){return !!target&&(!!target.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(String(target.tagName||'').toUpperCase()))}
addEventListener('keydown',e=>{
 if(typingInField(e.target))return;
 keys[e.key]=true;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
 if(e.key===' '&&!e.repeat&&!$('overlay').classList.contains('open'))interact();
 if(e.key==='Escape'&&$('overlay').classList.contains('open'))close();
 if(e.key.toLowerCase()==='m'&&!e.repeat){if($('overlay').classList.contains('open'))close();else showMap()}
});
addEventListener('keyup',e=>{if(!typingInField(e.target))keys[e.key]=false});$('interactBtn').onclick=interact;$('useBtn').onclick=useTool;$('callBtn').onclick=call;$('mapBtn').onclick=showMap;$('journalBtn').onclick=journal;$('storyBtn').onclick=storyJournal;$('modeBtn').onclick=()=>setAutonomy(!state.autonomy);$('packBtn').onclick=backpack;$('autoTouchBtn').addEventListener('pointerup',e=>{e.preventDefault();setAutonomy(!state.autonomy)});$('craftBtn').onclick=craft;$('devKitBtn').onclick=devKit;$('artBtn').onclick=toggleRebirthArt;$('helpBtn').onclick=help;// Touch-first HUD: invoke directly on pointerdown, suppress its synthetic click.
for(const [id,fn] of [['modeBtn',()=>setAutonomy(!state.autonomy)],['packBtn',backpack],['mapBtn',showMap],['journalBtn',journal],['storyBtn',storyJournal],['craftBtn',craft],['artBtn',toggleRebirthArt],['helpBtn',help]]){const el=$(id);let handled=0;el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){e.preventDefault();e.stopPropagation();handled=Date.now();const drawer=document.querySelector('.mobile-menu');if(drawer)drawer.open=false;fn()}},true);el.addEventListener('click',e=>{if(Date.now()-handled<800){e.preventDefault();e.stopImmediatePropagation()}},true)}$('closeBtn').onclick=close;$('overlay').addEventListener('click',e=>{if(e.target===$('overlay'))close()});// iPad camera: one finger pans, two fingers pinch to zoom; controls remain separate.
let overviewTerrain=null;
function islandOverview(){
 if(overviewTerrain)return overviewTerrain;
 const mini=document.createElement('canvas');mini.width=mini.height=280;const mg=mini.getContext('2d'),pixels=mg.createImageData(280,280);let i=0;
for(let y=0;y<280;y++)for(let x=0;x<280;x++){const rgb=islandTerrainRGB(WORLD_MIN+(x+.5)*WORLD_SPAN/280,WORLD_MIN+(y+.5)*WORLD_SPAN/280);pixels.data[i++]=rgb[0];pixels.data[i++]=rgb[1];pixels.data[i++]=rgb[2];pixels.data[i++]=255}
mg.putImageData(pixels,0,0);
 overviewTerrain=mini;
 return mini;
}
function drawWideCamera(zoom){
 ctx.fillStyle='#357e99';
 ctx.fillRect(cam.x-W/(2*zoom),cam.y-H/(2*zoom),W/zoom,H/zoom);
 ctx.drawImage(islandOverview(),WORLD_MIN,WORLD_MIN,WORLD_SPAN,WORLD_SPAN);drawEmberMountain();
 ctx.strokeStyle='#9a825b';ctx.lineWidth=Math.max(5,1/zoom);
 for(const route of roadRoutes){
  ctx.beginPath();
  route.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
  ctx.stroke();
 }
 ctx.beginPath();
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48,r=lakeRadius(a),x=pond.x+pond.rx*r*Math.cos(a),y=pond.y+pond.ry*r*Math.sin(a);
  if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
 }
 ctx.closePath();ctx.fillStyle='#448caa';ctx.fill();
 drawMountainRiver(0);
 ctx.font='bold '+(12/zoom)+'px system-ui';ctx.textAlign='center';ctx.lineWidth=3/zoom;ctx.strokeStyle='#26382c';
 for(const p of regionDestinations()){
  ctx.strokeText(p.name,p.x,p.y-12/zoom);ctx.fillStyle='#fff4dc';ctx.fillText(p.name,p.x,p.y-12/zoom);
 }
 ellipse(state.x,state.y,4/zoom,4/zoom,'#fff4dc');
 ellipse(state.x,state.y,2.5/zoom,2.5/zoom,'#ba472b');
}
// V426: bounded, reversible portrait framing for phones only. Zoom controls still apply on top.
function presentationPortraitFraming(){return H>W&&W<=520}
function baseCameraScale(){
 const base=clamp(Math.min(W/1024,H/768),.52,1)*(rbEnabled?1.18:1);
 return presentationPortraitFraming()?clamp(base*1.12,.52,1.42):base;
}
function setCameraZoom(value){
 if(trollStumpInside)return;
 // Bound visible world area on all gameplay zoom inputs; overview remains in the map.
 const minZoom=Math.min(1,Math.max(.75,Math.sqrt(W*H/2200000)/baseCameraScale()));
 cameraZoom=clamp(value,minZoom,2.4);
}
let cameraZoom=1;
function worldZoom(){return baseCameraScale()*cameraZoom}
// V318/V426: live coordinates retained for diagnostics; hidden during normal play.
const coordinateReadout=document.createElement('div');
coordinateReadout.id='coordinateReadout';
coordinateReadout.setAttribute('aria-label','Live world coordinates');
coordinateReadout.style.cssText='position:fixed;top:clamp(178px,24vh,215px);right:clamp(12px,3vw,34px);z-index:100;display:none;flex-direction:column;align-items:center;gap:2px;white-space:nowrap;background:#102a25ed;color:#ffe7a3;border:1px solid #bba66c;border-radius:9px;padding:5px 9px;font:600 11px monospace;box-shadow:0 2px 7px #0008;pointer-events:none';
document.body.appendChild(coordinateReadout);
let showCoordinateReadout=false;
try{showCoordinateReadout=localStorage.getItem('haigenShowCoords')==='1'||/[?&]coords=1(?:&|$)/.test(location.search)}catch(e){}
function applyCoordinateReadoutVisibility(){
 coordinateReadout.style.display=showCoordinateReadout?'flex':'none';
 coordinateReadout.hidden=!showCoordinateReadout;
 document.body.classList.toggle('haigen-diagnostics',showCoordinateReadout);
}
function setCoordinateReadoutVisible(on){
 showCoordinateReadout=!!on;
 try{localStorage.setItem('haigenShowCoords',showCoordinateReadout?'1':'0')}catch(e){}
 applyCoordinateReadoutVisibility();
 if(typeof refreshControllerIndicator==='function')refreshControllerIndicator();
}
window.__haigenCoordsVisible=()=>showCoordinateReadout;
window.__haigenSetCoordsVisible=setCoordinateReadoutVisible;
let lastCoordinateMarkup='';
function updateCoordinateReadout(){
 if(!showCoordinateReadout)return;
 const hx=Math.round(state.x),hy=Math.round(state.y),cx=Math.round(cam.x),cy=Math.round(cam.y);
 const markup='<span>HAIGEN '+hx+', '+hy+'</span><span style="color:#b9d9ca">VIEW '+cx+', '+cy+'</span>';
 if(markup===lastCoordinateMarkup)return;
 lastCoordinateMarkup=markup;coordinateReadout.innerHTML=markup;
 coordinateReadout.title='Haigen position and current camera centre (updates when you walk or pan)';
}
setInterval(updateCoordinateReadout,150);
updateCoordinateReadout();
applyCoordinateReadoutVisibility();
let cameraReleaseAt=-1e9;
let cameraDetached=false; // V346: temporary free camera returns to Haigen after inactivity.
let cameraLastPanAt=performance.now();
const CAMERA_IDLE_RETURN_MS=12000;
const cameraTouches=new Map();
let pinchDistance=0;
const gameCanvas=$('game');
gameCanvas.style.touchAction='none';
// V383: prevent iOS Safari rubber-band/pull-to-refresh from stealing world camera swipes.
// Only the game surface is blocked; menus and scrollable panels retain native scrolling.
gameCanvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
gameCanvas.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
// V194: tap selection, contextual delete, touch-and-hold dragging, natural panning.
const editorPointerPoint=e=>worldEditorScreenPoint(e);
const editorCancelHold=()=>{
 if(worldEditorHoldTimer!==null)clearTimeout(worldEditorHoldTimer);
 worldEditorHoldTimer=null;
};
const editorCanvasPan=(dx,dy)=>{
 const bounds=gameCanvas.getBoundingClientRect(),z=worldZoom();
 cam.x=clamp(cam.x-dx*W/bounds.width/z,WORLD_MIN,WORLD);
 cam.y=clamp(cam.y-dy*H/bounds.height/z,WORLD_MIN,WORLD);
 cameraDetached=true;cameraLastPanAt=performance.now();
};
let editorPinchDistance=0;
gameCanvas.addEventListener('pointerdown',e=>{
 if(!worldEditorActive||worldEditorMode==='pan')return;
 if(e.pointerType==='mouse'&&e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
 gameCanvas.setPointerCapture(e.pointerId);
 worldEditorTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(worldEditorTouches.size>1){
  editorCancelHold();worldEditorDrag=null;
  const p=[...worldEditorTouches.values()];
  editorPinchDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  return;
 }
 const p=editorPointerPoint(e),o=worldEditorPick(p.x,p.y);
 worldEditorSelected=o;
 const d={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,
  first:p,last:p,object:o,held:false,scrolled:false,changed:false,paintStarted:false,mode:worldEditorMode,
  offsetX:o?o.x-p.x:0,offsetY:o?o.y-p.y:0};
 worldEditorDrag=d;
 if(o){
  editorCancelHold();
  worldEditorHoldTimer=setTimeout(()=>{
   if(worldEditorActive&&worldEditorDrag===d&&!d.scrolled&&worldEditorTouches.size===1){
    d.held=true;worldEditorMinimised=true;worldEditorDrawPanel();
   }
  },330);
 }
 worldEditorDrawPanel();
},true);
gameCanvas.addEventListener('pointermove',e=>{
 if(!worldEditorActive||worldEditorMode==='pan'||!worldEditorTouches.has(e.pointerId))return;
 e.preventDefault();e.stopImmediatePropagation();
 const old=worldEditorTouches.get(e.pointerId);
 worldEditorTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(worldEditorTouches.size>1){
  editorCancelHold();
  const p=[...worldEditorTouches.values()];
  const distance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  if(editorPinchDistance>0)setCameraZoom(cameraZoom*distance/editorPinchDistance);
  editorPinchDistance=distance;
  return;
 }
 const d=worldEditorDrag;
 if(!d||d.pointerId!==e.pointerId)return;
 // In editor Select mode, tapping the home or a work plot opens its own menu.
 if(e.type==='pointerup'&&d.mode==='select'&&!d.changed&&!d.scrolled&&!d.paintStarted){
  const point=editorPointerPoint(e);
  if(tappedBuildable(point.x,point.y))return;
 }
 const dx=e.clientX-d.lastX,dy=e.clientY-d.lastY;
 d.lastX=e.clientX;d.lastY=e.clientY;
 const movement=Math.hypot(e.clientX-d.startX,e.clientY-d.startY),p=editorPointerPoint(e);
 if(d.object){
  if(d.held){
   if(!d.changed&&movement>2){worldEditorHistory();d.changed=true}
   if(d.changed){
    const nx=clamp(p.x+d.offsetX,WORLD_MIN+20,WORLD-20),ny=clamp(p.y+d.offsetY,WORLD_MIN+20,WORLD-20);
    if(worldEditorGroundKinds.has(d.object.type)||d.object.type==='lighthouse'||(islandDepth(nx,ny)>=70&&easternRiverDepth(nx,ny)>=80))worldEditorMove(d.object,nx,ny);
   }
  }else if(d.scrolled){
   editorCanvasPan(dx,dy);
  }else if(movement>14){
   editorCancelHold();d.scrolled=true;editorCanvasPan(dx,dy);
  }
 }else if(d.mode==='place'&&worldEditorGroundKinds.has(worldEditorKind)&&movement>12){
  if(!d.paintStarted){
   worldEditorHistory();d.paintStarted=true;
   worldEditorPlace(d.first.x,d.first.y,worldEditorKind);
  }
  if(Math.hypot(p.x-d.last.x,p.y-d.last.y)>42){
   worldEditorPlace(p.x,p.y,worldEditorKind);d.last=p;
  }
  d.changed=true;
 }else if(movement>11){
  d.scrolled=true;editorCanvasPan(dx,dy);
 }
},true);
const finishEditorPointer=e=>{
 if(!worldEditorActive||!worldEditorTouches.has(e.pointerId)||worldEditorMode==='pan')return;
 e.preventDefault();e.stopImmediatePropagation();
 worldEditorTouches.delete(e.pointerId);editorCancelHold();
 const d=worldEditorDrag;
 if(worldEditorTouches.size){worldEditorDrag=null;return}
 editorPinchDistance=0;worldEditorDrag=null;
 if(!d||d.pointerId!==e.pointerId)return;
 if(e.type!=='pointercancel'&&!d.object&&!d.scrolled&&!d.paintStarted&&d.mode==='place'){
  worldEditorHistory();
  const p=editorPointerPoint(e),o=worldEditorPlace(p.x,p.y,worldEditorKind);
  if(o){d.changed=true;worldEditorMode='place';worldEditorMinimised=false;}
 }
 if(d.changed)worldEditorRefresh();
 else worldEditorDrawPanel();
};
gameCanvas.addEventListener('pointerup',finishEditorPointer,true);
gameCanvas.addEventListener('pointercancel',finishEditorPointer,true);
gameCanvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 if(visitorRoom||trollStumpInside)return;
 cameraReleaseAt=-1e9;
 e.preventDefault();
 gameCanvas.setPointerCapture(e.pointerId);
 cameraTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(cameraTouches.size===2){const p=[...cameraTouches.values()];pinchDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
});
gameCanvas.addEventListener('pointermove',e=>{
 if(visitorRoom||trollStumpInside)return;
 const prev=cameraTouches.get(e.pointerId);if(!prev)return;
 if(e.cancelable)e.preventDefault();
 cameraTouches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const p=[...cameraTouches.values()];
 if(p.length===2){
  const distance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  if(pinchDistance>0)setCameraZoom(cameraZoom*distance/pinchDistance);
  pinchDistance=distance;
 }else if(p.length===1){
  const scale=worldZoom();
  if(Math.hypot(e.clientX-prev.x,e.clientY-prev.y)>0.5){cameraDetached=true;cameraLastPanAt=performance.now();}
  // Move the camera exactly with the drag, at the current zoom level.
  cam.x=clamp(cam.x-(e.clientX-prev.x)/scale,WORLD_MIN,WORLD);
  cam.y=clamp(cam.y-(e.clientY-prev.y)/scale,WORLD_MIN,WORLD);
 }
 e.preventDefault();
});
function stopCameraPointer(e){
 cameraTouches.delete(e.pointerId);pinchDistance=0;
 if(cameraTouches.size===0)cameraReleaseAt=performance.now();
}
gameCanvas.addEventListener('pointerup',stopCameraPointer);
// V224: shared building hit testing uses the same draw dimensions as the facade.
// Temporary camp editing controls. Remove this flag for the production game.
const CAMP_LEVEL_EDITOR=true;
function campLevelEditor(kind){
 const defs={home:['Longhouse','campTier',5],coop:['Chicken coop','coopTier',3],woodstore:['Wood storage','woodStorageTier',3],garden:['Kitchen garden','gardenTier',5]};
 const [name,key,max]=defs[kind],level=Number(state[key])||0;
 open('<h2>'+name+' · Developer editor</h2><p>Level '+level+' of '+max+'</p><p class="small">Instant changes, no material costs. Changes save automatically.</p><p><button class="btn" id="campDevUp" '+(level>=max?'disabled':'')+'>Upgrade to level '+Math.min(max,level+1)+'</button></p><p><button class="btn" id="campDevDown" '+(level<=1?'disabled':'')+'>Downgrade to level '+Math.max(1,level-1)+'</button></p><p><button class="btn" id="campDevNormal">Normal building menu</button></p>');
 const change=delta=>{const next=Math.max(1,Math.min(max,level+delta));if(next===level)return;state[key]=next;if(kind==='home')housePreviewTier=0;if(kind==='coop'&&!level){state.henCount=Math.max(2,state.henCount||0);state.lastEggAt=Date.now();syncChickens();}if(kind==='garden'&&!level){state.gardenReadyAt=Date.now()+gardenGrowthMs();for(const crop of gardenCrops)state.gardenCropReady[crop]=Date.now()+gardenCropGrowth(crop);}save();campLevelEditor(kind);};
 $('campDevUp').onclick=()=>change(1);$('campDevDown').onclick=()=>change(-1);$('campDevNormal').onclick=()=>kind==='home'?campBuild():kind==='garden'?homesteadMenu('garden'):homesteadMenu(kind);
}
function tapCampLevelEditor(x,y){
 if(!CAMP_LEVEL_EDITOR)return false;
 const t=displayedHouseTier(),w=[0,430,475,560,630,910][t],h=[0,403,436,462,501,683][t],hx=cottage.x+35,hy=cottage.y-10;
 const doorX=hx+([0,.41,.39,.51,.43,.43][t]-.5)*w;
 if(Math.abs(x-hx)<w*.46&&y>hy-h*.84&&y<hy+h*.08){if(state.campTier>=2&&Math.abs(x-doorX)<=w*.075&&y>=hy-h*.29&&y<=hy+18)return false;campLevelEditor('home');return true;}
 for(const [p,kind,rx,top,bottom] of [[gardenPlot,'garden',farmDimensions().w/2,farmDimensions().h/2,farmDimensions().h/2],[coopPlot,'coop',105,140,65],[woodPlot,'woodstore',115,155,65]])if(Math.abs(x-p.x)<rx&&y>p.y-top&&y<p.y+bottom){campLevelEditor(kind);return true;}
 return false;
}
function tappedBuildable(wx,wy){
 const hx=cottage.x+35,hy=cottage.y-10,t=state.campTier;
 const w=t>=5?375:t===4?322:t===3?260:225;
 const h=t>=5?246:t===4?215:t===3?185:158;
 if((t>0&&Math.abs(wx-hx)<=w*.52&&wy>=hy-h+10&&wy<=hy+34)||
    (t===0&&Math.hypot(wx-cottage.x,wy-cottage.y)<145)){
  if(state.autonomy)setAutonomy(false);
  campBuild();return true;
 }
 const p=homesteadPlots.find(p=>Math.hypot(wx-p.x,wy-p.y)<(p.kind==='garden'?125:95));
 if(p){if(state.autonomy)setAutonomy(false);homesteadMenu(p.kind);return true}
 const built=state.structures.find(o=>Math.hypot(wx-o.x,wy-o.y)<65&&['shelter','hut','lodge','manor','castle','campfire'].includes(o.kind));
 if(built){if(built.kind==='campfire'){if(dist(state,built)>112){notify('Move closer to the firepit.');return true}if(!fireLoaded(built)){if(!loadCampfire(built))notify('Need 3 wood in the wood store.')}else if(built.lit!==true)lightCampfire(built);else notify('The campfire is burning.');return true}if(state.autonomy)setAutonomy(false);if(campStages.some(t=>t.kind===built.kind))campBuild();else craft('building');return true}
 return false;
}
let autonomousHomeVisit=false;
function stepIntoHome(x,front){
 if(displayedHouseTier()===1){homeInside=false;homeFloor=0;autonomousHomeVisit=false;return;}
 autonomousHomeVisit=!!state.autonomy||cameraDetached||!!visitorRoom;
 if(autonomousHomeVisit)cameraDetached=true;
 homeInside=true;homeFloor=0;homeDoorOpen=1;
 state.x=x;state.y=front-20;homeStairCooldown=500;
 notify('🚪 Haigen opens the door and steps inside.');
}
let visitorRoom=null,visitorDoor=null,visitorInnerDoor=null,visitorBuilding=null;
function setVisitorDoorBounds(cx,cy,width,height){
 const scale=ctx.canvas.width/gameCanvas.getBoundingClientRect().width;
 const w=Math.max(54*scale,width),h=Math.max(44*scale,height);
 visitorDoor={x:cx-w/2,y:cy-h/2,w,h};
}
function visitTappedBuilding(x,y){
 const ship=landingSite();
 if(ship&&Math.abs(x-ship.x)<320&&y>=ship.y-180&&y<=ship.y+208){
  if(ship.restored){artGallery();return true}
  visitorRoom='ship';visitorDoor=null;visitorInnerDoor=null;return true;
 }
 const tier=displayedHouseTier();
 const width=[0,430,475,560,630,910][tier],height=[0,403,436,462,501,683][tier];
 const hx=cottage.x+35,hy=cottage.y-10;
 const house=(state.campTier>0||housePreviewTier>0)&&(caveContains(homeSilhouette(tier),(x-hx)/width+.5,(y-hy-15)/height+1)||(Math.abs(x-hx)<width*.46&&y>hy-height*.84&&y<hy+height*.08));
 if(house){
  const doorX=hx+([0,.41,.39,.51,.43,.43][tier]-.5)*width;
  const doorTap=tier>=2&&Math.abs(x-doorX)<=width*.075&&y>=hy-height*.29&&y<=hy+18;
  if(!doorTap){campBuild();return true;}
  visitorRoom='home';visitorDoor=null;visitorInnerDoor=null;return true;
 }
 const stump=abandonedTrollStump;
 const inStump=Math.abs(x-stump.x)<=stump.width*.56&&y>=stump.y-stump.height*.98&&y<=stump.y+32;
 const town=objects.find(o=>o.type.startsWith('hamlet-')&&Math.abs(x-o.x)<90&&y>=o.y-165&&y<=o.y+18);
 if(town){visitorRoom='saltwick';visitorBuilding=town;visitorDoor=null;visitorInnerDoor=null;return true}
 if(!house&&!inStump)return false;
 visitorRoom=house?'home':'stump';visitorDoor=null;visitorInnerDoor=null;
 return true;
}
const stumpTapCapture=new Map();
gameCanvas.addEventListener('pointerdown',e=>{
 if(controlledSibling==='inca'||e.isPrimary===false||visitorRoom||mountainInside||trollStumpInside||homeInside||worldEditorActive)return;
 const r=gameCanvas.getBoundingClientRect(),z=worldZoom();
 const x=cam.x+((e.clientX-r.left)*W/r.width-W/2)/z,y=cam.y+((e.clientY-r.top)*H/r.height-H/2)/z;
 for(const [kind,s] of [['stump',abandonedTrollStump],['cave',trollStumpHome]])if(Math.abs(x-s.x)<=s.width*.55&&y>=s.y-s.height&&y<=s.y+40){stumpTapCapture.set(e.pointerId,{x:e.clientX,y:e.clientY,kind});break}
},true);
gameCanvas.addEventListener('pointerup',e=>{
 const p=stumpTapCapture.get(e.pointerId);stumpTapCapture.delete(e.pointerId);
 if(!p||Math.hypot(e.clientX-p.x,e.clientY-p.y)>16||visitorRoom||worldEditorActive)return;
 if(p.kind==='cave')enterMountain();else{visitorRoom='stump';visitorDoor=null;visitorInnerDoor=null;}
 homesteadTap.delete(e.pointerId);
 // Capture-phase room entry consumes pointerup; clear camera gesture before propagation stops.
 cameraTouches.clear();pinchDistance=0;cameraReleaseAt=performance.now();
 if(gameCanvas.hasPointerCapture(e.pointerId))gameCanvas.releasePointerCapture(e.pointerId);
 e.preventDefault();e.stopImmediatePropagation();
},true);
gameCanvas.addEventListener('pointercancel',e=>stumpTapCapture.delete(e.pointerId),true);
const homesteadTap=new Map();
gameCanvas.addEventListener('pointerdown',e=>{
 const valid=e.isPrimary!==false&&e.button===0&&homesteadTap.size===0;
 for(const p of homesteadTap.values())p.valid=false;
 homesteadTap.set(e.pointerId,{x:e.clientX,y:e.clientY,valid});
});
gameCanvas.addEventListener('pointermove',e=>{
 const p=homesteadTap.get(e.pointerId);
 if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)p.valid=false;
});
gameCanvas.addEventListener('pointerup',e=>{
 const p=homesteadTap.get(e.pointerId);homesteadTap.delete(e.pointerId);
 if(!p?.valid||worldEditorActive||
    Math.hypot(e.clientX-p.x,e.clientY-p.y)>10||$('overlay').classList.contains('open'))return;
 const bounds=gameCanvas.getBoundingClientRect(),z=worldZoom();
 if(visitorRoom){
  const x=(e.clientX-bounds.left)*gameCanvas.width/bounds.width,y=(e.clientY-bounds.top)*gameCanvas.height/bounds.height;
  const d=visitorDoor;
  if(d&&x>=d.x&&x<=d.x+d.w&&y>=d.y&&y<=d.y+d.h){if(visitorRoom==='vault'){visitorRoom='stump';if(incaVisit)Object.assign(incaVisit,{x:.51,y:.28});}else if(incaVisit){finishIncaVisit();}else{visitorRoom=null}visitorDoor=null;visitorInnerDoor=null;return}
  if(visitorRoom==='ship'){
   const p=landingSite(),f=shipHearth(p);
   if(!f){finishIncaVisit();visitorRoom=null;artGallery();return}
   if(shipFireHit&&Math.hypot((x-shipFireHit.x)/shipFireHit.rx,(y-shipFireHit.y)/shipFireHit.ry)<1)useShipFire(f);
   return;
  }
  const inner=visitorInnerDoor;
  if(inner&&x>=inner.x&&x<=inner.x+inner.w&&y>=inner.y&&y<=inner.y+inner.h){visitorRoom=visitorRoom==='stump'?'vault':'stump';if(incaVisit)Object.assign(incaVisit,{x:.5,y:.83});visitorDoor=null;visitorInnerDoor=null}
  return;
 }
 if(collapseRemaining>0)return;
 // Haigen's private indoor state must not block the explorer's building taps.
 const wx=cam.x+((e.clientX-bounds.left)*W/bounds.width-W/2)/z;
 const wy=cam.y+((e.clientY-bounds.top)*H/bounds.height-H/2)/z;
 if(controlledSibling==='inca'){
  if(!incaVisit&&Math.hypot(wx-incaActor.x,wy-incaActor.y)<100)beginIncaVisit();
  return;
 }
 if(tapCampLevelEditor(wx,wy))return;
 if(visitTappedBuilding(wx,wy))return;
 if(Math.abs(wx-artCart.x)<=58&&wy>=artCart.y-128&&wy<=artCart.y+9){artGallery();return}
 tappedBuildable(wx,wy);
});
gameCanvas.addEventListener('pointercancel',e=>homesteadTap.delete(e.pointerId));

gameCanvas.addEventListener('pointercancel',stopCameraPointer);
gameCanvas.addEventListener('lostpointercapture',stopCameraPointer);
gameCanvas.addEventListener('wheel',e=>{e.preventDefault();setCameraZoom(cameraZoom*Math.exp(-e.deltaY*.001))},{passive:false});
let lastWorldError='';
function reportWorldError(error){
 const message=error&&error.message?error.message:String(error);
 if(message!==lastWorldError){console.error('Haigen world rendering error',error);lastWorldError=message;}
 const panel=$('worldError');
 if(panel){panel.style.display='block';panel.textContent='⚠️ The woodland could not render: '+message+'. Please send a screenshot of this message.';}
}
// V388: ten themed accessible interiors. Explorer enters by tapping the building;
// tap the bottom doorway to leave, without teleporting or interrupting Haigen.
function drawSaltwickInterior(){
 const o=visitorBuilding;if(!o)return;
 const kind=o.type.slice(7),w=ctx.canvas.width,h=ctx.canvas.height;
 const title={fisher:'Fisher’s Cottage',bakery:'Saltwick Bakery',inn:'The Sea Lantern Inn',netmaker:'Netmaker’s Workshop',cottage:'Seaside Cottage',market:'Saltwick Market',chandlery:'The Chandlery',harbourmaster:'Harbour Office',well:'Village Well',boathouse:'Boathouse'}[kind]||'Saltwick';
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#18272a';ctx.fillRect(0,0,w,h);
 const s=Math.min(w*.88,h*.80),x=(w-s)/2,y=(h-s)/2;
 const rect=(a,b,c,d,color)=>{ctx.fillStyle=color;ctx.fillRect(x+a*s,y+b*s,c*s,d*s)};
 const ellipse=(a,b,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x+a*s,y+b*s,rx*s,ry*s,0,0,Math.PI*2);ctx.fill()};
 rect(0,0,1,1,'#665039');rect(.035,.04,.93,.91,'#b89b71');
 for(let i=0;i<14;i++)rect(.035,.07+i*.062,.93,.005,i%2?'#977b59':'#c3a780');
 rect(.04,.04,.92,.09,'#4d392b');rect(.04,.04,.035,.92,'#503c30');rect(.925,.04,.035,.92,'#503c30');
 rect(.08,.14,.23,.16,'#345568');rect(.09,.15,.21,.13,'#8fc5cb');rect(.19,.14,.02,.16,'#e7d2a1');
 // Purpose-specific furnishings, working counters and stocked shelves.
 const desk=(a,b,ww=.30)=>{rect(a,b,ww,.10,'#503729');rect(a+.02,b-.04,ww-.04,.055,'#9c7048');rect(a+.025,b+.1,.035,.12,'#5e4030');rect(a+ww-.06,b+.1,.035,.12,'#5e4030')};
 const shelf=(a,b)=>{rect(a,b,.26,.04,'#5c3b2b');rect(a,b-.19,.025,.2,'#5c3b2b');rect(a+.235,b-.19,.025,.2,'#5c3b2b');for(let i=0;i<6;i++)rect(a+.03+i*.035,b-.14,.025,.12,['#6b8d77','#c4a266','#a56c53'][i%3])};
 shelf(.62,.25);desk(.35,.56,.31);
 if(kind==='bakery'){rect(.13,.43,.22,.25,'#a89a87');rect(.16,.46,.16,.16,'#44362d');for(let i=0;i<5;i++)ellipse(.38+i*.095,.54,.035,.022,'#d8a460')}
 else if(kind==='inn'){for(let i=0;i<3;i++){ellipse(.20+i*.29,.45,.09,.06,'#674b34');ellipse(.20+i*.29,.45,.065,.04,'#b68c59')}rect(.10,.72,.80,.07,'#5b3d2a')}
 else if(kind==='fisher'||kind==='netmaker'){for(let i=0;i<5;i++){ellipse(.18+i*.13,.44,.05,.022,'#819c9c');rect(.14+i*.13,.46,.075,.01,'#c7bd9b')}rect(.12,.71,.38,.055,'#6e7d6d')}
 else if(kind==='chandlery'){for(let i=0;i<5;i++){rect(.13+i*.13,.40,.08,.13,i%2?'#78919a':'#bca16c');rect(.15+i*.13,.35,.04,.05,'#e2c57d')}}
 else if(kind==='harbourmaster'){rect(.11,.36,.35,.24,'#d4c39c');for(let i=0;i<5;i++)rect(.13,.39+i*.035,.29,.006,'#7c9b9d');ellipse(.76,.57,.075,.075,'#617f8c')}
 else if(kind==='boathouse'){ellipse(.32,.50,.20,.10,'#71513b');ellipse(.32,.49,.15,.065,'#b89b69');rect(.56,.42,.28,.045,'#674a36');rect(.58,.48,.25,.04,'#876849')}
 else if(kind==='market'){for(let i=0;i<4;i++){rect(.13+i*.19,.42,.14,.13,'#765039');ellipse(.20+i*.19,.43,.06,.035,i%2?'#c17d4c':'#6f9559')}}
 else if(kind==='well'){ellipse(.5,.47,.18,.13,'#787f7a');ellipse(.5,.45,.13,.09,'#477f91')}
 else {rect(.12,.38,.24,.26,'#7a5b46');rect(.14,.40,.20,.19,'#e4d5b1');ellipse(.74,.48,.09,.06,'#728c62')}
 rect(.43,.88,.14,.12,'#493427');rect(.45,.89,.10,.11,'#c2a17a');
 ctx.fillStyle='#f1d8a7';ctx.textAlign='center';ctx.font='bold '+Math.max(15,Math.round(s*.035))+'px Georgia';ctx.fillText(title,w/2,Math.max(26,y-13));
 ctx.font=Math.max(12,Math.round(s*.023))+'px Georgia';ctx.fillText(kind==='boathouse'?'Stand outside the boathouse and use Collect to build a skiff.':'Tap the doorway to leave · Haigen continues exploring',w/2,Math.min(h-8,y+s+24));
 drawIncaVisit(x,y,s,s);setVisitorDoorBounds(x+s*.5,y+s*.94,s*.19,s*.13);
 ctx.restore();
}
// V233: separate indoor scene, independent of the exterior camera and house size.
// Level 5 artwork-space furniture footprints and foreground masks.
const longhouseObjects=[
 {box:[.42,.56,.58,.70],mask:[.415,.40,.585,.705]},
 {box:[.73,.60,.91,.73],mask:[.705,.51,.925,.74]},
 {box:[.055,.68,.23,.76],mask:[.045,.60,.25,.77]},
 {box:[.105,.43,.27,.59],mask:[.10,.37,.27,.61]},
 {box:[.73,.43,.82,.52],mask:[.73,.20,.82,.53]}
];
const tier3Objects=[
 {box:[.43,.58,.59,.72],mask:[.42,.40,.60,.73]},
 {box:[.13,.36,.30,.53],mask:[.12,.18,.31,.54]},
 {box:[.72,.63,.89,.80],mask:[.70,.53,.90,.81]},
 {box:[.06,.48,.14,.62],mask:[.05,.34,.15,.63]},
 {box:[.77,.40,.92,.49],mask:[.76,.25,.93,.50]}
];
const tier4Objects=[
 {box:[.43,.57,.59,.72],mask:[.42,.39,.60,.73]},
 {box:[.12,.36,.29,.53],mask:[.11,.19,.30,.54]},
 {box:[.72,.61,.89,.78],mask:[.70,.49,.90,.79]},
 {box:[.16,.59,.23,.66],mask:[.15,.49,.24,.67]},
 {box:[.30,.76,.36,.82],mask:[.29,.65,.37,.83]},
 {box:[.64,.76,.70,.82],mask:[.63,.65,.71,.83]},
 {box:[.76,.40,.91,.49],mask:[.75,.23,.92,.50]},
 {box:[.06,.45,.13,.58],mask:[.05,.30,.14,.59]}
];
function secondBedBlocked(tier,u,v){
 if(!state.forgottenLanding?.restored)return false;
 const bed=homeBedLayout[tier],art=approvedHomes.interior[tier];
 if(!bed||!art?.naturalWidth)return false;
 const x=u*420,y=v*420*art.naturalHeight/art.naturalWidth;
 return x>bed.x+bed.dx+3&&x<bed.x+bed.dx+bed.w-3&&y>bed.y+bed.dy+bed.h*.3&&y<bed.y+bed.dy+bed.h;
}
function tier4Blocked(u,v){
 if(secondBedBlocked(4,u,v))return true;
 return u<.09||u>.91||v<.43||v>(Math.abs(u-.5)<.07?.92:.81)||tier4Objects.some(({box:[l,t,r,b]})=>u>l&&u<r&&v>t&&v<b);
}
function tier3Blocked(u,v){
 if(secondBedBlocked(3,u,v))return true;
 return u<.10||u>.90||v<.43||v>(Math.abs(u-.5)<.07?.92:.81)||tier3Objects.some(({box:[l,t,r,b]})=>u>l&&u<r&&v>t&&v<b);
}
function longhouseBlocked(u,v){
 if(secondBedBlocked(5,u,v))return true;
 if(u<.07||u>.93||v<.53||v>(Math.abs(u-.5)<.065?.91:.79))return true;
 return longhouseObjects.some(({box:[l,t,r,b]})=>u>l&&u<r&&v>t&&v<b);
}
function drawHomeInteriorScene(visiting=false){
 if(displayedHouseTier()===1)return;
 if(!visiting&&!homeInside)return;
 const floor=0;
 const tier=displayedHouseTier();
 const art=approvedHomes.interior[tier];
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 // Canvas dimensions are physical pixels; draw directly in those coordinates.
 const cw=ctx.canvas.width,ch=ctx.canvas.height;
 ctx.fillStyle='#151d19';ctx.fillRect(0,0,cw,ch);
 const ratio=floor===0&&art?.naturalWidth?art.naturalWidth/art.naturalHeight:1;
 const size=Math.min(cw*.99,ch*.94*ratio),roomHeight=size/ratio,left=(cw-size)/2,top=(ch-roomHeight)/2;
 if(art&&art.complete&&art.naturalWidth){
  // V347: crop away the decorative rectangular frame baked into the interior artwork.
  const mx=art.naturalWidth*.075,my=art.naturalHeight*.075; // Restore original top/left room edges; border removal needs asymmetric masking.
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(art,left,top,size,roomHeight);
 }else{ctx.fillStyle='#6d5239';ctx.fillRect(left,top,size,size)}
 if(state.forgottenLanding?.restored&&art?.naturalWidth)drawSecondBed(art,tier,left,top,size,roomHeight);
 const hx=cottage.x+35,hy=cottage.y-10;
 const widths=[0,430,475,560,630,910],heights=[0,403,436,462,501,683];
 const halfWidth=(widths[tier]||330)*.43,back=hy-(heights[tier]||310)*.78,front=hy+13;
 const roomX=(state.x-(hx-halfWidth))/(halfWidth*2),roomY=(state.y-back)/(front-back);
 const px=left+size*(.06+roomX*.88),py=top+roomHeight*(.07+roomY*.88);
 if(!visiting||(homeInside&&homeFloor===0)){ctx.save();ctx.translate(px,py);const actorScale=floor===0?roomHeight/520:size/520;ctx.scale(actorScale,actorScale);
 if(state.resting&&homeInside&&tier>=2){ctx.restore();ctx.save();ctx.translate(left+size*(tier===5?.18:tier===2?.26:.22),top+roomHeight*(tier===5?.49:tier===2?.38:.36));ctx.scale(actorScale*.75,actorScale*.75);drawSleepingHaigen(0,0);}else if(state.resting&&homeInside)drawSleepingHaigen(0,0);else character(0,0,'boy');ctx.restore();
 if(tier>=3&&art?.naturalWidth&&!state.resting){
  const u=.06+roomX*.88,v=.07+roomY*.88;
  for(const {box,mask:[l,t,r,b]} of (tier===3?tier3Objects:tier===4?tier4Objects:longhouseObjects)){
   if(v>=box[3]||u<l-.06||u>r+.06)continue;
   ctx.drawImage(art,l*art.naturalWidth,t*art.naturalHeight,(r-l)*art.naturalWidth,(b-t)*art.naturalHeight,left+l*size,top+t*roomHeight,(r-l)*size,(b-t)*roomHeight);
  }
 }
 }
 ctx.font='bold '+Math.max(15,Math.round(cw/36))+'px Georgia';
 ctx.fillStyle='#f3d9a1';ctx.textAlign='center';
 ctx.fillText((state.forgottenLanding?.restored?'HAIGEN & INCA’S HOME':'HAIGEN’S HOME')+' · LEVEL '+tier+(floor?' · UPSTAIRS':''),cw/2,Math.max(22,top-18));
 ctx.font=Math.max(12,Math.round(cw/52))+'px Georgia';
 if(visiting){drawIncaVisit(left,top,size,roomHeight);setVisitorDoorBounds(left+size*.5,top+roomHeight*.94,size*.21,roomHeight*.16);ctx.restore();return}
 ctx.fillText('Walk to the bottom doorway to leave',cw/2,top+roomHeight+28);
 ctx.restore();
}
// Controller connection diagnostics: visible when a pad is connected or diagnostics mode is on.
const controllerIndicator=document.createElement('button');
controllerIndicator.type='button';
controllerIndicator.id='controllerIndicator';
controllerIndicator.setAttribute('aria-label','Controller connection status');
controllerIndicator.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:9999;padding:5px 9px;border:1px solid #b6a67d;border-radius:9px;background:#102e28e8;color:#fff4d2;font:12px system-ui;pointer-events:auto;max-width:75vw';
controllerIndicator.textContent='🎮 Checking controller…';
document.body.appendChild(controllerIndicator);
function refreshControllerIndicator(){
 let pads=[];
 try{pads=navigator.getGamepads?Array.from(navigator.getGamepads()||[]):[]}catch(e){}
 const pad=pads.find(p=>p&&p.connected);
 controllerIndicator.textContent=pad?'🎮 Controller connected':'🎮 Controller not detected';
 controllerIndicator.title=pad?(pad.id||'Controller detected'):'Check Bluetooth pairing, then press a controller button';
 controllerIndicator.hidden=!(pad||showCoordinateReadout);
 controllerIndicator.style.display=controllerIndicator.hidden?'none':'';
 const existing=document.getElementById('padDebug');
 if(existing)existing.textContent=pad?'🎮 Connected: '+(pad.id||'Gamepad'):'🎮 No controller detected';
}
controllerIndicator.addEventListener('click',()=>{refreshControllerIndicator();});
window.addEventListener('gamepadconnected',refreshControllerIndicator);
window.addEventListener('gamepaddisconnected',refreshControllerIndicator);
setInterval(refreshControllerIndicator,750);
refreshControllerIndicator();

/* Real-world placement editor: modifies original scenery and building positions, not substitute sprites. */
const hwRealKey='haigen-real-object-layout-v1',hwRealOriginal=new Map(),hwRealUndo=[];
let hwRealEnabled=false,hwRealSelected=null,hwRealDrag=null,hwRealMode='move',hwRealPointer=null;const hwRealDeleted=new Set();
const hwRealNamed=[cottage,coopPlot,woodPlot,jettyPlot,trollStumpHome];
const hwRealNamedId=['homestead','coop','woodstore','jetty','troll-stump'];
const hwRealItems=()=>[...objects.filter(o=>['tree','bareTree','fir','rock','bush','flower'].includes(o.type)&&Number.isFinite(o.id)&&!hwRealDeleted.has('object:'+o.id)),...hwRealNamed];
function hwRealId(o){const k=hwRealNamed.indexOf(o);return k>=0?'named:'+hwRealNamedId[k]:'object:'+o.id}
function hwRealStore(){try{const changes={};for(const o of hwRealItems()){const id=hwRealId(o),original=hwRealOriginal.get(id);if(original&&(o.x!==original.x||o.y!==original.y))changes[id]={x:o.x,y:o.y}}changes.__deleted=[...hwRealDeleted];localStorage.setItem(hwRealKey,JSON.stringify(changes))}catch(e){notify('Editor save failed')}}
for(const o of hwRealItems())hwRealOriginal.set(hwRealId(o),{x:o.x,y:o.y});
try{const saved=JSON.parse((worldLayoutEditingPaused?null:localStorage.getItem(hwRealKey))||'{}');if(Array.isArray(saved.__deleted))for(const id of saved.__deleted)if(/^object:\d+$/.test(id)){hwRealDeleted.add(id);worldEditorHidden.add(Number(id.slice(7)))}for(const o of hwRealItems()){const p=saved[hwRealId(o)];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0&&p.x<=5000&&p.y<=5000){o.x=p.x;o.y=p.y}}}catch(e){}
function hwRealPoint(e){const r=cv.getBoundingClientRect(),z=worldZoom();return{x:cam.x+(e.clientX-r.left-r.width/2)/z,y:cam.y+(e.clientY-r.top-r.height/2)/z}}
function hwRealHit(p){let best=null,d=Infinity;for(const o of [...hwRealNamed,...hwRealItems().filter(o=>!hwRealNamed.includes(o))]){const r=o===trollStumpHome?185:o===cottage?185:hwRealNamed.includes(o)?120:o.type==='tree'||o.type==='fir'?60:35;const oy=o===cottage?o.y-70:o===trollStumpHome?o.y-55:o.y;const distance=Math.hypot(o.x-p.x,oy-p.y);if(distance<r&&distance<d){best=o;d=distance-(hwRealNamed.includes(o)?65:0)}}return best}
function hwRealAllowed(o,p){if(p.x<70||p.y<70||p.x>4900||p.y>4900)return false;const radius=hwRealNamed.includes(o)?120:30;if(hwRealItems().some(q=>q!==o&&Math.hypot(q.x-p.x,q.y-p.y)<radius+(hwRealNamed.includes(q)?90:15)))return false;return true}
const hwRealBar=document.createElement('div');hwRealBar.style.cssText='position:fixed;z-index:999999;bottom:10px;left:10px;right:10px;display:flex;gap:5px;flex-wrap:wrap;pointer-events:none';
function hwRealButton(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='pointer-events:auto;background:#253b34;color:#fff;border:1px solid #cbb98a;border-radius:8px;padding:9px;font:600 13px system-ui';b.onclick=fn;hwRealBar.append(b);return b}
const hwRealToggle=hwRealButton('🛠 Edit World',()=>{if(worldLayoutEditingPaused)return;hwRealEnabled=!hwRealEnabled;hwRealToggle.textContent=hwRealEnabled?'✓ Finish Editing':'🛠 Edit World';hwRealControls.forEach(b=>b.style.display=hwRealEnabled?'':'none');hwRealDrag=null;hwRealStore();notify(hwRealEnabled?'Tap a real tree, rock or building to move':'World layout saved')});
const hwRealControls=[];
hwRealControls.push(hwRealButton('✋ Grab',()=>{hwRealMode='move';notify('Drag objects directly. Right side pans camera.')}));hwRealControls.push(hwRealButton('🗑 Delete',()=>{hwRealMode=hwRealMode==='delete'?'move':'delete';notify(hwRealMode==='delete'?'Tap a tree or rock to delete. Tap Delete again to exit.':'Grab mode restored')}));
hwRealControls.push(hwRealButton('↶ Undo',()=>{const p=hwRealUndo.pop();if(p){if(p.deleted){hwRealDeleted.delete(hwRealId(p.o));worldEditorHidden.delete(p.o.id)}p.o.x=p.x;p.o.y=p.y;hwRealStore()}}));
hwRealControls.push(hwRealButton('↺ Reset selected',()=>{if(!hwRealSelected)return;const p=hwRealOriginal.get(hwRealId(hwRealSelected));if(p){hwRealUndo.push({o:hwRealSelected,x:hwRealSelected.x,y:hwRealSelected.y});hwRealSelected.x=p.x;hwRealSelected.y=p.y;hwRealStore()}}));
hwRealControls.forEach(b=>b.style.display='none');document.body.append(hwRealBar);if(worldLayoutEditingPaused)hwRealBar.style.display='none';
function hwRealRightSide(e){const r=cv.getBoundingClientRect();return e.clientX-r.left>=r.width*.58}
cv.addEventListener('pointerdown',e=>{if(!hwRealEnabled||hwRealRightSide(e))return;const p=hwRealPoint(e),o=hwRealHit(p);if(!o)return;
e.preventDefault();e.stopImmediatePropagation();hwRealSelected=o;
if(hwRealMode==='delete'){if(hwRealNamed.includes(o)){notify('Building deletion protected. Move it instead.');return}hwRealUndo.push({o,x:o.x,y:o.y,deleted:true});hwRealDeleted.add(hwRealId(o));worldEditorHidden.add(o.id);hwRealStore();notify('Object deleted · Undo available');return}
hwRealPointer=e.pointerId;hwRealDrag={o,dx:o.x-p.x,dy:o.y-p.y,startX:o.x,startY:o.y};try{cv.setPointerCapture(e.pointerId)}catch(err){}},true);
cv.addEventListener('pointermove',e=>{if(!hwRealEnabled||!hwRealDrag||e.pointerId!==hwRealPointer)return;e.preventDefault();e.stopImmediatePropagation();const p=hwRealPoint(e),o=hwRealDrag.o,next={x:Math.round((p.x+hwRealDrag.dx)/16)*16,y:Math.round((p.y+hwRealDrag.dy)/16)*16};if(hwRealAllowed(o,next)){o.x=next.x;o.y=next.y}},true);
function hwRealFinish(e){if(!hwRealDrag||e.pointerId!==hwRealPointer)return;e.preventDefault();e.stopImmediatePropagation();const d=hwRealDrag;if(d.o.x!==d.startX||d.o.y!==d.startY){hwRealUndo.push({o:d.o,x:d.startX,y:d.startY});if(hwRealUndo.length>30)hwRealUndo.shift()}hwRealDrag=null;hwRealPointer=null;hwRealStore()}
cv.addEventListener('pointerup',hwRealFinish,true);cv.addEventListener('pointercancel',hwRealFinish,true);



/* Inca: approved directional artwork, independent woodland patrol. */
const amyActor={x:0,y:0,ready:false,dir:'down',moving:false,anim:0,wait:0,target:null};
const amyFrames={walk:{},idle:{}},amyArt=new Image();
amyArt.onload=()=>{
 const sx=amyArt.naturalWidth/1536,sy=amyArt.naturalHeight/1024;
 function crop(l,t,r,b){const c=document.createElement('canvas');c.width=Math.round((r-l)*sx);c.height=Math.round((b-t)*sy);const g=c.getContext('2d');g.drawImage(amyArt,l*sx,t*sy,c.width,c.height,0,0,c.width,c.height);const p=g.getImageData(0,0,c.width,c.height);cleanCharacterMatte(p,c.width,c.height);let x0=c.width,y0=c.height,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(p.data[i+3]<100){p.data[i+3]=0;continue}x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}g.putImageData(p,0,0);return x1>=x0?{c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}:null;}
 const xs=[135,315,500,685,870,1050,1240],ys=[0,260,510,758,1024];
 ['down','right','left','up'].forEach((dir,row)=>{amyFrames.walk[dir]=xs.slice(0,6).map((x,i)=>crop(x,ys[row],xs[i+1],ys[row+1])).filter(Boolean);amyFrames.idle[dir]??=amyFrames.walk[dir][5]||amyFrames.walk[dir][0];});
 amyFrames.idle.down=crop(1300,270,1490,615);amyFrames.idle.up=crop(1300,620,1490,975);
};
amyArt.src='./amy_sprite.png';
const amySideIdle=new Image();amySideIdle.onload=()=>{for(const [i,dir] of ['left','right'].entries()){const c=document.createElement('canvas');c.width=Math.floor(amySideIdle.naturalWidth/2);c.height=amySideIdle.naturalHeight;const g=c.getContext('2d');g.drawImage(amySideIdle,i*c.width,0,c.width,c.height,0,0,c.width,c.height);const p=g.getImageData(0,0,c.width,c.height);cleanCharacterMatte(p,c.width,c.height);let l=c.width,t=c.height,r=-1,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(p.data[(y*c.width+x)*4+3]>100){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}g.putImageData(p,0,0);if(r>=l)amyFrames.idle[dir]={c,x:l,y:t,w:r-l+1,h:b-t+1};}};amySideIdle.src='./amy_side_idle.png?v=2';
const ironsideActor={x:0,y:0,ready:false,dir:'down',moving:false,anim:0,wait:0,target:null};
const ironsideFrames={walk:{},idle:{}};
const drawIronside=window.HaigenIronsideAnimation(ironsideFrames,ironsideActor,ctx,cleanCharacterMatte);
function tickIronside(dt){
 const a=ironsideActor;
 if(!a.ready){let saved;try{saved=JSON.parse(localStorage.getItem('haigenIronsidePosition')||'null')}catch(e){}if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&incaLand(saved.x,saved.y)){Object.assign(a,{x:saved.x,y:saved.y,ready:true});}else for(let radius=230;radius<=450&&!a.ready;radius+=40)for(let i=0;i<16&&!a.ready;i++){const x=cottage.x+Math.cos(i*Math.PI/8)*radius,y=cottage.y+Math.sin(i*Math.PI/8)*radius;if(incaLand(x,y))Object.assign(a,{x,y,ready:true});}if(!a.ready)return;}
 a.moving=false;if(a.wait>0){a.wait-=dt;return;}
 if(!a.target){for(let i=0;i<18;i++){const angle=Math.random()*Math.PI*2,r=90+Math.random()*220,x=a.x+Math.cos(angle)*r,y=a.y+Math.sin(angle)*r;if(Math.hypot(x-cottage.x,y-cottage.y)<650&&incaLand(x,y)){a.target={x,y};break;}}if(!a.target){a.wait=2500;return;}}
 const dx=a.target.x-a.x,dy=a.target.y-a.y,d=Math.hypot(dx,dy);if(d<12){a.target=null;a.wait=3000+Math.random()*10000;try{localStorage.setItem('haigenIronsidePosition',JSON.stringify({x:a.x,y:a.y}))}catch(e){}return;}
 const step=Math.min(d,dt*.105),x=a.x,y=a.y,n=Math.max(1,Math.ceil(step/3));for(let i=0;i<n;i++){const nx=a.x+dx/d*step/n,ny=a.y+dy/d*step/n;if(incaLand(nx,a.y))a.x=nx;if(incaLand(a.x,ny))a.y=ny;}
 a.moving=Math.hypot(a.x-x,a.y-y)>.05;if(a.moving){a.anim+=dt;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}else{a.target=null;a.wait=1500+Math.random()*2500;}
}

function tickAmy(dt){
 const a=amyActor;
 if(!a.ready){let saved;try{saved=JSON.parse(localStorage.getItem('haigenAmyPosition')||'null')}catch(e){}if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)&&incaLand(saved.x,saved.y)){Object.assign(a,{x:saved.x,y:saved.y,ready:true});}else for(let radius=110;radius<=450&&!a.ready;radius+=40)for(let i=0;i<16&&!a.ready;i++){const x=cottage.x+Math.cos(i*Math.PI/8)*radius,y=cottage.y+Math.sin(i*Math.PI/8)*radius;if(incaLand(x,y))Object.assign(a,{x,y,ready:true});}if(!a.ready)return;}
 a.moving=false;if(a.wait>0){a.wait-=dt;return;}
 if(!a.target){for(let i=0;i<18;i++){const angle=Math.random()*Math.PI*2,r=90+Math.random()*220,x=a.x+Math.cos(angle)*r,y=a.y+Math.sin(angle)*r;if(Math.hypot(x-cottage.x,y-cottage.y)<650&&incaLand(x,y)){a.target={x,y};break;}}if(!a.target){a.wait=2500;return;}}
 const dx=a.target.x-a.x,dy=a.target.y-a.y,d=Math.hypot(dx,dy);if(d<12){a.target=null;a.wait=3000+Math.random()*10000;try{localStorage.setItem('haigenAmyPosition',JSON.stringify({x:a.x,y:a.y}))}catch(e){}return;}
 const step=Math.min(d,dt*.105),x=a.x,y=a.y,n=Math.max(1,Math.ceil(step/3));for(let i=0;i<n;i++){const nx=a.x+dx/d*step/n,ny=a.y+dy/d*step/n;if(incaLand(nx,a.y))a.x=nx;if(incaLand(a.x,ny))a.y=ny;}
 a.moving=Math.hypot(a.x-x,a.y-y)>.05;if(a.moving){a.anim+=dt;a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}else{a.target=null;a.wait=1500+Math.random()*2500;}
}
function drawAmy(){const a=amyActor,frames=amyFrames.walk[a.dir],f=(a.moving&&frames?.length?frames[Math.floor(a.anim/155)%frames.length]:null)||amyFrames.idle[a.dir];if(!f)return;const h=178,w=h*f.w/f.h;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(f.c,f.x,f.y,f.w,f.h,a.x-w/2,a.y-h,w,h);ctx.restore();}
const incaActor={x:0,y:0,homeX:0,homeY:0,dir:'down',moving:false,anim:0,wait:0,target:null,ready:false};
const incaFrames={idle:{},walk:{}};
window.HaigenCharacterSprites.loadInca(incaFrames);
function incaLand(x,y){
 return x>=WORLD_MIN+50&&x<=WORLD-50&&y>=WORLD_MIN+50&&y<=WORLD-50&&autoStand(x,y);
}
function moveIncaOutside(dx,dy,dt){
 const a=incaActor,startX=a.x,startY=a.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
 for(let i=0;i<n;i++){
  const x=a.x+dx/n,y=a.y+dy/n;
  if(incaLand(x,a.y))a.x=x;
  if(incaLand(a.x,y))a.y=y;
 }
 a.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
 a.moving=a.x!==startX||a.y!==startY;
 if(a.moving)a.anim+=dt;
 return a.moving;
}
const incaRouteAvoid=new Map(),incaBlockedGoals=new Map();
function incaWalkTo(goal,dt,reach){return window.HaigenIncaWalkTo(goal,dt,reach,{incaActor,incaMind,dist,incaBlockedGoals,time,incaRouteAvoid,awakeningRoutes,awakeningRoute,moveIncaOutside});}
function incaMind(){
 return state.incaMind??={version:1,needs:{health:100,hunger:100,energy:100,mana:100},inventory:{berries:0},coins:0,traits:{art:.95,music:.9,animals:.95,berries:.95,exploration:.8,courage:.85,craft:.85,opportunism:.65},skills:{art:0,music:0,bow:0,spear:0,dagger:0},memories:[],relationships:{},thought:'I wonder what I will discover today.',visits:{},harvested:{},position:null};
}
function incaRemember(m,thought,kind){
 m.thought=thought;m.memories.push({day:state.daytime,kind,thought});if(m.memories.length>120)m.memories.shift();
}
let incaMindSaveClock=0,incaMindRestored=false;

function incaChooseActivity(dt,a,m){return window.HaigenIncaChooseActivity(dt,a,m,{woodlandCritters,dist,incaLand,incaWalkTo,state,incaRemember,save});}
const siblingLeisureArt=new Image();siblingLeisureArt.src='./assets/sibling_rest_poses.png';
let haigenLeisure=null,incaLeisure=null,haigenLeisureNext=0,incaLeisureNext=0;
function drawSiblingLeisure(x,y,row,t,h){if(!siblingLeisureArt.naturalWidth)return false;const sw=siblingLeisureArt.naturalWidth/4,sh=siblingLeisureArt.naturalHeight/2,w=h*.88,dh=w*sh/sw;ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(x,y);if(t.left)ctx.scale(-1,1);ctx.drawImage(siblingLeisureArt,t.pose*sw,row*sh,sw,sh,-w/2,-dh,w,dh);ctx.restore();return true;}
function siblingLeisureTick(dt,isInca){return window.HaigenSiblingLeisure(dt,isInca,{incaActor,state,incaMind,dist,controlledSibling,campDanger,incaVisit,homeInside,paintingNow,campsiteFire,walkingLakeLevel,autoStand,incaWalkTo,autoTravel,autoResetNav,think,playerMotion,incaRemember,mindWrite,haigenMind,save},{get incaLeisure(){return incaLeisure},set incaLeisure(v){incaLeisure=v},get haigenLeisure(){return haigenLeisure},set haigenLeisure(v){haigenLeisure=v},get incaLeisureNext(){return incaLeisureNext},set incaLeisureNext(v){incaLeisureNext=v},get haigenLeisureNext(){return haigenLeisureNext},set haigenLeisureNext(v){haigenLeisureNext=v},get autoDestination(){return autoDestination},set autoDestination(v){autoDestination=v}});}
let sharedEncounterCheck=0;
let siblingTalk=null;
function sharedEncounter(dt,a,m){return window.HaigenSharedEncounter(dt,a,m,{state,dist,nightStrength,playerMotion,think,paintingNow,homeInside,visitorRoom,mountainInside,frostholdRoom,trollStumpInside,incaRemember,mindWrite,save},{get siblingTalk(){return siblingTalk},set siblingTalk(v){siblingTalk=v},get autoPause(){return autoPause},set autoPause(v){autoPause=v},get incaSpeechUntil(){return incaSpeechUntil},set incaSpeechUntil(v){incaSpeechUntil=v},get sharedEncounterCheck(){return sharedEncounterCheck},set sharedEncounterCheck(v){sharedEncounterCheck=v}});}
function incaThink(dt,a){
 const m=incaMind(),n=m.needs;
 if(!incaMindRestored){incaMindRestored=true;const p=m.position;if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&incaLand(p.x,p.y))Object.assign(a,{x:p.x,y:p.y,ready:true,room:p.room||null});}
 n.hunger=Math.max(0,n.hunger-dt*.00004025);
 n.energy=Math.max(0,Math.min(100,n.energy+(a.room?dt*.00022:-dt*.000025)));
 n.health=Math.max(0,Math.min(100,n.health+(n.hunger<5?-dt*.000015:a.room?dt*.00002:0)));
 incaMindSaveClock+=dt;if(incaMindSaveClock>=15000){incaMindSaveClock=0;if(a.ready)m.position={x:a.x,y:a.y,room:a.room||null};save();}
 return window.HaigenIncaSurvival(dt,a,m,n,{siblingTalk,sharedEncounter,campDanger,campsiteFire,dist,incaLand,incaWalkTo,incaRemember,save,berryReady,state,objects,gatheringPose,gardenPlot,farmWork,siblingLeisureTick,incaChooseActivity,nightStrength});
}

let controlledSibling='haigen',incaVisit=null;
function incaDoorAt(a){
 const near=(x,y,rx,ry)=>Math.abs(a.x-x)<=rx&&Math.abs(a.y-y)<=ry;
 const tier=displayedHouseTier(),hx=cottage.x+35,art=cleanHouseArt[tier],w=[0,430,475,430,630,910][tier];
 const h=art?.naturalWidth?w*art.naturalHeight/art.naturalWidth:[0,403,436,462,501,683][tier];
 if(tier>=2&&near(hx,cottage.y+5-h*(1-[0,.70,.78,.78,.77,.76][tier]),26,32))return {kind:'home'};
 const ship=landingSite();if(ship&&near(ship.x,shipEntrance(ship).y,45,35))return {kind:'ship'};
 const shop=workshopPlan();if((shop.built||workshopTest)&&workshopArt.naturalWidth&&near(shop.x,shop.y,24,30))return {kind:'workshop'};
 const stump=abandonedTrollStump;if(near(stump.x,stump.y-stump.height*.30+24,stump.width*.045,28))return {kind:'stump'};
 if(near(trollStumpHome.x,trollStumpHome.y-12,48,60)&&mountainArt.naturalWidth)return {kind:'mountain'};
 const fort=frostholdDoorNear(a.x,a.y);if(fort)return {kind:'frosthold',fort};
 const atTownDoor=o=>o.type.startsWith('hamlet-')&&!worldEditorHidden.has(o.id)&&near(o.x,o.y+9,34,29);
 const town=worldEditorBuiltinBuildings.find(atTownDoor)||worldEditorData.placed.find(atTownDoor);return town?{kind:'saltwick',town}:null;
}
function beginIncaVisit(){
 if(incaVisit||performance.now()<(incaActor.doorWait||0))return false;
 const door=incaDoorAt(incaActor);if(!door)return false;
 if(door.kind==='ship'&&landingSite().restored){artGallery();incaActor.doorWait=performance.now()+1200;return true;}
 incaActor.room=null;incaActor.moving=false;incaActor.target=null;incaActor.route=null;
 incaVisit={kind:door.kind,x:.5,y:.83,dir:'up',moving:false,anim:0,entryX:incaActor.x,entryY:incaActor.y};
 if(door.kind==='workshop'){workshopInside=true;Object.assign(workshopPlayer,{x:760,y:840,dir:'up',moving:false,steps:0});}
 else if(door.kind==='mountain'){mountainInside=true;Object.assign(mountainPlayer,{x:780,y:960,dir:'up',moving:false,steps:0});}
 else if(door.kind==='frosthold'){frostholdRoom={id:door.fort.id,x:240,y:340};}
 else{visitorRoom=door.kind;visitorBuilding=door.town||null;visitorDoor=null;visitorInnerDoor=null;if(!incaRoomClear(door.kind,incaVisit.x,incaVisit.y)){for(const y of [.87,.80,.76,.72,.68,.64,.60]){if(incaRoomClear(door.kind,.5,y)){incaVisit.y=y;break;}}}}
 return true;
}
function finishIncaVisit(){
 if(!incaVisit)return;
 if(incaVisit.kind==='workshop')workshopInside=false;
 else if(incaVisit.kind==='mountain')mountainInside=false;
 else if(incaVisit.kind==='frosthold')frostholdRoom=null;
 else{visitorRoom=null;visitorDoor=null;visitorInnerDoor=null;}
 const entry=incaVisit;incaVisit=null;incaActor.doorWait=performance.now()+1200;incaActor.moving=false;incaActor.route=null;incaActor.target=null;for(const d of [36,60,90,0]){if(incaLand(entry.entryX,entry.entryY+d)){incaActor.x=entry.entryX;incaActor.y=entry.entryY+d;break;}}incaMind().position={x:incaActor.x,y:incaActor.y,room:null};
}
function incaRoomClear(room,x,y){
 if(room==='stump'||room==='vault')return trollRoomWalkable(x,y,room==='vault');
 if(room==='home'){
  const tier=displayedHouseTier();
  if(tier>=3)return !(tier===3?tier3Blocked:tier===4?tier4Blocked:longhouseBlocked)(x,y);
  const u=(x-.06)/.88,v=(y-.07)/.88;
  return u>=.32&&u<=.68&&v>=.38&&v<=(Math.abs(u-.5)<.055?.945:.80)&&!(u<.39&&v<.77)&&!secondBedBlocked(tier,x,y);
 }
 if(room==='ship')return x>.23&&x<.77&&y>.54&&y<.95&&!(x>.56&&y<.79)&&!(x<.39&&y<.72);
 if(x<.09||x>.91||y<.31||y>.96||(y>.88&&Math.abs(x-.5)>.075))return false;
 const box=(l,t,r,b)=>x>l&&x<r&&y>t&&y<b;
 if(box(.34,.54,.67,.76))return false;
 switch(visitorBuilding?.type){
  case 'hamlet-bakery':return !box(.12,.42,.36,.69);
  case 'hamlet-inn':return !box(.10,.71,.90,.80)&&![.20,.49,.78].some(cx=>Math.hypot((x-cx)/.10,(y-.45)/.07)<1);
  case 'hamlet-fisher':case 'hamlet-netmaker':return !box(.12,.70,.50,.78)&&!box(.12,.42,.75,.48);
  case 'hamlet-harbourmaster':return !box(.10,.35,.47,.61)&&!box(.68,.49,.84,.65);
  case 'hamlet-boathouse':return !box(.11,.39,.53,.61)&&!box(.55,.41,.85,.54);
  case 'hamlet-market':case 'hamlet-chandlery':return !box(.12,.40,.86,.56);
  case 'hamlet-well':return Math.hypot((x-.5)/.19,(y-.47)/.14)>=1;
  default:return !box(.11,.37,.37,.65)&&!box(.64,.41,.84,.55);
 }
}
function tickIncaVisit(dx,dy,dt){
 const p=incaVisit;if(!visitorRoom||!p)return;
 const scale=Math.min(50,dt)*.00027/Math.max(1,Math.hypot(dx,dy)),x=p.x,y=p.y;
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)*scale/.003));for(let i=0;i<steps;i++){if(incaRoomClear(visitorRoom,p.x+dx*scale/steps,p.y))p.x+=dx*scale/steps;if(incaRoomClear(visitorRoom,p.x,p.y+dy*scale/steps))p.y+=dy*scale/steps;}
 p.moving=x!==p.x||y!==p.y;
 if(p.moving){p.anim+=dt;p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}
 if(visitorRoom==='stump'&&dy<0&&p.y<.24){visitorRoom='vault';p.x=.5;p.y=.83;}
 if(dy>0&&Math.abs(p.x-.5)<.075&&p.y>=(visitorRoom==='home'?.895:.91)){
  if(visitorRoom==='vault'){visitorRoom='stump';p.x=.51;p.y=.28;}else finishIncaVisit();
 }
}
function drawIncaVisit(left,top,w,h){
 if(incaVisit&&visitorRoom)drawInca(incaVisit,left+incaVisit.x*w,top+incaVisit.y*h,h*.22*(127.5/142));
}

function tickInca(dt){
 const a=incaActor;
 if(controlledSibling==='inca'&&a.ready){const p=controllerMove();let dx=joy.x+p.x+(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),dy=joy.y+p.y+(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);const mag=Math.hypot(dx,dy);a.moving=false;
 if(incaVisit){if(visitorRoom)tickIncaVisit(dx,dy,dt);return;}
 if(mag>.08){
  a.napping=false;a.napGoal=null;a.room=null;const scale=Math.min(50,dt)*.19/Math.max(1,mag);
  if(dy<-.1&&beginIncaVisit())return;
  moveIncaOutside(dx*scale,dy*scale,dt);
  if(dy<-.1&&beginIncaVisit())return;
 }
 const m=incaMind();m.position={x:a.x,y:a.y,room:a.room||null};m.needs.hunger=Math.max(0,m.needs.hunger-dt*.00004025);m.needs.energy=Math.max(0,m.needs.energy-dt*.000025);return;}
 if(incaThink(dt,a))return;
 const ship=landingSite(),shared=!!ship?.restored;
 const door=shared?{x:cottage.x+35,y:cottage.y+70}:ship&&shipEntrance(ship);
 if(shared&&state.campTier<2){finishSharedHome();save()}
 if(a.room&&(nightStrength()<.25||a.room!==(shared?'home':'ship'))){
  a.room=null;a.wait=600;a.target=null;
 }
 if(a.room)return;
 if(!a.ready&&door&&incaLand(door.x,door.y)){Object.assign(a,{...door,ready:true})}
 if(!a.ready){for(let radius=100;radius<=500&&!a.ready;radius+=50)for(let i=0;i<16&&!a.ready;i++){const x=cottage.x+Math.cos(i*Math.PI/8)*radius,y=cottage.y+Math.sin(i*Math.PI/8)*radius;if(incaLand(x,y)){Object.assign(a,{x,y,homeX:x,homeY:y,ready:true});}}if(!a.ready)return;}
 if(door){
  a.homeX=door.x;a.homeY=door.y;
  if(nightStrength()>.60){
   a.target=null;
   if(incaWalkTo(door,dt,40)){
    if(!shared){const f=shipHearth(ship);if(!f.lit&&tendFire(f,a)&&!f.lit)return}
    a.room=shared?'home':'ship';
   }
   return;
  }
  const f=campsiteFire();
  if(nightStrength()<.25&&f&&!f.lit&&(fireLoaded(f)||state.woodStorageTier&&state.woodStored>=3)){
   a.target=null;if(incaWalkTo(f,dt,95))tendFire(f,a);return;
  }
 }
 if(a.wait>0){a.wait-=dt;a.moving=false;return;}

 if(!a.target){for(let i=0;i<12;i++){const angle=Math.random()*Math.PI*2,r=120+Math.random()*300,x=a.x+Math.cos(angle)*r,y=a.y+Math.sin(angle)*r;if(incaLand(x,y)){a.target={x,y};break;}}if(!a.target){a.wait=1200;return;}}
 const dx=a.target.x-a.x,dy=a.target.y-a.y,d=Math.hypot(dx,dy),step=Math.min(d,dt*.045);
 if(d<3){a.target=null;a.wait=1500+Math.random()*3500;a.moving=false;return;}
 if(!moveIncaOutside(dx/d*step,dy/d*step,dt)){a.target=null;a.wait=900;}
}
// Coordinates on a 420-pixel-wide copy of each approved interior.
const homeBedLayout={
 2:{x:71,y:60,w:78,h:59,dx:76,dy:0},
 3:{x:42,y:63,w:79,h:66,dx:80,dy:0},
 4:{x:52,y:72,w:75,h:50,dx:75,dy:0},
 5:{x:41,y:79,w:70,h:46,dx:74,dy:0}
};
function drawIncaPillow(x,y,width,art,b,sx,bedX,bedY,bedW,bedH){
 const f=incaFrames.idle.down;if(!f)return;
 const hw=width*.68,hh=hw*f.h/f.w;
 ctx.save();ctx.beginPath();ctx.rect(bedX+bedW*.08,bedY+bedH*.04,bedW*.78,bedH*.78);ctx.clip();
 ctx.drawImage(f.c,f.x,f.y,f.w,f.h,x-hw/2,y+bedH*.04,hw,hh);
 // Reuse the actual painted fur cover as foreground bedding, not a flat oval.
 const u=.08,v=.32,uw=.48,vh=.55;
 ctx.drawImage(art,(b.x+b.w*u)*sx,(b.y+b.h*v)*sx,b.w*uw*sx,b.h*vh*sx,bedX+bedW*u,bedY+bedH*v,bedW*uw,bedH*vh);
 ctx.restore();
}
function drawSecondBed(art,tier,left,top,width,height){
 const b=homeBedLayout[tier],unit=width/420,src=art.naturalWidth/420;
 const x=left+(b.x+b.dx)*unit,y=top+(b.y+b.dy)*unit,w=b.w*unit,h=b.h*unit;
 ctx.save();ctx.beginPath();ctx.moveTo(x+w*.10,y);ctx.lineTo(x+w*.98,y);
 ctx.lineTo(x+w,y+h*.94);ctx.lineTo(x+w*.86,y+h);ctx.lineTo(x+w*.07,y+h);
 ctx.lineTo(x,y+h*.80);ctx.closePath();ctx.clip();
 ctx.drawImage(art,b.x*src,b.y*src,b.w*src,b.h*src,x,y,w,h);
 if(incaActor.room==='home')drawIncaPillow(x+w*.32,y+h*.03,w*.49,art,b,src,x,y,w,h);
 ctx.restore();
}
const incaRestArt=new Image();incaRestArt.src='./assets/inca_resting.png';
let shipFireHit=null;
function drawShipContents(p,left,top,w,h){
 const f=shipHearth(p);if(!f)return;
 // Match the stone ring already painted into the wreck.
 const cx=left+w*.65,cy=top+h*.71;
 const img=f.lit?campfireArt[2]:campfireArt[1];
 if(fireLoaded(f)&&img?.naturalWidth){
  const sw=f.lit?106:img.naturalWidth,sh=f.lit?116:img.naturalHeight;
  const frame=f.lit?Math.floor(performance.now()/120)%8:0;
  const dw=w*.115,dh=dw*sh/sw;
  ctx.drawImage(img,frame*sw,0,sw,sh,cx-dw/2,cy+h*.045-dh,dw,dh);
 }
 if(incaActor.room==='ship'&&incaRestArt.naturalWidth){const frame=Math.floor(performance.now()/650)%4,sw=incaRestArt.naturalWidth/4,sh=incaRestArt.naturalHeight,dw=w*.12,dh=dw*sh/sw;ctx.drawImage(incaRestArt,frame*sw,0,sw,sh,left+w*.49-dw/2,top+h*.66-dh/2,dw,dh);}

}
function drawShipRoom(){
 const p=landingSite();if(!p||p.restored){finishIncaVisit();visitorRoom=null;if(p?.restored)artGallery();return}
 const cw=ctx.canvas.width,ch=ctx.canvas.height,w=Math.min(cw*.96,ch*1.42),h=w*912/1522,left=(cw-w)/2,top=(ch-h)/2;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#17221d';ctx.fillRect(0,0,cw,ch);
 if(landingWreck.naturalWidth)ctx.drawImage(landingWreck,left,top,w,h);
 drawShipContents(p,left,top,w,h);
 shipFireHit={x:left+w*.65,y:top+h*.69,rx:w*.10,ry:h*.17};
 ctx.textAlign='center';ctx.fillStyle='#f3d9a1';ctx.font='bold '+Math.max(15,ch*.032)+'px Georgia';
 ctx.fillText('Inca’s Longship',cw/2,Math.max(22,top-8));
 ctx.font=Math.max(12,ch*.023)+'px Georgia';ctx.fillText('Tap the hearth to tend it · Tap the steps to leave',cw/2,Math.min(ch-7,top+h+21));
 drawIncaVisit(left,top,w,h);setVisitorDoorBounds(left+w*.50,top+h*.95,w*.24,h*.14);ctx.restore();
}


let incaHudLast=0;
function updateIncaHud(){
 const m=state.incaMind;if(!m)return;
 let el=$('incaHud');
 if(!el){
  el=document.createElement('div');el.id='incaHud';el.className='v127-head';el.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 178px);left:8px;pointer-events:auto;';
  const head=document.createElement('button');head.className='v127-portrait';head.style.cssText='display:flex;align-items:center;gap:7px;width:100%;padding:4px';head.innerHTML='<canvas width="68" height="68" id="incaPortrait"></canvas>';head.title='Find Inca';head.onclick=()=>{if(!incaActor.ready)return;cam.x=incaActor.x;cam.y=incaActor.y;cameraDetached=true;cameraLastPanAt=performance.now();cameraReleaseAt=performance.now();};el.appendChild(head);const name=document.createElement('div');name.className='v127-portrait-name';name.textContent='Inca';name.title='Open Inca’s journal';name.style.cursor='pointer';name.onclick=()=>{const q=incaMind();const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');open('<h2>Inca’s Journal</h2><p>'+esc(q.thought)+'</p><h3>Inventory</h3><p>Berries: '+(q.inventory.berries||0)+' · Coins: '+q.coins+'</p><h3>Skills</h3>'+Object.entries(q.skills).map(([k,v])=>'<p>'+esc(k)+': '+Math.round(v)+'</p>').join('')+'<h3>Memories</h3>'+q.memories.slice(-20).reverse().map(v=>'<p>'+esc(v.thought)+'</p>').join(''));};el.appendChild(name);const vit=document.createElement('div');vit.className='v127-vitals';el.appendChild(vit);
  for(const [key,label,color] of [['health','Health','#73c977'],['energy','Sleep','#3985d6'],['hunger','Food','#e99535'],['mana','Mana','#935acb']]){
   const meter=document.createElement('div');meter.className='v127-life';meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Inca '+label);meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','100');meter.id='incaMeter_'+key;meter.innerHTML='<div class="v127-life-fill" style="background:'+color+'"></div><span>'+label+'</span>';vit.appendChild(meter);
  }
  const panel=$('v127Root'),original=panel?.querySelector('.v127-head');if(!original)return;
  const hp=original.querySelector('.v127-portrait'),hn=original.querySelector('.v127-portrait-name'),hv=original.querySelector('.v127-vitals');
  const strip=document.createElement('div');strip.style.cssText='display:flex;gap:4px;align-items:start;justify-content:center';
  const hwrap=document.createElement('div'),iwrap=document.createElement('div');for(const q of [hwrap,iwrap])q.style.cssText='flex:1;min-width:0;text-align:center';
  original.style.setProperty('display','flex','important');original.style.setProperty('flex-direction','row','important');original.style.setProperty('align-items','center','important');original.style.setProperty('gap','6px','important');original.style.setProperty('width','min(230px, 62vw)','important');original.style.setProperty('height','auto','important');original.prepend(strip);strip.append(hwrap,iwrap);hwrap.append(hp,hn);iwrap.append(head,name);for(const [wrap,id] of [[hwrap,'haigenGoldHud'],[iwrap,'incaGoldHud']]){const gold=document.createElement('div');gold.id=id;gold.title='Gold coins';gold.style.cssText='font-size:10px;font-weight:700;color:#f5d17b;white-space:nowrap;font-variant-numeric:tabular-nums;text-align:center;line-height:15px';wrap.appendChild(gold);}original.appendChild(vit);for(const q of [hv,vit]){q.style.setProperty('position','static','important');q.style.setProperty('inset','auto','important');q.style.setProperty('width','auto','important');q.style.setProperty('flex','1 1 0','important');q.style.setProperty('min-width','0','important');q.style.setProperty('margin','0','important');}for(const q of [hn,name]){q.style.setProperty('position','static','important');q.style.setProperty('width','100%','important');q.style.setProperty('font-size','10px','important');q.style.setProperty('margin','0','important');}el.style.display='none';original.appendChild(el);
  let selected='haigen';const choose=k=>{if(k==='inca'){if(!incaActor.ready||homeInside||workshopInside||mountainInside||trollStumpInside||frostholdRoom||visitorRoom||state.raftAfloat||state.skiffAtSea){notify('Switch characters outdoors on land.');return;}if(!state.autonomy)setAutonomy(true);controlledSibling='inca';cameraDetached=true;cameraLastPanAt=performance.now();cameraReleaseAt=performance.now();cam.x=incaActor.x;cam.y=incaActor.y;}else{finishIncaVisit();controlledSibling='haigen';cameraDetached=false;cam.x=state.x;cam.y=state.y;}selected=k;hv.style.display=selected==='haigen'?'grid':'none';vit.style.display=selected==='inca'?'grid':'none';hp.style.outline=selected==='haigen'?'2px solid #d8b775':'';head.style.outline=selected==='inca'?'2px solid #d8b775':'';};
  head.onclick=null;head.type='button';head.title='Control Inca';head.setAttribute('aria-label','Control Inca');hp.title='Control Haigen';for(const q of [original,strip,hwrap,iwrap,hp,head,hn,name]){q.style.setProperty('pointer-events','auto','important');q.style.touchAction='manipulation';}for(const q of [hp.querySelector('canvas'),head.querySelector('canvas')])if(q)q.style.setProperty('pointer-events','none','important');head.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();choose('inca');},true);
  hp.addEventListener('click',e=>{e.stopImmediatePropagation();choose('haigen');},true);
  hp.addEventListener('dblclick',()=>{cam.x=state.x;cam.y=state.y;cameraDetached=false;});
  head.style.cssText='width:100%;padding:2px;display:grid;place-items:center';for(const q of [hp,head]){q.style.setProperty('width','48px','important');q.style.setProperty('height','48px','important');q.style.setProperty('min-width','48px','important');q.style.setProperty('padding','0','important');q.style.setProperty('border-radius','50%','important');q.style.setProperty('display','grid','important');q.style.placeItems='center';}for(const q of [hwrap,iwrap])q.style.cssText='flex:0 0 48px;min-width:48px;text-align:center';strip.style.flexShrink='0';strip.style.position='static';strip.style.width='102px';for(const q of [hp.querySelector('canvas'),head.querySelector('canvas')])if(q){q.style.setProperty('width','42px','important');q.style.setProperty('height','42px','important');q.style.setProperty('max-width','none','important');}
  selected='';choose('haigen');
 }
 if(performance.now()-incaHudLast<250)return;incaHudLast=performance.now();for(const [id,amount] of [['haigenGoldHud',atelier.purse],['incaGoldHud',m.coins]]){const el=$(id);if(el)el.textContent='🪙 '+Math.max(0,Math.floor(Number(amount)||0));}
 const f=incaFrames.idle.down,p=$('incaPortrait');if(f&&p&&!p.dataset.ready){const g=p.getContext('2d');g.imageSmoothingEnabled=false;const sh=f.h*.34,scale=Math.min(64/f.w,64/sh),dw=f.w*scale,dh=sh*scale;g.clearRect(0,0,68,68);g.drawImage(f.c,f.x,f.y,f.w,sh,(68-dw)/2,(68-dh)/2,dw,dh);p.dataset.ready='1';}
 for(const [key,label,color] of [['health','Health','#73c977'],['energy','Sleep','#3985d6'],['hunger','Food','#e99535'],['mana','Mana','#935acb']]){const meter=$('incaMeter_'+key),v=Math.max(0,Math.min(100,m.needs[key]));if(!meter)continue;meter.lastChild.textContent=label;meter.setAttribute('aria-valuenow',String(Math.ceil(v)));const fill=meter.firstChild;fill.style.width=v+'%';fill.style.background=v<=20?'#e35c55':color;}
}

function drawInca(a=incaActor,x=a.x,y=a.y+7,h=127.5){
 if(a===incaActor&&!a.moving&&drawGathering(x,y,a.dir,true,h))return;
 if(a===incaActor&&!a.moving&&incaLeisure?.seated&&dist(a,incaLeisure.goal)<24&&drawSiblingLeisure(x,y,1,incaLeisure,h))return;
 if(a.napping&&incaRestArt.naturalWidth){const sw=incaRestArt.naturalWidth/4,sh=incaRestArt.naturalHeight,dw=h*.78,dh=dw*sh/sw;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(incaRestArt,Math.floor(performance.now()/650)%4*sw,0,sw,sh,x-dw/2,y-dh,dw,dh);ctx.restore();return;}

 const frames=incaFrames.walk[a.dir],f=(a.moving&&frames?.length?frames[Math.floor(a.anim/145)%frames.length]:null)||incaFrames.idle[a.dir];if(!f)return;
 const w=h*f.w/f.h;ctx.save();ctx.imageSmoothingEnabled=false;nordicContactShadow(x,y,Math.min(22,w*.25),Math.min(6,h*.04));ctx.drawImage(f.c,f.x,f.y,f.w,f.h,x-w/2,y-h,w,h);ctx.restore();
}

const collisionAudit={enabled:new URLSearchParams(location.search).get('collision')==='1',last:0,canvas:null,key:''};
function collisionGrid(x,y,w,h,test,key){
 const c=collisionAudit,now=performance.now();
 if(!c.canvas||c.key!==key||now-c.last>650){
 const a=document.createElement('canvas');a.width=64;a.height=48;const g=a.getContext('2d');
 for(let j=0;j<48;j++)for(let i=0;i<64;i++){const blocked=test((i+.5)/64,(j+.5)/48);g.fillStyle=blocked?'rgba(255,48,48,.35)':'rgba(40,230,110,.13)';g.fillRect(i,j,1,1);}
 c.canvas=a;c.key=key;c.last=now;
 }
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c.canvas,x,y,w,h);ctx.restore();
}
function drawCollisionAudit(){
 if(!collisionAudit.enabled)return;
 const w=ctx.canvas.width,h=ctx.canvas.height;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 try{
 if(mountainInside){const v=mountainView();collisionGrid(v.x,v.y,1536*v.sc,1024*v.sc,(u,v)=>!mountainWalkable(u*1536,v*1024),'mountain');}
 else if(frostholdRoom){const sc=Math.min(W/480,H/400);collisionGrid((W-480*sc)/2,(H-400*sc)/2,480*sc,400*sc,(u,v)=>!frostholdRoomClear(frostholdRoom.id,u*480,v*400),'frost'+frostholdRoom.id);}
 else if(visitorRoom==='ship'||visitorRoom==='saltwick'){ctx.fillStyle='#fff';ctx.font='16px system-ui';ctx.fillText('Tap-only interior: no walking collision map',12,h-45);}
 else if(visitorRoom==='stump'||visitorRoom==='vault'||trollStumpInside){const vault=visitorRoom==='vault'||inTreasureCave,art=vault?treasureCaveArt:trollInteriorArt,sc=Math.min(w/art.width,h/art.height),iw=art.width*sc,ih=art.height*sc;let x=(w-iw)/2,y=(h-ih)/2;if(!vault&&!visitorRoom){x=Math.min(0,Math.max(w-iw,w/2-iw*trollRoomPlayer.x));y=Math.min(0,Math.max(h-ih,h/2-ih*trollRoomPlayer.y));}collisionGrid(x,y,iw,ih,(u,v)=>!trollRoomWalkable(u,v,vault),'stump'+vault);}
 else if(homeInside||visitorRoom==='home'){const tier=displayedHouseTier(),art=approvedHomes.interior[tier];if(tier>=3&&art?.naturalWidth){const ratio=art.naturalWidth/art.naturalHeight,ww=Math.min(w*.99,h*.94*ratio),hh=ww/ratio;collisionGrid((w-ww)/2,(h-hh)/2,ww,hh,tier===3?tier3Blocked:tier===4?tier4Blocked:longhouseBlocked,'home'+tier);}else{ctx.fillStyle='#fff';ctx.font='16px system-ui';ctx.fillText('Tier 2: separate movement rules require inspection',12,h-45);}}
 else{const z=worldZoom(),cx=cam.x,cy=cam.y;collisionGrid(0,0,w,h,(u,v)=>blockedBySolid(cx+(u-.5)*W/z,cy+(v-.5)*H/z),'world:'+Math.round(cx/4)+':'+Math.round(cy/4)+':'+z);}
 ctx.fillStyle='#111d';ctx.fillRect(8,h-34,270,26);ctx.fillStyle='#fff';ctx.font='14px system-ui';ctx.fillText('COLLISION AUDIT · Red solid / Green clear',14,h-16);
 }finally{ctx.restore();}
}
let lastRavenTick=-Infinity;
// Screen-space moonlight mask, with warm local light cutouts.
const moonMask=document.createElement('canvas');
function drawMoonlight(){
 const n=nightStrength();if(n<.015||visitorRoom||homeInside||mountainInside||workshopInside||frostholdRoom||trollStumpInside)return;
 const w=ctx.canvas.width,h=ctx.canvas.height,z=worldZoom(),sx=w/W,sy=h/H;
 const mw=Math.ceil(w/3),mh=Math.ceil(h/3);
 if(moonMask.width!==mw||moonMask.height!==mh){moonMask.width=mw;moonMask.height=mh;}
 const g=moonMask.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,mw,mh);
 g.globalCompositeOperation='source-over';const twilight=Math.sin(Math.PI*n);const red=Math.round(12+22*twilight),green=Math.round(23+5*twilight),blue=Math.round(55-10*twilight);g.fillStyle='rgba('+red+','+green+','+blue+','+(n*.60)+')';g.fillRect(0,0,mw,mh);
 const lights=[];
 for(const f of state.structures){if(f.kind==='campfire'&&f.lit)lights.push([f.x,f.y-18,245+8*Math.sin(time*.007),'255,168,65']);if(f.kind==='trailLantern'&&f.lit!==false)lights.push([f.x,f.y-128,210,'255,197,105']);}
 if(state.equipped==='torch'&&controlledSibling!=='inca')lights.push([state.x,state.y-45,185,'255,174,76']);lights.push([ruins.x,ruins.y-65,155,'95,190,255']);const hearth=shipHearth(landingSite());if(hearth?.lit)lights.push([hearth.x,hearth.y-18,175,'255,168,65']);
 g.globalCompositeOperation='destination-out';
 for(const [x,y,r,color='255,168,65'] of lights){const px=((x-cam.x)*z+W/2)*sx/3,py=((y-cam.y)*z+H/2)*sy/3,rr=r*z*sx/3;if(px+rr<0||py+rr<0||px-rr>mw||py-rr>mh)continue;const a=g.createRadialGradient(px,py,0,px,py,rr);a.addColorStop(0,'rgba(0,0,0,.98)');a.addColorStop(.35,'rgba(0,0,0,.82)');a.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=a;g.fillRect(px-rr,py-rr,rr*2,rr*2);}
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(moonMask,0,0,w,h);
 for(const [x,y,r,color='255,168,65'] of lights){const px=((x-cam.x)*z+W/2)*sx,py=((y-cam.y)*z+H/2)*sy,rr=r*z*sx;if(px+rr<0||py+rr<0||px-rr>w||py-rr>h)continue;const a=ctx.createRadialGradient(px,py,0,px,py,rr);a.addColorStop(0,'rgba('+color+','+(n*.30)+')');a.addColorStop(1,'rgba('+color+',0)');ctx.fillStyle=a;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);}
 ctx.restore();
}
function frame(now){
 if(now-lastRavenTick>=200){lastRavenTick=now;ravenTick();}
 const diag=window.__haigenPerfDiag,measure=!!(diag&&diag.enabled),frameStart=measure?performance.now():0,frameGap=measure&&diag.lastFrame?now-diag.lastFrame:0;if(measure)diag.lastFrame=now;
 const dt=Math.min(Math.max(0,now-last),50);last=now;
 if(state.resting&&!homeInside&&campDanger(state.x,state.y)){state.resting=false;travelCamp=null;if(state.autonomy){autoPause=0;autoPlan('danger woke me: escape','escape')}notify('⚠️ Danger nearby! Haigen wakes up.');}
 try{
  menuController();
  if(!$('overlay').classList.contains('open')){const t=measure?performance.now():0;update(dt);if(!workshopInside){tickInca(dt);tickAmy(dt);tickIronside(dt);}if(measure)diag.updateMs+=performance.now()-t}
  if(!Number.isFinite(cam.x)||!Number.isFinite(cam.y)){cam.x=Number(state.x)||1250;cam.y=Number(state.y)||1310;}
  let t=measure?performance.now():0;draw();drawMoonlight();updateIncaHud();
  if(visitorRoom==='ship')drawShipRoom();
  else if(visitorRoom==='saltwick')drawSaltwickInterior();
 else if(visitorRoom==='home')drawHomeInteriorScene(true);
  else if(visitorRoom==='stump'||visitorRoom==='vault')drawTrollStumpInterior(true);
  else if(!state.autonomy&&!cameraDetached&&!autonomousHomeVisit){drawHomeInteriorScene();drawTrollStumpInterior()}
  if(mountainInside)drawMountain();if(workshopInside)drawWorkshop();else drawCollisionAudit();if(measure)diag.renderMs+=performance.now()-t;
  window.__haigenWorldReady=true;
  const error=$('worldError');if(error&&error.style.display!=='none'){error.style.display='none';lastWorldError='';}
 }catch(error){reportWorldError(error);}
 if(measure){diag.frameMs.push(performance.now()-frameStart);if(diag.frameMs.length>60)diag.frameMs.shift();diag.frameGapMs.push(frameGap);if(diag.frameGapMs.length>60)diag.frameGapMs.shift();diag.frames++;if(now-diag.lastPanel>=500){diag.lastPanel=now;diag.renderPanel()}}
 requestAnimationFrame(frame);
}// Same-origin GitHub Pages version check. Updates are opt-in, never interrupt play.
// Temporary in-game preview recovery and status controls.
 const previewTools=document.createElement('div');
 previewTools.id='v121PreviewTools';
 previewTools.setAttribute('aria-label','Haigen preview troubleshooting');
 previewTools.style.cssText='position:fixed;z-index:8;left:9px;top:calc(env(safe-area-inset-top,0px) + 93px);display:flex;flex-direction:column;align-items:flex-start;gap:5px;max-width:min(90vw,300px);pointer-events:auto';
 previewTools.innerHTML='<details style="background:#153e32e8;border:1px solid #c7b47b;border-radius:6px;padding:4px 7px;font:11px system-ui"><summary>Game troubleshooting</summary><div style="display:flex;gap:5px;flex-wrap:wrap;margin:6px 0"><button type="button" id="previewFind" class="btn" style="font-size:11px;padding:5px">🔎 Find Haigen</button><button type="button" id="previewLook" class="btn" style="font-size:11px;padding:5px">🎨 Change look</button><button type="button" id="previewPond" class="btn" style="font-size:11px;padding:5px">🐸 Visit frog pond</button><button type="button" id="previewFriends" class="btn" style="font-size:11px;padding:5px">🐇 Meet Dylan &amp; Skölli</button><button type="button" id="previewCopySave" class="btn" style="font-size:11px;padding:5px">Use my V120 save</button><button type="button" id="previewStartFresh" class="btn" style="font-size:11px;padding:5px">New preview</button><button type="button" id="previewPerfToggle" class="btn" style="font-size:11px;padding:5px">📊 Performance: Off</button></div><div id="previewStats" style="max-width:260px;overflow-wrap:anywhere"></div></details>';
 document.body.appendChild(previewTools);const collisionButton=document.createElement('button');collisionButton.className='btn';collisionButton.textContent='Collision: '+(collisionAudit.enabled?'On':'Off');collisionButton.onclick=()=>{collisionAudit.enabled=!collisionAudit.enabled;collisionAudit.canvas=null;collisionButton.textContent='Collision: '+(collisionAudit.enabled?'On':'Off')};previewTools.querySelector('details div').appendChild(collisionButton);
 const perfPanel=document.createElement('div');perfPanel.id='haigenPerfPanel';perfPanel.style.cssText='position:fixed;z-index:30;right:9px;top:calc(env(safe-area-inset-top,0px) + 9px);max-width:min(88vw,270px);padding:8px 10px;border:1px solid #c7b47b;border-radius:8px;background:#102b25ed;color:#fff0cf;font:11px/1.45 ui-monospace,monospace;white-space:pre-line;pointer-events:none;display:none';document.body.appendChild(perfPanel);
 window.__haigenPerfDiag={enabled:false,frames:0,updateMs:0,renderMs:0,frameMs:[],frameGapMs:[],lastFrame:0,lastPanel:0,renderPanel(){const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;const mem=performance.memory&&Number.isFinite(performance.memory.usedJSHeapSize)?'Heap: '+(performance.memory.usedJSHeapSize/1048576).toFixed(1)+' MB':'Heap: unavailable in this browser';perfPanel.textContent='PERFORMANCE DIAGNOSTICS\nFPS: '+(1000/Math.max(1,avg(this.frameGapMs))).toFixed(1)+'\nFrame work: '+avg(this.frameMs).toFixed(2)+' ms avg\nUpdate: '+(this.updateMs/Math.max(1,this.frames)).toFixed(2)+' ms avg\nRender: '+(this.renderMs/Math.max(1,this.frames)).toFixed(2)+' ms avg\n'+mem+'\nSamples: '+this.frameMs.length;perfPanel.style.display=this.enabled?'block':'none'}};
 $('previewPerfToggle').onclick=()=>{const d=window.__haigenPerfDiag;d.enabled=!d.enabled;d.frames=0;d.updateMs=0;d.renderMs=0;d.frameMs=[];d.frameGapMs=[];d.lastFrame=0;d.lastPanel=0;$('previewPerfToggle').textContent='📊 Performance: '+(d.enabled?'On':'Off');perfPanel.style.display=d.enabled?'block':'none';if(d.enabled)d.renderPanel()};
 // Optional field guide for visual inspection. Never inserts artificial wildlife
 // into the actual map, changes the creature AI or writes to saved progress.
 const guideNames=['Skölli','Dylan','frog',...Object.keys(illustratedFaunaCells).filter(k=>k!=='frog'),...Object.keys(extraFaunaCells)];
 let guideIndex=0;
 const guide=document.createElement('div');guide.id='v126FieldGuide';
 guide.style.cssText='position:fixed;z-index:24;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,360px);background:#17372fe8;border:2px solid #c8b478;border-radius:14px;padding:12px;box-shadow:0 12px 36px #102722c2;color:#fff0cf;text-align:center;font:600 15px system-ui;display:none;pointer-events:auto';
 guide.innerHTML='<div style="font:700 18px Georgia,serif;margin-bottom:5px">🌲 Creature Field Guide</div><div id="guideName"></div><canvas id="guideCanvas" width="300" height="170" style="position:relative;display:block;pointer-events:none;width:100%;max-width:300px;height:auto;border-radius:8px;margin:8px auto;image-rendering:pixelated"></canvas><div style="display:flex;gap:6px;justify-content:center"><button type="button" id="guidePrev" class="btn" style="font-size:13px;min-height:36px">◀ Prev</button><button type="button" id="guideNext" class="btn" style="font-size:13px;min-height:36px">Next ▶</button><button type="button" id="guideClose" class="btn" style="font-size:13px;min-height:36px">✕ Close</button></div><div style="font-size:10px;opacity:.8;margin-top:6px">Original illustrated species, V126 animation art</div>';
 document.body.appendChild(guide);
 const guideButton=document.createElement('button');
 guideButton.id='previewGuide';guideButton.type='button';guideButton.className='btn';
 guideButton.style.cssText='font-size:11px;padding:5px';
 guideButton.textContent='🐾 Creature gallery';
 previewTools.querySelector('details > div').appendChild(guideButton);
 function drawV126Guide(){
  const kind=guideNames[guideIndex],g=$('guideCanvas').getContext('2d');
  g.imageSmoothingEnabled=false;
  g.fillStyle='#89a978';g.fillRect(0,0,300,170);
  g.fillStyle='#739466';g.fillRect(0,130,300,40);
  const draw=(im,sx,sy,sw,sh)=>{
   if(!im||('complete' in im&&!im.complete)||!(im.naturalWidth||im.width))return false;
   const large=kind==='bison'||kind==='stag'||kind==='goat';
   const h=large?130:kind==='butterfly'?115:135,w=large?166:kind==='butterfly'?125:147;
   g.drawImage(im,sx,sy,sw,sh,Math.round((300-w)/2),Math.round(133-h),w,h);
   return true;
  };
  let rendered=false;
  if(kind==='Skölli')rendered=draw(skolliAtlas,0,0,96,96);
  else if(kind==='Dylan')rendered=draw(approvedDylanAtlas,0,0,96,96);
  else if(kind==='frog'){
   const original=pixelFrog('#63a64b',true,7,false);
   rendered=draw(original,0,0,112,64);
  }else if(illustratedFaunaCells[kind]){
   const cell=illustratedFaunaCells[kind];
   rendered=draw(illustratedFaunaAtlas,cell[0]*96,cell[1]*76,96,76);
  }else if(extraFaunaCells[kind]){
   const cell=extraFaunaCells[kind];
   rendered=draw(illustratedExtraFauna,cell[0]*96,cell[1]*76,96,76);
  }
  $('guideName').textContent=(guideIndex+1)+' / '+guideNames.length+' · '+(kind==='frog'?'Original funny frog':kind);
  if(!rendered){g.fillStyle='#ece5ca';g.font='14px system-ui';g.fillText('Loading animal art…',78,84)}
  window.__v126GuideProbe={kind,index:guideIndex,total:guideNames.length,rendered};
 }
 $('previewGuide').onclick=()=>{
  previewTools.querySelector('details').open=false;
  guide.style.display='block';drawV126Guide();
 };
 $('guidePrev').onclick=()=>{guideIndex=(guideIndex-1+guideNames.length)%guideNames.length;drawV126Guide()};
 $('guideNext').onclick=()=>{guideIndex=(guideIndex+1)%guideNames.length;drawV126Guide()};
 $('guideClose').onclick=()=>{guide.style.display='none'};
 window.__v126GuideStatus=()=>({
  visible:guide.style.display!=='none',
  ...(window.__v126GuideProbe||{total:guideNames.length})
 });
 $('previewFind').onclick=()=>{
   // Keep the live V120 save and Haigen's world objects intact.
   look.x=0;look.y=0;cameraZoom=1;
   cam.x=state.x;cam.y=state.y;cameraReleaseAt=-1e9;
   notify('🔎 Camera centred on Haigen.');
 };
 $('previewLook').onclick=()=>toggleRebirthArt();
 $('previewFriends').onclick=()=>{
  // Companion art showcase is opt-in, preview only. Never alters quest or save data.
  for(const c of companions){
   if(c.kind!=='rabbit'&&c.kind!=='fox')continue;
   c.x=state.x+(c.kind==='rabbit'?-65:66);
   c.y=state.y+33;
   c.mode='watching';c.target=null;c.t=5000;
   c.anim=0;c.dir='down';
  }
  cam.x=state.x;cam.y=state.y;look.x=0;look.y=0;cameraReleaseAt=-1e9;
  const panel=previewTools.querySelector('details');if(panel)panel.open=false;
  notify('🐇 Dylan and Skölli are here!');
 };
 $('previewPond').onclick=()=>{
  // Dry bank of the original pond; only the V121 preview save is updated.
  const candidates=[
   {x:pond.x+pond.rx*1.4,y:pond.y},
   {x:pond.x+pond.rx*1.45,y:pond.y-80},
   {x:pond.x+pond.rx*1.45,y:pond.y+85},
   {x:pond.x,y:pond.y+pond.ry*1.5}
  ];
  const bank=candidates.find(q=>lakeLevel(q.x,q.y)>1.25&&islandDepth(q.x,q.y)>130&&!blockedBySolid(q.x,q.y))||candidates[0];
  leaveSkiffBehind();state.x=bank.x;state.y=bank.y;state.resting=false;state.autonomy=false;
  // Showcase the classic V65 leap sequence in the isolated preview without
  // changing the original frog lifecycle or saving temporary hop state.
  const nearby=frogs.filter(q=>Math.abs(q.x-bank.x)<500&&Math.abs(q.y-bank.y)<420);
  nearby.slice(0,5).forEach((q,i)=>{if(q.hopUntil<=time)q.hopAt=time+180+i*190});
  const helpPanel=previewTools.querySelector('details');if(helpPanel)helpPanel.open=false;
  state.playerInstruction=null;look.x=0;look.y=0;cameraZoom=1;
  cam.x=bank.x;cam.y=bank.y;cameraReleaseAt=-1e9;
  // Read-only snapshot for the preview's automated movement and frog tests.
  window.__haigenPondProbe={
   player:{x:state.x,y:state.y},
   liveFrogs:frogs.length,
   nearbyFrogs:frogs.filter(f=>Math.abs(f.x-cam.x)<500&&Math.abs(f.y-cam.y)<420).length,
   waterDepth:lakeLevel(state.x,state.y)
  };
  save();notify('🐸 Visiting the frog pond!');
 };
 $('previewCopySave').onclick=()=>{
   try{
    const live=localStorage.getItem('wandererTestSave');
    if(!live){notify('No existing V120 save found in this browser.');return}
    JSON.parse(live);localStorage.setItem('wandererV127PreviewSave',live);
    location.reload();
   }catch(e){notify('Unable to copy the V120 save. It has not been changed.')}
 };
 $('previewStartFresh').onclick=()=>{
   try{localStorage.removeItem('wandererV127PreviewSave')}catch(e){}
   location.reload();
 };
 function updatePreviewStats(){
  const el=$('previewStats');if(!el||!el.getClientRects().length)return;
  const loaded=haigenMovementReady?'V121 atlas':haigenApprovedAtlasReady?'V117 fallback':'procedural fallback';
  el.textContent='Haigen '+Math.round(state.x)+','+Math.round(state.y)+' · Camera '+Math.round(cam.x)+','+Math.round(cam.y)+' · Sprite '+loaded+' · '+(rbEnabled?'Pixel look':'Classic look')+'.';
 }
 setInterval(updatePreviewStats,850);
 // V123 browser-only art lab: exercise every held item and all swing poses
 // without touching user saves or adding anything to the normal game UI.
 if(new URLSearchParams(location.search).has('toolQA')){
  window.__haigenToolTest=(kind,progress=-1,dir='right')=>{
   const supported=['axe','pickaxe','shovel','torch','rod','net','hammer'];
   if(!supported.includes(kind))throw Error('Unsupported tool '+kind);
   state.autonomy=false;state.resting=false;state.equipped=kind;
   playerMotion.dir=dir;playerMotion.moving=false;
   haigenPreviousFacing=dir;haigenTurnFrom=dir;haigenTurnAt=-1e8;
   const actionKind=kind==='rod'?'cast':kind;
   haigenVisualAction=progress<0?null:{kind:actionKind,
    start:performance.now()-Math.min(.99,Math.max(0,progress))*2400,duration:2400};
   look.x=0;look.y=0;cam.x=state.x;cam.y=state.y;
   return {kind,progress,dir,previewOnly:true};
  };
 }
 // Atlas loader state is externally visible for browser visual regression.
 window.__v124ArtStatus=()=>({
  companions:illustratedCompanionReady,fauna:illustratedFaunaReady,
  extraFauna:illustratedExtraReady,
  sourceAnimals:Object.keys(illustratedFaunaCells).filter(k=>k!=='frog'),
  newBiomes:Object.keys(extraFaunaCells),
  companionsSheet:'Dylan + Skölli / 4 directions / 4 frames'
 });
 window.__v124PreviewQA=()=>{
  const companionsInView=companions.filter(c=>Math.abs(c.x-cam.x)<380&&Math.abs(c.y-cam.y)<370);
  return {
   art:window.__v124ArtStatus(),
   lastCompanion:window.__v124LastCompanion||null,
   lastFauna:window.__v124LastFauna||null,
   nearbyCompanions:companionsInView.map(c=>({kind:c.kind,x:c.x,y:c.y,mode:c.mode})),
   originalPondFrogs:frogs.length,
   player:{x:state.x,y:state.y},
   engineReady:window.__haigenWorldReady
  };
 };
 // Live art integrity snapshot. Report missing artwork instead of silently
// pretending the old placeholder graphics are the approved illustrations.
window.__haigenArtAudit=()=>({
 build:130,
 canonical:'haigen.html',
 approved:{
  haigen:!!(haigenMovementReady||haigenApprovedAtlasReady),
  dylan:!!approvedDylanReady,
  skolli:!!skolliAtlasReady,
  trails:!!paintedTrailsReady,
  woodlandFauna:!!illustratedFaunaReady,
  regionalFauna:!!illustratedExtraReady,
  wildlifeMotion:wildlifeMotionSheet.naturalWidth===576,
  regionOutfits:travelSheetReady,
  gloamjaw:!!window.__gloamQA?.().artReady
 },
 animal:window.__v126LastCreature||null,
 fox:window.__v126SkolliLastFrame||null,
 missing:[],
});
window.__haigenAssetReport=()=>{const x=window.__haigenArtAudit();x.missing=Object.entries(x.approved).filter(([,ok])=>!ok).map(([name])=>name);return x};
 // M1 foundations: every on-screen version/identity surface reads GAME_BUILD.
 const GAME_BUILD=485;
 const buildLabel='V'+GAME_BUILD;
 const buildBadge=document.getElementById('devVersion');
 buildBadge.textContent=buildLabel;
 buildBadge.title=buildLabel+' · Krakkle sprite atlas';
 const hudBuildBadge=document.getElementById('hudBuildBadge');
 if(hudBuildBadge)hudBuildBadge.textContent=buildLabel;
 document.title="Haigen's World "+buildLabel+" · Woodland Paths";
 window.__haigenBuild=GAME_BUILD;let availableBuild=GAME_BUILD;async function checkForUpdates(){try{const response=await fetch('./haigen-version.json?t='+Date.now(),{cache:'no-store'});if(!response.ok)return;const info=await response.json();const latest=Number(info.build)||0;if(latest>GAME_BUILD){availableBuild=latest;$('updateBanner').classList.add('show')}}catch(e){/* Offline play remains available. */}}
$('applyUpdateBtn').addEventListener('pointerup',e=>{e.preventDefault();save();const u=new URL(location.href);u.searchParams.set('v',String(availableBuild));u.searchParams.set('reload',String(Date.now()));location.replace(u.href)});
$('applyUpdateBtn').addEventListener('click',()=>{save();const u=new URL(location.href);u.searchParams.set('v',String(availableBuild));location.replace(u.href)});
$('laterUpdateBtn').addEventListener('pointerup',e=>{e.preventDefault();$('updateBanner').classList.remove('show')});
$('laterUpdateBtn').addEventListener('click',()=>$('updateBanner').classList.remove('show'));
setTimeout(checkForUpdates,5000);setInterval(checkForUpdates,60000);addEventListener('visibilitychange',()=>{if(!document.hidden)checkForUpdates()});


// V107 opt-in procedural audio: original music, region-specific ambience and small sound cues.
const soundProfiles={
 woodland:{root:50,seq:[0,null,3,7,10,null,7,3,12,null,7,5,3,null,0,5],voice:'sine',air:560,wind:.055},
 downs:{root:53,seq:[0,4,7,null,12,9,7,null,4,7,11,null,12,7,4,null],voice:'triangle',air:970,wind:.045},
 desert:{root:50,seq:[0,null,1,5,7,null,8,5,12,null,8,7,5,null,1,null],voice:'triangle',air:380,wind:.063},
 coast:{root:55,seq:[0,4,7,12,11,7,4,null,0,2,7,9,12,null,7,null],voice:'sine',air:1350,wind:.072},
 wasteland:{root:43,seq:[0,null,null,1,6,null,5,null,0,null,6,null,1,null,-5,null],voice:'triangle',air:220,wind:.078},
 snow:{root:48,seq:[0,null,7,null,12,null,5,null,3,null,12,null,7,null,0,null],voice:'sine',air:700,wind:.063},
 fen:{root:45,seq:[0,null,3,5,null,7,6,null,3,null,0,10,null,5,3,null],voice:'triangle',air:330,wind:.089}
};
let soundMode=0,soundCtx=null,soundMaster=null,soundBed=null,soundFilter=null;
let soundTimer=null,soundBeat=0,soundRegion='';
const soundButton=document.createElement('button');
soundButton.type='button';soundButton.id='soundBtn';soundButton.className='btn';
soundButton.title='Cycle through sound off, natural ambience and original music';
document.querySelector('.hud>.right').append(soundButton);
function soundArea(){return expandedRegion(state.x,state.y)?.id||'woodland'}
function soundLabel(){
 soundButton.textContent=['🔇 Sound off','🌬️ Ambience','🎶 Music + ambience'][soundMode];
 soundButton.setAttribute('aria-label','Sound mode: '+['off','environmental ambience','music and ambience'][soundMode]);
 soundButton.setAttribute('aria-pressed',String(soundMode>0));
}
function initialiseSound(){
 if(soundCtx)return true;
 const Ctor=window.AudioContext||window.webkitAudioContext;
 if(!Ctor)return false;
 soundCtx=new Ctor();soundMaster=soundCtx.createGain();soundMaster.gain.value=0;
 soundMaster.connect(soundCtx.destination);
 soundFilter=soundCtx.createBiquadFilter();soundFilter.type='lowpass';
 soundBed=soundCtx.createGain();soundBed.gain.value=0;
 soundFilter.connect(soundBed);soundBed.connect(soundMaster);
 const sr=soundCtx.sampleRate,buf=soundCtx.createBuffer(1,sr*2,sr),data=buf.getChannelData(0);
 let seed=97193;
 for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648-1)*.55}
 const wind=soundCtx.createBufferSource();wind.buffer=buf;wind.loop=true;wind.connect(soundFilter);wind.start();
 return true;
}
function soundTone(frequency,duration,volume,voice,finishFrequency){
 if(!soundCtx||soundCtx.state!=='running')return;
 const at=soundCtx.currentTime,osc=soundCtx.createOscillator(),gain=soundCtx.createGain();
 osc.type=voice||'sine';osc.frequency.setValueAtTime(frequency,at);
 if(finishFrequency)osc.frequency.exponentialRampToValueAtTime(Math.max(35,finishFrequency),at+duration*.7);
 gain.gain.setValueAtTime(.0001,at);
 gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),at+.055);
 gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
 osc.connect(gain);gain.connect(soundMaster);osc.start(at);osc.stop(at+duration+.04);
 osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
const soundLast=Object.create(null);
let woodlandCallUntil=0;
function woodlandWildlifeSound(kind,source){
 // Job 23: one brief, distance-faded call at a time, through the existing mute/master bus.
 if(!soundMode||!soundCtx||soundCtx.state!=='running'||document.hidden||!source)return;
 const distance=Math.hypot(source.x-state.x,source.y-state.y);
 if(distance>210)return;
 const now=performance.now();
 if(now<woodlandCallUntil||now-(soundLast[kind]||-999999)<9000)return;
 const volume=(1-distance/260)*.016;
 if(kind==='squirrel')soundTone(1250,.10,volume,'sine',1600);
 else if(kind==='deer')soundTone(225,.32,volume,'triangle',155);
 else return;
 soundLast[kind]=now;woodlandCallUntil=now+950;
}
function soundEffect(kind,source){
 if(!soundMode||!soundCtx||soundCtx.state!=='running'||document.hidden)return;
 if(source&&Math.hypot(source.x-state.x,source.y-state.y)>270)return;
 const now=performance.now(),spacing=['bird','frog','animal','chicken','duck','owl','wolf'].includes(kind)?2300:kind==='rooster'?8500:kind==='hurt'?750:kind==='chop'||kind==='swing'||kind==='metal'?160:500;
 if(now-(soundLast[kind]||-999999)<spacing)return;
 soundLast[kind]=now;
 if(kind==='hurt')soundTone(196,.28,.13,'sawtooth',82);
 else if(kind==='gather')soundTone(523,.17,.05,'sine',659);
 else if(kind==='chop'){soundTone(160,.13,.10,'triangle',90);soundTone(85,.19,.037,'sine',55)}
 else if(kind==='metal'){soundTone(920,.31,.077,'sine',520);soundTone(1440,.17,.029,'triangle',970)}
 else if(kind==='swing')soundTone(450,.17,.048,'triangle',160);
 else if(kind==='dig')soundTone(175,.2,.045,'sine',100);
 else if(kind==='hit')soundTone(125,.22,.07,'sawtooth',70);
 else if(kind==='rooster'){
  // Four-part original cock-a-doodle-doo, pitched and trembled like a real crow.
  const t=soundCtx.currentTime;
  [0,.19,.39,.66,.91].forEach((delay,i)=>{
   const osc=soundCtx.createOscillator(),gain=soundCtx.createGain(),at=t+delay;
   const pitch=[390,520,630,720,470][i],end=[530,670,780,570,300][i];
   osc.type='sawtooth';osc.frequency.setValueAtTime(pitch,at);
   osc.frequency.exponentialRampToValueAtTime(end,at+(i===3?.29:.19));
   gain.gain.setValueAtTime(.0001,at);
   gain.gain.exponentialRampToValueAtTime(.034,at+.035);
   gain.gain.exponentialRampToValueAtTime(.0001,at+(i===3?.32:.22));
   osc.connect(gain);gain.connect(soundMaster);osc.start(at);osc.stop(at+.35);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};
  });
 }
 else if(kind==='bird'){soundTone(900,.14,.022,'sine',1320);soundTone(1180,.19,.013,'sine',850)}
 else if(kind==='chicken'){soundTone(450,.12,.026,'triangle',320);soundTone(340,.14,.018,'triangle',290)}
 else if(kind==='duck'){soundTone(310,.22,.038,'sawtooth',220)}
 else if(kind==='owl'){soundTone(390,.45,.019,'sine',300);soundTone(330,.42,.017,'sine',250)}
 else if(kind==='wolf'){soundTone(240,.85,.03,'sawtooth',110)}
 else if(kind==='water'){soundTone(440,.27,.018,'sine',260)}
 else if(kind==='frog')soundTone(230,.17,.023,'triangle',185);
 else if(kind==='ash')soundTone(105,.56,.02,'triangle',70);
 else if(kind==='surf')soundTone(390,.38,.014,'sine',340);
 else if(kind==='animal'){
  const type=source?.kind||source?.type||'';
  const harsh=['wolf','boar','bison','stag','goat','fox','ashCreeper','scuttleback'].includes(type);
  soundTone(harsh?135:360,harsh?.41:.19,harsh?.055:.028,harsh?'sawtooth':'triangle',harsh?80:235);
 }
}
function nearbyWildlifeCall(){
 // Keep existing animal calls from overlapping the new woodland wildlife calls.
 if(soundArea()==='woodland'&&performance.now()<woodlandCallUntil)return;
 const nearAnimals=[...beasts,...regionalWildlife].filter(a=>animalAlive(a)&&dist(state,a)<195);
 if(nearAnimals.length&&Math.random()<.075){
  const before=soundLast.animal||0;
  soundEffect('animal',nearAnimals[Math.floor(Math.random()*nearAnimals.length)]);
  if(soundArea()==='woodland'&&(soundLast.animal||0)!==before)woodlandCallUntil=performance.now()+950;
 }
}
function soundPulse(){
 if(!soundMode||!soundCtx||soundCtx.state!=='running'||document.hidden)return;
 const biome=soundArea(),profile=soundProfiles[biome]||soundProfiles.woodland;
 if(soundRegion!==biome){soundRegion=biome;soundBeat=0}
 const now=soundCtx.currentTime,wet=state.weather?.mode==='rain';
 soundFilter.frequency.setTargetAtTime(profile.air*(wet?1.6:1),now,1.1);
 soundBed.gain.setTargetAtTime(profile.wind*(wet?1.35:1),now,1.1);
 if(soundMode===2){
  const semi=profile.seq[soundBeat%profile.seq.length];
  if(semi!==null){const hz=440*Math.pow(2,(profile.root+semi-69)/12);soundTone(hz,biome==='snow'?1.8:1.17,.055,profile.voice)}
  if(soundBeat%8===0){const hz=440*Math.pow(2,(profile.root-81)/12);soundTone(hz,4.3,.028,'sine')}
  soundBeat++;
 }
 if(biome==='woodland'){
  // Reuse the existing bird call; alternate rare squirrel/deer calls without overlap.
  if(performance.now()>woodlandCallUntil){
   const roll=Math.random();
   if(roll<.07){
    const bird=birds.find(b=>rbWoodland(b.x,b.y)&&dist(b,state)<180);
    if(bird){soundEffect('bird',bird);woodlandCallUntil=performance.now()+950}
   }else if(roll<.105){
    const squirrel=woodlandCritters.find(c=>c.kind==='squirrel'&&rbWoodland(c.x,c.y)&&dist(c,state)<185);
    woodlandWildlifeSound('squirrel',squirrel);
   }else if(roll<.13){
    const deer=woodlandDeer.find(d=>dist(d,state)<200);
    woodlandWildlifeSound('deer',deer);
   }
  }
 }else if(biome==='downs'){if(Math.random()<.10&&birds.some(b=>dist(b,state)<180))soundEffect('bird')}
 else if(biome==='fen'){if(Math.random()<.11&&regionalWildlife.some(a=>a.type==='frog'&&animalAlive(a)&&dist(a,state)<200))soundEffect('frog')}
 else if(biome==='wasteland'){if(Math.random()<.08)soundEffect('ash')}
 else if(biome==='coast'){if(Math.random()<.11)soundEffect('surf')}
 nearbyWildlifeCall();
}
function setSoundMode(next){
 soundMode=next;soundLabel();
 if(soundMode===0){
  if(soundTimer!==null){clearInterval(soundTimer);soundTimer=null}
  if(soundCtx){soundMaster.gain.setTargetAtTime(0,soundCtx.currentTime,.08);
   // Suspend after the short fade; keeps muted audio off the CPU.
   soundCtx.suspend().catch(()=>{})}
  return;
 }
 try{
  if(!initialiseSound()){soundMode=0;soundLabel();notify('🔇 Audio is unavailable in this browser.');return}
  soundCtx.resume().then(()=>{
   if(!soundMode)return;
   soundMaster.gain.setTargetAtTime(.7,soundCtx.currentTime,.13);
   if(soundTimer===null){soundPulse();soundTimer=setInterval(soundPulse,1300)}
  }).catch(()=>{soundMode=0;soundLabel();notify('🔇 Tap sound again to unlock audio.')});
 }catch(e){soundMode=0;soundLabel();notify('🔇 Audio is unavailable on this device.')}
}
soundButton.addEventListener('click',()=>setSoundMode((soundMode+1)%3));
document.addEventListener('visibilitychange',()=>{
 if(!soundCtx)return;
 if(document.hidden){soundCtx.suspend().catch(()=>{});return}
 if(soundMode)soundCtx.resume().then(()=>{if(soundMode)soundPulse()}).catch(()=>{});
});
soundLabel();

// Move existing buttons so their handlers and live labels remain intact.
const mobileLayout=matchMedia('(max-width:600px), (pointer:coarse) and (max-height:600px)');
const statsPanel=document.querySelector('.hud>.panel');
const statsToggle=document.createElement('button');statsToggle.className='stats-toggle';statsToggle.type='button';statsToggle.setAttribute('aria-expanded','false');statsToggle.setAttribute('aria-label','Show or hide full stats');statsPanel.prepend(statsToggle);
statsToggle.onclick=()=>{const expanded=statsPanel.classList.toggle('expanded');statsToggle.setAttribute('aria-expanded',String(expanded));};
const mobileMenu=document.createElement('details');mobileMenu.className='mobile-menu';mobileMenu.innerHTML='<summary class="btn">☰ Menu</summary><div class="mobile-menu-body"></div>';document.body.append(mobileMenu);
const menuBody=mobileMenu.querySelector('div');
menuBody.innerHTML='<div class="mobile-menu-main" aria-label="Main actions"></div><details class="mobile-menu-more"><summary class="btn">⚙️ More actions</summary><div class="mobile-menu-extra"></div></details>';
const menuMain=menuBody.querySelector('.mobile-menu-main');
const menuExtra=menuBody.querySelector('.mobile-menu-extra');
const menuMore=menuBody.querySelector('.mobile-menu-more');
mobileMenu.addEventListener('toggle',()=>{if(mobileMenu.open)silenceWorldToast()});
const primaryMenuIds=new Set(['modeBtn','packBtn','mapBtn','storyBtn','craftBtn','mailBtn']);
const secondaryButtons=[...document.querySelectorAll('.right .btn,.actions .btn')].filter(b=>!['interactBtn','useBtn'].includes(b.id));
const buttonHomes=secondaryButtons.map(button=>{const marker=document.createComment('button home');button.before(marker);return {button,marker};});
function applyMobileLayout(){
 mobileMenu.open=false;menuMore.open=false;
 for(const {button,marker} of buttonHomes){
  if(mobileLayout.matches)(primaryMenuIds.has(button.id)?menuMain:menuExtra).append(button);
  else marker.after(button);
 }
}
mobileLayout.addEventListener('change',applyMobileLayout);applyMobileLayout();
menuBody.addEventListener('click',e=>{if(e.target.closest('button'))mobileMenu.open=false;});
document.addEventListener('pointerdown',e=>{if(!mobileMenu.contains(e.target))mobileMenu.open=false;});
addEventListener('keydown',e=>{if(e.key==='Escape')mobileMenu.open=false;});
function updateCompactStats(){statsToggle.textContent=`🌲 Haigen · ❤️ ${Math.round(state.health)} · 💤 ${Math.round(state.energy)} · 🍲 ${Math.round(state.hunger)} ▾`;}
updateCompactStats();setInterval(updateCompactStats,500);

offlineProgress();devInitialAccess();$('artBtn').textContent=rbEnabled?'🎨 Classic look':'🎨 Rebirth look';renderHotbar();$('modeBtn').textContent=state.autonomy?'🎮 Take control':'🤖 Let Haigen play';$('autoTouchBtn').textContent=$('modeBtn').textContent;// V127 read-only interface bridge. All gameplay, character drawing and old saves remain isolated.
 window.__gloamPort={state,objects,woodlandDetails,toolSlots,recipes,craftCategories,beasts,regionalWildlife,ctx,
 snapshot:()=>({time,x:state.x,y:state.y,worldZoom:worldZoom(),cameraX:cam.x,cameraY:cam.y,width:W,height:H,dir:playerMotion.dir,collapsed:collapseRemaining>0}),
 animalAlive,hurtAnimal,takeDamage,notify,memory,save,equipTool,renderHotbar,startHaigenAction,soundEffect,close};
 window.__v127Bridge={
  focusHaigen:()=>{cam.x=state.x;cam.y=state.y;cameraDetached=true;return true},
  snapshot:()=>{
   const t=Math.max(0,Number(state.daytime)||0);
   return {
    x:state.x,y:state.y,
    health:state.health,energy:state.energy,hunger:state.hunger,mana:Number(state.mana)||0,
    day:1+Math.floor(t/180),
    phase:['Morning','Afternoon','Evening','Night'][Math.floor((t%180)/45)]||'Morning',
    stage:Number(state.story?.stage)||0,
    oldStreamQuestRetired:!!state.story?.oldStreamQuestRetired,
    equipped:state.equipped,wood:state.wood,stone:state.stone,
    berries:Number(state.berries)||0,mushrooms:Number(state.mushrooms)||0,food:Number(state.food)||0,
    dylanName:'Dylan',skolliSpecies:'fox'
   };
  },
  terrain:(x,y)=>islandTerrainRGB(x,y),
  portrait:()=>haigenMovementAtlas,
  toolCanvas:id=>haigenToolSprite(id),
  refreshTools:()=>renderHotbar()
 };

// V163 frog passenger HUD: visible catch status and one-tap habitat release.
const frogHud=document.createElement('div');
frogHud.id='frogPassengerHud';
frogHud.setAttribute('aria-live','polite');
frogHud.style.cssText='position:fixed;right:max(10px,env(safe-area-inset-right));top:clamp(175px,29dvh,310px);z-index:10020;display:none;box-sizing:border-box;align-items:center;gap:8px;padding:7px 9px;border:2px solid #b5c6a2;border-radius:9px;background:rgba(21,38,33,.95);color:#f1e9cc;font:600 12px system-ui,sans-serif;box-shadow:0 3px 12px #0008;width:max-content;max-width:min(190px,45vw);min-width:0;pointer-events:auto;overflow:hidden';
const frogIcon=document.createElement('canvas');frogIcon.width=40;frogIcon.height=40;frogIcon.style.cssText='display:block;position:static;inset:auto;width:40px;height:40px;min-width:40px;max-width:40px;flex:0 0 40px;object-fit:contain';frogIcon.setAttribute('aria-label','Frog in net');frogIcon.setAttribute('role','img');
const fg=frogIcon.getContext('2d');fg.imageSmoothingEnabled=false;
fg.fillStyle='#304d42';fg.fillRect(0,0,40,40);
fg.fillStyle='#668d51';fg.fillRect(8,16,24,15);fg.fillRect(12,12,16,9);fg.fillRect(5,22,8,9);fg.fillRect(27,22,8,9);
fg.fillStyle='#91ad6b';fg.fillRect(12,15,16,9);fg.fillRect(8,26,24,4);
fg.fillStyle='#e4d7a4';fg.fillRect(12,12,6,6);fg.fillRect(23,12,6,6);
fg.fillStyle='#1b2b28';fg.fillRect(14,13,3,4);fg.fillRect(25,13,3,4);
fg.fillStyle='#3d5a42';fg.fillRect(18,23,4,2);
const frogText=document.createElement('div');frogText.textContent='Frog in net';
const frogRelease=document.createElement('button');frogRelease.type='button';frogRelease.textContent='Release frog';frogRelease.style.cssText='display:none;min-height:38px;padding:6px;max-width:100%;white-space:normal;border:1px solid #b5c6a2;border-radius:6px;background:#53764d;color:white;font:700 13px system-ui;cursor:pointer';
frogRelease.addEventListener('click',()=>{if(state.carriedFrogId>=0)haigenUseNet();refreshFrogHud()});
const frogInfo=document.createElement('div');frogInfo.style.cssText='display:flex;flex-direction:column;gap:5px;min-width:0;max-width:125px;overflow-wrap:anywhere';frogInfo.append(frogText,frogRelease);frogHud.append(frogIcon,frogInfo);document.body.appendChild(frogHud);
let lastFrogReleaseReady=false;
function refreshFrogHud(){
 const f=state.carriedFrogId>=0?frogs[state.carriedFrogId]:null;
 frogHud.style.display=f?'flex':'none';
 if(!f){lastFrogReleaseReady=false;return}
 const desired={x:state.x+(playerMotion.dir==='left'?-52:52),y:state.y+12};
 const pos=frogReturnPoint(f,desired.x,desired.y);
 const ready=Math.hypot(pos.x-state.x,pos.y-state.y)<=150;
 frogRelease.style.display=ready?'block':'none';
 frogText.textContent=ready?'Frog in net · Safe to release':'Frog in net · Find pond or marsh';
 if(ready&&!lastFrogReleaseReady)notify('Frog habitat nearby. Tap Release frog!');
 lastFrogReleaseReady=ready;
}
setInterval(refreshFrogHud,300);refreshFrogHud();
 if(new URLSearchParams(location.search).get('resetEncounters')==='1'&&!state.encounterReset451){state.encounterReset451=true;const p=workshopPlan();Object.assign(p,{blueprint:false,hammer:false,built:false,metEinar:false,pouch:false,departed:false,repairStage:0});Object.assign(einar,{x:p.x-64,y:p.y+97,target:null,wait:0,moving:false});state.gloamBoss={hp:180,defeated:false,discovered:false,emerged:false};state.digPatches=(state.digPatches||[]).filter(q=>Math.hypot(q.x-775,q.y-2300)>50);if(state.equipped==='hammer')state.equipped='hands';renderHotbar();save();window.addEventListener('load',()=>{save();},{once:true});}
placeArtCart();restoreTrollPosition();relocateFarmStructures();try{const moved=JSON.parse((worldLayoutEditingPaused?null:localStorage.getItem(hwRealKey))||'{}')['named:troll-cave'];if(moved&&Number.isFinite(moved.x)&&Number.isFinite(moved.y)&&moved.x>=0&&moved.y>=0&&moved.x<=5000&&moved.y<=5000){trollStumpHome.x=moved.x;trollStumpHome.y=moved.y}}catch(e){}stumpPositionReady=true;requestAnimationFrame(frame);/* Clean Slate: retired one-off destructive survival test. */if(new URLSearchParams(location.search).get('activateHaigen')==='1'&&!state.autonomy){setAutonomy(true,true);}if(state.returnReport.length)setTimeout(showReturnReport,350);setTimeout(()=>notify(!state.campClearingDone?'🏕️ First task: clear 7 brush piles at camp with X Collect.':state.story.oldStreamQuestRetired?'🌲 Welcome back! Explore the Great Lake and the woodland trails.':state.story.stage===0?'🌲 Welcome! Explore the forest and listen for something strange near the pond.':'🌲 Welcome back! 📜 The Silent Pond quest awaits.'),700)})();
