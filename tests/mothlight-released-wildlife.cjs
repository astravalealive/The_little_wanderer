'use strict';
const a=require('node:assert/strict'),api=require('../mothlight-vale.js');
const s=api.load(api.blank(),{hideaway:true}),h=s.hideaway;
const ids={butterfly:'123:456:789',firefly:'123:456:790'};
for(const k of Object.keys(ids)){a.ok(api.takeWildlife(h,k,ids[k]));a.ok(api.enterHideaway(s,{x:900,y:500},100));a.equal(api.releaseWildlife(s),false);s.mage={...api.RELEASE};a.ok(api.releaseWildlife(s));s.mage={...api.ENTRY};a.ok(api.leaveHideaway(s,101));}
let old=api.releasedWildlifePose(s,'butterfly'),seen=new Set(),perch=0,max=0;
for(let i=0;i<720;i++){api.advanceReleasedWildlife(s,100,{night:0,rain:0});const p=api.releasedWildlifePose(s,'butterfly');max=Math.max(max,Math.hypot(p.x-old.x,p.y-old.y));a.ok(Math.abs(p.x)<35&&Math.abs(p.y)<48);if(p.perched){seen.add([p.x,p.y].join(':'));perch++;}old=p;}
a.ok(max<3);a.ok(seen.size>=4);a.ok(perch>=200);a.equal(h.released.firefly.roamMs,0);a.equal(h.released.butterfly.roamMs,0);
api.advanceReleasedWildlife(s,100,{night:.8});a.equal(h.released.butterfly.roamMs,0);a.equal(h.released.firefly.roamMs,100);
for(let i=0;i<45;i++)api.advanceReleasedWildlife(s,100,{night:.8,rain:.9});a.equal(h.released.firefly.roamMs,4000);a.ok(api.releasedWildlifePose(s,'firefly').perched);api.advanceReleasedWildlife(s,100,{night:.8,rain:.9});a.equal(h.released.firefly.roamMs,4000);
const calm=api.releasedWildlifePose(s,'firefly',{calm:true});api.advanceReleasedWildlife(s,100,{night:.8});a.deepEqual(api.releasedWildlifePose(s,'firefly',{calm:true}),calm);
const t=api.load(JSON.parse(JSON.stringify(s)));a.deepEqual(t.hideaway,s.hideaway);a.equal(t.hideaway.cargo,null);a.equal(t.hideaway.released.firefly.id,ids.firefly);a.equal(api.takeWildlife(t.hideaway,'firefly',ids.firefly),false);
const legacy=api.load({...api.blank(),hideaway:{released:{butterfly:{id:ids.butterfly,roamMs:-23}}}});a.deepEqual(legacy.hideaway.released.butterfly,{id:ids.butterfly,roamMs:0});
console.log('PASS bounded continuous habitat loop, four distinct perches, day/night/rain gating, reduced motion, exact ID and durable phase:',max,seen.size,perch);
