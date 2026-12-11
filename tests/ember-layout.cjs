'use strict';
const assert=require('node:assert/strict'),scene=require('../ember-interior'),old=scene.forIsolatedReview();
for(const key of ['gates','commons','residents'])assert.deepEqual(scene[key],old[key]);
for(const thing of old.props)assert.ok(scene.props.some(x=>x.label===thing.label&&x.x===thing.x&&x.y===thing.y&&x.w===thing.w&&x.h===thing.h));
const furnace=scene.props.find(x=>x.type==='smelter'),lava=scene.props.find(x=>x.type==='lava');
assert.ok(furnace.x+furnace.w/2+85<lava.x-lava.w/2,'solid forge west of the lava');
assert.ok(scene.walkable(...furnace.inspect));assert.equal(scene.target(...furnace.inspect)?.label,furnace.label);
assert.equal(scene.walkable(furnace.x,furnace.y),false);assert.equal(scene.walkable(lava.x,lava.y),false);
const extra={},route=[[638,721],[638,550],[638,368],[410,368],[364,290],[283,249]];
let preserved=0;
for(let y=0;y<scene.HEIGHT;y+=2)for(let x=0;x<scene.WIDTH;x+=2){
 const w=scene.walkable(x,y);
 if(old.walkable(x,y)){assert.ok(w,`saved legal feet ${x},${y} must stay on reachable floor`);preserved++;}
 else if(w){const id=scene.area(x,y);extra[id]=(extra[id]||0)+1;}
}
assert.equal(Object.keys(extra).length,7,'all seven rooms gain safe floor');
for(let i=1;i<route.length;i++){
 const [x,y]=route[i-1],[u,v]=route[i];
 const n=Math.ceil(Math.hypot(u-x,v-y)/3);
 for(let j=0;j<=n;j++){const r=j/n,a=x+(u-x)*r,b=y+(v-y)*r;assert.ok(scene.walkable(a,b),`furnace route blocked at ${a},${b}`);}
}
assert.equal(scene.walkable(1100,895),false,'quiet bulkhead still separates the bunks');
console.log(JSON.stringify({preserved,extra,smelter:furnace.inspect}));
