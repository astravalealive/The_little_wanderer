'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const engineHash='c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5';
function exactHabitat(source){
 assert.equal(createHash('sha256').update(source).digest('hex'),engineHash);
 const a=source.indexOf('function drawLakeHabitat(){'),b=source.indexOf('// V274: permanent',a);
 assert.ok(a>0&&b>a); const base=source.slice(a,b);
 const change=(s,x,y)=>{assert.equal(s.split(x).length,2);return s.replace(x,y);};
 const head=' const campLayout=nearCampBank?rebirthCampReedLayout():null;';
 const entry='   if(campLayout&&campLayout[z]&&!campLayout[z][n])continue;';
 let trial=change(base,head,head+`
 // Only bypass wholly outside static colonies if the unchanged moving fringe
 // later paints the final current path and restores the known paint styles.
 const tight=!!(re&&rebirthHasEastCattail&&rebirthHabitatEast?.some((wet,i)=>wet&&!outside(eastReedSamples[i])));
 const viewX=hw-96,viewY=hh-96;
`);
 trial=change(trial,entry,entry+`
   // Authored colonies reach less than 17 world units sideways, 48 up
   // and 8 down, including stems and flowers. Leave raster edge padding.
   if(tight&&(Math.abs(px-cam.x)>viewX+34||py<cam.y-viewY-16||py>cam.y+viewY+64))continue;
`);
 return {base,trial};
}
module.exports={engineHash,exactHabitat};
