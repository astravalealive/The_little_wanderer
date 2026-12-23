'use strict';
const assert=require('node:assert/strict');
const Music=require('../world-music.js');
const regions=['woodland','downs','desert','coast','wasteland','snow','fen','camp','vale','alfheim','ember','hel'];
// Deterministic motifs, distinct region/day/night, no clipping by summed conservative envelope maxima.
let maxMix=0,maxCount=0;const profiles=new Set();
for(const region of regions){
 const signature=[];
 for(const night of [false,true]){
  let cursor=0,notes=[];
  for(let beat=0;beat<64;beat++){
   const event=Music.beatEvents(region,night,beat);
   assert.deepEqual(event,Music.beatEvents(region,night,beat));
   assert.equal(event.region,region);assert(event.seconds>=.55&&event.seconds<1.25);
   assert(event.notes.length<=5);
   for(const n of event.notes){
    assert(Number.isFinite(n.frequency)&&n.frequency>=18&&n.frequency<1500);
    assert(n.duration>=.12&&n.duration<12);assert(n.volume>0&&n.volume<.05);
    notes.push({start:cursor+n.delay,end:cursor+n.delay+n.duration,volume:n.volume});
   }
   cursor+=event.seconds;
  }
  signature.push(JSON.stringify(notes));
  for(const n of notes){const overlay=notes.filter(x=>n.start>=x.start&&n.start<x.end);const v=overlay.reduce((sum,x)=>sum+x.volume,0);maxMix=Math.max(maxMix,v);maxCount=Math.max(maxCount,overlay.length);assert(v<.35);assert(overlay.length<=Music.MAX_VOICES);}
  assert(notes.length>28&&notes.length<180);
  if(night)assert(notes.length<90);
 }
 assert.notEqual(signature[0],signature[1]);profiles.add(signature[0]);
}
assert.equal(profiles.size,regions.length);
assert.deepEqual(Music.beatEvents('missing',false,0),Music.beatEvents('woodland',false,0));
assert.equal(Music.beatEvents('mothlight',true,4).region,'vale');
assert.equal(Music.beatEvents('forge',false,4).region,'ember');
// Mock an actual Web Audio graph API and record envelope scheduling, note starts and lifecycle.
class Param{
 constructor(){this.value=1;this.events=[];}
 setValueAtTime(v,t){assert(Number.isFinite(v)&&Number.isFinite(t));this.events.push(['set',v,t]);}
 exponentialRampToValueAtTime(v,t){assert(v>0&&Number.isFinite(t));this.events.push(['ramp',v,t]);}
 cancelScheduledValues(t){this.events.push(['cancel',t]);}
 setTargetAtTime(v,t,k){assert(v>=0&&k>0);this.events.push(['target',v,t,k]);}
}
class Node{
 constructor(){this.connected=[];this.disconnected=false;this.gain=new Param();this.frequency=new Param();}
 connect(n){this.connected.push(n);}
 disconnect(){this.disconnected=true;}
}
class MockContext{
 constructor(){this.currentTime=0;this.state='running';this.oscs=[];this.gains=[];}
 createGain(){const n=new Node();this.gains.push(n);return n;}
 createOscillator(){const n=new Node();n.start=t=>{assert(t>=this.currentTime-1e-6);n.at=t;};n.stop=t=>{assert(Number.isFinite(t));n.end=t;};this.oscs.push(n);return n;}
 advance(t){this.currentTime=t;for(const n of this.oscs)if(!n.ended&&n.end<=t){n.ended=true;n.onended?.();}}
}
const c=new MockContext(),out=new Node(),music=Music.create();
assert.equal(c.oscs.length,0);assert.equal(music.pulse(c,out,{enabled:false}),0);assert.equal(c.oscs.length,0);
assert(music.pulse(c,out,{region:'woodland'})>0);const initial=c.oscs.length;
assert.equal(music.pulse(c,out,{region:'woodland'}),0);assert.equal(c.oscs.length,initial);
for(let t=1.3;t<24;t+=1.3){c.advance(t);const count=music.pulse(c,out,{region:'woodland'});assert(count<12);const live=c.oscs.filter(x=>!x.ended).length;assert(live<=Music.MAX_VOICES*2);}
assert(c.oscs.filter(x=>x.ended).every(x=>x.disconnected));
// New scene changes key, cancels old voices, and schedules replacement from current time.
c.advance(26);assert(music.pulse(c,out,{region:'snow',night:true})>0);const before=c.oscs.length;
assert(c.oscs.slice(0,before).some(x=>!x.ended&&x.at>=26));
assert(c.oscs.some(x=>x.end===26.11));
c.advance(26.13);assert(c.oscs.filter(x=>x.ended).every(x=>x.disconnected));
// No huge queue after suspended/hidden period. Output/mute remain owned by host.
c.state='suspended';assert.equal(music.pulse(c,out),0);c.state='running';c.advance(512);
let old=c.oscs.length;assert(music.pulse(c,out,{region:'vale'})>0);assert(c.oscs.length-old<=20);
assert(c.oscs.slice(old).every(x=>x.at>=512&&x.at<=514.6));
music.reset();c.advance(513);assert(c.oscs.every(x=>x.disconnected));assert.equal(out.disconnected,false);
// Invalid or disabled context should remain silent; no assumptions about native AudioContext constructor.
assert.equal(music.pulse(null,out),0);assert.equal(music.pulse(c,null),0);
console.log(`PASS ${regions.length} independent biome/realm scores, day/night variations; max envelope ${maxMix.toFixed(3)} across ${maxCount} overlapping notes; scheduler, context wake, region-change fade, output isolation and mute lifecycle passed.`);
