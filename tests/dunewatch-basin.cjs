'use strict';
const assert=require('node:assert/strict');
const d=require('../dunewatch-basin');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const point=(x,y)=>({x,y});
const length=r=>r.slice(1).reduce((m,p,i)=>m+dist(p,r[i]),0);
assert.equal(d.VERSION,1);
assert.equal(d.SCENE,'dunewatch-basin');
assert.deepEqual(d.PASS,point(8990,9500),'no changes to existing global trail anchor');
assert.ok(d.WIDTH>3000&&d.HEIGHT>2100);
assert.ok(dist(d.ENTRY,d.LANDMARKS.hamlet)>1350);
assert.ok(dist(d.LANDMARKS.hamlet,d.LANDMARKS.habitat)>1100);
assert.ok(length(d.ROADS.windcut)>1450&&length(d.ROADS.leeward)>1600&&length(d.ROADS.upland)>1350);
for(const [name,p] of Object.entries(d.LANDMARKS))assert.ok(d.walkable(p.x,p.y,7),'dry landmark '+name);
for(const a of d.BUILDINGS){
 assert.equal(d.terrain(a.x+a.w/2,a.y+a.h/2),'building');
 assert.ok(d.walkable(a.door.x,a.door.y,7),'usable entrance '+a.id);
 assert.ok(d.route(d.LANDMARKS.hamlet,a.door).length,'accessible entrance '+a.id);
}
function follow(start,points,label){
 let p=start,travel=0;
 for(const g of points){
  assert.ok(d.footline(p,g),'invalid declared trail '+label);
  for(let i=0;dist(p,g)>.004&&i<300;i++){
   const len=dist(p,g),dx=(g.x-p.x)*Math.min(1,9/len),dy=(g.y-p.y)*Math.min(1,9/len);
   const n=d.move(p,dx,dy);assert.ok(n?.moved,label+' got stuck');travel+=dist(p,n);p=n;
   assert.ok(d.walkable(p.x,p.y,7));
  }
  assert.ok(dist(p,g)<.005,label+' missed waypoint '+JSON.stringify(g));
 }
 return {p,travel};
}
for(const [name,points] of Object.entries(d.ROADS)){
 const f=follow(points[0],points.slice(1),name),b=follow(points.at(-1),points.slice(0,-1).reverse(),name+' reverse');
 assert.ok(Math.abs(f.travel-length(points))<.01&&Math.abs(b.travel-length(points))<.01);
}
const start=d.ENTRY,hamlet=d.LANDMARKS.hamlet;
const north=d.route(start,hamlet,{excludeRoad:'leeward'}),south=d.route(start,hamlet,{excludeRoad:'windcut'});
assert.ok(north.length>1&&south.length>1);assert.ok(Math.min(...north.map(p=>p.y))<850);assert.ok(Math.max(...south.map(p=>p.y))>1475);
assert.ok(!d.footline(start,hamlet),'cliff spine cannot be cut through');
follow(start,north,'north route when south trail excluded');
follow(start,south,'south route when north trail excluded');
for(const n of d.NODES){
 assert.ok(d.walkable(n.at.x,n.at.y,7),n.id);
 follow(hamlet,d.route(hamlet,n.at),n.id+' resource approach');
}
assert.equal(d.terrain(d.WATER.center.x,d.WATER.center.y),'deep-water');
assert.equal(d.move(d.WATER.center,80,20),null);
let shore=d.WATER.drink;
for(let i=0;i<20;i++){shore=d.move(shore,0,-1000);assert.ok(d.walkable(shore.x,shore.y,7));}
assert.ok(shore.y>d.WATER.center.y+120,'collision rejects tunnelling into the lake');
assert.equal(d.walkable(-1,0),false);assert.equal(d.terrain(Infinity,1),'edge');
const safety=(x,y)=>dist(point(x,y),d.PASS)<13;
const exact=point(d.PASS.x+8,d.PASS.y);
assert.equal(d.enter('unknown',exact,safety),null);
assert.equal(d.enter('haigen',point(8000,9000),()=>true),null);
assert.equal(d.enter('haigen',exact,()=>false),null);
for(const who of ['haigen','inca']){
 const v=d.enter(who,exact,safety);
 assert.equal(v.who,who);assert.deepEqual(v.entry,exact);
 assert.deepEqual(point(v.x,v.y),d.ENTRY);
 assert.deepEqual(d.restore(JSON.parse(JSON.stringify(v))),v);
 assert.equal(d.exit(v,safety,null),null,'spawn does not automatically bounce back out');
 const atHome={...v,...d.ARCH};
 assert.deepEqual(d.exit(atHome,safety,null),exact,'returns to the actual safe exterior departure point');
 const alternative=point(d.PASS.x,d.PASS.y-56);
 assert.deepEqual(d.exit(atHome,(x,y)=>x===alternative.x&&y===alternative.y),alternative);
 assert.equal(d.exit(atHome,()=>false),null,'unsafe exterior leaves visit intact');
 const repaired=d.restore({...v,...d.WATER.center,entry:point(1,1),dir:'unknown'});
 assert.ok(d.walkable(repaired.x,repaired.y,8));assert.deepEqual(repaired.entry,d.PASS);
 assert.equal(d.restore({...v,scene:'mothlight-vale'}),null,'must not take another scene’s save');
 assert.equal(d.restore({...v,version:0}),null,'must not guess unknown legacy scene coordinates');
}
let stock=d.stock(null,20);
const well=d.NODES.find(n=>n.id==='water');
assert.equal(d.gather(stock,'water',d.ENTRY,20,2).gained,0);
for(let i=0;i<4;i++){const r=d.gather(stock,'water',well.at,20,30);assert.equal(r.gained,2);stock=r.state;}
assert.equal(d.gather(stock,'water',well.at,20).gained,0);
assert.equal(d.stock(JSON.parse(JSON.stringify(stock)),20).counts.water,0,'reload cannot refill exhausted resources');
assert.equal(d.stock(stock,18).counts.water,0,'clock rewind cannot replenish');
assert.equal(d.stock(stock,21).counts.water,3);
assert.equal(d.stock(stock,1000).counts.water,8);
assert.equal(d.gather(stock,'unknown',well.at,20,1).gained,0);
function chunk(x,y){
 const log=[],ctx={fillRect(...args){log.push([this.fillStyle,...args]);}};
 assert.equal(d.paintGround(ctx,x,y,384,384),48*48);
 assert.ok(log.every(([c,i,j,w,h])=>/^#[0-9a-f]{6}$/.test(c)&&i>=0&&j>=0&&i+w<=384&&j+h<=384));
 return log;
}
assert.deepEqual(chunk(1728,768),chunk(1728,768),'art chunks deterministic');
assert.notDeepEqual(chunk(1728,768),chunk(128,1152),'distinct terrain materials');
console.log('PASS Dunewatch Basin: 2 measured walkable approaches in both directions, separated hamlet/habitat, known dry landings, collision, terrain chunks, save/reload, and bounded resources.');
const renderer=require('../dunewatch-basin-art');
let draws=0,fills=0;
const ctx=new Proxy({},{get:(o,k)=>o[k]??(k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{if(k==='drawImage')draws++;if(k==='fillRect')fills++;}),set:(o,k,v)=>(o[k]=v,true)});
const art=renderer.create({makeCanvas:()=>({getContext:()=>ctx})});
const view={x:1440,y:800,w:650,h:510,time:575};
assert.equal(art.drawGround(ctx,view),0,'cold rendering slices work without a whole-chunk stall');
assert.equal(art.stats().queuedRows,24);
assert.ok(fills>0,'shows coarse truth rather than blank panels');
for(let i=0;i<120;i++)art.drawGround(ctx,view);
assert.ok(art.stats().activeChunks>=4);
assert.ok(draws>0);
assert.equal(art.stats().queuedRows,0,'steadily visible terrain eventually finishes baking');
art.drawProps(ctx,view,{depth:'behind',y:1140});
art.drawProps(ctx,view,{depth:'front',y:1140});
art.drawAtmosphere(ctx,view);
for(let i=0;i<12;i++)for(let j=0;j<32;j++)art.drawGround(ctx,{x:i%4*720,y:Math.floor(i/4)*700,w:620,h:540});
assert.equal(art.stats().activeChunks,art.stats().cap);
art.clear();assert.equal(art.stats().activeChunks,0);
assert.equal(art.stats().queuedRows,0);
console.log('PASS Dunewatch art: cold sliced drawing, progressively cached real ground, props/actor depth split, atmosphere, and bounded cache.');
// P483 finite local exchange. No ledger is revived by malformed data or reload.
{
 const door=d.BUILDINGS.find(b=>b.id==='exchange').door,raw=undefined,by=(who,p=door)=>({version:d.VERSION,scene:d.SCENE,who,...p});
 let ledger=raw;const loose=d.stock(null,20),before=JSON.stringify(loose);
 assert.equal(d.exchangeOffer(ledger,by('haigen',d.ENTRY),3,0).ok,false);
 assert.equal(d.exchangeOffer(ledger,by('haigen'),0,0).ok,false);
 assert.equal(d.exchangeOffer(null,by('haigen'),3,0).ok,false);
 assert.equal(d.exchangeOffer({version:1,haigen:4,inca:1},by('haigen'),3,0).ok,false);
 assert.equal(d.exchangeOffer(ledger,by('traveller'),3,0).ok,false);
 assert.equal(d.exchangeOffer(ledger,by('inca'),3,-1).ok,false);
 assert.equal(d.exchangeKnowledge(ledger,'haigen'),false);
 let a=d.exchangeOffer(ledger,by('haigen'),1,2);assert.ok(a.ok);assert.equal(a.salt,0);assert.equal(a.reeds,3);ledger=a.state;
 assert.equal(d.exchangeKnowledge(ledger,'haigen'),true);assert.equal(d.exchangeKnowledge(ledger,'inca'),false);
 assert.equal(d.exchangeOffer(ledger,by('haigen'),0,3).ok,false,'cannot spend same salt twice');
 let b=d.exchangeOffer(JSON.parse(JSON.stringify(ledger)),by('inca'),2,0);assert.ok(b.ok);assert.equal(b.salt,1);assert.equal(b.reeds,1);ledger=b.state;
 assert.equal(d.exchangeKnowledge(ledger,'inca'),true);
 for(let i=0;i<2;i++){const q=d.exchangeOffer(ledger,by('haigen'),1,0);assert.ok(q.ok);ledger=q.state;}
 assert.deepEqual(ledger,{version:1,haigen:3,inca:1});assert.equal(d.exchangeOffer(JSON.parse(JSON.stringify(ledger)),by('inca'),1,1).ok,false);
 assert.equal(JSON.stringify(loose),before);assert.equal(d.exchangeState(raw).haigen,0);
 assert.ok(d.route(door,d.BUILDINGS.find(b=>b.id==='resthouse').door).length>0);assert.ok(d.route(d.BUILDINGS.find(b=>b.id==='resthouse').door,d.LANDMARKS.south).length>0);
 console.log('PASS P483 finite exchange, correct custody, empty/remote/malformed and exhausted refusals, independent learned sheltered route');
}
