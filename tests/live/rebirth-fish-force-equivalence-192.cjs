'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const src=fs.readFileSync(process.argv[2]||'haigen-engine-v588.js','utf8');
assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5');
const line=src.split('\n').find(x=>x.trimStart().startsWith('for(const o of fish){if(o===f)continue;'));
assert.ok(line&&line.includes('Math.hypot(dx,dy)||.01'));
const needle='const dx=o.x-f.x,dy=o.y-f.y,d=Math.hypot(dx,dy)||.01;';
const replacement="const dx=o.x-f.x,dy=o.y-f.y;const limit=f.species!=='pikelet'&&o.species===f.species?86:19;if(Math.abs(dx)>=limit||Math.abs(dy)>=limit)continue;const d=Math.hypot(dx,dy)||.01;";
assert.equal(line.split(needle).length,2);
const compile=s=>new Function('fish','f','vx','vy',s+'\nreturn [vx,vy];');
const original=compile(line),trial=compile(line.replace(needle,replacement));
let seed=0x238332f1,checks=0;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const species=['perch','char','minnow','pikelet'];
function check(fish){
 for(const f of fish){
  const vx=Math.cos(f.heading),vy=Math.sin(f.heading);
  assert.deepEqual(trial(fish,f,vx,vy),original(fish,f,vx,vy));checks++;
 }
}
for(const mode of ['spread','clustered','dense','edge']){
 for(let i=0;i<28;i++){
  const x=random()*1800,y=random()*1800,r=mode==='dense'?40:mode==='clustered'?190:2300;
  const fish=Array.from({length:2+i*5},(_,k)=>({
   x:mode==='edge'?x+([0,18,18-1e-9,18+1e-9,19,85,85-1e-9,85+1e-9,86][k%9])*(k%2?1:-1):x+r*(random()-.5),
   y:mode==='edge'?y:y+r*(random()-.5),species:species[(k+i)%4],heading:(random()-.5)*8
  }));
  check(fish);
 }
}
console.log('Exact neighbor force parity:',checks,'focal fish across spread, clustered, dense and threshold/coincident cases.');
