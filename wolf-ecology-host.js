/* Physical adapter: caller supplies live prey and real dry routes. No simulated
 * prey is generated here, and a day tick alone can never award food. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenWolfEcologyHost=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const VERSION=1, MAX_HISTORY=64, MAX_PREY=280, MAX_WAYPOINTS=120,
  WALK_SPEED=.107, CATCH_RANGE=16, WOLF_DT=125, SECTOR_STEP=6, SCAN_DELAY=1100,
  RETRY=1600, RETARGET=750, MAX_CHASE=48000, MAX_MOTION=60000, CACHE_TIME=180000;
 const PASS=new Set(['den','chase','return']);
 const forbidden=new Set(['greyfang','bristleback','dylan','skolli','skölli']);
 const keyValid=(x,n=40)=>typeof x==='string'&&x.length>=1&&x.length<=n&&/^[A-Za-z0-9][A-Za-z0-9_:-]*$/.test(x);
 const count=(x,lo,hi,fallback=lo)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi?x:fallback;
 const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=30000&&Math.abs(p.y)<=30000?{x:p.x,y:p.y}:null;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const copy=x=>JSON.parse(JSON.stringify(x));
 const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
 const isKnownName=u=>typeof u==='string'&&forbidden.has(u.toLowerCase().trim());
 const preyKey=(id,generation)=>id+':'+generation;
 const keyOf=o=>preyKey(o.id,o.generation);
 const blank=()=>({version:VERSION,clock:0,hunters:{},carcasses:[]});
 function rules(raw){
  if(!Array.isArray(raw)||raw.length>8)throw RangeError('Expected bounded wolf habitats');
  const out=new Map();
  for(const r of raw){
   if(!keyValid(r?.pack)||!keyValid(r?.region)||!point(r.den)||!Array.isArray(r.preyIds)||r.preyIds.length>MAX_PREY
    ||r.preyIds.some(id=>!keyValid(id,26))||out.has(r.pack))throw TypeError('Invalid wolf habitat');
   const floors=Object.fromEntries(Object.entries(r.floors||{}).filter(([k])=>['deer','hare','boar'].includes(k)).map(([k,n])=>[k,count(n,0,MAX_PREY)]));
   out.set(r.pack,{pack:r.pack,region:r.region,den:point(r.den),preyIds:new Set(r.preyIds),floors,minSurplus:count(r.minSurplus,1,MAX_PREY,2),
    huntRadius:count(r.huntRadius,50,6500,1450)});
  }
  return out;
 }
 function create({ecologyAPI:api,ecology,habitats,world,saved}={}){
  if(!api||typeof api.huntRequest!=='function'||typeof api.recordMeal!=='function'||typeof api.load!=='function'||typeof api.snapshot!=='function'||
     !Array.isArray(ecology?.wolves)||!Array.isArray(ecology?.packs)||
     !world||!['prey','ground','path','compareAndCommit'].every(k=>typeof world[k]==='function'))throw TypeError('Missing authoritative wolf host');
  const sites=rules(habitats),s=blank(),live=()=>ecology.wolves;
  for(const k of sites.keys())if(!ecology.packs.some(p=>p.id===k))throw TypeError('A habitat must refer to an existing pack');
  const eligibleWolf=(p,w)=>w&&w.pack===p.pack&&!w.name&&!isKnownName(w.id)&&keyValid(w.id)&&w.age>=api.ADULT_DAY;
  function within(p,x){
   return point(x)&&gap(p.den,x)<=p.huntRadius&&world.ground(p.pack,x)===true;
  }
  function leg(p,a,b){
   const d=gap(a,b);if(d>700||!within(p,a)||!within(p,b))return false;
   if(typeof world.segment==='function'&&world.segment(p.pack,a,b)!==true)return false;
   const n=Math.ceil(d/SECTOR_STEP);
   for(let k=1;k<n;k++)if(!within(p,{x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n}))return false;
   return true;
  }
  function route(p,from,to){
   if(!within(p,from)||!within(p,to))return null;
   if(gap(from,to)<.02)return [];
   const raw=world.path(p.pack,{...from},{...to});
   if(!Array.isArray(raw)||!raw.length||raw.length>MAX_WAYPOINTS)return null;
   const path=[];let at=from,run=0;
   for(const pin of raw){
    const b=point(pin);if(!b||!leg(p,at,b))return null;
    const step=gap(at,b);if(step>=.01)path.push(b);
    run+=step;if(run>p.huntRadius*3)return null;at=b;
   }
   if(gap(at,to)>1)return null;
   return path;
  }
  function normalizePrey(p,a){
   if(!a||a.alive!==true||a.region!==p.region||!p.preyIds.has(a.id)||!own(api.prey,a.species)||
    !Number.isSafeInteger(a.generation)||a.generation<0||a.pet||a.story||a.companion||
    isKnownName(a.name)||isKnownName(a.id)||a.ageClass==='juvenile'||!point(a))return null;
   return {id:a.id,generation:a.generation,species:a.species,region:p.region,x:a.x,y:a.y};
  }
  function eligiblePrey(p){
   const raw=world.prey(p.region);if(!Array.isArray(raw)||raw.length>MAX_PREY)return [];
   const seen=new Set(),prey=[];
   for(const a of raw){
    const item=normalizePrey(p,a);
    if(item&&!seen.has(item.id)){seen.add(item.id);prey.push(item);}
   }
   return prey;
  }
  function census(p,list){
   const ret={};
   for(const species of Object.keys(api.prey)){
    const num=list.reduce((sum,r)=>sum+Number(r.species===species),0);
    ret[species]={count:num,floor:Math.max(api.prey[species].floor,p.floors[species]||0)};
   }
   return ret;
  }
  function nearestReachable(p,from,prey,species){
   const sorted=prey.filter(a=>a.species===species&&within(p,a)).sort((a,b)=>gap(a,from)-gap(b,from)||(a.id<b.id?-1:1));
   // Full list count is authoritative; path probes are bounded separate from it.
   for(const a of sorted.slice(0,12)){
    const path=route(p,from,a);
    if(path!==null)return {prey:a,path};
   }
   return null;
  }
  function candidates(p,prey,minSurplus){
   const stock=census(p,prey);
   const speciesOrder=Object.keys(stock).sort((a,b)=>(stock[b].count-stock[b].floor)-(stock[a].count-stock[a].floor)||api.prey[b].portions-api.prey[a].portions);
   return speciesOrder.filter(k=>stock[k].count-stock[k].floor>=minSurplus).map(k=>({species:k,stock:stock[k]}));
  }
  function checkHabitat(pack){
   const p=sites.get(pack);
   if(!p||!within(p,p.den))return {viable:false,reason:'unsafe den'};
   const prey=eligiblePrey(p);
   for(const item of candidates(p,prey,p.minSurplus)){
    const r=nearestReachable(p,p.den,prey,item.species);
    if(r&&route(p,r.prey,p.den)!==null)return {viable:true,pack,region:p.region,stock:census(p,prey)};
   }
   return {viable:false,reason:'no sustainable, reachable wild prey',stock:census(p,prey)};
  }
  function createHunter(p,w){
   return {id:w.id,pack:p.pack,x:p.den.x,y:p.den.y,mode:'den',target:null,route:null,checkAt:0,started:0,carcass:null};
  }
  function loadSaved(raw){
   if(raw==null)return;
   if(raw.version!==VERSION||!raw.hunters||typeof raw.hunters!=='object'||Array.isArray(raw.hunters)||
     Object.keys(raw.hunters).length>8||!Array.isArray(raw.carcasses)||raw.carcasses.length>MAX_HISTORY)throw TypeError('Invalid wolf encounter save');
   s.clock=count(raw.clock,0,Number.MAX_SAFE_INTEGER-1000000);
   const proofs=new Set(ecology.mealIds||[]);
   for(const c of raw.carcasses){
    if(!c||!sites.has(c.pack)||!keyValid(c.id,48)||!keyValid(c.wolf)||!own(api.prey,c.species)||
     !['carried','cached','stranded'].includes(c.phase)||!within(sites.get(c.pack),c)||!proofs.has(c.id)||s.carcasses.some(r=>r.id===c.id))continue;
    const seq=count(c.seq,1,ecology.lastMealSeq,0);if(!seq)continue;
    const at=count(c.at,0,s.clock,s.clock);if(c.phase!=='carried'&&s.clock-at>CACHE_TIME)continue;
    s.carcasses.push({id:c.id,wolf:c.wolf,pack:c.pack,species:c.species,seq,x:c.x,y:c.y,at,phase:c.phase});
   }
   for(const p of sites.values()){
    const h=own(raw.hunters,p.pack)?raw.hunters[p.pack]:null;
    const w=live().find(w=>w.id===h?.id);
    if(!eligibleWolf(p,w)||!h||!within(p,h)||!PASS.has(h.mode))continue;
    const a=createHunter(p,w);a.x=h.x;a.y=h.y;a.mode=h.mode;
    a.started=count(h.started,0,s.clock,s.clock);a.checkAt=count(h.checkAt,0,s.clock+MAX_MOTION,s.clock);
    if(h.target&&keyValid(h.target.id,26)&&p.preyIds.has(h.target.id)&&Number.isSafeInteger(h.target.generation)&&h.target.generation>=0&&own(api.prey,h.target.species))
     a.target={id:h.target.id,generation:h.target.generation,species:h.target.species};
    if(a.mode==='chase'&&!a.target)a.mode='return';
    const proof=s.carcasses.find(c=>c.id===h.carcass&&c.pack===p.pack&&c.wolf===a.id&&c.phase==='carried');
    if(a.mode==='return'&&proof)a.carcass=proof.id;
    a.route=null; // Never restore a path without consulting the current map.
    s.hunters[p.pack]=a;
   }
   // The carrying wolf might be missing after an off-screen death/reload.
   for(const c of s.carcasses)if(c.phase==='carried'&&(!own(s.hunters,c.pack)||s.hunters[c.pack].carcass!==c.id))c.phase='stranded';
  }
  function returnHome(a,{carry=false}={}){
   a.mode='return';a.target=null;a.route=null;a.started=s.clock;a.checkAt=0;
   if(!carry)a.carcass=null;
  }
  function choose(p,a){
   // A positive ecological deficit is essential. Try alternative species only if
   // they would themselves be selected by the ecology from the authoritative stock.
   const available=eligiblePrey(p),stock=census(p,available),request=api.huntRequest(ecology,p.pack,stock);
   if(!request){a.checkAt=s.clock+SCAN_DELAY;return;}
   const eligible=candidates(p,available,p.minSurplus);
   for(const {species,stock:count} of eligible){
    const ownReq=api.huntRequest(ecology,p.pack,{[species]:count});
    if(!ownReq)continue;
    const found=nearestReachable(p,a,available,species);
    if(!found||route(p,found.prey,p.den)===null)continue;
    const prey=found.prey;
    a.target={id:prey.id,generation:prey.generation,species:prey.species};
    a.mode='chase';a.route=found.path;a.started=s.clock;a.checkAt=s.clock+RETARGET;return;
   }
   a.checkAt=s.clock+SCAN_DELAY;
  }
  function walk(p,a,dt){
   if(!a.route?.length)return;
   let amount=WALK_SPEED*dt;
   while(amount>0&&a.route.length){
    const b=a.route[0],d=gap(a,b),step=Math.min(amount,d),to=d<.01?b:{x:a.x+(b.x-a.x)*step/d,y:a.y+(b.y-a.y)*step/d};
    if(!leg(p,a,to)){a.route=null;return;}
    a.x=to.x;a.y=to.y;amount-=step;
    if(d<=step+.01)a.route.shift();
   }
  }
  function physicalHit(p,a,item,receipt=null){
   if(gap(a,item)>CATCH_RANGE||!leg(p,a,item))return false;
   if(!receipt)return true;
   const hit=point(receipt);
   return hit&&gap(hit,item)<2&&gap(a,hit)<=CATCH_RANGE&&leg(p,a,hit);
  }
  function commit(p,a,item,list){
   const stock=census(p,list)[item.species],floor=stock.floor;
   if(stock.count<=floor||!physicalHit(p,a,item))return false;
   const seq=ecology.lastMealSeq+1;
   if(!Number.isSafeInteger(seq))return false;
   const id=keyOf(item);
   const tx={pack:p.pack,region:p.region,predatorId:a.id,preyId:item.id,generation:item.generation,
    species:item.species,x:item.x,y:item.y,reach:CATCH_RANGE,floor,seq};
   let staged=null,accepted=null,closed=false;
   // Host owns an atomic, synchronous compare-and-debit. During its lease it
   // calls settle with live roster counts and the creature's actual position.
   // A true receipt commits both snapshots in the caller's one game save.
   function settle(proof){
    if(closed||staged||!proof||proof.seq!==seq||proof.preyId!==item.id||proof.generation!==item.generation||
      proof.region!==p.region||proof.species!==item.species||!physicalHit(p,a,item,proof))return false;
    const next=api.load(api.snapshot(ecology));
    if(!api.recordMeal(next,{seq,pack:p.pack,species:item.species,preyId:id,before:proof.before,after:proof.after,floor}))return false;
    // Counts of the intended species—not pack-known names or unrelated points.
    staged=next;accepted={x:proof.x,y:proof.y};return true;
   }
   let result=false;
   try{result=world.compareAndCommit(Object.freeze(tx),settle);}catch(_){/* compare failed */}finally{closed=true;}
   if(result!==true||!staged||!accepted)return false;
   Object.assign(ecology,staged);
   s.carcasses=s.carcasses.filter(c=>c.id!==id);
   s.carcasses.push({id,wolf:a.id,pack:p.pack,species:item.species,seq,...accepted,at:s.clock,phase:'carried'});
   if(s.carcasses.length>MAX_HISTORY)s.carcasses.shift();
   a.carcass=id;returnHome(a,{carry:true});return true;
  }
  function returnTick(p,a,dt){
   const c=a.carcass&&s.carcasses.find(x=>x.id===a.carcass);
   if(gap(a,p.den)<1){
    a.mode='den';a.x=p.den.x;a.y=p.den.y;a.route=null;a.checkAt=s.clock+RETRY;
    if(c){c.phase='cached';c.x=a.x;c.y=a.y;c.at=s.clock;}
    a.carcass=null;return;
   }
   if(!a.route?.length&&s.clock>=a.checkAt){a.route=route(p,a,p.den);a.checkAt=s.clock+RETRY;}
   walk(p,a,dt);
   if(c){c.x=a.x;c.y=a.y;}
   // Lost paths never teleport an on-screen returning animal. A later map/route
   // change can open the route. Its debited prey is never awarded a second time.
  }
  function huntTick(p,a,dt){
   const prey=eligiblePrey(p),item=prey.find(o=>o.id===a.target?.id&&o.generation===a.target.generation&&o.species===a.target.species);
   if(!item||!within(p,item)||s.clock-a.started>MAX_CHASE){returnHome(a);return;}
   const stock=census(p,prey)[item.species];
   if(stock.count<=stock.floor){returnHome(a);return;}
   if(physicalHit(p,a,item)){if(!commit(p,a,item,prey))returnHome(a);return;}
   if(!a.route||!a.route.length||s.clock>=a.checkAt){
    a.route=route(p,a,item);a.checkAt=s.clock+RETARGET;
    if(a.route===null){returnHome(a);return;}
   }
   walk(p,a,dt);
  }
  function tick(dt){
   const frame=Number.isFinite(dt)?Math.max(0,Math.min(WOLF_DT,Math.floor(dt))):0;
   if(!frame)return view();
   s.clock=Math.min(Number.MAX_SAFE_INTEGER-999999,s.clock+frame);
   s.carcasses=s.carcasses.filter(c=>c.phase==='carried'||s.clock-c.at<=CACHE_TIME);
   for(const p of sites.values()){
    let a=own(s.hunters,p.pack)?s.hunters[p.pack]:null;
    if(a&&!eligibleWolf(p,live().find(w=>w.id===a.id))){
     const c=a.carcass&&s.carcasses.find(x=>x.id===a.carcass);
     if(c){c.phase='stranded';c.at=s.clock;}
     delete s.hunters[p.pack];a=null;
    }
    if(!a){
     const w=live().find(w=>eligibleWolf(p,w));
     if(w&&checkHabitat(p.pack).viable)s.hunters[p.pack]=a=createHunter(p,w);
    }
    if(!a)continue;
    if(a.mode==='den'){if(s.clock>=a.checkAt)choose(p,a);}
    else if(a.mode==='chase')huntTick(p,a,frame);
    else returnTick(p,a,frame);
   }
   return view();
  }
  function view(){
   const walkers=Object.values(s.hunters).map(a=>({id:a.id,pack:a.pack,x:a.x,y:a.y,mode:a.mode,target:a.target?.id||null,carcass:a.carcass}));
   // Presence in an eligible pack is necessary but not sufficient to spawn a
   // wolf; the actual game should only instantiate its own assigned actors.
   const juveniles=live().filter(w=>w.age<api.ADULT_DAY&&!w.name&&!isKnownName(w.id)&&sites.has(w.pack)).flatMap(w=>{
    const p=sites.get(w.pack);
    if(!within(p,p.den))return [];
    let h=0;for(const c of w.id)h=(33*h+c.charCodeAt(0))|0;
    const a=(h>>>0)%628/100,offset=8+(h>>>3)%17;
    const pos={x:p.den.x+Math.cos(a)*offset,y:p.den.y+Math.sin(a)*offset};
    return [{id:w.id,pack:w.pack,age:w.age,...(leg(p,p.den,pos)?pos:p.den)}];
   });
   return {walkers,juveniles,carcasses:copy(s.carcasses)};
  }
  function snapshot(){
   const hunters=Object.fromEntries(Object.values(s.hunters).map(a=>{
    const {route,...fields}=a;return [a.pack,copy(fields)];
   }));
   return {version:VERSION,clock:s.clock,hunters,carcasses:copy(s.carcasses)};
  }
  loadSaved(saved);
  return Object.freeze({checkHabitat,tick,view,snapshot});
 }
 return Object.freeze({VERSION,create});
});
