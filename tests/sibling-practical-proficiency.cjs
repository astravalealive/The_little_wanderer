'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'haigen.html'),'utf8'),engine=html.match(/<script src="\.\/(haigen-engine-[^"?]+)/)[1],s=fs.readFileSync(path.join(root,engine),'utf8');
const take=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)};
let now=100000,ripe=true,basket=[0,0],woodReady=true,woodAccept=true;
const state={removed:[],harvestedAt:{},berries:0,mushrooms:0,medicinalMushrooms:0,stone:0,stoneDrops:[],tools:{pickaxe:true},boulderHits:{},wood:0,looseWoodTaken:{},gardenSeeds:{carrot:2},gardenSlots:{carrot:[{ready:1}]},fieldKnowledge:{haigen:[],inca:[]}};
const noop=()=>{},c=vm.createContext({state,Date:{now:()=>now},regrowMs:{bush:45000,mushroom:55000},gatheringPose:noop,mindEvent:noop,learnHaigenForage:noop,notify:noop,soundEffect:noop,seeded:()=>.8,
 gardenCrops:['carrot'],gardenCropRipe:()=>ripe&&state.gardenSlots.carrot[0].ready>0,gardenCapacity:()=>1,vegetableBasket:i=>basket[+i],setVegetableBasket:(i,v)=>basket[+i]=v,vegetableBasketLimit:10,gardenCropProgress:()=>1,
 save:noop,incaActor:{},startToolSwing:noop,residentSound:noop,gameFeelImpact:noop,clamp:(n,min,max)=>Math.max(min,Math.min(max,n)),WORLD_MIN:0,WORLD:10000,grandBook:{actors:{kev:{}}},think:noop,
 looseWoodReady:o=>woodReady&&!state.looseWoodTaken[o.seed],woodCarryLimit:30,gainWood:n=>woodAccept?(state.wood+=n,n):0,
 incaBerryUsable:()=>true,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),fieldBook:w=>state.fieldKnowledge[w],recordFieldLesson:noop,incaRemember:noop});
vm.runInContext(take('function harvestGarden(', '\nfunction gardenCropVisualStage')+'\n'+take('function berryReady(', '\n// Physical mining:')+'\n'+take('function breakBoulder(', '\n// Three small painted')+'\n'+take('function claimFallenTimber(', '\nfunction collectLooseWood')+'\n'+take('function harvest(o,worker=', 'function regenerate()')+'\n'+take('function takeIncaBerryHarvest(', '\nfunction incaHelpsNanny'),c);
const skills=w=>JSON.parse(JSON.stringify(c.siblingPracticalSkills(w))),zero={foraging:0,gardening:0,woodcraft:0,stonework:0};
assert.deepEqual(skills('haigen'),zero);assert.deepEqual(skills('inca'),zero);assert.equal(state.siblingPracticalSkills,undefined,'legacy read must not mutate');
assert(!c.earnSiblingProficiency('amy','foraging'));assert(!c.earnSiblingProficiency('haigen','fake'));assert.equal(state.siblingPracticalSkills,undefined);
const bush={type:'bush',id:41,x:10,y:10};assert(c.pickBerries(bush));assert.equal(skills('haigen').foraging,1);assert(!c.pickBerries(bush));assert.equal(skills('haigen').foraging,1);
now+=50000;assert(c.pickBerries(bush,false,'kev'));assert.equal(skills('haigen').foraging,1);assert.deepEqual(skills('inca'),zero);
const fungi={seed:42};assert(c.pickWoodlandFungi(fungi,true));assert(!c.pickWoodlandFungi(fungi,true));assert.equal(skills('inca').foraging,1);
now+=50000;const mind={inventory:{},harvested:{}};assert(!c.takeIncaBerryHarvest(bush,{x:800,y:800},mind,'real'));assert.equal(skills('inca').foraging,1);assert(c.takeIncaBerryHarvest(bush,{x:10,y:10},mind,'real'));assert.equal(mind.inventory.berries,2);assert(!c.takeIncaBerryHarvest(bush,{x:10,y:10},mind,'real'));assert.equal(skills('inca').foraging,2);
const tree={type:'tree',id:100};assert(c.harvest(tree,'inca'));assert(c.harvest(tree,'inca'));assert.equal(skills('inca').woodcraft,1);assert(c.harvest({type:'flower',id:101},'amy'));assert.equal(skills('haigen').foraging,1);
const log={seed:88};woodAccept=false;assert(!c.claimFallenTimber(log,'haigen'));assert.equal(skills('haigen').woodcraft,0);woodAccept=true;assert(c.claimFallenTimber(log,'haigen'));assert(!c.claimFallenTimber(log,'haigen'));assert.equal(skills('haigen').woodcraft,1);
assert(c.harvestGarden('carrot',0,true));assert(!c.harvestGarden('carrot',0,true));assert.equal(skills('inca').gardening,1);assert.equal(skills('haigen').gardening,0);
const rock={type:'rock',id:3,x:10,y:10};assert(c.breakBoulder(rock));assert(c.breakBoulder(rock));assert.equal(skills('haigen').stonework,0);assert(c.breakBoulder(rock));assert.equal(skills('haigen').stonework,1);assert(!c.breakBoulder(rock));const piece=state.stoneDrops[0];assert(c.collectStonePiece(piece,true));assert(!c.collectStonePiece(piece,true));assert.equal(skills('inca').stonework,1);
const old=JSON.stringify(state.siblingPracticalSkills);state.siblingPracticalSkills=JSON.parse(old);assert.equal(JSON.stringify(state.siblingPracticalSkills),old);assert.match(c.siblingPracticalPanel('inca'),/Foraging: 2/);
state.siblingPracticalSkills={haigen:{foraging:998,woodcraft:-2,gardening:'123',stonework:1.5},inca:{foraging:7}};assert(c.earnSiblingProficiency('haigen','foraging'));assert(!c.earnSiblingProficiency('haigen','foraging'));assert.deepEqual(skills('haigen'),{...zero,foraging:999});assert.equal(skills('inca').foraging,7);
console.log('PASS successful work earns only the actual sibling’s bounded practical proficiency: manual and personal berries, fungi, tree, timber, crops, final rock strike, unique stone, stale/remote/adult/invalid/cap cases.');
