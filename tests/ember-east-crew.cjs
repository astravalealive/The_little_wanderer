'use strict';
const path=require('node:path');
const assert=require('node:assert/strict');
const checkout=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const S=require(path.join(checkout,'ember-interior.js'));
const F=require(path.join(checkout,'ember-forge.js'));
const C=F.commonsFor(S);
assert.notEqual(C,S.commons,'canonical forge crew uses living quarters beyond the bridge');
assert.equal(F.commonsFor(S),C,'every frame reuses the same cached paths');
const legacy=S.forIsolatedReview();
assert.equal(F.commonsFor(legacy),legacy.commons,'independent preview keeps the original quarters');
function clear(path,label){
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/3);
  assert.ok(n,label+' must not contain duplicate points');
  for(let j=0;j<=n;j++){
   const xy=[p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n];
   assert.ok(S.walkable(...xy),label+' blocked at '+xy.map(Math.round));
  }
 }
}
for(let i=0;i<4;i++){
 const q=F.quartersPaths(C,i);
 assert.deepEqual(q.meal,S.housing.commons.meal[i]);
 assert.deepEqual(q.bed,S.housing.commons.bed[i]);
 assert.ok(q.paths.toMeal.some(([x,y])=>x===1490&&y===344),'crosses the first footbridge');
 for(const [name,points] of Object.entries(q.paths))clear(points,`${i} ${name}`);
}
const work=F.clean({version:1,phase:'idle',ore:0,bars:1,completed:6});
const prep=(mode='work')=>F.cleanCrew({version:1,provisions:8,mealsServed:13,people:
 Array.from({length:4},(_,id)=>({id,mode,elapsed:10000,hunger:70,fatigue:75}))},work);
const reload=crew=>F.cleanCrew(JSON.parse(JSON.stringify(F.snapshotCrew(crew))),work);
const pose=(crew,commons=C)=>F.insideCrew(crew,work,commons);
const step=crew=>F.duty(crew,work,50,()=>false,C);
let crew=prep(),previous=pose(crew),seen=new Map(),checked=false;
for(let frame=0;frame<1700;frame++){
 step(crew);
 const here=pose(crew);
 for(const d of here){
  const old=previous.find(p=>p.id===d.id);
  // Ignore ordinary independent watch gait when this crew has already finished.
  if(old&&!(d.working&&old.working))assert.ok(Math.hypot(d.x-old.x,d.y-old.y)<=5,
   d.name+' jumped while walking to or from the rooms: '+JSON.stringify([old,d]));
  if(d.activity){
   const k=d.id+':'+d.activity,n=seen.get(k)||0;seen.set(k,n+1);
   assert.deepEqual([d.x,d.y],C[d.activity==='eating'?'meal':'bed'][d.id]);
   if(d.activity==='sleeping')assert.deepEqual(d.sleepPoint,C.sleep[d.id]);
  }
 }
 if(!checked&&here.some(d=>d.x>1050&&d.x<1750)){
  const saved=reload(crew);
  assert.deepEqual(pose(saved),here,'reload on bridge restores exact positions, timers and goals');
  assert.equal(saved.provisions,crew.provisions);assert.equal(saved.mealsServed,crew.mealsServed);
  crew=saved;checked=true;
 }
 previous=here;
 if(seen.size===8&&crew.people.every(d=>d.mode==='work'||d.mode==='leaving'||!F.inRoom(d)))break;
}
assert.ok(checked,'must cross the bridge on a real duty tick');
assert.equal(seen.size,8,'all four reached both the meal and beds');
assert.equal(crew.provisions,4);assert.equal(crew.mealsServed,17);
assert.deepEqual(work,F.clean({version:1,phase:'idle',ore:0,bars:1,completed:6}),'no stock rewrite');
// With no fatigue, finish eating and directly reverse the same route.
const mealOnly=prep();
for(const d of mealOnly.people)d.fatigue=0;
let sawReturn=false;
for(let t=0;t<1100;t++){
 const old=pose(mealOnly);
 step(mealOnly);
 const next=pose(mealOnly);
 for(const d of mealOnly.people.filter(d=>d.mode==='fromMeal'&&d.elapsed===0)){
  const a=old.find(p=>p.id===d.id),b=next.find(p=>p.id===d.id);
  assert.equal(a.activity,'eating');assert.deepEqual([a.x,a.y],[b.x,b.y]);
  sawReturn=true;
 }
}
assert.ok(sawReturn,'the meal-only shift returns directly from the same seat');
const old=prep('sleep');
assert.deepEqual(pose(old),pose(old,S.commons),'old save starts in original beds, not east teleported');
step(old);
assert.deepEqual(pose(reload(old)),pose(old),'old route persists through save while migrating');
console.log('All four dwarf crew routes walk the first bridge to eastern dinner and beds, with exact mid-bridge reload, west save continuity and no stock rewrite.');
