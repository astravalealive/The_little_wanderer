'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const engine=fs.readFileSync(process.argv[2]||path.join(__dirname,'../haigen-engine-v588.js'),'utf8');
function section(start,end){
 const a=engine.indexOf(start),b=engine.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,`missing production section: ${start}`);
 return engine.slice(a,b);
}
const trunk={id:136,x:492,y:610,type:'tree'},sameBucket={id:137,x:545,y:640,type:'tree'};
const objects=[trunk,sameBucket],solidCells=new Map();
const host=vm.createContext({objects,solidCells,solidCellSize:128,saltwickRouteGroundRevision:0,
 saltwickVergeHidden:new Set(),worldEditorHidden:new Set(),worldEditorData:{moves:{},placed:[]},
 solidTypes:new Set(['tree']),sacredGroveClear:()=>false,habitatClearance:()=>false,
 beachScenerySolid:()=>true,landSceneryFootprint:()=>true,emberApproachClutter:()=>false,expandedRegion:()=>null,
 window:{__haigenTrailsReady:false},tidySceneryPlacement(){trunk.x=531;}});
vm.runInContext(section('const sceneryChunkSize=512;','// Only authored points of interest')+
 section('let sceneryTidied=false;','function solidRadius(o)'),host);
const exists=(x,y,o)=>host.sceneryInView(x,y,0,0).includes(o);
assert.ok(exists(492,610,trunk),'the initial chunk is warm before trail art loads');
host.window.__haigenTrailsReady=true;
host.rebuildWorldEditorSolids();
assert.equal(objects.length,2);
assert.ok(exists(531,610,trunk),'a late trail tidy puts the trunk in its current camera/resource chunk');
assert.equal(exists(492,610,trunk),false,'old camera chunk no longer returns the trunk');
assert.deepEqual(Array.from(host.sceneryInView(531,610,35,35),o=>o.id),[136,137],'stable object order and identity');
assert.ok(solidCells.get('4,4').includes(trunk),'the collision bucket contains the same object');
trunk.x=1032;host.worldEditorData.moves[136]={x:1032,y:610};host.rebuildWorldEditorSolids();
assert.ok(exists(1032,610,trunk),'moving the same editor object also refreshes its chunk');
assert.equal(exists(531,610,trunk),false);
assert.ok(exists(545,640,sameBucket));
assert.ok(solidCells.get('8,4').includes(trunk));
console.log('Scenery: warm index, late trail relocation, editor movement, object identity/order and collision buckets passed.');
