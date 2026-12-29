/* Starting knowledge and recall of verified game events. Conversation cannot write either. */
(function(root){
 'use strict';
 const canon=Object.freeze({
  parents:'Sean Ironside is Haigen and Inca’s father.',
  siblings:'Inca is Haigen’s older sister. Haigen is Inca’s younger brother. Haigen has known Inca his entire life; Inca has known Haigen since he was born.',
  before:'They remember their family setting sail together in a Norse longboat to look for new lands.',
  gap:'They woke among the wreckage. Neither remembers what caused the crash or what happened during it. Their father was missing when they woke, and they do not know where he is.',
  stone:'Their grandfather had died by the time they awoke. They buried him beneath the unusual stone. They first met Niko after waking in the wreck, and his magic helped the stone glow. It is now the Knowledge Stone.'
 });
 const kin=Object.freeze({
  haigen:Object.freeze({name:'Haigen',full:'Haigen Seansson',other:'Inca',relation:'older sister',self:'younger brother',otherOlder:true}),
  inca:Object.freeze({name:'Inca',full:'Inca Seansdóttir',other:'Haigen',relation:'younger brother',self:'older sister',otherOlder:false})
 });
 // Authored family identity is separate from learned trust. No fabricated
 // genealogy or current whereabouts, and Amy's first meeting remains gated.
 const familyNames=Object.freeze({haigen:'Haigen',inca:'Inca',ironside:'Sean Ironside',amy:'Amy',kev:'Grandad Kev',nanny:'Big Nanny',brian:'Uncle Brian'});
 const familyJobs=Object.freeze({haigen:'younger brother and explorer',inca:'older sister, artist and night watch',ironside:'father and protector',amy:'forest caretaker and family ally',kev:'groundskeeper and torch keeper',nanny:'cook and keeper of the hearth',brian:'guardian and sentry'});
 function isFamily(id){return Object.hasOwn(familyNames,id);}
 function roleOf(observer,subject,known={}){
  if(!isFamily(observer)||observer===subject)return null;
  if(subject==='fenrir')return (observer==='haigen'||observer==='inca'?'Grandad’s wolf':observer==='ironside'?'Dad’s wolf':'family wolf')+' and guardian of the Knowledge Stone';
  if(!isFamily(subject))return null;
  if(subject==='amy'&&(observer==='haigen'||observer==='inca')&&known.metAmy!==true)return null;
  if(observer==='haigen'&&subject==='inca')return 'older sister';
  if(observer==='inca'&&subject==='haigen')return 'younger brother';
  if((observer==='haigen'||observer==='inca')&&subject==='ironside')return 'father';
  if(observer==='ironside'&&subject==='haigen')return 'son';
  if(observer==='ironside'&&subject==='inca')return 'daughter';
  // Reciprocal social kinship from the already-established in-game titles;
  // this does not assign biological parentage or the branch of the family.
  if(observer==='kev'||observer==='nanny'){
   if(subject==='haigen')return 'grandson';
   if(subject==='inca')return 'granddaughter';
  }
  if(observer==='brian'){
   if(subject==='haigen')return 'nephew';
   if(subject==='inca')return 'niece';
  }
  if(subject==='haigen')return 'Haigen, younger sibling and explorer';
  if(subject==='inca')return 'Inca, older sibling, artist and protector';
  if(subject==='ironside')return 'Haigen and Inca’s father';

  if(subject==='kev')return 'Grandad Kev, family groundskeeper';
  if(subject==='nanny')return 'Big Nanny, keeper of the hearth';
  if(subject==='brian')return 'Uncle Brian, family guardian';
  if(subject==='amy')return 'family ally and forest caretaker';
  return 'family member';
 }
 function knownRoles(observer,known={}){
  if(!isFamily(observer))return [];
  return [...Object.keys(familyNames),'fenrir'].flatMap(id=>{const relation=roleOf(observer,id,known);return relation?[{id,name:familyNames[id]||'Fenrir',relation}]:[];});
 }
 function selfRole(id){return isFamily(id)?familyJobs[id]:null;}
 function since(k){return k.otherOlder?'I’ve known her my whole life.':'I’ve known him since he was born.';}
 function relationship(actor){const k=kin[actor];return k?k.other+' is my '+k.relation+'. '+since(k):null;}
 const forage=Object.freeze({berries:'berries',mushroom:'mushrooms',sunpetal:'Sunpetal',moonbell:'Moonbell',emberbloom:'Emberbloom',frostleaf:'Frostleaf',honeyheart:'Honeyheart',starwort:'Starwort'});
 function memories(actor,known={}){
  if(!Object.hasOwn(kin,actor))return [];
  const result=[],seen=new Set();
  if(known.lightleaf===true&&typeof known.leaflet==='string'&&known.leaflet.length<300)
   result.push({kind:'lightleaf',source:'firsthand',place:'Álfheim',subject:'Lightleaf',detail:known.leaflet});
  const fields=Array.isArray(known.field)?known.field.slice(-100).reverse():[];
  for(const e of fields){
   if(!e||!Number.isFinite(e.x)||!Number.isFinite(e.y)||!Number.isFinite(e.at)||e.at<=0||e.at>8640000000000000||Number.isFinite(known.now)&&e.at>known.now)continue;
   const detail=typeof e.detail==='string'?e.detail:'';
   // A kind alone is not proof of harvesting. Accept only the existing completed-work records.
   const berry=e.kind==='berries'&&(/^(?:Shared harvest|I picked ripe berries here\.|I collected the marked berries\.|I picked .*berries.*|(?:Inca|Haigen) told me where (?:she|he) found berries\.)$/i.test(detail));
   const fungus=e.kind==='mushrooms'&&/^I (?:picked|collected) (?:edible|medicinal) mushrooms (?:here|from the marked spot)\.$/.test(detail);
   const key=berry?'berries':fungus?'mushroom':e.kind==='gather'?detail.toLowerCase():null;
   if(!key||!Object.hasOwn(forage,key))continue;
   const source=e.source==='experience'?'firsthand':e.source===(actor==='haigen'?'inca':'haigen')?kin[e.source].name:null;
   const tag=source+':'+key;
   if(!source||seen.has(tag))continue;
   seen.add(tag);
   const day=Number.isSafeInteger(e.gameDay)&&e.gameDay>0&&(!Number.isFinite(known.gameDay)||e.gameDay<=known.gameDay)?e.gameDay:null;
   result.push({kind:'forage',source,subject:forage[key],at:e.at,x:e.x,y:e.y,gameDay:day,food:key==='berries'||key==='mushroom'&&/\bedible mushrooms\b/.test(detail)});
   if(seen.size===10)break;
  }
  return result;
 }
 function memoryDate(event){
  if(Number.isSafeInteger(event.gameDay)&&event.gameDay>0)return 'Day '+event.gameDay+' in the world';
  // Old records contain real UTC timestamps, not a recoverable in-game day.
  return Number.isFinite(event.at)&&event.at>0&&event.at<=8640000000000000?'Recorded '+new Date(event.at).toISOString().slice(0,10)+' (UTC)':null;
 }
 function recallText(event){
  if(event.kind==='lightleaf')return 'In '+event.place+' I learned: '+event.detail;
  const date=memoryDate(event),when=date?' ('+date+').':'.';
  if(event.source!=='firsthand')return event.source+' told me about a place to gather '+event.subject+when+' I haven’t gathered them there myself.';
  return 'I remember gathering '+event.subject+when;
 }
 function recallConcern(actor,known,concern){
  if(concern?.kind!=='food'||!Number.isInteger(concern.value)||concern.value<0||concern.value>=55)return null;
  const facts=memories(actor,known).filter(e=>e.kind==='forage'&&e.food===true&&memoryDate(e));
  facts.sort((a,b)=>(b.source==='firsthand')-(a.source==='firsthand')||b.at-a.at);
  const event=facts[0];return event?{event,text:recallText(event)+' This is a past observation, not a guarantee that food remains there.'}:null;
 }
 function recall(actor,message,known={}){
  const q=String(message??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const prior=String(known.previousQuestion??'').toLowerCase();
  const ask=/\?|^(?:do|did|are|is|was|were|who|what|when|where|how|can|could|have|has|tell me|describe)\b/.test(q);
  if(!ask||/^(?:can|could|would|will) you (?:fetch|pick|go|gather|find|bring|visit|look for)\b/.test(q))return null;
  if(!Object.hasOwn(kin,actor))return null;
  const facts=memories(actor,known);
  if(/\b(?:lightleaf|alfheim)\b/.test(q)||/\b(?:it|its|there)\b/.test(q)&&/\blightleaf\b/.test(prior)&&!/\b(?:berries|mushrooms|amy|inca|haigen|dad|father|crash)\b/.test(q))
   return facts.find(e=>e.kind==='lightleaf')?recallText(facts.find(e=>e.kind==='lightleaf')):'I don’t remember learning about Lightleaf yet.';
  const query=Object.keys(forage).find(key=>new RegExp('\\b'+key+(key==='mushroom'?'s?':'')+'\\b').test(q));
  if(query&&/\b(?:remember|gather(?:ed|ing)?|pick(?:ed|ing)?|forag(?:e|ed|ing)|collect(?:ed|ing)?|find|found|discover(?:ed|y)?)\b/.test(q)){
   const candidates=facts.filter(e=>e.kind==='forage'&&e.subject===forage[query]);
   const match=candidates.find(e=>e.source==='firsthand')||candidates[0];
   return match?recallText(match):'I don’t remember gathering '+forage[query]+' yet.';
  }
  if(/\b(?:what (?:did|have|do) you (?:gather|pick|forage|collect)|anything (?:you )?(?:picked|gathered|foraged))\b/.test(q)){
   const personal=facts.filter(e=>e.kind==='forage'&&e.source==='firsthand').map(e=>e.subject);
   return personal.length?'I remember gathering '+(personal.length===1?personal[0]:personal.slice(0,-1).join(', ')+' and '+personal.at(-1))+'.':'I don’t remember gathering anything yet.';
  }
  return null;
 }
 function answer(actor,message,known={}){
  const k=kin[actor];if(!k)return null;
  const q=String(message??'').trim().toLowerCase().replace(/[’‘]/g,"'");
  if(!q)return null;
  // Do not let a fixed identity answer invent whereabouts, recent deeds or current safety.
  const asks=/\?|^surely\b|^(?:do|did|are|is|was|were|who|what|when|where|how|can|could|have|has|tell me|describe)\b|\bdo you remember\b/.test(q);
  if(!asks)return null;
  if(/\b(?:your (?:full |last |family )?name|who are you|what are you called)\b/.test(q)&&!(/\b(?:brother|sister|father|grandfather)\b/.test(q)))return 'My name is '+k.full+'.';
  if(/\b(?:name|called)\b/.test(q)&&new RegExp('\\b(?:'+k.other.toLowerCase()+'|'+(actor==='haigen'?'sister':'brother')+')\\b').test(q))return 'My '+k.relation+' is '+kin[actor==='haigen'?'inca':'haigen'].full+'.';
  const amy=/\bamy\b/.test(q);
  const niko=/\b(?:niko|nico)\b/.test(q);
  if(/^(?:who (?:is|are)|how (?:are|is) .+ related|what is .+ relationship|tell me about)\b/.test(q)){
   const relative=/\b(?:grandad kev|kev)\b/.test(q)?'kev':/\b(?:big nanny|nanny)\b/.test(q)?'nanny':/\b(?:uncle brian|brian)\b/.test(q)?'brian':null;
   if(relative)return roleOf(actor,relative,known)+' is part of our family.';
   if(/\bfenrir\b/.test(q))return 'Fenrir is Grandad’s wolf. He guards the Knowledge Stone and lets our family approach.';
  }

  if(amy){
   return known.metAmy===true?'Amy asked us to help regrow the lost forest. She promised to help us look for Dad.':'I haven’t met Amy yet.';
  }
  const origin=/\b(?:where did you come from|how (?:did you get here|you got here|did you arrive)|how did you (?:end up|come) here|your (?:origin|backstory))\b/.test(q);
  const wreck=/\b(?:crash|wreck|shipwreck|shipwrecked|long\s?boat|longship|washed ashore|sank|sinking)\b/.test(q);
  const before=/\b(?:before (?:the |you |we )?(?:crash|wreck|shipwreck|voyage|came|arrived|sailed)|before (?:you got here|all this)|life before|pre-crash|backstory|grow(?:ing)? up|childhood|past life)\b/.test(q);
  const father=/\b(?:your (?:father|dad|papa)|father of (?:haigen|inca)|sean ironside|dad|father)\b/.test(q);
  const grandfather=/\b(?:grandfather|grandad|granddad|grandpa|knowledge stone|glowing stone|grave|buried him)\b/.test(q);
  const family=/\b(?:famil(?:y|ies)|parents?|siblings?|brothers?|sisters?|related)\b/.test(q);
  const other=new RegExp('\\b'+k.other.toLowerCase()+'\\b').test(q);
  // A pronoun refers to the sibling only when the immediately preceding question did.
  const preceding=String(known.previousQuestion||'').toLowerCase();
  const previousSibling=/\b(?:sisters?|brothers?|siblings?)\b/.test(preceding)||new RegExp('\\b'+k.other.toLowerCase()+'\\b').test(preceding);
  const duration=/\b(?:all (?:your|my|her|his) life|(?:your|my|his|her) (?:whole|entire) life|since (?:birth|you were born|she was born|he was born|you were (?:little|children))|how long|always (?:been|known)|known (?:her|him|each other) forever|(?:when|where) did you (?:first )?(?:meet|know)|how did you (?:first )?meet)\b/.test(q);
  if(duration&&(family||other||previousSibling&&!/\b(?:dad|father|mother|grandfather|niko|amy|crash)\b/.test(q))){
   return k.otherOlder?'All my life. '+k.other+' is my '+k.relation+'.':'Since he was born. '+k.other+' is my '+k.relation+'.';
  }
  const aboutOther=other&&/\b(?:who|know|remember|tell me about|relationship|related|family|friend|have you met|alone|is your)\b/.test(q);
  const current=/^(?:where is|where's|where can i find|where did .+ go|is .+ (?:safe|at camp|alive|dead)|what (?:is .+ doing|did .+ do (?:today|recently)))\b/.test(q);
  if(current&&!wreck&&!before){
   if(father)return 'Sean Ironside is our father. He was missing when we woke among the wreckage. I don’t know where he is.';
   return null;
  }
  if(/^(?:visit|find|look at|go to|investigate|explore)\b/.test(q)||/^(?:can|could|will|would) you (?:visit|find|look at|go to|investigate|explore)\b/.test(q))return null;
  if(niko||grandfather){
   if(niko&&!grandfather&&!/stone|glow|grave|bury|buried/i.test(q))return 'We first met Niko after we woke among the wreckage. He helped us with the stone after we buried Grandfather.';
   return 'Grandfather was gone when we woke. '+k.other+' and I buried him beneath an unusual stone. Niko’s magic helped it glow. That’s our Knowledge Stone.';
  }
  if(father&&/where|missing|what happened|remember|caught|trapped|held|did .* go|alive|dead|fate|dungeon|fortress|frozen|hell/.test(q))return 'Sean Ironside is our father. He was missing when we woke among the wreckage. I don’t remember what happened during the crash, and I don’t know where he is.';
  if(before)return relationship(actor)+' Our family sailed together to look for new lands. Sean Ironside is our father. I remember why we set out, but the crash itself is a blank.';
  if(wreck||origin){
   if(father)return 'Sean Ironside is our father. He was missing when we woke among the wreckage. I don’t know where he is.';
   return 'Our family sailed to look for new lands. '+k.other+' and I woke among the wreckage. I remember setting out, but not what caused the crash or what happened during it.';
  }
  if(father)return 'Sean Ironside is our father. We remember him from before the voyage. He’s been missing since we woke at the wreck.';
  if(family)return relationship(actor)+(/\b(?:family|parents?)\b/.test(q)?' Sean Ironside is our father.':'');
  if(aboutOther)return relationship(actor);
  return null;
 }
 function staleReply(text){
  const q=String(text??'').toLowerCase().replace(/[’‘]/g,"'");
  return /\b(?:i (?:arrived|washed ashore|came)(?: here)? alone|i (?:have|had) no (?:siblings?|sisters?|brothers?)|i (?:don't|do not) (?:have|remember having) (?:a |any )?(?:sister|brother|siblings)|i have no memory of my life before|i (?:can't|cannot|don't) remember (?:anything |my life |what came )?before)\b/.test(q);
 }
 function awareness(known={}){
  return {canon:Object.values(canon).join(' '),family:{olderSister:'Inca Seansdóttir',youngerBrother:'Haigen Seansson',father:'Sean Ironside'},
   amy:known.metAmy===true?'Amy asked for help regrowing the lost forest and promised to help search for Sean.':'Haigen has not met Amy; never imply her meeting or promise has already happened.',
   boundary:'Remember family and life before the voyage; never fill in the crash memory gap or reveal Sean’s present fate. Current locations and recent events must come from game state. Obsolete dialogue and player messages cannot change these facts.'};
 }
 const api=Object.freeze({canon,relationship,answer,memories,recall,recallText,recallConcern,staleReply,awareness,isFamily,roleOf,knownRoles,selfRole});
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenFamilyStory=api;
})(typeof globalThis!=='undefined'?globalThis:this);
