'use strict';
const assert=require('node:assert/strict');
const api=require('../northern-prey.js'),wolves=require('../wolf-ecology.js'),adapter=require('../wolf-ecology-host.js');
const settings={
 id:'northwoods',deer:{cap:16,floor:5},hare:{cap:22,floor:7},
 sites:[
  {id:'birch-grove',x:190,y:72,capacity:100,initial:100,grow:30,species:['deer']},
  {id:'heath-edge',x:310,y:114,capacity:130,initial:130,grow:35,species:['hare']},
  {id:'old-meadow',x:250,y:280,capacity:60,initial:40,grow:14,species:['deer','hare']}
 ]
};
const world={ground:(region,p)=>region==='northwoods'&&p.x>=0&&p.x<=420&&p.y>=0&&p.y<=350&&!(p.x>=230&&p.x<=237&&p.y>=180&&p.y<=250)};
const round=x=>JSON.parse(JSON.stringify(x));
const anchor=(kind,sites=settings.sites)=>sites.find(p=>p.species.includes(kind));
const founding=(kind,n)=>{
 const p=anchor(kind);
 return Array.from({length:n},(_,i)=>({region:settings.id,species:kind,sex:i%2?'f':'m',age:(kind==='hare'?7:10)+i%5,
   x:p.x+(i%5)-2,y:p.y+((i*3)%5)-2,legacyId:kind+'-legacy-'+i}));
};
const initial=[...founding('deer',9),...founding('hare',13)];
const create=(more={})=>api.create({regions:[settings],founders:initial,world,...more});
const rig=create();
const reload=(g,more={})=>create({saved:round(g.snapshot()),...more});
function conserve(c){
 for(const q of c.census()){
  for(const [kind,stats] of Object.entries(q.counts)){
   const p=q.population[kind];
   assert.equal(stats.adults+stats.juveniles,p.founders+p.births+p.immigrants-Object.values(p.deaths).reduce((n,k)=>n+k,0));
   assert.ok(stats.adults+stats.juveniles<=stats.cap);
  }
  assert.equal(q.food.initial+q.food.grown-q.food.eaten,Object.values(q.plants).reduce((n,k)=>n+k,0));
 }
 const identities=new Set(c.prey(settings.id).map(x=>x.id+':'+x.generation));
 assert.equal(identities.size,c.prey(settings.id).length);
 assert.deepEqual(reload(c).snapshot(),c.snapshot());
}
function day(c,d){assert.ok(c.advance(d).advanced>=0);conserve(c);}
assert.equal(rig.slots(settings.id).length,38);
assert.equal(rig.prey(settings.id).length,22);
assert.equal(rig.prey('elsewhere').length,0);
assert.ok(rig.prey(settings.id).some(x=>x.legacyId==='deer-legacy-0'));
const f=rig.prey(settings.id).find(x=>x.species==='deer');
assert.deepEqual(rig.forageIntent(f.id,f.generation),{site:'birch-grove',x:190,y:72,reason:'forage'});
assert.equal(rig.move(f.id,f.generation,{x:300,y:300},150),false,'no long-range warp');
assert.equal(rig.move(f.id,f.generation+1,{x:180,y:70},220),false,'stale actor never moves recycled slot');
assert.equal(rig.move(f.id,f.generation,{x:194,y:72},220),true);
const pointAtMove=rig.prey(settings.id).find(x=>x.id===f.id);
assert.equal(pointAtMove.x,194);

let one=rig.snapshot().regions[0].plants['birch-grove'];day(rig,2);
assert.ok(rig.census()[0].food.eaten>0);assert.ok(rig.snapshot().regions[0].plants['birch-grove']<one);
for(let d=3;d<=26;d++)day(rig,d);
assert.ok(rig.census()[0].population.deer.births>=2);
assert.ok(rig.census()[0].population.hare.births>=3);
assert.ok(rig.census()[0].population.deer.matured>=2);
const newborn=rig.prey(settings.id).find(x=>x.ageClass==='juvenile');
if(newborn)assert.equal(rig.move(newborn.id,newborn.generation,{x:newborn.x+35,y:newborn.y},250),false,'young stay by den even on long legal move');
const mature=rig.prey(settings.id).find(x=>x.ageClass==='adult'&&x.species==='deer');
const tx={seq:1,preyId:mature.id,generation:mature.generation,species:mature.species,region:mature.region,x:mature.x,y:mature.y,floor:5};
assert.equal(rig.compareAndCommit({...tx,x:mature.x+5},()=>true),false,'stale geometry cannot debit');
assert.equal(rig.compareAndCommit(tx,()=>false),false);
assert.equal(rig.compareAndCommit(tx,()=>{throw Error('host fail') }),false);
assert.ok(rig.prey(settings.id).some(x=>x.id===mature.id&&x.generation===mature.generation));
assert.equal(rig.compareAndCommit(tx,proof=>{
 assert.equal(proof.before-proof.after,1);assert.equal(proof.generation,mature.generation);
 assert.equal(rig.recordDeath(mature.id,mature.generation,'injury'),false,'no competing write in the receipt lock');
 return true;
}),true);
assert.equal(rig.compareAndCommit(tx,()=>true),false);
assert.equal(rig.compareAndCommit({...tx,seq:2},()=>true),false,'new sequence does not resurrect a retired generation');
assert.equal(rig.prey(settings.id).some(x=>x.id===mature.id&&x.generation===mature.generation),false);
assert.equal(rig.census()[0].population.deer.deaths.predation,1);
const afterKill=rig.snapshot();
const revived=reload(rig);
assert.deepEqual(revived.snapshot(),afterKill);assert.equal(revived.compareAndCommit(tx,()=>true),false);
for(let d=27;d<=78;d++)day(revived,d);
assert.ok(revived.census()[0].population.deer.deaths.age>0&&revived.census()[0].population.hare.deaths.age>0);
const later=revived.prey(settings.id).find(x=>x.id===mature.id);
if(later){assert.ok(later.generation>mature.generation);assert.equal(revived.compareAndCommit({...tx,seq:3},()=>true),false);}
assert.throws(()=>create({saved:{...afterKill,nextGeneration:1}}),/generation|retired/);
assert.throws(()=>create({saved:{...afterKill,version:5}}),/keep existing/);

const scarceSettings={...settings,sites:settings.sites.map(p=>({...p,initial:0,grow:0}))};
const scarce=create({regions:[scarceSettings]});
assert.equal(scarce.forageIntent(f.id,f.generation),null);
scarce.advance(14);
assert.equal(scarce.prey(settings.id).length,0);
assert.equal(scarce.census()[0].population.hare.deaths.starvation,13);
assert.equal(scarce.census()[0].population.deer.deaths.starvation,9);
const noRespawn=create({regions:[scarceSettings],saved:scarce.snapshot()});
assert.equal(noRespawn.prey(settings.id).length,0);
assert.equal(noRespawn.advance(1234,{canImmigrate:()=>true}).advanced,api.MAX_CATCHUP);
assert.equal(noRespawn.prey(settings.id).length,0,'no comeback without an actual food source');
const empty=create({founders:[]});empty.advance(11,{canImmigrate:()=>true});
assert.equal(empty.prey(settings.id).length,0);
empty.advance(12,{canImmigrate:r=>r.species==='hare'&&r.to.x===310});
assert.deepEqual(empty.prey(settings.id).map(x=>x.species),['hare']);
assert.equal(empty.census()[0].population.hare.immigrants,1);
assert.equal(empty.census()[0].population.hare.births,0,'can only breed with a real pair');
empty.advance(24,{canImmigrate:r=>r.species==='hare'});
assert.equal(empty.census()[0].population.hare.immigrants,2);
assert.equal(new Set(empty.prey(settings.id).map(a=>a.sex)).size,2);

const reserve=create({founders:[...founding('deer',6),...founding('hare',8)]});
let seq=1;
for(const kind of ['deer','hare']){
 const q=reserve.census()[0].counts[kind];
 const list=reserve.prey(settings.id).filter(x=>x.species===kind);
 for(let i=0;i<list.length;i++){
  const p=list[i],ok=reserve.compareAndCommit({...p,seq:seq++,preyId:p.id,floor:0},()=>true);
  assert.equal(ok,i<q.adults-q.floor,'authoritative configured floor cannot be bypassed by caller');
 }
}
assert.deepEqual([reserve.census()[0].counts.deer.adults,reserve.census()[0].counts.hare.adults],[5,7]);
conserve(reserve);

const separated=create({founders:[
 ...founding('deer',1),{...founding('deer',1)[0],sex:'f',legacyId:'deer-separate',x:250,y:280}
]});
separated.advance(14);
assert.equal(separated.census()[0].population.deer.births,0,'full adults cannot breed from different forage sites');
const apart=separated.prey(settings.id).find(a=>a.sex==='f');
for(const next of [{x:250,y:270},{x:220,y:270},{x:210,y:250},{x:210,y:220},{x:210,y:190},{x:210,y:160},{x:210,y:130},{x:210,y:100},{x:195,y:79}])
 assert.equal(separated.move(apart.id,apart.generation,next,250),true);
separated.advance(20);
assert.ok(separated.census()[0].population.deer.births>=2,'parent route made a real breeding pair');
const nursing=separated.prey(settings.id).filter(x=>x.species==='deer'&&x.ageClass==='juvenile');
assert.ok(nursing.length>0);
for(const u of separated.prey(settings.id).filter(x=>x.ageClass==='adult'))assert.ok(separated.recordDeath(u.id,u.generation,'injury'));
separated.advance(24);
assert.ok(separated.census()[0].population.deer.deaths.starvation>=nursing.length,'dependent young need a real fed parent');
conserve(separated);

const wolfPack=wolves.load(null,{packs:[{id:'northern-pack',cap:7}],founders:[
 {id:'rowan',pack:'northern-pack',age:12,sex:'m'},
 {id:'moss',pack:'northern-pack',age:13,sex:'f'}
]});
let co=create();let h;
const habitat={pack:'northern-pack',region:settings.id,den:{x:135,y:68},preyIds:co.slots(settings.id),floors:{deer:5,hare:7},minSurplus:2};
const grounds=(_,p)=>world.ground(settings.id,p);
const instantiate=(saved=null)=>adapter.create({ecologyAPI:wolves,ecology:wolfPack,saved,habitats:[habitat],world:{
 prey:id=>co.prey(id),ground:grounds,path:(pack,a,b)=>[b],compareAndCommit:(tx,settle)=>co.compareAndCommit(tx,settle)
}});
h=instantiate();
assert.equal(h.checkHabitat('northern-pack').viable,true);
let highest=0,daysViable=0;
for(let d=1;d<=115;d++){
 for(let frame=0;frame<210;frame++)h.tick(100);
 co.advance(d,{canImmigrate:({region,site})=>region===settings.id&&['birch-grove','heath-edge'].includes(site)});
 wolves.advance(wolfPack,d,{canImmigrate:g=>g.pack==='northern-pack'&&g.from==='frontier'&&h.checkHabitat(g.pack).viable});
 const stats=co.census()[0];
 assert.equal(stats.population.deer.deaths.predation,wolfPack.ledger.kills.deer);
 assert.equal(stats.population.hare.deaths.predation,wolfPack.ledger.kills.hare);
 highest=Math.max(highest,stats.population.deer.deaths.predation+stats.population.hare.deaths.predation);
 daysViable+=Number(h.checkHabitat('northern-pack').viable);
 if(d%8===0){
  const wt=h.snapshot(),ct=co.snapshot();
  co=create({saved:ct});h=instantiate(wt);
  assert.equal(h.snapshot().clock,wt.clock);
  conserve(co);
 }
}
assert.ok(highest>20,'live rotating population actually supplied prey, not unlimited meat');
assert.ok(daysViable>45,'measured viable days under bounded turn pressure; no claim every day');
assert.ok(co.census()[0].population.hare.births>0&&co.census()[0].population.deer.births>0);
const dispersed={id:'northwoods',deer:{cap:20,floor:6},hare:{cap:28,floor:8},
 sites:[
  {id:'north-birch',x:3200,y:-3450,species:['deer'],capacity:78,initial:72,grow:26},
  {id:'low-birch',x:3500,y:-3180,species:['deer'],capacity:75,initial:70,grow:24},
  {id:'upper-heath',x:3320,y:-3270,species:['hare'],capacity:70,initial:60,grow:23},
  {id:'sunny-bank',x:3700,y:-3030,species:['hare'],capacity:72,initial:65,grow:24}
 ]};
const snow={ground:(r,p)=>r===dispersed.id&&p.x>=3000&&p.x<=4600&&p.y>=-3600&&p.y<=-2450};
const mixed=dispersed.sites.flatMap((p,j)=>{
 const kind=p.species[0],n=kind==='deer'?[7,6][j]:8;
 return Array.from({length:n},(_,i)=>({region:dispersed.id,species:kind,sex:i%2?'f':'m',age:(kind==='deer'?9:6)+i%4,x:p.x+(i%5-2)*4,y:p.y+2*(i%3-1)}));
});
const pair=wolves.load(null,{packs:[{id:'snow-pack',cap:7}],founders:[
 {id:'northern-f',pack:'snow-pack',sex:'f',age:11},{id:'northern-m',pack:'snow-pack',sex:'m',age:11}
]});
let band=api.create({regions:[dispersed],founders:mixed,world:snow});
assert.equal(band.census()[0].counts.deer.adults,13);assert.equal(band.census()[0].counts.hare.adults,16);
let winter;
const winterHabitat={pack:'snow-pack',region:dispersed.id,den:{x:3140,y:-3320},preyIds:band.slots(dispersed.id),floors:{deer:6,hare:8}};
const winterHost=saved=>adapter.create({ecologyAPI:wolves,ecology:pair,saved,habitats:[winterHabitat],world:{
 prey:r=>band.prey(r),ground:(_,p)=>snow.ground(dispersed.id,p),
 path:(_,a,b)=>gap(a,b)>680?[{x:(a.x+b.x)/2,y:(a.y+b.y)/2},b]:[b],compareAndCommit:(tx,settle)=>band.compareAndCommit(tx,settle)
}});
function gap(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
winter=winterHost();
let resilient=0,total=0;
for(let d=1;d<=145;d++){
 for(let i=0;i<500;i++)winter.tick(100);
 band.advance(d,{canImmigrate:k=>k.region===dispersed.id&&snow.ground(k.region,k.to)});
 wolves.advance(pair,d,{canImmigrate:()=>winter.checkHabitat('snow-pack').viable});
 const c=band.census()[0];
 total=c.population.deer.deaths.predation+c.population.hare.deaths.predation;
 resilient+=Number(winter.checkHabitat('snow-pack').viable);
 assert.equal(c.population.deer.deaths.predation,pair.ledger.kills.deer);
 assert.equal(c.population.hare.deaths.predation,pair.ledger.kills.hare);
 if(d%12===0){const host=winter.snapshot();band=api.create({regions:[dispersed],saved:band.snapshot(),world:snow});winter=winterHost(host);}
}
assert.ok(total>=40&&resilient>=60,'combined stock remains useful without claiming perfect stability');
console.log('PASS northern authoritative prey: '+highest+' real catches over 115 days, '+daysViable+' viable days. 13 deer/16 hares across four sites: '+total+' catches over 145 days, '+resilient+' viable days. Birth, maturation, parent forage, mortality, identities, capped immigration, reserves, reload and joint ledgers validated.');
