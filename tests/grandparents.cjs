const assert=require('node:assert/strict'),G=require('../grandparents');
let stock=10,berries=6,food=0,now=100000,night=false,warm=true,safe=true,saves=0;
const points={kev:{x:0,y:0},nanny:{x:40,y:0},chair:{x:50,y:0},cook:{x:60,y:0}};
const host={enabled:()=>true,sites:()=>points,stand:()=>true,night:()=>night,warm:()=>warm,safe:()=>safe,child:()=>null,food:()=>food,canBuild:()=>stock>=4,build:()=>{stock-=4;return true},cook:()=>{berries-=6;food++;return 'berry meal'},canCook:()=>berries>=6,eat:()=>{if(!food)return false;food--;return true},step:(a,g)=>g,save:()=>saves++};
let book=G.load(null),g=G.create(book,host);
function ticks(n){for(let i=0;i<n;i++){now+=100;g.tick(100,now)}}
ticks(100);assert.equal(book.chair,true);assert.equal(stock,6);assert.equal(berries,0);assert.equal(food,1);assert.ok(book.actors.kev.memories.length);assert.ok(book.actors.nanny.memories.length);
book=G.load(JSON.parse(JSON.stringify(book)));g=G.create(book,host);ticks(100);assert.equal(stock,6);assert.equal(food,1);
night=true;ticks(200);assert.equal(g.runtime.kev.pose,'rest');assert.equal(g.runtime.nanny.pose,'rest');assert.ok(saves>0);console.log('PASS persistent chair, real resource conservation, independent roles, reload and sleep');

night=false;ticks(10);assert.notEqual(g.runtime.kev.pose,'rest');assert.notEqual(g.runtime.nanny.pose,'rest');night=true;warm=false;ticks(100);assert.notEqual(g.runtime.kev.pose,'rest');assert.notEqual(g.runtime.nanny.pose,'rest');console.log('PASS dawn and unlit hearth never sleep outdoors');
