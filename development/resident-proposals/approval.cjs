'use strict';

// Unwired rehearsal. The caller supplies a static, reviewed catalog and live world checks.
// No DOM, clocks, save writes, random IDs or gameplay mutations.
const stockKeys=['wood','stone','twigs'];
const key=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(s);
const count=n=>Number.isSafeInteger(n)&&n>=0;
const positive=n=>count(n)&&n>0;
const own=(object,name)=>object&&Object.hasOwn(object,name)?object[name]:null;
const blank=()=>({version:1,serial:0,rows:[]});
const fail=reason=>({ok:false,reason});

function proposalRules(catalog, checkWorld){
 const plan=(site,layout)=>{
  const p=own(own(catalog,site),layout);
  return key(site)&&key(layout)&&p&&key(p.art)&&key(p.footprint)&&positive(p.stages)&&p.stages<=6&&
    p.cost&&stockKeys.every(k=>!Object.hasOwn(p.cost,k)||count(p.cost[k]))&&
    Object.keys(p.cost).every(k=>stockKeys.includes(k))&&stockKeys.some(k=>positive(p.cost[k]))?p:null;
 };
 const costOf=p=>Object.fromEntries(stockKeys.map(k=>[k,p.cost[k]??0]));
 const designOf=p=>JSON.stringify([p.art,p.footprint]);
 const snapshot=p=>JSON.stringify([p.stages,...Object.values(costOf(p))]);
 const parse=input=>{
  const v=input===undefined?blank():input;
  if(!v||v.version!==1||!count(v.serial)||!Array.isArray(v.rows)||v.rows.length>64)return null;
  const ids=new Set(), active=new Set(),designs=new Set();
  for(const r of v.rows){
   if(!r)return null;
   const p=plan(r.site,r.layout);
   if(!p||r.design!==designOf(p)||r.spec!==snapshot(p)||!positive(r.id)||r.id>v.serial||ids.has(r.id)||!key(r.builder)||!key(r.reason)||
      !count(r.step)||!['offered','declined','approved','built'].includes(r.status))return null;
   if((['offered','declined'].includes(r.status)&&r.step!==0)||
      (r.status==='approved'&&r.step>=p.stages)||(r.status==='built'&&r.step!==p.stages))return null;
   const design=r.site+':'+r.design;
   if(designs.has(design))return null;
   designs.add(design); ids.add(r.id);
   if(r.status!=='declined'){
    if(active.has(r.site))return null;
    active.add(r.site);
   }
  }
  return v;
 };
 const update=(v,current,patch)=>({...v,rows:v.rows.map(r=>r===current?{...r,...patch}:r)});
 const check=(phase,row,p)=>{
  const w=checkWorld(phase,{...row},p);
  if(!w||w.permitted!==true||w.clear!==true||w.dryAccess!==true||w.optional!==true)return false;
  if((phase==='offer'||phase==='approve')&&w.need!==row.reason)return false;
  if((phase==='offer'||phase==='work')&&(w.worker!==row.builder||w.onSite!==true||w.available!==true))return false;
  return phase==='offer'||phase==='work'||w.playerAtPile===true;
 };

 function offer(input,{site,layout,builder,reason}){
  const v=parse(input),p=plan(site,layout);
  if(!v)return fail('unreadable-save');
  if(!p||!key(builder)||!key(reason))return fail('uncatalogued');
  if(v.rows.some(r=>r.site===site&&r.status!=='declined'))return fail('occupied');
  const design=designOf(p);
  if(v.rows.some(r=>r.site===site&&r.design===design))return fail('same-design');
  if(v.rows.length>=64||!count(v.serial+1))return fail('capacity');
  const row={id:v.serial+1,site,layout,design,spec:snapshot(p),builder,reason,status:'offered',step:0};
  if(!check('offer',row,p))return fail('not-ready');
  return {ok:true,book:{...v,serial:row.id,rows:[...v.rows,row]},id:row.id};
 }

 function preview(input,id){
  const r=parse(input)?.rows.find(r=>r.id===id&&r.status==='offered');
  if(!r)return fail('stale');
  const p=plan(r.site,r.layout);
  const w=checkWorld('preview',{...r},p);
  if(w?.playerAtPile!==true)return fail('out-of-reach');
  return {ok:true,id:r.id,builder:r.builder,reason:r.reason,art:p.art,footprint:p.footprint,cost:costOf(p)};
 }

 function decide(input,id,decision,stock){
  const v=parse(input),r=v?.rows.find(r=>r.id===id&&r.status==='offered');
  if(!r)return fail('stale');
  const p=plan(r.site,r.layout);
  if(decision==='decline'){
   if(checkWorld('decline',{...r},p)?.playerAtPile!==true)return fail('out-of-reach');
   return {ok:true,book:update(v,r,{status:'declined'})}; // nothing spent or refunded
  }
  if(decision!=='approve')return fail('unknown-decision');
  if(!check('approve',r,p))return fail('not-ready');
  const cost=costOf(p);
  if(!stock||stockKeys.some(k=>cost[k]>0&&(!count(own(stock,k))||stock[k]<cost[k])))return fail('short-stock');
  const rest={...stock};
  for(const k of stockKeys)if(cost[k]>0)rest[k]-=cost[k];
  // Save book and remaining stock together. Approved work owns the debited materials.
  return {ok:true,book:update(v,r,{status:'approved'}),stock:rest};
 }

 function work(input,id,expectedStep){
  const v=parse(input),r=v?.rows.find(r=>r.id===id&&r.status==='approved');
  if(!r||r.step!==expectedStep)return fail('stale');
  const p=plan(r.site,r.layout);
  if(!check('work',r,p))return fail('not-ready');
  const step=r.step+1,status=step===p.stages?'built':'approved';
  return {ok:true,book:update(v,r,{step,status}),finished:status==='built'};
 }

 return {offer,preview,decide,work};
}

module.exports={proposalRules};
