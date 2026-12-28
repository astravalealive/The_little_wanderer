'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('haigen-engine-v588.js','utf8');
const start=source.indexOf('function incaHelpsNanny('),end=source.indexOf('// A short watch',start);
assert.ok(start>0&&end>start);
assert.match(source,/if\(siblingExpeditionTick\(dt,a,m,n\)\)return true;\s*if\(!incaStudy&&incaHelpsNanny\(dt,a,m,n,true\)\)return true;\s*if\(incaStudyTick\(dt,a,m,n\)\)return true;\s*if\(incaHelpsNanny\(dt,a,m,n\)\)return true;/);
function fixture(){
 const a={x:120,y:0,ready:true},m={inventory:{berries:7}},n={hunger:96,energy:96,health:97};
 const flags={shortage:true,offer:true,visible:true,known:true,busy:false,danger:false,walks:0,deliveries:0,forgotten:0,gathered:0};
 const meal={m:{slot:0,stash:{berries:0},carry:{berries:0,vegetables:0}},needsIngredients:()=>flags.shortage,offer:()=>flags.offer,deliver(id,key,inventory,count){assert.equal(id,'inca');assert.equal(key,'berries');inventory.berries-=count;this.m.stash.berries+=count;flags.deliveries++;return count;}};
 const ctx=vm.createContext({state:{autonomy:true,emberCookset:'installed',vegetables:0},controlledSibling:'haigen',siblingAway:()=>false,sharedRaftActorRide:()=>false,incaNightCommitment:()=>false,incaOutingBusy:()=>flags.busy,dinnerOutside:()=>true,nightStrength:()=>0,campDanger:()=>flags.danger,grandparents:{meal},foodStore:{ready:false},nannyBoxPoint:()=>({x:0,y:0}),incaLand:()=>true,dist:(u,v)=>Math.hypot(u.x-v.x,u.y-v.y),time:1000,incaStudy:null,grandMindClear:()=>flags.visible,residentBook:{actors:{inca:{familyIdentity:{relations:[{id:'nanny',relation:'Big Nanny'}]}}}},incaWalkTo(){flags.walks++;return true;},gatheringPose(){flags.gathered++;},incaRemember(){},save(){},sceneryInView(){throw Error('early selection must not search berries');}});
 vm.runInContext(source.slice(start,end),ctx);
 return {a,m,n,flags,meal,ctx,tick:(early=true)=>ctx.incaHelpsNanny(16,a,m,n,early)};
}
const deny=[
 ['out of sight',f=>f.flags.visible=false],
 ['distant',f=>f.a.x=181],
 ['unknown role',f=>f.ctx.residentBook.actors.inca.familyIdentity.relations=[]],
 ['existing study',f=>f.ctx.incaStudy={until:90000}],
 ['other directed/urgent activity',f=>f.flags.busy=true],
 ['shortage already resolved',f=>f.flags.shortage=false],
 ['no offer',f=>f.flags.offer=false],
 ['no surplus',f=>f.m.inventory.berries=1],
 ['insufficient surplus',f=>f.m.inventory.berries=3],
 ['vegetables carried',f=>f.meal.m.carry.vegetables=3],
 ['danger',f=>f.flags.danger=true],
 ['low own food',f=>f.n.hunger=79],
 ['low energy',f=>f.n.energy=48],
 ['low health',f=>f.n.health=71],
 ['controlled actor',f=>f.ctx.controlledSibling='inca'],
 ['no autonomy',f=>f.ctx.state.autonomy=false],
 ['existing activity',f=>f.a.activity={directed:true}],
 ['retry',f=>f.a.helpNannyRetry=2000]];
for(const [label,prepare] of deny){const f=fixture();prepare(f);const stock=f.m.inventory.berries;assert.equal(f.tick(),false,label);assert.equal(f.flags.walks,0,label);assert.equal(f.flags.deliveries,0,label);assert.equal(f.m.inventory.berries,stock,label);assert.ok(!f.a.helpNanny,label);}
const f=fixture();assert.ok(f.tick());assert.equal(f.flags.walks,1);assert.equal(f.m.inventory.berries,7);assert.equal(f.meal.m.stash.berries,0);
f.a.x=34;assert.ok(f.tick());assert.equal(f.flags.deliveries,1);assert.equal(f.m.inventory.berries,1);assert.equal(f.meal.m.stash.berries,6);assert.equal(f.tick(),false);assert.equal(f.flags.deliveries,1);
const partial=fixture();partial.meal.m.stash.berries=4;partial.m.inventory.berries=3;partial.a.x=34;assert.ok(partial.tick());assert.equal(partial.m.inventory.berries,1);assert.equal(partial.meal.m.stash.berries,6);
const normal=fixture();normal.a.x=200;normal.flags.visible=false;normal.ctx.residentBook.actors.inca.familyIdentity.relations=[];assert.ok(normal.tick(false),'previous non-early help still allowed');assert.equal(normal.flags.walks,1);
console.log('Inca family priority: 18 blocked early choices, finite real-path intent and reserve, partial need, unchanged normal help route.');
