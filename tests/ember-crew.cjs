'use strict';
const assert=require('node:assert/strict');
const F=require('../ember-forge');
const scenes=[require('../ember-interior'),require('../ember-playtest-interior')];
for(const scene of scenes){
 assert.ok(scene.commons,'crew living quarters required');
 const lines=[...F.crewIndoorPaths,F.watchPath,...F.crewHomes.flatMap((_,i)=>Object.values(F.quartersPaths(scene.commons,i).paths))];
 for(const path of lines)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/4);
  for(let j=0;j<=n;j++)assert.ok(scene.walkable(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n),'walk to duty, table and bed stays inside walkable rooms');
 }
}
const work=F.clean({version:1,phase:'idle',ore:1,bars:0,completed:0}),crew=F.cleanCrew(null,work),scene=scenes[0];
const outdoors=(d,mode)=>mode==='approach'?d.elapsed>=8400:mode==='descending'&&d.elapsed>=7200;
function step(crew,work,n){
 const seen=new Set();
 for(let i=0;i<n;i++){
  F.duty(crew,work,50,outdoors,scene.commons);
  const inside=F.insideCrew(crew,work,scene.commons).map(d=>d.id),outside=crew.people.filter(d=>!F.inRoom(d)).map(d=>d.id);
  assert.deepEqual(inside.concat(outside).sort(),[0,1,2,3]);
  for(const d of crew.people)seen.add(d.mode);
 }
 return seen;
}
assert.ok(crew.people.every(d=>d.mode==='yard'));
step(crew,work,120);assert.equal(work.ore,1,'no metal taken until all three reach work');
const moving=F.cleanCrew(F.snapshotCrew(crew),work);
assert.deepEqual(moving.people.map(d=>d.mode),crew.people.map(d=>d.mode),'arrival stages survive save');
const first=step(moving,work,1000);
assert.ok(first.has('arriving')&&first.has('work'));
assert.equal(work.completed,1);
for(const d of moving.people){d.hunger=64;d.fatigue=70;}
moving.provisions=1;
const other=step(moving,work,3000);
for(const mode of ['meal','sleep','descending','yard'])assert.ok(other.has(mode),mode);
assert.equal(moving.provisions,0);
const again=F.cleanCrew(JSON.parse(JSON.stringify(F.snapshotCrew(moving))),work);
assert.equal(again.provisions,0,'reload cannot refill an empty pantry');
assert.ok(!step(again,work,900).has('meal'),'empty pantry cannot feed anyone');
const carrying=F.clean({version:1,phase:'carry',elapsed:806,ore:0});
const migrated=F.cleanCrew(null,carrying);
assert.ok(F.crewReady(migrated),'legacy mid-charge saves resume with the existing workers at their stations');
assert.equal(carrying.elapsed,806);
const corrupted=F.cleanCrew({version:1,provisions:-99,people:Array(4).fill({id:0,mode:'nowhere',x:Infinity,y:-110})},null);
assert.deepEqual(corrupted.people.map(d=>d.id),[0,1,2,3]);assert.equal(corrupted.provisions,0);
console.log('Ember crew: one roster, exclusive rooms, clear quarters routes, limited food, rest, departures and safe saved shifts passed.');

const T=require('../ember-trade');
const staffed=(work,provisions)=>F.cleanCrew({version:1,provisions,people:Array.from({length:4},(_,id)=>
 ({id,mode:'work',elapsed:10000,hunger:75+id*5,fatigue:10}))},work);
const shift=(crew,work,trade,dt=50)=>{
 F.duty(crew,work,dt,outdoors,scene.commons,T.wants(trade,work),T.beforeNextCharge(trade,work,crew));
 T.tick(trade,work,dt,F.crewReady(crew));
};

const charge=F.clean({version:1,ore:2,bars:0,phase:'return',elapsed:F.phases.return.ms-20});
let crewDry=staffed(charge,0);
const inactive=T.clean(null);
shift(crewDry,charge,inactive);
assert.equal(charge.phase,'idle','finishes a charge but never starts another in its last frame');
assert.equal(charge.ore,2);
for(let i=0;i<70;i++)shift(crewDry,charge,inactive);
assert.equal(crewDry.emptyBreak,3500);
assert.match(F.pantryLine(crewDry,charge,inactive,false),/banking/);
crewDry=F.cleanCrew(JSON.parse(JSON.stringify(F.snapshotCrew(crewDry))),charge);
for(let i=0;i<109;i++)shift(crewDry,charge,inactive);
assert.equal(charge.phase,'idle');assert.equal(charge.ore,2);
shift(crewDry,charge,inactive);
assert.equal(charge.phase,'fetch','an empty pantry cannot permanently lock out earning more stock');
assert.equal(charge.ore,1);assert.equal(crewDry.emptyBreak,0);assert.equal(crewDry.mealsServed,0);
assert.match(F.pantryLine(crewDry,charge,inactive,false),/rack this charge/);

const bars=F.clean({version:1,ore:3,bars:1,phase:'idle'});
const market=T.clean({version:1,active:true,gold:0});
let crewTrade=staffed(bars,0),seller={food:1},wallet={purse:8};
assert.equal(T.sell(market,seller,wallet,crewTrade),false,'no free food');
for(let i=0;i<61;i++)shift(crewTrade,bars,market);
assert.equal(bars.ore,3);assert.equal(bars.bars,0);
assert.equal(market.reserved,true);
assert.match(F.pantryLine(crewTrade,bars,market,true),/already on the bench/);
const savedMarket=T.clean(JSON.parse(JSON.stringify(market)));
crewTrade=F.cleanCrew(JSON.parse(JSON.stringify(F.snapshotCrew(crewTrade))),bars);
for(let i=0;i<100;i++)shift(crewTrade,bars,savedMarket);
assert.equal(savedMarket.crafted,1);assert.equal(savedMarket.hinges,1);assert.equal(bars.ore,3);
assert.equal(T.buy(savedMarket,seller,wallet),true);assert.equal(T.sell(savedMarket,seller,wallet,crewTrade),true);
assert.equal(wallet.purse,6);assert.equal(savedMarket.gold,2);assert.equal(seller.food,0);
assert.equal(crewTrade.provisions,1);assert.equal(crewTrade.mealsServed,0);
shift(crewTrade,bars,savedMarket);
assert.deepEqual(crewTrade.people.filter(d=>d.mode==='toMeal').map(d=>d.id),[3],'the most hungry eligible worker goes for the last serving');
for(let i=0;i<480;i++)shift(crewTrade,bars,savedMarket);
assert.equal(crewTrade.provisions,0);assert.equal(crewTrade.mealsServed,1);
assert.equal(F.cleanCrew(F.snapshotCrew(crewTrade),bars).mealsServed,1);
assert.equal(F.cleanCrew({version:1,provisions:0},bars).mealsServed,0,'legacy saves do not invent meals');
assert.equal(F.cleanCrew({version:1,provisions:0,mealsServed:-4,emptyBreak:Infinity},bars).emptyBreak,0);
console.log('Ember shortage: finishes hot charge, keeps a bounded saved break, prioritises sale stock and really serves the last meal to one worker.');
