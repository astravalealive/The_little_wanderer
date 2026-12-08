'use strict';
const assert=require('node:assert/strict');
const api=require('../family-resident-ai.js');
const roster={amy:'amy',ironside:'ironside',hrafn:'villager',littleleaf:'elf',gunn:'troll',brokk:'dwarf',haigen:'haigen',inca:'inca'};
const b=api.load(null,roster);
const pos={x:1650.49,y:1450.99};
const choose=(id,now,available,more={})=>api.decide(b,id,{now,enabled:true,available,...more});
assert.equal(api.decide(b,'ironside',{now:100,enabled:false,available:['repair']}),null);
assert.equal(api.decide(b,'ironside',{now:100,available:['repair']}),null);
assert.equal(choose('amy',0,['forge','bad','tend','repair']),'tend');
assert.equal(choose('ironside',0,['forge','tend','repair','scout']),'repair');
assert.equal(choose('gunn',0,['craft','tend','trade','bake']),'craft');
assert.equal(choose('brokk',0,['forge','craft','trade']),'forge');
assert.equal(choose('littleleaf',0,['study','tend','forge']),'tend');
assert.equal(choose('hrafn',0,['herd','fish','trade','forge']),'herd');
assert.equal(choose('inca',0,['patrol','study','craft']),'study');
assert.equal(choose('haigen',0,['fish','study','repair']),'fish');
assert.equal(choose('amy',100,['tend','repair','rest'],{night:true}),'tend','hold a decision until reevaluation');
assert.equal(choose('amy',1900,['tend','repair','rest'],{night:true}),'rest');
assert.equal(choose('amy',1950,['repair','rest','shelter'],{safe:false}),'shelter','real danger interrupts bounded re-evaluation');

const a=b.actors.amy,oldFood=a.needs.food;
assert.equal(api.advance(b,'amy',25000,{activity:'moving'}),true);
assert.ok(a.needs.food<oldFood);
assert.equal(api.advance(b,'amy',-500,{activity:'working'}),false);
a.needs.food=10;
assert.equal(choose('amy',2100,['eat','tend','rest']),'eat','urgent hunger interrupts');
assert.ok(api.record(b,'amy',{now:2120,action:'eat',outcome:'blocked',target:'hearth'}));
assert.equal(a.needs.food,10,'cannot eat fictitious food');
assert.ok(api.record(b,'amy',{now:2130,action:'eat',outcome:'done',target:'hearth',gain:41}));
assert.equal(a.needs.food,51);
assert.equal(api.record(b,'amy',{now:2140,action:'eat',outcome:'done',target:'hearth',gain:41}),false);
assert.equal(a.needs.food,51,'duplicate frame must not refill food');
assert.ok(api.record(b,'amy',{now:3400,action:'tend',outcome:'blocked',target:'woods'}));
assert.equal(choose('amy',3450,['tend','repair']),'repair','briefly reconsider blocked work');
assert.equal(choose('amy',13400,['tend','repair']),'tend','blocked work is reconsidered later');

assert.equal(choose('haigen',4000,['fish','study','repair','shelter'],{location:pos}),'fish');
assert.ok(api.record(b,'amy',{now:4000,action:'scout',outcome:'observed',tag:'danger',location:pos}));
assert.equal(api.share(b,'amy','haigen',{now:4120,tag:'danger'}),false,'conversation requires validated reach');
assert.ok(api.share(b,'amy','haigen',{now:4200,tag:'danger',inReach:true}));
assert.equal(choose('haigen',4220,['fish','study','repair','shelter'],{location:pos}),'repair','shared hazard changes the next decision');
assert.equal(choose('haigen',6200,['fish','study','repair','shelter'],{location:{x:100,y:100}}),'fish','distant hazards do not suppress local work');
assert.equal(b.actors.haigen.memory[0].source,'amy');
assert.equal(b.actors.haigen.memory[0].via,'conversation');
assert.equal(b.actors.haigen.relationships.amy,53);
assert.equal(api.share(b,'amy','haigen',{now:4300,tag:'danger',inReach:true}),false);
assert.ok(api.record(b,'amy',{now:4350,action:'repair',outcome:'observed',location:pos,tag:'ironside-in-frosthold'}));
assert.equal(a.memory.length,1,'unverified raw claims never enter memory');

const cabin={x:1495.48,y:1421.88};
assert.equal(api.writeDiary(b,'amy',{now:4450,atHome:false,home:'amy-cottage',location:cabin}),false);
assert.ok(api.writeDiary(b,'amy',{now:4450,atHome:true,home:'amy-cottage',location:cabin}));
assert.equal(api.writeDiary(b,'amy',{now:4480,atHome:true,home:'amy-cottage',location:cabin}),false,'do not rewrite the same discovery');
assert.deepEqual(api.readDiary(b,'amy',{home:'amy-cottage',nearHome:false}),[]);
assert.deepEqual(api.readDiary(b,'amy',{home:'brokk-home',nearHome:true}),[]);
const [entry]=api.readDiary(b,'amy',{nearHome:true,home:'amy-cottage'});
assert.equal(entry.author,'amy');assert.equal(entry.source,'amy');assert.equal(entry.writtenAt,4450);assert.equal(entry.via,'firsthand');
assert.match(entry.line,/danger/);
assert.deepEqual(entry.location,{x:1650,y:1451});assert.deepEqual(entry.homeLocation,{x:1495,y:1422});
entry.location.x=0;assert.equal(a.diary[0].location.x,1650,'public display gets a copy');
assert.equal(choose('inca',4500,['tend','socialize'],{location:pos}),'tend');
assert.equal(api.learnDiary(b,'amy','inca',{now:4600,nearHome:false,home:'amy-cottage'}),false);
assert.ok(api.learnDiary(b,'amy','inca',{now:4600,nearHome:true,home:'amy-cottage'}));
assert.equal(choose('inca',4610,['tend','socialize'],{location:pos}),'socialize');
assert.equal(b.actors.inca.memory[0].via,'diary');assert.equal(b.actors.inca.memory[0].source,'amy');
assert.equal(api.learnDiary(b,'amy','inca',{now:4700,nearHome:true,home:'amy-cottage'}),false);
assert.equal(api.learnDiary(b,'amy','haigen',{now:4700,nearHome:true,home:'amy-cottage'}),false,'same firsthand finding is known from conversation');
assert.equal(api.learnDiary(b,'amy','brokk',{now:4000000,nearHome:true,home:'amy-cottage'}),false,'reading an old diary does not expose stale advice as current');

const round=api.load(JSON.parse(JSON.stringify(b)),roster);
assert.deepEqual(round.actors.amy.needs,a.needs);
assert.deepEqual(round.actors.amy.diary,a.diary);
assert.deepEqual(round.actors.inca.memory,b.actors.inca.memory);
assert.equal(round.actors.haigen.relationships.amy,53);
assert.equal(round.actors.amy.decision,null,'transient choice is recalculated after load');
const bad={version:1,actors:{amy:{needs:{energy:9000,food:'12',health:-10},relationships:{ironside:300,missing:99},memory:[{tag:'unrecognized',author:'amy',at:16,source:'amy',via:'firsthand'}],diary:[{tag:'danger',author:'amy',at:100,source:'amy',via:'firsthand',writtenAt:90,home:'amy-cottage',homeLocation:pos}]},nonsense:{}}};
const clean=api.load(bad,{...roster,constructor:'amy','bad&':'amy'});
assert.deepEqual(clean.actors.amy.needs,{health:0,energy:100,food:82});
assert.equal(clean.actors.amy.relationships.ironside,100);
assert.equal(clean.actors.amy.relationships.missing,undefined);
assert.deepEqual(clean.actors.amy.memory,[]);assert.deepEqual(clean.actors.amy.diary,[]);
assert.equal(clean.actors.nonsense,undefined);assert.equal(clean.actors.constructor,undefined);

const many=api.load(null,roster);
for(let i=0;i<45;i++){
 const loc={x:100+50*i,y:120},now=6000*i;
 assert.ok(api.record(many,'amy',{now,action:'scout',outcome:'observed',tag:'dryPath',location:loc}));
 assert.ok(api.writeDiary(many,'amy',{now,atHome:true,home:'amy-cottage',location:cabin}));
}
assert.equal(many.actors.amy.memory.length,api.MEMORY_LIMIT);
assert.equal(many.actors.amy.diary.length,api.DIARY_LIMIT);
assert.deepEqual(api.load(JSON.parse(JSON.stringify(many)),roster).actors.amy.diary,many.actors.amy.diary);
console.log('PASS resident AI: bounded decisions, story gate, physical outcomes, persistent attributable learning and reachable diary memory.');

// The same starting personality develops distinct preferences from its actual experiences.
const growth=api.load(null,{amy:'amy',other:'amy'});
for(let i=0;i<14;i++) {
  const now=20000+i*12000;
  assert.ok(api.record(growth,'amy',{now,action:'study',outcome:'done',target:'woodland'}));
  assert.ok(api.record(growth,'other',{now,action:'study',outcome:'blocked',target:'woodland'}));
}
const evolved=api.load(JSON.parse(JSON.stringify(growth)),{amy:'amy',other:'amy'});
const opts={now:250000,enabled:true,available:['tend','study']};
assert.equal(api.decide(evolved,'amy',opts),'study');
assert.equal(api.decide(evolved,'other',opts),'tend');
assert.equal(evolved.actors.amy.experience.study.success,14);
assert.equal(evolved.actors.other.experience.study.blocked,14);
assert.equal(api.decide(evolved,'amy',{...opts,available:['study','shelter'],safe:false}),'shelter');
console.log('PASS distinct learned preferences emerge from real outcomes and survive reload; danger still interrupts.');
