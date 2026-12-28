/* First physical lead. This prop records an observation, not Sean's fate. */
(function(root){
 'use strict';
 const anchor=Object.freeze({x:2632,y:2128}),radius=68;
 // Search the inland woodland trail in stages. These are general surveyed
 // walking sectors, not the hidden clue's coordinate or a discovery flag.
 const searchSectors=Object.freeze([
  Object.freeze({haigen:Object.freeze({x:1900,y:1900}),inca:Object.freeze({x:1940,y:1930})}),
  Object.freeze({haigen:Object.freeze({x:2380,y:2070}),inca:Object.freeze({x:2420,y:2095})}),
  Object.freeze({haigen:Object.freeze({x:2600,y:2128}),inca:Object.freeze({x:2635,y:2145})})
 ]);
 const title='The torn pack strap';
 const journal='A strip of waxed leather caught in a thorn east of camp. Its broken buckle and two crooked copper stitches match Dad’s pack. It was found inland from the wreck. It tells us where to look, not who carried it there.';
 const voices=Object.freeze({
  haigen:'Two copper stitches. Dad repaired his pack like that. I should look farther inland, but I don’t know who brought this here.',
  inca:'I held the leather when Dad stitched that split. The buckle’s torn clean through. It’s a lead inland, not proof that he came this way.'
 });
 const has=(book,who)=>Object.hasOwn(voices,who)&&book?.[who]===true;
 function notice(book,who,p,enabled){
  if(!enabled||!Object.hasOwn(voices,who)||has(book,who)||!Number.isFinite(p?.x)||!Number.isFinite(p?.y)||
     Math.hypot(p.x-anchor.x,p.y-anchor.y)>radius)return null;
  return {haigen:has(book,'haigen')||who==='haigen',inca:has(book,'inca')||who==='inca'};
 }
 function answer(book,who,question){
  if(!Object.hasOwn(voices,who))return null;
  const q=String(question||'').toLowerCase();
  if(!(/\b(?:strap|buckle|pack|clue|lead)\b/.test(q)&&/\b(?:dad|father|trail|woodland|copper|torn|strap|buckle)\b/.test(q))||
     !(/\?|^(?:tell me|what|did|do|where|have|is)\b/.test(q)))return null;
  return has(book,who)?voices[who]:'I haven’t found a clue like that myself.';
 }
 function paint(g){
  g.save();
  const shadow=g.createRadialGradient(2,3,2,2,3,33);
  shadow.addColorStop(0,'#27332177');shadow.addColorStop(1,'#28352000');
  g.fillStyle=shadow;g.beginPath();g.ellipse(2,3,37,13,0,0,Math.PI*2);g.fill();
  function line(w,c,pts){
   g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';
   g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  }
  function shape(c,pts){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();}
  line(7,'#302d23',[[-22,3],[-15,-11],[-2,-19],[7,-30],[15,-51]]);
  line(3,'#6d563b',[[-22,2],[-13,-11],[-1,-18],[8,-31],[16,-50]]);
  line(3,'#4e4630',[[-12,-9],[-14,-24],[-24,-35]]);
  line(3,'#57422f',[[3,-25],[22,-27],[32,-39]]);
  line(2,'#7e6949',[[20,-27],[20,-38],[24,-43]]);
  line(2,'#8f794e',[[-1,-19],[-10,-31]]);
  shape('#483029',[[4,-38],[16,-35],[21,-21],[29,-12],[26,-5],[18,-8],[13,-13],[11,-23]]);
  shape('#895040',[[6,-38],[14,-34],[18,-23],[23,-17],[25,-9],[20,-10],[15,-15],[13,-28]]);
  line(1.4,'#bc7659',[[8,-36],[13,-33],[16,-24],[18,-20]]);
  line(2,'#d59965',[[12,-27],[17,-29]]);
  line(2,'#d59965',[[14,-23],[19,-25]]);
  line(3,'#473d29',[[21,-13],[30,-13],[33,-7],[28,-3],[22,-5],[21,-13]]);
  line(2,'#c6a36b',[[22,-13],[29,-12],[32,-7],[28,-4]]);
  line(1.4,'#a58850',[[28,-11],[26,-7]]);
  shape('#594d34',[[12,5],[18,3],[24,6],[21,9],[14,8]]);
  g.restore();
 }
 const api=Object.freeze({anchor,radius,searchSectors,title,journal,voices,has,notice,answer,paint});
 if(typeof module==='object'&&module.exports)module.exports=api;else root.HaigenFirstIronsideClue=api;
})(typeof globalThis==='undefined'?this:globalThis);
