/* Shared sibling encounters and conversations. */
window.HaigenSharedEncounter=function(dt,a,m,{state,dist,nightStrength,playerMotion,think,paintingNow,homeInside,visitorRoom,mountainInside,frostholdRoom,trollStumpInside,incaRemember,mindWrite,save},live){
if(live.siblingTalk){if(!state.autonomy||dist(a,state)>140||nightStrength()>.60){live.siblingTalk=null;return false;}live.siblingTalk.left-=dt;a.moving=false;a.dir=state.x<a.x?'left':'right';playerMotion.dir=a.x<state.x?'left':'right';live.autoPause=Math.max(live.autoPause,300);if(live.siblingTalk.left<=0){const line=live.siblingTalk.lines.shift();if(!line){live.siblingTalk=null;return false;}if(line[0]==='inca'){m.thought=line[1];live.incaSpeechUntil=performance.now()+4000;}else think(line[1],4000,true);live.siblingTalk.left=4200;}return true;}

 live.sharedEncounterCheck+=dt;if(live.sharedEncounterCheck<1000)return false;live.sharedEncounterCheck=0;
 if(!state.autonomy||state.resting||paintingNow||homeInside||visitorRoom||mountainInside||frostholdRoom||trollStumpInside||state.skiffAtSea||dist(a,state)>115)return false;
 if(m.needs.energy<25||m.needs.health<35||state.health<35||state.energy<25)return false;
 const bond=state.sharedSiblingBond??={trust:50,encounters:0,lastAt:-1,memories:[]};
 if(bond.lastAt>=0&&state.daytime-bond.lastAt<12)return false;
 let hers,his,kind;
 if(m.needs.hunger<55&&state.berries>1){state.berries--;m.inventory.berries++;kind='sharing';hers='Haigen gave me some berries. I needed those.';his='I shared some berries with Inca.';}
 else if(state.hunger<55&&m.inventory.berries>1){m.inventory.berries--;state.berries++;kind='sharing';hers='I gave Haigen some of my berries.';his='Inca shared her berries with me.';}
 else if(state.gardenTier>0&&state.vegetables<30&&m.needs.hunger>=65&&state.hunger>=55&&m.needs.energy>40&&state.energy>40&&(!state.farmAgreement||state.daytime-state.farmAgreement.at>=24)){kind='work';const first=(m.needs.energy>state.energy||m.needs.hunger>state.hunger+10)?'inca':'haigen';state.farmAgreement={at:state.daytime,first,stock:state.vegetables};state.farmDutyTurn=first;hers=first==='inca'?'I agreed to take the next garden duty, then Haigen will take a turn.':'Haigen agreed to take the next garden duty, then I will take a turn.';his=first==='haigen'?'I agreed to take the next garden duty, then Inca will take a turn.':'Inca agreed to take the next garden duty, then I will take a turn.';}
 else if(m.needs.hunger>=55&&state.hunger>=55){kind='conversation';hers='It was nice to catch up with Haigen.';his='I enjoyed catching up with Inca.';}
 else return false;
 bond.lastAt=state.daytime;bond.encounters++;bond.trust=Math.min(100,bond.trust+(kind==='sharing'?2:1));
 bond.memories.push({day:state.daytime,kind,x:a.x,y:a.y,haigen:his,inca:hers});if(bond.memories.length>80)bond.memories.shift();
 incaRemember(m,hers,kind);mindWrite(his,'social');if(kind==='work'){const first=state.farmAgreement.first;const other=first==='inca'?'haigen':'inca';live.siblingTalk={left:0,lines:[['inca','We have '+state.vegetables+' vegetables in our supplies. Shall we share the garden work?'],[first,'I can take the next garden duty.'],[other,'Agreed. I will take the following turn.'],['inca','We can take turns until the work is finished.']]};}else if(kind==='conversation'){const pairs=[[['inca','Have you found anything interesting today?'],['haigen','There is always something new in these woods.'],['inca','We should explore together sometime.'],['haigen','I would like that.']],[['haigen','How is your artwork coming along?'],['inca','I have been looking for new things to sketch.'],['haigen','Show me when it is finished!'],['inca','Of course!']]];live.siblingTalk={left:0,lines:pairs[bond.encounters%pairs.length].slice()};}else think(his,3400,true);
 a.activityPause=3500;a.moving=false;m.enjoyment=Math.min(100,(m.enjoyment??65)+5);save();return true;

};
