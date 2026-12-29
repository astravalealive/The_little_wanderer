'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const residentAI=require('../family-resident-ai.js'),emberTrade=require('../ember-trade.js');
const source=fs.readFileSync('haigen-engine-v588.js','utf8'),start=source.indexOf('function nannyTradeJob('),end=source.indexOf('function nannyPotTime()',start);
assert.ok(start>0&&end>start);assert.match(source,/tradeJob:a=>nannyTradeJob\(a,true\),sellNannyGoods/);
function fixture(id=2){
 const a={x:0,y:0,food:95,energy:95},d={id,x:100,y:0,mode:'supply',name:'Visitor'},peer=id===2?'dwarf-dave':'dwarf-brokkr';
 const stash={vegetables:5,rawMeat:0,fish:5},entry={container:stash,view:{},book:{}},c={kind:'visiting',id,wait:0,cargo:0,packed:[],bought:0,paid:0};
 if(id===0)Object.assign(stash,{vegetables:3,rawMeat:3,fish:3});
 const trade={...emberTrade.clean(null),active:true,gold:8},wallet={purse:4},book=residentAI.load(null,{nanny:'grand-nanny',[peer]:peer});
 const flags={phase:45,safe:true,clear:true,outside:true,stand:true,save:true,provisions:0,risk:0,notices:0,saves:0,witnessCalls:0},state={daytime:45,residentClock:1000,campClearingDone:true,emberCampVisit:c,emberTrade:trade,x:0,y:0};
 const ctx=vm.createContext({state,grandBook:{actors:{nanny:a}},grandparents:{meal:{m:{stash}}},emberCrew:{people:Array.from({length:4},(_,i)=>i===id?d:null)},emberCampAPI:emberTrade.campVisit,emberKitchenAPI:{count:()=>flags.provisions},emberKitchen:{},atelier:wallet,kevGroundPhase:()=>flags.phase,grandMindOutside:()=>flags.outside,campDanger:()=>!flags.safe,dist:(u,v)=>Math.hypot(u.x-v.x,u.y-v.y),auxPantry:k=>k==='nannyStash'?entry:null,pantryEcology:{sync(){},status:()=>({atRisk:flags.risk})},grandStand:()=>flags.stand,grandMindClear:()=>flags.clear,dwarfMind:()=>book.actors[peer],dwarfMindId:()=>peer,haigenMayReplaceSave:()=>flags.save,residentBook:book,residentAI,grandMindRecord:(id,a,action,outcome,target,tag,location)=>residentAI.record(book,id,{now:state.residentClock,action,outcome,target,tag,location,gain:0}),dwarfRecord:(d,action,outcome,target,tag,location)=>residentAI.record(book,peer,{now:state.residentClock,action,outcome,target,tag,location,gain:0}),familyWitnessReserve(){flags.witnessCalls++;},campDistance:()=>0,notify(){flags.notices++;},save(){flags.saves++;}});
 vm.runInContext(source.slice(start,end),ctx);
 return {a,d,ctx,flags,book,peer,stash,c,trade,wallet,state,job:(reserve=true)=>ctx.nannyTradeJob(a,reserve),meet:t=>ctx.sellNannyGoods(a,t)};
}
for(const id of [0,2]){
 const f=fixture(id);assert.equal(f.job(false),null);const job=f.job();assert.equal(job.resource,'reserve');const snapshot=JSON.stringify([f.stash,f.c,f.trade,f.wallet]);
 assert.equal(f.meet(job),false,'cannot talk from a distance');assert.equal(f.book.actors.nanny.memory.length,0);assert.equal(f.flags.witnessCalls,0);
 Object.assign(f.a,job.goal);assert.equal(f.meet(job),false,'no fake sale result');assert.equal(JSON.stringify([f.stash,f.c,f.trade,f.wallet]),snapshot);
 assert.equal(f.flags.notices,1);assert.equal(f.flags.saves,1);assert.equal(f.flags.witnessCalls,1);
 assert.ok(f.book.actors.nanny.memory.some(e=>e.tag==='campReserveProtected'&&e.via==='firsthand'));
 assert.ok(f.book.actors[f.peer].memory.some(e=>e.tag==='campReserveRespected'&&e.via==='firsthand'));
 assert.ok(f.book.actors[f.peer].memory.some(e=>e.tag==='campReserveProtected'&&e.via==='conversation'&&e.source==='nanny'));
 assert.equal(f.book.actors.nanny.relationships[f.peer],51);assert.equal(f.book.actors[f.peer].relationships.nanny,53);
 assert.equal(f.job(),null,'one explanation per visitor cooldown');assert.equal(f.meet(job),false);assert.equal(f.flags.notices,1);assert.equal(f.flags.witnessCalls,1);
 const restored=residentAI.load(JSON.parse(JSON.stringify(f.book)),{nanny:'grand-nanny',[f.peer]:f.peer});assert.ok(restored.actors[f.peer].memory.some(e=>e.tag==='campReserveRespected'));
 f.stash.vegetables=6;assert.equal(f.job().resource,'vegetables','genuine sale takes priority despite refusal memory');assert.equal(f.job(false).resource,'vegetables');
}
const negatives=[
 ['inactive buyer',f=>f.trade.active=false],['cannot pay',f=>f.trade.gold=1],['full cargo',f=>f.c.cargo=2],['full pantry',f=>f.flags.provisions=24],
 ['nonvisit',f=>f.c.kind='outbound'],['departing soon',f=>f.c.wait=28000],['not supply actor',f=>f.d.mode='yard'],
 ['danger',f=>f.flags.safe=false],['tired Nanny',f=>f.a.energy=57],['hungry Nanny',f=>f.a.food=61],['indoors',f=>f.flags.outside=false],
 ['late phase',f=>f.flags.phase=61],['already sold today',f=>f.state.nannyTradeLastDay=0],['distant visitor',f=>f.d.x=421],
 ['obstructed',f=>f.flags.clear=false],['unwalkable',f=>f.flags.stand=false],['unsafe food not truthful reserve',f=>{f.stash.vegetables=6;f.flags.risk=1;}],
 ['malformed reserve',f=>f.stash.vegetables=-1]];
for(const [label,change] of negatives){const f=fixture();change(f);assert.equal(f.job(),null,label);assert.equal(f.book.actors.nanny.memory.length,0,label);}
const denied=fixture();const job=denied.job();Object.assign(denied.a,job.goal);denied.flags.save=false;assert.equal(denied.meet(job),false);assert.equal(denied.flags.notices,0);assert.equal(denied.book.actors[denied.peer].memory.length,0);
console.log('Reserve negotiations: two diets, truthful local refusal, finite unchanged stock and coin, bounded trust/memory, genuine sale priority, 18 denial cases, stale-save protection.');
