'use strict';
(() => {
 const api=window.HaigenNikoSandbox, $=id=>document.getElementById(id), cv=$('view'), g=cv.getContext('2d');
 const store='haigen-niko-clearing-prototype-1', clearing={x:470,y:229}, stone={x:92,y:196}, call={x:154,y:245}, N=24;
 let save,invite,niko,actor,place,observe=true,visitor=null,elapsed=0,last=performance.now(),paintAt=0,news='';
 try{const raw=JSON.parse(localStorage.getItem(store)||'null');save=api.load(raw?.state);visitor=['haigen','inca'].includes(raw?.visitor)&&save.arrivals[raw.visitor]?raw.visitor:null;}catch{save=api.blank();}
 resetView();
 function resetView(){actor=save.portal?{...save.portal.anchor}:{...stone};niko={x:call.x+38,y:call.y+25};place=save.portal?'clear':'stone';}
 const current=()=>$('who').value, properName=who=>who==='inca'?'Inca':'Haigen';
 const say=line=>{$('status').textContent=line;};
 function saveNow(){try{localStorage.setItem(store,JSON.stringify({state:save,visitor}));}catch{}}
 function actions(){
  const inside=!!visitor;
  $('inside').hidden=$('back').hidden=!inside;
  for(const id of ['study','ask','clearing','enter'])$(id).hidden=inside;
  $('study').disabled=place!=='stone'&&!!invite&&invite.stage!=='cancelled';
  $('ask').disabled=!!save.portal||!!invite&&invite.stage!=='cancelled';
  $('enter').disabled=!save.portal||place!=='clear';
  $('watch').ariaPressed=String(observe);
  $('watch').textContent=observe?'Observe both siblings':'Control '+properName(current());
 }
 const dry=(x,y)=>x>=320&&x<=600&&y>=90&&y<=365&&Math.hypot(x-562,y-328)>26;
 $('study').onclick=()=>{
  const who=current(), turns=who==='haigen'?['ships','wood','yggdrasil']:['yggdrasil','wood','ships'];
  place='stone';actor={...stone};
  const next=turns.find(t=>!save.knowledge[who].includes(t));
  if(next&&api.noteStudy(save,who,next,{nearStone:true,authoredStoneLesson:true})){
   const recipe=Object.values(api.catalog).find(r=>r.topic===next);
   say(properName(who)+' studied '+recipe.name.toLowerCase()+' ('+recipe.culture+').');saveNow();
  }else say(properName(who)+' knows all three prototype lessons.');
  actions();
 };
 $('ask').onclick=()=>{
  actor={...call};place='call';
  invite=api.request(current(),actor,niko);
  if(invite)say('Niko agreed to follow. Take him into the open clearing.');
  actions();
 };
 $('clearing').onclick=()=>{actor={...clearing};place='clear';say(save.portal?'The portal is waiting.':'Waiting for Niko at the clearing.');actions();};
 $('enter').onclick=()=>{
  if(!api.enter(save,current(),actor,dry))return;
  visitor=current();observe=true;say('Inside the building world. The siblings pursue only projects they’ve studied.');actions();saveNow();
 };
 $('back').onclick=()=>{
  const out=api.exit(save,visitor,dry,clearing);
  if(!out){say('The exit is blocked outside. Wait in the clearing.');return;}
  actor=out;visitor=null;place='clear';say('Back in Midgard. Previous projects are saved.');actions();saveNow();
 };
 $('watch').onclick=()=>{observe=!observe;actions();};
 function movement(x,y){
  if(!visitor)return;
  if(observe){observe=false;actions();}
  api.move(save,visitor,x,y);
 }
 for(const b of document.querySelectorAll('[data-dir]'))b.onclick=()=>movement(...b.dataset.dir.split(',').map(Number));
 window.addEventListener('keydown',e=>{
  const keys={ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowRight:[1,0],w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]};
  if(visitor&&keys[e.key]&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.target.tagName!=='SELECT'){e.preventDefault();movement(...keys[e.key]);}
 });
 $('who').onchange=()=>{if(visitor){$('who').value=visitor;return;}actions();};
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);}
 function pixel(x,y,w,h,c,k=1){rect(Math.round(x*k),Math.round(y*k),Math.round(w*k),Math.round(h*k),c);}
 function shape(points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
 function person(x,y,c){rect(x-7,y+8,14,3,'#2f3a2a');rect(x-5,y-9,10,6,'#e8c991');rect(x-7,y-3,14,12,c);rect(x-4,y+8,3,4,'#332f28');rect(x+1,y+8,3,4,'#332f28');}
 function portal(x,y,clock){
  const p=(Math.floor(clock/190)%5-2)*.045;
  g.save();g.translate(x,y);g.scale(1+p,1);g.lineWidth=4;g.fillStyle='#354b55';g.strokeStyle='#bcaa77';
  g.beginPath();g.ellipse(0,0,16,26,0,0,Math.PI*2);g.fill();g.stroke();
  rect(-2,-17,4,34,'#86c0b2');rect(-10,-2,20,4,'#86c0b2');rect(-6,-6,12,12,'#c9e5c0');g.restore();
 }
 function outside(clock){
  rect(0,0,624,432,'#536747');
  for(let y=0;y<432;y+=12)for(let x=0;x<624;x+=14)
   if((x*3+y*5)%29<13)rect(x,y,3,1,(x+y)%5===0?'#889367':'#637751');
  shape([[323,132],[542,112],[596,182],[597,305],[487,348],[321,318],[298,238]],'#776b4a');
  shape([[0,206],[82,193],[153,220],[269,221],[321,240],[307,258],[204,249],[113,230],[0,243]],'#8a7751');
  for(let i=0;i<25;i++){
   const x=18+(i*97)%604,y=15+(i*61)%395;
   if(dry(x,y)||Math.abs(y-226)<42||Math.hypot(x-stone.x,y-stone.y)<65)continue;
   rect(x-8,y+13,18,4,'#45543a');rect(x-3,y+4,6,14,'#5a4835');
   shape([[x-17,y+9],[x,y-26],[x+17,y+9]],'#374d39');shape([[x-12,y],[x,y-29],[x+12,y]],'#45644a');
  }
  shape([[75,203],[81,172],[95,166],[105,174],[109,206]],'#555f56');
  rect(85,180,12,4,'#83b4a5');rect(91,185,3,10,'#83b4a5');
  person(actor.x,actor.y,current()==='haigen'?'#9f7948':'#946451');person(niko.x,niko.y,'#796b85');
  if(invite?.stage==='casting'||save.portal)portal(clearing.x+5,clearing.y-18,clock);
 }
 function inside(clock){
  for(let y=0;y<api.HEIGHT;y++)for(let x=0;x<api.WIDTH;x++){
   const tile=api.landscape(x,y), i=(x*37+y*19)%7;
   rect(x*N,y*N,N,N,tile==='water'?i>3?'#405f65':'#476d6e':tile==='bank'?i>3?'#9a895d':'#a59262':tile==='meadow'?i>3?'#758555':'#7c8a56':'#52634b');
   if(tile==='meadow'&&i>2)rect(x*N+4+i,y*N+7,3,2,'#8f9c63');
   if(tile==='water'&&i>3)rect(x*N+7,y*N+12,7,1,'#6a8c85');
  }
  for(const id of ['wood','stone','fibre']){
   const at=api.nodes[id],x=at.x*N,y=at.y*N;
   if(id==='wood'){rect(x+5,y+8,14,9,'#5b4c37');rect(x+4,y+11,5,7,'#ad9564');}
   if(id==='stone'){rect(x+7,y+7,12,12,'#59645b');rect(x+5,y+12,7,7,'#a3a99a');}
   if(id==='fibre'){rect(x+6,y+6,4,13,'#c7ac66');rect(x+12,y+8,4,11,'#a5a65f');}
  }
  for(const p of save.projects){
   const [w,h]=api.catalog[p.id].size.map(n=>n*N),x=p.x*N,y=p.y*N;
   rect(x+2,y+4,w-4,h-4,'#6b6246');
   if(p.phase!=='complete'){
    for(let j=7;j<w-6;j+=18){rect(x+j,y+7,5,11,'#ba9b62');rect(x+j,y+h-12,4,7,'#a88650');}
    rect(x+2,y+h-3,Math.max(2,(w-4)*p.work/api.catalog[p.id].work),2,'#d7c999');continue;
   }
   if(p.id==='longhouse'){
    rect(x+6,y+18,w-12,h-22,'#513f2d');rect(x+8,y+23,w-16,h-30,'#a37b46');
    for(let j=16;j<w-12;j+=8)rect(x+j,y+20,2,h-29,'#755a3e');
    shape([[x+2,y+27],[x+w*.23,y+4],[x+w*.77,y+4],[x+w-2,y+27],[x+w*.8,y+41],[x+w*.2,y+41]],'#4c4932');
    rect(x+w*.22,y+21,w*.56,4,'#b4955f');rect(x+w*.4,y+h-25,15,25,'#3d392b');
   }else if(p.id==='clinker'){
    shape([[x+3,y+14],[x+20,y+7],[x+w-17,y+7],[x+w-2,y+13],[x+w-14,y+34],[x+25,y+40]],'#4c382a');
    rect(x+19,y+14,w-33,5,'#b48653');rect(x+22,y+22,w-39,4,'#986a43');rect(x+32,y+29,w-55,4,'#6f4c38');
   }else{
    for(const [a,b] of [[15,20],[53,16],[17,57],[57,54]]){rect(x+a-5,y+b-4,10,9,'#a3a493');rect(x+a-3,y+b-7,6,4,'#c0ba9a');}
    rect(x+34,y+17,6,29,'#6b5039');
    shape([[x+19,y+32],[x+29,y+15],[x+38,y+8],[x+54,y+27],[x+49,y+38]],'#4d6849');
    rect(x+23,y+30,11,4,'#96a970');rect(x+40,y+20,9,4,'#9aaa71');
   }
  }
  portal(api.ENTRY.x*N+10,api.ENTRY.y*N+10,clock);
  for(const who of ['haigen','inca'])if(save.settlers[who]){
   const p=save.positions[who];
   person(p.x*N+12,p.y*N+12,who==='haigen'?'#a77b48':'#9f6351');
  }
 }
 function journal(){
  const el=$('journal');el.replaceChildren();
  for(const p of save.projects){const r=api.catalog[p.id],line=document.createElement('p');
   line.textContent=properName(p.owner)+' · '+r.name+' ('+r.culture+') · '+p.phase+
    (p.phase==='gathering'?' '+Object.values(p.used).reduce((a,b)=>a+b,0)+'/'+Object.values(r.cost).reduce((a,b)=>a+b,0):p.phase==='building'?' '+p.work+'/'+r.work:'');
   el.append(line);
  }
  if(!save.projects.length)el.textContent=news||'Their completed work will be recorded here.';
 }
 function loop(clock){
  const dt=Math.max(0,Math.min(120,clock-last));last=clock;
  if(invite&&invite.stage!=='cancelled'&&!save.portal){
   const d=Math.hypot(actor.x-niko.x,actor.y-niko.y);
   if(d>82&&d<680&&invite.stage==='following'){
    const n=Math.min(d-82,dt*.105);niko.x+=n*(actor.x-niko.x)/d;niko.y+=n*(actor.y-niko.y)/d;
   }
   const was=invite.stage,stage=api.advanceInvitation(invite,dt,{actor,niko,walkable:dry});
   if(stage==='casting'&&was!==stage)say('Niko raises his staff. Hold the clearing.');
   if(stage==='open'&&api.open(save,invite)){say('Niko opened the portal. You can visit either sibling’s work.');actions();saveNow();}
  }
  if(visitor||save.settlers.haigen||save.settlers.inca){
   const events=api.advance(save,dt,{manual:visitor&&!observe?visitor:null});
   if(events.length){const e=events[0];news=properName(e.who)+' completed '+api.catalog[e.id].name.toLowerCase()+'.';say(news);}
  }
  elapsed+=dt;
  if(elapsed>=1000){elapsed-=1000;saveNow();journal();}
  if(clock-paintAt>32){paintAt=clock;if(visitor)inside(clock);else outside(clock);}
  requestAnimationFrame(loop);
 }
 if(visitor){$('who').value=visitor;say('Your visit resumed. The way home is available.');}
 actions();journal();requestAnimationFrame(loop);
})();
