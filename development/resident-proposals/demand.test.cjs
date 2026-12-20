'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {observeDetour,recentNeed}=require('./demand.cjs');
const {west,east}=require('./site-survey.json');
// Synthetic observation samples only. The companion Chromium survey used actual map masks.
const mid=4341,good={dry:()=>true,drySegment:()=>true,stonewardDeck:x=>Math.abs(x-mid)<14};
function trace(day,reverse=false){
 const points=[west,{x:west.x,y:4520},{x:east.x,y:4520},east];
 if(reverse)points.reverse();
 const steps=[points[0]];
 for(let i=1;i<points.length;i++){
  const p=points[i],q=points[i-1],n=Math.ceil(Math.hypot(p.x-q.x,p.y-q.y)/12);
  for(let j=1;j<=n;j++)steps.push({x:q.x+(p.x-q.x)*j/n,y:q.y+(p.y-q.y)*j/n});
 }
 return steps.map((p,i)=>({...p,t:120*i,day,resident:'traveller',task:'deliver',autonomous:true,outdoors:true}));
}
function observations(steps,checks=good){
 let track=null,receipts=[];
 for(const p of steps){
  const r=observeDetour(track,p,checks);
  track=r.track;if(r.receipt)receipts.push(r.receipt);
 }
 return receipts;
}

test('only completed opposite-bank detours with a witnessed deck produce evidence',()=>{
 const steps=trace(3);
 a.equal(observations(steps.slice(0,-8)).length,0);
 a.equal(observations(steps,{...good,stonewardDeck:()=>false}).length,0);
 const [there]=observations(steps),[back]=observations(trace(4,true));
 a.deepEqual([there.from,there.to,there.via],['west','east','stoneward']);
 a.deepEqual([back.from,back.to,back.via],['east','west','stoneward']);
 a.ok(there.distance>1100);
});

test('changing chore, unsafe footing, interruption and teleport break continuity',()=>{
 const steps=trace(2);
 const half=Math.floor(steps.length/2);
 for(const update of [
  p=>({...p,task:'idle'}),p=>({...p,outdoors:false}),p=>({...p,autonomous:false}),
  p=>({...p,t:p.t+3000}),p=>({...p,x:p.x+500}),p=>({...p,day:100}),
 ]){
  const broken=steps.map((p,i)=>i===half?update(p):p);
  a.equal(observations(broken).length,0);
 }
 a.equal(observations(steps,{...good,drySegment:(_,p)=>Math.abs(p.x-mid)>16||Math.abs(p.y-4520)>10}).length,0);
});

test('only recent traversals on two different days from the same resident establish need',()=>{
 const [a1]=observations(trace(2)),[a2]=observations(trace(4,true));
 a.equal(recentNeed([a1,a1],'traveller',4),null);
 a.equal(recentNeed([a1,a2],'traveller',3),null);
 a.equal(recentNeed([a1,a2],'traveller',9),null);
 a.equal(recentNeed([a1,{...a2,resident:'amy'}],'traveller',4),null);
 a.equal(recentNeed(JSON.parse(JSON.stringify([a1,a2])),'traveller',4),'long-detour');
});

test('approval consumes only currently valid evidence; older detours cannot trigger building',()=>{
 const {proposalRules}=require('./approval.cjs');
 const catalog={ford:{deck:{art:'bridge',footprint:'ford-pad',cost:{wood:2},stages:2}}};
 const request={site:'ford',layout:'deck',builder:'traveller',reason:'long-detour'};
 const first=observations(trace(2)),second=observations(trace(4,true));
 let evidence=first,day=4;
 const rules=proposalRules(catalog,()=>({permitted:true,clear:true,dryAccess:true,optional:true,worker:'traveller',onSite:true,
  available:true,playerAtPile:true,need:recentNeed(evidence,'traveller',day)}));
 a.equal(rules.offer(undefined,request).reason,'not-ready');
 evidence=[...first,...second];
 const offer=rules.offer(undefined,request);
 a.ok(offer.ok);
 day=9;
 a.equal(rules.decide(offer.book,offer.id,'approve',{wood:4}).reason,'not-ready');
});
