'use strict';
const assert=require('node:assert/strict');
const {beavers,riverPoint,createOtter,beaverFrame,beaverFacing,otterFrame}=require('../great-lake-wildlife.js');
const river=Array.from({length:9},(_,i)=>({x:0,y:i*44,w:30}));
assert.equal(beavers(river,4,40,0).length,0);
assert.equal(beavers(river,4,130,0).length,0);
const gaits=new Set();let previous;
for(let i=0;i<=280;i++){
 const group=beavers(river,4,82,i*85);
 assert.equal(group.length,3);
 assert.equal(group.filter(a=>a.kit).length,1);
 assert.ok(group.every(a=>a.x<48&&a.x>10&&Number.isFinite(a.heading)));
 for(const [j,a] of group.entries()){
  assert.equal(a.gait,a.x>=30?'walk':'swim');
  gaits.add(a.gait);
  if(previous)assert.ok(Math.hypot(a.x-previous[j].x,a.y-previous[j].y)<5,'continuous route, including phase wrap');
 }
 previous=group;
 assert.deepEqual(group,beavers(river,4,262,i*85));
}
assert.deepEqual([...gaits].sort(),['swim','walk']);
for(const [heading,facing,column,flip] of [[0,'right',1,false],[Math.PI/2,'down',0,false],[Math.PI,'left',1,true],[-Math.PI/2,'up',2,false]]){
 assert.equal(beaverFacing(heading),facing);
 for(const gait of ['swim','walk']){
  const a={heading,gait},first=beaverFrame(a,0),second=beaverFrame(a,400);
  assert.equal(first.column,column);assert.equal(first.flip,flip);assert.equal(first.row,gait==='walk'?2:0);
  assert.equal(second.row,gait==='walk'?3:1);
 }
}
assert.ok(riverPoint(river,4,1.3).x>30);
assert.ok(beavers(river,4,167,10).length);
const makeSchools=()=>Array.from({length:12},(_,j)=>({fish:Array.from({length:6},(_,i)=>({x:130+j*10,y:12+i}))}));
const baseline=makeSchools(),o=createOtter({x:0,y:0}),wet=(x,y)=>Math.abs(x)<500&&Math.abs(y)<300;
let deepest=0;
for(let t=0;t<=3000;t+=40){
 const a=o.advance(t,baseline,wet);
 if(a.mode==='dive')deepest=Math.max(deepest,a.waterDepth);
}
assert.equal(deepest,1,'a sustained dive is fully submerged');
assert.equal(o.snapshot().waterDepth,0,'the otter surfaces for a catch');
assert.equal(o.snapshot().catches,1);
assert.equal(o.snapshot().mode,'eat');
assert.equal(baseline.flatMap(s=>s.fish).length,71,'remove precisely one actual fish');
for(let t=3040;t<22000;t+=40)o.advance(t,baseline,wet);
assert.equal(o.snapshot().catches,1,'no rapid depletion');
const tiny=makeSchools().slice(0,8),another=createOtter({x:0,y:0});
for(let t=0;t<5000;t+=50)another.advance(t,tiny,wet);
assert.equal(another.snapshot().catches,0,'leave small populations alone');
const land=makeSchools(),blocked=createOtter({x:0,y:0});
for(let t=0;t<5000;t+=50)blocked.advance(t,land,(x)=>x<50);
assert.equal(blocked.snapshot().catches,0,'do not pursue a dry-land target');
const lost=makeSchools(),interrupted=createOtter({x:0,y:0});
interrupted.advance(0,lost,wet);
assert.equal(interrupted.snapshot().mode,'dive');
lost.splice(0,1);
interrupted.advance(50,lost,wet);
assert.equal(interrupted.snapshot().mode,'surface','osprey or reload may remove target');
assert.equal(interrupted.snapshot().catches,0);
// Other predators may lower population while a dive is underway.
const shrunk=makeSchools(),waiting=createOtter({x:0,y:0});
waiting.advance(0,shrunk,wet);shrunk.splice(8);
for(let t=50;t<3500;t+=50)waiting.advance(t,shrunk,wet);
assert.equal(waiting.snapshot().catches,0);
assert.equal(shrunk.flatMap(s=>s.fish).length,48);
console.log('Great Lake wildlife: family schedule, river corridor, real prey, cooldown, low stock, wet path and stale target passed.');

const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const local=rel=>path.join(__dirname,'..',rel);
const spriteDigest=crypto.createHash('sha256').update(fs.readFileSync(local('assets/great-lake-swimmers.png'))).digest('hex');
assert.ok(fs.readFileSync(local('great-lake-wildlife.js'),'utf8').includes('great-lake-swimmers.png?v='+spriteDigest.slice(0,12)),'sprite cache stamp must match the asset');

const directionalDigest=crypto.createHash('sha256').update(fs.readFileSync(local('assets/great-lake-beaver-directions.png'))).digest('hex');
assert.ok(fs.readFileSync(local('great-lake-wildlife.js'),'utf8').includes('great-lake-beaver-directions.png?v='+directionalDigest.slice(0,12)));

const otterDigest=crypto.createHash('sha256').update(fs.readFileSync(local('assets/great-lake-otter-directions.png'))).digest('hex');
assert.ok(fs.readFileSync(local('great-lake-wildlife.js'),'utf8').includes('great-lake-otter-directions.png?v='+otterDigest.slice(0,12)));
for(const [heading,key,col,flip] of [[0,'right',1,false],[Math.PI/2,'down',0,false],[Math.PI,'left',1,true],[-Math.PI/2,'up',2,false]]){
 const pet={heading,gait:'swim',mode:'eat'};
 assert.deepEqual([otterFrame(pet,0).direction,otterFrame(pet,0).column,otterFrame(pet,0).flip],[key,col,flip]);
 assert.equal(otterFrame(pet,0).pose,2);
 assert.equal(otterFrame({heading,gait:'walk',mode:'shore'},300).pose,1);
}
const movingOtter=createOtter({x:0,y:0}),bankSchools=makeSchools();
const dry=(x,y)=>x>=190,aliveWet=(x,y)=>x<183&&Math.abs(y)<90;
const route={route:[{x:174,y:0},{x:208,y:0},{x:211,y:44},{x:208,y:0},{x:174,y:0}],
 dry,allowed:(x,y)=>x<=250&&Math.abs(y)<90};
let onShore=0,returned=false;
for(let t=0;t<17000;t+=40){
 movingOtter.advance(t,bankSchools,aliveWet,route);
 const a=movingOtter.snapshot();
 assert.equal(a.gait,dry(a.x,a.y)?'walk':'swim');
 if(a.gait==='walk')onShore++;
 if(onShore&&a.mode==='surface'&&a.gait==='swim')returned=true;
}
assert.ok(onShore>15&&returned,'swim ashore, walk and re-enter water without resetting fish counts');
assert.equal(movingOtter.snapshot().catches,1);


// A sparse shoal is not erased. A deliberately empty saved lake is not reset.
const {saveFishSchools,cleanFishSchools,totalFish,takeOspreyFish,fishLimits}=require('../great-lake-wildlife.js');
const small=Array.from({length:7},(_,i)=>({x:i,y:17,heading:0,wander:i,species:'char',fish:[{size:.8},{size:.92}]}));
assert.equal(totalFish(small),14);
assert.equal(takeOspreyFish(small),null,'brood stock is protected');
assert.ok(takeOspreyFish(small,0));
assert.equal(totalFish(small),13,'one osprey takes one fish, not the remainder of a small shoal');
assert.equal(small.length,7);
const saved=saveFishSchools(small);
assert.deepEqual(cleanFishSchools(saved),saved);
assert.deepEqual(cleanFishSchools([]),[]);
assert.equal(cleanFishSchools(undefined),null);
const over={...saved[0],sizes:Array(250).fill(1)};
assert.equal(cleanFishSchools([over])[0].sizes.length,fishLimits.individuals);
assert.deepEqual(cleanFishSchools([{...over,species:'invalid'}]),[]);
