'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const GP=require('../grandparents.js');
const code=fs.readFileSync(require('node:path').join(__dirname,'../haigen-engine-v588.js'),'utf8');
const start=code.indexOf('const kevLocalLamp='),end=code.indexOf('const grandHost=',start);
assert.ok(start>=0&&end>start);
function setup(phase){
 const cottage={x:1500,y:1500},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const posts=[{kind:'trailLantern',x:1600,y:1650,lit:false},{kind:'trailLantern',x:1700,y:1650,lit:false}];
 const state={daytime:phase,campClearingDone:true,structures:posts,wood:15,twigs:4,stone:5};
 let unsafe=false,steps=0,saves=0,asked=0,momWalk=0,momCooking=false,momAway=false,selfCover=false,noticed=0;
 const cues=[];
 const ctx=vm.createContext({state,cottage,dist,soundEffect:(kind,post)=>cues.push([kind,post.x,post.y,post.lit]),objects:[],hearthPostSpots:[],campDistance:(x,y)=>dist(cottage,{x,y}),
  grandHomeObject:()=>null,grandStand:()=>true,campDanger:()=>unsafe,save:()=>saves++});
 vm.runInContext(code.slice(start,end)+';globalThis.lampWindow=kevLampRound;',ctx);
 const book=GP.load({version:1,chair:true,actors:{kev:{x:1580,y:1665,food:84,energy:84}}});
 const bed={x:1300,y:1665},sites={kev:{x:1580,y:1665},nanny:{x:1450,y:1750},kevSeat:{x:1575,y:1700}};
 const host={enabled:()=>true,sites:()=>sites,stand:()=>true,night:()=>state.daytime>=90,
  child:()=>null,warm:()=>true,safe:()=>!unsafe,food:()=>0,canFire:()=>false,canCook:()=>momCooking,canBuild:()=>false,
  indoorSleep:id=>id==='kev'?bed:null,eveningHearth:id=>id==='kev'&&state.daytime<119?{seat:sites.kevSeat,day:0,drink:true}:null,
  grounds:ctx.kevGroundJob,doGrounds:ctx.kevDoGroundJob,groundDusk:()=>ctx.lampWindow(state.daytime),
  groundSelfCover:()=>selfCover,groundCoverNoticed:()=>noticed++,
  groundBeforeBed:()=>state.daytime>=72&&state.daytime<119,
  step:(a,g,dt)=>{steps++;const d=dist(a,g);const n=d?Math.min(d,dt*.11)/d:0;if(a===book.actors.nanny&&g.kevRound)momWalk+=d*n;return {x:a.x+(g.x-a.x)*n,y:a.y+(g.y-a.y)*n}},
  save:()=>saves++,groundCoverAsked:()=>asked++,shoreOuting:id=>id==='nanny'&&momAway};
 const routine=GP.create(book,host);
 return {posts,routine,ctx,book,bed,state,cues,run:(from,to)=>{for(let now=from;now<=to;now+=50)routine.tick(50,now)},unsafe:v=>{unsafe=v;},cooking:v=>{momCooking=v},away:v=>{momAway=v},notice:v=>{selfCover=v;},stats:()=>({steps,saves,asked,momWalk,noticed})};
}
const late=setup(109);
late.routine.runtime.kev.task={kind:'sleep',goal:late.bed};
late.routine.runtime.kev.pose='walk';
late.run(0,9000);
assert.ok(late.stats().steps>8,'walks to the posts instead of lighting them from home');
assert.ok(late.posts.every(p=>p.lit&&p.kevLitUntil===173),'both old anonymous posts get lit after the old cutoff');
assert.equal(late.state.wood,15,'ordinary lighting does not invent or charge repairs');
assert.equal(late.posts[0].kevBurns,1);
assert.deepEqual(late.cues,late.posts.map(p=>['torchlight',p.x,p.y,true]),'each successful real torch lighting emits exactly one cue');
late.state.daytime=173;
late.ctx.kevTorchWear();
assert.ok(late.posts.every(p=>!p.lit),'posts still go out at dawn');
const protectedSleep=setup(110);
Object.assign(protectedSleep.book.actors.kev,protectedSleep.bed);
protectedSleep.routine.runtime.kev.task={kind:'sleep',goal:protectedSleep.bed};
protectedSleep.routine.runtime.kev.pose='rest';
protectedSleep.run(0,3000);
assert.deepEqual([protectedSleep.book.actors.kev.x,protectedSleep.book.actors.kev.y],[protectedSleep.bed.x,protectedSleep.bed.y]);
assert.ok(protectedSleep.posts.every(p=>!p.lit),'does not wake Kev from bed');
assert.equal(protectedSleep.cues.length,0,'sleeping Kev emits no false torch cue');
const blocked=setup(110);blocked.unsafe(true);blocked.run(0,3000);
assert.ok(blocked.posts.every(p=>!p.lit),'danger takes precedence');
assert.equal(blocked.cues.length,0,'danger abort emits no false torch cue');
const tooLate=setup(149);tooLate.run(0,3000);
assert.ok(tooLate.posts.every(p=>!p.lit),'does not start a late-night round');
const distant=setup(109);const trail={kind:'trailLantern',x:2700,y:1850,lit:false};distant.state.structures.push(trail);distant.run(0,4000);
assert.equal(trail.lit,false,'does not alter remote player lights');
console.log('Kev: missed dusk recovery, two independent posts, safe walking, sleep, danger, late cutoff and dawn passed.');

const covered=setup(109);
covered.book.actors.kev.food=35;
covered.run(0,4500);
assert.ok(covered.posts.every(p=>p.lit&&p.kevLitUntil===173&&p.kevBurns===1),'one volunteer visits both dark posts once');
assert.ok(covered.stats().momWalk>130,'Mam really walks to the posts');
assert.equal(covered.stats().asked,1,'one in-world handoff per evening');
assert.ok(covered.book.actors.kev.memories.some(t=>t.includes('asked Big Nanny')));
assert.equal(covered.state.wood,15,'routine lighting does not charge for help');

const cooking=setup(109);
cooking.book.actors.kev.food=35;
cooking.cooking(true);
cooking.run(0,850);
assert.equal(cooking.stats().asked,0,'cooking is not preempted');
assert.ok(cooking.posts.every(p=>!p.lit));
const interrupted=setup(109);
interrupted.book.actors.kev.food=35;
interrupted.run(0,300);
assert.equal(interrupted.routine.runtime.nanny.task?.cover,true,'one post is held while Mam approaches');
interrupted.cooking(true);
interrupted.book.actors.kev.food=83;
interrupted.run(350,400);
assert.equal(interrupted.routine.runtime.nanny.task?.cover,undefined,'cooking reopens the remaining job');
interrupted.run(450,9000);
assert.ok(interrupted.posts.every(p=>p.lit&&p.kevBurns===1),'Kev completes the single reopened round');

const travels=setup(109);
travels.book.actors.kev.food=35;
travels.run(0,300);
assert.equal(travels.routine.runtime.nanny.task?.cover,true);
travels.away(true);
travels.book.actors.kev.food=83;
travels.run(350,400);
assert.equal(travels.routine.runtime.nanny.task?.cover,undefined,'an outgoing trip releases the claim');
travels.run(450,9000);
assert.ok(travels.posts.every(p=>p.lit&&p.kevBurns===1));

const repairs=setup(109);
repairs.book.actors.kev.food=35;
Object.assign(repairs.posts[0],{damaged:true,kevPost:true,kevBurns:6});
repairs.run(0,9000);
assert.ok(repairs.posts.every(p=>p.lit&&p.kevBurns===1));
assert.equal(repairs.posts[0].damaged,false);
assert.equal(repairs.state.wood,14);assert.equal(repairs.state.twigs,3);
console.log('Torch cover: one walking volunteer, one request, meal/travel preemption, Kev reclaim and genuine repairs passed.');

const unasked=setup(123);
unasked.notice(true);
Object.assign(unasked.book.actors.kev,unasked.bed);
Object.assign(unasked.routine.runtime.kev,{task:{kind:'sleep',goal:unasked.bed},pose:'rest'});
unasked.run(0,7000);
assert.ok(unasked.posts.every(p=>p.lit&&p.kevBurns===1));
assert.equal(unasked.stats().noticed,1);
assert.equal(unasked.stats().asked,0,'an asleep Kev cannot appoint anyone');
assert.ok(unasked.stats().momWalk>100);
assert.deepEqual([unasked.book.actors.kev.x,unasked.book.actors.kev.y],[unasked.bed.x,unasked.bed.y]);
assert.ok(!unasked.book.actors.kev.memories.some(t=>t.includes('asked Big Nanny')),'no invented request');
console.log('Mam notices on her own after bedtime and the sleeping Kev stays put.');

// Manual retirement of exactly one named Kev site does not change the
// autonomous planner or his existing torch rounds at other sites.
const retired=setup(44),rs=retired.state,rc=retired.ctx;
rs.structures.length=0;
rc.placementAllowed=()=>true;
rc.kevHearthPostObscures=()=>false;
const first=rc.kevGroundJob(retired.book.actors.kev,0);
assert.equal(first.kind,'place');assert.equal(first.p.id,'kev-camp-post-0');
assert.match(rc.kevDoGroundJob(first.p,first,100),/put up/);
const installed=rs.structures[0],stock=[rs.wood,rs.stone,rs.twigs];
const player={kind:'trailLantern',id:'handmade',x:0,y:0};
rs.structures.push(player);
assert.equal(rc.retireKevTorch(player),false);
assert.equal(rc.retireKevTorch(installed),true);
assert.equal(rc.retireKevTorch(installed),false);
assert.deepEqual(Array.from(rs.kevRetiredTorchSites),['kev-camp-post-0']);
assert.equal(rc.kevDoGroundJob(first.p,first,13000),'','an in-flight construction cannot replace the removed slot');
assert.deepEqual([rs.wood,rs.stone,rs.twigs],stock);
assert.equal(rs.structures[0],player);
const next=rc.kevGroundJob(retired.book.actors.kev,18000);
assert.equal(next.kind,'place');assert.equal(next.p.id,'kev-camp-post-1','Kev can still choose independent work');
console.log('Manual torch removal is exact and persistent; Kev can still place at other sites.');
