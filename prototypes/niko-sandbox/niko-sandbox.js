/* Standalone deterministic rules for the Mothkeeper's Clearing prototype. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenNikoSandbox=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const VERSION=1, STEP=500, MAX_CREDIT=3000, WIDTH=26, HEIGHT=18, MAX_PROJECTS=6;
 const ACTORS=Object.freeze(['haigen','inca']);
 const TOPICS=Object.freeze(['wood','ships','yggdrasil']);
 const MATERIALS=Object.freeze(['wood','stone','fibre']);
 const ENTRY=Object.freeze({x:3,y:9});
 const nodes=Object.freeze({wood:Object.freeze({x:4,y:15}),stone:Object.freeze({x:14,y:15}),fibre:Object.freeze({x:14,y:11})});
 const catalog=Object.freeze({
  longhouse:Object.freeze({name:'Timber longhouse',culture:'historical',topic:'wood',size:[6,3],work:15,cost:{wood:8,stone:2,fibre:3},condition:'meadow',evidence:'https://trelleborgsmuseer.se/en/viking-museum-trelleborgen/'}),
  clinker:Object.freeze({name:'Clinker-built boat',culture:'historical',topic:'ships',size:[4,2],work:12,cost:{wood:6,stone:0,fibre:3},condition:'bank',evidence:'https://www.vikingeskibsmuseet.dk/en/professions/boatyard/building-projects/the-viking-ship-skuldelev-3'}),
  worldtree:Object.freeze({name:'World Tree grove',culture:'myth-inspired',topic:'yggdrasil',size:[3,3],work:9,cost:{wood:2,stone:4,fibre:2},condition:'meadow',evidence:null})
 });
 for(const r of Object.values(catalog)){Object.freeze(r.size);Object.freeze(r.cost);}
 const goals={haigen:['clinker','longhouse','worldtree'],inca:['worldtree','longhouse','clinker']};
 const adjacent=Object.freeze([[1,0],[0,1],[-1,0],[0,-1]]);
 const phases=new Set(['gathering','building','complete']);
 const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
 const int=(v,min,max,fallback=min)=>Number.isSafeInteger(v)&&v>=min&&v<=max?v:fallback;
 const point=(p,limit)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=limit&&Math.abs(p.y)<=limit?{x:p.x,y:p.y}:null;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const landscape=(x,y)=>x<1||y<1||x>=WIDTH-1||y>=HEIGHT-1?'boundary':x>=22?'water':x>=18?'bank':'meadow';
 const spawn=()=>({haigen:{x:5,y:8},inca:{x:5,y:10}});
 const blank=()=>({version:VERSION,portal:null,arrivals:{haigen:null,inca:null},settlers:{haigen:false,inca:false},positions:spawn(),knowledge:{haigen:[],inca:[]},projects:[],credit:0});
 function inBounds(p){return p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&['meadow','bank'].includes(landscape(p.x,p.y));}
 function canBuild(s,id,x,y){
  if(!own(catalog,id)||!Number.isInteger(x)||!Number.isInteger(y))return false;
  const r=catalog[id],[w,h]=r.size;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
   if(landscape(i,j)==='boundary'||landscape(i,j)==='water'||distance({x:i,y:j},ENTRY)<=3||MATERIALS.some(k=>distance({x:i,y:j},nodes[k])<=1))return false;
   if((r.condition==='meadow')!==(landscape(i,j)==='meadow'))return false;
  }
  if(r.condition==='bank'&&x+w!==22)return false;
  if(!s.projects.every(p=>{
   const [pw,ph]=catalog[p.id].size;
   return x+w<p.x||p.x+pw<x||y+h<p.y||p.y+ph<y;
  }))return false;
  // Assume every project will finish solid, and reserve its work point.
  // No combination may seal the gate, cut off materials or wall in a worker.
  const withProposed=[...s.projects,{id,x,y}];
  const required=[...Object.values(nodes),...Object.values(spawn()),...withProposed.map(p=>({x:p.x,y:p.y+catalog[p.id].size[1]}))];
  const key=p=>p.y*WIDTH+p.x, q=[ENTRY], seen=new Set([key(ENTRY)]);
  const reach=p=>inBounds(p)&&!withProposed.some(r=>footprintContains(r,p));
  if(required.some(p=>!reach(p)))return false;
  const missing=new Set(required.map(key));
  for(let i=0;i<q.length;i++){
   const p=q[i];missing.delete(key(p));if(!missing.size)return true;
   for(const d of adjacent){
    const n={x:p.x+d[0],y:p.y+d[1]},k=key(n);
    if(!seen.has(k)&&reach(n)){seen.add(k);q.push(n);}
   }
  }
  return false;
 }
 // Keep persisted data finite and transparent; never store functions, arbitrary HTML,
 // unknown blueprints, saved wall-clock schedules or just-issued travel tokens.
 function load(raw){
  const s=blank();
  if(!raw||raw.version!==VERSION)return s;
  const anchor=point(raw.portal?.anchor,30000);
  if(raw.portal?.open===true&&anchor)s.portal={open:true,anchor};
  for(const who of ACTORS){
   s.arrivals[who]=s.portal?point(raw.arrivals?.[who],30000):null;
   s.settlers[who]=!!(s.portal&&raw.settlers?.[who]===true);
   if(inBounds(raw.positions?.[who]))s.positions[who]=point(raw.positions[who],WIDTH);
   if(Array.isArray(raw.knowledge?.[who]))s.knowledge[who]=TOPICS.filter(k=>raw.knowledge[who].includes(k));
  }
  if(Array.isArray(raw.projects)&&s.portal)for(const p of raw.projects.slice(0,MAX_PROJECTS)){
   if(!p||!ACTORS.includes(p.owner)||!own(catalog,p.id)||!phases.has(p.phase)||!canBuild(s,p.id,p.x,p.y)||
      s.projects.some(q=>q.owner===p.owner&&q.id===p.id)||
      !s.knowledge[p.owner].includes(catalog[p.id].topic))continue;
   const recipe=catalog[p.id], used=Object.fromEntries(MATERIALS.map(k=>[k,int(p.used?.[k],0,recipe.cost[k])]));
   const spent=MATERIALS.every(k=>used[k]===recipe.cost[k]);
   const work=spent?int(p.work,0,recipe.work):0;
   const phase=!spent?'gathering':work===recipe.work?'complete':'building';
   s.projects.push({id:p.id,owner:p.owner,x:p.x,y:p.y,used,work,phase});
  }
  // Never restore a worker inside a new footprint.
  for(const who of ACTORS)if(!walkable(s,s.positions[who].x,s.positions[who].y))s.positions[who]=spawn()[who];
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
  if(r.condition==='bank'){
   for(const y of rows)if(canBuild(s,id,22-w,y))return {x:22-w,y};
  }else for(const y of rows)for(let x=3;x<=18-w;x++)if(canBuild(s,id,x,y))return {x,y};
  return null;
 }
 function next(s,who){
  let p=s.projects.find(p=>p.owner===who&&p.phase!=='complete');
  if(p||s.projects.length>=MAX_PROJECTS)return p;
  for(const id of goals[who]){
   if(!s.knowledge[who].includes(catalog[id].topic)||s.projects.some(p=>p.owner===who&&p.id===id))continue;
   const loc=findPlot(s,id);if(!loc)continue;
   p={id,owner:who,...loc,used:{wood:0,stone:0,fibre:0},work:0,phase:'gathering'};s.projects.push(p);return p;
  }
 }
 function walkToward(s,who,at){
  const pos=s.positions[who];
  if(pos.x===at.x&&pos.y===at.y)return true;
  if(!walkable(s,at.x,at.y))return false;
  const q=[{...pos,first:null}],seen=new Set([pos.x+','+pos.y]);
  for(let i=0;i<q.length;i++){
   const p=q[i];
   for(const [dx,dy] of adjacent){
    const x=p.x+dx,y=p.y+dy,key=x+','+y;
    if(seen.has(key)||!walkable(s,x,y))continue;
    const first=p.first||{x,y};
    if(x===at.x&&y===at.y){s.positions[who]=first;return false;}
    seen.add(key);q.push({x,y,first});
   }
  }
  return false;
 }
 function footprintContains(p,q){const [w,h]=catalog[p.id].size;return q.x>=p.x&&q.y>=p.y&&q.x<p.x+w&&q.y<p.y+h;}
 function step(s,who,events){
  const p=next(s,who);if(!p)return;
  const r=catalog[p.id];
  if(p.phase==='gathering'){
   const material=MATERIALS.find(k=>p.used[k]<r.cost[k]);
   if(material){
    if(!walkToward(s,who,nodes[material]))return;
    p.used[material]++;
   }
   if(!MATERIALS.some(k=>p.used[k]<r.cost[k]))p.phase='building';
   return;
  }
  const at={x:p.x,y:p.y+r.size[1]};
  if(!walkToward(s,who,at))return;
  // Do not complete a solid footprint under a visitor. Wait for them to move.
  if(p.work+1>=r.work&&ACTORS.some(a=>s.settlers[a]&&footprintContains(p,s.positions[a])))return;
  p.work++;
  if(p.work>=r.work){p.phase='complete';events.push({type:'completed',who,id:p.id,x:p.x,y:p.y});}
 }
 function advance(s,activeMs,{manual=null,paused=false,active=null}={}){
  if(!s.portal||paused||!s.settlers.haigen&&!s.settlers.inca)return [];
  s.credit=Math.min(MAX_CREDIT,s.credit+(Number.isFinite(activeMs)?Math.max(0,Math.min(activeMs,MAX_CREDIT)):0));
  const events=[];
  while(s.credit>=STEP){
   s.credit-=STEP;
   for(const who of ACTORS)if(s.settlers[who]&&who!==manual&&(!active||who===active))step(s,who,events);
  }
  return events;
 }
 function walkable(s,x,y){
  if(!inBounds({x,y}))return false;
  return !s.projects.some(p=>{const [w,h]=catalog[p.id].size;return p.phase==='complete'&&x>=p.x&&x<p.x+w&&y>=p.y&&y<p.y+h;});
 }
 function move(s,who,dx,dy){
  if(!ACTORS.includes(who)||!s.arrivals[who]||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return false;
  const p=s.positions[who], x=p.x+dx,y=p.y+dy;
  if(!walkable(s,x,y))return false;
  s.positions[who]={x,y};return true;
 }
 return Object.freeze({VERSION,WIDTH,HEIGHT,ENTRY,nodes,catalog,blank,load,isOpenClearing,request,advanceInvitation,open,noteStudy,enter,exit,advance,move,landscape,canBuild,walkable});
});
