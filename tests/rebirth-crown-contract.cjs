'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(process.env.REBIRTH_ENGINE||path.join(__dirname,'../../haigen-engine-v588.js'),'utf8');
const start=source.indexOf('function rebirthCrownLight('),end=source.indexOf('function rebirthMaterialArt(',start);
assert.ok(start>0&&end>start);
const coastSmooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const run=vm.runInNewContext(source.slice(start,end)+'\nrebirthCrownLight',{coastSmooth});
const w=576,h=384,im=new Uint8ClampedArray(w*h*4),before=new Uint8ClampedArray(w*h*4);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4,green=(x%192)%11!==0;
 before.set(green?[95,120,54,((x%192)+(y%192))%7===0?0:195]:[90,84,80,195],i);
}
im.set(before);run(im,w,h,true);
let changed=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4;
 assert.equal(im[i+3],before[i+3]);
 const isolated=(y%192)/191>=.64||(y>=192&&x<384)||!before[i+3]||(x%192)%11===0;
 const same=im[i]===before[i]&&im[i+1]===before[i+1]&&im[i+2]===before[i+2];
 if(isolated)assert.ok(same,`untouched region at ${x}, ${y}`);
 if(!same)changed++;
}
assert.ok(changed>55000);
for(const [dx,dy] of [[192,0],[384,0],[384,192]]){
 for(const [x,y] of [[7,0],[61,14],[114,54],[185,29]]){
  const at=(x,y)=>(y*w+x)*4;
  const a=at(x,y),b=at(x+dx,y+dy);
  assert.deepEqual(Array.from(im.slice(a,a+3),(v,i)=>v-before[a+i]),Array.from(im.slice(b,b+3),(v,i)=>v-before[b+i]));
 }
}
const isolated=new Uint8ClampedArray([98,123,56,255]);run(isolated,1,1,false);assert.ok(isolated[0]>98);
console.log(`PASS crown local light, ${changed} changed foliage pixels; all alpha, rocks and lower trunks byte-identical`);
