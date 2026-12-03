'use strict';
const assert=require('node:assert/strict'),F=require('../ember-forge'),I=require('../ember-interior');
const work=F.clean(null);work.ore=1;
assert.equal(F.poses(work).length,4);
let previous=F.poses(work),sawOre=false,sawBar=false;
for(let i=0;i<900;i++){
 F.tick(work,50);
 const p=F.poses(work);
 for(let j=0;j<p.length;j++){
  const a=p[j];assert.ok(I.walkable(a.x,a.y),'worker inside chamber at '+work.phase);
  assert.ok(Math.hypot(a.x-previous[j].x,a.y-previous[j].y)<5.1,'stage handover does not teleport a dwarf');
  for(let k=0;k<j;k++)assert.ok(Math.hypot(a.x-p[k].x,a.y-p[k].y)>26,'workers retain separate floor space');
  sawOre||=a.cargo==='ore';sawBar||=a.cargo==='bar';
 }
 previous=p;
}
assert.ok(sawOre&&sawBar);assert.equal(work.ore,0);assert.equal(work.bars,1);assert.equal(work.completed,1);
assert.equal(work.phase,'idle');assert.equal(F.tick(work,90000),false,'no ore means no new output');
const inv={iron:2};assert.ok(F.donate(work,inv));assert.equal(inv.iron,1);
F.tick(work,17000);assert.equal(work.phase,'hammer');
const resume=F.clean(JSON.parse(JSON.stringify(work)));
assert.deepEqual(resume,work,'keep the same in-flight charge');
F.tick(resume,80000);assert.equal(resume.bars,2);assert.equal(resume.completed,2);assert.equal(resume.ore,0);
F.tick(resume,80000);assert.equal(resume.bars,2,'reload or idle never completes the same charge twice');
const full=F.clean({version:1,ore:2,bars:F.BAR_LIMIT,phase:'idle'});
assert.equal(F.tick(full,90000),false);assert.equal(full.ore,2);
full.ore=F.ORE_LIMIT;assert.equal(F.donate(full,inv),false);assert.equal(inv.iron,1);
assert.equal(F.clean({version:1,phase:'constructor',ore:99,bars:-1,elapsed:Infinity}).phase,'idle');
console.log('Ember forge: real ore accounting, continuous non-overlapping worker travel, capped output and safe mid-charge reload passed.');
