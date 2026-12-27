'use strict';
// The browser proofs compare the authored pixels. This small deterministic
// gate protects the conservative paint eligibility on every module run.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../haigen-engine-v588.js'),'utf8');
const slice=(a,b)=>{const from=source.indexOf(a),to=source.indexOf(b,from);assert.ok(from>=0&&to>from,a);return source.slice(from,to);};
let matrix={a:1,b:0,c:0,d:1,e:-1300,f:-1400};
const ctx={canvas:{width:400,height:300},getTransform:()=>matrix,globalCompositeOperation:'source-over',shadowBlur:0,shadowOffsetX:0,shadowOffsetY:0,filter:'none'};
const env=vm.createContext({ctx,paintedTrails:{src:'mock-trail'},rebirthWoodlandMode:true,groveTrailTile:{},ashenTrailCuts:[[3832,1040,1778,752],[3932,2460,325,413],[4003,3880,757,448],[4380,5530,1030,1540],[6740,3908,320,3332]]});
vm.runInContext(slice('function rebirthRenderBounds(','function rebirthTrailImage(')+slice('let trailCutCoverage=null;','function path(){')+slice('function dylanPaintOutside(','function drawApprovedDylan(')+'\nthis.qa={rebirthRenderBounds,rebirthTrailClipClear,rebirthTrailCutMask,buildTrailCutCoverage,dylanPaintOutside};',env);
const q=env.qa;
assert.equal(q.rebirthTrailClipClear(q.rebirthRenderBounds(ctx,12)),true);
for(const v of [null,{x0:-1,y0:0,x1:10,y1:10},{x0:7790,y0:200,x1:7801,y1:300},{x0:1800,y0:700,x1:1840,y1:730},{x0:3990,y0:1050,x1:4030,y1:1100},{x0:6740,y0:4000,x1:6800,y1:4010}])assert.equal(q.rebirthTrailClipClear(v),false);
assert.equal(q.dylanPaintOutside(1100,1450,1200,1500),true);assert.equal(q.dylanPaintOutside(1298,1450,1320,1500),false);
assert.equal(q.dylanPaintOutside(1400,1710,1500,1780),true);
for(const [key,value] of [['globalCompositeOperation','multiply'],['shadowBlur',6],['shadowOffsetX',20],['shadowOffsetY',-10],['filter','blur(2px)']]){
 const orig=ctx[key];ctx[key]=value;assert.equal(q.dylanPaintOutside(1100,1450,1200,1500),false,key);ctx[key]=orig;
}
env.rebirthWoodlandMode=false;assert.equal(q.dylanPaintOutside(1100,1450,1200,1500),false);env.rebirthWoodlandMode=true;
for(const patch of [{b:.01},{a:-1},{d:0},{e:NaN}]){const before=matrix;matrix={...before,...patch};assert.equal(q.rebirthRenderBounds(ctx,12),null);assert.equal(q.dylanPaintOutside(1100,1450,1200,1500),false);matrix=before;}
console.log('Woodland paint viewport: visible edges, cut-outs, classic, effects and unsupported transforms retain baseline.');

// Unknown source, any non-zero pixel in expanded sampled blocks, and an
// outer edge all retain the original clip. Only an empty relevant overlap
// can skip a cut; test both the populated and distant portions.
const cut={x0:3990,y0:1050,x1:4030,y1:1100};
assert.ok(q.rebirthTrailCutMask(cut)>0,'unavailable coverage is conservative');
const alpha=new Uint8ClampedArray(2600*2600*4);
q.buildTrailCutCoverage(alpha);assert.equal(q.rebirthTrailCutMask(cut),0);
alpha[(Math.floor(1070/3)*2600+Math.floor(4010/3))*4+3]=1;
q.buildTrailCutCoverage(alpha);assert.ok(q.rebirthTrailCutMask(cut)>0,'even alpha=1 is real ink');
assert.equal(q.rebirthTrailCutMask({x0:3950,y0:1500,x1:3980,y1:1530}),0);
env.paintedTrails.src='other';assert.ok(q.rebirthTrailCutMask(cut)>0,'source change disables proof');
assert.equal(q.rebirthTrailCutMask({x0:-1,y0:0,x1:10,y1:10}),null,'outer boundary retains original clip');
console.log('Trail alpha proof: empty sampled cut, non-zero coverage, unknown source, outer edge.');
