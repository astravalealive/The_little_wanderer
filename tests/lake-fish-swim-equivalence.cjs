'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync('haigen-engine-v588.js','utf8');
const between=(a,b)=>{const s=code.indexOf(a),e=code.indexOf(b,s);assert.ok(s>=0&&e>s,a);return code.slice(s,e);};
const contour=between('const pond=','const lakeDepthAPI=')+between('function onLakeIsland','// The mapped lake');
const level=between('function lakeLevel','const inPond=');
const catalog=between('const lakeFishSpeciesCatalog=','function pickLakeFishSpecies');
const current=between('function drawLakeFish(){','// Sparse rising bubbles');
const oldEntry=' if(!safe(f.x,f.y)){for(let k=0;k<80;k++){const a=Math.random()*Math.PI*2,r=.1+Math.random()*.8,x=pond.x+Math.cos(a)*pond.rx*lakeRadius(a)*r,y=pond.y+Math.sin(a)*pond.ry*lakeRadius(a)*r;if(safe(x,y)){f.x=x;f.y=y;break;}}}\n if(!safe(f.x,f.y))continue;';
const newEntry=' let inWater=safe(f.x,f.y);\n if(!inWater){for(let k=0;k<80;k++){const a=Math.random()*Math.PI*2,r=.1+Math.random()*.8,x=pond.x+Math.cos(a)*pond.rx*lakeRadius(a)*r,y=pond.y+Math.sin(a)*pond.ry*lakeRadius(a)*r;if(safe(x,y)){f.x=x;f.y=y;inWater=true;break;}}}\n if(!inWater)continue;';
assert.equal(current.split(newEntry).length,2,'exact safety gate missing');
const before=current.replace(newEntry,oldEntry);
const simulate=swim=>new Function('forceDry','oneTick',contour+level+catalog+swim+`
 let random=0x013afe123,drawings=[],calls=0,hits=0;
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
 return {fish,drawings,calls,hits,time};
`);
const raw=Math.random;
function run(swim,forceDry,oneTick){try{return simulate(swim)(forceDry,oneTick);}finally{Math.random=raw;}}
for(const [dry,oneTick] of [[false,false],[true,true]]){
 const a=run(before,dry,oneTick), b=run(current,dry,oneTick);
 assert.deepEqual(a.fish,b.fish);assert.deepEqual(a.drawings,b.drawings);
 assert.equal(a.hits,b.hits);assert.equal(a.time,b.time);
 assert.equal(a.calls-b.calls,dry?4:5500,'one redundant safety query for each fish visit');
 assert.equal(b.fish.length,dry?4:110);assert.ok(dry?!b.drawings.length:b.drawings.length>0);
 console.log({dry,stock:b.fish.length,draws:b.drawings.length,safetyQueries:[a.calls,b.calls],rngCalls:b.hits});
}
