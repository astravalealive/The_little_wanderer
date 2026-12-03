'use strict';
const assert=require('node:assert/strict');
const a=require('../ember-interior.js'),b=require('../ember-playtest-interior.js');
assert.deepEqual(a.commons,b.commons);
function pathIsWalkable(map,waypoints,label){
 for(let i=1;i<waypoints.length;i++){
  const [x0,y0]=waypoints[i-1],[x1,y1]=waypoints[i],steps=Math.ceil(Math.hypot(x1-x0,y1-y0)/4);
  for(let j=0;j<=steps;j++){
   const t=j/steps,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
   assert.ok(map.walkable(x,y),label+' blocked near '+Math.round(x)+','+Math.round(y));
  }
 }
}
for(const scene of [a,b]){
 const {entry,meal,bunkHall,bed,sleep}=scene.commons;
 assert.equal(new Set(meal.map(p=>p.join(','))).size,4);
 assert.equal(new Set(bed.map(p=>p.join(','))).size,4);
 assert.equal(new Set(sleep.map(p=>p.join(','))).size,4);
 meal.forEach((p,i)=>{
  assert.equal(scene.area(...p),'Mess Hall');
  pathIsWalkable(scene,[[638,721],[638,755],...entry,p],'meal '+i);
 });
 bed.forEach((p,i)=>{
  assert.equal(scene.area(...p),'Bunkroom');
  assert.equal(scene.area(...sleep[i]),'Bunkroom');
  assert.equal(scene.walkable(...sleep[i]),false,'bunk footprint is solid for pedestrians');
  pathIsWalkable(scene,[[638,721],[638,755],...entry,...bunkHall,p],'bed '+i);
 });
 assert.equal(scene.walkable(1089,807),false,'mess tabletop is solid');
 assert.equal(scene.walkable(914,835),false,'cook hearth is solid');
 assert.equal(scene.walkable(1100,895),false,'solid wall separates hall and bunkroom outside the east doorway');
 assert.equal(scene.target(1088,764)?.label,'Mess table');
 assert.equal(scene.target(955,842)?.label,'Cook hearth');
 assert.equal(scene.target(950,1002)?.label,'Dwarves’ bunks');
 for(const [x,y] of [[638,721],[638,420],[150,610],[434,970],[1125,555],[643,79]])assert.ok(scene.walkable(x,y),'original floor remains walkable');
}
console.log('Ember commons: both builds have reachable table seats and bedside stops, solid furniture, named fixtures, and unchanged original floor samples.');
