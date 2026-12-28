'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../haigen-engine-v588.js'),'utf8');
const begin=source.indexOf('const WORLD_NOTICE_LIMIT='),end=source.indexOf('}function memory(s)',begin)+1;
assert.ok(begin>0&&end>begin);
let panel=false,clock=0,serial=0; const timers=new Map(), classes=new Set(),toast={textContent:'',style:{setProperty(){},removeProperty(){}},classList:{contains:x=>classes.has(x),add:x=>classes.add(x),remove:x=>classes.delete(x)}};
const sandbox={$:()=>toast,document:{body:{classList:{contains:()=>false}}},addEventListener(){},clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),uiPanelOpen:()=>panel,toastTimer:0,
 setTimeout(fn,delay){let id=++serial;timers.set(id,{fn,at:clock+delay,delay});return id;},clearTimeout(id){timers.delete(id);}};
vm.createContext(sandbox);vm.runInContext(source.slice(begin,end)+';globalThis.proof={notify,silenceWorldToast,snapshot:()=>({current:currentWorldNotice,queue:pendingWorldNotices.map(x=>x.text),overflow:worldNoticeOverflow,recent:overflowWorldNoticeRecent.length,limit:WORLD_NOTICE_LIMIT,timer:toastTimer})}',sandbox);
const p=sandbox.proof,notify=p.notify,snap=()=>JSON.parse(JSON.stringify(p.snapshot())),shown=()=>toast.classList.contains('show');
function advance(){assert.equal(timers.size,1);const [id,t]=timers.entries().next().value;timers.delete(id);clock=t.at;t.fn();return toast.textContent}
notify('First direct action');const first=snap().timer;notify('First direct action');assert.equal(snap().timer,first);
notify('Unique passive event',{passive:true});notify('Unique passive event',{passive:true});assert.equal(snap().timer,first);assert.deepEqual(snap().queue,['Unique passive event']);
notify('Different direct action');assert.equal(toast.textContent,'Different direct action');assert.notEqual(snap().timer,first);assert.deepEqual(snap().queue,['Unique passive event','First direct action']);
const active=snap().timer;for(let i=0;i<10000;i++){notify('Unique passive event',{passive:true});notify('Different direct action');}assert.equal(snap().timer,active);assert.equal(timers.size,1);assert.equal(snap().queue.length,2);
assert.equal(advance(),'First direct action');assert.equal(advance(),'Unique passive event');advance();assert.equal(shown(),false);assert.equal(timers.size,0);
notify('Holding direct');for(let i=0;i<12;i++)notify('Background '+i,{passive:true});assert.equal(snap().queue.length,12);notify('Urgent direct');assert.equal(toast.textContent,'Urgent direct');assert.equal(snap().queue.length,12);assert.equal(snap().overflow,1);assert.ok(snap().queue.includes('Holding direct'));
notify('Background 13',{passive:true});for(let i=0;i<10000;i++)notify('Background 13',{passive:true});assert.equal(snap().overflow,2);assert.equal(snap().recent,2);assert.equal(timers.size,1);
let seen=[];while(timers.size) {advance();if(shown())seen.push(toast.textContent);}assert.equal(seen[0],'Holding direct');assert.equal(seen.filter(x=>x.startsWith('Background ')).length,11);assert.match(seen.at(-1),/More world notices \(2\)/);assert.equal(snap().queue.length,0);assert.equal(snap().overflow,0);
notify('First');notify('Background',{passive:true});panel=true;advance();assert.equal(shown(),false);assert.equal(timers.size,0);assert.equal(snap().queue.length,0);notify('Quiet in panel');assert.equal(shown(),false);assert.equal(toast.textContent,'Quiet in panel');panel=false;
notify('First after close');notify('Pending',{passive:true});p.silenceWorldToast();assert.equal(timers.size,0);assert.equal(shown(),false);assert.equal(snap().queue.length,0);
notify('Flood');for(let i=0;i<2000;i++)notify('Unique '+i,{passive:true});assert.equal(snap().queue.length,12);assert.equal(snap().recent,12);assert.equal(snap().overflow,999);assert.equal(timers.size,1);while(timers.size)advance();assert.match(toast.textContent,/999\+/);
console.log('PASS exact engine queue: 20,000 repeat calls do not refresh timer or fill queue, 13 unique visible in priority order, bounded overflow, quiet menus/reset, one timer and no state access.');
