/* Haigen's World: bounded, conserved wolf families. The host owns physical animals,
 * paths, prey stock, and decisions about when a meal/kill/migration really happened. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HaigenWolfEcology=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const VERSION=1, MAX_PACKS=8, MAX_MEMBERS=14, MAX_DAY=1000000, MAX_HISTORY=64,
  MAX_CATCHUP=14, CACHE_CAP=48, MAX_LEDGER=1000000000, ADULT_DAY=10, GESTATION=3, BREED_GAP=12, DISPERSAL_GAP=12,
  CLAIM_GAP=2, FED_TO_BREED=3, MAX_LITTER=3;
 const prey=Object.freeze({deer:Object.freeze({portions:6,floor:4}),hare:Object.freeze({portions:2,floor:6}),boar:Object.freeze({portions:7,floor:3})});
 const causes=new Set(['age','starvation','injury','combat']);
 const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
 const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9:_-]{0,47}$/.test(x);
 const int=(n,lo,hi,fallback=lo)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi?n:fallback;
 const count=n=>int(n,0,Number.MAX_SAFE_INTEGER);
 const boundedEvent=(s,e)=>{s.history.push(e);if(s.history.length>MAX_HISTORY)s.history.shift();};
 const copy=x=>JSON.parse(JSON.stringify(x));
 const wolfCost=w=>w.age<ADULT_DAY?1:2;
 const young=w=>w.age<ADULT_DAY;
 const mature=w=>!young(w);
 const safeName=x=>x==='Greyfang'?'Greyfang':null;
 function maxAge(seed){
  // Variation is stable for this individual and independent of wall clock/reload.
  let h=2166136261;
  for(const c of seed){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
  return 63+(h>>>0)%18;
 }
 function makeWolf(id,pack,sex,age,parents=[],name=null){
  return {id,pack,sex,age,parents:[...parents],name,life:maxAge(id),missed:0,fed:0,matured:age>=ADULT_DAY};
 }
 function emptyLedger(){
  return {founders:0,births:0,matured:0,immigrants:0,dispersals:0,deaths:{age:0,starvation:0,injury:0,combat:0},
   kills:{deer:0,hare:0,boar:0},portions:0,eaten:0,spoiled:0};
 }
 const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
 const wolvesIn=(s,pack)=>s.wolves.filter(w=>w.pack===pack);
 function initial({day=0,packs=[],founders=[]}={}){
  if(!Array.isArray(packs)||packs.length>MAX_PACKS||!Array.isArray(founders)||founders.length>MAX_PACKS*MAX_MEMBERS)throw RangeError('Wolf roster exceeds its bounds');
  const s={version:VERSION,day:int(day,0,MAX_DAY),nextId:1,lastMealSeq:0,packs:[],wolves:[],ledger:emptyLedger(),history:[],mealIds:[]};
  for(const p of packs){
   if(!validId(p?.id)||s.packs.some(q=>q.id===p.id))throw TypeError('Expected unique, stable wolf den identifiers');
   const cap=int(p.cap,2,MAX_MEMBERS,9);
   s.packs.push({id:p.id,cap,cache:0,nextBreed:Math.min(MAX_DAY,s.day+3),nextMove:Math.min(MAX_DAY,s.day+DISPERSAL_GAP),litter:null});
  }
  s.packs.sort(byId);
  for(const f of founders){
   const p=s.packs.find(x=>x.id===f?.pack);
   if(!validId(f?.id)||/^wolf:\d+$/.test(f.id)||!['f','m'].includes(f.sex)||!p||s.wolves.some(q=>q.id===f.id)||wolvesIn(s,p.id).length>=p.cap)throw TypeError('Invalid founder identity or den');
   s.wolves.push(makeWolf(f.id,p.id,f.sex,int(f.age,0,62,ADULT_DAY+4),[],safeName(f.name)));
   s.ledger.founders++;
  }
  s.wolves.sort(byId);
  return s;
 }
 function cleanEvent(e,maxDay){
  if(!e||!['birth','mature','death','feed','disperse','immigrate','den'].includes(e.kind)||!validId(e.pack))return null;
  const q={kind:e.kind,day:int(e.day,0,maxDay,maxDay),pack:e.pack};
  if(validId(e.wolf))q.wolf=e.wolf;
  if(validId(e.from))q.from=e.from;
  if(own(prey,e.species))q.species=e.species;
  if(causes.has(e.cause))q.cause=e.cause;
  if(Number.isSafeInteger(e.portions)&&e.portions>0&&e.portions<=7)q.portions=e.portions;
  return q;
 }
 function load(raw, config={}){
  // 'No data' is the only case that creates founders. Unknown/malformed saves must
  // be quarantined by the adapter, not overwritten with a new pack.
  if(raw==null)return initial(config);
  if(raw.version!==VERSION||!Array.isArray(raw.wolves)||!Array.isArray(raw.packs)||raw.packs.length>MAX_PACKS||raw.wolves.length>MAX_PACKS*MAX_MEMBERS||!raw.ledger)throw TypeError('Invalid wolf ecology save');
  const s=initial({day:raw.day,packs:raw.packs});
  s.nextId=int(raw.nextId,1,Number.MAX_SAFE_INTEGER);s.lastMealSeq=count(raw.lastMealSeq);
  for(const q of raw.packs){
   const p=s.packs.find(x=>x.id===q.id);
   p.cache=int(q.cache,0,CACHE_CAP);p.nextBreed=int(q.nextBreed,0,MAX_DAY,s.day);p.nextMove=int(q.nextMove,0,MAX_DAY,s.day);
   const l=q.litter;
   if(l&&Array.isArray(l.parents)&&l.parents.length===2&&l.parents.every(validId)&&l.parents[0]!==l.parents[1]&&
     Number.isSafeInteger(l.due)&&l.due>s.day&&l.due<=s.day+GESTATION)p.litter={parents:[...l.parents],due:l.due,size:int(l.size,1,MAX_LITTER,2)};
  }
  for(const w of raw.wolves){
   const p=s.packs.find(p=>p.id===w?.pack);
   if(!validId(w?.id)||!['f','m'].includes(w.sex)||!p||s.wolves.some(x=>x.id===w.id)||wolvesIn(s,p.id).length>=p.cap)throw TypeError('Invalid saved wolf identity');
   const x=makeWolf(w.id,w.pack,w.sex,int(w.age,0,1000,ADULT_DAY+4),
    Array.isArray(w.parents)?Array.from(new Set(w.parents.filter(validId))).filter(id=>id!==w.id).slice(0,2):[],safeName(w.name));
   x.missed=int(w.missed,0,6);x.fed=int(w.fed,0,30);
   s.wolves.push(x);
   const generated=/^wolf:(\d+)$/.exec(w.id);
   if(generated)s.nextId=Math.max(s.nextId,int(Number(generated[1])+1,1,Number.MAX_SAFE_INTEGER));
  }
  s.wolves.sort(byId);
  for(const p of s.packs)if(p.litter){
   const [f,m]=p.litter.parents.map(id=>s.wolves.find(w=>w.id===id&&w.pack===p.id&&mature(w)));
   if(!f||!m||f.sex!=='f'||m.sex!=='m'||related(f,m))p.litter=null;
  }
  for(const k of ['founders','births','matured','immigrants','dispersals','portions','eaten','spoiled'])s.ledger[k]=int(raw.ledger[k],0,MAX_LEDGER);
  for(const k of causes)s.ledger.deaths[k]=int(raw.ledger.deaths?.[k],0,MAX_LEDGER);
  for(const k of Object.keys(prey))s.ledger.kills[k]=int(raw.ledger.kills?.[k],0,MAX_LEDGER);
  if(Array.isArray(raw.history))s.history=raw.history.slice(-MAX_HISTORY).map(e=>cleanEvent(e,s.day)).filter(e=>e&&s.packs.some(p=>p.id===e.pack));
  if(Array.isArray(raw.mealIds))s.mealIds=[...new Set(raw.mealIds.slice(-MAX_HISTORY).filter(validId))];
  const population=s.ledger.founders+s.ledger.births+s.ledger.immigrants-Object.values(s.ledger.deaths).reduce((a,b)=>a+b,0);
  const portions=Object.entries(prey).reduce((n,[key,p])=>n+p.portions*s.ledger.kills[key],0);
  const cache=s.packs.reduce((n,p)=>n+p.cache,0);
  if(population!==s.wolves.length||portions!==s.ledger.portions||cache!==portions-s.ledger.eaten-s.ledger.spoiled)
   throw TypeError('Non-conserving wolf ecology save');
  return s;
 }
 function snapshot(s){return copy(s);}
 function need(s,p){
  const members=wolvesIn(s,p.id);
  return Math.min(CACHE_CAP,members.reduce((acc,w)=>acc+wolfCost(w),0)*CLAIM_GAP);
 }
 function huntRequest(s,pack,preyStock={}){
  const p=s.packs.find(x=>x.id===pack);if(!p)return null;
  const members=wolvesIn(s,p.id);
  if(!members.some(mature)||p.cache>=need(s,p))return null;
  const opts=[];
  for(const [species,rule] of Object.entries(prey)){
   const t=preyStock[species];
   if(!t||!Number.isSafeInteger(t.count)||t.count<0)continue;
   const floor=Math.max(rule.floor,int(t.floor,0,1000000));
   if(t.count<=floor||p.cache+rule.portions>CACHE_CAP)continue;
   opts.push({species,floor,excess:t.count-floor,portions:rule.portions});
  }
  opts.sort((a,b)=>b.excess-a.excess||b.portions-a.portions||(a.species<b.species?-1:1));
  if(!opts.length)return null;
  const {species,floor}=opts[0];
  return {pack,species,floor,shortfall:Math.max(0,need(s,p)-p.cache)};
 }
 // Meant to run in the same host transaction as its actual, eligible prey debit;
 // replaying a save/tick must not manufacture another debit or meal. Have the host
 // reserve/validate its actor, source, stock and stable transaction before debit.
 function recordMeal(s,e){
  const p=s.packs.find(x=>x.id===e?.pack),rule=own(prey,e?.species)?prey[e.species]:null;
  if(!p||!rule||!wolvesIn(s,p.id).some(mature)||p.cache>=need(s,p)||!Number.isSafeInteger(e.seq)||e.seq<=s.lastMealSeq||
   !validId(e.preyId)||s.mealIds.includes(e.preyId)||!Number.isSafeInteger(e.floor)||e.floor<0||
   !Number.isSafeInteger(e.before)||!Number.isSafeInteger(e.after)||e.after!==e.before-1||
   e.after<Math.max(rule.floor,e.floor)||p.cache+rule.portions>CACHE_CAP)return false;
  p.cache+=rule.portions;s.ledger.kills[e.species]++;s.ledger.portions+=rule.portions;
  s.lastMealSeq=e.seq;s.mealIds.push(e.preyId);if(s.mealIds.length>MAX_HISTORY)s.mealIds.shift();
  boundedEvent(s,{kind:'feed',day:s.day,pack:p.id,species:e.species,portions:rule.portions});
  return true;
 }
 function recordDeath(s,id,cause){
  const index=s.wolves.findIndex(w=>w.id===id);
  if(index<0||!causes.has(cause))return false;
  const [w]=s.wolves.splice(index,1);s.ledger.deaths[cause]++;
  const p=s.packs.find(p=>p.id===w.pack);
  if(p.litter?.parents.includes(id))p.litter=null;
  boundedEvent(s,{kind:'death',day:s.day,pack:w.pack,wolf:id,cause});return true;
 }
 function related(a,b){
  return a.parents.includes(b.id)||b.parents.includes(a.id)||a.parents.some(id=>b.parents.includes(id));
 }
 function fertile(s,p){
  const w=wolvesIn(s,p.id).filter(w=>mature(w)&&w.age<w.life-5&&w.missed===0&&w.fed>=FED_TO_BREED).sort(byId);
  for(const f of w)if(f.sex==='f'){
   const m=w.find(m=>m.sex==='m'&&!related(f,m));if(m)return [f.id,m.id];
  }
  return null;
 }
 function allocate(s){
  if(s.nextId>=Number.MAX_SAFE_INTEGER-1)throw RangeError('Wolf identifiers exhausted');
  return 'wolf:'+s.nextId++;
 }
 function nextDay(s,canImmigrate){
  s.day++;
  for(const p of s.packs){
   const current=wolvesIn(s,p.id);
   // Age before allocating food. Pups are fed first, hungry individuals next.
   for(const w of current){
    const before=w.age;w.age++;
    if(w.age>=w.life){recordDeath(s,w.id,'age');continue;}
    if(before<ADULT_DAY&&w.age===ADULT_DAY){s.ledger.matured++;w.matured=true;boundedEvent(s,{kind:'mature',day:s.day,pack:p.id,wolf:w.id});}
   }
   const alive=wolvesIn(s,p.id).sort((a,b)=>Number(young(b))-Number(young(a))||b.missed-a.missed||byId(a,b));
   for(const w of alive){
    const n=wolfCost(w);
    if(p.cache>=n){p.cache-=n;s.ledger.eaten+=n;w.fed=Math.min(30,w.fed+1);w.missed=Math.max(0,w.missed-1);}
    else {w.missed++;w.fed=0;if(w.missed>=(young(w)?3:6))recordDeath(s,w.id,'starvation');}
   }
   if(p.cache>0){const decay=Math.ceil(p.cache/7);p.cache-=decay;s.ledger.spoiled+=decay;}
   const size=wolvesIn(s,p.id).length;
   if(p.litter&&p.litter.due<=s.day){
    const l=p.litter;p.litter=null;
    const ready=l.parents.every(id=>s.wolves.some(w=>w.id===id&&w.pack===p.id&&mature(w)&&w.missed===0));
    if(ready&&p.cache>=2){
     const n=Math.min(l.size,p.cap-size);
     for(let i=0;i<n;i++){
      const id=allocate(s);s.wolves.push(makeWolf(id,p.id,(s.nextId+s.day)%2===0?'f':'m',0,l.parents));
      s.ledger.births++;boundedEvent(s,{kind:'birth',day:s.day,pack:p.id,wolf:id});
     }
    }
    p.nextBreed=Math.min(MAX_DAY,s.day+BREED_GAP);
   }else if(!p.litter&&s.day+GESTATION<=MAX_DAY&&s.day>=p.nextBreed&&size<p.cap&&p.cache>=Math.max(5,size)){
    const pair=fertile(s,p);
    if(pair){
     p.litter={parents:pair,due:s.day+GESTATION,size:Math.min(MAX_LITTER,p.cap-size,2+Number(p.cache>=15))};
     boundedEvent(s,{kind:'den',day:s.day,pack:p.id});
    }
   }
  }
  // At most one approved migrant per destination per cooldown. Use a healthy
  // resident donor first; import from the frontier only when host allows it.
  for(const p of s.packs){
   const dst=wolvesIn(s,p.id),adults=dst.filter(mature);
   if(dst.length>=p.cap||s.day<p.nextMove||adults.length>=2&&adults.some(w=>w.sex==='m')&&adults.some(w=>w.sex==='f'))continue;
   const sex=adults.some(w=>w.sex==='f')?'m':adults.some(w=>w.sex==='m')?'f':s.day%2===0?'f':'m';
   p.nextMove=Math.min(MAX_DAY,s.day+DISPERSAL_GAP);
   const donors=s.packs.filter(q=>q!==p).map(q=>({q,group:wolvesIn(s,q.id).filter(mature)})).filter(({group})=>group.length>=4);
   const candidate=donors.flatMap(({q,group})=>group.filter(w=>w.sex===sex&&w.fed>=2&&w.missed===0&&group.some(other=>other!==w&&other.sex===sex)&&group.some(other=>other.sex!==sex)&&!q.litter?.parents.includes(w.id))).sort(byId)[0];
   const from=candidate?.pack||'frontier';
   let approved=false;
   try{approved=canImmigrate?.({pack:p.id,from,day:s.day,sex})===true;}catch(_){/* host unavailable: don't invent an arrival */}
   if(!approved)continue;
   if(candidate){
    candidate.pack=p.id;s.ledger.dispersals++;boundedEvent(s,{kind:'disperse',day:s.day,pack:p.id,from,wolf:candidate.id});
   }else{
    const id=allocate(s);s.wolves.push(makeWolf(id,p.id,sex,ADULT_DAY+4));s.ledger.immigrants++;
    boundedEvent(s,{kind:'immigrate',day:s.day,pack:p.id,from,wolf:id});
   }
  }
  s.wolves.sort(byId);
 }
 function advance(s,toDay,{canImmigrate}={}){
  const target=int(toDay,0,MAX_DAY,s.day),start=s.day,end=Math.min(target,s.day+MAX_CATCHUP);
  while(s.day<end)nextDay(s,typeof canImmigrate==='function'?canImmigrate:null);
  return {advanced:s.day-start,remaining:Math.max(0,target-s.day)};
 }
 function census(s){
  return {day:s.day,adults:s.wolves.filter(mature).length,pups:s.wolves.filter(young).length,
   packs:s.packs.map(p=>{
    const w=wolvesIn(s,p.id);
    return {id:p.id,adults:w.filter(mature).length,pups:w.filter(young).length,cache:p.cache,denning:!!p.litter};
   }),ledger:copy(s.ledger)};
 }
 return Object.freeze({VERSION,ADULT_DAY,MAX_CATCHUP,prey,load,snapshot,advance,huntRequest,recordMeal,recordDeath,census});
});
