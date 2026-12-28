/* Deterministic terrain, magic supply and building rules for Mothlight Vale. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenNikoSandbox=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const VERSION=1, STEP=500, MAX_CREDIT=3000, WIDTH=58, HEIGHT=36, MAX_PROJECTS=20, STOCK_CAP=120;
 const ARCHIVE_COUNT=128, ARCHIVE_CHARS=65536, MAX_SCAN=1024;
 const ACTORS=Object.freeze(['haigen','inca']);
 const TOPICS=Object.freeze(['wood','ships','yggdrasil']);
 const MATERIALS=Object.freeze(['wood','stone','fibre','clay','iron']);
 const ENTRY=Object.freeze({x:3,y:9}),NIKO=Object.freeze({x:14,y:12}),HEARTH=Object.freeze({x:14,y:14});
 const HOME=Object.freeze({x:12,y:10}), RELEASE=Object.freeze({x:18,y:15});
 const TREES=Object.freeze([[2,5,7,126],[5,4,8,142],[8,5,1,120],[15,4,4,145],[17,6,8,154],[20,7,7,124],[2,13,8,137],[6,15,7,120],[8,18,8,151],[11,17,1,120],[15,18,7,143],[19,18,8,147],[20,12,1,129],[19,3,8,130],[21,16,4,102]].map(Object.freeze));
 const cabin=(x,y)=>x>=10&&x<=14&&y>=6&&y<=9;
 const grove=(x,y)=>TREES.some(t=>t[0]===x&&t[1]===y);
 const species=Object.freeze(['butterfly','firefly']);
 const animalId=p=>typeof p==='string'&&/^[0-9]{1,7}:[0-9]{1,7}:[0-9]{1,7}$/.test(p);
 // Released specimens keep one original custody identity. Their bounded clock
 // drives continuous travel between real blossom sites; legacy saves begin at the jar.
 const ROAM_PERIOD=24000,ROAM_STEP=6000;
 const roamClock=v=>Number.isFinite(v)&&v>=0?v%ROAM_PERIOD:0;
 const bloom=i=>({x:Math.cos(i*2.39996)*(9+i%7*4),y:Math.sin(i*2.39996)*(9+i%7*4)*.7-2-i%5});
 function advanceReleasedWildlife(s,dt,{night=0,rain=0}={}){
  const h=s?.hideaway;if(!h||!Number.isFinite(dt)||dt<=0)return;
  for(const kind of species){
   const r=h.released[kind];if(!r)continue;
   const ms=roamClock(r.roamMs),part=ms%ROAM_STEP,step=Math.min(100,dt);
   // If conditions change mid-flight, finish that short journey and perch.
   // Never freeze a specimen in midair or start another flight in bad weather.
   const inactive=rain>.55||(kind==='butterfly'?night>.38:night<.27);
   r.roamMs=roamClock(ms+(inactive?(part>0&&part<4000?Math.min(step,4000-part):0):step));
  }
 }
 function releasedWildlifePose(s,kind,{calm=false}={}){
  const r=s?.hideaway?.released?.[kind];if(!r||!species.includes(kind))return null;
  const first=kind==='butterfly'?3:7,seed=Number(r.id.split(':')[2])%5;
  const points=[{x:0,y:-17},bloom(first+seed),bloom(first+seed+9),bloom(first+seed+18)];
  const ms=calm?4000:roamClock(r.roamMs),index=Math.floor(ms/ROAM_STEP),part=ms%ROAM_STEP,travel=Math.min(1,part/4000),f=travel*travel*(3-2*travel),a=points[index],b=points[(index+1)%4];
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f-Math.sin(Math.PI*f)*(kind==='butterfly'?11:7),perched:travel>=1,roamMs:ms};
 }
 const blankHideaway=()=>({cargo:null,released:{},trip:null,nextDay:0});
 function loadHideaway(raw){
  const h=blankHideaway();
  for(const kind of species){
   const r=raw?.released?.[kind];
   if(animalId(r?.id))h.released[kind]={id:r.id,roamMs:roamClock(r.roamMs)};
  }
  const r=raw?.cargo;
  if(species.includes(r?.kind)&&animalId(r.id)&&!h.released[r.kind])h.cargo={kind:r.kind,id:r.id};
  const t=raw?.trip,anchor=point(t?.anchor,4200);
  if(anchor?.x>=0&&anchor.y>=0&&anchor.y<3100)h.trip={anchor,leaveDay:Math.max(0,Number.isFinite(t.leaveDay)?t.leaveDay:0),releasedWait:0,restMs:Math.max(0,Math.min(120000,Number(t.restMs)||0))};
  h.nextDay=Math.max(0,Number.isFinite(raw?.nextDay)?raw.nextDay:0);
  return h;
 }
 function takeWildlife(h,kind,id){
  if(!h||h.trip||h.cargo||!species.includes(kind)||!animalId(id)||h.released[kind])return false;
  h.cargo={kind,id};return true;
 }
 function enterHideaway(s,anchor,leaveDay){
  const a=point(anchor,4200),h=s?.hideaway;
  if(!h||h.trip||!a||a.x<0||a.y<0||a.y>=3100||!Number.isFinite(leaveDay))return false;
  h.trip={anchor:a,leaveDay,releasedWait:0,restMs:0};s.mage={...ENTRY};return true;
 }
 function releaseWildlife(s){
  const h=s?.hideaway;
  if(!h?.trip||!h.cargo||distance(s.mage,RELEASE)>0)return false;
  const {kind,id}=h.cargo;
  h.released[kind]={id,roamMs:0};h.cargo=null;return true;
 }
 function leaveHideaway(s,nextDay){
  const h=s?.hideaway;
  if(!h?.trip||h.cargo||distance(s.mage,ENTRY)>0||!Number.isFinite(nextDay))return false;
  h.trip=null;h.nextDay=nextDay;return true;
 }
 const nodes=Object.freeze({wood:Object.freeze({x:4,y:15}),stone:Object.freeze({x:14,y:15}),fibre:Object.freeze({x:14,y:11})});
 const catalog=Object.freeze({
  longhouse:Object.freeze({name:'Timber longhouse',culture:'historical',topic:'wood',size:[6,3],work:15,cost:{wood:8,stone:2,fibre:3},condition:'meadow',evidence:'https://trelleborgsmuseer.se/en/viking-museum-trelleborgen/'}),
  clinker:Object.freeze({name:'Clinker-built boat',culture:'historical',topic:'ships',size:[4,2],work:12,cost:{wood:6,stone:0,fibre:3},condition:'bank',evidence:'https://www.vikingeskibsmuseet.dk/en/professions/boatyard/building-projects/the-viking-ship-skuldelev-3'}),
  worldtree:Object.freeze({name:'World Tree grove',culture:'myth-inspired',topic:'yggdrasil',size:[3,3],work:9,cost:{wood:2,stone:4,fibre:2},condition:'meadow',evidence:null}),
  jetty:Object.freeze({name:'Lake jetty',culture:'historical',topic:'ships',size:[5,2],work:15,cost:{wood:10,stone:2,fibre:4},condition:'water',evidence:null}),
  workshop:Object.freeze({name:'Timber workshop',culture:'historical',topic:'wood',size:[5,3],work:18,cost:{wood:10,stone:2,fibre:4,iron:3},condition:'meadow',evidence:null}),
  kiln:Object.freeze({name:'Clay firing hearth',culture:'historical',topic:'wood',size:[3,3],work:13,cost:{wood:3,stone:5,clay:8},condition:'meadow',evidence:null}),
  waystone:Object.freeze({name:'Runic waystone',culture:'myth-inspired',topic:'yggdrasil',size:[2,3],work:12,cost:{stone:9,fibre:2,iron:1},condition:'meadow',evidence:null}),
  shelter:Object.freeze({name:'Lakeside shelter',culture:'historical',topic:'wood',size:[4,2],work:10,cost:{wood:7,fibre:4,clay:2},condition:'bank',evidence:null}),
  lockbox:Object.freeze({name:'Iron-bound timber chest',culture:'historical',topic:'wood',size:[2,1],work:7,cost:{wood:3,iron:3},condition:'meadow',evidence:null}),
  garden:Object.freeze({name:'Sacred herb garden',culture:'myth-inspired',topic:'yggdrasil',size:[4,3],work:9,cost:{wood:2,stone:4,fibre:3,clay:2},condition:'meadow',evidence:null})
 });
 for(const r of Object.values(catalog)){Object.freeze(r.size);Object.freeze(r.cost);}
 const goals={haigen:['clinker','longhouse','worldtree','jetty','workshop','shelter','kiln','waystone','lockbox','garden'],inca:['worldtree','longhouse','clinker','garden','waystone','shelter','kiln','jetty','workshop','lockbox']};
 const adjacent=Object.freeze([[1,0],[0,1],[-1,0],[0,-1]]);
 const phases=new Set(['gathering','building','complete']);
 const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
 const int=(v,min,max,fallback=min)=>Number.isSafeInteger(v)&&v>=min&&v<=max?v:fallback;
 const point=(p,limit)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=limit&&Math.abs(p.y)<=limit?{x:p.x,y:p.y}:null;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 // Keep every previously legal tile and the first lake edge at the old coordinates.
 // A wide southern meadow connects the expanded eastern shore to the return arch.
 const westShore=y=>y<=17?22:y<=20?23:y<=24?25:y<=27?28:32;
 const eastShore=y=>y<6?39+y:y<19?48+Math.floor((y-6)/4):y<25?51:y<27?48:45;
 function landscape(x,y){
  if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||y<1||x>=WIDTH-1||y>=HEIGHT-1)return 'boundary';
  if(y<=29&&x>=westShore(y)&&x<eastShore(y))return 'water';
  if(y<=29&&(x>=westShore(y)-4&&x<westShore(y)||x>=eastShore(y)&&x<eastShore(y)+3))return 'bank';
  if(y>=30&&y<=31&&x>=29&&x<=48)return 'bank';
  return 'meadow';
 }
 const spawn=()=>({haigen:{x:5,y:8},inca:{x:5,y:10}});
 const emptyStock=()=>Object.fromEntries(MATERIALS.map(k=>[k,0]));
 const startingIntent=()=>({mode:'free',project:null});
 const blank=()=>({version:VERSION,portal:null,arrivals:{haigen:null,inca:null},settlers:{haigen:false,inca:false},positions:spawn(),knowledge:{haigen:[],inca:[]},stock:{haigen:emptyStock(),inca:emptyStock()},intent:{haigen:startingIntent(),inca:startingIntent()},projects:[],archivedProjects:[],mage:{...NIKO},credit:0});
 const dryTile=(x,y)=>['meadow','bank'].includes(landscape(x,y));
 const materialKeys=r=>Object.keys(r.cost);
 const workPoint=p=>({x:p.x,y:p.y+catalog[p.id].size[1]});
 const isDeck=p=>catalog[p.id].condition==='water';
 function permitTerrain(r,x,y,i,j){
  const ground=landscape(i,j);
  if(r.condition==='water')return i===x?ground==='bank':ground==='water';
  return ground===r.condition;
 }
 function canBuild(s,id,x,y){
  if(s.hideaway||!own(catalog,id)||!Number.isInteger(x)||!Number.isInteger(y))return false;
  const r=catalog[id],[w,h]=r.size;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
   if(!permitTerrain(r,x,y,i,j)||distance({x:i,y:j},ENTRY)<=3||Object.values(nodes).some(p=>distance({x:i,y:j},p)<=1))return false;
  }
  if(r.condition==='bank'&&!Array.from({length:h},(_,j)=>landscape(x+w,y+j)).every(t=>t==='water'))return false;
  if(!s.projects.every(p=>{
   const [pw,ph]=catalog[p.id].size;
   return x+w<p.x||p.x+pw<x||y+h<p.y||p.y+ph<y;
  }))return false;
  // Assume every project will finish solid, and reserve its work point.
  // No combination may seal the gate, cut off materials or wall in a worker.
  const withProposed=[...s.projects,{id,x,y}];
  const required=[NIKO,HEARTH,...Object.values(nodes),...Object.values(spawn()),...withProposed.map(workPoint)];
  const key=p=>p.y*WIDTH+p.x, q=[ENTRY], seen=new Uint8Array(WIDTH*HEIGHT);seen[key(ENTRY)]=1;
  const reach=p=>landscape(p.x,p.y)!=='boundary'&&(dryTile(p.x,p.y)||withProposed.some(r=>isDeck(r)&&footprintContains(r,p)))&&
   !withProposed.some(r=>!isDeck(r)&&footprintContains(r,p));
  if(required.some(p=>!reach(p)))return false;
  const missing=new Set(required.map(key));
  for(let i=0;i<q.length;i++){
   const p=q[i];missing.delete(key(p));if(!missing.size)return true;
   for(const d of adjacent){
    const n={x:p.x+d[0],y:p.y+d[1]},k=key(n);
    if(!seen[k]&&reach(n)){seen[k]=1;q.push(n);}
   }
  }
  return false;
 }
 // Archived records are opaque save data. Never use them for building, rendering,
 // economy or navigation. Refuse to overwrite the original if retention exceeds its budget.
 function protectSave(s){
  Object.defineProperty(s,'saveProtected',{value:true,enumerable:false});
 }
 function retainProjects(s){
  let chars=0;
  return (p)=>{
   if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.id!=='string'||!p.id||!ACTORS.includes(p.owner)||
      !Number.isSafeInteger(p.x)||!Number.isSafeInteger(p.y))return;
   let data;
   try{data=JSON.stringify(p);}catch(_){protectSave(s);return;}
   if(!data||s.archivedProjects.length>=ARCHIVE_COUNT||chars+data.length>ARCHIVE_CHARS){protectSave(s);return;}
   s.archivedProjects.push(JSON.parse(data));chars+=data.length;
  };
 }
 function load(raw,{hideaway=false}={}){
  const s=blank();
  if(hideaway||raw?.hideaway)s.hideaway=loadHideaway(raw?.hideaway);
  if(!raw||raw.version!==VERSION){
   if(Number.isSafeInteger(raw?.version)&&raw.version>VERSION)protectSave(s);
   return s;
  }
  const anchor=point(raw.portal?.anchor,30000);
  if(raw.portal?.open===true&&anchor)s.portal={open:true,anchor};
  for(const who of ACTORS){
   s.arrivals[who]=s.portal?point(raw.arrivals?.[who],30000):null;
   s.settlers[who]=!!(s.portal&&raw.settlers?.[who]===true);
   const rawPos=point(raw.positions?.[who],WIDTH);
   if(rawPos&&landscape(rawPos.x,rawPos.y)!=='boundary')s.positions[who]=rawPos;
   for(const k of MATERIALS)s.stock[who][k]=int(raw.stock?.[who]?.[k],0,STOCK_CAP);
   if(Array.isArray(raw.knowledge?.[who]))s.knowledge[who]=TOPICS.filter(k=>raw.knowledge[who].includes(k));
  }
  const retain=retainProjects(s);
  // Unknown or excess entries must not occupy the active quota before valid projects.
  for(const records of [raw.archivedProjects,raw.projects]){
   if(!Array.isArray(records))continue;
   if(records.length>MAX_SCAN)protectSave(s);
   for(let i=0;i<Math.min(MAX_SCAN,records.length);i++){
    const p=records[i];
    if(records===raw.archivedProjects||s.hideaway||!s.portal||s.projects.length>=MAX_PROJECTS||
       !p||!ACTORS.includes(p.owner)||!own(catalog,p.id)||(own(p,'recipeVersion')&&p.recipeVersion!==1)||
       !phases.has(p.phase)||s.projects.some(q=>q.owner===p.owner&&q.id===p.id)||
       !s.knowledge[p.owner].includes(catalog[p.id].topic)||!canBuild(s,p.id,p.x,p.y)){
     retain(p);continue;
    }
    const recipe=catalog[p.id], keys=materialKeys(recipe), used=Object.fromEntries(keys.map(k=>[k,int(p.used?.[k],0,recipe.cost[k])]));
    const spent=keys.every(k=>used[k]===recipe.cost[k]);
    const work=spent?int(p.work,0,recipe.work):0;
    const phase=!spent?'gathering':work===recipe.work?'complete':'building';
    s.projects.push({id:p.id,owner:p.owner,x:p.x,y:p.y,used,work,phase});
   }
  }
  // Older saves start at the hearth. The saved mage cannot appear inside a completed build.
  const mage=point(raw.mage,WIDTH);
  if(mage&&walkable(s,mage.x,mage.y))s.mage=mage;
  if(s.hideaway?.trip&&!walkable(s,s.mage.x,s.mage.y))s.mage={...ENTRY};
  // Never restore a worker inside a new footprint.
  for(const who of ACTORS){
   if(!walkable(s,s.positions[who].x,s.positions[who].y))s.positions[who]=spawn()[who];
   const old=raw.intent?.[who];
   if(old?.mode==='paused'||old?.mode==='focused')s.intent[who].mode=old.mode;
   if(s.projects.some(p=>p.owner===who&&p.id===old?.project&&p.phase!=='complete'))s.intent[who].project=old.project;
   if(s.intent[who].mode==='focused'&&!s.intent[who].project)s.intent[who].mode='paused';
  }
  return s;
 }
 function isOpenClearing(anchor,walkablePoint){
  if(!point(anchor,29800)||typeof walkablePoint!=='function')return false;
  if(!walkablePoint(anchor.x,anchor.y))return false;
  for(const r of [32,64,96])for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   if(!walkablePoint(anchor.x+Math.cos(a)*r,anchor.y+Math.sin(a)*r))return false;
  }
  return true;
 }
 function request(who,actor,niko){
  if(!ACTORS.includes(who)||!point(actor,30000)||!point(niko,30000)||distance(actor,niko)>106)return null;
  return {who,stage:'following',anchor:null,castMs:0,ageMs:0};
 }
 function advanceInvitation(inv,dt,frame){
  if(!inv||inv.stage==='cancelled'||inv.stage==='open')return inv?.stage??'idle';
  const elapsed=Number.isFinite(dt)?Math.min(200,Math.max(0,dt)):0;
  inv.ageMs+=elapsed;
  if(!frame||frame.incompatible||inv.ageMs>45000||!point(frame.actor,30000)||!point(frame.niko,30000)||distance(frame.actor,frame.niko)>680)
   return (inv.stage='cancelled');
  if(inv.stage==='following'){
   if(distance(frame.actor,frame.niko)>104||!isOpenClearing(frame.actor,frame.walkable))return inv.stage;
   inv.anchor=point(frame.actor,30000);inv.stage='casting';inv.castMs=0;
   return inv.stage;
  }
  if(distance(frame.actor,inv.anchor)>114||distance(frame.niko,inv.anchor)>126||!isOpenClearing(inv.anchor,frame.walkable))return (inv.stage='cancelled');
  inv.castMs+=elapsed;
  if(inv.castMs>=800)inv.stage='open';
  return inv.stage;
 }
 function open(s,inv){
  if(s.portal||inv?.stage!=='open'||!point(inv.anchor,30000))return false;
  s.portal={open:true,anchor:{...inv.anchor}};return true;
 }
 // Adapter verifies actual stone proximity and existing authored lore records.
 function noteStudy(s,who,topic,proof){
  if(!ACTORS.includes(who)||!TOPICS.includes(topic)||proof?.nearStone!==true||proof?.authoredStoneLesson!==true||s.knowledge[who].includes(topic))return false;
  s.knowledge[who]=TOPICS.filter(t=>t===topic||s.knowledge[who].includes(t));return true;
 }
 function enter(s,who,from,reachable){
  if(!s.portal||!ACTORS.includes(who)||s.arrivals[who]||!point(from,30000)||distance(from,s.portal.anchor)>112||
     typeof reachable!=='function'||!reachable(from.x,from.y))return false;
  s.arrivals[who]={...from};s.settlers[who]=true;s.positions[who]=spawn()[who];return true;
 }
 function exit(s,who,walkablePoint,knownDryFallback){
  if(!ACTORS.includes(who)||!s.arrivals[who]||typeof walkablePoint!=='function')return null;
  const p=s.arrivals[who], candidates=[p,s.portal?.anchor,knownDryFallback].map(q=>point(q,30000));
  for(const at of candidates)if(at&&walkablePoint(at.x,at.y)){s.arrivals[who]=null;return at;}
  return null; // host keeps player in sandbox and visible Return available
 }
 function findPlot(s,id){
  const r=catalog[id], [w,h]=r.size;
  const rows=Array.from({length:HEIGHT-h-2},(_,i)=>i+2).sort((a,b)=>Math.abs(a-6)-Math.abs(b-6));
  const side=r.condition==='bank'||r.condition==='water';
  for(const y of rows){
   if(side){
    const x=westShore(y)-(r.condition==='water'?1:w);
    if(canBuild(s,id,x,y))return {x,y};
   }else for(let x=3;x<WIDTH-w;x++)if(canBuild(s,id,x,y))return {x,y};
  }
  return null;
 }
 function makeProject(s,who,id,tile=null){
  if(!own(catalog,id)||s.projects.length>=MAX_PROJECTS||!s.knowledge[who].includes(catalog[id].topic))return null;
  if(s.projects.some(p=>p.owner===who&&p.id===id))return null;
  const loc=tile?(canBuild(s,id,tile.x,tile.y)?{x:tile.x,y:tile.y}:null):findPlot(s,id);
  if(!loc)return null;
  const used=Object.fromEntries(materialKeys(catalog[id]).map(k=>[k,0]));
  const p={id,owner:who,...loc,used,work:0,phase:'gathering'};s.projects.push(p);
  return p;
 }
 function next(s,who){
  const intent=s.intent[who];
  if(intent.mode==='paused')return null;
  let p=s.projects.find(p=>p.owner===who&&p.id===intent.project&&p.phase!=='complete');
  if(p||intent.mode==='focused')return p;
  p=s.projects.find(p=>p.owner===who&&p.phase!=='complete');
  if(p)return p;
  for(const id of goals[who])if((p=makeProject(s,who,id)))return p;
  return null;
 }
 function chooseProject(s,who,id,tile=null){
  if(!ACTORS.includes(who)||!s.arrivals[who]||!own(catalog,id))return false;
  let p=s.projects.find(p=>p.owner===who&&p.id===id&&p.phase!=='complete');
  if(p&&tile&&(p.x!==tile.x||p.y!==tile.y))return false;
  if(!p)p=makeProject(s,who,id,tile);
  if(!p)return false;
  s.intent[who]={mode:'focused',project:id};return true;
 }
 function setFocus(s,who,enabled){
  if(!ACTORS.includes(who)||!s.arrivals[who]||typeof enabled!=='boolean')return false;
  if(!enabled)return setFree(s,who);
  const before=s.intent[who],p=s.projects.find(p=>p.owner===who&&p.id===before.project&&p.phase!=='complete')||
   s.projects.find(p=>p.owner===who&&p.phase!=='complete');
  if(!p)return false;
  s.intent[who]={mode:'focused',project:p.id};return true;
 }
 function setFree(s,who,enabled=true){
  if(!ACTORS.includes(who)||!s.arrivals[who]||typeof enabled!=='boolean')return false;
  s.intent[who]=enabled?startingIntent():{mode:'paused',project:null};return true;
 }
 function generate(s,who,material,quantity){
  if(!MATERIALS.includes(material)||!Number.isSafeInteger(quantity)||quantity<=0)return 0;
  const stock=s.stock[who], amount=Math.min(quantity,STOCK_CAP-stock[material]);
  stock[material]+=amount;return amount;
 }
 function supply(s,who,material,quantity=1){
  if(!ACTORS.includes(who)||!s.arrivals[who]||distance(s.positions[who],s.mage)>2)return 0;
  return generate(s,who,material,quantity);
 }
 function nextStep(s,from,to){
  if(!from||!to||!walkable(s,from.x,from.y)||!walkable(s,to.x,to.y))return null;
  if(from.x===to.x&&from.y===to.y)return {x:from.x,y:from.y};
  const q=[{...from,first:null}],seen=new Uint8Array(WIDTH*HEIGHT);seen[from.y*WIDTH+from.x]=1;
  for(let i=0;i<q.length;i++){
   const p=q[i];
   for(const [dx,dy] of adjacent){
    const x=p.x+dx,y=p.y+dy,key=y*WIDTH+x;
    if(seen[key]||!walkable(s,x,y))continue;
    const first=p.first||{x,y};
    if(x===to.x&&y===to.y)return first;
    seen[key]=1;q.push({x,y,first});
   }
  }
  return null;
 }
 function walkToward(s,who,at){
  const pos=s.positions[who];
  if(pos.x===at.x&&pos.y===at.y)return true;
  const next=nextStep(s,pos,at);if(next)s.positions[who]=next;
  return false;
 }
 function footprintContains(p,q){const [w,h]=catalog[p.id].size;return q.x>=p.x&&q.y>=p.y&&q.x<p.x+w&&q.y<p.y+h;}
 function step(s,who,events,mentor){
  const p=next(s,who);if(!p)return;
  const r=catalog[p.id],builder=s.positions[who];
  if(mentor){
   // Give the finished builder space instead of stacking both sprites at the work mark.
   let move=null;
   if(p.phase==='building'&&distance(builder,workPoint(p))===0){
    for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){
     const at={x:builder.x+dx,y:builder.y+dy};
     if(footprintContains(p,at)||!walkable(s,at.x,at.y))continue;
     if(distance(s.mage,at)===0)break;
     move=nextStep(s,s.mage,at);
     if(move)break;
    }
   }else if(distance(s.mage,builder)>1.45||!isDeck(p)&&footprintContains(p,s.mage))move=nextStep(s,s.mage,builder);
   if(move)s.mage=move;
  }
  if(p.phase==='gathering'){
   const keys=materialKeys(r),material=keys.find(k=>p.used[k]<r.cost[k]);
   if(material){
    if(!s.stock[who][material]){
     // When accompanying a builder, Niko walks over instead of conjuring remotely.
     if(mentor?distance(s.mage,builder)>1.45:!walkToward(s,who,s.mage))return;
     generate(s,who,material,r.cost[material]-p.used[material]);
     return;
    }
    s.stock[who][material]--;p.used[material]++;
   }
   if(!keys.some(k=>p.used[k]<r.cost[k]))p.phase='building';
   return;
  }
  const at=workPoint(p);
  if(!walkToward(s,who,at))return;
  // Do not complete a solid footprint under a visitor. Wait for them to move.
  if(!isDeck(p)&&p.work+1>=r.work&&(footprintContains(p,s.mage)||ACTORS.some(a=>s.settlers[a]&&footprintContains(p,s.positions[a]))))return;
  p.work++;
  if(p.work>=r.work){
   p.phase='complete';
   if(s.intent[who].mode==='focused')s.intent[who]={mode:'paused',project:null};
   events.push({type:'completed',who,id:p.id,x:p.x,y:p.y});
  }
 }
 function advance(s,activeMs,{manual=null,paused=false,active=null,mentor=false}={}){
  if(s.hideaway||!s.portal||paused||!s.settlers.haigen&&!s.settlers.inca)return [];
  s.credit=Math.min(MAX_CREDIT,s.credit+(Number.isFinite(activeMs)?Math.max(0,Math.min(activeMs,MAX_CREDIT)):0));
  const events=[];
  while(s.credit>=STEP){
   s.credit-=STEP;
   for(const who of ACTORS)if(s.settlers[who]&&who!==manual&&(!active||who===active))step(s,who,events,mentor&&who===active);
  }
  return events;
 }
 function walkable(s,x,y){
  const ground=landscape(x,y);
  if(ground==='boundary'||s.hideaway&&(cabin(x,y)||grove(x,y)))return false;
  const completed=s.projects.find(p=>p.phase==='complete'&&footprintContains(p,{x,y}));
  if(completed)return isDeck(completed);
  return ground!=='water';
 }
 function move(s,who,dx,dy){
  if(!ACTORS.includes(who)||!s.arrivals[who]||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return false;
  const p=s.positions[who], x=p.x+dx,y=p.y+dy;
  if(!walkable(s,x,y))return false;
  s.positions[who]={x,y};return true;
 }
 return Object.freeze({VERSION,WIDTH,HEIGHT,ENTRY,NIKO,HEARTH,HOME,RELEASE,TREES,takeWildlife,enterHideaway,releaseWildlife,leaveHideaway,advanceReleasedWildlife,releasedWildlifePose,MATERIALS,STOCK_CAP,nodes,catalog,blank,load,isOpenClearing,request,advanceInvitation,open,noteStudy,enter,exit,advance,move,landscape,canBuild,walkable,chooseProject,setFocus,setFree,supply,nextStep});
});
