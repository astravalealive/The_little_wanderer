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
 const quantity=(state,key)=>{const n=Number(state[key]);return Number.isFinite(n)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(n))):0;};
 const day=p=>Math.floor(p.clock/DAY),bucket=p=>Math.floor(p.clock/QUARTER);
 const sum=rows=>rows.reduce((n,r)=>n+r.count,0);
 const fresh=(state,key,p)=>quantity(state,key)?[{born:bucket(p),count:quantity(state,key)}]:[];
 function hydrate(state,initialClock=0){
  const old=state.pantryEcology,valid=old?.version===1&&Number.isFinite(old.clock)&&old.clock>=0&&old.clock<=MAX_CLOCK;
  const p={version:1,clock:valid?old.clock:Number.isFinite(initialClock)?Math.max(0,Math.min(MAX_CLOCK,initialClock)):0,lastSweep:0,bins:{},raidDay:-1,raids:0,raidActors:{},recent:[],lossSeq:0,nannySeen:0,kevSeen:0,protection:{strength:0,lastCheckDay:-1,stopped:0}};
  const d=day(p),b=bucket(p);
  p.lastSweep=valid&&Number.isSafeInteger(old.lastSweep)&&old.lastSweep===d?old.lastSweep:d;
  for(const key of keys){
   const rows=valid&&old.bins?.[key];
   if(!Array.isArray(rows)||rows.length>MAX_BUCKETS||rows.some(r=>!Number.isInteger(r?.born)||r.born<0||r.born>b||!Number.isSafeInteger(r.count)||r.count<=0)||!Number.isSafeInteger(sum(rows))){
    p.bins[key]=fresh(state,key,p);continue;
   }
   p.bins[key]=rows.map(r=>({born:r.born,count:r.count})).sort((a,b)=>a.born-b.born);
  }
  if(valid&&old.raidDay===d&&Number.isInteger(old.raids)&&old.raids>=0&&old.raids<=4){
   p.raidDay=d;p.raids=old.raids;for(let i=0;i<5;i++)if(old.raidActors?.[i]===d)p.raidActors[i]=d;
  }
  if(valid&&Number.isSafeInteger(old.lossSeq)&&old.lossSeq>=0)p.lossSeq=old.lossSeq;
  if(valid&&Number.isSafeInteger(old.nannySeen)&&old.nannySeen>=0&&old.nannySeen<=p.lossSeq)p.nannySeen=old.nannySeen;
  if(valid&&Number.isSafeInteger(old.kevSeen)&&old.kevSeen>=0&&old.kevSeen<=p.lossSeq)p.kevSeen=old.kevSeen;
  const fixture=valid&&old.protection;
  if(fixture){
   p.protection.strength=Number.isSafeInteger(fixture.strength)?Math.max(0,Math.min(4,fixture.strength)):0;
   p.protection.lastCheckDay=Number.isSafeInteger(fixture.lastCheckDay)&&fixture.lastCheckDay>=-1?fixture.lastCheckDay:-1;
   p.protection.stopped=Number.isSafeInteger(fixture.stopped)&&fixture.stopped>=0?fixture.stopped:0;
  }

  if(valid&&Array.isArray(old.recent))p.recent=old.recent.slice(-8).filter(r=>r&&['spoil','pest'].includes(r.type)&&foods[r.key]&&Number.isSafeInteger(r.amount)&&r.amount>0&&Number.isInteger(r.day)&&r.day>=0&&r.day<=d).map(r=>({type:r.type,key:r.key,amount:r.amount,day:r.day}));
  state.pantryEcology=p;sync(state,p);return p;
 }
 // Direct consumption is first-in, first-out. Direct additions are dated by the
 // current quarter-day; no old item inherits a new expiry simply on reload.
 function take(rows,n){
  let remaining=n;while(remaining>0&&rows.length){const r=rows[0],q=Math.min(r.count,remaining);r.count-=q;remaining-=q;if(!r.count)rows.shift();}
  return n-remaining;
 }
 function sync(state,p){
  for(const key of keys){
   const rows=p.bins[key],actual=quantity(state,key),known=sum(rows);
   if(actual<known)take(rows,known-actual);
   else if(actual>known){
    const b=bucket(p),last=rows.at(-1);if(last?.born===b)last.count+=actual-known;
    else rows.push({born:b,count:actual-known});
    // More than ten days' worth of quarter-day buckets: both oldest are
    // already beyond the longest shelf life. Merge without rejuvenating stock.
    while(rows.length>MAX_BUCKETS){rows[1].born=rows[0].born;rows[1].count+=rows[0].count;rows.shift();}
   }
  }
 }
 function debit(state,p,key,amount,type){
  const n=Math.min(quantity(state,key),Math.max(0,Math.floor(amount)));if(!n)return 0;
  state[key]=quantity(state,key)-n;take(p.bins[key],n);
  p.lossSeq=Math.min(Number.MAX_SAFE_INTEGER,p.lossSeq+1);p.recent.push({type,key,amount:n,day:day(p)});if(p.recent.length>8)p.recent.shift();return n;
 }
 function sweep(state,p){
  sync(state,p);const out=[],b=bucket(p);
  for(const key of keys){
   const f=foods[key],past=p.bins[key].filter(r=>b-r.born>=f.shelf).reduce((n,r)=>n+r.count,0);
   if(!past)continue;
   // One gradual loss per day and per food, never an instant wipe of storage.
   const n=debit(state,p,key,Math.min(past,Math.max(1,Math.ceil(past*f.loss))),'spoil');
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
  p.protection.lastCheckDay=worldDay;
  if(p.protection.strength>=2)return {checked:true,repaired:false};
  if(quantity(state,'wood')<12||quantity(state,'twigs')<3)return {checked:true,repaired:false,needs:true};
  state.wood=quantity(state,'wood')-2;state.twigs=quantity(state,'twigs')-2;p.protection.strength=4;
  return {checked:true,repaired:true};
 }
 // Called immediately before an existing atomic physical transfer. It moves
 // only dated cohorts, not inventory; the existing transaction owns counts.
 function transferAges(source,from,target,to,key,amount){
  if(!foods[key]||!Number.isSafeInteger(amount)||amount<=0||quantity(source,key)<amount||source===target||from===to)return false;
  sync(source,from);sync(target,to);
  let left=amount;const rows=from.bins[key],incoming=[];
  while(left>0&&rows.length){
   const r=rows[0],n=Math.min(left,r.count),age=bucket(from)-r.born;
   incoming.push({born:Math.max(0,bucket(to)-age),count:n});
   r.count-=n;left-=n;if(!r.count)rows.shift();
  }
  if(left)throw Error('Pantry age cohorts did not match source quantity');
  const parts=to.bins[key].concat(incoming).sort((a,b)=>a.born-b.born),out=[];
  for(const r of parts){const old=out.at(-1);if(old?.born===r.born)old.count+=r.count;else out.push({...r});}
  while(out.length>MAX_BUCKETS){out[1].born=out[0].born;out[1].count+=out[0].count;out.shift();}
  to.bins[key]=out;return true;
 }
 function status(p,key){const rows=p.bins[key];return {oldest:rows.length?Math.max(0,(bucket(p)-rows[0].born)/4):0,shelf:foods[key].shelf/4,atRisk:rows.filter(r=>bucket(p)-r.born>=foods[key].shelf).reduce((n,r)=>n+r.count,0)};}
 return Object.freeze({DAY,foods,hydrate,sync,advance,raid,status,serviceProtection,transferAges});
});
