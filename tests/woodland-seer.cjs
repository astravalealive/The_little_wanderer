'use strict';
const assert=require('node:assert/strict');
const api=require('../woodland-seer.js');
const bad=api.clean({v:1,lastWork:Infinity,plants:[{day:-2,stage:2},{day:0,stage:4},{day:1,stage:2}],heard:{haigen:['thor','thor','unknown'],inca:'freyr'}});
assert.equal(bad.plants.length,6);assert.equal(bad.lastWork,-1);assert.deepEqual(bad.plants.slice(0,3),[null,null,{day:1,stage:2}]);
assert.deepEqual(bad.heard,{haigen:['thor'],inca:[]});
let wet=.94,unsafe=false,meeting=false,commits=0,mem=api.clean(null);
const c=api.create({read:()=>mem,save:n=>{mem=api.clean(n);commits++;},stand:()=>true,danger:()=>unsafe,rain:()=>wet,
 route:()=>[],face:()=> 'right',meeting:()=>meeting});
const step=(n,t)=>{for(let i=0;i<n;i++)c.tick(50,t);};
step(600,55);assert.equal(commits,0,'no planting in heavy rain');
assert.ok(c.actor.seated&&Math.hypot(c.actor.x-api.hearthSeat.x,c.actor.y-api.hearthSeat.y)<=8);
const settled={x:c.actor.x,y:c.actor.y};
step(280,55);assert.deepEqual({x:c.actor.x,y:c.actor.y},settled);
assert.equal(c.actor.seated,true,'remain seated through an extended rainy spell');
wet=0;step(3,55);assert.equal(c.actor.seated,false,'stand when the weather clears');
wet=0;meeting=true;step(600,55);assert.equal(commits,0,'no planting through a live visit');
meeting=false;unsafe=true;step(600,55);assert.equal(commits,0,'no placement on a dangerous spot');
unsafe=false;
for(let i=0;i<400&&!c.actor.tending;i++)step(1,55);
assert.ok(c.actor.tending&&c.actor.task.slot===0&&c.actor.dir==='left'&&!c.actor.walking);
assert.equal(commits,0,'the first active pose does not award growth');
wet=.95;step(1,55);assert.equal(c.actor.tending,false);assert.equal(commits,0);
wet=0;step(1000,55);assert.equal(commits,1,'one completed physical work stop');
step(1000,55);assert.equal(commits,1,'at most one change per day');
for(let day=1;day<=7;day++)step(1800,day*180+55);
assert.equal(mem.plants.filter(p=>p!==null).length,6);assert.equal(mem.plants.filter(p=>p.stage===2).length,2);
assert.ok(api.beds.every(p=>Math.abs(p.x-api.home.x)>72),'leave the central entrance clear');
assert.deepEqual(api.clean(JSON.parse(JSON.stringify(mem))),mem);
console.log('Seer grove: bounds, unsafe/visitor/weather pauses, one real task/day, no inflated save, sheltered entrance.');
const listeners=api.clean({v:1,lastWork:9});
let listeningRain=0,listeningDanger=false,visitor=false;
const ritual=api.create({read:()=>listeners,save:()=>assert.fail('listening does not change the save'),
 stand:()=>true,danger:()=>listeningDanger,rain:()=>listeningRain,route:()=>[],face:()=>'down',meeting:()=>visitor});
const at9=9*180+95;
function reachStone(){
 let distance=0;
 for(let i=0;i<550&&!ritual.actor.listening;i++){
  const {x,y}=ritual.actor;
  ritual.tick(50,at9);
  const move=Math.hypot(ritual.actor.x-x,ritual.actor.y-y);
  assert.ok(move<4);
  if(ritual.actor.walking)assert.equal(ritual.actor.listening,false);
  distance+=move;
 }
 assert.ok(distance>14&&ritual.actor.listening&&!ritual.actor.walking&&ritual.actor.dir==='left');
 assert.ok(Math.hypot(ritual.actor.x+1142,ritual.actor.y-4522)<=8);
}
reachStone();
visitor=true;ritual.tick(50,at9);assert.equal(ritual.actor.listening,false);
visitor=false;ritual.tick(50,at9);assert.equal(ritual.actor.listening,true);
listeningRain=.96;ritual.tick(50,at9);assert.ok(!ritual.actor.listening&&!ritual.actor.task);
listeningRain=0;reachStone();
listeningDanger=true;ritual.tick(50,at9);assert.ok(!ritual.actor.listening&&!ritual.actor.task);
console.log('Seer stone: physical arrival, no save mutation, pauses for a visitor and yields to rain and danger.');
const start=10000,origin={x:1983,y:1663,lift:82},visit={day:19,start,cut:null};
const trip=(age,r=visit)=>api.groveBird(r,start+age,origin);
const spot=trip(api.visits.leg);
assert.deepEqual([spot.x,spot.y,spot.lift,spot.pose],[api.groveLanding.x,api.groveLanding.y,14,'idle']);
assert.deepEqual([trip(0).x,trip(0).y,trip(0).lift],[origin.x,origin.y,origin.lift]);
assert.ok(trip(4900).lift>100&&trip(4900).pose==='fly');
assert.equal(trip(api.visits.leg+2200).pose,'preen');
assert.ok(trip(api.visits.leg+api.visits.stay+200).returning);
assert.equal(trip(api.visits.leg*2+api.visits.stay),null);
const cutAge=3900,cut={...visit,cut:start+cutAge};
assert.deepEqual([trip(cutAge).x,trip(cutAge).y,trip(cutAge).lift],
 [trip(cutAge,cut).x,trip(cutAge,cut).y,trip(cutAge,cut).lift]);
assert.ok(trip(cutAge+300,cut).returning&&trip(cutAge+300,cut).x>trip(cutAge,cut).x);
assert.equal(trip(17000,cut),null);
assert.deepEqual(trip(7200,JSON.parse(JSON.stringify(visit))),trip(7200),'same resident clock restores the same point');
assert.deepEqual(api.readVisit({day:-1,start:3,cut:2}),{day:-1,start:null,cut:null});
assert.deepEqual(api.readVisit({day:0,start:0,cut:850000}),{day:0,start:0,cut:null});
console.log('Grove bird: timed takeoff, visit, return, interruption and saved-clock resumption.');
