'use strict';
const A=require('node:assert/strict'),K=require('../frosthold-keep-art');
const links=[{id:'royal',x:145,y:48},{id:'tower',x:335,y:48},{id:'dungeon',x:240,y:290}];
A.equal(K.focus({x:240,y:340},links),'Out to the courtyard');
A.equal(K.focus({x:240,y:320},links),'Down to the dungeon');
A.equal(K.focus({x:145,y:74},links),'Royal Chambers');
A.equal(K.focus({x:335,y:74},links),'Watchtower');
A.equal(K.focus({x:145,y:125},links),'');
A.equal(K.focus({x:240,y:200},links),'');
let paths=0,pixels=0;const noop=()=>{};
const ctx={save:noop,restore:noop,beginPath:noop,closePath:noop,
 moveTo:noop,lineTo:noop,rect:noop,clip:noop,ellipse:noop,fill:()=>paths++,
 fillRect(x,y,w,h){A.ok([x,y,w,h].every(Number.isFinite)&&w>0&&h>0);pixels++;},
 createLinearGradient(){return {addColorStop:noop};},createRadialGradient(){return {addColorStop:noop};}};
K.paint(ctx);A.ok(paths>190&&pixels>1400&&pixels<4500);
A.equal(K.width,480);A.equal(K.height,400);
for(const [w,h] of [[844,390],[1024,768],[390,844],[568,320]])A.ok(K.view(w,h).bottom<h-90);
console.log('Frosthold Keep: informative door focus, three real links and exit, bounded deterministic art and original room scale.');

// The repainted exterior is a pinned, compact texture on the original map grid.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const fromRoot=f=>fs.readFileSync(path.join(__dirname,'..',f));
const file='frosthold-exterior-rebirth.webp',webp=fromRoot(file);
A.equal(webp.toString('ascii',0,4),'RIFF');
A.equal(webp.toString('ascii',8,16),'WEBPVP8X');
A.equal(1+webp.readUIntLE(24,3),1536);
A.equal(1+webp.readUIntLE(27,3),1024);
A.ok(webp.length<660*1024,'Mobile texture transfer budget');
const pin=crypto.createHash('sha256').update(webp).digest('hex').slice(0,12);
A.ok(fromRoot('haigen-engine-v588.js').includes(file+'?v=sha-'+pin),'Castle texture is content pinned');
