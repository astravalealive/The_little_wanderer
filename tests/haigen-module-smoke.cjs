'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync('haigen.html','utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
const engine=scripts.find(p=>/haigen-engine-v\d+\.js$/.test(p));
assert(engine,'Engine missing');
for(const path of scripts){assert(fs.existsSync(path),path+' missing');new vm.Script(fs.readFileSync(path,'utf8'),{filename:path});}
const source=fs.readFileSync(engine,'utf8');
const ctx=vm.createContext({});
ctx.window=ctx;
for(const path of scripts.slice(0,scripts.indexOf(engine))){
 vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
}
const referenced=new Set([...source.matchAll(/window\.(Haigen\w+)/g)].map(match=>match[1]));
assert(referenced.size>0,'No engine module dependencies found');
for(const name of referenced)assert.ok(ctx[name],name+' missing before the engine loads');
console.log('Script syntax and '+referenced.size+' engine module dependencies passed.');

const choreState={autonomy:true,daytime:20,x:0,y:0,hunger:80,health:100,energy:80,campChoreJournal:[
 {id:1,day:19,job:'store',detail:1,owner:'haigen'},
 {id:2,day:19,job:'eggs',detail:1,owner:'inca'}
]};
const actor={x:10,y:0}, mind={needs:{hunger:80,health:100,energy:80},inventory:{}};
const live={sharedEncounterCheck:0,autoPause:0};let unsafe=false,needOwner='inca',cancelled;
ctx.performance={now:()=>100};
const props={state:choreState,dist:()=>10,nightStrength:()=>0,playerMotion:{},think(){},incaRemember(){},mindWrite(){},save(){},
 campDanger:()=>unsafe,sharedCampNeeds:()=>[{job:'fire',line:'The campfire needs timber.',owner:needOwner}],clearSiblingSpeech(line){cancelled=line?.[1];}};
const tick=(ms=1000)=>ctx.HaigenSharedEncounter(ms,actor,mind,props,live);
const spoken=()=>Array.from(live.siblingTalk.lines,l=>l[1]).join(' ');
assert.ok(tick());
assert.match(spoken(),/1 piece of timber/);assert.match(spoken(),/1 egg for camp/);assert.match(spoken(),/needs timber/);
assert.ok(tick()); // Haigen speaks, Inca has not yet.
unsafe=true;assert.equal(tick(),false);assert.match(cancelled,/1 piece of timber/);
assert.equal(choreState.sharedSiblingBond.choreReports.join(','),'1');
unsafe=false;choreState.daytime+=13;assert.ok(tick());
assert.doesNotMatch(spoken(),/piece of timber/);assert.match(spoken(),/1 egg for camp/);
for(let i=0;live.siblingTalk&&i<8;i++)tick(4200);
assert.equal(live.siblingTalk,null);
assert.equal(choreState.sharedSiblingBond.choreReports.join(','),'1,2');
choreState.daytime+=13;assert.ok(tick());
assert.equal(choreState.sharedSiblingBond.memories.at(-1).kind,'conversation'); // no immediate shortage repeat
choreState.playerInstruction={};assert.equal(tick(),false);
choreState.playerInstruction=null;needOwner='haigen';
choreState.daytime+=13;assert.ok(tick());
assert.equal(live.siblingTalk.lines[1].slice(0,2).join(':'),'haigen:I’ve got that one.');
choreState.raftAfloat=true;assert.equal(tick(),false);
choreState.raftAfloat=false;choreState.daytime+=13;assert.ok(tick());
mind.needs.energy=31;assert.equal(tick(),false);
mind.needs.energy=80;choreState.daytime+=13;
choreState.campChoreJournal=[{id:3,day:choreState.daytime,job:'eggs',detail:-1,owner:'inca'},{id:4,day:'old',job:'fire',detail:'loaded',owner:'haigen'}];
choreState.sharedSiblingBond.choreReports={old:true};assert.ok(tick());
assert.notEqual(choreState.sharedSiblingBond.memories.at(-1).kind,'chores-report');
assert.ok(source.includes('state.nestEggs>=2&&Math.floor(10-state.eggs)>=1&&dist(a,chickenNest)<650'));
console.log('Camp dialogue checks passed: singular counts, interrupted report recovery, deduplication and duty ownership.');
