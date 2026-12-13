'use strict';
const assert=require('node:assert/strict');
const G=require(process.argv[2]||'../grandparents.js');
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),site={kev:{x:0,y:0},kevSeat:{x:0,y:0},nanny:{x:100,y:0},nannySeat:{x:100,y:0},chair:{x:100,y:0},cook:{x:130,y:20}};
function sim({stalled=false,hosted=true}={}){
 let dark=false,unsafe=false,day=41,next=0; const opts={version:1,chair:true,chairAt:site.chair,actors:{kev:{x:0,y:0},nanny:{x:100,y:0}}};
 const book=G.load(opts), host={enabled:()=>true,sites:()=>site,stand:()=>true,night:()=>dark,warm:()=>true,canFire:()=>false,safe:()=>!unsafe,child:()=>null,canBuild:()=>false,canCook:()=>false,food:()=>0,eat:()=>false,save:()=>{},meals:{daytime:()=>day,warm:()=>true,save:()=>{},say:()=>{},leftovers:()=>{},recipe:()=>null},step:(a,b,dt)=>{
 const len=d(a,b),t=stalled?0:Math.min(1,.06*dt/len);
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
 }};
 if(hosted)host.roamGoal=(id,a,i)=>({x:site[id].x+(i%2?-240:240),y:id==='kev'?70:-70});
 const world=G.create(book,host), go=(n,f)=>{for(let i=0;i<n;i++){next+=100;world.tick(100,next);f?.();}};
 return {book,world,go,setDark:()=>dark=true,setDanger:()=>unsafe=true,setSupper:()=>{day=70;Object.assign(book.meal,{slot:1,phase:'ready',portions:6});}};
}
const t=sim(), ids=['kev','nanny'], totals={kev:{},nanny:{}}, last=Object.fromEntries(ids.map(id=>[id,{...site[id]}]));
t.go(1200,()=>{for(const id of ids){
 const a=t.book.actors[id],r=t.world.runtime[id],kind=r.task?.kind;
 if(kind==='roam')assert.ok(d(a,last[id])<=6.001);last[id]={...a};
 if(kind)totals[id][kind]=(totals[id][kind]||0)+1;
}});
for(const id of ids){assert.ok(totals[id].roam>70);assert.ok(Object.entries(totals[id]).some(([k,v])=>['sit','carve'].includes(k)&&v>50));}
const catchRoam=(t)=>{for(let i=0;i<300;i++){t.go(1);if(t.world.runtime.nanny.task?.kind==='roam')return;}assert.fail('no Nanny roam');};
const supper=sim();catchRoam(supper);const before={...supper.book.actors.nanny};supper.setSupper();supper.go(1);assert.equal(supper.world.runtime.nanny.task.kind,'dinner');assert.ok(d(supper.book.actors.nanny,before)<11);supper.go(200);assert.equal(supper.book.meal.served.filter(x=>x==='nanny').length,1);
const dark=sim();catchRoam(dark);dark.setDark();dark.go(1);assert.equal(dark.world.runtime.nanny.task.kind,'sleep');
const danger=sim();catchRoam(danger);danger.setDanger();danger.go(1);assert.equal(danger.world.runtime.nanny.task.kind,'shelter');
const stalled=sim({stalled:true});catchRoam(stalled);stalled.go(13);assert.equal(stalled.world.runtime.nanny.task,null);
const legacy=sim({hosted:false});legacy.go(800);assert.equal(legacy.world.runtime.nanny.roamLeg,0);assert.equal(legacy.world.runtime.kev.roamLeg,0);console.log(JSON.stringify({totals,supper:supper.book.meal.served,checks:['distance/animation','return','meal override','dusk','safety','stuck bailout','backward-compatible host']}));
