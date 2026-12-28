'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../haigen-engine-v588.js'),'utf8');
const slice=(start,end)=>{const a=src.indexOf(start),b=src.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,start);return src.slice(a,b);};
const geo=slice('const pond={x:850,y:1700,rx:330,ry:240}','const lakeIsland=');
const start=geo.indexOf('const lakeShoreEdges='),sig=geo.indexOf('function lakeRadiusExact(a){',start);
assert.ok(start>=0&&sig>start);
const loop=geo.indexOf(' for(let n=0;n<lakeShoreEdges.length;n+=5){',sig),tail=geo.indexOf(' // V278:',loop);
const memo=geo.indexOf('const lakeRadiusMemoLimit=',tail);
assert.ok(loop>sig&&tail>loop&&memo>tail);
const reference=geo.slice(0,start)+geo.slice(sig,loop).replace('lakeRadiusExact','lakeRadius')+` for(let n=0;n<smoothLakeShore.length;n++){
  const p=smoothLakeShore[n],q=smoothLakeShore[(n+1)%smoothLakeShore.length];
  const ex=q[0]-p[0],ey=q[1]-p[1],cross=dx*ey-dy*ex;
  if(Math.abs(cross)<1e-9)continue;
  const t=(p[0]*ey-p[1]*ex)/cross,u=(p[0]*dy-p[1]*dx)/cross;
  if(t>0&&u>=0&&u<=1&&t>outer)outer=t;
 }
`+geo.slice(tail,memo);
const island=src.match(/const lakeIsland=\{[^}]+\};/)[0],onIsland=src.match(/function onLakeIsland\(x,y\)\{[^}]+\}/)[0];
const level=src.match(/function lakeLevel\(x,y\)\{[^}]+\}/)[0];
const geometry=body=>new Function(body+island+onIsland+level+';return {lakeRadius,lakeLevel,pond,shore:smoothLakeShore,onLakeIsland};')();
const a=geometry(reference),b=geometry(geo);
const angles=[0,-0,Math.PI,-Math.PI,Math.PI*2,-Math.PI*2,Infinity,-Infinity,NaN];
for(let i=0;i<100000;i++)angles.push(Math.sin(i*17.239)*Math.PI*2);
for(const [x,y] of a.shore){const t=Math.atan2(y,x);angles.push(t,t-Number.EPSILON,t+Number.EPSILON);}
for(const theta of angles)assert.ok(Object.is(a.lakeRadius(theta),b.lakeRadius(theta)),'shore radius changed at '+theta);
// Revisit exact keys and churn the bounded cache without changing a
// reference value, including neighbouring representable angles and -0.
const memoProbe=new Function(geo+';return {lakeRadius,lakeRadiusExact,used:lakeRadiusMemoUsed,keys:lakeRadiusMemoKeys,values:lakeRadiusMemoValues,limit:lakeRadiusMemoLimit};')();
for(let pass=0;pass<3;pass++){
 const keys=Array.from({length:3072},(_,i)=>Math.sin(i*17.239+pass)*Math.PI*2);
 for(const t of [...keys,...keys.slice(-1024),0,-0,NaN,Infinity,-Infinity]){
  assert.ok(Object.is(memoProbe.lakeRadius(t),memoProbe.lakeRadiusExact(t)),'memo altered exact direction');
  assert.equal(memoProbe.keys.length,memoProbe.limit,'unbounded radius memo');
 }
}
const occupied=memoProbe.used.reduce((n,v)=>n+v,0);
assert.ok(occupied>0&&occupied<=memoProbe.limit);
assert.equal(memoProbe.values.length,memoProbe.limit);

for(let i=0;i<4096;i++){
 const theta=i*Math.PI*2/4096,r=a.lakeRadius(theta);
 for(const scale of [.44,.475,.97,1,1-Number.EPSILON,1+Number.EPSILON]){
  const x=a.pond.x+Math.cos(theta)*a.pond.rx*r*scale,y=a.pond.y+Math.sin(theta)*a.pond.ry*r*scale;
  assert.ok(Object.is(a.lakeLevel(x,y),b.lakeLevel(x,y)),'physical shoreline/depth changed');
 }
}
const catalog=slice('const lakeFishSpeciesCatalog=','function pickLakeFishSpecies(');
const swim=slice('function drawLakeFish(){','// Sparse rising bubbles');
const broad='if(Math.abs(dx)>85||Math.abs(dy)>85)continue;';
assert.equal(swim.split(broad).length,2);
const prior=swim.replace(broad,'');
const factory=(body,fishCode)=>new Function('Math',body+island+onIsland+level+catalog+`
const draw={lakeFishSchools:[],lakeFishLastTime:0};let time=0,lakeWaterVisible=true;const cam={x:850,y:1700},W=844,H=390,zoom=1;let marks=[];
const lakeFishThreats=()=>[{x:850+Math.sin(time/100)*40,y:1700,r:72},{x:-200,y:1200,r:55}];
function drawNordicFishSprite(f,kind){marks.push([f.x,f.y,kind]);}
`+fishCode+`
return {boot(schools){draw.lakeFishSchools=schools;},step(t,visible){time=t;lakeWaterVisible=visible;marks=[];drawLakeFish();return {fish:draw.lakeFishSchools,marks};}};
`);
const math=()=>{const m=Object.create(Math);let state=0x6e42d791;m.random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};return m;};
const species=['perch','char','minnow','pikelet'];
const schools=Array.from({length:14},(_,i)=>({species:species[i%4],fish:Array.from({length:i%4+5},(_,j)=>{
 const theta=i*2.399963+j*.1,depth=(i%3===0?.94:.25+i%5*.11),rad=a.lakeRadius(theta)*depth;
 return {x:a.pond.x+Math.cos(theta)*a.pond.rx*rad,y:a.pond.y+Math.sin(theta)*a.pond.ry*rad,heading:theta+Math.PI/2,species:species[i%4],size:.8+j*.03};
})}));
const shoal=schools[0].fish;
shoal[0].x=850;shoal[0].y=1700;
for(let j=1;j<shoal.length;j++){shoal[j].x=850+[0,0,18,85,85+Number.EPSILON*128][j];shoal[j].y=1700;}
const x=factory(reference,prior)(math()),y=factory(geo,swim)(math());
x.boot(structuredClone(schools));y.boot(structuredClone(schools));
for(let tick=1;tick<=96;tick++){
 const t=tick*47+Math.floor(tick/11)*80,visible=tick%3!==0;
 assert.deepEqual(y.step(t,visible),x.step(t,visible),'fish positions/steering/species/visible draws altered at tick '+tick);
}
console.log('Exact shoreline/physical thresholds:',angles.length,'rays and',4096*6,'depth samples; exact real fish function replay:',schools.reduce((n,s)=>n+s.fish.length,0),'fish × 96 ticks.');
