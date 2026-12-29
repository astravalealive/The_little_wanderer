'use strict';
const assert=require('node:assert/strict');
const ai=require('../family-resident-ai.js');
const clue=require('../first-ironside-clue.js');
const roster={haigen:'haigen',inca:'inca',amy:'amy',kev:'grand-kev',wanderer:'wanderer',niko:'niko',brian:'brian'};
const copy=v=>JSON.parse(JSON.stringify(v));
const b=ai.load(null,roster);const home={x:1300,y:1500},forecourt={x:3740,y:510},vale={x:2240,y:1800};
const fact=(who,tag,point,at,action='scout',target=tag.toLowerCase())=>assert(ai.record(b,who,{now:at,action,outcome:'observed',tag,location:point,target}));
fact('haigen','dadTrail',clue.anchor,1000);fact('inca','dadTrail',clue.anchor,2000);
assert(ai.share(b,'haigen','amy',{now:3000,tag:'dadTrail',firsthand:true,inReach:true,location:clue.anchor}));
assert(ai.share(b,'inca','amy',{now:3100,tag:'dadTrail',firsthand:true,inReach:true,location:clue.anchor}));
fact('wanderer','trollForecourt',forecourt,4000);fact('niko','valeCrossing',vale,5000);
assert(ai.writeDiary(b,'haigen',{now:6000,atHome:true,home:'family-hall',location:home}));
assert(ai.share(b,'wanderer','amy',{now:7000,tag:'trollForecourt',firsthand:true,inReach:true,location:forecourt}));
assert(ai.share(b,'niko','amy',{now:8000,tag:'valeCrossing',firsthand:true,inReach:true,location:vale}));
fact('amy','wolfTrail',{x:1300,y:1650},9000);
const history=b.actors.amy.memory.filter(e=>['dadTrail','trollForecourt','valeCrossing'].includes(e.tag)).map(copy);assert.equal(history.length,4);
const untouched={niko:copy(b.actors.niko),wanderer:copy(b.actors.wanderer),inca:copy(b.actors.inca)};
// Real record/write APIs, followed by periodic real reloads over several
// simulated days. No synthetic direct modifications to the memory arrays.
let clock=10000;
for(let i=0;i<360;i++){
 clock+=600000;const p={x:400+i*37,y:1200+(i%12)*43};
 fact('amy','goodGathering',p,clock,'gather','gather-'+i);
 fact('haigen','dryPath',p,clock+100,'scout','path-'+i);
 assert(ai.writeDiary(b,'haigen',{now:clock+200,atHome:true,home:'family-hall',location:home}));
 assert.ok(b.actors.amy.memory.length<=ai.MEMORY_LIMIT);
 assert.ok(b.actors.haigen.memory.length<=ai.MEMORY_LIMIT);
 assert.ok(b.actors.haigen.diary.length<=ai.DIARY_LIMIT);
 if(i%30===0){const r=ai.load(copy(b),roster);assert.deepEqual(r.actors.amy.memory,b.actors.amy.memory);assert.deepEqual(r.actors.haigen.diary,b.actors.haigen.diary);b.actors=r.actors;}
}
assert.deepEqual(b.actors.amy.memory.filter(e=>history.some(q=>q.tag===e.tag&&q.author===e.author)),history);
assert.equal(b.actors.amy.memory.length,ai.MEMORY_LIMIT);assert.equal(b.actors.haigen.diary.length,ai.DIARY_LIMIT);
assert.ok(!b.actors.amy.memory.some(e=>e.tag==='wolfTrail'),'ordinary old danger is evicted rather than mistaken for permanent history');
assert.deepEqual(copy(b.actors.haigen.memory.find(e=>e.tag==='dadTrail')),{tag:'dadTrail',location:{...clue.anchor},at:1000,author:'haigen',source:'haigen',via:'firsthand'});
assert.equal(b.actors.haigen.diary.find(e=>e.tag==='dadTrail').writtenAt,6000);
assert.deepEqual(copy(b.actors.niko),untouched.niko);assert.deepEqual(copy(b.actors.wanderer),untouched.wanderer);assert.deepEqual(copy(b.actors.inca),untouched.inca);
assert(clock>ai.tags.dadTrail.ttl);
assert(!ai.share(b,'haigen','kev',{now:clock,tag:'dadTrail',firsthand:true,inReach:false,location:clue.anchor}));
assert(!ai.share(b,'haigen','kev',{now:clock,firsthand:true,inReach:true,location:clue.anchor}),'automatic generic exchange does not resurface an expired story clue');
assert(ai.share(b,'haigen','kev',{now:clock,tag:'dadTrail',firsthand:true,inReach:true,location:clue.anchor}));
assert.deepEqual(copy(b.actors.kev.memory[0]),{tag:'dadTrail',location:{...clue.anchor},at:1000,author:'haigen',source:'haigen',via:'conversation'});
assert(!ai.share(b,'haigen','kev',{now:clock+1000,tag:'dadTrail',firsthand:true,inReach:true,location:clue.anchor}));
assert(!ai.learnDiary(b,'haigen','brian',{now:clock,nearHome:false,home:'family-hall'}));
// The older clue can be retrieved by the same real diary mechanism. Newer
// ordinary diary facts are deliberately too stale to compete in this replay.
const later=clock+ai.tags.dryPath.ttl+1000;assert(ai.learnDiary(b,'haigen','brian',{now:later,nearHome:true,home:'family-hall'}));
assert.deepEqual(copy(b.actors.brian.memory.find(e=>e.tag==='dadTrail')),{tag:'dadTrail',location:{...clue.anchor},at:1000,author:'haigen',source:'haigen',via:'diary'});
assert(!ai.share(b,'wanderer','kev',{now:clock,tag:'trollForecourt',firsthand:true,inReach:true}),'historical route does not assert current access');
assert(!ai.share(b,'niko','kev',{now:clock,tag:'valeCrossing',firsthand:true,inReach:true}),'historic portal does not assert current access');
const fresh=ai.load(null,roster);assert.ok(Object.values(fresh.actors).every(a=>a.memory.length===0&&a.diary.length===0),'no retroactive grants');
const overfull=copy(b);overfull.actors.amy.memory.push(...Array.from({length:120},(_,i)=>({tag:'dryPath',at:clock+i,author:'amy',source:'amy',via:'firsthand',location:{x:400+i*35,y:2200}})));const cleaned=ai.load(overfull,roster);assert.ok(cleaned.actors.amy.memory.length<=ai.MEMORY_LIMIT);
console.log('PASS historical memory: 360 physical-outcome records per actor, 12 reloads; four real attributed landmarks/clues retained in 28 entries and original clue diary in 18. No stale route authority, remote share, duplicate reward, or retroactive knowledge.');
