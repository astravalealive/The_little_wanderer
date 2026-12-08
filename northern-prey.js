/* Finite, persistent game prey roster for northern habitats. It only gets an
 * initial population from an explicitly configured migration at save creation.
 * No global animal arrays or scripted encounters are owned by this module. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenNorthernPrey=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const VERSION=1, MAX_REGIONS=4, MAX_SITES=24, MAX_EVENTS=80, MAX_DAY=1000000, MAX_CATCHUP=14,
  GROUNDS=6, HOST_DT=250, FOOD_AT=29, IMMIGRATION_GAP=12;
 const species=Object.freeze({
  deer:Object.freeze({prefix:'d',mature:8,needs:2,floor:4,minimum:2,max:20,gestation:3,interval:8,births:2,move:.12,minAge:48,maxAge:63,juvenileTolerance:4,adultTolerance:7}),
  hare:Object.freeze({prefix:'h',mature:5,needs:1,floor:6,minimum:2,max:28,gestation:2,interval:5,births:3,move:.16,minAge:30,maxAge:45,juvenileTolerance:3,adultTolerance:5})
 });
 const keys=Object.keys(species), deathKinds=['age','starvation','injury','predation'];
 const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
 const int=(n,min,max,d=min)=>Number.isSafeInteger(n)&&n>=min&&n<=max?n:d;
 const key=(s,k=20)=>typeof s==='string'&&s.length>0&&s.length<=k&&/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(s);
 const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=30000&&Math.abs(p.y)<=30000?{x:p.x,y:p.y}:null;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const copy=o=>JSON.parse(JSON.stringify(o));
 const sortID=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
 const generationID=a=>a.id+':'+a.generation;
 const sex=s=>s==='f'||s==='m';
 function hash(id){let h=2166136261;for(const c of id){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
 function adult(a){return a.age>=species[a.species].mature;}
 function life(a){const m=species[a.species];return m.minAge+hash(generationID(a))%(m.maxAge-m.minAge+1);}
 function ledger(){return {founders:0,births:0,immigrants:0,matured:0,deaths:Object.fromEntries(deathKinds.map(k=>[k,0]))};}
 function foodLedger(){return {initial:0,grown:0,eaten:0};}
 function config(raw,world){
  if(!Array.isArray(raw)||raw.length>MAX_REGIONS||!world||typeof world.ground!=='function')throw TypeError('Expected bounded wet/dry northern habitat configuration');
  const out=new Map();
  for(const c of raw){
   if(!key(c?.id,14)||out.has(c.id)||!Array.isArray(c.sites)||!c.sites.length||c.sites.length>MAX_SITES)throw TypeError('Invalid northern habitat');
   const declared={id:c.id,stock:{},sites:[],slots:[]};
   for(const kind of keys){
    const m=species[kind],opts=c[kind]||{},cap=int(opts.cap,0,m.max,m.max);
    const floor=int(opts.floor,m.floor,m.max,m.floor);
    if(cap&&cap<floor+2)throw RangeError('Prey capacity cannot sustain its adult reserve in '+c.id);
    declared.stock[kind]={cap,floor};
    for(let i=1;i<=cap;i++)declared.slots.push({id:c.id+'-'+m.prefix+i,species:kind});
   }
   for(const x of c.sites){
    const p=point(x);
    const allowed=[...new Set((Array.isArray(x?.species)?x.species:keys).filter(k=>own(species,k)))];
    if(!p||!key(x.id)||!allowed.length||declared.sites.some(r=>r.id===x.id)||world.ground(c.id,p)!==true)throw TypeError('Expected a real dry forage site');
    const cap=int(x.capacity,2,160,36);
    declared.sites.push({id:x.id,...p,cap,initial:int(x.initial,0,cap,cap),grow:int(x.grow,0,cap,Math.min(12,cap)),species:allowed});
   }
   declared.sites.sort(sortID);out.set(c.id,declared);
  }
  return out;
 }
 function create({regions=[],founders=[],day=0,saved,world}={}){
  const habitats=config(regions,world);
  let inReceipt=false;
  const s={version:VERSION,day:int(day,0,MAX_DAY),nextGeneration:1,lastPredationSeq:0,regions:[],actors:[],history:[]};
  for(const r of habitats.values()){
   const plants=Object.fromEntries(r.sites.map(x=>[x.id,x.initial]));
   s.regions.push({id:r.id,plants,food:{...foodLedger(),initial:Object.values(plants).reduce((a,b)=>a+b,0)},
    populations:Object.fromEntries(keys.map(k=>[k,ledger()])),brood:{deer:null,hare:null},
    nextMating:Object.fromEntries(keys.map(k=>[k,Math.min(MAX_DAY,s.day+3)])),
    nextMigration:Object.fromEntries(keys.map(k=>[k,Math.min(MAX_DAY,s.day+IMMIGRATION_GAP)]))});
  }
  s.regions.sort(sortID);
  const rs=id=>s.regions.find(r=>r.id===id);
  const live=(id,kind)=>s.actors.filter(x=>x.region===id&&(!kind||x.species===kind));
  const validGround=(region,p)=>!!point(p)&&world.ground(region,p)===true;
  const sprout=(p,kind)=>p.species.includes(kind);
  function event(e){s.history.push(e);if(s.history.length>MAX_EVENTS)s.history.shift();}
  function takeSlot(r,kind){return r.slots.find(slot=>slot.species===kind&&!s.actors.some(x=>x.id===slot.id));}
  function add(r,state,kind,record,origin){
   const slot=takeSlot(r,kind);
   if(!slot||s.nextGeneration>=Number.MAX_SAFE_INTEGER-1||!sex(record.sex)||!validGround(r.id,record))return null;
   const x={id:slot.id,generation:s.nextGeneration++,region:r.id,species:kind,x:record.x,y:record.y,sex:record.sex,
    age:record.age,fed:0,missed:0,parents:record.parents||[],birthSite:record.birthSite||null,legacyId:record.legacyId||null};
   s.actors.push(x);state.populations[kind][origin]++;
   event({type:origin,region:r.id,species:kind,id:x.id,generation:x.generation,day:s.day});
   return x;
  }
  function seed(list){
   if(!Array.isArray(list)||list.length>MAX_REGIONS*48)throw RangeError('Expected bounded explicit legacy/founding records');
   const seen=new Set();
   for(const item of list){
    const r=habitats.get(item?.region),kind=item?.species,m=species[kind],a=point(item),legacy=item?.legacyId==null?null:String(item.legacyId);
    if(!r||!own(species,kind)||!a||!sex(item.sex)||legacy&&(!key(legacy)||seen.has(legacy)))throw TypeError('Invalid explicit northern founder or legacy animal');
    const nearest=r.sites.filter(p=>sprout(p,kind)).sort((p,q)=>gap(p,a)-gap(q,a))[0];
    if(!nearest||!add(r,rs(r.id),kind,{...a,sex:item.sex,age:int(item.age,0,m.minAge-1,m.mature+3),legacyId:legacy,birthSite:nearest.id},'founders'))
     throw TypeError('Founder must fit its configured northern habitat');
    if(legacy)seen.add(legacy);
   }
  }
  function restore(raw){
   if(!raw||raw.version!==VERSION||!Array.isArray(raw.regions)||raw.regions.length!==s.regions.length||!Array.isArray(raw.actors)||raw.actors.length>MAX_REGIONS*48)
    throw TypeError('Invalid northern prey save; keep existing records');
   s.day=int(raw.day,0,MAX_DAY);s.nextGeneration=int(raw.nextGeneration,1,Number.MAX_SAFE_INTEGER-1);s.lastPredationSeq=int(raw.lastPredationSeq,0,Number.MAX_SAFE_INTEGER);
   const regionIds=new Set(),validGeneration=id=>/^[A-Za-z0-9][A-Za-z0-9_-]{0,22}:\d{1,16}$/.test(id);
   for(const input of raw.regions){
    const r=habitats.get(input?.id),d=rs(input?.id);if(!r||regionIds.has(input.id))throw TypeError('Invalid saved northern region identity');
    regionIds.add(input.id);
    for(const p of r.sites){
     if(!own(input.plants,p.id)||!Number.isSafeInteger(input.plants[p.id])||input.plants[p.id]<0||input.plants[p.id]>p.cap)throw TypeError('Invalid saved forage count');
     d.plants[p.id]=input.plants[p.id];
    }
    for(const k of Object.keys(d.food))d.food[k]=int(input.food?.[k],0,1000000000);
    if(d.food.initial+d.food.grown-d.food.eaten!==Object.values(d.plants).reduce((a,b)=>a+b,0))throw TypeError('Northern forage does not conserve stock');
    for(const kind of keys){
     const m=species[kind],x=input.populations?.[kind];if(!x)throw TypeError('Expected resident prey counts');
     for(const fld of ['founders','births','immigrants','matured'])d.populations[kind][fld]=int(x[fld],0,100000000);
     for(const cause of deathKinds)d.populations[kind].deaths[cause]=int(x.deaths?.[cause],0,100000000);
     d.nextMating[kind]=int(input.nextMating?.[kind],0,MAX_DAY,s.day);
     d.nextMigration[kind]=int(input.nextMigration?.[kind],0,MAX_DAY,s.day);
     const b=input.brood?.[kind],p=r.sites.find(p=>p.id===b?.site&&sprout(p,kind));
     if(b&&p&&Array.isArray(b.parents)&&b.parents.length===2&&b.parents[0]!==b.parents[1]&&b.parents.every(validGeneration)&&Number.isSafeInteger(b.due)&&b.due>s.day&&b.due<=s.day+m.gestation)
      d.brood[kind]={site:p.id,parents:[...b.parents],due:b.due,size:int(b.size,1,m.births)};
    }
   }
   const actorIDs=new Set(),gens=new Set(),legacy=new Set();
   for(const a of raw.actors){
    const r=habitats.get(a?.region),slot=r?.slots.find(p=>p.id===a?.id&&p.species===a.species);
    if(!slot||actorIDs.has(a.id)||!point(a)||!sex(a.sex)||!Number.isSafeInteger(a.age)||a.age<0||a.age>80||
      !Number.isSafeInteger(a.generation)||a.generation<1||a.generation>=Number.MAX_SAFE_INTEGER-1||gens.has(a.generation)||
      a.legacyId!=null&&(!key(a.legacyId)||legacy.has(a.legacyId)))throw TypeError('Invalid saved northern animal');
    const x={id:a.id,generation:a.generation,region:a.region,species:a.species,x:a.x,y:a.y,sex:a.sex,age:a.age,
     fed:int(a.fed,0,30),missed:int(a.missed,0,7),
     parents:Array.isArray(a.parents)?[...new Set(a.parents.filter(validGeneration))].filter(id=>id!==generationID(a)).slice(0,2):[],
     birthSite:r.sites.some(p=>p.id===a.birthSite&&sprout(p,a.species))?a.birthSite:null,legacyId:a.legacyId||null};
    s.actors.push(x);actorIDs.add(a.id);gens.add(a.generation);if(a.legacyId)legacy.add(a.legacyId);
    s.nextGeneration=Math.max(s.nextGeneration,a.generation+1);
   }
   for(const d of s.regions)for(const kind of keys){
    const l=d.populations[kind],physical=live(d.id,kind);
    if(l.founders+l.births+l.immigrants-Object.values(l.deaths).reduce((a,b)=>a+b,0)!==physical.length)throw TypeError('Northern wildlife does not conserve population');
    const b=d.brood[kind];
    if(b&&!b.parents.every(id=>physical.some(p=>generationID(p)===id&&adult(p))))d.brood[kind]=null;
   }
   const issued=s.regions.reduce((n,d)=>n+keys.reduce((total,k)=>{const l=d.populations[k];return total+l.founders+l.births+l.immigrants;},0),0);
   if(!Number.isSafeInteger(raw.nextGeneration)||raw.nextGeneration!==issued+1||s.nextGeneration!==raw.nextGeneration)throw TypeError('Northern generation sequence must not reuse retired identities');
   if(Array.isArray(raw.history))s.history=raw.history.slice(-MAX_EVENTS).filter(e=>e&&['founders','births','immigrants','matured','death'].includes(e.type)&&
    habitats.has(e.region)&&own(species,e.species)&&key(e.id,23)&&Number.isSafeInteger(e.generation)&&e.generation>0&&Number.isSafeInteger(e.day)&&e.day>=0&&e.day<=s.day)
    .map(e=>({type:e.type,region:e.region,species:e.species,id:e.id,generation:e.generation,day:e.day,...(deathKinds.includes(e.cause)?{cause:e.cause}:{})}));
  }
  const spot=(d,r,a,food,near)=>r.sites.filter(p=>sprout(p,a.species)&&d.plants[p.id]>=food&&(!near||gap(a,p)<=FOOD_AT)&&validGround(r.id,p)).sort((x,y)=>gap(x,a)-gap(y,a)||sortID(x,y))[0]||null;
  function graze(d,r,a,p,amount){
   if(!p||!validGround(r.id,a)||gap(a,p)>FOOD_AT||d.plants[p.id]<amount)return false;
   d.plants[p.id]-=amount;d.food.eaten+=amount;a.fed=Math.min(30,a.fed+1);a.missed=Math.max(0,a.missed-1);return true;
  }
  function remove(a,cause){
   const j=s.actors.indexOf(a);if(j<0||!deathKinds.includes(cause))return false;
   const d=rs(a.region);s.actors.splice(j,1);d.populations[a.species].deaths[cause]++;
   if(d.brood[a.species]?.parents.includes(generationID(a)))d.brood[a.species]=null;
   event({type:'death',cause,region:a.region,species:a.species,id:a.id,generation:a.generation,day:s.day});return true;
  }
  function recordDeath(id,generation,cause='injury'){
   if(inReceipt||cause!=='injury')return false;
   return remove(s.actors.find(a=>a.id===id&&a.generation===generation),cause);
  }
  function relative(a,b){return a.parents.includes(generationID(b))||b.parents.includes(generationID(a))||a.parents.some(id=>b.parents.includes(id));}
  function breeding(r,d,kind){
   const m=species[kind],ad=live(r.id,kind).filter(a=>adult(a)&&a.fed>=2&&a.missed===0&&a.age<life(a)-m.gestation);
   const b=d.brood[kind];
   if(b&&b.due<=s.day){
    const p=r.sites.find(p=>p.id===b.site),parents=b.parents.map(id=>ad.find(a=>generationID(a)===id));
    d.brood[kind]=null;d.nextMating[kind]=Math.min(MAX_DAY,s.day+m.interval);
    if(p&&validGround(r.id,p)&&parents.every(a=>a&&gap(a,p)<=FOOD_AT)&&d.plants[p.id]>=b.size+m.needs){
     for(let i=0;i<b.size;i++)add(r,d,kind,{...p,sex:(s.nextGeneration+s.day)%2?'f':'m',age:0,parents:b.parents,birthSite:p.id},'births');
    }
    return;
   }
   if(b||d.nextMating[kind]>s.day||s.day+m.gestation>MAX_DAY)return;
   const room=r.stock[kind].cap-live(r.id,kind).length;
   if(room<=0)return;
   for(const home of r.sites){
    if(!sprout(home,kind)||d.plants[home.id]<m.needs*(3+m.births)||!validGround(r.id,home))continue;
    const local=ad.filter(a=>gap(a,home)<=FOOD_AT).sort(sortID);
    for(const f of local)if(f.sex==='f'){
     const mate=local.find(m=>m.sex==='m'&&!relative(f,m));
     if(!mate)continue;
     d.brood[kind]={site:home.id,parents:[generationID(f),generationID(mate)],due:s.day+m.gestation,size:Math.min(room,m.births)};return;
    }
   }
  }
  function migration(r,d,kind,canImmigrate){
   if(!canImmigrate||d.nextMigration[kind]>s.day)return;
   const m=species[kind],pop=live(r.id,kind),ad=pop.filter(adult);
   if(pop.length>=r.stock[kind].cap||ad.filter(a=>a.sex==='f').length>=2&&ad.filter(a=>a.sex==='m').length>=2||ad.length>=r.stock[kind].floor+2)return;
   d.nextMigration[kind]=Math.min(MAX_DAY,s.day+IMMIGRATION_GAP);
   const p=r.sites.find(p=>sprout(p,kind)&&d.plants[p.id]>=m.needs*5&&validGround(r.id,p));if(!p)return;
   const male=ad.filter(a=>a.sex==='m').length,female=ad.length-male,se=female===male?(s.nextGeneration%2?'f':'m'):female>male?'m':'f';
   let approved=false;
   try{approved=canImmigrate({region:r.id,species:kind,sex:se,day:s.day,site:p.id,to:{x:p.x,y:p.y}})===true;}catch(_){/* no authorised viable source */}
   if(approved)add(r,d,kind,{...p,sex:se,age:m.mature+3,birthSite:p.id},'immigrants');
  }
  function nextDay(canImmigrate){
   s.day++;
   for(const d of s.regions){
    const r=habitats.get(d.id);
    for(const p of r.sites){
     if(!validGround(r.id,p))continue;
     const renew=Math.min(p.grow,p.cap-d.plants[p.id]);d.plants[p.id]+=renew;d.food.grown+=renew;
    }
    for(const a of live(r.id)){
     const was=adult(a);a.age++;
     if(a.age>=life(a)){remove(a,'age');continue;}
     if(!was&&adult(a)){d.populations[a.species].matured++;event({type:'matured',region:r.id,species:a.species,id:a.id,generation:a.generation,day:s.day});}
    }
    const fedParents=new Set();
    // Adults forage first. A juvenile needs an actual nearby parent who just ate.
    const roster=live(r.id).sort((a,b)=>Number(adult(b))-Number(adult(a))||b.missed-a.missed||sortID(a,b));
    for(const a of roster){
     const isAdult=adult(a),m=species[a.species],needs=isAdult?m.needs:1;
     let p=spot(d,r,a,needs,true);
     if(!isAdult){
      const caregiver=roster.find(b=>adult(b)&&a.parents.includes(generationID(b))&&fedParents.has(generationID(b))&&gap(a,b)<=45);
      // A legacy cohort juvenile is allowed to nibble where itself stands.
      if(a.parents.length&&(!caregiver||!p||gap(caregiver,p)>FOOD_AT))p=null;
     }
     if(graze(d,r,a,p,needs)){if(isAdult)fedParents.add(generationID(a));}
     else {a.missed++;a.fed=0;if(a.missed>=(isAdult?m.adultTolerance:m.juvenileTolerance))remove(a,'starvation');}
    }
    for(const kind of keys){breeding(r,d,kind);migration(r,d,kind,canImmigrate);}
   }
   s.actors.sort(sortID);
  }
  function advance(toDay,{canImmigrate}={}){
   if(inReceipt)return {advanced:0,remaining:0};
   const target=int(toDay,0,MAX_DAY,s.day),start=s.day,end=Math.min(target,s.day+MAX_CATCHUP);
   while(s.day<end)nextDay(typeof canImmigrate==='function'?canImmigrate:null);
   return {advanced:s.day-start,remaining:Math.max(0,target-s.day)};
  }
  function actor(id,generation){return s.actors.find(a=>a.id===id&&a.generation===generation);}
  function move(id,generation,to,dt){
   if(inReceipt)return false;
   const a=actor(id,generation),b=point(to);if(!a||!b||!Number.isFinite(dt)||dt<=0||!validGround(a.region,b)||!validGround(a.region,a))return false;
   const d=gap(a,b),m=species[a.species],n=Math.ceil(d/GROUNDS),home=habitats.get(a.region).sites.find(p=>p.id===a.birthSite);
   if(d>Math.min(HOST_DT,dt)*m.move+.001||!adult(a)&&home&&gap(home,b)>FOOD_AT)return false;
   if(typeof world.segment==='function'&&world.segment(a.region,a,b)!==true)return false;
   for(let i=1;i<n;i++)if(!validGround(a.region,{x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;
   a.x=b.x;a.y=b.y;return true;
  }
  function forageIntent(id,generation){
   const a=actor(id,generation),r=habitats.get(a?.region);
   if(!a||!adult(a)||!r)return null;
   const d=rs(a.region),brood=d.brood[a.species];
   const care=r.sites.find(p=>p.id===brood?.site&&brood.parents.includes(generationID(a))&&d.plants[p.id]>=species[a.species].needs);
   // Parents stay close to existing dependent young, unless food there ran out.
   const baby=live(a.region,a.species).find(b=>!adult(b)&&b.parents.includes(generationID(a)));
   const nursery=r.sites.find(p=>p.id===baby?.birthSite&&d.plants[p.id]>=species[a.species].needs+1);
   const p=care||nursery||spot(d,r,a,species[a.species].needs,false);
   return p&&validGround(r.id,p)?{site:p.id,x:p.x,y:p.y,reason:care||nursery?'nursery':'forage'}:null;
  }
  function prey(region){
   return live(region).map(u=>({id:u.id,generation:u.generation,species:u.species,age:u.age,ageClass:adult(u)?'adult':'juvenile',
    sex:u.sex,region:u.region,x:u.x,y:u.y,alive:true,legacyId:u.legacyId}));
  }
  function compareAndCommit(tx,settle){
   if(inReceipt||!tx||typeof settle!=='function'||!Number.isSafeInteger(tx.seq)||tx.seq<=s.lastPredationSeq||!Number.isSafeInteger(tx.floor)||tx.floor<0)return false;
   const a=actor(tx.preyId,tx.generation),r=habitats.get(a?.region),p=point(tx);
   if(!r||!p||!adult(a)||a.region!==tx.region||a.species!==tx.species||gap(p,a)>=2||!validGround(a.region,a))return false;
   const floor=Math.max(tx.floor,r.stock[a.species].floor),before=live(a.region,a.species).filter(adult).length,after=before-1;
   if(after<floor)return false;
   const proof=Object.freeze({seq:tx.seq,preyId:a.id,generation:a.generation,region:a.region,species:a.species,x:a.x,y:a.y,before,after,floor});
   let accepted=false;
   inReceipt=true;
   try{accepted=settle(proof)===true;}catch(_){/* no debit */}finally{inReceipt=false;}
   if(!accepted||!remove(a,'predation'))return false;
   s.lastPredationSeq=tx.seq;return true;
  }
  function census(region){
   return s.regions.filter(r=>!region||r.id===region).map(d=>{
    const r=habitats.get(d.id),counts=Object.fromEntries(keys.map(k=>{
     const a=live(d.id,k);return [k,{adults:a.filter(adult).length,juveniles:a.filter(x=>!adult(x)).length,cap:r.stock[k].cap,floor:r.stock[k].floor}];
    }));
    return {id:r.id,day:s.day,counts,food:copy(d.food),plants:copy(d.plants),population:copy(d.populations)};
   });
  }
  function slots(region){return (habitats.get(region)?.slots||[]).map(x=>x.id);}
  if(saved==null)seed(founders);else restore(saved);
  s.actors.sort(sortID);
  return Object.freeze({prey,slots,census,forageIntent,move,advance,compareAndCommit,recordDeath,snapshot:()=>copy(s)});
 }
 return Object.freeze({VERSION,MAX_CATCHUP,species,create});
});
