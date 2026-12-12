'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const make=path=>{
 const s=fs.readFileSync(path,'utf8');
 const x=s.slice(s.indexOf('function rebirthWoodlandDistance('),s.indexOf('// Original woodland assets share'));
 const o={rebirthWoodlandMode:true,coastSmooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}};
 o.document={createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:p=>{o.data=p.data;}})})};
 o.paint=vm.runInNewContext(x+';paintRebirthUnderstory',o);
 return (x,y,mode=true)=>{o.data=null;o.rebirthWoodlandMode=mode;let ops=0;o.paint({drawImage(){ops++;}},x,y,512);assert.ok(ops<=1);return o.data;};
};
const b=make(__dirname+'/../haigen-engine-v588.js');
const on=b(512,1024);assert.ok(on.some(v=>v>0));
assert.equal(b(4500,4500),null);assert.equal(b(512,1024,false),null);
const adj=b(1024,1024);
for(let i=0;i<97;i++)assert.deepEqual(on.slice((97*i+96)*4,(97*i+97)*4),adj.slice(97*i*4,97*i*4+4));
const down=b(512,1536);
for(let i=0;i<97;i++)assert.deepEqual(on.slice((97*96+i)*4,(97*96+i+1)*4),down.slice(i*4,(i+1)*4));
console.log('World-fixed chunk boundaries exactly equal; Classic and outside the slice unchanged; one cached composite.');
