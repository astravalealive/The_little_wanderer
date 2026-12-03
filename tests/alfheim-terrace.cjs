'use strict';
const assert=require('node:assert/strict'),a=require('../alfheim-terrace');
const route=[[232,246],[251,224],[244,197],[238,181],[226,133],[222,108],[260,111],[293,108],[326,109],[343,113]];
function walk(p,pts){
 for(const [x,y] of pts){
  for(let i=0;i<250;i++){
   const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
   if(d<.5)break;
   assert.equal(a.step(p,dx/d,dy/d,Math.min(22,d/.105)),false);
  }
  assert.ok(Math.hypot(x-p.x,y-p.y)<.5,[x,y,p.x,p.y].join(','));
 }
}
for(const who of ['haigen','inca']){
 const p=a.begin(who);assert.equal(p.realm,'alfheim');assert.equal(p.who,who);
 walk(p,route);assert.deepEqual(a.restore({...p}),{...p,moving:false,anim:0});
 walk(p,route.slice(0,-1).reverse());walk(p,[[235,267]]);
 let returned=false;for(let i=0;i<25;i++)if(a.step(p,0,1,20)){returned=true;break;}
 assert.equal(returned,true);assert.ok(a.walkable(p.x,p.y));
}
assert.equal(a.restore({realm:'alfheim',who:'inc',x:235,y:267}),null);
assert.equal(a.restore({realm:'alfheim',who:'inca',x:10,y:160}),null);
assert.equal(a.restore({realm:'midgard',who:'inca',x:235,y:267}),null);
assert.equal(a.restore({realm:'alfheim',who:'haigen',x:NaN,y:267}),null);
assert.equal(a.walkable(100,158),false);assert.equal(a.walkable(a.keeper.x,a.keeper.y),false);
console.log('Álfheim: both siblings can walk the banks and bridge, restore a valid point, and return through the physically reachable gate.');
