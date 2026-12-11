'use strict';
const assert=require('node:assert/strict'),scene=require('../ember-interior'),old=scene.forIsolatedReview();
for(const key of ['gates','commons','residents'])assert.deepEqual(scene[key],old[key]);
for(const thing of old.props)assert.ok(scene.props.some(x=>x.label===thing.label&&x.x===thing.x&&x.y===thing.y&&x.w===thing.w&&x.h===thing.h));
const furnace=scene.props.find(x=>x.type==='smelter'),lava=scene.props.find(x=>x.type==='lava');
assert.ok(furnace.x+furnace.w/2+85<lava.x-lava.w/2,'solid forge west of the lava');
assert.ok(scene.walkable(...furnace.inspect));assert.equal(scene.target(...furnace.inspect)?.label,furnace.label);
assert.equal(scene.walkable(furnace.x,furnace.y),false);assert.equal(scene.walkable(lava.x,lava.y),false);
const extra={},route=[[638,721],[638,550],[638,368],[420,376],[381,376],[363,305],[283,249]];
let preserved=0,eased=0;
for(let y=0;y<scene.HEIGHT;y+=2)for(let x=0;x<scene.WIDTH;x+=2){
 const w=scene.walkable(x,y);
 if(old.walkable(x,y)){
  if(w)preserved++;
  else{
   assert.ok(scene.walkable(x,y,9,false),'the layout still has floor under the new fixture');
   const p=scene.resumePoint(x,y);
   assert.ok(p&&scene.area(p.x,p.y)===scene.area(x,y)&&scene.walkable(p.x,p.y)&&Math.hypot(p.x-x,p.y-y)<=26,
    `old save at ${x},${y} can step safely off the lamp without leaving its room`);
   eased++;
  }
 }
 else if(w){const id=scene.area(x,y);extra[id]=(extra[id]||0)+1;}
}
for(const room of ["Gatehall","Great Forge","Ore Stores","Stonecutters’ Hall","Pilgrims’ Rest","Mess Hall","Bunkroom","Magma Vault","Far Overlook","Ore Store Crossing","Ore Vault","Quarters Gallery","East Mess Hall","East Bunkroom"])assert.ok(extra[room]>0,room+" has newly walkable floor");
for(let i=1;i<route.length;i++){
 const [x,y]=route[i-1],[u,v]=route[i];
 const n=Math.ceil(Math.hypot(u-x,v-y)/3);
 for(let j=0;j<=n;j++){const r=j/n,a=x+(u-x)*r,b=y+(v-y)*r;assert.ok(scene.walkable(a,b),`furnace route blocked at ${a},${b}`);}
}
for(const [x,y] of scene.lamps){
 assert.equal(scene.walkable(x,y+1,0),false,'painted lamp feet are solid even without a player radius');
}
assert.equal(scene.resumePoint(lava.x,lava.y),null,'a lava save must not be made traversable');
assert.deepEqual(scene.resumePoint(638,721),{x:638,y:721},'ordinary saves preserve the exact position');
assert.equal(scene.walkable(1100,895),false,'quiet bulkhead still separates the bunks');
console.log(JSON.stringify({preserved,eased,extra,smelter:furnace.inspect}));
