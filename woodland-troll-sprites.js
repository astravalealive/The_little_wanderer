window.HaigenTrollSprites=function(ctx,ellipse){
const trollWalkArt=new Image();
trollWalkArt.src='./assets/troll-walk-v330.webp';
function trollFacing(dx,dy){
 return Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
}
function drawTrollSprite(index,x,y,size,dir,walking,clock){
 if(!trollWalkArt.complete||!trollWalkArt.naturalWidth)return false;
 const row={down:0,up:1,right:2,left:3}[dir];
 const frame=walking?[0,1,0,2][Math.floor(clock/145)%4]:0;
 const cell=96;
 ellipse(x,y,size*.31,size*.07,'#23170f55');
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(trollWalkArt,(index%2*3+frame)*cell,(Math.floor(index/2)*4+row)*cell,cell,cell,x-size/2,y-size*.98,size,size);
 ctx.restore();return true;
}

return {trollFacing,drawTrollSprite};
};
