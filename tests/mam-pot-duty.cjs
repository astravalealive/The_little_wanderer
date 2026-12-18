'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const family=require('../grandparents.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../haigen-engine-v588.js'),'utf8');
const begin=source.indexOf('function nannyPotTime('),end=source.indexOf('const grandHost=',begin);
assert.ok(begin>0&&end>begin);
const state={daytime:22,vegetables:3,harvestedAt:{},emberCookset:'installed'},sites={nanny:{x:0,y:0},kev:{x:-10,y:0},nannySeat:{x:0,y:0},chair:{x:0,y:0},cook:{x:70,y:0},stirAt:{x:70,y:0}};
const foodStore={ready:true,x:145,y:0},box={x:35,y:0},bush={x:110,y:50,id:17,type:'bush'};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let danger=false,saveCount=0,visibleToss=[],announced=null;
let g;
const ctx=vm.createContext({state,foodStore,dist,grandStand:()=>true,campDanger:()=>danger,firstFire:{x:25,y:0},sceneryInView:()=>[bush],worldEditorHidden:new Set(),
 berryReady:o=>!state.harvestedAt[o.id],canPlaceScenery:()=>true,foodStoreReach:a=>dist(a,foodStore)<112,kevGroundPhase:()=>state.daytime,nannyBoxPoint:()=>box,save:()=>saveCount++});
vm.runInContext(source.slice(begin,end)+source.slice(source.indexOf('function nameNannyPotDish('),source.indexOf('function drawPotIngredient(')),ctx);
const meals={daytime:()=>state.daytime,mixes:()=>false,warm:()=>true,save:()=>saveCount++,say(line){announced=line;},toss(items){visibleToss=items;},nameDish:ctx.nameNannyPotDish,leftovers(){},
 recipe:stash=>stash.vegetables>=3?{key:'vegetables',count:3,source:stash,label:'vegetable stew'}:stash.berries>=6?{key:'berries',count:6,source:stash,label:'berry meal'}:null};
const host={enabled:()=>true,sites:()=>sites,stand:()=>true,night:()=>false,child:()=>null,warm:()=>true,safe:()=>!danger,food:()=>0,canFire:()=>false,canCook:()=>false,canBuild:()=>false,
 potRoutine:()=>true,potTime:ctx.nannyPotTime,potIngredientJob:ctx.nannyPotIngredientJob,takePotIngredients:ctx.nannyTakePotIngredients,meals,
 step:(a,t,dt)=>{let d=dist(a,t),k=d?Math.min(d,dt*.07)/d:0;return {x:a.x+(t.x-a.x)*k,y:a.y+(t.y-a.y)*k};},save:()=>saveCount++};
g=family.create(family.load({version:1,chair:true,chairAt:sites.chair}),host);
const saw={};let fetched=false,used=false,watch=false,backToStir=false;
for(let i=0;i<800&&g.meal.m.phase!=='ready';i++){
 g.tick(50,i*50);
 const a=g.book.actors.nanny,r=g.runtime.nanny,m=g.meal.m;
 if(m.carry.vegetables){
  if(!fetched)assert.ok(dist(a,foodStore)<112,'stock debited only after physical pantry reach');
  fetched=true;assert.equal(state.vegetables,0);
 }
 if(m.phase==='cooking')assert.ok(fetched,'no free ingredients');
 if(r.pose==='sit'&&r.task?.kind==='potWatch'){assert.ok(dist(a,sites.nannySeat)<10);watch=true;}
 if(r.pose==='stir'&&watch)backToStir=true;
 if(fetched&&m.carry.vegetables===0)used=true;
}
assert.ok(fetched&&used&&watch&&backToStir,'fetch, deliver, sit and return to stir');
assert.deepEqual([g.meal.m.phase,g.meal.m.portions,g.meal.m.stash.vegetables],['ready',3,0]);
assert.ok(saveCount>5);
assert.deepEqual(visibleToss,['vegetables','vegetables','vegetables']);
assert.deepEqual(g.meal.m.ingredients,['vegetables']);
assert.equal(g.meal.m.dish,'The Garden Plot Thickens');
assert.match(announced,/The Garden Plot Thickens.*is ready/);
assert.equal(ctx.nameNannyPotDish('Nanny’s Two-Things Stew',['fish','mushrooms'],0),'Nanny’s Two-Things Stew');
state.emberCookset=null;
assert.equal(ctx.nameNannyPotDish('normal stew',['vegetables'],0),null);
state.emberCookset='installed';
const carry={version:1,meal:{carry:{berries:3,vegetables:1}}};
assert.deepEqual(family.load(carry).meal.carry,{vegetables:1,berries:3});
const gathering=family.mealService(family.load({version:1}),meals);gathering.tick();
const plan=ctx.nannyPotIngredientJob({x:105,y:70},gathering);
assert.equal(plan.site,'berries');assert.equal(ctx.nannyTakePotIngredients(plan.goal,plan,gathering),true);
assert.ok(state.harvestedAt[bush.id]);assert.equal(gathering.m.carry.berries,3);
assert.equal(ctx.nannyTakePotIngredients(plan.goal,plan,gathering),false);
danger=true;assert.equal(ctx.nannyTakePotIngredients(box,{goal:box,site:'deliver'},gathering),false);
danger=false;assert.equal(ctx.nannyTakePotIngredients(box,{goal:box,site:'deliver'},gathering),true);
assert.equal(gathering.m.stash.berries,3);assert.equal(gathering.m.carry.berries,0);
console.log('Mam’s pot: real pantry debit, actual berry cooldown, carried ingredients, chair watch, return to stir and no phantom portions passed.');
