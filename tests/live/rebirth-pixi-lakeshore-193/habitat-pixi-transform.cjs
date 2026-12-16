'use strict';
const assert=require('node:assert/strict');
exports.transform=(source)=>{
 const start=source.indexOf('function drawLakeHabitat(){'),end=source.indexOf('// V274:',start);
 assert.ok(start>=0&&end>start);
 const base=source.slice(start,end);
 const plantsStart=base.indexOf('   const lily=n%4===0||n%7===0;');
 const plantsEnd=base.indexOf('\n  }\n }\n // Continuous eastern bank fringe',plantsStart);
 assert.ok(plantsStart>0&&plantsEnd>plantsStart);
 const art=base.slice(plantsStart,plantsEnd);
 const island=' // A small grassy island';
 const boundary=' // Continuous eastern bank fringe';
 assert.equal(base.split(island).length,2);assert.equal(base.split(boundary).length,2);
 const helper=`
function pixiOriginalLakePlant(ctx,n,px,py){
 function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
 ${art}
}
`;
 const trial=helper+(base.slice(0,plantsStart)+`   if(plantTrial)plantRows.push({n,x:px,y:py});
   else pixiOriginalLakePlant(ctx,n,px,py);`+base.slice(plantsEnd))
 .replace(island,` const plantTrial=re&&window.PixiHabitatTrial?.info().ready,plantRows=plantTrial?[]:null;
`+island)
 .replace(boundary,` if(plantRows?.length){
  // Keep the last real Canvas path, including when no moving fringe is visible.
  const last=plantRows.pop();
  if(plantRows.length&&window.PixiHabitatTrial.render(ctx,plantRows,pixiOriginalLakePlant)){
   let stroke=null,fill=null;
   for(const {n} of plantRows){
    if(n%4===0||n%7===0)fill=n%13===0?'#f6df8d':'#76b56b';
    else{
     const k=3+n%3-1;stroke=k%2?'#4e8248':'#69964b';
     for(let i=0;i<=k;i++)if((n+i)%4===0)fill='#795f3b';
    }
   }
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2.5;}
   if(fill)ctx.fillStyle=fill;
  }else for(const {n,x,y} of plantRows)pixiOriginalLakePlant(ctx,n,x,y);
  pixiOriginalLakePlant(ctx,last.n,last.x,last.y);
 }
`+boundary);
 return {base,trial,engine:source.slice(0,start)+trial+source.slice(end)};
};
