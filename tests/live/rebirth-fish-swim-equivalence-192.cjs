'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync(process.argv[2]||'haigen-engine-v588.js','utf8');
assert.equal(require('node:crypto').createHash('sha256').update(code).digest('hex'),'c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5');
const between=(a,b)=>{const s=code.indexOf(a),e=code.indexOf(b,s);assert.ok(s>=0&&e>s,a);return code.slice(s,e);};
const contour=between('const pond=','const lakeDepthAPI=')+between('function onLakeIsland','// The mapped lake');
const level=between('function lakeLevel','const inPond=');
const catalog=between('const lakeFishSpeciesCatalog=','function pickLakeFishSpecies');
const current=between('function drawLakeFish(){','// Sparse rising bubbles');
const key='const dx=o.x-f.x,dy=o.y-f.y,d=Math.hypot(dx,dy)||.01;';
const replacement="const dx=o.x-f.x,dy=o.y-f.y;const limit=f.species!=='pikelet'&&o.species===f.species?86:19;if(Math.abs(dx)>=limit||Math.abs(dy)>=limit)continue;const d=Math.hypot(dx,dy)||.01;";
assert.equal(current.split(key).length,2);
const trial=current.replace(key,replacement);
const simulate=swim=>new Function('forceDry','oneTick','countHypot',contour+level+catalog+swim+`
 let random=0x013afe123,drawings=[],calls=0,hits=0,metric=0;
 const globalHypot=Math.hypot;
 const baselineMath=Math;
 Math=Object.create(baselineMath);
 if(countHypot)Math.hypot=(...p)=>{metric++;return globalHypot(...p);};
 Math.random=()=>{hits++;random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296;};
 const originalLevel=lakeLevel;
 lakeLevel=(x,y)=>{calls++;return forceDry?2:originalLevel(x,y);};
 function draw(){}
 let time=1000,zoom=1.15,lakeWaterVisible=true;
 const cam={x:1100,y:1600},W=844,H=390;
 const fish=Array.from({length:oneTick?4:110},(_,i)=>{
  const angle=i*2.31,d=i%12===0?1.08:.09+.086*(i%10);
  const species=Object.keys(lakeFishSpeciesCatalog)[i%5];
  const x=i===6?lakeIsland.x:pond.x+Math.cos(angle)*pond.rx*lakeRadius(angle)*d;
  const y=i===6?lakeIsland.y:pond.y+Math.sin(angle)*pond.ry*lakeRadius(angle)*d;
  return {x,y,species,heading:angle+1,phase:i*.8,size:.6+i%8*.092};
 });
 draw.lakeFishSchools=Array.from({length:10},(_,i)=>({fish:fish.slice(i*11,(i+1)*11)}));
 draw.lakeFishLastTime=time;
 function lakeFishThreats(){return time<1850?[{x:pond.x,y:pond.y,r:95},{x:1100,y:1620,r:82}]:[];}
 function drawNordicFishSprite(f,s){drawings.push([time,s,f.x,f.y,f.heading,f.speed]);}
 for(let j=0;j<(oneTick?1:50);j++){time+=j%5===0?65:37;lakeWaterVisible=j<32;drawLakeFish();}
 return {fish,drawings,calls,hits,time,metric};
`);
const raw=Math;
function run(swim,forceDry,oneTick){try{return simulate(swim)(forceDry,oneTick,true);}finally{Math=raw;}}
for(const [dry,oneTick] of [[false,false],[true,true]]){
 const a=run(current,dry,oneTick), b=run(trial,dry,oneTick);
 assert.deepEqual(a.fish,b.fish);assert.deepEqual(a.drawings,b.drawings);
 assert.equal(a.hits,b.hits);assert.equal(a.time,b.time);
 assert.equal(a.calls,b.calls,'keeps every safety query');
 assert.equal(b.fish.length,dry?4:110);assert.ok(dry?!b.drawings.length:b.drawings.length>0);
 console.log({dry,stock:b.fish.length,draws:b.drawings.length,safetyQueries:[a.calls,b.calls],rngCalls:b.hits,hypotCalls:[a.metric,b.metric]});
}

if(process.env.FISH_CPU_REPLAY==='1'){
 const {performance}=require('node:perf_hooks');
 const a=simulate(current),b=simulate(trial),stats={baseline:[],reject:[]};
 for(let p=0;p<28;p++){
  for(const [key,next] of (p%2?[['reject',b],['baseline',a]]:[['baseline',a],['reject',b]])){
   const t=performance.now();
   try{next(false,false,false);}finally{Math=raw;}
   const elapsed=(performance.now()-t)/50;
   if(p>=4)stats[key].push(elapsed);
  }
 }
 const q=(ar,f)=>{const a=ar.slice().sort((x,y)=>x-y);return a[Math.floor((a.length-1)*f)].toFixed(3);};
 console.log('JS-only replay ms per tick, excluding Math.hypot counter:',Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,{p50:q(v,.5),p90:q(v,.9),repeats:v.length}])));
}
