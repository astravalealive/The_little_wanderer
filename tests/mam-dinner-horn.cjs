'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {mealService,loadMeal}=require('../grandparents.js');
const src=fs.readFileSync(require('node:path').join(__dirname,'../haigen-engine-v588.js'),'utf8');
const mam={x:12,y:54};let hidden=false,inside=false,danger=false,slot=1,clock=1000,timers=[],notes=[],tones=[];
const m={m:{slot,phase:'ready'}},player={x:15,y:55};
const env=vm.createContext({
 grandBook:{actors:{nanny:mam}},controlledSibling:'haigen',state:player,
 document:{get hidden(){return hidden;}},grandIsIndoors:()=>inside,performance:{now:()=>clock},
 grandparents:{meal:m},dinnerOutside:()=>!inside,campDanger:()=>danger,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
 soundMode:1,soundCtx:{state:'running'},soundTone:(...args)=>tones.push(args),
 notify:n=>notes.push(n),setTimeout:(f,t)=>timers.push([f,t]),
 haigenReducedMotion:{matches:false},clamp:(x,l,h)=>Math.min(h,Math.max(l,x))
});
vm.runInContext(src.slice(src.indexOf('let nannyMealHorn'),src.indexOf('let nannyPotToss')),env);
let h={daytime:()=>64,warm:()=>true,save(){},ready:env.signalNannyMeal,recipe:stash=>stash.eggs>=2?{source:stash,key:'eggs',count:2,label:'Bend of the Hen'}:null};
let service=mealService({meal:loadMeal({stash:{eggs:2}})},h);
service.tick();service.cook(7000);service.cook(7000);
assert.deepEqual(timers.map(t=>t[1]),[230,1450]);assert.deepEqual(notes,[]);assert.deepEqual(tones,[]);
const elapsed=ms=>{const active=timers.filter(t=>t[1]===ms);timers=timers.filter(t=>t[1]!==ms);active.forEach(t=>t[0]());};
elapsed(230);assert.equal(tones.length,3);assert.equal(tones[0][0],153);assert.equal(tones[0][1],.68);assert.deepEqual(notes,[]);
elapsed(1450);assert.deepEqual(notes,['Big Nanny: Bowls out! ‘Bend of the Hen’ is ready.']);
service=mealService({meal:loadMeal(JSON.parse(JSON.stringify(service.m)))},h);service.tick();service.cook(7000);assert.equal(timers.length,0);
tones=[];notes=[];env.soundMode=0;env.signalNannyMeal('Vegetable stew',slot);elapsed(230);elapsed(1450);
assert.equal(tones.length,0);assert.equal(notes.length,1);
hidden=true;env.signalNannyMeal('Hidden',slot);assert.equal(timers.length,0);
hidden=false;notes=[];env.soundMode=1;env.signalNannyMeal('Far away',slot);player.x=600;elapsed(230);elapsed(1450);
assert.equal(tones.length,0);assert.equal(notes.length,0);
player.x=5;env.signalNannyMeal('Do not replay in danger',slot);danger=true;elapsed(230);elapsed(1450);
assert.equal(tones.length,0);assert.equal(notes.length,0);
const positions=[],ctx=new Proxy({},{
 get:(_o,key)=>key==='translate'?((x,y)=>positions.push([x,y])):key==='createLinearGradient'?(()=>({addColorStop(){}})):(()=>{})
});
env.drawNannyMealHorn(ctx,0);env.drawNannyMealHorn(ctx,230);env.drawNannyMealHorn(ctx,1440);
assert.ok(positions[0][1]-positions[1][1]>50);assert.ok(positions[2][1]-positions[1][1]>50);
env.haigenReducedMotion.matches=true;env.drawNannyMealHorn(ctx,0);assert.deepEqual(positions.at(-1),positions[1]);
console.log('Mam horn: timed lift/blast/lower/call, mute, hidden page, distance, danger, static reduced motion, no reload repeat passed');
