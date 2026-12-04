'use strict';
const assert=require('node:assert/strict');
const sleep=require('../sibling-sleep.js');
for(const inca of [false,true]){
 const day=sleep.applyEnergy(70,250,0,{inca,active:true});
 const dusk=sleep.applyEnergy(70,250,.5,{inca,active:true});
 const night=sleep.applyEnergy(70,250,1,{inca,active:true});
 assert.ok(70>day&&day>dusk&&dusk>night,'drain climbs gradually after sunset');
 assert.ok(sleep.applyEnergy(40,250,0,{inca,sleeping:true})>sleep.applyEnergy(40,250,1,{inca,sleeping:true}));
 const run=(energy,dark,ms,sleeping=false)=>{
  for(let i=0;i<ms;i+=250)energy=sleep.applyEnergy(energy,250,dark,{inca,sleeping,active:!sleeping});
  return energy;
 };
 const normalDay=run(100,0,480000);
 const stayedOut=run(100,1,480000);
 assert.ok(normalDay>53&&stayedOut<35,'daylight stays usable and a full night awake leaves fatigue');
 assert.ok(run(stayedOut,0,24000,true)>74,'recovery comes from a real daytime nap');
 assert.equal(run(33,1,480000,true),100,'sleep through the night restores energy');
}
assert.equal(sleep.windDown(.59),false);
assert.equal(sleep.windDown(.61),true);
assert.equal(sleep.windDown(1,{directed:true}),false);
assert.equal(sleep.windDown(1,{busy:true}),false);
assert.equal(sleep.windDown(1,{safe:false}),false);
assert.equal(sleep.holdAtNight(.4),true);
assert.equal(sleep.holdAtNight(.25),false);
assert.equal(sleep.holdAtNight(1,{directed:true}),false);
assert.equal(sleep.canContinue(15,100,100),false);
assert.equal(sleep.canContinue(70,100,100),true);
console.log('Sibling sleep: usable daylight, heavier overnight fatigue, real nap recovery and safe bedtime/override policy.');
