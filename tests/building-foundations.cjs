'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('haigen-engine-v588.js','utf8');
const slice=(a,b)=>{const start=s.indexOf(a),end=s.indexOf(b,start);assert(start>=0&&end>start);return s.slice(start,end)};
const code=slice('function buildingFoundationBox(o,g){','function buildingSurveyCheck(o,source=null){')+slice('function validEditorSurface(x,y,kind,','function worldEditorPlace(');
const ctx=vm.createContext({southernRiverTerrainReady:false,southernRiver:{bridgeApproach:(x,y,margin)=>Math.abs(x-900)<=margin},saltwickArt:{homeSpec:o=>o?.id===280019?{w:680,ax:340,wallLeft:307,wallRight:307,depth:84,doorHalf:43}:null},
drySceneryGround:(x,y,margin=0)=>x>=margin, islandDepth:()=>200,easternRiverDepth:()=>200,worldEditorGroundKinds:new Set(['path'])});
vm.runInContext(code,ctx);
const run=x=>vm.runInContext(x,ctx);
assert.equal(run("validEditorSurface(40,0,'hamlet-house')"),false,'dry centre and wet house edge rejected');
assert.equal(run("validEditorSurface(150,0,'hamlet-house')"),true);
assert.equal(run("validEditorSurface(330,0,'hamlet-cottage',{id:280019})"),false,'actual broad sill rejected even where collision wall clears');
assert.equal(run("validEditorSurface(396,0,'hamlet-cottage',{id:280019})"),true);
// Exact source civic geometry must survive a disposable offset. This
// intentionally dry centre would pass a small generic shed, but not the
// authored 430-wide boat shed with its asymmetric sill anchor.
assert.equal(run("buildingDryFoundation({id:280009,type:'hamlet-boathouse',x:200,y:0})"),'');
assert.match(run("buildingDryFoundation({id:280009,type:'hamlet-boathouse',x:200,y:0},{w:430,ax:240,wallLeft:235,wallRight:185,depth:76,doorHalf:54})"),/Foundation reaches water/);

assert.equal(run("validEditorSurface(-100,0,'bridge')"),true,'functional crossing retains water exception');
assert.equal(run("validEditorSurface(-100,0,'lighthouse')"),true,'intentional lighthouse retained');
assert.equal(run("validEditorSurface(50,0,'path')"),true,'ordinary path behaviour preserved');
run('southernRiverTerrainReady=true');
assert.equal(run("validEditorSurface(900,0,'hamlet-house')"),false,'no buildings at new bridge approach');
assert.equal(run("validEditorSurface(900,0,'lantern')"),false,'no torch on new approach');
assert.equal(run("validEditorSurface(1200,0,'hamlet-house')"),true,'dry alternate placement allowed');
console.log('PASS full foundation and door-apron placement guard; wet edge rejected, dry move allowed, intentional water features unchanged.');
