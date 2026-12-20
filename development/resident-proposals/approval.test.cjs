'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const {proposalRules}=require('./approval.cjs');
const small={art:'timber-span',footprint:'short-rectangle',stages:2,cost:{wood:6,stone:2}};
const catalog={bank:{timber:small,duplicate:{...small,cost:{wood:7,stone:3},stages:3},stone:{art:'stone-span',footprint:'short-rectangle',stages:3,cost:{wood:2,stone:9}},torch:{art:'unlisted-asset',footprint:'none'}}};
const flags={permitted:true,clear:true,dryAccess:true,optional:true,need:'long-detour',worker:'amy',onSite:true,available:true,playerAtPile:true};
const event={site:'bank',layout:'timber',builder:'amy',reason:'long-detour'};
const stock=Object.freeze({wood:8,stone:10,fish:7});
const round=s=>JSON.parse(JSON.stringify(s));
const world=overrides=>({ ...flags,...overrides });
const setup=overrides=>proposalRules(catalog,()=>world(overrides));

test('proposal requires witnessed benefit, a physical builder, dry access and optional land',()=>{
 for(const [k,bad] of Object.entries({permitted:false,clear:false,dryAccess:false,optional:false,need:'different',worker:'kev',onSite:false,available:false}))
  a.equal(setup({[k]:bad}).offer(undefined,event).reason,'not-ready',k);
 a.equal(setup().offer(undefined,{...event,layout:'torch'}).reason,'uncatalogued');
 a.equal(setup().offer(undefined,{...event,layout:'__proto__'}).reason,'uncatalogued');
});

test('preview grants no work, waits through reload, and does not spend resources',()=>{
 const r=setup(),p=r.offer(undefined,event),b=round(p.book);
 a.ok(p.ok); a.equal(p.stock,undefined);
 a.deepEqual(r.preview(b,p.id),{ok:true,id:1,builder:'amy',reason:'long-detour',art:'timber-span',footprint:'short-rectangle',cost:{wood:6,stone:2,twigs:0}});
 a.equal(setup({playerAtPile:false}).preview(b,p.id).reason,'out-of-reach');
 a.equal(r.work(b,p.id,0).reason,'stale');
 a.equal(r.offer(b,{...event,layout:'stone'}).reason,'occupied');
});

test('decline does not debit or leave an active pile; the same design cannot be recycled under a new name',()=>{
 const r=setup(),p=r.offer(undefined,event),d=r.decide(p.book,p.id,'decline',stock);
 a.ok(d.ok);a.equal(d.stock,undefined);a.equal(d.book.rows[0].status,'declined');
 a.equal(r.preview(d.book,p.id).reason,'stale');
 a.equal(r.offer(round(d.book),event).reason,'same-design');
 a.equal(r.offer(round(d.book),{...event,layout:'duplicate'}).reason,'same-design');
 const changed=r.offer(d.book,{...event,layout:'stone'});
 a.ok(changed.ok);a.equal(changed.id,p.id+1);
 a.equal(r.decide(changed.book,p.id,'approve',stock).reason,'stale');
 a.equal(setup({playerAtPile:false}).decide(changed.book,changed.id,'decline',stock).reason,'out-of-reach');
});

test('approval rechecks the world and finite stock; successful debit happens once',()=>{
 const q=setup().offer(undefined,event);
 for(const [k,bad] of Object.entries({permitted:false,clear:false,dryAccess:false,optional:false,need:'gone',playerAtPile:false}))
  a.equal(setup({[k]:bad}).decide(q.book,q.id,'approve',stock).reason,'not-ready',k);
 const r=setup();
 for(const wood of [undefined,5,-1,Infinity,6.5,'8'])
  a.equal(r.decide(q.book,q.id,'approve',{wood,stone:10}).reason,'short-stock');
 const approved=r.decide(q.book,q.id,'approve',stock);
 a.deepEqual(approved.stock,{wood:2,stone:8,fish:7});a.equal(stock.wood,8);
 a.equal(q.book.rows[0].status,'offered');
 a.equal(r.decide(round(approved.book),q.id,'approve',approved.stock).reason,'stale');
});

test('work pauses when unsafe, requires physical presence and resumes after a reload without another debit',()=>{
 const r=setup(),p=r.offer(undefined,event),approved=r.decide(p.book,p.id,'approve',stock);
 for(const [k,bad] of Object.entries({permitted:false,clear:false,dryAccess:false,optional:false,worker:'kev',onSite:false,available:false}))
  a.equal(setup({[k]:bad}).work(approved.book,p.id,0).reason,'not-ready',k);
 const first=r.work(approved.book,p.id,0);
 a.ok(first.ok);a.equal(first.finished,false);a.equal(first.stock,undefined);
 a.equal(r.work(first.book,p.id,0).reason,'stale');
 const finished=r.work(round(first.book),p.id,1);
 a.equal(finished.finished,true);a.equal(finished.book.rows[0].status,'built');
 a.equal(r.work(finished.book,p.id,2).reason,'stale');
});

test('unknown schemas, changed arts, corrupt stages and duplicate rows fail closed',()=>{
 const r=setup(),p=r.offer(undefined,event);
 const cases=[null,{...p.book,version:2},{...p.book,serial:0},{...p.book,rows:[p.book.rows[0],p.book.rows[0]]},
  {...p.book,rows:[{...p.book.rows[0],step:2}]},{...p.book,rows:[{...p.book.rows[0],design:'changed'}]}];
 for(const raw of cases){
  a.equal(r.offer(raw,event).reason,'unreadable-save');
  a.equal(r.decide(raw,p.id,'approve',stock).reason,'stale');
 }
 const changed=proposalRules({bank:{timber:{...small,art:'changed-art'}}},()=>world());
 a.equal(changed.decide(round(p.book),p.id,'approve',stock).reason,'stale');
});
