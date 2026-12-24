'use strict';
const assert=require('node:assert/strict');
const {hamlet:h,DAY,create,advance}=require('../saltwick-life.js');
const t=(d,p)=>DAY*d+p;
const s=h.create(undefined,0),coast=create(undefined,0);
h.advance(s,47);assert.equal(h.view(s,47).person.action,'sow');
h.advance(s,48);assert.deepEqual(h.view(s,48).stock,{seed:3,grain:0,cut:0});
assert.equal(h.view(s,48).field,'sown');
h.advance(s,t(1,86));assert.equal(h.view(s,t(1,86)).field,'growing');assert.equal(s.cut,0);
h.advance(s,t(2,85));assert.equal(h.view(s,t(2,85)).person.action,'sickle');
h.advance(s,t(2,86));assert.equal(s.harvested,8);assert.equal(s.grain,0);assert.equal(s.cut,8);
h.advance(s,t(2,100));assert.match(h.view(s,t(2,100)).person.activity,/Carrying barley/);
const saved=h.snapshot(s),loaded=h.create(saved,t(2,100));
h.advance(loaded,t(2,105));assert.equal(loaded.grain,8);assert.equal(loaded.cut,0);
h.advance(loaded,t(2,105));assert.equal(loaded.grain,8,'no reload or repeated-time credit');
h.advance(loaded,t(3,112));assert.equal(loaded.grain,5);assert.equal(loaded.seed,3);
assert.equal(h.view(loaded,t(3,170)).person.homeAction,'sleep');
assert.equal(h.view(loaded,t(3,83)).person.inside,undefined);
assert.equal(coast.stock.grain,12);advance(coast,t(1,170));assert.equal(coast.stock.grain,9);
const none=h.create({version:1,cursor:0,seed:0,grain:0},0);
h.advance(none,t(1,150));assert.equal(none.sown,-1);assert.equal(none.grain,0);
const full=h.create({version:1,cursor:t(2,50),seed:3,grain:32,sown:48},0);
h.advance(full,t(2,106));assert.equal(full.harvested,0);
assert.equal(h.view(full,t(2,106)).field,'ripe');
const bounded=h.create(undefined,0);h.advance(bounded,t(7000,115));
assert.equal(bounded.seed,3);assert.equal(bounded.harvested,0);
console.log('Saltwick hamlet: bounded planting, growth, one delivery, reserve seed, shortages, reload and distinct harbour stock passed.');
const farm=h.create(undefined,0);
h.advance(farm,55);assert.deepEqual(farm.fleece,[1,1]);assert.equal(farm.grazed,4);assert.equal(farm.grass,11);
h.advance(farm,t(1,85));assert.deepEqual(farm.fleece,[2,2]);assert.equal(farm.rawWool,0);
h.advance(farm,t(2,80));assert.equal(h.view(farm,t(2,80)).flock.shepherd.action,'shears');
h.advance(farm,t(2,84));assert.deepEqual(farm.fleece,[0,3]);assert.equal(farm.rawWool,2);assert.equal(farm.wool,0);
h.advance(farm,t(2,96));assert.equal(h.view(farm,t(2,96)).flock.shepherd.action,'wool');
const resumed=h.create(h.snapshot(farm),t(2,96));
h.advance(resumed,t(2,101));h.advance(resumed,t(2,101));
assert.equal(resumed.rawWool,0);assert.equal(resumed.wool,2);assert.equal(resumed.woolStored,2);
h.advance(resumed,t(3,84));assert.deepEqual(resumed.fleece,[1,0],'the newly shorn first sheep cannot yield another fleece overnight');
const barren=h.create({version:1,cursor:40,grass:0,fleece:[2,2]},40);
h.advance(barren,85);assert.deepEqual(barren.fleece,[2,2]);assert.equal(barren.rawWool,0);
const overfull=h.create({version:1,cursor:80,fleece:[3,3],wool:15},80);
h.advance(overfull,105);assert.equal(overfull.wool,15);assert.deepEqual(overfull.fleece,[3,3]);
assert.equal(h.fenceBlocked(696,6129),false);assert.equal(h.fenceBlocked(696,6104),true);
assert.equal(h.view(resumed,t(3,171)).flock.shepherd.homeAction,'sleep');
console.log('Inland flock: grazing debit, fed growth, shearing, in-transit reload, deposit, wool cap and east gate passed.');
const work=h.create({version:1,cursor:25,wool:2},25);
h.advance(work,43);assert.equal(work.wool,2);
h.advance(work,47);assert.equal(work.wool,0);assert.equal(work.parcel,2);assert.equal(work.fibre,0);
assert.equal(h.view(work,55).loom.weaver.action,'wool');
const weaving=h.create(h.snapshot(work),55);
h.advance(weaving,63);assert.equal(weaving.parcel,0);assert.equal(weaving.fibre,2);
h.advance(weaving,76);assert.equal(h.view(weaving,76).loom.weaver.action,'spindle');
h.advance(weaving,81);assert.equal(weaving.fibre,0);assert.equal(weaving.yarn,2);assert.equal(weaving.cloth,0);
h.advance(weaving,111);assert.equal(h.view(weaving,111).loom.weaver.homeAction,'weaving');
h.advance(weaving,115);h.advance(weaving,115);
assert.equal(weaving.cloth,1);assert.equal(weaving.yarn,0);assert.equal(weaving.woven,1);
const empty=h.create({version:1,cursor:25,wool:0},25);h.advance(empty,117);
assert.equal(empty.cloth,0);assert.equal(empty.loomDay,-1);
const fullLoom=h.create({version:1,cursor:25,wool:2,yarn:2,cloth:12},25);h.advance(fullLoom,118);
assert.equal(fullLoom.cloth,12);assert.equal(fullLoom.wool,2);assert.equal(fullLoom.yarn,2);
console.log('Loom: actual wool, parcel reload, spun yarn, one finished cloth, empty and full storage pass.');

{
const v=require('../saltwick-life');
const setup=({grain=10,portGrain=0,patch={},coast={},at=15}={})=>({
 port:v.create({version:1,cursor:at,stock:{grain:portGrain,bread:0,...coast}}),
 farm:v.hamlet.create({version:1,cursor:at,grain,seed:3,sown:0,wool:2,...patch})
});
const jump=(g,t,places)=>{v.advanceNetwork(g.port,g.farm,t,places);return v.hamlet.view(g.farm,t);};
const saved=g=>JSON.parse(JSON.stringify({port:v.snapshot(g.port),farm:v.hamlet.snapshot(g.farm)}));
const read=g=>({port:v.create(g.port),farm:v.hamlet.create(g.farm)});
const units=g=>g.farm.grain+g.farm.seed+g.farm.supply.cargo+g.port.stock.grain+g.port.totals.bread;
const load=setup(),base=units(load);
assert.equal(jump(load,28).person.activity,'Going to collect barley');
assert.equal(load.farm.grain,10);
const travelling=jump(load,40);
assert.equal(travelling.person.moving,true);
assert.equal(travelling.person.barleySack,true);
assert.equal(travelling.person.inside,false);
assert.equal(load.farm.grain,8);
assert.equal(load.port.stock.grain,0);
assert.equal(load.farm.supply.cargo,2);
assert.equal(units(load),base);
const resumed=read(saved(load));
assert.equal(jump(resumed,55.4).person.activity,'Handing barley over at the bakehouse');
assert.equal(resumed.farm.supply.total,2);
assert.equal(resumed.port.stock.grain,2);
assert.equal(resumed.farm.supply.cargo,0);
assert.equal(units(resumed),base);
jump(resumed,56);assert.equal(resumed.port.stock.bread,1);
jump(resumed,55);jump(resumed,56);
assert.equal(resumed.port.totals.bread,1);
assert.equal(units(resumed),base);
const next=read(saved(resumed));
assert.equal(jump(next,104.5).person.activity,'Sharing the delivery tally at the barn');
assert.equal(next.farm.supply.messageBarley,2);
assert.equal(next.farm.supply.messageWool,0,'only wool still on the shelf is reported');
assert.equal(jump(next,121.5).person.inside,true);
assert.equal(jump(next,173).person.homeAction,'sleep');
assert.equal(next.farm.supply.cargo,0);
assert.equal(units(next),base);
const regular=setup({portGrain:5});
jump(regular,60);assert.equal(regular.farm.supply.day,-1);
const harvest=setup({at:375});jump(harvest,447);assert.equal(harvest.farm.supply.day,-1);assert.equal(harvest.farm.cut,8);
const planting=setup({patch:{sown:-1}});jump(planting,52);assert.equal(planting.farm.sown,48);assert.equal(planting.farm.supply.day,-1);
const thin=setup({grain:6});jump(thin,60);assert.equal(thin.farm.supply.cargo,0);assert.equal(thin.farm.grain,6);
const partial=setup();jump(partial,40);partial.port.stock.grain=v.CAP.grain-1;
const remaining=jump(partial,60);
assert.equal(partial.farm.supply.total,1);assert.equal(partial.farm.supply.cargo,1);assert.equal(remaining.person.barleySack,true);
const returning=read(saved(partial));jump(returning,104);assert.equal(returning.farm.supply.returned,1);assert.equal(returning.farm.grain,9);
const refuse=setup();jump(refuse,40);refuse.port.stock.grain=v.CAP.grain;
assert.equal(jump(refuse,55).person.activity,'Bakehouse cannot take the parcel');
jump(refuse,104);assert.equal(refuse.farm.grain,10);assert.equal(refuse.farm.supply.returned,2);assert.equal(refuse.farm.supply.total,0);
const hidden=setup();jump(hidden,60,{road:false});assert.equal(hidden.farm.supply.day,-1);
const hiddenLater=setup();jump(hiddenLater,43);jump(hiddenLater,104,{road:false});assert.equal(hiddenLater.farm.supply.total,0);
assert.equal(hiddenLater.farm.supply.returned,2);
const reserve=setup();jump(reserve,42);const offsite=read(saved(reserve));jump(offsite,107);
for(let t=43;t<=107;t++)jump(reserve,t);
assert.deepEqual(saved(reserve),saved(offsite),'a skipped draw or camera pan cannot change the delivery');
const stale=setup();jump(stale,42);jump(stale,1000000000);
assert.equal(stale.farm.supply.total,0,'an expired outbound parcel cannot teleport to the distant bakehouse');
assert.ok(stale.farm.supply.cargo===0||stale.farm.supply.cargo===2);
const legacy=v.hamlet.create({version:1,cursor:3,supply:{day:-10,cargo:22,loaded:8,accepted:100}});
assert.equal(legacy.supply.cargo,0);
assert.equal(legacy.supply.accepted,0);
const shared=setup({patch:{wool:4,cloth:1}});jump(shared,104);
assert.equal(shared.farm.supply.messageBarley,2);assert.equal(shared.farm.supply.messageWool,2);
assert.equal(shared.farm.supply.messageCloth,1);
assert.match(jump(shared,227.2).loom.weaver.activity,/Checking the barley receipt/);
assert.equal(shared.farm.supply.heardAt,227);
console.log('Barley carriage: productive days, actual load and bake, regular harvest protection, partial and rejected return, ownership, save, shared receipt and offscreen simulation passed.');
}

// One surplus grain creates three finite portions. A reload between servings
// keeps the exact remaining food, and no grain below the reserve is consumed.
{
 const q=h.create({version:1,cursor:149,grain:7},149);
 assert.equal(h.meal(q,'sigrid',150),null,'cannot serve before actual ledger time');
 h.advance(q,150);assert.equal(h.meal(q,'sigrid',150).food,'barley');assert.equal(q.grain,6);
 assert.equal(h.meal(q,'sigrid',150),null,'no repeated daily debit');
 const r=h.create(h.snapshot(q),150);assert.deepEqual(r.mealPot,{remaining:2,grainUsed:1,served:1,missed:0});
 h.advance(r,154);assert.equal(h.meal(r,'hallvard',154).food,'barley');
 h.advance(r,156);assert.equal(h.meal(r,'tove',156).food,'barley');
 assert.deepEqual(r.mealPot,{remaining:0,grainUsed:1,served:3,missed:0});
 h.advance(r,DAY+150);assert.equal(h.meal(r,'sigrid',DAY+150).food,null);assert.equal(r.grain,6);
 const bad=h.create({version:1,cursor:149,grain:6,mealPot:{remaining:3,grainUsed:0,served:0}},149);
 assert.equal(bad.mealPot.remaining,0,'unbacked saved food cannot be invented');
 console.log('Hamlet meals: actual grain debit, three finite portions, mid-pot reload, same-slot replay prevention and reserve passed.');
}

// Reciprocal provisions: only a real delivery and surplus fish at an actual
// meeting can create one carried parcel; it becomes food only at the barn.
{
 const S=require("../saltwick-life.js");
 const fixture=(fish=6,grain=8)=>({p:S.create({version:1,cursor:15,stock:{grain:0,fish,shoal:10}},15),q:h.create({version:1,cursor:15,seed:2,grain,sown:-1},15)});
 const {p,q}=fixture();S.advanceNetwork(p,q,29);assert.equal(q.supply.cargo,2);
 S.advanceNetwork(p,q,54);const available=p.stock.fish;
 S.advanceNetwork(p,q,55,{exchange:()=>true});
 assert.equal(q.supply.accepted,2);assert.equal(q.grain,6);assert.equal(p.stock.fish,available-1);
 assert.equal(q.supply.fishCargo,1);assert.equal(q.fish,0);assert.equal(q.supply.fishDelivered,0);
 const r=h.create(h.snapshot(q),55),s=S.create(S.snapshot(p),55);assert.deepEqual(r,h.snapshot(q));
 S.advanceNetwork(s,r,101);assert.equal(r.fish,0);assert.equal(r.supply.fishCargo,1);
 assert.ok(h.view(r,101).person.barleySack);
 S.advanceNetwork(s,r,102);assert.equal(r.fish,1);assert.equal(r.supply.fishCargo,0);assert.equal(r.supply.fishDelivered,1);
 S.advanceNetwork(s,r,150);assert.equal(h.meal(r,'sigrid',150).food,'fish');assert.equal(r.fish,0);assert.equal(r.fishEaten,1);
 assert.equal(h.meal(r,'sigrid',150),null);assert.equal(r.mealPot.grainUsed,0);assert.equal(r.mealPot.missed,0);
 // Restore the two settlement ledgers, not a gift flag, for a second real delivery
 // under renewed controlled shortage. The first actual return persists.
 const second=h.create({...h.snapshot(r),cursor:DAY+15,grain:8,seed:2,sown:-1},DAY+15);
 const coast=S.create({version:1,cursor:DAY+15,stock:{grain:0,fish:6,shoal:10}},DAY+15);
 S.advanceNetwork(coast,second,DAY+102);assert.equal(second.supply.fishDelivered,2);assert.equal(second.fish,1);
 const trust=h.create({...h.snapshot(second),cursor:2*DAY+15,grain:8,seed:2,sown:-1},2*DAY+15);
 const noTrust=h.create({version:1,cursor:2*DAY+15,grain:8,seed:2,sown:-1},2*DAY+15);
 for(const [farm,expected] of [[trust,2*DAY+16],[noTrust,null]]){
  const coast=S.create({version:1,cursor:2*DAY+15,stock:{grain:5}},2*DAY+15);
  S.advanceNetwork(coast,farm,2*DAY+16);
  assert.equal(farm.supply.day===2?2*DAY+16:null,expected);
 }
 // Coast protects real fish reserve: no fabricated gift, barley still accepted.
 for(const reason of ['reserve','no-meeting','no-need','closed']){
  const {p,q}=fixture(reason==='reserve'?0:6,reason==='no-need'?12:8);
  S.advanceNetwork(p,q,54);const stock=p.stock.fish;
  S.advanceNetwork(p,q,55,{exchange:()=>reason!=='no-meeting',road:reason!=='closed'});
  assert.equal(q.supply.fishCargo,0,reason);assert.equal(p.stock.fish,stock,reason);
  assert.equal(q.supply.accepted,reason==='closed'?0:2,reason);
 }
 // Unbacked saved fish/cargo cannot be minted; an interrupted return remains
 // on the actual carrier until the existing network is available.
 const invalid=h.create({version:1,cursor:55,grain:6,fish:3,supply:{day:0,loaded:2,accepted:2,giftAt:55,fishCargo:1}},55);
 assert.equal(invalid.fish,0);assert.equal(invalid.supply.fishCargo,0);
 const interrupted=fixture();S.advanceNetwork(interrupted.p,interrupted.q,55);
 S.advanceNetwork(interrupted.p,interrupted.q,102,{road:false});
 assert.equal(interrupted.q.fish,0);assert.equal(interrupted.q.supply.fishCargo,1);
 const restored=h.create(h.snapshot(interrupted.q),102);
 S.advanceNetwork(interrupted.p,restored,DAY+23);
 const returnLeg=h.view(restored,DAY+23).person;
 assert.ok(returnLeg.barleySack&&returnLeg.supplyTrip&&returnLeg.moving&&restored.fish===0);
 S.advanceNetwork(interrupted.p,restored,DAY+29);
 assert.equal(restored.fish,1);assert.equal(restored.supply.fishCargo,0);assert.equal(restored.supply.fishGiven,1);assert.equal(restored.supply.fishDelivered,1);
 S.advanceNetwork(interrupted.p,restored,DAY+30);assert.equal(restored.fish,1);
 console.log('Reciprocal provisions: real gift, physical cargo, reload, finite fish meal, reserve refusal, no-meeting and earned goodwill passed.');
}
