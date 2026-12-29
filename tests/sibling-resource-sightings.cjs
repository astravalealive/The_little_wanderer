'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'haigen.html'),'utf8'),name=html.match(/<script src="\.\/(haigen-engine-[^"?]+)/)[1],s=fs.readFileSync(path.join(root,name),'utf8');
const take=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)};
let now=1000,ready=true,outside=true,visible=true,valid=true,world=[{id:41,type:'bush',x:10,y:10},{id:42,type:'flower',x:20,y:20}],seenChecks=0;
const h={x:0,y:0},i={x:1000,y:1000,napping:false};
const state={...h,fieldKnowledge:{haigen:[{key:'berries:0:0',kind:'berries',source:'experience',x:0,y:0}],inca:[]},residentClock:0,removed:[],resting:false};
const c=vm.createContext({state,Date:{now:()=>now},siblingSenseActor:who=>who==='haigen'?state:i,siblingSenseOutside:()=>outside,
 woodlandSightFrom:a=>({scenery:world.filter(o=>!state.removed.includes(o.id)),sees:o=>{seenChecks++;return visible&&Math.hypot(a.x-o.x,a.y-o.y)<80}}),
 teamSceneryOK:()=>valid,flowerHasHabitat:()=>true,berryReady:()=>ready,worldEditorHidden:new Set(),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)});
vm.runInContext(take('function fieldBook(who){','\nlet incaTrailChecked=')+'\n'+take('const haigenForageKinds=','\nfunction haigenForageValid'),c);
const tick=(who='haigen')=>{state.residentClock+=2100;now+=2100;return c.observeSiblingResources(who);};
const harvestBefore=JSON.stringify(state.fieldKnowledge);
const find=id=>state.resourceSightings.haigen.find(e=>e.resourceId===id);
assert(tick());assert.equal(find(41).status,'productive');assert.equal(find(42).status,'productive');assert.equal(c.resourceSightingBias('haigen',world[0]),45);
assert.equal(c.resourceSightingBias('inca',world[0]),0);assert.equal(tick('inca'),false);
const first=JSON.stringify(state.resourceSightings.haigen);assert.equal(tick(),false);assert.equal(JSON.stringify(state.resourceSightings.haigen),first);
ready=false;visible=false;assert.equal(tick(),false);assert.equal(find(41).status,'productive','no unseen depletion knowledge');
visible=true;state.resting=true;assert.equal(tick(),false);state.resting=false;outside=false;assert.equal(tick(),false);outside=true;
assert(tick());assert.equal(find(41).status,'depleted');assert.equal(c.resourceSightingBias('haigen',world[0]),0);
ready=true;assert(tick());assert.equal(find(41).status,'productive');
state.removed=[42];visible=false;assert.equal(tick(),false);visible=true;assert(tick());assert.equal(find(42).status,'depleted');
assert.equal(c.resourceSightingBook('inca').length,0,'independent facts');
assert.equal(JSON.stringify(state.fieldKnowledge),harvestBefore,'observation did not mutate any earned or spoken knowledge');
assert.equal(state.fieldKnowledge.haigen[0].source,'experience','preserve genuine harvest');
const snapshot=JSON.parse(JSON.stringify(state.resourceSightings));state.resourceSightings=snapshot;
assert.equal(c.resourceSightingBias('haigen',world[0]),45,'persisted data restores exact familiarity');assert.equal(c.resourceSightingBias('haigen',{...world[0],x:100}),0);
for(let n=0;n<60;n++){world=[{id:100+n,type:'bush',x:10,y:10}];tick();}
assert.equal(state.resourceSightings.haigen.length,18);assert.equal(JSON.stringify(state.fieldKnowledge),harvestBefore);
state.fieldKnowledge.inca=Array.from({length:100},(_,n)=>({key:'legacy:'+n,kind:'legacy'}));const fullBook=JSON.stringify(state.fieldKnowledge);assert(c.rememberResourceSighting('inca',{id:777,type:'bush',x:0,y:0},'productive'));assert.equal(JSON.stringify(state.fieldKnowledge),fullBook);assert.equal(c.resourceSightingBook('inca').length,1);
const before=seenChecks;assert.equal(c.observeSiblingResources('haigen'),false);assert.equal(seenChecks,before,'scan cooldown');
assert(!s.slice(s.indexOf("function shareFieldLessons()"),s.indexOf("// Firsthand resource knowledge")).includes("resourceSightingBook"),"no automatic copying of observation to peer");
console.log('PASS personal bounded resource sightings: observed depletion/regrowth, true return, no remote knowledge, sleep/indoor, exact save identity, stable harvest memory, capacity and cooldown.');
