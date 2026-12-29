'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const api=require('../mothlight-vale.js'),source=fs.readFileSync(path.join(__dirname,'../haigen-engine-v588.js'),'utf8');
// Use the actual canonical functions. Stub only scene-dependent terrain and
// navigation, not presence, social choice, custody or recovery decisions.
const names=['nikoAtHideaway','nikoInMidgard','livingSocialTick','campTalkRoster','inceyMagicSafe','sharedRaftRide','sharedRaftActorRide','sharedRaftVisit','sharedRaftEligible','recoverSharedRaft','sharedRaftsHydrate'];
const extract=name=>{
 const start=source.indexOf('function '+name+'(');assert.notEqual(start,-1,name);
 const end=source.indexOf('\n}',start);
 const single=source.slice(start,source.indexOf('\n',start));
 return single.endsWith('}')?single:source.slice(start,end+2);
};
const code=names.map(extract).join('\n');
let cycles=0,greetings=0,resets=0,recoveries=0;
for(let i=0;i<100;i++){
 const nico={x:1450,y:1400,ready:true,magic:null},point={x:1450,y:1400},state={...point,metNico:true,health:95,energy:90,hunger:85,familyRaftRides:{},familyRaftVisits:{}},brain={emotions:{loneliness:50}},s=api.load(api.blank(),{hideaway:true});
 const actors={kev:{x:1460,y:1400},nanny:{x:1470,y:1400}};
 const c={nico,state,nikoSandbox:s,firstFire:point,homeInside:false,autoPause:0,time:1000000,livingSocialTarget:'',livingSocialAge:0,livingSocialRetry:0,
  livingInner:()=>brain,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),campDanger:()=>false,wanderer:{ready:false},autoPlan:()=>{},autoTravel:()=>{},autoResetNav:()=>{resets++},
  nicoAction:()=>{},livingSocial:()=>{greetings++},nikoOutside:()=>true,nikoOrder:null,grandBook:{actors},grandparents:{runtime:{}},grandIsIndoors:()=>false,
  amyActor:{ready:false},brianActor:{ready:false},incaActor:{ready:false},incaVisit:null,siblingAway:()=>false,residentLoreRuns:{},nicoGround:()=>true,
  sharedRaftCrew:{niko:'Niko',amy:'Amy'},sharedRaftKinds:['main','brian'],familyFordWalk:null,sharedRaftActor:()=>nico,sharedRaftSafe:()=>true,brianVoyageState:()=>({phase:'moored'}),
  storedSharedRaftPosition:()=>({...point}),lakeLevel:()=>0,onLakeIsland:()=>false,raftEnds:()=>({ready:true,a:point,b:point}),brianPiers:{home:point,camp:point},
  autoStand:()=>true,sharedRaftMoveActor:()=>{recoveries++},sharedRaftSet:(kind,q)=>{if(q)state.familyRaftRides[kind]=q;else delete state.familyRaftRides[kind];},sharedRaftsHydrated:false,
  sharedRaftPorts:()=>({a:point,b:point,waterA:point,waterB:point}),brianTransitSafety:()=>true,save:()=>true};
 vm.createContext(c);vm.runInContext(code,c);
 const ports={a:point,b:point},checkRoster=()=>c.campTalkRoster().filter(x=>x.id==='niko').length;
 assert.equal(c.nikoInMidgard(),true);assert.equal(checkRoster(),1);assert.ok(c.inceyMagicSafe());assert.ok(c.sharedRaftEligible('niko',ports,point));
 // Actual portal transaction then actual JSON rehydration.
 assert.ok(api.enterHideaway(s,point,100));c.nikoSandbox=api.load(JSON.parse(JSON.stringify(s)),{hideaway:true});assert.equal(c.nikoInMidgard(),false);
 assert.equal(checkRoster(),0);assert.equal(c.inceyMagicSafe(),false);assert.equal(c.sharedRaftEligible('niko',ports,point),false);
 assert.equal(c.livingSocialTick(50),false);assert.equal(c.livingSocialTarget,'');
 c.livingSocialTarget='nico';c.livingSocialAge=200;assert.equal(c.livingSocialTick(50),false);assert.equal(c.livingSocialTarget,'');assert.equal(c.livingSocialAge,0);assert.equal(greetings,0);
 state.familyRaftRides.main={who:'niko',from:'shore',phase:'afloat',progress:.5,deck:0,...point};
 state.familyRaftVisits.niko={kind:'main',port:'island',until:100,...point};
 const other={kind:'brian',port:'camp',until:150,...point};state.familyRaftVisits.amy=other;
 assert.equal(c.sharedRaftRide('main'),null);assert.equal(c.sharedRaftVisit('niko'),null);
 c.sharedRaftsHydrate();assert.equal(state.familyRaftRides.main,undefined);assert.equal(state.familyRaftVisits.niko,undefined);assert.equal(state.familyRaftVisits.amy,other);
 assert.equal(recoveries,0);assert.equal(nico.x,point.x);assert.equal(nico.y,point.y);
 c.nikoSandbox.mage={...api.ENTRY};assert.ok(api.leaveHideaway(c.nikoSandbox,101));assert.equal(c.nikoInMidgard(),true);assert.equal(checkRoster(),1);assert.ok(c.inceyMagicSafe());assert.ok(c.sharedRaftEligible('niko',ports,point));cycles++;
}
assert.equal(greetings,0);assert.equal(resets,100);assert.equal(cycles,100);
console.log('Niko realm custody: 100 portal save/reloads, camp/social/ride guards, conflicting raft recovery, one restored actor; no false meetings or relocation.');
