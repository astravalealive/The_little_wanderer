'use strict';
const assert=require('node:assert/strict');
const v=require('../saltwick-life');
const mockLayout={
 people:Object.fromEntries(v.PEOPLE.map((p,i)=>[p.id,[[i*11,20],[i*11+8,20],[i*11+8,50],[i*11+45,50]]])),
 animals:Object.fromEntries(v.HERDS.map((h,j)=>[h.kind,Array.from({length:h.count},(_,i)=>[[i*9,80+j*46],[i*9,99+j*46],[i*9+62,99+j*46]])]))
};
const p=v.create();
const dawn=v.view(p,13,mockLayout);
assert.equal(dawn.people.length,4);
assert.equal(dawn.animals.length,7);
assert.ok(dawn.people.every(d=>d.inside&&d.activity==='Resting at home'));
assert.equal(new Set(dawn.people.map(d=>d.home)).size,4);
assert.equal(new Set(dawn.people.map(d=>d.work)).size,4);
assert.ok(dawn.animals.every(d=>d.pen&&!d.moving));
const firstTravel=v.view(p,27,mockLayout).people[0];
assert.ok(firstTravel.moving&&!firstTravel.inside);
assert.equal(firstTravel.x,8);
assert.ok(firstTravel.y>20&&firstTravel.y<50);
const midday=v.view(p,81,mockLayout);
assert.ok(midday.people.every(d=>!d.inside&&!d.moving));
assert.ok(midday.animals.every(d=>!d.pen&&d.activity==='Grazing'));
assert.equal(new Set(midday.animals.map(d=>d.id)).size,7);
const returning=v.view(p,112,mockLayout).people[0];
assert.equal(returning.activity,'On the way back');
assert.equal(returning.dir,'left');
assert.ok(v.view(p,173,mockLayout).animals.every(d=>d.pen&&!d.moving));
for(const [time,delta] of [[50,2],[68,4],[87,6]]){
 v.advance(p,time);
 assert.equal(p.totals.catch,delta);
}
v.advance(p,177);
assert.deepEqual(p.stock,{fish:8,shoal:9,grain:9,bread:1,timber:10,fittings:1,grass:15,hay:6,milk:2});
assert.deepEqual(p.totals,{catch:6,bread:3,fittings:2,grazed:7,hayCut:2,milk:2,fodder:0,breadEaten:4,fishEaten:0,missedSupper:0});
const saved=JSON.parse(JSON.stringify(v.snapshot(p)));
const resumed=v.create(saved);
v.advance(p,310);for(let t=178;t<=310;t++)v.advance(resumed,t);
assert.deepEqual(resumed,p,'same simulation clock yields identical state after save/reload');
v.advance(resumed,308);v.advance(resumed,310);
assert.deepEqual(resumed,p,'rewind or repeating the same frame cannot repeat a transaction');
const leap=v.create();v.advance(leap,1000000000);
assert.ok(leap.totals.catch<=6&&leap.totals.fittings<=2,'elapsed catchup is bounded to one day');
const empty=v.create({version:1,cursor:11,stock:Object.fromEntries(Object.keys(v.CAP).map(k=>[k,0]))});
v.advance(empty,177);
assert.equal(empty.totals.catch,0);assert.equal(empty.totals.bread,0);assert.equal(empty.totals.fittings,0);
assert.equal(empty.totals.milk,0);assert.equal(empty.totals.missedSupper,4);
assert.equal(v.view(empty,151,mockLayout).people[1].homeAction,'hungry','no meal animation without provisions');
const hay=v.create({version:1,cursor:11,stock:{grass:1,hay:9}});v.advance(hay,148);
assert.equal(hay.totals.grazed,1);assert.equal(hay.totals.fodder,6);assert.equal(hay.stock.hay,3);
assert.equal(hay.stock.milk,0);
const corrupt=v.create({version:1,cursor:-2,stock:{fish:Infinity,shoal:-500,bread:999,grain:NaN}});
assert.equal(corrupt.stock.fish,0);assert.equal(corrupt.stock.shoal,0);assert.equal(corrupt.stock.bread,v.CAP.bread);
const shallow=v.view(p,81,{people:{asa:[[1,2],[Infinity,3]],runa:[[1,2],[3,4]]}});
assert.equal(shallow.people.length,1);assert.equal(shallow.people[0].id,'runa');
midday.stock.hay=765;
assert.notEqual(p.stock.hay,765,'public readout cannot mutate underlying provisions');
const shift=v.create();
v.advance(shift,49);
assert.equal(v.view(shift,49,mockLayout).people[0].action,'net');
v.advance(shift,50);
assert.equal(v.view(shift,50,mockLayout).people[0].cargo,'fish');
assert.equal(v.view(shift,50,mockLayout).people[0].action,'stow');
const afterCatch=v.create(JSON.parse(JSON.stringify(v.snapshot(shift))));
assert.equal(v.view(afterCatch,52,mockLayout).people[0].action,'stow','work pose survives reload during handoff');
assert.equal(v.view(shift,56,mockLayout).people[0].action,undefined,'rest between batches');
v.advance(shift,151);
assert.equal(v.view(shift,151,mockLayout).people[1].homeAction,'supper');
assert.equal(v.view(shift,170,mockLayout).people[1].homeAction,'sleep');
const noStock=v.create({version:1,cursor:41,stock:{grain:0}});
v.advance(noStock,55);
assert.equal(v.view(noStock,55,mockLayout).people[1].activity,'Out of grain');
v.advance(noStock,56);
assert.equal(v.view(noStock,56,mockLayout).people[1].cargo,undefined,'no fake bread delivery');
const milking=v.create();v.advance(milking,100);
assert.equal(v.view(milking,100,mockLayout).people[3].action,'milk');
assert.equal(v.view(milking,100,mockLayout).animals.find(a=>a.id==='cattle-1').activity,'Standing at the milking pail');
console.log('Village life: named homes, paths, shifts, seven animals, bounded grazing, real inventory debits, deterministic reload and clock clamp pass.');
const keeper=v.view(milking,100,mockLayout).people.find(a=>a.id==='liv');
assert.equal(keeper.name,'Ragnhild');
const reloadedKeeper=v.create(v.snapshot(milking),100);
assert.equal(reloadedKeeper.workDone.liv,milking.workDone.liv);
assert.deepEqual(reloadedKeeper.meals.liv,milking.meals.liv);
const social={...mockLayout,social:{
 asa:[mockLayout.people.asa.at(-1),[60,65],[75,65]],
 runa:[mockLayout.people.runa.at(-1),[95,65],[90,65]]
}};
const crisis=v.create({version:1,cursor:101,stock:{grain:0,fish:5,bread:5}});
v.advance(crisis,103);
const approach=v.view(crisis,103,social).people.find(p=>p.id==='runa');
assert.ok(approach.moving&&!approach.inside&&approach.activity==='Going to meet Åsa');
assert.notEqual(approach.x,mockLayout.people.runa.at(-1)[0]);
v.advance(crisis,104);
const meeting=v.view(crisis,104.5,social).people;
assert.match(meeting.find(p=>p.id==='runa').speech,/Grain’s gone/);
assert.ok(!meeting.find(p=>p.id==='asa').speech);
const midChat=v.create(JSON.parse(JSON.stringify(v.snapshot(crisis))));
v.advance(midChat,105);
assert.match(v.view(midChat,105.5,social).people.find(p=>p.id==='asa').speech,/fish on my rack/);
v.advance(midChat,107);
assert.ok(v.view(midChat,107,social).people.find(p=>p.id==='runa').moving);
v.advance(midChat,150);
const before={...midChat.stock},eaten=midChat.totals.fishEaten;
v.advance(midChat,151);
assert.deepEqual(midChat.meals.runa,{at:151,food:'fish'});
assert.equal(midChat.stock.fish,before.fish-1);assert.equal(midChat.stock.bread,before.bread);
v.advance(midChat,151);
assert.equal(midChat.totals.fishEaten,eaten+1);
assert.match(v.view(midChat,152,social).people.find(p=>p.id==='runa').lastTalk.line,/fish on my rack/);
const wellStocked=v.create({version:1,cursor:101});
v.advance(wellStocked,151);
assert.deepEqual(wellStocked.meals.runa,{at:151,food:'bread'});
assert.equal(wellStocked.talk.topic,'breadSupper');
const noFish=v.create({version:1,cursor:101,stock:{grain:0,fish:0,bread:0}});
v.advance(noFish,151);
assert.equal(noFish.talk.topic,'leanSupper');assert.equal(noFish.meals.runa.food,null);
const exhaustedAfterMeeting=v.create(v.snapshot(crisis));exhaustedAfterMeeting.stock.fish=0;
v.advance(exhaustedAfterMeeting,151);
assert.equal(exhaustedAfterMeeting.meals.runa.food,'bread','remembered supply is checked before consuming');
const corruptTalk=v.create({version:1,cursor:120,talk:{at:104,topic:'toString'},outing:999});
assert.equal(corruptTalk.talk,null);assert.equal(corruptTalk.outing,-1);
console.log('Village social: distinct walking routes and dialogue, remembered fact affects supper, valid stock only, no replay debit.');
const foldLayout={...mockLayout,fold:{
 torsten:{meet:[mockLayout.people.torsten.at(-1),[75,75]],repair:[[75,75],[48,88]],back:[[48,88],[75,75],mockLayout.people.torsten.at(-1)]},
 liv:{meet:[mockLayout.people.liv.at(-1),[53,75]],repair:[[53,75],[77,88]],back:[[77,88],mockLayout.people.liv.at(-1)]}
}};
const actor=(q,t,id)=>(v.advance(q,t),v.view(q,t,foldLayout).people.find(a=>a.id===id));
const normal=v.create();
assert.equal(actor(normal,116.3,'liv').speech,'The fold brace is loose. Got a spare strap?');
assert.match(actor(normal,117.4,'torsten').speech,/spare a strap/);
const going=actor(normal,119,'torsten');
assert.equal(going.activity,'Walking to the loose brace');assert.ok(going.moving);
assert.equal(normal.stock.fittings,2,'nothing taken before the repair');
const midJob=v.create(JSON.parse(JSON.stringify(v.snapshot(normal))));
assert.equal(actor(midJob,120.4,'torsten').action,'brace');
assert.equal(actor(midJob,120.4,'liv').action,'steady');
assert.equal(midJob.stock.fittings,1,'exactly one fitting used, leaving the boat reserve');
assert.deepEqual(midJob.fold,{wear:0,request:113,outcome:'done',spentAt:120,count:1});
v.advance(midJob,120);assert.equal(midJob.stock.fittings,1);
const nextDay=v.create(v.snapshot(midJob));
v.advance(nextDay,360);
assert.equal(nextDay.fold.count,1,'a sound brace is not repaired again the next day');
const nearReturn=actor(midJob,124.99,'torsten');
const homebound=actor(midJob,125.01,'torsten');
assert.ok(Math.hypot(nearReturn.x-homebound.x,nearReturn.y-homebound.y)<2,'no teleport when the repair detour ends');
const defer=v.create({version:1,cursor:111,stock:{fittings:1},fold:{wear:2}});
assert.match(actor(defer,117.3,'torsten').speech,/boat needs my last strap/);
v.advance(defer,123);assert.equal(defer.stock.fittings,1);assert.equal(defer.fold.wear,2);
assert.equal(v.view(defer,117,foldLayout).people.find(a=>a.id==='liv').lastTalk.with,'Torsten');
const postponed=v.create({version:1,cursor:124,stock:{fittings:1,timber:0},fold:defer.fold});
const oldRequest=postponed.fold.request;
v.advance(postponed,298);
assert.equal(postponed.fold.request,oldRequest,'the same answer does not generate another meeting');
assert.ok(!v.view(postponed,297,foldLayout).people.find(a=>a.id==='torsten').speech);
postponed.stock.fittings=2;v.advance(postponed,480);
assert.equal(postponed.fold.count,1,'a restocked bench reopens a deferred repair');
const decline=v.create({version:1,cursor:111,stock:{fittings:0},fold:{wear:2}});
assert.match(actor(decline,117.3,'torsten').speech,/None left/);
v.advance(decline,123);assert.equal(decline.stock.fittings,0);assert.equal(decline.fold.count,0);
const miss=v.create(v.snapshot(normal));miss.stock.fittings=1;
assert.match(actor(miss,120.25,'torsten').speech,/spare has gone/);
assert.equal(miss.stock.fittings,1);assert.equal(miss.fold.outcome,'missed');assert.equal(miss.fold.count,0);
const weird=v.create({version:1,cursor:115,fold:{wear:99,request:113,outcome:'done',spentAt:500,count:-5}});
assert.deepEqual(weird.fold,{wear:4,request:113,outcome:null,spentAt:-1,count:0});
console.log('The fold: normal priority, reserved fitting, dry supply, interrupted repair, reload, repair ledger, and continuous return pass.');
const restLayout={...foldLayout,social:social.social,breaks:Object.fromEntries(v.PEOPLE.map((a,i)=>[a.id,[mockLayout.people[a.id].at(-1),[140+i*30,160],[150+i*30,170]]]))};
const find=(q,t,id)=>(v.advance(q,t),v.view(q,t,restLayout).people.find(a=>a.id===id));
const workday=v.create();
for(const [t,id,action] of [[71,'liv','watch'],[97,'asa','tide'],[104,'torsten','rest'],[110,'runa','stretch']]){
 const a=find(workday,t,id);
 assert.equal(a.action,action);
 assert.ok(!a.moving&&!a.inside);
 assert.deepEqual([a.x,a.y],restLayout.breaks[id].at(-1));
}
assert.equal(workday.habits.torsten.until,108,'returns early to meet the keeper');
assert.equal(find(workday,113.9,'torsten').activity,'Meeting Ragnhild');
assert.ok(v.view(workday,176,restLayout).people.every(a=>a.inside&&a.homeAction==='sleep'));
const badShift=v.create({version:1,cursor:11,stock:Object.fromEntries(Object.keys(v.CAP).map(k=>[k,0]))});
for(const [time,id] of [[71,'liv'],[97,'asa'],[104,'torsten'],[110,'runa']]){
 assert.equal(find(badShift,time,id).action,undefined,'quiet shifts are not mistaken for hard work');
}
const hungry=v.create({version:1,cursor:180+92,meals:{asa:{at:149,food:null}},habits:{asa:{work:3,missed:2}}});
assert.notEqual(find(hungry,180+97,'asa').action,'tide');
assert.ok(!find(hungry,180+104.2,'runa').speech,'urgent hunger skips routine catch-up');
const served=v.snapshot(hungry),oneDay=served.totals.breadEaten+served.totals.fishEaten;
const resumedHungry=v.create(JSON.parse(JSON.stringify(served)));
assert.equal(find(resumedHungry,180+129.2,'asa').homeAction,'supper');
assert.equal(resumedHungry.habits.asa.missed,0);
v.advance(resumedHungry,180+149);
assert.equal(resumedHungry.meals.asa.at,180+129);
assert.equal(resumedHungry.totals.breadEaten+resumedHungry.totals.fishEaten,oneDay+1);
const midBreak=v.create();const onWay=find(midBreak,93.5,'asa');
assert.ok(onWay.moving);
const reloadBreak=v.create(JSON.parse(JSON.stringify(v.snapshot(midBreak))));
assert.deepEqual(find(reloadBreak,96.7,'asa'),find(midBreak,96.7,'asa'));
const withAQuietFold=v.create({version:1,cursor:90,habits:{torsten:{work:1}},fold:{wear:0}});
find(withAQuietFold,104,'torsten');
assert.equal(withAQuietFold.habits.torsten.until,112);
const noRepeatedSmallTalk=v.create();v.advance(noRepeatedSmallTalk,105);
assert.equal(noRepeatedSmallTalk.talk.topic,'breadSupper');
v.advance(noRepeatedSmallTalk,285);
assert.equal(noRepeatedSmallTalk.talk.at,104);
assert.ok(!find(noRepeatedSmallTalk,285,'asa').speech);
const interruption=v.create({version:1,cursor:281,stock:{grain:0,fish:5,bread:0},habits:{runa:{missed:2}}});
assert.ok(find(interruption,283,'runa').moving,'the real lead is still worth a visit');
interruption.stock.fish=0;
assert.ok(!find(interruption,284.5,'runa').speech,'a vanished food lead no longer overrides hunger');
assert.ok(find(interruption,287.5,'runa').moving,'takes the return path instead of jumping back');
const keptLead=v.create({version:1,cursor:281,stock:{grain:0,fish:7,bread:4},talk:{at:104,topic:'fishSupper'}});
v.advance(keptLead,331);
assert.equal(keptLead.talk.at,104,'stable shortage does not repeatedly reopen the invitation');
assert.equal(keptLead.meals.runa.food,'fish','the remembered offer is still actionable without a fresh line');
const noDoubleMeal=v.create();v.advance(noDoubleMeal,23);
let lastFishTalk=-1;
for(let d=0;d<100;d++){
 for(let t=24;t<=177;t++){
  v.advance(noDoubleMeal,d*v.DAY+t);
  assert.ok(Object.values(noDoubleMeal.habits).every(h=>h.missed<=2&&h.work<=4));
 }
 if(noDoubleMeal.talk?.topic==='fishSupper'&&noDoubleMeal.talk.at!==lastFishTalk){
  if(lastFishTalk>=0)assert.ok(noDoubleMeal.talk.at-lastFishTalk>=3*v.DAY,'an unchanged useful lead does not repeat daily');
  lastFishTalk=noDoubleMeal.talk.at;
 }
 const mealCount=noDoubleMeal.totals.breadEaten+noDoubleMeal.totals.fishEaten+noDoubleMeal.totals.missedSupper+noDoubleMeal.aid.milkMeals;
 assert.equal(mealCount,(d+1)*4);
 const a=v.view(noDoubleMeal,d*v.DAY+177,restLayout).people;
 assert.ok(a.every(p=>p.inside&&p.homeAction==='sleep'));
 assert.equal(new Set(a.map(p=>p.id)).size,4);
 assert.deepEqual(v.create(v.snapshot(noDoubleMeal)),noDoubleMeal);
}
console.log('Village routine: four personal pauses, variable work, priority and interrupted speech, meals without duplicate debits, mid-route reload and 100 days pass.');

{
const milkLayout={...restLayout,milkTalk:{
 liv:[mockLayout.people.liv.at(-1),[150,230]],
 runa:[mockLayout.people.runa.at(-1),[192,240]]
}};
const pick=(q,t,id)=>(v.advance(q,t),v.view(q,t,milkLayout).people.find(a=>a.id===id));
const mk=(sb={},edges={},meal='fish',fold={wear:0},at=101)=>v.create({
 version:1,cursor:at,stock:{grain:0,bread:0,fish:4,milk:6,...sb},fold,
 meals:{runa:{at:at-130,food:meal}},aid:{edges}
});
const known={asa:{at:76,score:2,outcome:'kept'},liv:{at:74,score:2,outcome:'kept'}};
const milk=mk({},known);
const onRoute=pick(milk,110,'runa');
assert.equal(milk.aid.who,'liv');assert.ok(onRoute.moving);assert.match(onRoute.activity,/Ragnhild/);
assert.equal(milk.stock.milk,6,'asking does not spend milk in advance');
const parcel=v.create(JSON.parse(JSON.stringify(v.snapshot(milk))));
assert.equal(pick(parcel,113.3,'runa').speech,'Any milk to spare for supper?');
assert.equal(pick(parcel,114.3,'liv').speech,'There’s milk in the byre. Take a cup.');
assert.ok(pick(parcel,117,'runa').moving);
const first=v.create(v.snapshot(parcel));
v.advance(first,151);assert.equal(first.meals.runa.food,'milk');assert.equal(first.stock.milk,5);
assert.equal(first.aid.edges.liv.outcome,'kept');assert.equal(first.aid.milkMeals,1);
v.advance(first,151);assert.equal(first.stock.milk,5);
assert.equal(v.view(first,151.2,milkLayout).people.find(p=>p.id==='runa').cargo,'milk');
const sameStockAskDifferent=mk({},{asa:{at:76,score:3,outcome:'kept'},liv:{at:74,score:-2,outcome:'missed'}});
assert.match(pick(sameStockAskDifferent,105.3,'asa').speech,/fish on my rack/);
assert.equal(sameStockAskDifferent.aid.who,'asa');
assert.equal(sameStockAskDifferent.aid.reason,'missed');
const again=mk({},known);pick(again,114.9,'liv');
again.stock.milk=1;v.advance(again,151);
assert.equal(again.stock.milk,1);assert.notEqual(again.meals.runa.food,'milk');assert.equal(again.aid.edges.liv.outcome,'missed');
const delayed=mk({},known);pick(delayed,110,'runa');delayed.stock.milk=1;pick(delayed,114,'liv');
assert.equal(delayed.aid.edges.liv.outcome,'reserve');assert.equal(delayed.aid.edges.liv.score,2);
assert.equal(delayed.aid.agreed,false);
assert.ok(pick(delayed,118,'liv').moving);
const afterFold=mk({fittings:2},known,'fish',{wear:2});
assert.equal(pick(afterFold,116.3,'liv').speech,'The fold brace is loose. Got a spare strap?');
assert.equal(afterFold.aid.who,'asa');
assert.equal(afterFold.aid.going,false);
const noFish=mk({fish:0},{});assert.ok(pick(noFish,110,'runa').moving);assert.equal(noFish.aid.who,'liv');
const scarce=mk({fish:0,milk:1});assert.ok(!pick(scarce,110,'runa').speech);assert.equal(scarce.aid.who,null);
const old=mk({},{asa:{at:76,score:3,outcome:'kept'},liv:{at:74,score:-3,outcome:'missed'}},'fish',{wear:0},9*180+101);
pick(old,110+9*180,'runa');assert.equal(old.aid.who,'liv','stale history must not lock them out');
const continuity=mk({},known);let last;
for(let t=10700;t<12100;t++){
 const a=pick(continuity,t/100,'runa');
 if(last)assert.ok(Math.hypot(a.x-last.x,a.y-last.y)<3,'a change of plan cannot teleport Runa');
 last=a;
}
const bounded=v.create();for(let d=0;d<100;d++){
 v.advance(bounded,180*d+177);
 assert.equal(bounded.totals.breadEaten+bounded.totals.fishEaten+bounded.totals.missedSupper+bounded.aid.milkMeals,(d+1)*4);
 assert.ok(bounded.stock.milk>=0);
 assert.deepEqual(v.create(v.snapshot(bounded)),bounded);
}
console.log('Aid memory: fulfilled help changes recipient on equal stocks; shortage, reserve, lost promise, repair priority, movement and save safety pass.');
}
