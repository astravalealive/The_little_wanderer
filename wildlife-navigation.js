/* Regional wildlife navigation helpers. */
window.HaigenWildlifeNavigation=function({expandedRegions,clamp,islandDepth,expandedRegion}){
function regionalLandPoint(a,x,y){
 const r=expandedRegions.find(z=>z.id===a.region);
 if(!r)return {x,y};
 x=clamp(x,r.x+80,r.x+r.w-80);y=clamp(y,r.y+80,r.y+r.h-80);
 if(islandDepth(x,y)<37||expandedRegion(x,y)!==r)return {x:a.x,y:a.y};
 return {x,y};
}
// Four-way movement orientation, inferred from actual world-space motion.
function wildlifeFacing(dx,dy,previous='right'){
 if(Math.abs(dx)<.03&&Math.abs(dy)<.03)return previous;
 return Math.abs(dy)>Math.abs(dx)*1.12?(dy<0?'up':'down'):(dx<0?'left':'right');
}

return {regionalLandPoint,wildlifeFacing};
};
