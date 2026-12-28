'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(process.env.ROOM_ENGINE||'haigen-engine-v588.js','utf8'),fn=source.slice(source.indexOf('function campSteps(dt){'),source.indexOf('function nearbyWildlifeCall(){'));
const api=require(process.cwd()+'/world-effects.js');const events=[];const fx=api.create();const ctx={state:'running'},s={campActionAudio:{step:fx.step,reset:fx.reset,play(c,m,k){events.push(k);return true}},controlledSibling:'haigen',state:{x:400,y:700},incaActor:{x:500,y:740,ready:true},soundMode:1,soundCtx:ctx,soundMaster:{},document:{hidden:false},pageSuspended:false,worldEditorActive:false,collapseRemaining:0,campDoorRoom:null,visitorRoom:'home',visitorBuilding:null,saltwickArt:{},stockhouseVisit:null,incaVisit:null,homeInside:false,workshopInside:false,mountainInside:false,emberRoom:null,alfheimVisit:null,frostholdRoom:null,trollStumpInside:false,haigenKnock:null};
vm.createContext(s);vm.runInContext(fn,s);const walk=(room,base=0)=>{for(let i=0;i<=64;i++){room.y=.8-(base+i)/640;s.campSteps(16)}};
for(const kind of ['home','hall','ship','family-cottage','brian-lodge'])for(const who of ['haigen','inca']){
 s.controlledSibling=who;s.campDoorRoom={kind,who,x:.5,y:.8,preview:false};fx.reset();events.length=0;walk(s.campDoorRoom);assert.deepEqual(events,['plank','plank']);for(let i=0;i<64;i++)s.campSteps(16);assert.equal(events.length,2);
 for(const [label,alter] of [['preview',()=>s.campDoorRoom.preview=true],['mismatch',()=>s.campDoorRoom.who=who==='haigen'?'inca':'haigen'],['mute',()=>s.soundMode=0],['hidden',()=>s.document.hidden=true]]){
  s.campDoorRoom={kind,who,x:.5,y:.8,preview:false};s.soundMode=1;s.document.hidden=false;fx.reset();events.length=0;alter();walk(s.campDoorRoom);assert.deepEqual(events,[],label);}
 s.soundMode=1;s.document.hidden=false;
}
console.log('PASS 5 physical family timber room kinds × two siblings: real distance, no idle/preview/mismatch/muted/hidden contact');
