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
{
 const P=require('../pantry-ecology'),E=require('../ember-trade'),C=E.campVisit,K=E.kitchen,path=E.supply.route([{x:0,y:0},{x:55,y:0}]);
 const player={rawMeat:2,fish:2},main=P.hydrate(player),crew={provisions:2},market={active:true,gold:8},wallet={purse:4};
 const kitchen=K.clean(null),visit=C.restore({version:1,kind:'visiting',id:0},path);
 const cargo={get rawMeat(){return visit.packed.filter(k=>k==='rawMeat').length;},get fish(){return visit.packed.filter(k=>k==='fish').length;}};
 for(let i=0;i<P.DAY/100;i++)P.advance(player,main,100);
 const bag=P.hydrate(cargo,main.clock),shelf=P.hydrate(kitchen.stock,main.clock);
 let hooks=0;const pay=key=>C.buy(visit,market,wallet,crew,player,key,()=>{hooks++;assert.ok(P.transferAges(player,main,cargo,bag,key,1));});
 assert.equal(pay('food'),false);assert.equal(hooks,0);assert.ok(pay('rawMeat'));assert.ok(pay('fish'));assert.equal(pay('fish'),false);assert.equal(hooks,2);
 for(let i=0;i<P.DAY/100;i++){P.advance(cargo,bag,100,false);P.advance(kitchen.stock,shelf,100);}
 assert.deepEqual(visit.packed,['rawMeat','fish']);assert.equal(P.status(bag,'rawMeat').oldest,2);assert.equal(P.status(bag,'fish').oldest,2);
 for(let i=0;i<1000&&visit.kind!=='idle';i++)C.tick(visit,path,50,crew,()=>true,true,key=>K.stock(kitchen,crew,key,()=>assert.ok(P.transferAges(cargo,bag,kitchen.stock,shelf,key,1))));
 assert.equal(visit.kind,'idle');assert.equal(K.count(kitchen,crew),4);assert.equal(P.status(shelf,'rawMeat').atRisk,1);assert.equal(P.status(shelf,'fish').oldest,2);
 assert.ok(K.begin(kitchen,'rawMeat',0));const batch=JSON.stringify(kitchen.batch);
 for(let i=0;i<P.DAY/100;i++)P.advance(kitchen.stock,shelf,100);
 assert.equal(kitchen.stock.fish,0);assert.equal(JSON.stringify(kitchen.batch),batch);assert.equal(crew.provisions,2);assert.equal(kitchen.animal,0);
 assert.deepEqual([player.rawMeat,player.fish,market.gold,wallet.purse],[1,1,4,8]);
 console.log('PASS paid mixed food cargo preserves age, invalid trade never invokes hook, raw shelf spoils without taking a cooking batch or prepared portions, gold conserved.');
}
{
 const P=require('../pantry-ecology'),E=require('../ember-trade'),K=E.kitchen,C=E.campVisit;
 const crew={provisions:2},k=K.clean(null),visit=C.restore(null,E.supply.route([{x:0,y:0},{x:55,y:0}])),market={active:true,gold:6};
 assert.ok(K.stock(k,crew,'vegetables'));const shelf=P.hydrate(k.stock);
 const ready=()=>C.canRequest(visit,3*180+33,market,{provisions:K.count(k,crew)},true);
 assert.equal(ready(),false,'real pantry has three portions/ingredients');
 for(let i=0;i<7*P.DAY/100;i++)P.advance(k.stock,shelf,100);
 assert.equal(k.stock.vegetables,0);assert.equal(crew.provisions,2);assert.equal(ready(),true,'actual spoilage lowered stock into existing trade threshold');
 console.log('PASS spoilage supplies a genuine scarcity condition to the existing paid trade planner');
}
{
 const P=require('../pantry-ecology'),s={mushrooms:8,wood:20,twigs:5,food:12},p=P.hydrate(s);
 assert.equal(P.dryMushrooms(s,p),0,'fresh food needs no drying');
 advance(s,p,3);assert.equal(P.dryMushrooms(s,p),2);assert.equal(s.mushrooms,8);assert.deepEqual([s.wood,s.twigs],[19,4]);
 assert.equal(P.dried(p,'mushrooms'),2);assert.equal(P.dryMushrooms(s,p),0);assert.equal(s.wood,19);
 const round=JSON.parse(JSON.stringify(s)),book=P.hydrate(round);assert.equal(P.dried(book,'mushrooms'),2);assert.equal(P.dryMushrooms(round,book),0);
 // Consume ordinary oldest fresh stock first, then add a new cohort.
 round.mushrooms-=6;P.sync(round,book);assert.equal(P.dried(book,'mushrooms'),2);
 round.mushrooms+=8;P.sync(round,book);
 advance(round,book,4);assert.equal(P.dried(book,'mushrooms'),2,'spoil younger expired fresh stock, not older still-safe dried stock');
 assert.equal(round.mushrooms,8);assert.equal(P.status(book,'mushrooms').atRisk,6);
 const chest={mushrooms:0},box=P.hydrate(chest,book.clock);
 assert.ok(P.transferAges(round,book,chest,box,'mushrooms',1));round.mushrooms--;chest.mushrooms++;
 assert.equal(P.dried(box,'mushrooms'),1);assert.equal(P.status(box,'mushrooms').oldest,7);assert.equal(P.status(box,'mushrooms').atRisk,0);
 advance(chest,box,1);assert.equal(chest.mushrooms,0,'preserved stock still expires at finite original date');
 assert.equal(P.dryMushrooms(round,book),0,'expired and already dried stocks cannot be revived');
 const low={mushrooms:8,wood:11,twigs:3},lowBook=P.hydrate(low);advance(low,lowBook,3);assert.equal(P.dryMushrooms(low,lowBook),0);assert.equal(low.wood,11);
 console.log('PASS dried batches cost real materials, preserve age and transfer, protect only valid cohorts, never renew or resurrect stock.');
}
{
 const P=require('../pantry-ecology'),A=require('../family-resident-ai');
 const s={vegetables:8,wood:20,twigs:8},book=P.hydrate(s);
 P.serviceProtection(s,book,1);for(let i=0;i<3;i++)assert.ok(P.raid(s,book,i).blocked);
 assert.equal(s.vegetables,8);assert.equal(book.protection.strength,1);
 book.protection.wearSeenNanny=3;book.protection.wearSeenKev=1;book.protection.lastRepairAt=7200;
 const out=JSON.parse(JSON.stringify(s)),loaded=P.hydrate(out);
 assert.deepEqual(loaded.protection,book.protection);
 out.pantryEcology.protection.wearSeenNanny=999;out.pantryEcology.protection.wearSeenKev=-2;out.pantryEcology.protection.lastRepairAt=Infinity;
 const joined=P.hydrate(out);assert.equal(joined.protection.wearSeenNanny,0);assert.equal(joined.protection.wearSeenKev,0);assert.equal(joined.protection.lastRepairAt,-1);
 const roster={nanny:'grand-nanny',kev:'grand-kev'},m=A.load(null,roster),loc={x:2276,y:2144};
 const observe=now=>A.record(m,'nanny',{now,action:'repair',outcome:'observed',tag:'pantryWear',target:'pantry-shutter',location:loc});
 const share=now=>A.share(m,'nanny','kev',{now,inReach:true,firsthand:true,tag:'pantryWear'});
 assert.ok(observe(2000));assert.ok(share(2000));assert.equal(share(2100),false);
 assert.ok(observe(4000));assert.ok(share(4000));assert.equal(share(4100),false);
 let memories=m.actors.kev.memory.filter(e=>e.tag==='pantryWear');assert.equal(memories.length,1);assert.equal(memories[0].at,4000);assert.equal(memories[0].via,'conversation');
 const restored=A.load(JSON.parse(JSON.stringify(m)),roster);assert.deepEqual(restored.actors.kev.memory,m.actors.kev.memory);
 console.log('PASS wear counters and repair time are bounded and survive reload; distinct later firsthand wear reports refresh once, never on repeated conversation.');
}
{
 const P=require('../pantry-ecology'),s={vegetables:20,wood:3,woodStored:30,woodStorageTier:1,twigs:6},p=P.hydrate(s);
 assert.equal(P.fetchProtectionWood(s,p,21),null,'no observed failed inspection');
 assert.deepEqual(P.serviceProtection(s,p,21),{checked:true,repaired:false,needs:true});
 assert.equal(p.protection.woodRequestDay,21);assert.equal(P.fetchProtectionWood(s,p,22),null,'wrong day');
 const copy=JSON.parse(JSON.stringify(s)),book=P.hydrate(copy);assert.equal(book.protection.woodRequestDay,21);
 assert.deepEqual(P.fetchProtectionWood(copy,book,21),{checked:true,moved:2,ready:true});assert.deepEqual([copy.wood,copy.woodStored,copy.twigs,book.protection.repairCargo],[3,28,4,1]);
 assert.equal(copy.wood+copy.woodStored+book.protection.repairCargo*2,33);assert.equal(copy.twigs+book.protection.repairCargo*2,6);
 const mid=JSON.parse(JSON.stringify(copy)),reload=P.hydrate(mid);assert.equal(reload.protection.woodFetchDay,21);assert.equal(reload.protection.lastCheckDay,-1);assert.equal(reload.protection.repairCargo,1);
 assert.equal(P.fetchProtectionWood(mid,reload,21),null,'cannot withdraw twice after reload');
 // Real other chores may spend shared wood/twigs while Kev is away; not his kit.
 mid.wood=0;mid.twigs=1;
 assert.deepEqual(P.serviceProtection(mid,reload,22),{checked:true,repaired:true});assert.deepEqual([mid.wood,mid.woodStored,mid.twigs,reload.protection.strength,reload.protection.repairCargo],[0,28,1,4,0]);
 assert.equal(P.serviceProtection(mid,reload,22),null);assert.equal(P.fetchProtectionWood(mid,reload,22),null);
 for(const stored of [0,4,5,8]){
  const a={wood:3,woodStored:stored,woodStorageTier:1,twigs:6},b=P.hydrate(a);
  P.serviceProtection(a,b,21);assert.deepEqual(P.fetchProtectionWood(a,b,21),{checked:true,moved:0,ready:false});assert.equal(a.woodStored,stored);assert.equal(a.wood,3);assert.equal(b.protection.repairCargo,0);assert.equal(P.fetchProtectionWood(a,b,21),null);
 }
 const a={wood:7,woodStored:5,woodStorageTier:1,twigs:6},b=P.hydrate(a);P.serviceProtection(a,b,21);
 assert.equal(P.fetchProtectionWood(a,b,21).moved,2);assert.equal(a.woodStored,3,'keep the campfire reserve');
 b.protection.strength=3;assert.deepEqual(P.serviceProtection(a,b,21),{checked:true,repaired:false});assert.deepEqual([a.wood,a.woodStored,a.twigs,b.protection.repairCargo],[9,3,6,0],'return intact kit if repair no longer needed');
 const noTwigs={wood:3,woodStored:30,woodStorageTier:1,twigs:2},n=P.hydrate(noTwigs);P.serviceProtection(noTwigs,n,21);assert.equal(P.fetchProtectionWood(noTwigs,n,21),null);
 const noShed={wood:3,woodStored:30,woodStorageTier:0,twigs:6},q=P.hydrate(noShed);P.serviceProtection(noShed,q,21);assert.equal(P.fetchProtectionWood(noShed,q,21),null);
 console.log('PASS actual failed-inspection pickup, conserved two-log/two-twig kit, shared chores cannot spend it, cross-day reload, refund unused kit, reserve and no duplicate.');
}
{
 const P=require('../pantry-ecology');
 const leaves={id:'leaf',x:10,y:10,kind:'leaves'},twig={id:'twig',x:11,y:11,kind:'twig'},log={id:'log',x:12,y:12,kind:'log'},unrelated={id:'stone',x:14,y:14,kind:'stone'};
 let s={wood:20,woodStored:30,twigs:7,leaves:9,fallen:[leaves,twig,log,unrelated]},p=P.hydrate(s);
 const step=(ms,weather)=>{let losses=[];for(let i=0;i<ms/100;i++){P.advance(s,p,100);const changed=P.weatherFallen(s,p,100,weather);if(changed)losses.push(...changed.losses);}return losses;};
 const dry={rain:0,wetness:0},wet={rain:.8,wetness:1};
 assert.deepEqual(step(10000,dry),[]);assert.equal(p.dampClock,0);assert.equal(leaves.dampSince,0);
 assert.deepEqual(step(180000,wet).map(x=>[x.kind,x.amount,x.remaining]),[['leaves',1,2]]);
 assert.deepEqual([P.fallenYield(leaves),P.fallenYield(twig),P.fallenYield(log)],[2,2,2]);
 assert.deepEqual(step(240000,dry),[]);assert.equal(p.dampClock,180000);
 s=JSON.parse(JSON.stringify(s));p=P.hydrate(s);assert.equal(p.dampClock,180000);assert.equal(P.fallenYield(s.fallen[0]),2);
 const fresh={id:'fresh',kind:'leaves',x:20,y:20};s.fallen.push(fresh);step(10000,dry);assert.equal(fresh.dampSince,180000);
 const second=step(180000,{rain:0,wetness:.9});assert.deepEqual(second.map(x=>[x.kind,x.remaining]),[['leaves',1],['twig',1],['leaves',2]]);
 assert.equal(P.fallenYield(s.fallen.find(o=>o.id==='log')),2);
 const third=step(360000,wet);assert.ok(third.some(x=>x.kind==='log'&&x.remaining===1));
 assert.ok(!s.fallen.some(o=>o.id==='twig'||o.id==='leaf'||o.id==='fresh'));assert.equal(P.fallenYield(s.fallen.find(o=>o.id==='log')),1);
 assert.deepEqual([s.wood,s.woodStored,s.twigs,s.leaves],[20,30,7,9]);
 assert.deepEqual(step(720000,wet).filter(o=>o.kind==='log').map(o=>o.remaining),[0]);assert.deepEqual(s.fallen.map(o=>o.id),['stone']);
 // Legacy or invalid ledger dates start fresh; a previously salvaged unit
 // never magically regenerates. No change until actual wet time.
 const bad={wood:9,fallen:[{id:'old',kind:'log',x:0,y:0,dampSince:1e12,dampYield:1}],pantryEcology:{...p,dampClock:-1}};
 s=bad;p=P.hydrate(s);step(10000,dry);assert.equal(s.fallen[0].dampSince,0);assert.equal(P.fallenYield(s.fallen[0]),1);assert.equal(s.wood,9);
 console.log('PASS wet exposure is active-only, legacy grace, dry intervals, partial salvage, reload, eventual ground-only loss and protected storage/carry.');
}
{
 const P=require('../pantry-ecology'),s={fish:8,mushrooms:8,wood:20,twigs:5},p=P.hydrate(s);
 assert.equal(P.dryFish(s,p),0);advance(s,p,2);assert.equal(P.dryFish(s,p),2);
 assert.deepEqual([s.fish,s.mushrooms,s.wood,s.twigs],[8,8,19,4]);assert.equal(P.dried(p,'fish'),2);assert.equal(P.driedShelfDays('fish'),6);assert.equal(P.driedShelfDays('mushrooms'),8);
 assert.equal(P.dryMushrooms(s,p),0,'same daily preparation allowance');assert.equal(P.dryFish(s,p),0);
 const copy=JSON.parse(JSON.stringify(s)),book=P.hydrate(copy);assert.equal(P.dried(book,'fish'),2);assert.equal(P.status(book,'fish').oldest,2);
 copy.fish-=6;P.sync(copy,book);assert.equal(P.dried(book,'fish'),2);
 const shelf={fish:0},to=P.hydrate(shelf,book.clock);
 assert.ok(P.transferAges(copy,book,shelf,to,'fish',1));copy.fish--;shelf.fish++;P.sync(copy,book);P.sync(shelf,to);
 assert.equal(P.dried(to,'fish'),1);assert.equal(P.status(to,'fish').oldest,2);
 advance(shelf,to,3);assert.equal(shelf.fish,1);advance(shelf,to,1);assert.equal(shelf.fish,0);
 advance(copy,book,4);assert.equal(copy.fish,0);assert.equal(P.dryFish(copy,book),0);
 console.log('PASS older fish preservation: cost, shared daily bound, genuine FIFO/paid transfer age, finite expiry, reload.');
}
{
 const P=require('../pantry-ecology'),s={fish:40,pantryEcology:{version:1,clock:40*P.DAY/4,bins:{fish:Array.from({length:40},(_,born)=>({born,count:1,...(born===0?{dried:true}:{})}))}}};
 const p=P.hydrate(s);s.fish++;P.sync(s,p);
 assert.equal(p.bins.fish.length,40);assert.equal(P.dried(p,'fish'),1);assert.deepEqual(p.bins.fish[0],{born:0,count:1,dried:true});
 assert.deepEqual(p.bins.fish[1],{born:1,count:2});assert.equal(p.bins.fish.reduce((n,r)=>n+r.count,0),41);
 console.log('PASS bounded cohorts with singleton oldest dried batch do not crash or renew incompatible stock.');
}

{
 const P=require('../pantry-ecology'),E=require('../ember-trade'),C=E.campVisit,K=E.kitchen;
 const player={rawMeat:8,fish:8,mushrooms:8,wood:20,twigs:5},main=P.hydrate(player);
 assert.equal(P.dryMeat(player,main),0,'fresh meat needs no drying');
 advance(player,main,1);
 assert.equal(P.dryMeat(player,main),2);assert.equal(player.rawMeat,8);assert.deepEqual([player.wood,player.twigs],[19,4]);
 assert.equal(P.driedShelfDays('rawMeat'),5);assert.equal(P.dried(main,'rawMeat'),2);
 assert.equal(P.dryFish(player,main),0,'all food shares one daily preparation allowance');
 assert.ok(main.bins.rawMeat.every(r=>r.born===0),'the actual original date survives drying');
 player.rawMeat-=6;P.sync(player,main);assert.equal(P.dried(main,'rawMeat'),2,'same-date untreated food consumed first');
 const path=E.supply.route([{x:0,y:0},{x:55,y:0}]),visit=C.restore({version:1,kind:'visiting',id:0},path);
 const crew={provisions:1},market={active:true,gold:8},wallet={purse:4},kitchen=K.clean(null);
 const cargo={get rawMeat(){return visit.packed.filter(k=>k==='rawMeat').length;}};
 const bag=P.hydrate(cargo,main.clock),shelf=P.hydrate(kitchen.stock,main.clock);
 assert.ok(C.buy(visit,market,wallet,crew,player,'rawMeat',()=>assert.ok(P.transferAges(player,main,cargo,bag,'rawMeat',1))));
 P.sync(player,main);P.sync(cargo,bag);
 assert.equal(P.dried(main,'rawMeat'),1);assert.equal(P.dried(bag,'rawMeat'),1);
 for(let i=0;i<P.DAY/100;i++){P.advance(cargo,bag,100,false);P.advance(kitchen.stock,shelf,100);}
 for(let i=0;i<1000&&visit.kind!=='idle';i++)C.tick(visit,path,50,crew,()=>true,true,key=>K.stock(kitchen,crew,key,()=>assert.ok(P.transferAges(cargo,bag,kitchen.stock,shelf,key,1))));
 assert.equal(visit.kind,'idle');assert.equal(P.dried(shelf,'rawMeat'),1);assert.equal(P.status(shelf,'rawMeat').oldest,2);
 assert.ok(K.begin(kitchen,'rawMeat',0));P.sync(kitchen.stock,shelf);
 assert.equal(P.dried(shelf,'rawMeat'),0);assert.equal(kitchen.stock.rawMeat,0);assert.equal(kitchen.batch.key,'rawMeat');
 assert.deepEqual([player.rawMeat,market.gold,wallet.purse],[1,6,6]);
 const saved=JSON.parse(JSON.stringify(player)),book=P.hydrate(saved);assert.equal(P.dried(book,'rawMeat'),1);
 advance(saved,book,3);assert.equal(saved.rawMeat,1);advance(saved,book,1);assert.equal(saved.rawMeat,0);
 const expired={rawMeat:8,wood:20,twigs:5},e=P.hydrate(expired);advance(expired,e,2);assert.equal(P.dryMeat(expired,e),0,'never revive expired meat');
 assert.deepEqual([expired.wood,expired.twigs],[20,5]);
 console.log('PASS finite meat drying, shared allowance, original dates, paid cargo to real stew, FIFO, reload and finite expiry.');
}
