const assert=require('node:assert/strict'),G=require('../grandparents');
let book=G.load({version:1,chair:true}),night=false,wood=22,stone=10,last=0,atDoor=false;
const location={x:1200,y:1840},porch={x:1200,y:1877},base={x:1450,y:1700};
const host={enabled:()=>true,sites:()=>({kev:base,nanny:base,nannySeat:base}),stand:()=>true,night:()=>night,safe:()=>true,
 child:()=>null,food:()=>0,canCook:()=>false,canBuild:()=>false,step:(a,g)=>g,save:()=>{},
 homeWork:()=>book.house?.stage===3?null:{site:location,goal:porch},
 buildHome:site=>{assert.deepEqual(site,location);assert.equal(book.actors.kev.y,porch.y);atDoor=true;
  const stage=book.house?.stage||0,c=G.houseStages[stage];
  if(!c||wood<c.wood+4||stone<c.stone)return false;
  wood-=c.wood;stone-=c.stone;book.house={...location,stage:stage+1};return true;}};
let g=G.create(book,host);
const tick=n=>{for(let i=0;i<n;i++)g.tick(100,last+=100);};
tick(62);assert.equal(book.house.stage,1);assert.ok(atDoor);assert.deepEqual([wood,stone],[20,8]);
const saved=JSON.stringify(book);book=G.load(JSON.parse(saved));assert.equal(book.house.stage,1);
g=G.create(book,host);night=true;tick(250);assert.equal(book.house.stage,1);assert.deepEqual([wood,stone],[20,8]);
night=false;tick(500);assert.deepEqual(book.house,{...location,stage:3});assert.deepEqual([wood,stone],[12,6]);
assert.match(book.actors.kev.memories.at(-1),/finished our cottage/);
g=G.create(book=G.load(JSON.parse(JSON.stringify(book))),host);tick(200);assert.deepEqual([wood,stone],[12,6]);
console.log('PASS cottage work arrivals, three paid stages, night interruptions, real resource spending and reload');
