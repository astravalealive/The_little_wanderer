'use strict';
const assert=require('node:assert/strict'),F=require('../ember-forge'),scene=require('../ember-interior');
const work=F.clean({version:1,phase:'idle',ore:0,bars:0}),crew=F.cleanCrew(null,work);
for(const d of crew.people)Object.assign(d,{mode:'yard',elapsed:0,hunger:20,fatigue:3,leg:-1});
const [brokkr,,dave,watch]=crew.people,commons=scene.commons;
const tick=()=>F.duty(crew,work,50,()=>false,commons,false,false,null,false,2,null);
Object.assign(dave,{mode:'work',elapsed:0});Object.assign(watch,{mode:'approach',leg:2,elapsed:0});
tick();assert.equal(dave.mode,'work','supply trader waits for incoming stair traffic');assert.equal(watch.mode,'approach');
Object.assign(watch,{mode:'work',elapsed:0});tick();assert.equal(dave.mode,'leaving','trader departs once stair traffic is clear');
// An actual saved opposing pair must turn the incoming actor back on the
// prior segment without changing x/y or inventing an indoor transition.
Object.assign(dave,{mode:'work',elapsed:0});Object.assign(brokkr,{mode:'descending',leg:5,elapsed:100,x:6705.263157894737,y:2178.9473684210525});
Object.assign(watch,{mode:'approach',leg:1,elapsed:100,x:6645.263157894737,y:2441.0526315789475});const before=[watch.x,watch.y,crew.provisions,work.ore,work.bars];
tick();assert.equal(watch.mode,'descending');assert.equal(watch.leg,0);assert.equal(dave.mode,'work');assert.deepEqual([watch.x,watch.y,crew.provisions,work.ore,work.bars],before);
assert.deepEqual(F.snapshotCrew(crew).people.map(d=>d.id),[0,1,2,3]);console.log('PASS supply departure waits for stair traffic; opposing saved actor turns back physically without stock changes.');
