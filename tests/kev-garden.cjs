const assert=require('node:assert/strict'),api=require('../grandparents.js');
let b=api.load(),day=0,evening=false,warm=true,trade=0,now=0;
b.house={x:100,y:100,stage:3};b.chair=true;
let host={enabled:()=>true,sites:()=>({kev:{x:0,y:0},nanny:{x:20,y:0},kevSeat:{x:0,y:5},nannySeat:{x:20,y:5}}),stand:()=>true,safe:()=>true,child:()=>null,night:()=>false,warm:()=>warm,food:()=>0,canBuild:()=>false,canCook:()=>false,step:(a,g)=>({...g}),gardenDay:()=>day,evening:()=>evening,seedGoal:()=>({x:30,y:30}),gardenPlot:()=>({x:100,y:130}),buySeeds:a=>{assert.equal(a.x,30);trade++;return true},save:()=>{}};
let r=api.create(b,host);
function advance(n=100){for(let i=0;i<n;i++)r.tick(100,now+=100);}
advance();assert.equal(trade,1);assert.equal(b.garden.purse,1);assert.equal(b.garden.paid,2);assert.equal(b.garden.seeds,2);assert.equal(b.garden.stage,1);
day++;advance();assert.equal(b.garden.stage,2);
day++;advance();assert.equal(b.garden.bundle,1);assert.equal(b.garden.stage,1);
b=api.load(JSON.parse(JSON.stringify(b)));r=api.create(b,host);
assert.equal(b.garden.bundle,1);assert.equal(b.garden.purse,1);assert.equal(b.garden.stage,1);
evening=true;warm=false;advance();assert.equal(b.garden.bundle,1);
warm=true;advance(250);assert.equal(b.garden.bundle,0);assert.equal(b.garden.lastRitual,day);assert.equal(trade,1);
assert.ok(b.actors.kev.memories.some(x=>x.includes('hearth ritual')));
console.log('PASS fictional moonleaf: finite trade, stages, harvest, persistent inventory, lit-hearth-only ritual');
