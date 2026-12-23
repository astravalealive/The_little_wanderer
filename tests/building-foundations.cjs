'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('haigen-engine-v588.js','utf8');
const slice=(a,b)=>{const start=s.indexOf(a),end=s.indexOf(b,start);assert(start>=0&&end>start);return s.slice(start,end)};
const code=slice('function buildingDryFoundation(o){','function buildingSurveyCheck(o){')+slice('function validEditorSurface(x,y,kind,','function worldEditorPlace(');
const ctx=vm.createContext({saltwickArt:{homeSpec:o=>o?.id===280019?{w:680,ax:340,wallLeft:307,wallRight:307,depth:84,doorHalf:43}:null},
drySceneryGround:(x,y,margin=0)=>x>=margin, islandDepth:()=>200,easternRiverDepth:()=>200,worldEditorGroundKinds:new Set(['path'])});
vm.runInContext(code,ctx);
const run=x=>vm.runInContext(x,ctx);
assert.equal(run("validEditorSurface(40,0,'hamlet-house')"),false,'dry centre and wet house edge rejected');
assert.equal(run("validEditorSurface(150,0,'hamlet-house')"),true);
assert.equal(run("validEditorSurface(330,0,'hamlet-cottage',{id:280019})"),false,'actual broad sill rejected even where collision wall clears');
assert.equal(run("validEditorSurface(396,0,'hamlet-cottage',{id:280019})"),true);
assert.equal(run("validEditorSurface(-100,0,'bridge')"),true,'functional crossing retains water exception');
assert.equal(run("validEditorSurface(-100,0,'lighthouse')"),true,'intentional lighthouse retained');
assert.equal(run("validEditorSurface(50,0,'path')"),true,'ordinary path behaviour preserved');
console.log('PASS full foundation and door-apron placement guard; wet edge rejected, dry move allowed, intentional water features unchanged.');
