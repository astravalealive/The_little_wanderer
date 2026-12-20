'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../../haigen-engine-v588.js'),'utf8');
function harness(){
 const c=vm.createContext({
  state:{story:{stage:6},familyAmyMeet:{haigen:true,inca:true}},controlledSibling:'haigen',healthy:true,
  notes:[],memory:[],good:true,saveCount:0,amyTrip:{},
  mindWrite(text,kind){ c.notes.push({text,kind});},incaMind:()=>({}),incaRemember(m,text,kind){c.memory.push({text,kind});},
  save(){c.saveCount++;},nikoActor:()=>({x:0,y:0}),amyConversationReach(){return c.good;},
  open(html){c.last=html;},safeText:s=>String(s),amyFollowUpAvailable(){return c.good;},
  amyShareWolfWarning(){return c.warning||null;},campDanger:()=>false,trollFacing:()=>'left',
  amyActor:{x:0,y:0},amyRefuge:{},passiveTag:null,
 });
 const start=src.indexOf('function landingTracksStage('),end=src.indexOf('function openLandingClueLook(');
 assert.ok(start>=0&&end>start,'Forgotten Landing must retain first-hand observations');
 const talkStart=src.indexOf('function talkLandingTracks('),talkEnd=src.indexOf('function talkFamilyAmy(');
 assert.ok(talkStart>=0&&talkEnd>talkStart);
 vm.runInContext(src.slice(start,end)+src.slice(talkStart,talkEnd),c);
 return c;
}
const h=harness();
h.state.teamOrders=[];h.state.residentClock=0;
assert.equal(h.landingTracksStage('haigen'),null);
assert.equal(h.landingTracksJournal(),'');
assert.equal(h.recordLandingTracks('visitor'),false);
assert.equal(h.recordLandingTracks('inca'),true);
assert.equal(h.recordLandingTracks('inca'),false);
assert.equal(h.memory.length,1);assert.equal(h.notes.length,0);
assert.equal(h.landingTracksJournal(),'','the other sibling did not see the tracks');
h.controlledSibling='inca';
assert.match(h.landingTracksJournal(),/Tell Amy/);
const original=JSON.stringify(h.state);
h.good=false;
assert.equal(h.talkLandingTracks(),false,'no handoff with no safe reach');
assert.equal(JSON.stringify(h.state),original);
h.good=true;h.warning='Wolf warning';
assert.equal(h.talkAmyAgain(),true);assert.match(h.last,/Wolf warning/);
assert.equal(JSON.stringify(h.state),original,'an urgent wolf warning comes first');
h.warning=null;assert.equal(h.talkAmyAgain(),true);assert.match(h.last,/look where the marks leave the mud/);
assert.equal(h.landingTracksStage('inca'),'told');
assert.equal(h.talkLandingTracks(),false,'no repeated handoff');
assert.equal(h.memory.length,2);assert.equal(h.landingTracksStage('haigen'),null);
const reload=harness();reload.state=JSON.parse(JSON.stringify(h.state));reload.controlledSibling='inca';
assert.match(reload.landingTracksJournal(),/Amy suggested/);assert.equal(reload.talkLandingTracks(),false);
reload.controlledSibling='haigen';
assert.equal(reload.landingTracksJournal(),'');
reload.state.landingTracks.haigen='invalid';
assert.equal(reload.landingTracksStage('haigen'),null);
assert.equal(reload.recordLandingTracks('haigen'),true);
assert.equal(reload.recordLandingTracks('haigen'),false);
assert.equal(reload.talkLandingTracks(),true);
assert.deepEqual(reload.state.story,{stage:6});
assert.equal(reload.saveCount,2);
console.log('Landing tracks: independent witnesses, real reach, wolf warning priority, reload, no duplicate discussion or story advance.');
