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
