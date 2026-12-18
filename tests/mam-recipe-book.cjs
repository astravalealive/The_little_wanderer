'use strict';
const assert=require('node:assert/strict');
const Grand=require('../grandparents.js');
const snapshot=m=>JSON.parse(JSON.stringify(m));
let time=64,warm=true,pot=true,calls=[],waste=0,tosses=[];
const h={daytime:()=>time,mixes:()=>pot,warm:()=>warm,save(){},
 say:s=>calls.push(s),leftovers:n=>waste+=n,toss:t=>tosses.push(t),
 nameDish:label=>label==='berry meal'?'The Bramble Bowl':label,
 recipes:stash=>[['eggs',2,'fried eggs'],['fish',2,'fish stew'],['berries',6,'berry meal']].flatMap(([key,count,label])=>stash[key]>=count?[{source:stash,key,count,label}]:[]),
 recipe:stash=>h.recipes(stash)[0]||null};
const load=raw=>Grand.mealService({meal:Grand.loadMeal(raw)},h);
let m=load({stash:{fish:2,berries:6}});
m.tick();warm=false;m.cook(7000);assert.equal(m.m.phase,'waiting');assert.equal(m.m.stash.fish,2);warm=true;
m.cook(1);
assert.deepEqual(m.m.stash,{vegetables:0,eggs:0,mushrooms:0,berries:0,rawMeat:0,fish:0});
assert.equal(m.m.recipes.length,0);assert.equal(tosses[0].length,8);
m=load(snapshot(m.m));m.cook(7000);m.cook(7000);
assert.equal(tosses.length,1);assert.equal(m.m.recipes.length,1);
let entry=m.m.recipes[0];
assert.equal(entry.name,'The Fish That Fell in the Jam');
assert.deepEqual(entry.counts,{berries:6,fish:2});
assert.deepEqual(entry.ratings,{});
assert.equal(m.serve('haigen'),true);assert.equal(m.serve('kev'),true);assert.equal(m.serve('stranger'),false);
m=load(snapshot(m.m));assert.equal(m.serve('haigen'),false);
assert.deepEqual(m.m.recipes[0].ratings,{haigen:5,kev:4});
assert.equal(m.m.portions,4);
time=198;m.tick();assert.equal(waste,4);
m.m.stash.eggs=4;m.m.stash.fish=2;m.m.stash.berries=6;
m.cook(7000);
assert.equal(m.m.dish,'The Fish That Fell in the Jam');
assert.equal(m.m.stash.eggs,4);
assert.equal(m.m.recipes.length,2);
time=244;m.tick();m.cook(7000); // favourite is no longer possible
assert.equal(m.m.dish,'fried eggs');
assert.deepEqual(m.m.recipes.at(-1).counts,{eggs:4});
const old=load({slot:4,phase:'cooking',left:4,ingredients:['fish'],dish:'fish stew',portions:3});
old.cook(7000);assert.equal(old.serve('inca'),true);assert.equal(old.m.recipes.length,0);
assert.equal(old.m.tastes.inca.fish.count,1);
const recent=Array.from({length:26},(_,slot)=>({slot,name:'Real stew',key:'0:2:0:0:0:0',counts:{eggs:2},ratings:{haigen:4,invalid:5,brian:6}}));
const bounded=load({recipes:recent});assert.equal(bounded.m.recipes.length,16);
assert.equal(bounded.m.recipes[0].slot,10);assert.deepEqual(bounded.m.recipes[0].ratings,{haigen:4});
console.log('recipe book: real 2-batch debit, mid-cook reload, names, no fake/duplicate ratings, learning, stock fallback, old saves, and 16-entry limit passed');
