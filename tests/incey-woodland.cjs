'use strict';
const assert=require('node:assert/strict');
const API=require('../incey-woodland.js');
function sim(patch={}){
 const s={day:10,rain:false,ride:false,random:.72,sites:[],websites:[],birds:[],events:[],saves:0,...patch};
 const home={x:0,y:0};
 const host={
  home:()=>home,dry:p=>p.x>=-450&&p.x<=450&&p.y>=-450&&p.y<=450&&(!s.dry||s.dry(p)),
  raining:()=>s.rain,riding:()=>s.ride,day:()=>s.day,climbingSites:()=>s.sites,webSites:()=>s.websites,
  random:()=>s.random,birds:()=>s.birds,birdId:b=>b.id,availableBird:b=>!b.other,
  save(){s.saves++;},onEvent(kind,p){s.events.push([kind,{...p}]);},
  mamAvailable:()=>s.available!==false,mamStep(m,t,dt){const d=Math.hypot(t.x-m.x,t.y-m.y),k=Math.min(d,dt*.08)/d;return {x:m.x+(t.x-m.x)*k,y:m.y+(t.y-m.y)*k};}
 };
 let api=API.create(s.saved,host);
 const loop=(ticks=1,fn)=>{for(let i=0;i<ticks;i++){api.tick(50);fn?.(api.pose());}};
 return {s,host,loop,get api(){return api;},reload(){api=API.create(JSON.parse(JSON.stringify(api.record)),host);}};
}

{
 const world=sim({dry:p=>p.x<84||p.y>66});
 let moved=false;
 world.loop(3500,p=>{
  assert.ok(world.host.dry(p),'no forbidden ground touched');
  assert.ok(Math.hypot(p.x,p.y)<=417,'roaming stays in the home biome');
  if(Math.hypot(p.x,p.y)>20)moved=true;
 });
 assert.ok(moved,'ordinary roam is not frozen at the hide');
 world.s.rain=true;
 world.loop(340,p=>assert.ok(['return','shelter','hide'].includes(p.mode),'no rain foraging'));
 assert.equal(world.api.pose().mode,'hide');
 assert.ok(Math.hypot(world.api.pose().x,world.api.pose().y)<.8);
 world.s.ride=true;world.loop(3);assert.equal(world.api.pose(),null);
 world.s.ride=false;world.s.rain=false;world.api.tuck({x:31,y:19});world.loop(1);
 assert.deepEqual([world.api.pose().x,world.api.pose().y],[31,19]);
 console.log('dry roaming, obstacle exclusion, rain shelter and same-spider ride handback');
}
{
 const world=sim({random:.1,sites:[{id:'log-1',x:87,y:0,rise:51}]});
 for(let i=0;i<120&&!world.api.pose()?.rise;i++)world.loop();
 let p=world.api.pose();
 assert.ok(p.rise>0&&Math.abs(p.x-87)<1&&world.host.dry(p));
 world.loop(10);p=world.api.pose();assert.ok(p.rise>30);
 const dryHeight=p.rise;world.s.rain=true;world.loop(3);
 assert.ok(world.api.pose().rise<dryHeight&&world.api.pose().mode==='descend');
 world.loop(230);assert.equal(world.api.pose().mode,'hide');assert.equal(world.api.pose().rise,0);
 world.s.rain=false;
 for(let i=0;i<150&&!world.api.pose()?.rise;i++)world.loop();
 assert.ok(world.api.pose().rise>0);world.s.sites=[];world.loop(5);
 assert.equal(world.api.pose().rise,0);assert.ok(world.host.dry(world.api.pose()));
 console.log('approved climb ascends in place, descends in rain and clears a stale surface');
}
{
 const sites=Array.from({length:7},(_,i)=>({id:'tree-'+i,x:45+i*47,y:0,webRise:12}));
 const world=sim({random:.34,websites:sites});
 for(let i=0;i<9;i++){
  world.s.day=10+i;
  world.loop(320);
 }
 assert.equal(world.api.record.webs.length,API.MAX_WEBS);
 assert.equal(new Set(world.api.record.webs.map(w=>Math.floor(w.made))).size,API.MAX_WEBS);
 assert.equal(world.api.webs().length,5);world.reload();assert.equal(world.api.webs().length,5);
 const mam={x:-60,y:0},seen=[];
 world.s.available=false;
 for(let i=0;i<80;i++)assert.equal(world.api.tickSweep(50,mam,{}),null);
 assert.equal(world.api.webs().length,5);
 world.s.available=true;
 for(let i=0;i<480;i++){
  const v=world.api.tickSweep(50,mam,{});
  if(v){seen.push(v.mode);if(v.next){assert.ok(Math.hypot(v.next.x-mam.x,v.next.y-mam.y)<=4.001);Object.assign(mam,v.next);}}
 }
 assert.deepEqual(new Set(seen),new Set(['walk','sweep']));
 assert.equal(world.api.webs().length,1);assert.equal(world.s.events.filter(([k])=>k==='sweep').length,4);
 world.reload();assert.equal(world.api.webs().length,1);
 const stale=world.api.record.webs[0].id;world.s.websites=sites.filter(s=>s.id!==stale);world.loop(120);
 assert.ok(!world.api.webs().some(w=>w.id===stale));assert.ok(!world.api.record.webs.some(w=>w.id===stale));
 console.log('serial web caps, daily budget, durable physical cleanup and stale-site prune');
}
{
 const flock=Array.from({length:12},(_,i)=>({id:'bird:'+i,x:i===0?12:45+i*12,y:0,flock:i<3?0:1+Math.floor(i/3),birdReady:true,pecking:i===0,air:0}));
 const world=sim({random:.09,birds:flock});
 world.loop(15);
 assert.deepEqual(world.s.events.map(e=>e[0]),['eat']);assert.ok(world.api.birdAbsent(flock[0]));
 assert.equal(flock.filter(b=>!world.api.birdAbsent(b)).length,11);
 assert.equal(flock.filter(b=>b.flock===0&&!world.api.birdAbsent(b)).length,2);
 world.reload();assert.ok(world.api.birdAbsent(flock[0]));
 world.s.day=11;assert.equal(world.api.birdAbsent(flock[0]),false);
 world.loop(100);assert.equal(world.s.events.filter(([k])=>k==='eat').length,1);
 const flight=sim({random:.09,birds:flock.map(b=>({...b,air:.4}))});flight.loop(30);assert.equal(flight.api.record.catch,null);
 const sparse=sim({random:.09,birds:flock.slice(0,9)});sparse.loop(30);assert.equal(sparse.api.record.catch,null);
 const remote=sim({random:.09,birds:flock.map((b,i)=>({...b,x:i===0?12:600+i*20}))});remote.loop(30);assert.equal(remote.api.record.catch,null);
 const rare=sim({random:.09,birds:flock.map((b,i)=>({...b,flock:i===0?12:1}))});rare.loop(30);assert.equal(rare.api.record.catch,null);
 console.log('eligible songbird catch is visible, persistent, bounded and excludes flight/small flocks');
}

{
 const world=sim({rain:true,dry:p=>!(p.x>=60&&p.x<=100&&Math.abs(p.y)<=110)});
 world.loop();world.api.tuck({x:120,y:0});let last=world.api.pose(),away=false,walked=0;
 for(let i=0;i<1000&&world.api.pose().mode!=='hide';i++)world.loop(1,q=>{const step=Math.hypot(q.x-last.x,q.y-last.y);assert.ok(step<=2.151&&world.host.dry(q));walked+=step;away||=Math.hypot(q.x,q.y)>125;assert.ok(Math.hypot(q.x,q.y)<=415);last=q;});
 assert.equal(world.api.pose().mode,'hide');assert.ok(Math.hypot(last.x,last.y)<=.81&&away&&walked>120);assert.equal(world.s.saves,0);
 // A completely disconnected pocket must not teleport or burn through
 // unbounded samples; changing weather/ride clears the transient search.
 let checks=0;const trapped=sim({rain:true,dry:p=>{checks++;return p.x<20||p.x>=100&&p.x<=140&&Math.abs(p.y)<=20;}});
 trapped.loop();trapped.api.tuck({x:120,y:0});let maxChecks=0;for(let i=0;i<500;i++){checks=0;trapped.loop();maxChecks=Math.max(maxChecks,checks);assert.deepEqual([trapped.api.pose().x,trapped.api.pose().y],[120,0]);}
 assert.equal(trapped.api.pose().mode,'shelter');assert.ok(maxChecks<400);assert.equal(trapped.s.saves,0);
 trapped.s.ride=true;trapped.loop();assert.equal(trapped.api.pose(),null);trapped.s.ride=false;trapped.s.rain=false;trapped.api.tuck({x:120,y:0});trapped.loop();assert.ok(trapped.host.dry(trapped.api.pose()));
 console.log('physical rain detour can move away first; disconnected search is bounded, no teleport or save churn.');
}
