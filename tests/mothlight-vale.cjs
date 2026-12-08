'use strict';
const assert=require('node:assert/strict');
const api=require('../mothlight-vale.js');
const dry=()=>true,p={x:500,y:500},n={x:500,y:540},proof={nearStone:true,authoredStoneLesson:true};
const s=api.blank();
assert.equal(api.request('fox',p,n),null);
assert.equal(api.request('inca',p,{x:600,y:600}),null);
const invite=api.request('inca',p,n);
assert.equal(api.advanceInvitation(invite,100,{actor:p,niko:n,walkable:(x,y)=>!(x>580)}),'following');
assert.equal(api.advanceInvitation(invite,100,{actor:p,niko:{x:500,y:800},walkable:dry}),'following');
const frame={actor:p,niko:n,walkable:dry};
assert.equal(api.advanceInvitation(invite,100,frame),'casting');
assert.equal(api.open(s,invite),false);
for(let i=0;i<3;i++)assert.equal(api.advanceInvitation(invite,200,frame),'casting');
assert.equal(api.advanceInvitation(invite,200,frame),'open');
assert.equal(api.open(s,invite),true);
assert.equal(api.enter(s,'inca',{x:900,y:600},dry),false);
assert.equal(api.enter(s,'inca',p,()=>false),false);
assert.equal(api.enter(s,'inca',p,dry),true);
assert.equal(api.advance(s,3000).length,0);
assert.equal(s.projects.length,0);
assert.equal(api.noteStudy(s,'inca','yggdrasil',{nearStone:false,authoredStoneLesson:true}),false);
assert.equal(api.noteStudy(s,'inca','yggdrasil',{nearStone:true,authoredStoneLesson:false}),false);
assert.equal(api.noteStudy(s,'inca','steam-engine',proof),false);
assert.equal(api.noteStudy(s,'inca','yggdrasil',proof),true);
assert.equal(api.noteStudy(s,'inca','yggdrasil',proof),false);
assert.equal(api.noteStudy(s,'haigen','ships',proof),true);
assert.equal(api.noteStudy(s,'haigen','wood',proof),true);
assert.equal(api.enter(s,'haigen',p,dry),true);
const budget=api.load(s);
api.advance(s,1e14,{manual:'inca'});
api.advance(budget,3000,{manual:'inca'});
assert.deepEqual(s,budget,'huge elapsed time receives a six-tick cap');
assert.equal(s.projects.length,1);
assert.equal(s.projects[0].owner,'haigen');
assert.ok(s.projects[0].used.wood<6,'worker must travel to Niko before receiving material');
const loaded=api.load(JSON.parse(JSON.stringify(s)));
assert.deepEqual(loaded.projects,s.projects,'paid progress restores exactly');
assert.deepEqual(loaded.arrivals,s.arrivals);
const results=[];
for(let i=0;i<85;i++)results.push(...api.advance(loaded,3000));
const core=['clinker','longhouse','worldtree'];
assert.deepEqual(results.map(e=>e.id).filter(id=>core.includes(id)).sort(),core,'original plans still complete');
assert.ok(results.some(e=>e.id==='jetty'),'Haigen can choose a water build');
assert.ok(results.some(e=>e.who==='inca'&&e.id==='garden'),'Inca has distinct preferred work');
assert.ok(!api.canBuild(loaded,'longhouse',3,9),'entry protected');
assert.ok(!api.canBuild(loaded,'clinker',4,3),'boat only at bank');
assert.ok(!api.canBuild(loaded,'worldtree',loaded.projects[0].x,loaded.projects[0].y));
assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>api.move(loaded,'inca',x,y)));
assert.equal(api.move(loaded,'inca',4,0),false);
assert.equal(api.exit(loaded,'inca',()=>false),null);
assert.deepEqual(api.exit(loaded,'inca',(x,y)=>x===700&&y===700,{x:700,y:700}),{x:700,y:700});
assert.deepEqual(api.exit(loaded,'haigen',dry,p),p);
assert.equal(api.exit(loaded,'haigen',dry,p),null);
assert.equal(api.advance(loaded,3000).length,0,'completed projects cannot pay again');
const junk=structuredClone(s);
junk.portal.anchor.x=Infinity;
junk.projects=Array(5000).fill({id:'unknown'});
junk.knowledge.inca=['made up','__proto__','wood'];
assert.equal(api.load(junk).portal,null);
assert.deepEqual(api.load(junk).knowledge.inca,['wood']);
const dishonest=structuredClone(loaded);
dishonest.projects[0].used.wood=2;
dishonest.projects[0].phase='complete';
dishonest.projects[0].work=999;
dishonest.projects.push({id:'clinker',owner:'inca',x:17,y:11,phase:'complete'});
const restored=api.load(dishonest);
assert.equal(restored.projects[0].phase,'gathering');
assert.equal(restored.projects[0].work,0);
assert.equal(restored.projects.length,loaded.projects.length);
const cancelled=api.request('inca',p,n);
api.advanceInvitation(cancelled,20,frame);
assert.equal(api.advanceInvitation(cancelled,200,{actor:{x:950,y:500},nico:n,walkable:dry}),'cancelled');
assert.equal(api.open(api.blank(),cancelled),false);
assert.equal(api.load({version:999}).version,api.VERSION);
for(const who of ['haigen','inca'])for(const topic of ['wood','ships','yggdrasil'])api.noteStudy(loaded,who,topic,proof);
for(let i=0;i<400;i++)api.advance(loaded,3000);
assert.equal(loaded.projects.length,20,'both characters can complete each of the ten plans');
assert.ok(loaded.projects.every(p=>p.phase==='complete'),'each site remains accessible');
assert.deepEqual(api.load(loaded).projects,loaded.projects);
console.log('PASS Niko sandbox: actual clearing/cast gates, verified lessons, bounded economy, independent projects, save tamper repair, collision, interrupted cast and safe exit.');

// Canonical Vale: preserve the old measures while widening terrain in every meaningful direction.
assert.ok(api.WIDTH*api.HEIGHT>=4*26*18,'the new map is more than four times the old area');
let lakeTiles=0;
for(let y=1;y<api.HEIGHT-1;y++)for(let x=1;x<api.WIDTH-1;x++)if(api.landscape(x,y)==='water')lakeTiles++;
assert.ok(lakeTiles>=440,'the lake is substantial, not a decorative strip');
for(let y=1;y<17;y++)for(let x=1;x<25;x++)
 assert.equal(api.landscape(x,y),x>=22?'water':x>=18?'bank':'meadow','old terrain coordinates stay compatible');
const blank=api.blank(), farShore={x:55,y:23};
let hike={...api.ENTRY};
for(let i=0;i<160&&!(hike.x===farShore.x&&hike.y===farShore.y);i++){
 const next=api.nextStep(blank,hike,farShore);
 assert.ok(next&&api.walkable(blank,next.x,next.y),'the far shore is reachable on foot without walking on open water');
 assert.equal(Math.abs(next.x-hike.x)+Math.abs(next.y-hike.y),1);
 hike=next;
}
assert.deepEqual(hike,farShore);
assert.equal(api.nextStep(blank,api.ENTRY,{x:30,y:12}),null,'walking AI cannot cross the open lake');
assert.ok(api.nextStep(blank,api.ENTRY,api.HEARTH),'the self-care spot remains dry and reachable');

const v=api.blank();
assert.ok(api.open(v,{stage:'open',anchor:p}));
assert.ok(api.enter(v,'haigen',p,dry));
for(const topic of ['wood','ships','yggdrasil'])assert.ok(api.noteStudy(v,'haigen',topic,proof));
assert.equal(api.supply(v,'haigen','wood',5),0,'material exchange must occur at Niko');
assert.equal(api.chooseProject(v,'haigen','jetty',{x:5,y:3}),false,'a water plan cannot be built on a lawn');
assert.ok(api.chooseProject(v,'haigen','jetty',{x:21,y:6}));
const jetty=v.projects[0];
assert.ok(api.chooseProject(v,'haigen','kiln',{x:26,y:31}),'a hand-picked plot can be in previously unavailable land');
const kiln=v.projects[1];
assert.ok(api.chooseProject(v,'haigen','jetty'),'Haigen can resume an existing idea');
assert.deepEqual(v.intent.haigen,{mode:'focused',project:'jetty'});
assert.equal(api.move(v,'haigen',1,0),true,'manual steering remains possible in focus mode');
v.positions.haigen={...api.NIKO};
for(const k of api.MATERIALS)assert.equal(api.supply(v,'haigen',k,16),16,'Niko can provide every supported building material');
assert.equal(api.supply(v,'haigen','wood',1000000),104);
assert.equal(api.supply(v,'haigen','wood',2),0,'stock is bounded, magic refills consumed material on request');
assert.equal(api.supply(v,'haigen','steel',5),0,'materials outside the Nordic palette are rejected');
assert.equal(api.supply(v,'haigen','wood',-2),0);
assert.equal(v.stock.inca.wood,0,'magical supplies belong to the requesting character');
for(let i=0;i<4;i++)api.advance(v,3000,{active:'haigen'});
assert.ok(jetty.work>0||jetty.used.wood>0,'focused project progresses');
assert.equal(kiln.used.clay,0,'a second project can wait');
const resumed=api.load(JSON.parse(JSON.stringify(v)));
assert.deepEqual(resumed.intent.haigen,{mode:'focused',project:'jetty'});
assert.deepEqual(resumed.stock.haigen,v.stock.haigen);
assert.deepEqual(resumed.projects,v.projects);
assert.equal(api.walkable(resumed,22,6),false,'an unfinished jetty is not yet a deck');
for(let i=0;i<85;i++)api.advance(resumed,3000,{active:'haigen'});
assert.equal(resumed.projects[0].phase,'complete');
assert.equal(resumed.projects[1].work,0,'focused mode does not auto-start the next project');
assert.deepEqual(resumed.intent.haigen,{mode:'paused',project:null});
assert.equal(api.walkable(resumed,22,6),true,'a completed jetty is genuinely walkable over water');
assert.equal(api.landscape(22,6),'water','the jetty does not repaint physical water as land');
assert.ok(api.nextStep(resumed,api.ENTRY,{x:25,y:6}),'the deck has a real walkable connection to shore');
assert.ok(api.setFree(resumed,'haigen'));
for(let i=0;i<70&&resumed.projects[1].phase!=='complete';i++)api.advance(resumed,3000,{active:'haigen'});
assert.equal(resumed.projects[1].phase,'complete','Haigen freely continues once focus is released');
assert.ok(resumed.projects[1].used.clay===api.catalog.kiln.cost.clay);
assert.ok(api.setFree(resumed,'haigen',false));
const paused=structuredClone(resumed.projects);
api.advance(resumed,3000,{active:'haigen'});
assert.deepEqual(resumed.projects,paused,'Haigen can choose not to work');

const old={version:1,portal:{open:true,anchor:p},arrivals:{haigen:p,inca:null},
 settlers:{haigen:true,inca:true},positions:{haigen:{x:13,y:10},inca:{x:8,y:11}},
 knowledge:{haigen:['ships'],inca:['yggdrasil']},
 projects:[
  {id:'clinker',owner:'haigen',x:18,y:6,used:{wood:6,stone:0,fibre:3},work:12,phase:'complete'},
  {id:'worldtree',owner:'inca',x:12,y:6,used:{wood:2,stone:3,fibre:2},work:0,phase:'gathering'}
 ]};
const migrated=api.load(old);
assert.deepEqual(migrated.projects,old.projects,'version 1 blueprints, footprints, and invested materials survive unchanged');
assert.deepEqual(migrated.positions,old.positions);
assert.deepEqual(migrated.arrivals,old.arrivals);
assert.equal(api.walkable(migrated,18,6),false,'the old boat remains a solid project');
assert.equal(api.exit(migrated,'haigen',()=>false),null,'the far side must be validated before removal of the return anchor');
assert.deepEqual(api.exit(migrated,'haigen',dry),p,'legacy trips can still return to their saved dry entrance');
console.log('PASS expanded Vale: legacy footprint/anchor compatibility, connected large lake, independent plans and focus, full material palette, real jetty traversal, and safe return.');

// Future records before genuine projects must not evict playable legacy work.
// Archived plans are inert, retain recipe terms exactly, and round-trip unchanged.
const unsupported={id:'future-pier',recipeVersion:2,owner:'haigen',x:3,y:9,
 phase:'complete',work:8,used:{iron:3,bronze:7},terms:{footprint:[3,2]}};
const crowded=structuredClone(resumed);
const realProjects=structuredClone(crowded.projects);
crowded.projects.unshift(...Array.from({length:23},(_,idx)=>({...unsupported,id:'future-pier-'+idx})));
crowded.projects.push({...realProjects[0],recipeVersion:2});
const repaired=api.load(crowded);
assert.deepEqual(repaired.projects,realProjects);
assert.equal(repaired.archivedProjects.length,24);
assert.deepEqual(repaired.archivedProjects.at(-1),crowded.projects.at(-1));
assert.equal(api.walkable(repaired,api.ENTRY.x,api.ENTRY.y),true);
assert.equal(repaired.saveProtected,undefined);
assert.deepEqual(api.load(JSON.parse(JSON.stringify(repaired))).archivedProjects,repaired.archivedProjects);
assert.deepEqual(api.exit(repaired,'haigen',dry,p),p);
const overflow=structuredClone(crowded);
overflow.projects.push(...Array.from({length:160},()=>structuredClone(unsupported)));
assert.equal(api.load(overflow).saveProtected,true);
assert.equal(api.load({...crowded,version:2}).saveProtected,true);
assert.equal(api.load({...crowded,archivedProjects:[{...unsupported,terms:'x'.repeat(66000)}]}).saveProtected,true);
console.log('PASS Vale save retention: playable legacy projects, inert opaque records, exact repeat reload, safe arch, over-cap original protection.');

// The Vale mentor follows an independent builder and conjures only the unpaid materials.
for(const [who,topic,plan] of [['haigen','ships','clinker'],['inca','yggdrasil','worldtree']]){
 let v=api.blank();
 assert.ok(api.open(v,{stage:'open',anchor:p}));
 assert.ok(api.enter(v,who,p,dry));
 assert.ok(api.noteStudy(v,who,topic,proof));
 let casts=[],stepCount=0,finished=[];
 const tick=()=>{
  const before=v.mage, stock={...v.stock[who]};
  finished.push(...api.advance(v,500,{active:who,mentor:true}));
  const stride=Math.abs(v.mage.x-before.x)+Math.abs(v.mage.y-before.y);
  assert.ok(stride<=1,'no mentor teleport between movement ticks');
  assert.ok(api.walkable(v,v.mage.x,v.mage.y));
  stepCount+=stride;
  for(const k of api.MATERIALS)if(v.stock[who][k]>stock[k]){
   assert.ok(Math.hypot(v.mage.x-v.positions[who].x,v.mage.y-v.positions[who].y)<=1.45);
   casts.push([k,v.stock[who][k]-stock[k]]);
  }
 };
 tick();assert.equal(v.projects[0].id,plan);assert.equal(casts.length,0);
 for(let i=0;i<175&&!v.projects[0].used.wood;i++)tick();
 assert.ok(stepCount>5&&casts.length===1);
 assert.ok(api.setFocus(v,who,true));
 const saved=JSON.parse(JSON.stringify(v));
 v=api.load(saved);
 assert.deepEqual(v.intent[who],saved.intent[who]);
 assert.deepEqual(v.mage,saved.mage);
 for(let i=0;i<175&&finished.length===0;i++)tick();
 assert.equal(finished[0]?.id,plan);
 assert.deepEqual(Object.fromEntries(casts),Object.fromEntries(Object.entries(api.catalog[plan].cost).filter(([,n])=>n>0)));
 assert.equal(v.intent[who].mode,'paused');
 assert.equal(v.projects.length,1);
 assert.deepEqual(api.exit(v,who,dry,p),p);
}
console.log('PASS actual Niko following, adjacent deficit handoffs, focus and safe return for either builder.');
