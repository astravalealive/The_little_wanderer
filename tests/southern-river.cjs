'use strict';const assert=require('assert/strict'),r=require('../southern-river.js');
assert(r.points.length>300);assert(r.points.every((p,i)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.w>=43&&p.w<=110&&(!i||p.y>r.points[i-1].y)));
for(let y=2020;y<8370;y+=40){let p=r.centreAt(y);assert(r.depth(p.x,p.y)<-35);assert(r.depth(p.x+p.ux*(p.w+38),p.y+p.uy*(p.w+38))>10);assert(r.depth(p.x-p.ux*(p.w+38),p.y-p.uy*(p.w+38))>10);}
for(const b of r.bridges){assert(r.depth(b.x,b.y)<-35);for(let j=-b.half;j<=b.half;j+=4){assert(r.onBridge(b.x+b.ux*j,b.y+b.uy*j));assert(!r.blocked(b.x+b.ux*j,b.y+b.uy*j));}assert(r.blocked(b.x-b.uy*(b.beam+9),b.y+b.ux*(b.beam+9)));}
assert.equal(r.blocked(1500,1500),false);assert.equal(r.depth(NaN,0),9999);console.log('PASS continuous sampled water, dry bank margins, two bridge decks and bounded query.');
for(const y of [2024,2800,3550,5100,6010,8215]){
 const p=r.centreAt(y),old={id:501,x:p.x,y:p.y,wood:7};
 const move=r.bankPlacement(old.x,old.y,35,q=>q.y<8190);assert(move);assert(r.depth(move.x,move.y)>35);assert(!r.bridgeApproach(move.x,move.y,35));
 assert.deepEqual(r.bankPlacement(old.x,old.y,35,q=>q.y<8190),move);assert.equal(old.wood,7);assert.equal(old.id,501);
}
const mid=r.centreAt(5100);assert.equal(r.bankPlacement(mid.x,mid.y,35,()=>false),null);
assert.deepEqual(r.bankPlacement(1500,1500,35,()=>{throw Error('unaffected point must not be moved')}),{x:1500,y:1500});
console.log('PASS deterministic nearest validated bank placement, cleared crossings, unchanged original, no destructive fallback.');
