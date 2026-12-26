/* Shared sibling encounters and conversations. */
window.HaigenSharedEncounter=function(dt,a,m,{state,dist,nightStrength,playerMotion,think,paintingNow,homeInside,visitorRoom,mountainInside,frostholdRoom,trollStumpInside,incaRemember,mindWrite,save,sharedCampNeeds,campDanger,sceneBlocked,clearSiblingSpeech,pendingIncaWarning,learnIncaWarning,pendingSiblingFact,learnSiblingFact,pendingSiblingFieldLesson,learnSiblingFieldLesson,dialogueReadDuration},live){
 const blocked=sceneBlocked||paintingNow||homeInside||visitorRoom||mountainInside||frostholdRoom||trollStumpInside||state.skiffAtSea||state.raftAfloat||state.playerInstruction||a.room;
 const unsafe=()=>campDanger?.(a.x,a.y)||campDanger?.(state.x,state.y);
 const urgent=a.napping||m.needs.energy<32||m.needs.hunger<35||m.needs.health<35||state.health<35||state.energy<25||state.hunger<35;
 if(live.siblingTalk){
  const talk=live.siblingTalk;
  if(!state.autonomy||state.resting||blocked||urgent||dist(a,state)>140||nightStrength()>.60||unsafe()){
   for(const line of Object.values(talk.spoken||{}))clearSiblingSpeech?.(line,m);
   live.siblingTalk=null;return false;
  }
  talk.left-=dt;a.moving=false;a.dir=state.x<a.x?'left':'right';playerMotion.dir=a.x<state.x?'left':'right';live.autoPause=Math.max(live.autoPause,300);
  if(talk.left<=0){
   // Never stack an older line over the next speaker; interruption still
   // clears any active speech without marking unspoken discoveries read.
   if(dialogueReadDuration&&talk.active)clearSiblingSpeech?.(talk.active,m);
   const line=talk.lines.shift();if(!line){live.siblingTalk=null;return false;}
   if(line[5]!==undefined&&learnIncaWarning?.(line[5])===false){live.siblingTalk=null;return false;}
   if(line[6]!==undefined&&learnSiblingFact?.(line[6])!==true){live.siblingTalk=null;return false;}
   if(line[7]!==undefined&&learnSiblingFieldLesson?.(line[7])!==true){live.siblingTalk=null;return false;}
   (talk.spoken??={})[line[0]]=line;
   const duration=dialogueReadDuration?.(line[1])??4000;
   talk.active=line;
   if(line[0]==='inca'){m.thought=line[1];live.incaSpeechUntil=performance.now()+duration;}else think(line[1],duration,true);
   if(line[2]!==undefined||line[3]!==undefined||line[4]!==undefined){
    const bond=state.sharedSiblingBond;
    if(line[2]!==undefined)bond.choreReports=bond.choreReports.concat(line[2]).slice(-80);
    if(line[3]!==undefined){bond.lastNeedsKey=line[3];bond.lastNeedsAt=state.daytime;}
    if(line[4]!==undefined){
     const shown=Array.isArray(bond.berryDiscoveriesSpoken)?bond.berryDiscoveriesSpoken:[];
     if(!shown.includes(line[4]))bond.berryDiscoveriesSpoken=[...shown,line[4]].slice(-48);
     incaRemember(m,'We talked about the berry patch we found together.','knowledge');
     mindWrite('We talked about the berry patch we found together.','knowledge');
     if(line[0]==='inca')m.thought=line[1]; // keep the spoken line visible while recording the memory
    }
    save();
   }
   talk.left=dialogueReadDuration?duration:4200;
  }
  return true;
 }

 live.sharedEncounterCheck+=dt;if(live.sharedEncounterCheck<1000)return false;live.sharedEncounterCheck=0;
 if(!state.autonomy||state.resting||blocked||urgent||nightStrength()>.60||dist(a,state)>115||unsafe())return false;
 const bond=state.sharedSiblingBond??={trust:50,encounters:0,lastAt:-1,memories:[]};
 // Save and restore the in-world timestamp; an invalid or future stamp
 // from a mismatched save clock must not silence the siblings.
 const cooling=(last,length)=>Number.isFinite(last)&&last>=0&&last<=state.daytime&&state.daytime-last<length;
 // A real trail warning takes priority over chatter, but is not transferred unless spoken.
 const warning=pendingIncaWarning?.(a);
 if(warning&&m.needs.hunger>=48&&state.hunger>=48){
  live.siblingTalk={left:0,lines:[
   ['haigen','How were the trails today?'],
   ['inca',warning.line,undefined,undefined,undefined,warning.id],
   ['haigen','Thanks, Inca. I’ll leave some room when I go that way.']]};
  a.moving=false;return true;
 }
 // A short-lived personal observation has value only when its owner actually says it.
 const fact=m.needs.hunger>=65&&state.hunger>=65?pendingSiblingFact?.():null;
 if(fact){
  live.siblingTalk={left:0,lines:[
   [fact.to,'Did you notice anything nearby?'],
   [fact.from,'I heard something and checked nearby, but I did not see what made the sound.',undefined,undefined,undefined,undefined,fact],
   [fact.to,'Thanks. I’ll remember that you already checked there.']]};
  a.moving=false;return true;
 }
 // Only the actual owner can report a real renewable gathering lesson.
 // Commit the listener's knowledge at the spoken line, not the opener.
 const resource=m.needs.hunger>=65&&state.hunger>=65?pendingSiblingFieldLesson?.():null;
 if(resource){
  live.siblingTalk={left:0,lines:[
   [resource.to,'Have you found anything useful lately?'],
   [resource.from,resource.line,undefined,undefined,undefined,undefined,undefined,resource],
   [resource.to,'Thanks. I’ll remember that place when I need supplies.']]};
  a.moving=false;return true;
 }
 if(cooling(bond.lastAt,12))return false;
 let hers,his,kind,report,lines,discovery;
 const recentReports=bond.choreReports=Array.isArray(bond.choreReports)?bond.choreReports.filter(Number.isSafeInteger).slice(-80):[];
 const seen=new Set();
 const journal=(Array.isArray(state.campChoreJournal)?state.campChoreJournal:[]).filter(v=>{
  if(!v||!Number.isSafeInteger(v.id)||v.id<1||!['haigen','inca'].includes(v.owner)||!Number.isFinite(v.day)||
    state.daytime<v.day||state.daytime-v.day>=120||recentReports.includes(v.id)||seen.has(v.id))return false;
  if(v.job==='fire'?!['lit','loaded'].includes(v.detail):!['eggs','store'].includes(v.job)||!Number.isSafeInteger(v.detail)||v.detail<1)return false;
  seen.add(v.id);return true;
 });
 const describe=v=>v.job==='eggs'?'I collected '+v.detail+(v.detail===1?' egg for camp.':' eggs for camp.'):v.job==='store'?'I put '+v.detail+(v.detail===1?' piece of timber in the store.':' pieces of timber in the store.'):v.detail==='lit'?'I lit the campfire.':'I loaded the campfire with timber.';
 const needs=sharedCampNeeds?.()||[];
 const ready=m.needs.hunger>=55&&state.hunger>=55;
 const shown=Array.isArray(bond.berryDiscoveriesSpoken)?bond.berryDiscoveriesSpoken:[];
 if(ready&&Array.isArray(state.sharedBerryDiscoveries))discovery=state.sharedBerryDiscoveries.slice(-24).reverse().find(v=>
  typeof v?.key==='string'&&/^berries:-?\d+:-?\d+$/.test(v.key)&&
  Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.day)&&v.day<=state.daytime&&!shown.includes(v.key));
 const needKey=needs.map(v=>[v.job,v.line,v.owner||null].join(':')).join('|');
 const discussNeeds=needs.length&&(bond.lastNeedsKey!==needKey||!cooling(bond.lastNeedsAt,36));
 if(m.needs.hunger<55&&state.berries>1){state.berries--;m.inventory.berries++;kind='sharing';hers='Haigen gave me some berries. I needed those.';his='I shared some berries with Inca.';}
 else if(state.hunger<55&&m.inventory.berries>1){m.inventory.berries--;state.berries++;kind='sharing';hers='I gave Haigen some of my berries.';his='Inca shared her berries with me.';}
 else if(ready&&journal.length){
  kind='chores-report';
  const latest=['haigen','inca'].map(owner=>journal.slice().reverse().find(v=>v.owner===owner)).filter(Boolean);
  lines=[];const said={};
  for(const v of latest){const other=v.owner==='inca'?'haigen':'inca';said[v.owner]=describe(v);lines.push([v.owner,said[v.owner],v.id],[other,'Good, that will help us.']);}
  if(discussNeeds&&lines.length<=4){const v=needs[0];lines.push(['inca',v.line,undefined,needs.length===1?needKey:undefined]);lines.push(v.owner?[v.owner,'I’ve got that one.']:['haigen','We still have that to do.']);}
  his=said.haigen||'Inca told me: '+said.inca;hers=said.inca||'Haigen told me: '+said.haigen;
 }
 else if(ready&&discussNeeds){
  kind='camp-needs';const v=needs[0];
  lines=v.owner?[['inca',v.line],[v.owner,'I’ve got that one.']]:[['inca',v.line],['haigen','We can take turns getting it done.']];
  if(needs.length>1)lines.push(['haigen',needs[1].line],['inca','We should keep that in mind too.']);
  lines[lines.length-1][3]=needKey;
  hers='We discussed camp needs: '+needs.map(v=>v.line).join(' ');his=hers;
 }
 else if(discovery){
  kind='shared-discovery';
  lines=[['haigen','Do you remember the berry patch we picked together?'],
   ['inca','I marked it in my notes. We can check it once it grows back.',undefined,undefined,discovery.key]];
 }
 else if(m.needs.hunger>=55&&state.hunger>=55&&(report=(m.memories||[]).slice().reverse().find(v=>['food','camp','gathering','foraging','farming'].includes(v.kind)&&typeof v.thought==='string'&&v.thought.length>0&&state.daytime>=v.day&&state.daytime-v.day<120&&!(bond.reported||[]).includes(v.day+':'+v.thought)))){kind='report';hers='I told Haigen: '+report.thought;his='Inca told me: '+report.thought;bond.reported=(bond.reported||[]).concat(report.day+':'+report.thought).slice(-40);}
 else if(state.gardenTier>0&&state.vegetables<30&&m.needs.hunger>=65&&state.hunger>=55&&m.needs.energy>40&&state.energy>40&&(!state.farmAgreement||state.daytime-state.farmAgreement.at>=24)){kind='work';const first=(m.needs.energy>state.energy||m.needs.hunger>state.hunger+10)?'inca':'haigen';state.farmAgreement={at:state.daytime,first,stock:state.vegetables};state.farmDutyTurn=first;hers=first==='inca'?'I agreed to take the next garden duty, then Haigen will take a turn.':'Haigen agreed to take the next garden duty, then I will take a turn.';his=first==='haigen'?'I agreed to take the next garden duty, then Inca will take a turn.':'Inca agreed to take the next garden duty, then I will take a turn.';}
 else if(m.needs.hunger>=55&&state.hunger>=55){kind='conversation';hers='It was nice to catch up with Haigen.';his='I enjoyed catching up with Inca.';}
 else return false;
 if(kind==='shared-discovery'){
  // The interrupted opener is not evidence of a discovery being discussed.
  bond.lastAt=state.daytime;live.siblingTalk={left:0,lines};a.moving=false;save();return true;
 }
 bond.lastAt=state.daytime;bond.encounters++;bond.trust=Math.min(100,bond.trust+(kind==='sharing'?2:1));
 bond.memories.push({day:state.daytime,kind,x:a.x,y:a.y,haigen:his,inca:hers});if(bond.memories.length>80)bond.memories.shift();
 incaRemember(m,hers,kind);mindWrite(his,'social');if(lines){live.siblingTalk={left:0,lines};}else if(kind==='report'){live.siblingTalk={left:0,lines:[['haigen','What have you been doing?'],['inca',report.thought],['haigen','Thanks for keeping me informed.']]};}else if(kind==='work'){const first=state.farmAgreement.first;const other=first==='inca'?'haigen':'inca';live.siblingTalk={left:0,lines:[['inca','We have '+state.vegetables+' vegetables in our supplies. Shall we share the garden work?'],[first,'I can take the next garden duty.'],[other,'Agreed. I will take the following turn.'],['inca','We can take turns until the work is finished.']]};}else if(kind==='conversation'){const pairs=[[['inca','Have you found anything interesting today?'],['haigen','There is always something new in these woods.'],['inca','We should explore together sometime.'],['haigen','I would like that.']],[['haigen','How is your artwork coming along?'],['inca','I have been looking for new things to sketch.'],['haigen','Show me when it is finished!'],['inca','Of course!']]];live.siblingTalk={left:0,lines:pairs[bond.encounters%pairs.length].slice()};}else think(his,3400,true);
 a.activityPause=3500;a.moving=false;m.enjoyment=Math.min(100,(m.enjoyment??65)+5);save();return true;

};
