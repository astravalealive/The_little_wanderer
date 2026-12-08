'use strict';
const assert=require('node:assert/strict'),eco=require('../wolf-ecology.js'),adapter=require('../wolf-ecology-host.js');
const points=[{x:220,y:0},{x:290,y:40},{x:340,y:60},{x:390,y:14},{x:420,y:90},{x:460,y:95},{x:145,y:230},{x:470,y:110}];
const forward={x:50,y:95},back={x:110,y:95};
const protectedNames=['Dylan','Bristleback','Greyfang','Skölli'];
const round=x=>JSON.parse(JSON.stringify(x));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function scenario(over={}){
 const ecology=over.ecology||eco.load(null,{packs:[{id:'woodland',cap:8}],founders:[
  {id:'greyfang',sex:'m',pack:'woodland',name:'Greyfang'},
  {id:'birch',sex:'f',pack:'woodland'},
  {id:'sprig',sex:'m',pack:'woodland',age:2}
 ]});
 const prey=over.prey||points.map((p,i)=>({...p,id:'deer-'+i,generation:1,species:'deer',region:'dry-woods',alive:true}));
 for(const [i,name] of (over.prey?[]:protectedNames).entries())
  prey.push({id:'reserved-'+i,name,region:'dry-woods',generation:1,species:'deer',alive:true,x:15+i*8,y:0});
 if(!over.prey)prey.push({id:'frog-1',generation:1,species:'frog',region:'dry-woods',alive:true,x:12,y:3},
  {id:'young-1',generation:1,ageClass:'juvenile',species:'deer',region:'dry-woods',alive:true,x:12,y:5},
  {id:'pet-1',generation:1,pet:true,species:'deer',region:'dry-woods',alive:true,x:16,y:8},
  {id:'outside',generation:1,species:'deer',region:'other',alive:true,x:14,y:6});
 const config={pack:'woodland',region:'dry-woods',den:{x:0,y:0},preyIds:prey.map(x=>x.id),floors:{deer:5},minSurplus:2};
 const logs=[],moves=[],attempts=[];
 const flags={block:false,forbidDen:false,forbidReturn:false,loseRace:false,noReceipt:false,spoofReceipt:false,spoof:false,retireOnRace:0};
 const eligible=p=>p.alive&&p.species==='deer'&&p.region===config.region&&p.ageClass!=='juvenile'&&!p.pet&&!p.story&&!p.companion&&!protectedNames.includes(p.name);
 const world={
  prey:region=>prey.filter(p=>p.region===region),
  ground:(pack,p)=>{
   if(flags.forbidDen&&gap(config.den,p)<1)return false;
   return p.x>=-30&&p.x<=650&&p.y>=-30&&p.y<=260&&
    !(p.x>=59&&p.x<=100&&(flags.block||p.y<70));
  },
  path:(pack,a,b)=>{
   moves.push([round(a),round(b)]);
   if(flags.forbidReturn&&gap(b,config.den)<1)return null;
   if((a.x<59&&b.x>100)||(a.x>100&&b.x<59))return flags.spoof?[b]:a.x<59?[forward,back,b]:[back,forward,b];
   return [b];
  },
  compareAndCommit(tx,settle){
   attempts.push(round(tx));
   const p=prey.find(q=>q.id===tx.preyId&&q.generation===tx.generation&&eligible(q));
   if(!p)return false;
   if(flags.retireOnRace){
    for(const other of prey.filter(q=>q!==p&&eligible(q)).slice(0,flags.retireOnRace))other.alive=false;
    flags.retireOnRace=0;
   }
   if(flags.loseRace){p.alive=false;return false;} // another predator wins
   const before=prey.filter(eligible).length;
   if(before-1<tx.floor)return false; // authoritative write-time compare
   const proof={...tx,x:flags.spoofReceipt?p.x+90:p.x,y:p.y,before,after:before-1};
   if(flags.noReceipt)return true;
   if(!settle(proof))return false;
   assert.equal(settle(proof),false,'single transaction accepts a receipt once');
   p.alive=false;logs.push(proof);return true;
  }
 };
 const host=adapter.create({ecologyAPI:eco,ecology,habitats:[config],world,saved:over.saved});
 return {ecology,prey,host,config,world,logs,moves,attempts,flags};
}
const tick=(g,n=1)=>{let last;for(let i=0;i<n;i++)last=g.host.tick(100);return last;};
function until(g,check,n=650){
 for(let i=0;i<n;i++){const v=tick(g);if(check(v))return v;}
 assert.fail('expected state; got '+JSON.stringify(g.host.view()));
}
const world=scenario();
assert.deepEqual(world.host.checkHabitat('woodland'),{viable:true,pack:'woodland',region:'dry-woods',
 stock:{deer:{count:8,floor:5},hare:{count:0,floor:6},boar:{count:0,floor:3}}});
assert.equal(world.host.checkHabitat('bad').viable,false);
const original=world.prey.filter(p=>p.alive).length;
const start=tick(world);
assert.equal(start.walkers.length,1);assert.equal(start.walkers[0].id,'birch');
assert.equal(start.walkers[0].target,'deer-0');
assert.ok(start.juveniles.some(p=>p.id==='sprig'&&gap(p,world.config.den)<=25));
assert.equal(start.walkers[0].mode,'chase');
assert.equal(world.logs.length,0);
const pointsSeen=[];
for(let i=0;i<6;i++){
 const {walkers:[a]}=tick(world);pointsSeen.push(a);
 assert.ok(world.world.ground('woodland',a));
}
assert.ok(Math.max(...pointsSeen.map(a=>a.y))>=50,'adult walked toward real gap, not through impassable chord');
assert.equal(world.logs.length,0,'distant prey cannot disappear');
const chased=until(world,v=>v.carcasses[0]?.phase==='carried');
assert.equal(world.ecology.ledger.kills.deer,1);
assert.equal(world.ecology.ledger.portions,6);
assert.equal(world.prey.filter(p=>p.alive).length,original-1);
assert.equal(world.logs[0].preyId,'deer-0');assert.equal(world.logs[0].after,7);
assert.ok(gap(chased.walkers[0],world.logs[0])<=16);
assert.equal(chased.walkers[0].mode,'return');
assert.equal(chased.walkers[0].carcass,'deer-0:1');
const snapshot=world.host.snapshot();
const reload=scenario({ecology:eco.load(eco.snapshot(world.ecology)),prey:round(world.prey),saved:snapshot});
assert.deepEqual(reload.host.snapshot(),snapshot);
const backHome=until(reload,v=>v.carcasses[0]?.phase==='cached');
assert.equal(backHome.walkers[0].mode,'den');
assert.deepEqual({x:backHome.carcasses[0].x,y:backHome.carcasses[0].y},world.config.den);
assert.equal(reload.logs.length,0);assert.equal(reload.ecology.ledger.kills.deer,1,'one debit only across return/load');

const gone=scenario();tick(gone,5);
gone.prey.find(p=>p.id==='deer-0').alive=false;
const lost=tick(gone);
assert.equal(lost.walkers[0].mode,'return');
assert.equal(gone.attempts.length,0);assert.equal(gone.ecology.ledger.portions,0);
until(gone,v=>v.walkers[0].mode==='den');
assert.equal(gone.logs.length,0);

const regenerated=scenario();tick(regenerated,15);
const spawn=regenerated.prey.find(p=>p.id==='deer-0');
spawn.generation=2;spawn.x=440;spawn.y=160;
assert.equal(tick(regenerated).walkers[0].mode,'return','same name/new animal is not the captured target');
assert.equal(regenerated.attempts.length,0);

const raced=scenario();raced.flags.loseRace=true;
until(raced,()=>raced.attempts.length>0);
assert.equal(raced.host.view().walkers[0].mode,'return');
assert.equal(raced.logs.length,0);
assert.equal(raced.ecology.ledger.portions,0,'other predator must get the one real credit, not wolf');
assert.equal(raced.host.view().carcasses.length,0);

for(const bad of ['noReceipt','spoofReceipt']){
 const badState=scenario();badState.flags[bad]=true;
 until(badState,()=>badState.attempts.length>0);
 assert.equal(badState.ecology.ledger.portions,0);
 assert.equal(badState.host.view().carcasses.length,0);
 assert.equal(badState.prey.find(p=>p.id==='deer-0').alive,true);
}

const floorRace=scenario();floorRace.flags.retireOnRace=3;
until(floorRace,()=>floorRace.attempts.length>0);
assert.equal(floorRace.prey.filter(p=>p.species==='deer'&&!p.name&&p.alive&&!p.pet&&p.ageClass!=='juvenile'&&p.region==='dry-woods').length,5);
assert.equal(floorRace.prey.find(p=>p.id==='deer-0').alive,true);
assert.equal(floorRace.ecology.ledger.kills.deer,0,'write-time floor blocks an earlier promising chase');
assert.equal(floorRace.attempts.length,1);assert.equal(floorRace.logs.length,0);

const noPath=scenario();
noPath.flags.forbidReturn=true;
assert.equal(noPath.host.checkHabitat('woodland').viable,false);
tick(noPath,80);assert.equal(noPath.attempts.length,0);
assert.equal(noPath.host.view().walkers.length,0);
noPath.flags.forbidDen=true;
assert.equal(noPath.host.checkHabitat('woodland').reason,'unsafe den');

const blocked=scenario();blocked.flags.block=true;blocked.flags.spoof=true;
assert.equal(blocked.host.checkHabitat('woodland').viable,false);
tick(blocked,60);assert.equal(blocked.logs.length,0);
assert.equal(blocked.host.view().walkers.length,0);
const unsupported=scenario({prey:[
 {id:'deer-0',species:'deer',generation:1,alive:true,region:'dry-woods',x:20,y:1},
 {id:'frog-0',species:'frog',generation:1,alive:true,region:'dry-woods',x:20,y:1},
 {id:'Dylan',species:'hare',generation:1,alive:true,region:'dry-woods',x:20,y:1}
]});
assert.equal(unsupported.host.checkHabitat('woodland').viable,false);
tick(unsupported,80);assert.equal(unsupported.logs.length,0);

const temporarilyBlocked=scenario();
until(temporarilyBlocked,v=>v.carcasses[0]?.phase==='carried');
temporarilyBlocked.flags.forbidReturn=true;
const held=tick(temporarilyBlocked,30);
assert.equal(held.walkers[0].mode,'return');
assert.equal(held.carcasses[0].phase,'carried');
assert.equal(temporarilyBlocked.logs.length,1,'a blocked retreat cannot generate another meal');
temporarilyBlocked.flags.forbidReturn=false;
until(temporarilyBlocked,v=>v.carcasses[0]?.phase==='cached');
assert.equal(temporarilyBlocked.ecology.ledger.kills.deer,1);

const dropped=scenario();until(dropped,v=>v.carcasses[0]?.phase==='carried');
const h=dropped.host.view().walkers[0];
assert.ok(eco.recordDeath(dropped.ecology,h.id,'injury'));
assert.equal(tick(dropped).carcasses[0].phase,'stranded');
assert.equal(dropped.host.view().walkers.length,0,'never co-opt named Greyfang as the generic hunter');
assert.equal(dropped.ecology.ledger.kills.deer,1);

console.log('PASS physical wolf host: registered and protected prey, dry-route walk and no remote kills, exact write-time floor and rival claims, age-side den, no teleport, and committed carcass/den return across reload.');
