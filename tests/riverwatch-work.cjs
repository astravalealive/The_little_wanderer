'use strict';
const assert=require('node:assert/strict'),life=require('../saltwick-life.js'),work=life.lighthouseWork;
for(const raw of [undefined,null])assert.equal(work.read(raw).phase,'unissued');
for(const bad of [false,0,[],{}, {version:2,phase:'carried',issuedDay:1,completedDay:null},{version:1,phase:'carried',issuedDay:1,completedDay:3},{version:1,phase:'complete',issuedDay:2,completedDay:1}]){assert.equal(work.read(bad).phase,'invalid');assert.equal(work.issue(bad,3,4).ok,false);assert.equal(work.fit(bad,4).ok,false);}
for(const n of [0,1,-1,1.5,NaN,13,Infinity])assert.equal(work.issue(null,n,2).ok,false);
assert.equal(work.issue(null,2,-1).ok,false);
const village=life.create(null,0),before=life.snapshot(village);for(let d=1;d<=2;d++)life.advance(village,d*180);
assert(village.stock.fittings>1);const stock=village.stock.fittings,r=work.issue(null,stock,2);
assert(r.ok);assert.equal(r.stock,stock-1);assert.equal(village.stock.fittings,stock,'pure proposal does not debit');
village.stock.fittings=r.stock;
assert.equal(work.issue(r.ledger,stock,2).ok,false);
assert.equal(work.fit(r.ledger,1).ok,false);
const packed=JSON.parse(JSON.stringify(r.ledger));assert.equal(work.read(packed).phase,'carried');
const f=work.fit(packed,3);assert(f.ok);assert.equal(work.read(f.ledger).phase,'complete');assert.equal(work.fit(f.ledger,4).ok,false);assert.equal(work.issue(f.ledger,stock,4).ok,false);
assert.equal(village.stock.fittings,stock-1);
assert(village.stock.fittings>=1);assert.equal(work.issue(null,1,2).ok,false);
console.log('PASS P484 finite real fitting, reserve one, strict cargo ledger, no duplicate or malformed grant');
