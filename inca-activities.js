/* Inca activity selection and skill development. */
window.HaigenIncaChooseActivity=function(dt,a,m,{woodlandCritters,dist,incaLand,incaWalkTo,state,incaRemember,save}){
m.enjoyment??=65;m.curiosity??=70;m.discoveries??={};m.creations??=[];m.skills.exploration??=0;m.skills.animals??=0;
 m.enjoyment=Math.max(0,m.enjoyment-dt*.000025);
 m.curiosity=Math.min(100,m.curiosity+dt*.00002);
 if(a.activityPause>0){a.activityPause-=dt;a.moving=false;return true;}
 if(!a.activity){
  const options=[['sketch',m.traits.art*(35+(100-m.enjoyment)*.6)],['music',m.traits.music*(30+(100-m.enjoyment)*.6)],['explore',m.traits.exploration*(20+m.curiosity*.65)],['animals',m.traits.animals*45]];
  const choice=options.map(([kind,score])=>({kind,score:score*(.65+Math.random()*.7)})).sort((p,q)=>q.score-p.score)[0].kind;
  let goal=null;
  if(choice==='animals'){const animal=woodlandCritters.filter(c=>dist(a,c)<450).sort((p,q)=>dist(a,p)-dist(a,q))[0];if(animal)goal={x:animal.x,y:animal.y};}
  if(!goal){for(let i=0;i<18;i++){const angle=Math.random()*Math.PI*2,r=choice==='explore'?220+Math.random()*350:50+Math.random()*180;const x=a.x+Math.cos(angle)*r,y=a.y+Math.sin(angle)*r;if(incaLand(x,y)){goal={x,y};break;}}}
  if(!goal){a.activityPause=2000;return false;}
  a.activity={kind:choice,goal,elapsed:0,work:0};
  m.thought={sketch:'I wonder what I could sketch today.',music:'I have a little melody in my head.',explore:'I want to see what lies beyond here.',animals:'I wonder what animals are nearby.'}[choice];
 }
 const task=a.activity;task.elapsed+=dt;
 if(task.elapsed>35000){a.activity=null;a.activityPause=2500;return false;}
 if(!incaWalkTo(task.goal,dt,35))return true;
 a.moving=false;task.work+=dt;
 if(task.work<4500)return true;
 const skill={sketch:'art',music:'music',explore:'exploration',animals:'animals'}[task.kind];
 m.skills[skill]=Math.min(100,(m.skills[skill]||0)+.5);
 const trait={sketch:'art',music:'music',explore:'exploration',animals:'animals'}[task.kind];
 m.traits[trait]=Math.min(1,m.traits[trait]+.002);
 m.enjoyment=Math.min(100,m.enjoyment+18);m.curiosity=Math.max(0,m.curiosity-(task.kind==='explore'?35:8));
 const key=Math.round(a.x/100)+','+Math.round(a.y/100);
 m.discoveries[key]={x:a.x,y:a.y,kind:task.kind,day:state.daytime};
 if(Object.keys(m.discoveries).length>160)delete m.discoveries[Object.keys(m.discoveries)[0]];
 if(task.kind==='sketch'){m.creations.push({kind:'sketch',x:a.x,y:a.y,day:state.daytime,skill:m.skills.art});if(m.creations.length>80)m.creations.shift();}
 incaRemember(m,{sketch:'I made a sketch of this place.',music:'I practised a melody.',explore:'I explored a new part of the woodland.',animals:'I spent some time looking for wildlife.'}[task.kind],task.kind);
 a.activity=null;a.activityPause=3500+Math.random()*3500;save();return true;

};
