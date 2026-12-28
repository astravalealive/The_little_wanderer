'use strict';
const assert=require('node:assert/strict'),t=require('../ember-trade.js'),f=require('../ember-forge.js');
const l=t.clean(null),work={bars:1,phase:'idle'},crew=f.cleanCrew(null),p={food:3},coins={purse:7};
l.active=true;
const totalGold=()=>l.gold+coins.purse,totalFood=()=>crew.provisions+p.food;
assert.equal(t.sell(l,p,coins,crew),false,'no free gold or meals on an empty treasury');
assert.equal(t.tick(l,work,50,false),false);assert.equal(work.bars,1);
for(let n=0;n<80;n++)t.tick(l,work,50,true);
assert.equal(work.bars,0);assert.equal(l.hinges,0);assert.equal(l.reserved,true);
const restored=t.clean(JSON.parse(JSON.stringify(l)));
assert.equal(restored.elapsed,l.elapsed);
for(let n=0;n<80;n++)t.tick(restored,work,50,true);
assert.equal(restored.hinges,1);assert.equal(restored.crafted,1);assert.equal(restored.reserved,false);
const gold=totalGold(),food=totalFood();
assert.ok(t.buy(restored,p,coins));assert.equal(t.buy(restored,p,coins),false,'one set cannot sell twice');
assert.equal(p.emberHinges,1);assert.equal(coins.purse,3);assert.equal(restored.gold,4);
assert.ok(t.sell(restored,p,coins,crew));assert.ok(t.sell(restored,p,coins,crew));assert.equal(t.sell(restored,p,coins,crew),false,'empty purse cannot mint a coin');
assert.equal(restored.gold+coins.purse,gold);assert.equal(totalFood(),food);
assert.equal(p.food,1);assert.equal(crew.provisions,10);
assert.equal(t.clean(restored).rationsBought,2);
const restock=t.clean({version:1,active:true,hinges:3});const h={bars:4,phase:'idle'};
assert.equal(t.tick(restock,h,50,true),false);assert.equal(h.bars,4);
crew.provisions=t.PANTRY_LIMIT;restored.gold=5;
assert.equal(t.sell(restored,p,coins,crew),false,'pantry caps prevent lost meals');
const stuck=t.clean({version:1,active:true,reserved:true,elapsed:300}),busy={bars:0,phase:'quench'};
t.tick(stuck,busy,50,true);assert.equal(stuck.elapsed,300,'do not interrupt a forge charge');
console.log('Ember trade: one bar per set, exact craft resume, finite rack and pantry, two conserved gold/food transfers, and no empty-purse sales.');

{
const T=require('../ember-trade'),S=T.supply;
const path=S.route([{x:0,y:0},{x:0,y:0},{x:63,y:0},{x:63,y:81}]);
const full=()=>({s:S.restore(null,path),port:{stock:{fish:12}},market:T.clean({version:1,active:true,gold:6}),crew:{provisions:1}});
const stock=(p)=>[p.port.stock.fish,p.s.cargo,p.crew.provisions,p.market.gold,p.s.sellerGold];
const t=(p,clear=()=>true,phase=100,offered=true)=>S.tick(p.s,path,50,phase,p.port,p.market,p.crew,clear,offered,18);
const run=(p,clear,phase)=>{for(let i=0;i<700&&p.s.kind!=='idle';i++)t(p,clear,phase)};
let p=full();
assert.deepEqual(stock(p),[12,0,1,6,0]);
assert.equal(t(p,()=>true,95),false);assert.equal(t(p,()=>true,100,false),false);
assert.equal(t(p),true);
assert.deepEqual(stock(p),[10,2,1,6,0],'separate cargo and no payment during loading');
for(let i=0;i<11;i++)t(p);
const before=S.pose(p.s,path);assert.ok(before.x>0&&before.x<63);
p.s=S.restore(JSON.parse(JSON.stringify(p.s)),path);
assert.deepEqual(S.pose(p.s,path),before,'real outbound position preserved on reload');
for(let i=0;i<100&&p.s.kind==='outbound';i++)t(p);
assert.deepEqual(stock(p),[10,0,3,2,4]);
assert.equal(p.s.delivered,2);assert.equal(p.s.kind,'return');
assert.equal(S.pose(p.s,path).y,81,'payment occurs only at mountain destination');
run(p);
assert.equal(p.s.kind,'idle');assert.equal(t(p),false,'same-day repeat blocked');
assert.deepEqual(stock(p),[10,0,3,2,4]);
p=full();p.port.stock.fish=8;assert.equal(t(p),false);
p.port.stock.fish=9;p.market.gold=1;assert.equal(t(p),false);
p.market.gold=2;assert.equal(t(p),true);assert.equal(p.s.cargo,1);
run(p);assert.deepEqual(stock(p),[8,0,2,0,2]);

p=full();t(p);
for(let i=0;i<60&&p.s.kind==='outbound';i++)t(p,(x)=>x<18);
assert.equal(p.s.kind,'return');assert.equal(p.s.failed,1);
assert.match(S.caption(p.s),/unsold/);
for(let i=0;i<100;i++)t(p,()=>false);
assert.equal(p.s.cargo,2,'no teleport or cargo loss on a blocked home leg');
p.s=S.restore(JSON.parse(JSON.stringify(p.s)),path);
p.port.stock.fish=18;
run(p);assert.equal(p.s.kind,'unloading');assert.equal(p.port.stock.fish,18);assert.equal(p.s.cargo,2);
p.port.stock.fish-=2;
assert.equal(t(p),true);assert.equal(p.s.kind,'idle');assert.equal(p.s.returned,2);
assert.equal(p.port.stock.fish,18);assert.equal(p.market.gold,6);assert.equal(p.crew.provisions,1);

p=full();t(p);p.crew.provisions=24;
run(p);assert.deepEqual(stock(p),[12,0,24,6,0]);assert.equal(p.s.delivered,0);
p=full();t(p);p.market.gold=0;
run(p);assert.deepEqual(stock(p),[12,0,1,0,0]);assert.equal(p.s.delivered,0);
assert.equal(S.restore({version:1,cargo:42,kind:'nonsense',distance:Infinity},path).cargo,0);
console.log('Saltwick→Ember: reserve, physical delivery, repeat/save, full pantry, scarce purse and blocked/returned cargo conserved.');
}

{
const T=require('../ember-trade'),S=T.supply,path=S.route([{x:0,y:0},{x:50,y:0},{x:50,y:60}]);
const setup=()=>({s:S.restore(null,path),port:{stock:{fish:12,fittings:1},fold:{wear:3}},market:T.clean({version:1,active:true,gold:4,hinges:2}),crew:{provisions:0}});
const tick=(p,clear=()=>true,offered=true)=>S.tick(p.s,path,50,100,p.port,p.market,p.crew,clear,offered,18,12);
const advance=(p,stop,clear=()=>true)=>{for(let i=0;i<120&&p.s.kind!==stop;i++)tick(p,clear);assert.equal(p.s.kind,stop);};
let p=setup();assert.equal(tick(p),true);assert.equal(p.s.fittingWanted,true);assert.equal(p.s.fittingsCargo,0);
assert.equal(p.market.hinges,2);assert.equal(p.port.stock.fittings,1);
advance(p,'return');assert.equal(p.s.cargo,0);assert.equal(p.s.delivered,2);assert.equal(p.s.sellerGold,4);
assert.equal(p.market.gold,4);assert.equal(p.market.hinges,1);assert.equal(p.crew.provisions,2);
assert.equal(p.s.fittingsBought,1);assert.equal(p.s.fittingsCargo,1);assert.equal(p.s.fittingsDelivered,0);assert.equal(p.port.stock.fittings,1);
const pose=S.pose(p.s,path),restored=S.restore(JSON.parse(JSON.stringify(p.s)),path);assert.deepEqual(S.pose(restored,path),pose);p.s=restored;
advance(p,'unloading');p.port.stock.fittings=12;assert.equal(tick(p),false);assert.equal(p.s.fittingsCargo,1);
p.s=S.restore(JSON.parse(JSON.stringify(p.s)),path);p.port.stock.fittings=1;assert.equal(tick(p,()=>true,false),false);
assert.equal(tick(p),true);assert.equal(p.s.kind,'idle');assert.equal(p.s.fittingsDelivered,1);assert.equal(p.s.fittingsCargo,0);assert.equal(p.port.stock.fittings,2);
assert.equal(tick(p),false,'no duplicate same-day purchase or delivery');
for(const unavailable of ['no-need','reserve','only-one-fish','no-payment','blocked']){
 p=setup();if(unavailable==='no-need')p.port.fold.wear=1;
 if(unavailable==='reserve')p.market.hinges=1;
 if(unavailable==='only-one-fish')p.port.stock.fish=9;
 tick(p);if(unavailable==='no-payment')p.market.gold=0;
 if(unavailable==='blocked'){advance(p,'return',()=>false);}else advance(p,'return');
 assert.equal(p.s.fittingsCargo,0,unavailable);assert.equal(p.s.fittingsBought,0,unavailable);
}
console.log('Saltwick reciprocal fitting: actual local repair demand, earned gold, Forge reserve, physical cargo and store capacity, reload; no purchase for absent demand, insufficient payment or blocked route.');
}
