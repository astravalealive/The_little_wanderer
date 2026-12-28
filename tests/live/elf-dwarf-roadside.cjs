const assert=require('node:assert/strict');const {chromium}=require('playwright-core');(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{channel:'chrome'}),args:['--no-sandbox']});try{for(const [width,height] of [[390,844],[1024,768]]){const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',r=>r.fulfill({path:process.env.JSZIP_FILE||require.resolve('jszip/dist/jszip.min.js'),contentType:'application/javascript'}));await p.route('**/haigen-engine-v588.js?*',async r=>{const a=await r.fetch(),s=await a.text(),k=' window.__v127Bridge={';assert.equal(s.split(k).length,2);await r.fulfill({response:a,body:s.replace(k,`
window.elfDwarfRoadLoaded=()=>structuredClone(residentBook.actors);
window.elfDwarfRoadAudit=()=>{
 pageSuspended=true;state.campClearingDone=true;state.autonomy=false;state.daytime=660*180+18;state.weather.rain=0;
 state.emberTrade={...emberTrade.clean(null),active:true,gold:8};state.emberForgeWork=emberForge.clean(null);Object.assign(state.emberForgeWork,{ore:0,bars:0});atelier.purse=4;emberCrew.provisions=0;Object.assign(emberKitchen,emberKitchenAPI.clean(null));Object.assign(state.emberCampVisit,emberCampAPI.restore(null,emberCampRoute));state.emberSupply.kind='idle';
 for(const d of emberCrew.people)Object.assign(d,{mode:'work',elapsed:d.id===3?12000:0,leg:-1,hunger:20,fatigue:3,campNav:null});
 for(const e of elfResidents){Object.assign(e,{room:'stump',x:[.26,.34,.76,.79][e.i],y:[.70,.78,.77,.68][e.i],activity:'home',outingDay:-1,wait:0,goal:null,route:null,chatFor:0,stockSnackLeft:0});const m=residentBook.actors['elf-'+e.name];Object.assign(m.needs,{food:95,energy:95,health:95,knowledge:95,company:95});}
 let meet=null,returned=false,held=0,resumed=0,routeDry=true,steps=0,walk=0,departed=false,prior=null,c=state.emberCampVisit;
 // Original stock and player purse must not be changed by an exchange.
 const inventory=state.berries,gold=state.emberTrade.gold,purse=atelier.purse;
 for(;steps<7000;steps++){
  state.daytime+=.0075;state.residentClock+=50;time+=50;updatePeacefulElves(50);tickEmberCrew(50);
  const d=emberCrew.people[c.id];
  if(d&&d.mode==='supply'&&['outbound','return'].includes(c.kind)){
   departed=true;routeDry&&=autoStand(d.x,d.y);
   if(prior&&prior.id===d.id){const n=dist(prior,d);walk+=n;if(meet){if(n<.01&&d.elfRoadTalkUntil>state.residentClock)held++;else if(n>.1)resumed++;}if(n>5.6)routeDry=false;}
   prior={id:d.id,x:d.x,y:d.y};
   if(!meet&&d.elfRoadTalkUntil>state.residentClock){
    const e=elfResidents.find(e=>e.name===d.elfRoadPartner),id='elf-'+e.name,peer=dwarfMindId(d);
    const a=residentBook.actors[id],b=residentBook.actors[peer];
    const conversations=[...a.memory.filter(x=>x.source===peer&&x.via==='conversation'),...b.memory.filter(x=>x.source===id&&x.via==='conversation')];
    meet={id,peer,distance:dist(e,d),safe:dwarfElfRoadSafe(e,d),conversations,trust:[a.relationships[peer],b.relationships[id]],dwarfAt:{x:d.x,y:d.y},elfAt:{x:e.x,y:e.y},kind:c.kind};
    const count=JSON.stringify([a.memory,b.memory,a.relationships,b.relationships]);meet.immediateDuplicate=elfDwarfRoadExchange(e);meet.unchanged=count===JSON.stringify([a.memory,b.memory,a.relationships,b.relationships]);
    const oldRoom=e.room,retry=d.elfRoadRetry;d.elfRoadRetry=0;e.room='stump';meet.absent=elfDwarfRoadExchange(e);e.room=oldRoom;d.elfRoadRetry=retry;
    meet.stockSafe=state.berries===inventory&&state.emberTrade.gold===gold&&atelier.purse===purse;
   }
  }else prior=null;
  if(departed&&c.kind==='idle'){returned=true;break;}
 }
 return {steps,meet,returned,held,resumed,routeDry,walk,saved:writeGameSave(true)};

};
`+k)});});await p.goto(process.env.GAME_PROFILE_URL||'http://127.0.0.1:8935/haigen.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.__haigenTrailsReady&&window.elfDwarfRoadAudit,null,{timeout:65000});const q=await p.evaluate(()=>elfDwarfRoadAudit());
console.log(JSON.stringify({width,height,...q},null,2));assert.ok(q.meet,'no actual encounter');assert.ok(q.meet.distance<=105&&q.meet.safe);assert.ok(q.meet.conversations.length>0);assert.ok(q.meet.trust.every(x=>x>50));assert.equal(q.meet.immediateDuplicate,false);assert.equal(q.meet.absent,false);assert.ok(q.meet.unchanged&&q.meet.stockSafe);assert.ok(q.held>=40&&q.resumed>30&&q.routeDry&&q.returned&&q.saved);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__haigenWorldReady&&window.elfDwarfRoadLoaded,null,{timeout:65000});const book=await p.evaluate(()=>elfDwarfRoadLoaded());for(const fact of q.meet.conversations){const listener=fact.source===q.meet.id?q.meet.peer:q.meet.id;assert.ok(book[listener].memory.some(x=>x.tag===fact.tag&&x.at===fact.at&&x.author===fact.author&&x.source===fact.source&&x.via===fact.via),'lost actual memory on reload');}
assert.deepEqual(errors,[]);console.log('PASS physical route, truthful local exchange, no repeated credit, return and reload',width,height);await p.close();}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
