'use strict';
// Summarize Chrome CPU samples, not GPU work. The companion timing run
// defines the camp/route/wreck boundaries (start capture immediately before camp).
const fs=require('node:fs'),p=require('node:path');
const dir=process.argv[2];if(!dir)throw Error('Usage: node read-profile.cjs <profile output directory>');
const {nodes,samples,timeDeltas}=JSON.parse(fs.readFileSync(p.join(dir,'cpu-profile.json')));
const {phases}=JSON.parse(fs.readFileSync(p.join(dir,'timing.json')));
const parents=new Map(),lookup=new Map(nodes.map(n=>[n.id,n]));
for(const n of nodes)for(const c of n.children||[])parents.set(c,n.id);
const selected=['camp_idle','touch_route','wreck_idle'];
const ends=selected.map((_,i)=>selected.slice(0,i+1).reduce((n,k)=>n+phases[k].totalMs,0));
const stats=Object.fromEntries(selected.map(k=>[k,{draw:0,trace:new Map(),self:new Map()}]));
const label=n=>n.callFrame.functionName||'(anonymous)';
let elapsed=0;
const bump=(m,k,w)=>m.set(k,(m.get(k)||0)+w);
for(let i=0;i<samples.length;i++){
 const w=(timeDeltas[i]||0)/1000;elapsed+=w;
 // Long gaps are not time owned by a sampled JavaScript frame.
 if(w>10||w<=0)continue;
 const phase=selected[ends.findIndex(e=>e>=elapsed)];
 if(!phase)continue;
 const frames=[];
 for(let id=samples[i];id;id=parents.get(id))frames.push(lookup.get(id));
 if(!frames.some(n=>label(n)==='draw'&&n.callFrame.url?.includes('haigen-engine')))continue;
 const row=stats[phase];row.draw+=w;
 const distinct=new Set(frames.filter(n=>n.callFrame.url?.includes('haigen-engine'))
  .map(label).filter(k=>k!=='draw'&&k!=='(anonymous)'));
 for(const k of distinct)bump(row.trace,k,w);
 bump(row.self,label(frames[0]),w);
}
const rank=m=>[...m].sort(([,a],[,b])=>b-a).slice(0,20).map(([k,n])=>[k,Math.round(n)]);
console.log(JSON.stringify(Object.fromEntries(selected.map(k=>[k,{sampledDrawMs:Math.round(stats[k].draw),inclusive:rank(stats[k].trace),leaf:rank(stats[k].self)}])),null,2));
