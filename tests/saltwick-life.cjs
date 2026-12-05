'use strict';
const assert=require('node:assert/strict');
const v=require('../saltwick-life');
const mockLayout={
 people:Object.fromEntries(v.PEOPLE.map((p,i)=>[p.id,[[i*11,20],[i*11+8,20],[i*11+8,50],[i*11+45,50]]])),
 animals:Object.fromEntries(v.HERDS.map((h,j)=>[h.kind,Array.from({length:h.count},(_,i)=>[[i*9,80+j*46],[i*9,99+j*46],[i*9+62,99+j*46]])]))
};
const p=v.create();
const dawn=v.view(p,13,mockLayout);
assert.equal(dawn.people.length,4);
assert.equal(dawn.animals.length,7);
assert.ok(dawn.people.every(d=>d.inside&&d.activity==='Resting at home'));
assert.equal(new Set(dawn.people.map(d=>d.home)).size,4);
assert.equal(new Set(dawn.people.map(d=>d.work)).size,4);
assert.ok(dawn.animals.every(d=>d.pen&&!d.moving));
const firstTravel=v.view(p,27,mockLayout).people[0];
assert.ok(firstTravel.moving&&!firstTravel.inside);
assert.equal(firstTravel.x,8);
assert.ok(firstTravel.y>20&&firstTravel.y<50);
const midday=v.view(p,81,mockLayout);
assert.ok(midday.people.every(d=>!d.inside&&!d.moving));
assert.ok(midday.animals.every(d=>!d.pen&&d.activity==='Grazing'));
assert.equal(new Set(midday.animals.map(d=>d.id)).size,7);
const returning=v.view(p,112,mockLayout).people[0];
assert.equal(returning.activity,'On the way back');
assert.equal(returning.dir,'left');
assert.ok(v.view(p,173,mockLayout).animals.every(d=>d.pen&&!d.moving));
for(const [time,delta] of [[50,2],[68,4],[87,6]]){
 v.advance(p,time);
 assert.equal(p.totals.catch,delta);
}
v.advance(p,177);
assert.deepEqual(p.stock,{fish:8,shoal:9,grain:9,bread:1,timber:10,fittings:2,grass:15,hay:6,milk:2});
assert.deepEqual(p.totals,{catch:6,bread:3,fittings:2,grazed:7,hayCut:2,milk:2,fodder:0,breadEaten:4,fishEaten:0,missedSupper:0});
const saved=JSON.parse(JSON.stringify(v.snapshot(p)));
const resumed=v.create(saved);
v.advance(p,310);for(let t=178;t<=310;t++)v.advance(resumed,t);
assert.deepEqual(resumed,p,'same simulation clock yields identical state after save/reload');
v.advance(resumed,308);v.advance(resumed,310);
assert.deepEqual(resumed,p,'rewind or repeating the same frame cannot repeat a transaction');
const leap=v.create();v.advance(leap,1000000000);
assert.ok(leap.totals.catch<=6&&leap.totals.fittings<=2,'elapsed catchup is bounded to one day');
const empty=v.create({version:1,cursor:11,stock:Object.fromEntries(Object.keys(v.CAP).map(k=>[k,0]))});
v.advance(empty,177);
assert.equal(empty.totals.catch,0);assert.equal(empty.totals.bread,0);assert.equal(empty.totals.fittings,0);
assert.equal(empty.totals.milk,0);assert.equal(empty.totals.missedSupper,4);
const hay=v.create({version:1,cursor:11,stock:{grass:1,hay:9}});v.advance(hay,148);
assert.equal(hay.totals.grazed,1);assert.equal(hay.totals.fodder,6);assert.equal(hay.stock.hay,3);
assert.equal(hay.stock.milk,0);
const corrupt=v.create({version:1,cursor:-2,stock:{fish:Infinity,shoal:-500,bread:999,grain:NaN}});
assert.equal(corrupt.stock.fish,0);assert.equal(corrupt.stock.shoal,0);assert.equal(corrupt.stock.bread,v.CAP.bread);
const shallow=v.view(p,81,{people:{asa:[[1,2],[Infinity,3]],runa:[[1,2],[3,4]]}});
assert.equal(shallow.people.length,1);assert.equal(shallow.people[0].id,'runa');
midday.stock.hay=765;
assert.notEqual(p.stock.hay,765,'public readout cannot mutate underlying provisions');
console.log('Village life: named homes, paths, shifts, seven animals, bounded grazing, real inventory debits, deterministic reload and clock clamp pass.');
