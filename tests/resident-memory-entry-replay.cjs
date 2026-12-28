'use strict';
const assert=require('node:assert/strict');
const ai=require('../family-resident-ai.js');
const roster={amy:'amy',inca:'inca',haigen:'haigen','grand-nanny':'grand-nanny','elf-male':'elf-scout','dwarf-dave':'dwarf-dave','troll-bram':'troll-bram'};
const at={x:1000,y:1400},home={x:900,y:1300};
const clone=v=>JSON.parse(JSON.stringify(v));
const b=ai.load(null,roster);
assert(ai.record(b,'amy',{now:1000,action:'scout',outcome:'observed',tag:'dryPath',location:at}));
assert(ai.writeDiary(b,'amy',{now:1100,atHome:true,home:'amy-home',location:home}));
assert(ai.record(b,'amy',{now:2000,action:'repair',outcome:'observed',tag:'repairNeeded',location:{x:1200,y:1300}}));
assert(ai.writeDiary(b,'amy',{now:2100,atHome:true,home:'amy-home',location:home}));
assert(ai.share(b,'amy','inca',{now:2200,tag:'repairNeeded',inReach:true}));
const raw=clone(b);raw.actors.amy.needs.food=45;raw.actors.inca.needs.energy=72;
const expected=ai.load(clone(raw),roster);
const good=raw.actors.amy.memory[0];
const edits=[{tag:{toString:null}},{tag:['dryPath']},{tag:3},{tag:null},{author:{toString:null}},{source:{toString:null}},{author:['amy']},{source:['amy']},{author:'ghost'},{source:'ghost'},{via:'wrong-source'},{at:'1000'},{tag:'not-real'}];
for(const edit of edits){
 const bad={...good,...edit};
 for(const key of ['memory','diary']){
  const dirty=clone(raw),entry=key==='diary'?{...dirty.actors.amy.diary[0],...edit}:bad;
  dirty.actors.amy[key].splice(1,0,entry);
  const clean=ai.load(dirty,roster);
  assert.deepEqual(clean,expected,`one malformed ${key} must not erase or replace legitimate state: ${JSON.stringify(edit)}`);
  assert.deepEqual(ai.load(clone(clean),roster),expected);
 }
}
// Ordinary JSON primitive holes, mixed damaged entries and copied facts stay individually bounded.
const dirty=clone(raw);dirty.actors.amy.memory.splice(1,0,null,42,'dryPath',[],...edits.map(e=>({...good,...e})));dirty.actors.amy.diary.splice(1,0,null,42,'dryPath',[]);assert.deepEqual(ai.load(dirty,roster),expected);
// Independent deterministic action sequence with canonical, explicit seeded inputs.
function replay(seed){let n=seed>>>0;const next=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};const book=ai.load(clone(raw),roster),trace=[];
 for(let i=0;i<240;i++){
  let id=Object.keys(roster)[Math.floor(next()*Object.keys(roster).length)],now=3000+i*2000,night=next()<.3,safe=next()>.08,available=ai.ACTIONS.filter(()=>next()>.38);
  ai.advanceSocial(book,id,2000);const decision=ai.decide(book,id,{now,enabled:true,available,night,safe,location:{x:900+Math.floor(next()*600),y:1200+Math.floor(next()*500)}});trace.push([id,now,decision]);
 }
 return trace;
}
for(const seed of [1,57,777,2026,4294967295])assert.deepEqual(replay(seed),replay(seed));
assert.notDeepEqual(replay(1),replay(57));
console.log(`PASS ${edits.length*2} isolated malformed memory/diary cases, mixed damage and 1,200 paired seeded decisions; exact valid facts, needs, trust, other actors and reload retained.`);
