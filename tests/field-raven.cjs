'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../haigen-engine-v588.js'),'utf8');
const first=source.indexOf('// Field notes are separate'),last=source.indexOf('function drawRavenPerch(){',first);
assert.ok(first>0&&last>first);
function make(saved){
 const c=vm.createContext({
  state:{x:2019,y:1715,autonomy:false,fieldRavenNotes:saved},
  incaActor:{x:2460,y:1680,ready:true},ravenPerch:{x:2019,y:1663},
  ravenArt:{atlas:{},raven_perch:{width:220,height:260}},controlledSibling:'haigen',
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),walkingLakeLevel:()=>1.4,islandDepth:()=>400,autoStand:()=>true,
  campDanger:()=>false,incaLand:()=>true,chartIndoors:()=>false,sharedRaftActorRide:()=>null,siblingAway:()=>false,
  cameraDetached:false,dunesFerryTrip:null,nikoVisit:null,alfheimVisit:null,alfheimStumpVisit:null,emberRoom:null,duneBasinVisit:null,homeInside:false,mountainInside:false,trollStumpInside:false,
  frostholdRoom:false,workshopInside:false,campDoorRoom:null,collapseRemaining:0,incaVisit:null,
  notice:[],memories:[],writes:0,notify:s=>c.notice.push(s),save:()=>c.writes++,
  mindWrite:s=>c.memories.push(s),incaRemember:(_m,s)=>c.memories.push(s),incaMind:()=>({}),
  headSeatSession:null,dinnerRoute:{},incaOutingBusy:()=>false,nightStrength:()=>0,
  incaWalkTo:(f,dt,r)=>{
   const a=c.incaActor,dx=f.x-a.x,dy=f.y-a.y,d=Math.hypot(dx,dy),step=Math.min(d,.09*dt);
   if(d>r){a.x+=dx*step/d;a.y+=dy*step/d;return false;}return true;
  }
 });
 vm.runInContext(source.slice(first,last)+'\nglobalThis.snap=()=>fieldRaven&&{x:fieldRaven.x,y:fieldRaven.y,lift:fieldRaven.lift,phase:fieldRaven.phase};',c);
 return c;
}
const tick=(c,n)=>{for(let i=0;i<n;i++)c.fieldRavenTick(40);};
const c=make();
assert.equal(c.fieldRavenSend('haigen','inca','Meet me by the lake.'),true);
assert.equal(c.fieldRavenSend('haigen','inca','Duplicate?'),false);
const origin=c.snap();
c.incaActor.y=1830;
tick(c,255);
const landed=c.snap();assert.equal(landed.phase,'waiting');assert.ok(landed.y>1750&&landed.x>2300);
assert.ok(Math.hypot(landed.x-origin.x,landed.y-origin.y)>300,'visible world travel');
assert.equal(c.fieldRavenNotes()[0].status,'waiting');
assert.equal(c.memories.length,0,'landing is not receipt');
assert.equal(c.fieldRavenTake(),false,'not the addressed sibling');
c.controlledSibling='inca';
assert.equal(c.fieldRavenTake(),false,'recipient is not yet in reach');
const start={x:c.incaActor.x,y:c.incaActor.y};
for(let i=0;i<25;i++)c.incaWalkTo(landed,40,30);
assert.ok(c.dist(start,c.incaActor)>20,'recipient physically approached');
assert.equal(c.fieldRavenTake(),true);
assert.equal(c.fieldRavenNotes()[0].status,'received');
assert.equal(c.snap().phase,'return');
assert.equal(c.memories.length,1);
tick(c,255);assert.equal(c.snap(),null,'return seals the raven slot');
const unreachable=make();
assert.equal(unreachable.fieldRavenSend('haigen','inca','May be blocked.'),true);
unreachable.nikoVisit={who:'inca'};tick(unreachable,15);
assert.equal(unreachable.fieldRavenNotes()[0].status,'undelivered');
assert.equal(unreachable.memories.length,0);
const reload=make([{from:'amy',to:'inca',text:'Stay on the path',status:'flying'}]);
assert.equal(reload.fieldRavenNotes()[0].status,'undelivered');
assert.equal(reload.memories.length,0);
const late=make();assert.equal(late.fieldRavenSend('haigen','inca','Expires.'),true);
tick(late,1200);assert.equal(late.fieldRavenNotes()[0].status,'undelivered');assert.equal(late.memories.length,0);
const auto=make();assert.equal(auto.fieldRavenSend('haigen','inca','Free Inca can collect.'),true);
tick(auto,255);auto.state.autonomy=true;
const pos=auto.snap();assert.equal(pos.phase,'waiting');
const needs={hunger:100,energy:100,health:100},pre={x:auto.incaActor.x,y:auto.incaActor.y};
auto.controlledSibling='inca';
assert.equal(auto.fieldRavenIncaPickup(40,auto.incaActor,needs),false,'never takes over a controlled sibling');
auto.controlledSibling='haigen';auto.incaActor.activity={directed:true};
assert.equal(auto.fieldRavenIncaPickup(40,auto.incaActor,needs),false,'does not interrupt an existing job');
auto.incaActor.activity=null;
for(let i=0;i<30;i++)auto.fieldRavenIncaPickup(40,auto.incaActor,needs);
assert.equal(auto.fieldRavenNotes()[0].status,'received');
assert.ok(auto.dist(pre,auto.incaActor)>20,'free autonomous Inca actually walked before reception');
console.log('Field ravens: bounded one-courier slot, real moving target, safe grounded landing, addressed approach and receipt, return, timeout, save recovery, protected and free autonomous Inca passed.');
