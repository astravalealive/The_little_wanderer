'use strict';
const assert=require('node:assert/strict'),w=require('../wolf-ecology.js');
const pack={id:'woodlands',cap:8};
const founders=[{id:'greyfang',pack:pack.id,sex:'m',age:15,name:'Greyfang'},{id:'rosemary',pack:pack.id,sex:'f',age:16}];
const abundant={deer:{count:48,floor:4},hare:{count:20,floor:6},boar:{count:17,floor:3},frog:{count:600,floor:0}};
const newState=(over={})=>w.load(null,{packs:[pack],founders,...over});
const round=s=>w.load(JSON.parse(JSON.stringify(w.snapshot(s))),{day:999,packs:[pack],founders});
function conserved(s){
 const c=w.census(s),l=c.ledger,d=Object.values(l.deaths).reduce((a,b)=>a+b,0);
 assert.equal(l.founders+l.births+l.immigrants-d,c.adults+c.pups);
 assert.equal(l.portions,l.kills.deer*w.prey.deer.portions+l.kills.hare*w.prey.hare.portions+l.kills.boar*w.prey.boar.portions);
 assert.equal(l.portions,l.eaten+l.spoiled+c.packs.reduce((n,p)=>n+p.cache,0));
 for(const p of s.packs)assert.ok(s.wolves.filter(x=>x.pack===p.id).length<=p.cap);
 assert.deepEqual(round(s),s,'canonical save round trip');
}
const s=newState();
assert.equal(w.census(s).adults,2);
assert.equal(s.wolves.find(x=>x.id==='greyfang').name,'Greyfang');
assert.deepEqual(w.advance(s,-1),{advanced:0,remaining:0});
assert.equal(w.huntRequest(s,'woodlands',{frog:{count:500,floor:0},hare:{count:6,floor:0}}),null);
assert.equal(w.huntRequest(s,'woodlands',{deer:{count:9,floor:9}}),null);
assert.deepEqual(w.huntRequest(s,'woodlands',abundant),{pack:'woodlands',species:'deer',floor:4,shortfall:8});
const meal={seq:1,pack:'woodlands',species:'deer',preyId:'stag-1',before:5,after:4,floor:4};
for(const bad of [{after:3},{before:4,after:3},{floor:5},{species:'frog'},{preyId:'<frog>'},{seq:0},{pack:'unknown'},{after:5}]){
 assert.equal(w.recordMeal(s,{...meal,...bad}),false);
}
assert.equal(w.recordMeal(s,meal),true);
assert.equal(w.recordMeal(s,meal),false);
assert.equal(w.recordMeal(s,{...meal,seq:2}),false);
assert.equal(w.recordMeal(round(s),meal),false,'last committed transaction survives reload');
assert.equal(w.census(s).ledger.portions,6);
conserved(s);

let seq=2;
function supply(s,days,stock=abundant){
 for(let i=0;i<days;i++){
  for(const p of s.packs)for(let j=0;j<30;j++){
   const r=w.huntRequest(s,p.id,stock);if(!r)break;
   const e={...r,before:stock[r.species].count,after:stock[r.species].count-1,seq:seq++,preyId:'prey-'+seq};
   assert.equal(w.recordMeal(s,e),true);
  }
  assert.equal(w.advance(s,s.day+1).advanced,1);
  conserved(s);
 }
}
supply(s,5);
assert.equal(s.packs[0].litter?.due,6);
const mid=round(s);
assert.equal(mid.packs[0].litter.due,6);
supply(s,1);supply(mid,1);
assert.equal(w.census(s).pups,2);
assert.equal(s.ledger.births,2);
const births=s.history.filter(e=>e.kind==='birth');
assert.deepEqual(mid.wolves,s.wolves);
assert.deepEqual(births.map(e=>e.day),[6,6]);
const pups=s.wolves.filter(x=>x.age===0);
assert.deepEqual(pups.map(x=>x.parents),[['rosemary','greyfang'],['rosemary','greyfang']]);
assert.deepEqual(new Set(pups.map(x=>x.sex)),new Set(['f','m']));
assert.equal(w.huntRequest(s,pack.id,{boar:{count:3,floor:3}}),null);
const beforeEaten=s.ledger.eaten;
supply(s,1);
assert.equal(s.ledger.eaten-beforeEaten,6,'two adults and two real pups ate');
supply(s,9);
assert.equal(s.ledger.matured,2);
assert.equal(w.census(s).pups,0);
assert.equal(s.ledger.births,2,'no repeat litter before cooldown');
assert.equal(w.census(s).adults,4);
supply(s,32);
assert.ok(s.ledger.births>=4);
assert.ok(s.wolves.length<=pack.cap);

const noFood=newState();
w.advance(noFood,6);
assert.equal(noFood.ledger.deaths.starvation,2);
assert.equal(noFood.wolves.length,0);
assert.equal(noFood.ledger.births,0);
assert.equal(noFood.ledger.immigrants,0);
const savedEmpty=round(noFood);
assert.equal(savedEmpty.wolves.length,0,'reloading an empty pack must not create founders');
assert.equal(w.advance(savedEmpty,365).advanced,w.MAX_CATCHUP);
assert.equal(savedEmpty.wolves.length,0,'unapproved off-world migration is unavailable by default');
conserved(savedEmpty);

const pupShort=newState({founders:[...founders,{id:'sprig',pack:pack.id,sex:'f',age:0}]});
w.advance(pupShort,3);
assert.equal(pupShort.ledger.deaths.starvation,1);
assert.ok(!pupShort.wolves.some(q=>q.id==='sprig'));
const old=newState({founders:[{...founders[0],age:62}]});
old.wolves[0].age=old.wolves[0].life-1;
w.advance(old,1);
assert.equal(old.ledger.deaths.age,1);
assert.equal(w.recordDeath(old,'greyfang','combat'),false);
conserved(old);

const interrupted=newState();
supply(interrupted,5);
assert.ok(interrupted.packs[0].litter);
assert.equal(w.recordDeath(interrupted,'rosemary','combat'),true);
assert.equal(w.recordDeath(interrupted,'rosemary','combat'),false);
supply(interrupted,8);
assert.equal(interrupted.ledger.births,0);
assert.equal(interrupted.ledger.deaths.combat,1);
conserved(interrupted);

const recolonized=w.load(null,{packs:[pack]});
const gates=[];
function permit(x){gates.push(x);return x.from==='frontier';}
w.advance(recolonized,11,{canImmigrate:permit});
assert.equal(gates.length,0);assert.equal(recolonized.wolves.length,0);
w.advance(recolonized,12,{canImmigrate:permit});
assert.equal(recolonized.ledger.immigrants,1);
const newcomer=recolonized.wolves[0];
for(let day=13;day<=24;day++){
 for(let i=0;i<4;i++){
  const request=w.huntRequest(recolonized,pack.id,abundant);if(!request)break;
  const before=abundant[request.species].count;
  assert.ok(w.recordMeal(recolonized,{...request,seq:seq++,preyId:'frontier-prey-'+seq,before,after:before-1}));
 }
 w.advance(recolonized,day,{canImmigrate:permit});
}
assert.equal(recolonized.ledger.immigrants,2);
assert.ok(recolonized.wolves.some(x=>x.sex!==newcomer.sex));
assert.equal(gates.length,2);
conserved(recolonized);

const reserve=newState({packs:[pack,{id:'heath',cap:8}],founders:[
 ...founders,{id:'ferny',pack:pack.id,sex:'f',age:18},{id:'darkfoot',pack:pack.id,sex:'m',age:17}
]});
supply(reserve,11);
const before=reserve.wolves.length;
w.advance(reserve,12,{canImmigrate:({pack,from})=>pack==='heath'&&from==='woodlands'});
assert.equal(reserve.ledger.dispersals,1);
assert.equal(reserve.ledger.immigrants,0);
assert.ok(w.census(reserve).packs.find(p=>p.id==='heath').adults===1);
assert.equal(reserve.wolves.length,before);
conserved(reserve);

const family=newState({founders:[{...founders[0],age:4},{...founders[1],age:4}]});
family.wolves.forEach(x=>{x.age=14;x.matured=true;x.parents=['same-dam','same-sire'];});
supply(family,20);
assert.equal(family.ledger.births,0,'siblings are never a breeding pair');

for(let day=1;day<=150;day++){
 const migrating=day%4!==0;
 w.advance(reserve,reserve.day+1,{canImmigrate:()=>migrating});
 if(day%3===0)supply(reserve,1);
 conserved(reserve);
 assert.ok(reserve.history.length<=64&&reserve.mealIds.length<=64);
}
// A host adapter uses real counters and removes only the indicated physical prey
// when its single debit and the wolf intake commit as one result. Never a frog.
const fedWorld=newState();
const physical={deer:15,hare:11,boar:7,frog:20},ids={deer:0,hare:0,boar:0};
for(let i=0;i<80;i++){
 const stock=Object.fromEntries(Object.entries(physical).map(([key,n])=>[key,{count:n,floor:key==='deer'?8:0}]));
 for(let j=0;j<20;j++){
  const r=w.huntRequest(fedWorld,pack.id,stock);if(!r)break;
  const before=physical[r.species];
  const proof={...r,seq:seq++,preyId:r.species+':'+(++ids[r.species]),before,after:before-1};
  assert.equal(w.recordMeal(fedWorld,proof),true);
  stock[r.species].count=--physical[r.species];
  assert.equal(w.recordMeal(fedWorld,proof),false);
 }
 w.advance(fedWorld,fedWorld.day+1);
 conserved(fedWorld);
}
assert.deepEqual(physical,{deer:8,hare:6,boar:3,frog:20});
assert.deepEqual(fedWorld.ledger.kills,{deer:7,hare:5,boar:4});
assert.equal(fedWorld.wolves.length,0,'No counterfeit food awarded below wildlife floors');
assert.throws(()=>w.load({version:2},{}),/Invalid/);
const corrupted=w.snapshot(s);corrupted.ledger.portions+=1;assert.throws(()=>w.load(corrupted),/Non-conserving/);
console.log('PASS wolf ecology: safe ground stock, real prey transaction and feeding, den/birth/maturity, cooldown and caps, death accounting, approved dispersal, legacy id/reload, corrupted data guard, and deterministic food/population conservation.');
