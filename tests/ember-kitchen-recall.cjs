'use strict';
const assert=require('node:assert/strict'),F=require('../ember-forge'),I=require('../ember-interior'),T=require('../ember-trade');
const commons=F.commonsFor(I),work=F.clean({version:1,phase:'idle',ore:0,bars:0});
const crew=F.cleanCrew({version:1,provisions:0,people:[0,1,2,3].map(id=>({id,mode:'yard',elapsed:20000,hunger:20,fatigue:4}))},work);
const k=T.kitchen.clean(null);assert(T.kitchen.stock(k,crew,'fish'));
const plan=(busy=true,visitor=null)=>F.kitchenDuty(crew,commons,T.kitchen.raw(k)>0&&!k.batch,busy,visitor);
assert.deepEqual(plan(),{lead:null,recall:0});assert.deepEqual(plan(true,0),{lead:null,recall:1},'do not recall a reserved supply traveller');
assert.deepEqual(F.kitchenDuty(crew,commons,false),{lead:null,recall:null},'no stock demand');
assert.deepEqual(F.kitchenDuty(crew,I.commons,true),{lead:null,recall:null},'no usable kitchen route');
const before=JSON.stringify(crew.people);crew.provisions=4;assert.deepEqual(plan(),{lead:null,recall:null});crew.provisions=0;
assert.equal(JSON.stringify(crew.people),before,'selection does not mutate roster');
// The watch is in a customer duty, so the cold forge would never summon a
// smith under the old metalwork-only yard gate. Run the real duty/kitchen
// module with a bounded substitute outdoor walker, not a teleport in runtime.
crew.people[3].mode='work';crew.people[3].elapsed=12000;
let approach=0,starts=0,sawCook=false,insideMoves=0,prev=null,selected=new Set();
for(let n=0;n<2100;n++){
 const next=plan();
 if(next.recall!==null)selected.add(next.recall);
 F.duty(crew,work,50,(d,mode)=>{if(d.id===0&&mode==='approach')return ++approach>=20;return false;},commons,false,false,crew.people[3],true,null,{
  ...next,animal:()=>k.animal,takeAnimal:()=>{if(k.animal)k.animal--;},observe:()=>false,active:id=>k.batch?.cook===id,start:id=>{starts++;return T.kitchen.begin(k,'fish',id);}
 });
 const a=crew.people[0];if(a.mode==='toCook'){
  const pose=F.insideCrew(crew,work,commons).find(d=>d.id===0);
  if(prev&&prev.mode==='toCook') {assert(Math.hypot(pose.x-prev.x,pose.y-prev.y)<=5.01);insideMoves++;}
  assert(I.walkable(pose.x,pose.y));prev={...pose,mode:a.mode};
 }
 sawCook||=a.mode==='cook';
 const done=T.kitchen.tick(k,crew,50);if(done)break;
}
assert.deepEqual([...selected],[0],'one real recall only');assert.equal(approach,20);assert(insideMoves>100);assert(sawCook);assert.equal(starts,1);assert.equal(k.stock.fish,0);assert.equal(k.serial,1);assert.equal(k.last,'fish');assert.equal(crew.provisions,1);assert.equal(k.animal,1);assert.equal(crew.people[1].mode,'yard');assert.equal(crew.people[2].mode,'yard');assert.equal(crew.people[3].mode,'work');
assert.deepEqual(plan(),{lead:null,recall:null},'no repeated demand or duplicate meal');
console.log('PASS one eligible yard cook recalled for real finite food with cold forge, supply visitor and customer exclusions, real interior walk and single meal.');
