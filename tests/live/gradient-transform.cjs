'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const engineHash='c46394ba6702a19582b6c4c6a0189c39cf225835822531b5dadbe5ca3629a2d5';
function exactShadow(source){
 assert.equal(createHash('sha256').update(source).digest('hex'),engineHash);
 const a=source.indexOf("function actorContactShadow(x,y,width,dir='down'"),b=source.indexOf('// Contact pads follow',a);
 assert.ok(a>0&&b>a); const base=source.slice(a,b);
 const decl='function actorContactShadow';
 const from="const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(20,24,19,.34)');g.addColorStop(.55,'rgba(20,24,19,.22)');g.addColorStop(1,'rgba(20,24,19,0)');";
 assert.equal(base.split(from).length,2);
 const variant=base.replace(decl,'const actorContactGradients=new WeakMap();\n'+decl)
  .replace(from,'let g=actorContactGradients.get(ctx);if(!g){'+from.replace('const g=','g=')+'actorContactGradients.set(ctx,g);}');
 return {base,variant,engineHash};
}
module.exports={exactShadow,engineHash};
