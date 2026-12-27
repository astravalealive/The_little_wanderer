const assert=require('node:assert/strict'),api=require('../pantry-ecology.js');
function advance(s,p,days){let all=[];for(let i=0;i<days*api.DAY/100;i++)all.push(...api.advance(s,p,100));return all;}
const s={food:24,fish:20,rawMeat:20,berries:20,mushrooms:20,vegetables:20,eggs:20,wood:900,gold:80,incaMind:{inventory:{fish:9}}};
let p=api.hydrate(s);
assert.equal(p.clock,0);assert.deepEqual(advance(s,p,1),[]);assert.equal(s.fish,20);assert.equal(s.rawMeat,20);
s.rawMeat-=5;api.sync(s,p);s.rawMeat+=8;api.sync(s,p);assert.equal(p.bins.rawMeat[0].count,15);
const fish0=s.fish;
const loss=advance(s,p,1);assert.equal(s.rawMeat,19);assert.equal(s.fish,fish0);assert.equal(loss.find(x=>x.key==='rawMeat').amount,4);assert.equal(s.vegetables,20);
const saved=JSON.parse(JSON.stringify(s));p=api.hydrate(saved);assert.equal(p.clock,2*api.DAY);assert.equal(saved.rawMeat,19);assert.equal(p.bins.rawMeat.length,2);
assert.equal(api.raid(saved,p,0).key,'vegetables');assert.equal(saved.vegetables,19);assert.equal(api.raid(saved,p,0),null);
assert.equal(api.raid(saved,p,1).key,'vegetables');assert.ok(api.raid(saved,p,2));assert.ok(api.raid(saved,p,3));assert.equal(api.raid(saved,p,4),null);
const copy=JSON.parse(JSON.stringify(saved)),book=api.hydrate(copy);assert.equal(api.raid(copy,book,4),null);assert.equal(copy.vegetables,16);
const later=advance(copy,book,1);assert.ok(later.some(r=>r.key==='fish'));assert.ok(later.some(r=>r.key==='food'));assert.equal(copy.vegetables,16);assert.ok(api.raid(copy,book,4));assert.equal(copy.vegetables,15);
assert.equal(copy.wood,900);assert.equal(copy.gold,80);assert.equal(copy.incaMind.inventory.fish,9);
const invalid={fish:3,pantryEcology:{version:1,clock:-1,bins:{fish:[{born:-9,count:999}]}}};const reset=api.hydrate(invalid);assert.equal(invalid.fish,3);assert.equal(reset.clock,0);
assert.equal(api.advance(invalid,reset,api.DAY).length,0);assert.equal(reset.clock,100);
console.log('PASS legacy grace, FIFO, gradual spoilage, real debit, persistent raid limits, independent private stock, invalid ledger recovery.');

const defended={wood:14,twigs:5,vegetables:8},fit=api.hydrate(defended);
assert.deepEqual(api.serviceProtection(defended,fit,7),{checked:true,repaired:true});assert.equal(defended.wood,12);assert.equal(defended.twigs,3);assert.equal(fit.protection.strength,4);
assert.equal(api.serviceProtection(defended,fit,7),null);
for(let i=0;i<4;i++){const q=api.raid(defended,fit,i);assert.ok(q.blocked&&q.amount===0);assert.equal(defended.vegetables,8);assert.equal(fit.protection.strength,3-i);}
assert.equal(fit.protection.stopped,4);const roundTrip=JSON.parse(JSON.stringify(defended)),fit2=api.hydrate(roundTrip);assert.equal(fit2.protection.stopped,4);assert.equal(api.raid(roundTrip,fit2,4),null);
advance(roundTrip,fit2,1);assert.equal(api.raid(roundTrip,fit2,4).amount,1);assert.equal(roundTrip.vegetables,7);
roundTrip.wood=11;roundTrip.twigs=5;assert.deepEqual(api.serviceProtection(roundTrip,fit2,8),{checked:true,repaired:false,needs:true});assert.equal(roundTrip.wood,11);assert.equal(roundTrip.twigs,5);
console.log('PASS real fitting costs, torch reserve, physical pest attempt wear and prevented loss, persistent durability and no duplicate service.');

const central={vegetables:12},center=api.hydrate(central),chest={vegetables:0},carry={vegetables:0};
advance(central,center,6);const box=api.hydrate(chest,center.clock),bag=api.hydrate(carry,center.clock);
assert.equal(central.vegetables,12);assert.ok(api.transferAges(central,center,carry,bag,'vegetables',3));
assert.equal(central.vegetables,12);assert.equal(carry.vegetables,0);central.vegetables-=3;carry.vegetables+=3;
api.sync(central,center);api.sync(carry,bag);assert.equal(api.status(bag,'vegetables').oldest,6);
for(let i=0;i<api.DAY/100;i++)api.advance(carry,bag,100,false);
assert.equal(carry.vegetables,3);assert.equal(api.status(bag,'vegetables').oldest,7);
advance(chest,box,1);
assert.ok(api.transferAges(carry,bag,chest,box,'vegetables',3));carry.vegetables-=3;chest.vegetables+=3;
api.sync(carry,bag);api.sync(chest,box);assert.equal(api.status(box,'vegetables').oldest,7);assert.equal(api.status(box,'vegetables').atRisk,3);
const l=advance(chest,box,1);assert.equal(chest.vegetables,2);assert.ok(l.some(x=>x.key==='vegetables'));
assert.equal(central.vegetables,9);assert.equal(carry.vegetables,0);
console.log('PASS transfer metadata only, old cohorts do not rejuvenate across real carry, aged ingredients spoil in their destination.');
