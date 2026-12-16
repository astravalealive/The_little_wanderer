'use strict';
const assert=require('node:assert/strict');
exports.transform=(source)=>{
 const start=source.indexOf('function drawLakeHabitat(){'),end=source.indexOf('// V274:',start);
 assert.ok(start>=0&&end>start);
 const base=source.slice(start,end);
 const artAt=base.indexOf('   const lily=n%4===0||n%7===0;');
 const artEnd=base.indexOf('\n  }\n }\n // Continuous eastern bank fringe',artAt);
 assert.ok(artAt>0&&artEnd>artAt);
 const art=base.slice(artAt,artEnd).replaceAll('ctx.stroke();','if(emit)ctx.stroke();').replaceAll('ctx.fillRect(','if(emit)ctx.fillRect(');
 const boundary=' // Continuous eastern bank fringe';
 const beforePlantLoop=' for(let z=0;z<lakeReedBeds.length;z++){';
 assert.equal(base.split(boundary).length,2);assert.equal(base.split(beforePlantLoop).length,2);
 const helper=`
function originalAtlasPlant(ctx,n,px,py,emit=true){
 function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(emit)ctx.fill();}
 ${art}
}
function stableLakeRows(campLayout){
 const rows=[];
 for(let z=0;z<lakeReedBeds.length;z++){
  const colony=z%4===0?12:9,values=cachedRebirthHabitatBed(lakeReedBeds[z],z,colony);
  for(let n=0;n<colony;n++){
   const i=n*3;
   if(values[i+2]&&(!campLayout?.[z]||campLayout[z][n]))rows.push({n,x:values[i],y:values[i+1]});
  }
 }
 return rows;
}
`;
 const trial=helper+(base.slice(0,artAt)+`   if(!rendered)originalAtlasPlant(ctx,n,px,py);
   else{
    lastN=n;lastX=px;lastY=py;
    if(n%4===0||n%7===0)lastFill=n%13===0?'#f6df8d':'#76b56b';
    else{
     const k=3+n%3-1;lastStroke=k%2?'#4e8248':'#69964b';
     if(n%4===0||(n+k)%4===0||k>=3||(n+1)%4===0||(n+2)%4===0)lastFill='#795f3b';
    }
   }`+base.slice(artEnd))
 .replace(beforePlantLoop,` const rendered=re&&window.CachedLakePlants?.render(ctx,campLayout?1:0,()=>stableLakeRows(campLayout),originalAtlasPlant);
 let lastN=-1,lastX=0,lastY=0,lastStroke=null,lastFill=null;
`+beforePlantLoop)
 .replace(boundary,` if(rendered&&lastN>=0){
  // Reproduce the native layer's last style and path, without drawing
  // the final plant a second time into the scene.
  if(lastFill)ctx.fillStyle=lastFill;
  if(lastStroke){ctx.strokeStyle=lastStroke;ctx.lineWidth=2.5;}
  originalAtlasPlant(ctx,lastN,lastX,lastY,false);
 }
`+boundary);
 return {base,trial,engine:source.slice(0,start)+trial+source.slice(end)};
};
