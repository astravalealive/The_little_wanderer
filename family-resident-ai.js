/* Offline, deterministic resident decision and memory state.
 * Host adapters own movement, inventory, shelter, story eligibility and physical reach.
 */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenFamilyResidentAI=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const VERSION=1, THINK_MS=1800, MEMORY_LIMIT=28, DIARY_LIMIT=18, TRUST_LIMIT=24, ROSTER_LIMIT=128, MAX_TIME=1e14;
 const ACTIONS=Object.freeze(['shelter','eat','rest','recover','idle','socialize','tend','repair','scout','forge','trade','gather','herd','fish','bake','craft','patrol','study']);
 const common={idle:2,shelter:8,eat:10,rest:9,recover:6,socialize:14};
 function profile(needs,weights){return Object.freeze({needs:Object.freeze(needs),weights:Object.freeze({...common,...weights})});}
 const profiles=Object.freeze({
  amy:profile({food:82,energy:89,health:94,knowledge:48,company:58},{tend:40,gather:25,study:33,scout:23,repair:16,socialize:32}),
  ironside:profile({food:68,energy:78,health:88,knowledge:60,company:38},{repair:44,scout:35,craft:37,shelter:22,patrol:28,study:18}),
  elf:profile({food:86,energy:84,health:98},{tend:42,study:40,gather:34,trade:22,socialize:23}),
  'elf-scout':profile({food:86,energy:89,health:98,knowledge:38,company:74},{scout:48,gather:35,rest:13,shelter:15,socialize:23}),
  'elf-gatherer':profile({food:84,energy:85,health:98,knowledge:65,company:68},{scout:23,gather:49,rest:12,shelter:14,socialize:22}),
  'elf-keeper':profile({food:88,energy:82,health:98,knowledge:51,company:69},{scout:30,gather:41,rest:18,shelter:19,socialize:25}),
  'elf-finder':profile({food:85,energy:87,health:98,knowledge:44,company:46},{scout:39,gather:42,rest:12,shelter:13,socialize:43}),
  troll:profile({food:77,energy:94,health:96},{shelter:30,gather:27,repair:35,craft:37,patrol:33}),
  'troll-bram':profile({food:79,energy:90,health:96,knowledge:45,company:63},{gather:38,scout:40,patrol:43,shelter:24,rest:15,socialize:28}),
  'troll-pip':profile({food:76,energy:94,health:96,knowledge:35,company:48},{gather:43,scout:42,patrol:25,shelter:17,rest:12,socialize:40}),
  'troll-orla':profile({food:83,energy:86,health:96,knowledge:53,company:55},{gather:44,scout:31,patrol:29,shelter:24,rest:19,socialize:34}),
  'troll-tor':profile({food:81,energy:92,health:96,knowledge:60,company:70},{gather:34,scout:32,patrol:48,shelter:22,rest:14,socialize:21}),
  dwarf:profile({food:80,energy:88,health:92},{forge:44,repair:37,craft:30,trade:32,gather:24}),
  'dwarf-brokkr':profile({food:80,energy:88,health:96,knowledge:60,company:68},{forge:51,repair:43,craft:41,trade:27,scout:27,patrol:38,socialize:25}),
  'dwarf-sindri':profile({food:80,energy:88,health:96,knowledge:32,company:59},{forge:45,craft:49,trade:32,scout:46,patrol:22,socialize:32}),
  'dwarf-dave':profile({food:80,energy:88,health:96,knowledge:46,company:42},{forge:31,craft:24,trade:53,scout:39,patrol:25,socialize:43}),
  'dwarf-watch':profile({food:80,energy:88,health:96,knowledge:60,company:62},{forge:29,craft:33,trade:33,scout:31,patrol:52,socialize:29}),
  einar:profile({food:79,energy:77,health:93,knowledge:52,company:43},{scout:46,repair:48,craft:45,study:34,gather:37,socialize:28,rest:21,shelter:22}),
  wanderer:profile({food:67,energy:72,health:94,knowledge:42,company:61},{trade:55,scout:49,gather:36,patrol:26,socialize:34,rest:18,shelter:19}),
  volva:profile({food:91,energy:90,health:98,knowledge:76,company:84,mana:100},{tend:55,study:51,patrol:37,scout:38,gather:24,socialize:17,rest:16,shelter:18}),
  niko:profile({food:86,energy:93,health:97,knowledge:35,company:68,mana:100},{study:53,scout:48,tend:35,gather:28,trade:31,socialize:30,rest:18,shelter:18}),
  brian:profile({food:84,energy:91,health:96,knowledge:55,company:65},{patrol:49,scout:43,repair:32,gather:29,socialize:29,rest:14,study:26}),
  'grand-kev':profile({food:82,energy:88,health:96,knowledge:55,company:68},{repair:53,craft:46,patrol:39,scout:33,gather:31,socialize:28}),
  'grand-nanny':profile({food:85,energy:84,health:96,knowledge:47,company:42},{gather:40,scout:30,socialize:48,tend:38,study:34}),
  'saltwick-asa':profile({food:83,energy:86,health:94,knowledge:49,company:62},{fish:54,gather:31,scout:39,socialize:26,rest:18}),
  'saltwick-runa':profile({food:82,energy:84,health:95,knowledge:52,company:44},{bake:55,trade:42,gather:32,study:32,socialize:45,rest:19}),
  'saltwick-torsten':profile({food:85,energy:92,health:97,knowledge:62,company:73},{craft:54,repair:50,trade:27,study:33,socialize:22,rest:16}),
  'saltwick-ragnhild':profile({food:88,energy:87,health:96,knowledge:58,company:54},{herd:55,repair:42,gather:34,trade:31,socialize:35,rest:18}),
  'hamlet-sigrid':profile({food:89,energy:92,health:97,knowledge:48,company:64},{tend:53,gather:49,trade:43,scout:31,study:23,socialize:29}),
  'hamlet-hallvard':profile({food:91,energy:89,health:96,knowledge:59,company:70},{herd:55,gather:36,patrol:40,craft:36,study:25,socialize:26}),
  'hamlet-tove':profile({food:90,energy:86,health:96,knowledge:41,company:49},{craft:56,trade:36,study:45,gather:28,socialize:45}),
  villager:profile({food:83,energy:86,health:91},{trade:32,gather:35,herd:36,fish:36,bake:36,craft:29,tend:37,repair:22}),
  haigen:profile({food:80,energy:83,health:93,knowledge:55,company:62},{scout:37,fish:38,repair:34,study:26,socialize:22}),
  inca:profile({food:82,energy:86,health:93,knowledge:44,company:67},{study:40,tend:35,craft:37,gather:27,socialize:26})
 });
 // This is a whitelist of claims that adapters can confirm, never arbitrary authored text.
 const tags=Object.freeze({
  danger:Object.freeze({action:'scout',line:'I noticed danger on this stretch of wood or trail.',priority:6,ttl:3600000}),
  wolfTrail:Object.freeze({action:'scout',line:'I saw a wolf along the woodland trail. Give that stretch a wide berth.',priority:6,ttl:1466000}),
  blockedRoute:Object.freeze({action:'scout',line:'I could not get through here. Another route is worth trying.',priority:5,ttl:1800000}),
  heardNoise:Object.freeze({action:'scout',line:'I heard something nearby, but did not see what made it.',priority:2,ttl:60000}),
  moundWitness:Object.freeze({action:'scout',line:'I saw a tall figure on a dark camp path while keeping watch.',priority:5,ttl:3600000}),
  moundRepelled:Object.freeze({action:'scout',line:'I saw the tall figure retreat from the standing firelight.',priority:5,ttl:7200000}),
  heardAlarm:Object.freeze({action:'scout',line:'I heard an animal alarm nearby, but did not see its source.',priority:4,ttl:180000}),
  dogAlertSeen:Object.freeze({action:'scout',line:'I saw Jager standing guard nearby.',priority:4,ttl:3600000}),
  alarmChecked:Object.freeze({action:'scout',line:'I checked a safe stretch near the alarm; its cause was not established by sound alone.',priority:3,ttl:180000}),
  dadTrail:Object.freeze({action:'scout',line:'I remember the torn strap matching Dad’s pack found inland. It is a lead, not proof of his whereabouts.',priority:5,ttl:86400000}),
  dryPath:Object.freeze({action:'scout',line:'I found a dry path here.',priority:3,ttl:7200000}),
  trollForecourt:Object.freeze({action:'scout',line:'I reached the troll forecourt by the eastern trail.',priority:4,ttl:14400000}),
  saplingChecked:Object.freeze({action:'tend',line:'I checked on a young tree Amy had tended.',priority:2,ttl:86400000}),
  woodlandTended:Object.freeze({action:'tend',line:'I tended this part of the woodland.',priority:2,ttl:86400000}),
  goodGathering:Object.freeze({action:'gather',line:'I found useful supplies growing here.',priority:4,ttl:5400000}),
  berryPatch:Object.freeze({action:'gather',line:'I found a bush that bears edible berries here. It may need time to grow again.',priority:4,ttl:86400000}),
  craftTimberSource:Object.freeze({action:'gather',line:'I gathered fallen timber here. Fresh fallen wood makes useful material for tools; give it time to replenish.',priority:4,ttl:86400000}),
  repairNeeded:Object.freeze({action:'repair',line:'There is something here in need of repair.',priority:5,ttl:7200000}),
  repairDone:Object.freeze({action:'repair',line:'I finished a repair here.',priority:2,ttl:86400000}),
  groveListening:Object.freeze({action:'study',line:'I spent time listening at the stones of my grove.',priority:2,ttl:5400000}),
  groveSeeded:Object.freeze({action:'tend',line:'I planted or tended a real young tree in my grove.',priority:4,ttl:86400000}),
  seerLore:Object.freeze({action:'study',line:'I shared a tale of the gods at the grove.',priority:3,ttl:86400000}),
  mageTradeFood:Object.freeze({action:'trade',line:'I received genuine ingredients in trade.',priority:3,ttl:5400000}),
  specimenStudied:Object.freeze({action:'study',line:'I safely took a real woodland specimen to study.',priority:4,ttl:86400000}),
  valeCrossing:Object.freeze({action:'scout',line:'I walked through my own portal into Mothlight Vale.',priority:3,ttl:86400000}),
  specimenReleased:Object.freeze({action:'study',line:'I released a living specimen in Mothlight Vale through this portal.',priority:5,ttl:86400000}),
  torchLit:Object.freeze({action:'repair',line:'I lit a real torch on the camp route.',priority:3,ttl:1800000}),
  campPathCleared:Object.freeze({action:'repair',line:'I cleared an obstruction from the camp path.',priority:3,ttl:86400000}),
  mealPrepared:Object.freeze({action:'eat',line:'I prepared a real meal for our camp.',priority:3,ttl:1800000}),
  campSuppliesDelivered:Object.freeze({action:'gather',line:'I brought real ingredients to the camp kitchen.',priority:3,ttl:5400000}),
  mealScarce:Object.freeze({action:'eat',line:'The pantry was low when I looked.',priority:5,ttl:1800000}),
  pantryLoss:Object.freeze({action:'scout',line:'I found evidence of lost food when I checked the pantry.',priority:4,ttl:3600000}),
  pantryWear:Object.freeze({action:'repair',line:'The food-store shutter is worn from keeping pests out. It needs attention before food is lost.',priority:5,ttl:3600000}),
  pantryWoodFetched:Object.freeze({action:'gather',line:'I collected actual timber from the wood shed for the worn pantry shutter.',priority:3,ttl:5400000}),
  foodPreserved:Object.freeze({action:'tend',line:'I hung real surplus mushrooms to dry at the food store.',priority:3,ttl:86400000}),
  fishPreserved:Object.freeze({action:'tend',line:'I hung real surplus fish to dry at the food store.',priority:3,ttl:86400000}),
  meatPreserved:Object.freeze({action:'tend',line:'I hung real surplus meat to dry at the food store.',priority:3,ttl:86400000}),
  neighbourFoodGiven:Object.freeze({action:'trade',line:'I shared real berries with a hungry neighbour.',priority:3,ttl:5400000}),
  neighbourFoodEaten:Object.freeze({action:'eat',line:'A woodland neighbour shared real berries with me.',priority:3,ttl:5400000}),
  fungiShared:Object.freeze({action:'trade',line:'I shared an edible mushroom from a real patch with a hungry neighbour.',priority:3,ttl:5400000}),
  fungiReceived:Object.freeze({action:'eat',line:'A neighbour shared a real edible mushroom with me.',priority:3,ttl:5400000}),
  tradeFoodEaten:Object.freeze({action:'eat',line:'I ate the real berries I received in trade.',priority:3,ttl:5400000}),
  mealShared:Object.freeze({action:'eat',line:'We had enough food to share here.',priority:3,ttl:1800000}),
  forgeStock:Object.freeze({action:'forge',line:'The smithy had materials ready to work.',priority:3,ttl:5400000}),
  barFinished:Object.freeze({action:'forge',line:'I helped finish a real iron bar at the forge.',priority:4,ttl:86400000}),
  deliveredFood:Object.freeze({action:'trade',line:'I carried real supplies back to the forge pantry.',priority:4,ttl:86400000}),
  einarYardChecked:Object.freeze({action:'scout',line:'I walked the workshop boundary and checked the old yard.',priority:3,ttl:86400000}),
  einarKeepsake:Object.freeze({action:'study',line:'Astrid’s keepsake was returned before I entrusted the workshop to Haigen.',priority:5,ttl:86400000}),
  wandererTrade:Object.freeze({action:'trade',line:'I completed a real exchange on my travels.',priority:3,ttl:5400000}),
  wandererCamp:Object.freeze({action:'tend',line:'I lit my own campfire using carried wood.',priority:2,ttl:5400000}),
  marketStock:Object.freeze({action:'trade',line:'There were supplies available at market.',priority:3,ttl:3600000}),
  campReserveProtected:Object.freeze({action:'trade',line:'I explained that our remaining food was needed by the family.',priority:3,ttl:5400000}),
  campReserveRespected:Object.freeze({action:'trade',line:'The family had no ingredients to spare. I respected their need to keep them.',priority:3,ttl:5400000}),
  reserveRespectWitness:Object.freeze({action:'trade',line:'I saw a visitor respect a family food reserve.',priority:4,ttl:5400000}),
  saltwickCatch:Object.freeze({action:'fish',line:'I landed a real catch from the coastal shoal.',priority:3,ttl:5400000}),
  saltwickBread:Object.freeze({action:'bake',line:'The bakehouse produced a real batch of bread.',priority:3,ttl:5400000}),
  saltwickFitting:Object.freeze({action:'craft',line:'I shaped real timber into a boat fitting.',priority:3,ttl:5400000}),
  saltwickForgeImport:Object.freeze({action:'study',line:'I checked the boat-shed tally of iron fittings brought back from the Forge.',priority:3,ttl:5400000}),
  saltwickHay:Object.freeze({action:'herd',line:'I gathered hay from the pasture.',priority:3,ttl:5400000}),
  saltwickMilk:Object.freeze({action:'herd',line:'The herd produced milk after grazing.',priority:4,ttl:5400000}),
  saltwickGrainLow:Object.freeze({action:'gather',line:'The bakehouse grain supply was nearly empty.',priority:4,ttl:5400000}),
  hamletSown:Object.freeze({action:'tend',line:'I sowed real barley seed in the field.',priority:3,ttl:86400000}),
  hamletHarvest:Object.freeze({action:'gather',line:'I cut a real harvest of ripe barley.',priority:4,ttl:86400000}),
  hamletBarleyDelivered:Object.freeze({action:'trade',line:'I delivered a genuine load of barley to the bakehouse.',priority:4,ttl:86400000}),
  hamletFishGift:Object.freeze({action:'trade',line:'At the bakehouse, a parcel of surplus fish was exchanged for barley.',priority:4,ttl:86400000}),
  hamletFishStored:Object.freeze({action:'trade',line:'I brought the coastal fish safely back to the barn.',priority:4,ttl:86400000}),
  hamletWool:Object.freeze({action:'herd',line:'I sheared a real mature fleece and gathered wool.',priority:3,ttl:86400000}),
  hamletWoolStored:Object.freeze({action:'herd',line:'I put genuine fleece into the shared wool store.',priority:3,ttl:86400000}),
  hamletSpun:Object.freeze({action:'craft',line:'I spun actual fibre into yarn.',priority:3,ttl:86400000}),
  hamletCloth:Object.freeze({action:'craft',line:'I wove a real piece of cloth from yarn.',priority:4,ttl:86400000}),
  hamletReceipt:Object.freeze({action:'study',line:'I read the actual barley delivery tally at the wool shelf.',priority:3,ttl:86400000}),
  livestockSafe:Object.freeze({action:'herd',line:'I checked the animals and they were safe here.',priority:2,ttl:3600000}),
  fishingWater:Object.freeze({action:'fish',line:'I found water worth fishing here.',priority:4,ttl:5400000}),
  stoneLesson:Object.freeze({action:'study',line:'I learned an actual lesson at the Knowledge Stone.',priority:4,ttl:86400000}),
  woodLore:Object.freeze({action:'study',line:'I learnt that wood should be split along the grain before shaping it.',priority:2,ttl:86400000})
 });
 const own=(o,k)=>!!o&&Object.hasOwn(o,k);
 const isId=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{0,39}$/.test(s)&&!['constructor','prototype'].includes(s);
 const stamp=n=>Number.isFinite(n)&&n>=0&&n<=MAX_TIME?Math.floor(n):null;
 const clamp=(n,lo,hi,f=lo)=>Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):f;
 const visitPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=30000&&Math.abs(p.y)<=30000?
  {x:Math.round(p.x),y:Math.round(p.y)}:null;
 const locKey=p=>p?Math.round(p.x/32)+':'+Math.round(p.y/32):'none';
 const relationMap=()=>Object.create(null);
 const INSIGHT_ACTIONS=new Set(['scout','repair','tend','gather','eat','forge','trade','herd','fish','study','bake','craft']);
 const event=(o,roster)=>{
  // Save entries are untrusted JSON: never coerce a malformed property into an identity.
  if(!o||typeof o.tag!=='string'||typeof o.author!=='string'||typeof o.source!=='string'||
   !own(tags,o.tag)||stamp(o.at)===null||!own(roster,o.author)||!own(roster,o.source)||!['firsthand','conversation','diary'].includes(o.via))return null;
  if(o.via==='firsthand'&&o.author!==o.source)return null;
  const reputation=o.tag==='reserveRespectWitness';
  if(reputation&&(typeof o.subject!=='string'||!own(roster,o.subject)||o.subject===o.author||o.subject===o.source||o.author!==o.source||!o.subject.startsWith('dwarf-')||o.via==='diary'||!visitPoint(o.location)))return null;
  return {tag:o.tag,at:stamp(o.at),author:o.author,source:o.source,via:o.via,location:visitPoint(o.location),...(reputation?{subject:o.subject}:{})};
 };
 function sameFact(a,b){return a.tag===b.tag&&a.author===b.author&&a.subject===b.subject&&locKey(a.location)===locKey(b.location);}
 // Keep at most four already witnessed historical facts within the existing
 // book size. A landmark visit is history, never evidence that its route
 // remains safe today. Ordinary observations still age and are evicted.
 const historicalLimits=Object.freeze({dadTrail:2,trollForecourt:1,valeCrossing:1});
 function boundedMemory(entries,limit){
  if(entries.length<=limit)return entries;
  const keep=new Set();
  for(const [tag,count] of Object.entries(historicalLimits)){
   const eligible=entries.map((e,i)=>({e,i})).filter(({e})=>e.tag===tag&&visitPoint(e.location));
   eligible.sort((a,b)=>(b.e.via==='firsthand')-(a.e.via==='firsthand')||b.e.at-a.e.at||b.i-a.i);
   const authors=new Set();let n=0;
   for(const {e,i} of eligible){if(authors.has(e.author))continue;keep.add(i);authors.add(e.author);if(++n>=count)break;}
  }
  // A still-retained reputation observation cannot be farmed by flooding other memories.
  const subjects=new Set();
  for(let i=entries.length-1;i>=0&&keep.size<limit;i--){
   const e=entries[i];if(e.tag!=='reserveRespectWitness'||subjects.has(e.subject))continue;
   subjects.add(e.subject);keep.add(i);
  }
  for(let i=entries.length-1;i>=0&&keep.size<limit;i--)keep.add(i);
  return entries.filter((_,i)=>keep.has(i));
 }
 function cleanMemory(raw,roster){
  const out=[];
  if(Array.isArray(raw))for(const candidate of raw.slice(-MEMORY_LIMIT*2)){
   const e=event(candidate,roster);if(!e)continue;
   const i=out.findIndex(x=>sameFact(x,e));if(i>=0)out.splice(i,1);
   out.push(e);
  }
  return boundedMemory(out,MEMORY_LIMIT);
 }
 function cleanDiary(raw,id,roster){
  const out=[];
  if(Array.isArray(raw))for(const candidate of raw.slice(-DIARY_LIMIT*2)){
   const e=event(candidate,roster),loc=visitPoint(candidate?.homeLocation);
   if(!e||e.author!==id||e.via!=='firsthand'||!isId(candidate.home)||stamp(candidate.writtenAt)===null||candidate.writtenAt<e.at||!loc)continue;
   if(!out.some(x=>sameFact(x,e)&&x.home===candidate.home))out.push({...e,home:candidate.home,homeLocation:loc,writtenAt:stamp(candidate.writtenAt)});
  }
  return boundedMemory(out,DIARY_LIMIT);
 }
 function load(raw,roster={amy:'amy',ironside:'ironside'}){
  const known=relationMap();
  for(const [id,kind] of Object.entries(roster||{}).slice(0,ROSTER_LIMIT))if(isId(id)&&own(profiles,kind))known[id]=kind;
  const actors=relationMap();
  for(const [id,kind] of Object.entries(known)){
   const p=profiles[kind],prev=raw?.version===VERSION&&own(raw?.actors,id)?raw.actors[id]:null;
   const relationships=relationMap();
   const others=Object.keys(prev?.relationships||{}).filter(k=>k!==id&&own(known,k)).slice(0,TRUST_LIMIT);
   for(const k of others)relationships[k]=clamp(prev.relationships[k],0,100,50);
   const needs=Object.fromEntries(Object.entries(p.needs).map(([k,v])=>[k,clamp(prev?.needs?.[k],0,100,v)]));
   const lastAction=ACTIONS.includes(prev?.lastAction)?prev.lastAction:null;
   const lastOutcome=['done','blocked','observed'].includes(prev?.lastOutcome)?prev.lastOutcome:null;
   actors[id]={id,kind,needs,relationships,memory:cleanMemory(prev?.memory,known),diary:cleanDiary(prev?.diary,id,known),
    lastAction,lastOutcome,lastOutcomeAt:stamp(prev?.lastOutcomeAt),lastTarget:isId(prev?.lastTarget)?prev.lastTarget:null,
    decision:null,decisionAt:null};
  }
  return {version:VERSION,actors};
 }
 const actor=(b,id)=>own(b?.actors,id)?b.actors[id]:null;
 function advanceSocial(book,id,elapsedMs){
  const a=actor(book,id);if(!a||!Number.isFinite(elapsedMs)||elapsedMs<=0)return false;
  const dt=Math.min(elapsedMs,60000)/1000,n=a.needs;
  if(own(n,'knowledge'))n.knowledge=Math.max(0,n.knowledge-dt*.028);
  if(own(n,'company'))n.company=Math.max(0,n.company-dt*.038);
  return true;
 }
 function advance(book,id,elapsedMs,{activity='idle'}={}){
  const a=actor(book,id);if(!a||!Number.isFinite(elapsedMs)||elapsedMs<=0)return false;
  const dt=Math.min(elapsedMs,60000)/1000;
  // Only actual completed meals/rest/recovery replenish; a decision grants nothing.
  const effort=activity==='working'?1.4:activity==='moving'?1:.48,n=a.needs;
  n.food=Math.max(0,n.food-dt*.064*effort);
  n.energy=Math.max(0,n.energy-dt*.082*effort);
  advanceSocial(book,id,elapsedMs);
  if(n.food===0)n.health=Math.max(0,n.health-dt*.018);
  return true;
 }
 function recent(now,e){return now>=e.at&&now-e.at<=tags[e.tag].ttl;}
 function decide(book,id,options={}){
  const a=actor(book,id),now=stamp(options.now);
  if(!a||now===null||options.enabled!==true||!Array.isArray(options.available))return null;
  const all=new Set(options.available.filter(x=>ACTIONS.includes(x)));
  const n=a.needs,safe=options.safe!==false,night=options.night===true;
  const candidates=ACTIONS.filter(k=>all.has(k)&&own(profiles[a.kind].weights,k));
  if(!candidates.length){a.decision=null;a.decisionAt=now;return null;}
  const emergency=!safe&&all.has('shelter')?'shelter':n.food<22&&all.has('eat')?'eat':n.health<30&&all.has('recover')?'recover':null;
  if(emergency){a.decision=emergency;a.decisionAt=now;return emergency;}
  if(a.decisionAt!==null&&now>=a.decisionAt&&now-a.decisionAt<THINK_MS&&candidates.includes(a.decision))return a.decision;
  const at=visitPoint(options.location);
  const near=e=>!at||!e.location||Math.hypot(at.x-e.location.x,at.y-e.location.y)<224;
  let best=null,high=-Infinity;
  for(const k of candidates){
   let score=profiles[a.kind].weights[k];
   if(k==='eat')score+=Math.max(0,73-n.food)*2;
   if(k==='scout'&&own(n,'knowledge'))score+=Math.max(0,68-n.knowledge)*.8;
   if(k==='socialize'&&own(n,'company'))score+=Math.max(0,70-n.company)*1.1;
   if(k==='recover')score+=Math.max(0,79-n.health)*2;
   if(k==='rest')score+=Math.max(0,74-n.energy)*2+(night?48:0);
   if(k==='shelter')score+=!safe?88:(night?13:0);
   if(night&&['scout','trade','tend','herd','patrol','gather','fish'].includes(k))score-=23;
   if(a.lastAction===k&&a.lastOutcome==='blocked'&&a.lastOutcomeAt!==null&&now>=a.lastOutcomeAt&&now-a.lastOutcomeAt<9000)score-=52;
   for(const e of a.memory){
    if(!near(e)||!recent(now,e))continue;
    const weight=e.via==='firsthand'?1:.65+(a.relationships[e.source]??50)/200;
    if(e.tag==='danger'||e.tag==='wolfTrail'||e.tag==='blockedRoute'){
     if(['scout','gather','herd','fish','tend','patrol'].includes(k))score-=32*weight;
     if(k==='shelter'||k==='repair')score+=9*weight;
    }else if(e.tag==='mealScarce'&&k==='eat'&&n.food>=22)score-=10*weight;
    else if(e.tag==='repairNeeded'&&k==='repair')score+=21*weight;
    else if(!['woodlandTended','repairDone','livestockSafe','reserveRespectWitness'].includes(e.tag)&&tags[e.tag].action===k)score+=11*weight;
   }
   if(a.lastAction===k&&a.lastOutcome==='done'&&a.lastOutcomeAt!==null&&now>=a.lastOutcomeAt&&now-a.lastOutcomeAt<6500)score-=8;
   if(score>high){high=score;best=k;}
  }
  a.decision=best;a.decisionAt=now;
  return best;
 }
 // Explain an operational feeling from real needs and dated observations;
 // this is a simulation state, not a claim of consciousness.
 function feeling(book,id,{now,location,safe=true}={}){
  const a=actor(book,id),time=stamp(now),loc=visitPoint(location);
  if(!a||time===null)return 'Settled';
  const n=a.needs,close=e=>e.location&&loc&&Math.hypot(e.location.x-loc.x,e.location.y-loc.y)<180;
  if(!safe||a.memory.some(e=>e.via==='firsthand'&&e.tag==='danger'&&close(e)&&recent(time,e)&&time-e.at<18000))return 'Uneasy';
  if(n.food<45)return 'Hungry';
  if(n.energy<40)return 'Tired';
  if(a.lastOutcome==='blocked'&&a.lastOutcomeAt!==null&&time>=a.lastOutcomeAt&&time-a.lastOutcomeAt<9000)return 'Frustrated';
  if(own(n,'company')&&n.company<52)return 'Lonely';
  if(own(n,'knowledge')&&n.knowledge<65)return 'Curious';
  return 'Settled';
 }
 // A local craft lesson is historical source knowledge, not a current stock
 // report. The host must separately validate the present resource and route.
 function craftTimberKnown(book,id,point,now){
  const a=actor(book,id),p=visitPoint(point),time=stamp(now);
  return !!(a&&p&&time!==null&&a.memory.some(e=>e.tag==='craftTimberSource'&&e.author==='wanderer'&&e.source==='wanderer'&&e.via==='conversation'&&e.location?.x===p.x&&e.location?.y===p.y&&recent(time,e)));
 }
 function chooseSite(book,id,candidates,{now,location,goal='gather'}={}){
  const a=actor(book,id),time=stamp(now),origin=visitPoint(location);
  if(!a||time===null||!origin||!Array.isArray(candidates))return null;
  let best=null;
  for(const raw of candidates.slice(0,24)){
   const p=visitPoint(raw);if(!p||raw.available===false)continue;
   const near=a.memory.filter(e=>e.location&&Math.hypot(e.location.x-p.x,e.location.y-p.y)<72&&recent(time,e));
   const danger=near.some(e=>e.tag==='danger'||e.tag==='wolfTrail');
   if(danger)continue;
   const blocked=near.some(e=>e.tag==='blockedRoute'&&Math.hypot(e.location.x-p.x,e.location.y-p.y)<28&&time-e.at<30000);
   const heard=near.some(e=>e.tag==='goodGathering'&&e.author!==id);
   const plant=goal==='eat'&&raw.food===true&&Number.isSafeInteger(raw.foodId)&&visitPoint(raw.plantAt);
   const learnedPlant=plant&&a.memory.some(e=>e.tag==='berryPatch'&&e.via==='conversation'&&e.author===e.source&&e.author.startsWith('elf-')&&e.location?.x===plant.x&&e.location?.y===plant.y&&recent(time,e));
   const visited=near.some(e=>e.author===id&&(e.tag==='goodGathering'||goal==='scout'&&e.tag==='dryPath'));
   let score=100-Math.hypot(p.x-origin.x,p.y-origin.y)*.028-clamp(raw.rank,0,23)*4;
   if(raw.checked)score-=65;
   if(blocked)score-=30;
   if(heard)score-=goal==='eat'?0:27;
   if(learnedPlant)score+=24;
   if(visited)score-=goal==='scout'?34:8;
   if(goal==='scout'&&!visited&&!heard)score+=18;
   if(!best||score>best.score)best={site:raw,score,reason:blocked?'Last route was blocked':learnedPlant?'An elf taught me where these berries grow.':goal==='scout'&&!visited&&!heard?'I want to learn about this patch':heard?'A neighbour already checked nearby':goal==='eat'?'I need food':'I can reach this patch'};
  }
  return best;
 }
 function addMemory(a,e){
  const i=a.memory.findIndex(m=>sameFact(m,e));
  if(i>=0){
   if(a.memory[i].via==='firsthand'&&e.via!=='firsthand')return false;
   if(e.at<=a.memory[i].at)return false;
   a.memory.splice(i,1);
  }
  a.memory.push(e);if(a.memory.length>MEMORY_LIMIT)a.memory.splice(0,a.memory.length,...boundedMemory(a.memory,MEMORY_LIMIT));return a.memory.includes(e);
 }
 function record(book,id,o={}){
  const a=actor(book,id),now=stamp(o.now);
  if(!a||now===null||!ACTIONS.includes(o.action)||!['done','blocked','observed'].includes(o.outcome))return false;
  const target=isId(o.target)?o.target:null;
  if(a.lastOutcomeAt!==null&&(now<a.lastOutcomeAt||a.lastOutcome===o.outcome&&a.lastAction===o.action&&a.lastTarget===target&&now-a.lastOutcomeAt<1000))return false;
  // An adapter reports 'done' only after existing world operations succeeded.
  if(o.outcome==='done'){
   const n=a.needs;
   if(o.action==='eat')n.food=Math.min(100,n.food+clamp(o.gain,0,65,42));
   if(o.action==='rest')n.energy=Math.min(100,n.energy+clamp(o.gain,0,65,38));
   if(o.action==='recover')n.health=Math.min(100,n.health+clamp(o.gain,0,55,30));
  }
  Object.assign(a,{lastAction:o.action,lastOutcome:o.outcome,lastOutcomeAt:now,lastTarget:target,decisionAt:null});
  const tag=o.tag,location=visitPoint(o.location);
  if(location&&tag!=='reserveRespectWitness'&&own(tags,tag)&&INSIGHT_ACTIONS.has(o.action)&&tags[tag].action===o.action&&
   (o.outcome!=='blocked'||tag==='blockedRoute'||tag==='mealScarce')){
   const newFact=!a.memory.some(e=>e.tag===tag&&e.author===id&&locKey(e.location)===locKey(location));
   if(addMemory(a,{tag,location,at:now,author:id,source:id,via:'firsthand'})&&newFact&&own(a.needs,'knowledge'))a.needs.knowledge=Math.min(100,a.needs.knowledge+16);
  }
  return true;
 }
 function improveTrust(a,id,delta){
  if(!own(a.relationships,id)&&Object.keys(a.relationships).length>=TRUST_LIMIT)return;
  a.relationships[id]=Math.min(100,(a.relationships[id]??50)+delta);
 }
 // Only an actual host-observed completed encounter may create reputation.
 // Witness identity, distinct subject, location and original timestamp survive saves.
 function observeReputation(book,witness,subject,{now,location,inReach=false,actual=false}={}){
  const a=actor(book,witness),b=actor(book,subject),time=stamp(now),p=visitPoint(location);
  if(!a||!b||typeof subject!=='string'||witness===subject||!subject.startsWith('dwarf-')||time===null||!p||inReach!==true||actual!==true)return false;
  if(a.memory.some(e=>e.tag==='reserveRespectWitness'&&e.subject===subject&&recent(time,e)))return false;
  if(!addMemory(a,{tag:'reserveRespectWitness',at:time,author:witness,source:witness,via:'firsthand',location:p,subject}))return false;
  improveTrust(a,subject,4);a.decisionAt=null;return true;
 }
 function factLine(e){
  const n={'dwarf-brokkr':'Brokkr','dwarf-sindri':'Sindri','dwarf-dave':'Dave','dwarf-watch':'the Forge watch'};
  if(e?.tag==='reserveRespectWitness'&&own(n,e.subject))return 'I saw '+n[e.subject]+' respect a family food reserve.';
  return tags[e?.tag]?.line||'';
 }
 function shareable(book,from,to,{now,tag,inReach=false,firsthand=false,location=null}={}){
  const a=actor(book,from),b=actor(book,to),time=stamp(now);
  if(!a||!b||from===to||time===null||inReach!==true||tag!=null&&!own(tags,tag))return null;
  const point=visitPoint(location);
  if(location&&!point)return null;
  const seen=a.memory.slice().reverse().find(e=>(!tag||e.tag===tag)&&(recent(time,e)||tag==='dadTrail'&&e.tag==='dadTrail'&&time>=e.at)&&e.author!==to&&
   (!point||e.location?.x===point.x&&e.location?.y===point.y)&&
   (!firsthand||e.author===from&&e.source===from&&e.via==='firsthand')&&
   (e.tag!=='reserveRespectWitness'||e.via==='firsthand'&&e.author===from&&e.source===from&&e.subject!==to&&(b.relationships[from]??50)>=53&&!b.memory.some(m=>m.tag===e.tag&&m.subject===e.subject&&recent(time,m)))&&
   !b.memory.some(m=>sameFact(m,e)&&(!firsthand||m.via==='firsthand'||!(replacesExpiredWolf(m,e,time)||e.tag==='pantryWear'&&e.at>m.at))));
  return seen?{...seen,location:visitPoint(seen.location)}:null;
 }
 function share(book,from,to,opts={}){
  const chosen=shareable(book,from,to,opts);
  if(!chosen)return false;
  const a=actor(book,from),b=actor(book,to);
  if(!addMemory(b,{...chosen,source:from,via:'conversation'}))return false;
  improveTrust(b,from,3);improveTrust(a,to,1);if(chosen.tag==='reserveRespectWitness')improveTrust(b,chosen.subject,2);b.decisionAt=null;
  if(own(b.needs,'knowledge'))b.needs.knowledge=Math.min(100,b.needs.knowledge+9);
  for(const person of [a,b])if(own(person.needs,'company'))person.needs.company=Math.min(100,person.needs.company+18);
  return true;
 }
 // A repeated read never renews a warning. Only a newer physical observation
 // may replace the already-expired warning for that author and trail cell.
 function replacesExpiredWolf(old,seen,now){
  return seen.tag==='wolfTrail'&&old.at<seen.at&&now-old.at>tags.wolfTrail.ttl;
 }
 function unfiledDiaryNote(a,author,time){
  return a.memory.slice().reverse().find(e=>e.author===author&&e.via==='firsthand'&&e.tag!=='reserveRespectWitness'&&recent(time,e)&&
   !a.diary.some(d=>sameFact(d,e)&&!replacesExpiredWolf(d,e,time)));
 }
 function hasDiaryNote(book,author,now){
  const a=actor(book,author),time=stamp(now);
  return !!(a&&time!==null&&unfiledDiaryNote(a,author,time));
 }
 function writeDiary(book,author,{now,atHome=false,home,location}={}){
  const a=actor(book,author),time=stamp(now),loc=visitPoint(location);
  if(!a||atHome!==true||time===null||!isId(home)||!loc)return false;
  const note=unfiledDiaryNote(a,author,time);
  if(!note)return false;
  const old=a.diary.findIndex(d=>sameFact(d,note));
  if(old>=0)a.diary.splice(old,1);
  a.diary.push({...note,location:visitPoint(note.location),home,homeLocation:loc,writtenAt:time});
  if(a.diary.length>DIARY_LIMIT)a.diary.splice(0,a.diary.length,...boundedMemory(a.diary,DIARY_LIMIT));return true;
 }
 function readDiary(book,author,{nearHome=false,home}={}){
  const a=actor(book,author);
  if(!a||nearHome!==true||!isId(home))return [];
  return a.diary.filter(x=>x.home===home).map(x=>({...x,line:tags[x.tag].line,location:visitPoint(x.location),homeLocation:visitPoint(x.homeLocation)}));
 }
 function learnDiary(book,author,learner,{now,nearHome=false,home}={}){
  const b=actor(book,learner),time=stamp(now);
  if(!b||time===null||learner===author)return false;
  const found=readDiary(book,author,{nearHome,home}).filter(e=>(recent(time,e)||e.tag==='dadTrail'&&time>=e.at)&&time>=e.writtenAt&&!b.memory.some(m=>sameFact(m,e)&&(m.via==='firsthand'||!replacesExpiredWolf(m,e,time))))
   .sort((a,b)=>tags[b.tag].priority-tags[a.tag].priority||b.writtenAt-a.writtenAt)[0];
  if(!found)return false;
  const {tag,at,location}=found;
  if(!addMemory(b,{tag,at,location,author,source:author,via:'diary'}))return false;
  improveTrust(b,author,1);b.decisionAt=null;return true;
 }
 // Bounded, side-effect-free lookahead for a real finite supply delivery.
 // The adapter supplies validated approach points, stock and expected yields,
 // and must revalidate each step before actual movement or inventory changes.
 function planSupply({origin,destination,carried,reserve,amount,capacity,sources}={}){
  if(!visitPoint(origin)||!visitPoint(destination)||![carried,reserve,amount,capacity].every(Number.isSafeInteger)||
    carried<0||reserve<0||amount<1||capacity<1||capacity>100||carried>capacity||reserve+amount>capacity||!Array.isArray(sources))return null;
  const seen=new Set(),candidates=[];
  for(const s of sources.slice(0,8)){
   if(!Number.isSafeInteger(s?.id)||s.id<1||seen.has(s.id)||!visitPoint(s)||!Number.isSafeInteger(s.yield)||s.yield<1||s.yield>capacity)continue;
   seen.add(s.id);candidates.push(s);
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let best=null,nodes=0;
  function search(at,bag,steps,used,cost){
   if(++nodes>128)return;
   if(bag>=reserve+amount){
    const total=cost+distance(at,destination);
    if(!best||total<best.cost)best={steps:[...steps,{kind:'deliver',amount}],cost:total};
    return;
   }
   if(steps.length>=3)return;
   for(const s of candidates){
    if(used.has(s.id))continue;
    const nextCost=cost+distance(at,s)+20;
    if(best&&nextCost>=best.cost)continue;
    used.add(s.id);search(s,Math.min(capacity,bag+s.yield),[...steps,{kind:'gather',id:s.id}],used,nextCost);used.delete(s.id);
   }
  }
  search(origin,carried,[],new Set(),0);
  return best?{...best,nodes:Math.min(nodes,128)}:null;
 }
 return Object.freeze({VERSION,THINK_MS,MEMORY_LIMIT,DIARY_LIMIT,TRUST_LIMIT,ROSTER_LIMIT,ACTIONS,profiles,tags,load,advance,advanceSocial,decide,feeling,chooseSite,craftTimberKnown,planSupply,record,observeReputation,factLine,share,shareable,hasDiaryNote,writeDiary,readDiary,learnDiary});
});
