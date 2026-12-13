 const qaSectionKeys=['terrain','lake','sorting','queuedPaint','vegetation','lightFx','hudDom','totalDraw','sceneryIndex','habitat','sceneryDepth','woodCrittersDepth','ducksDepth','ducksYoungDepth','wildAnimalDepth','beastsDepth','rabbitDepth','blueDepth','parentsDepth','amyDepth','siblingsDepth','homeDepth','otherFamilyDepth'];
 let qaSectionPhase='warmup',qaSectionTotals=new Float64Array(qaSectionKeys.length),qaSectionCalls=new Uint32Array(qaSectionKeys.length);
 const qaSectionRows={};
 function qaSectionRead(){
  qaSectionRows[qaSectionPhase]=Object.fromEntries(qaSectionKeys.map((k,i)=>[k,{ms:qaSectionTotals[i],calls:qaSectionCalls[i]}]));
  return qaSectionRows;
 }
 function qaSectionMark(name){qaSectionRead();qaSectionPhase=name;qaSectionTotals.fill(0);qaSectionCalls.fill(0);}
 function qaSectionEnd(i,t){qaSectionTotals[i]+=performance.now()-t;qaSectionCalls[i]++;}
 function qaSectionWrap(i,fn){return function(...args){const t=performance.now();try{return fn.apply(this,args);}finally{qaSectionEnd(i,t);}};}
 draw=qaSectionWrap(7,draw);
 rbDrawGround=qaSectionWrap(0,rbDrawGround);
 drawExpandedTerrain=qaSectionWrap(0,drawExpandedTerrain);
 drawFenDetail=qaSectionWrap(0,drawFenDetail);
 overhaulBiomeFloor=qaSectionWrap(0,overhaulBiomeFloor);
 drawEmberGround=qaSectionWrap(0,drawEmberGround);
 path=qaSectionWrap(0,path);
 drawLakeBank=qaSectionWrap(1,drawLakeBank);
 drawLakeDepthWash=qaSectionWrap(1,drawLakeDepthWash);
 drawRebirthLakeGlaze=qaSectionWrap(1,drawRebirthLakeGlaze);
 drawLilyBeds=qaSectionWrap(1,drawLilyBeds);
 drawLakeHabitat=qaSectionWrap(9,drawLakeHabitat);
 drawPondMist=qaSectionWrap(1,drawPondMist);
 drawRebirthMeadow=qaSectionWrap(4,drawRebirthMeadow);
 rebirthMeadowStep=qaSectionWrap(4,rebirthMeadowStep);
 drawForestVariety=qaSectionWrap(4,drawForestVariety);
 drawWoodlandArtwork=qaSectionWrap(4,drawWoodlandArtwork);
 drawRain=qaSectionWrap(5,drawRain);
 drawMoonlight=qaSectionWrap(5,drawMoonlight);
 updateIncaHud=qaSectionWrap(6,updateIncaHud);
 updateHaigenSpeech=qaSectionWrap(6,updateHaigenSpeech);
 updateIncaSpeech=qaSectionWrap(6,updateIncaSpeech);
 drawWorldActionPrompt=qaSectionWrap(6,drawWorldActionPrompt);
 sceneryInView=qaSectionWrap(8,sceneryInView);
 window.breakdownQA={mark:qaSectionMark,read:qaSectionRead};

 let qaInQueue=false,qaQueueDepth=0;
 function qaIndividual(i,fn){return function(...a){
  if(!qaInQueue||qaQueueDepth)return fn.apply(this,a);
  qaQueueDepth++;const started=performance.now();
  try{return fn.apply(this,a);}finally{qaQueueDepth--;qaSectionEnd(i,started);}
 };}
 drawSceneryNearHaigen=qaIndividual(10,drawSceneryNearHaigen);
 drawWoodlandCritter=qaIndividual(11,drawWoodlandCritter);
 drawDuck=qaIndividual(12,drawDuck);
 drawDuckling=qaIndividual(13,drawDuckling);
 drawWildAnimal=qaIndividual(14,drawWildAnimal);
 drawBeast=qaIndividual(15,drawBeast);
 drawWildRabbit=qaIndividual(16,drawWildRabbit);
 drawBlue=qaIndividual(17,drawBlue);
 drawGrand=qaIndividual(18,drawGrand);
 drawAmy=qaIndividual(18,drawAmy);
 drawInca=qaIndividual(19,drawInca);
 drawCampHome=qaIndividual(20,drawCampHome);
 drawWanderer=qaIndividual(21,drawWanderer);
