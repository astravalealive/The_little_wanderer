'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({window:{},performance:{now:()=>0}});
vm.runInContext(fs.readFileSync(require.resolve('../sibling-social.js'),'utf8'),ctx);
const tick=ctx.window.HaigenSharedEncounter;
let disk;
const fresh=()=>({autonomy:true,daytime:20,x:0,y:0,hunger:80,energy:80,health:100});
const clone=()=>JSON.parse(disk);
let state=fresh(),live,actor,mind;
const reset=()=>{
 live={sharedEncounterCheck:0,autoPause:0};
 actor={x:0,y:10};
 mind={needs:{energy:80,hunger:80,health:100},inventory:{berries:0}};
};
const run=(dt=1000)=>tick(dt,actor,mind,{state,dist:()=>10,nightStrength:()=>0,
 playerMotion:{},think(){},incaRemember(){},mindWrite(){},save(){disk=JSON.stringify(state);},
 sharedCampNeeds:()=>[{job:'fire',line:'The fire needs timber.'}]},live);
const kind=()=>state.sharedSiblingBond.memories.at(-1).kind;
reset();assert.equal(run(),true);
assert.equal(kind(),'camp-needs');
for(let i=0;live.siblingTalk&&i<8;i++)run(4200);
assert.equal(clone().sharedSiblingBond.lastAt,20);
assert.equal(clone().sharedSiblingBond.lastNeedsAt,20);
const original=clone();

state=clone();reset();assert.equal(run(),false,'reload cannot clear a valid cooldown');
state.daytime=31.99;assert.equal(run(),false,'respect the full encounter interval');
state.daytime=32;assert.equal(run(),true,'a new encounter is possible at the normal boundary');
assert.equal(kind(),'conversation','do not repeat the same camp need early');
state=structuredClone(original);reset();
state.daytime=55.99;assert.equal(run(),true);assert.equal(kind(),'conversation');
state=structuredClone(original);reset();state.daytime=56;
assert.equal(run(),true);assert.equal(kind(),'camp-needs','the same need returns at the exact reminder boundary');

state=clone();reset();state.daytime=20;
Object.assign(state.sharedSiblingBond,{lastAt:10000,lastNeedsAt:10000});
assert.equal(run(),true,'future saved timestamps cannot lock out encounters');
assert.equal(kind(),'camp-needs','future shortage timer cannot suppress a real need');
const memoryCount=state.sharedSiblingBond.memories.length;
state=clone();reset();state.sharedSiblingBond.lastAt='50000';state.sharedSiblingBond.lastNeedsAt='50000';
assert.equal(run(),true,'corrupt strings are not accepted as valid clocks');
assert.equal(state.sharedSiblingBond.memories.length,memoryCount+1,'existing bond memories remain');
console.log('Sibling dialogue: saved cooldowns, exact encounter boundary, later needs, and invalid clocks passed.');

// The live engine's pacing policy: one readable line at a time, with
// the longer line getting extra time without changing saved clock state.
const engine=fs.readFileSync(require.resolve('../haigen-engine-v588.js'),'utf8');
const pacing=vm.createContext({clamp:(n,lo,hi)=>Math.max(lo,Math.min(hi,n))});
vm.runInContext(engine.slice(engine.indexOf('function dialogueReadDuration('),engine.indexOf('function layoutWorldToast(')),pacing);
const duration=pacing.dialogueReadDuration;
const short='Mind the wolf.';
const long='I saw a wolf where the path bends by the shore. Go round through the trees and leave it room before you come back towards camp.';
assert.equal(duration(short),4200);
assert.ok(duration(long)>=11500&&duration(long)<=12000);
assert.equal(duration('Very '.repeat(100)),12000);
state=fresh();reset();
live.siblingTalk={left:0,lines:[['inca',long],['haigen',short]]};
let danger=false;
const spoken=[],cleared=[];
const hear=dt=>tick(dt,actor,mind,{state,dist:()=>10,nightStrength:()=>0,playerMotion:{},
 dialogueReadDuration:duration,campDanger:()=>danger,
 think:(line,ms)=>spoken.push([line,ms]),clearSiblingSpeech:line=>cleared.push(line[1])},live);
assert.equal(hear(33),true);assert.equal(mind.thought,long);
assert.equal(live.incaSpeechUntil,duration(long));
assert.equal(hear(4300),true);assert.deepEqual(spoken,[]);
assert.equal(hear(duration(long)-4300),true);assert.deepEqual(spoken,[[short,4200]]);
assert.deepEqual(cleared,[long]);
danger=true;assert.equal(hear(33),false);
assert.equal(cleared.at(-1),short);assert.equal(live.siblingTalk,null);
console.log('Reading pace: short line, longer line, no overlap, bounded timing and immediate danger interruption passed.');
