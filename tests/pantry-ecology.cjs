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
