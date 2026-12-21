'use strict';
const assert=require('node:assert/strict');
const API=require('../camp-mound-walker.js');
const points=[{x:0,y:0},{x:130,y:0},{x:235,y:0}];
function fixture(){
 const w={day:2,lit:true,lamp:true,available:true,last:null,cut:false,notes:[]};
 const route={points,lamp:{id:'dry-post'}};
 const core=API.create({
  active:()=>w.available,day:()=>w.day,lastNight:()=>w.last,markNight:d=>{w.last=d;},
  dry:p=>p.y===0&&p.x>=0&&p.x<=235&&(!w.cut||p.x<95),
  route:()=>route,present:()=>w.lamp,barrier:()=>w.lit,litAt:()=>false,note:(k,a)=>w.notes.push([k,a.x])
 });
 const ticks=(n,cb)=>{for(let i=0;i<n;i++){core.tick(50);cb?.(core.encounter);}};
 return {w,core,ticks};
}
{
 const {w,core,ticks}=fixture();ticks(150);assert.equal(core.encounter,null);assert.equal(w.last,null);
 w.lit=false;ticks(50);assert.equal(w.last,2);assert.equal(w.notes[0][0],'warning');
 ticks(82);assert.ok(core.encounter?.phase==='advance'&&core.encounter.x>90);
 const p=core.encounter.x;w.lit=true;ticks(16);
 assert.ok(core.encounter?.phase==='retreat'&&core.encounter.x<p);
 assert.equal(w.notes.filter(n=>n[0]==='repelled').length,1);ticks(222);
 assert.equal(core.encounter,null);
 w.day=7;w.lit=false;ticks(150);assert.equal(core.encounter,null,'Five nights is inside the cooldown');
 w.day=8;ticks(48);assert.ok(core.encounter);assert.equal(w.last,8);
 console.log('dark approach, warning, standing-light retreat and six-night cooldown');
}
{
 const {w,core,ticks}=fixture();
 w.lit=false;w.available=false;ticks(150);assert.equal(core.encounter,null);
 w.available=true;ticks(110);assert.ok(core.encounter);
 w.lamp=false;ticks(5);
 assert.equal(core.encounter?.cause,'leave');assert.ok(!w.notes.some(n=>n[0]==='repelled'),'removing a lamp is not reported as relighting');
 ticks(160);assert.equal(core.encounter,null);
 console.log('unobserved/distant suppression and lamp-removal fallback');
}
{
 const {w,core,ticks}=fixture();w.lit=false;ticks(72);
 w.cut=true;let escaped=false,movedOntoBlock=false;
 ticks(240,a=>{if(a)movedOntoBlock||=a.x>=95;if(!a)escaped=true;});
 assert.ok(escaped&&!movedOntoBlock);
 console.log('route becoming blocked never crosses the obstruction');
}
