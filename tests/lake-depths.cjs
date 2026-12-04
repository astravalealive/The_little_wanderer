'use strict';
const assert=require('node:assert/strict');
const api=require('../lake-depths.js');
const point=api.centre({x:850,y:1700});
assert.deepEqual(point,{x:240,y:1540});
let state={...point,wood:17,berries:12,health:78},afloat=true,active=true,disk;
const notices=[],memories=[];
const build=()=>api.create({state,point,afloat:()=>afloat,active:()=>active,notify:t=>notices.push(t),
 memory:t=>memories.push(t),save:()=>{disk=JSON.stringify(state);}});
let game=build();
const pass=ms=>{for(let t=0;t<ms;t+=25)game.advance(Math.min(25,ms-t));};
const resetAt=()=>{state.x=point.x;state.y=point.y;};
pass(50);assert.match(notices.at(-1),/shadow/);assert.equal(game.snapshot().phase,'quiet');
assert.equal(game.interact(),true);
pass(api.levels.windup-25);assert.equal(game.snapshot().phase,'windup');
pass(25);assert.equal(game.snapshot().phase,'crest');
assert.equal(game.snapshot().round,0,'no credit for staying in the strike');
assert.deepEqual([state.wood,state.berries,state.health],[17,12,78]);
state.x=point.x+api.levels.retreat+1;pass(50);
assert.equal(game.snapshot().phase,'quiet');assert.equal(game.snapshot().round,0);
resetAt();assert.equal(game.interact(),true);
state=JSON.parse(JSON.stringify(state));game=build(); // browser reload drops unfinished fight
assert.equal(game.snapshot().phase,'quiet');assert.equal(game.snapshot().won,false);
afloat=false;assert.equal(game.interact(),false);
afloat=true;active=false;assert.equal(game.interact(),false);
active=true;assert.equal(game.interact(),true);
for(let i=0;i<3;i++){
 state.x=point.x+(i%2===0?70:0);
 pass(api.levels.windup);assert.equal(game.snapshot().round,i+1);
 pass(api.levels.crest);if(i<2)pass(api.levels.rest);
}
assert.deepEqual(JSON.parse(disk).lakeDepths,{won:true,claimed:false});
state=JSON.parse(disk);game=build();
assert.equal(game.snapshot().won,true);assert.equal(game.interact(),true);
assert.equal(game.interact(),false);
assert.equal(memories.length,1);assert.equal(game.sounding(.15),true);assert.match(notices.at(-1),/deep basin/);
state=JSON.parse(disk);game=build();assert.equal(game.interact(),false);
assert.equal(game.snapshot().claimed,true);assert.equal(game.sounding(.95),true);assert.match(notices.at(-1),/shallow shelf/);
state.lakeDepths={won:'true',claimed:true};assert.equal(game.snapshot().claimed,false);
console.log('Lake depths: optional trigger, readable strike window, safe failure/leave/reload, three dodges, one reward and working depth lines.');
