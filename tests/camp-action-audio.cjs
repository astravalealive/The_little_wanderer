'use strict';
const assert=require('node:assert/strict');
const {create,makeSamples}=require('../camp-action-audio.js');
const a=create();
assert.equal(a.step(0,0,16,true,'haigen'),false);
for(let i=0;i<500;i++)assert.equal(a.step(0,0,16,true,'haigen'),false,'blocked input does not sound');
for(let i=1;i<6;i++)assert.equal(a.step(i*3,0,16,true,'haigen'),false);
assert.equal(a.step(18,0,16,true,'haigen'),true,'first contact');
for(let i=7;i<20;i++)assert.equal(a.step(i*3,0,16,true,'haigen'),false);
assert.equal(a.step(60,0,16,true,'haigen'),true,'steady stride');
assert.equal(a.step(112,0,16,true,'haigen'),false,'teleport is silent');
assert.equal(a.step(122,0,16,false,'haigen'),false,'mute');
assert.equal(a.step(142,0,16,true,'haigen'),false,'re-enabled audio does not catch up');
assert.equal(a.step(162,0,16,true,'inca'),false,'switch starts a new stride');
assert.equal(a.step(181,0,16,true,'inca'),true);
for(let i=0;i<10;i++)assert.equal(a.step(181,0,16,true,'inca'),false);
assert.equal(a.step(200,0,16,true,'inca'),true,'fresh first step after pause');
assert.equal(a.step(224,0,80,true,'inca'),false,'stalled frame is silent');
assert.equal(a.step(224,0,16,true,'inca'),false);
assert.equal(a.step(224,0,16,false,'inca'),false,'menu uses the same reset guard');
const names=['grass','trail','plank','shallow','chop','dig','gather'];
assert.equal(makeSamples('frog',0),null,'does not touch frog behaviour or sounds');
for(const k of names){
 const s=makeSamples(k,0);
 assert.ok(s.length>1500&&s.length<4000);
 assert.ok(s.every(Number.isFinite));
 assert.ok(s.some(x=>x>.02)&&s.some(x=>x<-.02));
 assert.notDeepEqual(s,makeSamples(k,1));
 assert.deepEqual(s,makeSamples(k,0));
 assert.ok(Math.abs(s[0])<=.00001&&Math.abs(s.at(-1))<=.00001);
}
let made=0;const all=[],output={};
const ctx={
 state:'running',
 createBuffer(ch,n,sr){assert.equal(sr,22050);assert.equal(ch,1);made++;return {copyToChannel(a,c){assert.equal(c,0);assert.equal(a.length,n)}};},
 createBufferSource(){const o={connect(){},disconnect(){this.cleaned=true},start(){all.push(this)}};return o;},
 createGain(){return {gain:{value:0},connect(x){assert.equal(x,output);},disconnect(){}};}
};
for(let i=0;i<12;i++)assert.equal(a.play(ctx,output,'grass'),true);
assert.equal(all.length,5,'bounded overlays; no legacy backfill');assert.equal(made,3,'three cached variants');
all[0].onended();assert.equal(all[0].cleaned,true);
assert.equal(a.play(ctx,output,'grass'),true);assert.equal(all.length,6);assert.equal(made,3);
ctx.state='suspended';assert.equal(a.play(ctx,output,'chop'),false);assert.equal(all.length,6);
const broken={state:'running',createBuffer(){throw Error('unsupported')}};
assert.equal(a.play(broken,output,'dig'),false,'let engine retain its proven legacy fallback');
console.log('Camp action audio: real-distance stride, mute/pause/teleport handling, deterministic original timbres and bounded Web Audio cache pass.');
