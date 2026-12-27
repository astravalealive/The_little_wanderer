/* A bounded, simulation-time pantry ledger. Existing inventory remains the authority.
 * No wallet, progression, private character inventory or wall-clock catch-up.
 */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenPantryEcology=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const DAY=1200000,QUARTER=DAY/4,MAX_CLOCK=1e12,MAX_BUCKETS=40;
 const foods=Object.freeze({
  rawMeat:{label:'raw meat',shelf:8,loss:.25},fish:{label:'fish',shelf:10,loss:.25},
  food:{label:'prepared meals',shelf:12,loss:.20},berries:{label:'berries',shelf:16,loss:.18},
  mushrooms:{label:'mushrooms',shelf:16,loss:.18},vegetables:{label:'vegetables',shelf:28,loss:.12},
  eggs:{label:'eggs',shelf:32,loss:.12}
 });
 const keys=Object.keys(foods);
 // Wet active milliseconds per lost salvage unit; wood is much slower than
 // loose leaves. Only real cut material already lying outdoors is eligible.
 const exposed=Object.freeze({leaves:Object.freeze({count:3,step:180000}),twig:Object.freeze({count:2,step:360000}),log:Object.freeze({count:2,step:720000})});
 function fallenYield(o){
  const f=o&&Object.hasOwn(exposed,o.kind)?exposed[o.kind]:null;
  return f?(Number.isInteger(o.dampYield)&&o.dampYield>=1&&o.dampYield<=f.count?o.dampYield:f.count):0;
 }
 const quantity=(state,key)=>{const n=Number(state[key]);return Number.isFinite(n)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n))):0;};
 const day=p=>Math.floor(p.clock/DAY),bucket=p=>Math.floor(p.clock/QUARTER);
 const sum=rows=>rows.reduce((n,r)=>n+r.count,0);
 const driedShelf=Object.freeze({mushrooms:16,fish:14,rawMeat:12});
 const isDried=(key,r)=>Object.hasOwn(driedShelf,key)&&r.dried===true;
 const shelf=(key,r)=>foods[key].shelf+(isDried(key,r)?driedShelf[key]:0);
 const driedShelfDays=key=>Object.hasOwn(driedShelf,key)?(foods[key].shelf+driedShelf[key])/4:0;
 const expired=(key,r,b)=>b-r.born>=shelf(key,r);
 const sorted=rows=>rows.sort((a,b)=>a.born-b.born||Number(!!a.dried)-Number(!!b.dried));
 function compact(rows){
  sorted(rows);
  // Same-date same-treatment cohorts merge; mixed treatment never inherits
  // the other's expiry. Compact only compatible oldest cohorts when bounded.
  for(let i=1;i<rows.length;){const a=rows[i-1],b=rows[i];if(a.born===b.born&&!!a.dried===!!b.dried){a.count+=b.count;rows.splice(i,1);}else i++;}
  while(rows.length>MAX_BUCKETS){
   // The oldest treatment may be a singleton. Find the first compatible
   // pair instead of mixing treatment or attempting to merge into index -1.
   let first=0,second=-1;
   while(second<0){second=rows.findIndex((r,i)=>i>first&&!!r.dried===!!rows[first].dried);if(second<0)first++;}
   rows[first].count+=rows[second].count;rows.splice(second,1);sorted(rows);
  }
  return rows;
 }
 const fresh=(state,key,p)=>quantity(state,key)?[{born:bucket(p),count:quantity(state,key)}]:[];
 function hydrate(state,initialClock=0){
  const old=state.pantryEcology,valid=old?.version===1&&Number.isFinite(old.clock)&&old.clock>=0&&old.clock<=MAX_CLOCK;
  const p={version:1,clock:valid?old.clock:Number.isFinite(initialClock)?Math.max(0,Math.min(MAX_CLOCK,initialClock)):0,lastSweep:0,dampClock:0,lastDampSweep:0,bins:{},raidDay:-1,raids:0,raidActors:{},recent:[],lossSeq:0,nannySeen:0,kevSeen:0,dryDay:-1,protection:{strength:0,lastCheckDay:-1,stopped:0,wearSeenNanny:0,wearSeenKev:0,lastRepairAt:-1,woodRequestDay:-1,woodFetchDay:-1,repairCargo:0}};
  const d=day(p),b=bucket(p);
  p.lastSweep=valid&&Number.isSafeInteger(old.lastSweep)&&old.lastSweep===d?old.lastSweep:d;
  if(valid&&Number.isFinite(old.dampClock)&&old.dampClock>=0&&old.dampClock<=p.clock)p.dampClock=old.dampClock;
  p.lastDampSweep=valid&&Number.isFinite(old.lastDampSweep)&&old.lastDampSweep>=0&&old.lastDampSweep<=p.clock?old.lastDampSweep:p.clock;
  for(const key of keys){
   const rows=valid&&old.bins?.[key];
   if(!Array.isArray(rows)||rows.length>MAX_BUCKETS||rows.some(r=>!Number.isInteger(r?.born)||r.born<0||r.born>b||!Number.isSafeInteger(r.count)||r.count<=0)||!Number.isSafeInteger(sum(rows))){
    p.bins[key]=fresh(state,key,p);continue;
   }
   p.bins[key]=compact(rows.map(r=>({born:r.born,count:r.count,...(isDried(key,r)?{dried:true}:{})})));
  }
  if(valid&&old.raidDay===d&&Number.isInteger(old.raids)&&old.raids>=0&&old.raids<=4){
   p.raidDay=d;p.raids=old.raids;for(let i=0;i<5;i++)if(old.raidActors?.[i]===d)p.raidActors[i]=d;
  }
  if(valid&&Number.isSafeInteger(old.lossSeq)&&old.lossSeq>=0)p.lossSeq=old.lossSeq;
  if(valid&&Number.isSafeInteger(old.nannySeen)&&old.nannySeen>=0&&old.nannySeen<=p.lossSeq)p.nannySeen=old.nannySeen;
  if(valid&&Number.isSafeInteger(old.kevSeen)&&old.kevSeen>=0&&old.kevSeen<=p.lossSeq)p.kevSeen=old.kevSeen;
  if(valid&&Number.isSafeInteger(old.dryDay)&&old.dryDay>=-1&&old.dryDay<=d)p.dryDay=old.dryDay;
  const fixture=valid&&old.protection;
  if(fixture){
   p.protection.strength=Number.isSafeInteger(fixture.strength)?Math.max(0,Math.min(4,fixture.strength)):0;
   p.protection.lastCheckDay=Number.isSafeInteger(fixture.lastCheckDay)&&fixture.lastCheckDay>=-1?fixture.lastCheckDay:-1;
   p.protection.stopped=Number.isSafeInteger(fixture.stopped)&&fixture.stopped>=0?fixture.stopped:0;
   for(const key of ['wearSeenNanny','wearSeenKev'])if(Number.isSafeInteger(fixture[key])&&fixture[key]>=0&&fixture[key]<=p.protection.stopped)p.protection[key]=fixture[key];
   if(Number.isSafeInteger(fixture.lastRepairAt)&&fixture.lastRepairAt>=-1&&fixture.lastRepairAt<=MAX_CLOCK)p.protection.lastRepairAt=fixture.lastRepairAt;
   if(Number.isSafeInteger(fixture.woodRequestDay)&&fixture.woodRequestDay>=0&&fixture.woodRequestDay===p.protection.lastCheckDay&&p.protection.strength<2)p.protection.woodRequestDay=fixture.woodRequestDay;
   if(Number.isSafeInteger(fixture.woodFetchDay)&&fixture.woodFetchDay>=-1)p.protection.woodFetchDay=fixture.woodFetchDay;
   if(fixture.repairCargo===1&&p.protection.woodFetchDay>=0)p.protection.repairCargo=1;
  }

  if(valid&&Array.isArray(old.recent))p.recent=old.recent.slice(-8).filter(r=>r&&['spoil','pest'].includes(r.type)&&foods[r.key]&&Number.isSafeInteger(r.amount)&&r.amount>0&&Number.isInteger(r.day)&&r.day>=0&&r.day<=d).map(r=>({type:r.type,key:r.key,amount:r.amount,day:r.day}));
  state.pantryEcology=p;sync(state,p);return p;
 }
 // Direct consumption is first-in, first-out. Direct additions are dated by the
 // current quarter-day; no old item inherits a new expiry simply on reload.
 function take(rows,n,eligible=()=>true){
  let remaining=n;for(let i=0;remaining>0&&i<rows.length;){const r=rows[i];if(!eligible(r)){i++;continue;}const q=Math.min(r.count,remaining);r.count-=q;remaining-=q;if(!r.count)rows.splice(i,1);else i++;}
  return n-remaining;
 }
 function sync(state,p){
  for(const key of keys){
   const rows=p.bins[key],actual=quantity(state,key),known=sum(rows);
   if(actual<known)take(rows,known-actual);
   else if(actual>known){
    const b=bucket(p),last=rows.at(-1);if(last?.born===b&&!last.dried)last.count+=actual-known;
    else rows.push({born:b,count:actual-known});
    if(rows.length>MAX_BUCKETS||last?.born===b&&last.dried)compact(rows);
   }
  }
 }
 function debit(state,p,key,amount,type,eligible=()=>true){
  const n=take(p.bins[key],Math.min(quantity(state,key),Math.max(0,Math.floor(amount))),eligible);if(!n)return 0;
  state[key]=quantity(state,key)-n;
  p.lossSeq=Math.min(Number.MAX_SAFE_INTEGER,p.lossSeq+1);p.recent.push({type,key,amount:n,day:day(p)});if(p.recent.length>8)p.recent.shift();return n;
 }
 function sweep(state,p){
  sync(state,p);const out=[],b=bucket(p);
  for(const key of keys){
   const f=foods[key],past=p.bins[key].filter(r=>expired(key,r,b)).reduce((n,r)=>n+r.count,0);
   if(!past)continue;
   // One gradual loss per day and per food, never an instant wipe of storage.
   const n=debit(state,p,key,Math.min(past,Math.max(1,Math.ceil(past*f.loss))),'spoil',r=>expired(key,r,b));
   if(n)out.push({key,amount:n});
  }
  p.lastSweep=day(p);return out;
 }
 function advance(state,p,dt,spoil=true){
  if(!Number.isFinite(dt)||dt<=0)return [];
  const before=p.clock;p.clock=Math.min(MAX_CLOCK,p.clock+Math.min(100,dt));
  if(Math.floor(p.clock/2500)!==Math.floor(before/2500))sync(state,p);
  if(day(p)<=p.lastSweep)return [];
  if(!spoil){p.lastSweep=day(p);return [];}
  return sweep(state,p);
 }
 // Track cumulative active wet exposure. Every 10 active seconds, date
 // newly observed piles and reduce only their uncollected salvage quantity.
 // Legacy/malformed dates receive a fresh grace period; dry time never
 // magically restores previously lost material. No storage or backpack debit.
 function weatherFallen(state,p,dt,weather){
  if(!Number.isFinite(dt)||dt<=0)return null;
  if(Number.isFinite(weather?.rain)&&weather.rain>.35||Number.isFinite(weather?.wetness)&&weather.wetness>.75)
   p.dampClock=Math.min(p.clock,p.dampClock+Math.min(100,dt));
  if(p.clock-p.lastDampSweep<10000)return null;
  p.lastDampSweep=p.clock;
  const losses=[],expired=new Set();let changed=false;
  for(const o of Array.isArray(state.fallen)?state.fallen:[]){
   const f=o&&Object.hasOwn(exposed,o.kind)?exposed[o.kind]:null;
   if(!f||!Number.isFinite(o.x)||!Number.isFinite(o.y)||typeof o.id!=='string')continue;
   if(!Number.isFinite(o.dampSince)||o.dampSince<0||o.dampSince>p.dampClock){
    o.dampSince=p.dampClock;changed=true;
   }
   const before=fallenYield(o),after=Math.min(before,Math.max(0,f.count-Math.floor((p.dampClock-o.dampSince)/f.step)));
   if(after===before)continue;
   changed=true;losses.push({kind:o.kind,x:o.x,y:o.y,amount:before-after,remaining:after});
   if(after)o.dampYield=after;else expired.add(o);
  }
  if(expired.size)state.fallen=state.fallen.filter(o=>!expired.has(o));
  return changed?{losses}:null;
 }
 // The host calls only on a physical successful arrival, not a random roll.
 function raid(state,p,actor){
  if(!Number.isInteger(actor)||actor<0||actor>=5)return null;
  const d=day(p);
  if(p.raidDay!==d){p.raidDay=d;p.raids=0;p.raidActors={};}
  if(p.raids>=4||p.raidActors[actor]===d)return null;
  sync(state,p);
  const order=['vegetables','berries','food','eggs','fish','mushrooms','rawMeat'];
  const key=order.find(k=>quantity(state,k)>0);
  if(!key)return null;
  // Physical attempts at a fitted shutter wear it instead of debiting food.
  if(p.protection.strength>0){
   p.protection.strength--;p.protection.stopped=Math.min(Number.MAX_SAFE_INTEGER,p.protection.stopped+1);
   p.raids++;p.raidActors[actor]=d;return {blocked:true,amount:0,remaining:p.protection.strength};
  }
  if(!debit(state,p,key,1,'pest'))return null;
  p.raids++;p.raidActors[actor]=d;return {key,amount:1};
 }
 // The host validates real Kev, current dry reach and priority. Retain timber
 // and a twig for the dusk torch routine instead of spending the last supplies.
 function serviceProtection(state,p,worldDay){
  if(!Number.isSafeInteger(worldDay)||worldDay<0||p.protection.lastCheckDay===worldDay)return null;
  p.protection.lastCheckDay=worldDay;p.protection.woodRequestDay=-1;
  if(p.protection.repairCargo===1){
   // These materials were already debited at the shed. If repair is no
   // longer needed, physically hand them back here rather than lose them.
   p.protection.repairCargo=0;
   if(p.protection.strength>=2){state.wood=quantity(state,'wood')+2;state.twigs=quantity(state,'twigs')+2;return {checked:true,repaired:false};}
   p.protection.strength=4;return {checked:true,repaired:true};
  }
  if(p.protection.strength>=2)return {checked:true,repaired:false};
  if(quantity(state,'wood')<12||quantity(state,'twigs')<3){
   if(quantity(state,'wood')<12&&quantity(state,'twigs')>=3&&p.protection.woodFetchDay!==worldDay)p.protection.woodRequestDay=worldDay;
   return {checked:true,repaired:false,needs:true};
  }
  state.wood=quantity(state,'wood')-2;state.twigs=quantity(state,'twigs')-2;p.protection.strength=4;
  return {checked:true,repaired:true};
 }
 // Only a local failed repair creates this request. The host confirms Kev
 // at the finished shed; keep three stored logs for the campfire, and spend
 // a small kit is reserved by physical pickup, spent only at the pantry.
 function fetchProtectionWood(state,p,worldDay){
  const f=p.protection;
  if(!Number.isSafeInteger(worldDay)||worldDay<0||f.woodRequestDay!==worldDay||f.lastCheckDay!==worldDay||f.woodFetchDay===worldDay||
     f.strength>=2||![1,2,3].includes(state.woodStorageTier)||quantity(state,'twigs')<3)return null;
  const carried=quantity(state,'wood'),stored=quantity(state,'woodStored');
  f.woodFetchDay=worldDay;f.woodRequestDay=-1;
  if(f.repairCargo||stored<5||carried+stored<12)return {checked:true,moved:0,ready:false};
  // A two-log/two-twig repair kit is held by Kev, separate from shared
  // stores. Ordinary fires and construction cannot spend it en route.
  state.woodStored=stored-2;state.twigs=quantity(state,'twigs')-2;
  f.repairCargo=1;f.lastCheckDay=-1;
  return {checked:true,moved:2,ready:true};
 }
 // Called immediately before an existing atomic physical transfer. It moves
 // only dated cohorts, not inventory; the existing transaction owns counts.
 function transferAges(source,from,target,to,key,amount){
  if(!foods[key]||!Number.isSafeInteger(amount)||amount<=0||quantity(source,key)<amount||source===target||from===to)return false;
  sync(source,from);sync(target,to);
  let left=amount;const rows=from.bins[key],incoming=[];
  while(left>0&&rows.length){
   const r=rows[0],n=Math.min(left,r.count),age=bucket(from)-r.born;
   incoming.push({born:Math.max(0,bucket(to)-age),count:n,...(isDried(key,r)?{dried:true}:{})});
   r.count-=n;left-=n;if(!r.count)rows.shift();
  }
  if(left)throw Error('Pantry age cohorts did not match source quantity');
  to.bins[key]=compact(to.bins[key].concat(incoming).map(r=>({...r})));return true;
 }
 // A real preparation can extend the original date only once, never revive
 // stale stock. Retain three untouched food units and emergency timber/twigs.
 function dryCrop(state,p,key,minAge){
  sync(state,p);const b=bucket(p),d=day(p),rows=p.bins[key];
  if(p.dryDay===d||quantity(state,key)<6||quantity(state,'wood')<12||quantity(state,'twigs')<3)return 0;
  let left=Math.min(2,quantity(state,key)-3),done=0;const cured=[];
  for(const r of rows){if(!left)break;const age=b-r.born;if(r.dried||age<minAge||expired(key,r,b))continue;const n=Math.min(left,r.count);r.count-=n;left-=n;done+=n;cured.push({born:r.born,count:n,dried:true});}
  if(!done)return 0;
  p.bins[key]=compact(rows.filter(r=>r.count>0).concat(cured));p.dryDay=d;
  state.wood=quantity(state,'wood')-1;state.twigs=quantity(state,'twigs')-1;return done;
 }
 function dryMushrooms(state,p){return dryCrop(state,p,'mushrooms',8);}
 function dryFish(state,p){return dryCrop(state,p,'fish',4);}
 function dryMeat(state,p){return dryCrop(state,p,'rawMeat',3);}
 function dried(p,key){return Object.hasOwn(driedShelf,key)?p.bins[key].filter(r=>isDried(key,r)).reduce((n,r)=>n+r.count,0):0;}
 function status(p,key){const rows=p.bins[key];return {oldest:rows.length?Math.max(0,(bucket(p)-rows[0].born)/4):0,shelf:foods[key].shelf/4,atRisk:rows.filter(r=>expired(key,r,bucket(p))).reduce((n,r)=>n+r.count,0)};}
 return Object.freeze({DAY,foods,exposed,fallenYield,weatherFallen,hydrate,sync,advance,raid,status,serviceProtection,fetchProtectionWood,transferAges,dryMushrooms,dryFish,dryMeat,dried,driedShelfDays});
});
