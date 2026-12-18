'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const engine=fs.readFileSync(path.join(__dirname,'..','haigen-engine-v588.js'),'utf8');
const from=engine.indexOf('function fireflyVisibleAtDusk('),to=engine.indexOf('function drawWoodlandCritter(',from);
assert.ok(from>=0&&to>from);
const ops=[];let baked=0;
const ctx={globalAlpha:1,save(){this.back=this.globalAlpha},restore(){this.globalAlpha=this.back},
 drawImage(...args){ops.push({kind:'halo',args:args.slice(1),alpha:this.globalAlpha})}};
const g={createRadialGradient:()=>({addColorStop(){}}),fillRect(){}};
const test=vm.createContext({ctx,time:0,seeded:()=>.5,haigenReducedMotion:{matches:false},
 document:{createElement:()=>{baked++;return {getContext:()=>g}}},
 ellipse:(x,y,r,r2,fill)=>ops.push({kind:'core',args:[x,y,r,r2],alpha:ctx.globalAlpha,fill})});
vm.runInContext(engine.slice(from,to)+';globalThis.moonLights=fireflyMoonLights;',test);
assert.ok(!test.fireflyVisibleAtDusk(true,true,0)&&!test.fireflyVisibleAtDusk(true,true,.37));
assert.ok(test.fireflyVisibleAtDusk(true,true,.38)&&test.fireflyVisibleAtDusk(true,false,.10));
const phase=Math.PI/2,quarter=(2900+.5*2300)/2;
const sample=(night,clock,view=null)=>{test.time=clock;ops.length=0;test.drawFireflyGlow(40,60,phase,night,true,true,view);return ops.slice()};
const dusk=sample(.42,0),night=sample(1,0),trough=sample(1,quarter);
assert.equal(baked,1,'one glow per tint is baked rather than recomputed every frame');
assert.equal(night[0].kind,'halo');assert.deepEqual(night[0].args,[23,43,34,34]);
assert.equal(night[1].alpha,1);assert.ok(dusk[1].alpha<.24&&trough[1].alpha<.65);
assert.ok(trough[0].args[2]<night[0].args[2],'a glowing pulse stays compact');
assert.deepEqual(sample(1,0,{x0:60,x1:100,y0:0,y1:100}),[]);
assert.ok(sample(1,0,{x0:58,x1:100,y0:0,y1:100}).length);
test.haigenReducedMotion.matches=true;
assert.deepEqual(sample(1,0),sample(1,quarter),'reduced motion does not flicker');
assert.equal(ctx.globalAlpha,1,'context alpha is restored');
assert.equal(test.moonLights[0][2]<=19,true);
for(let i=0;i<37;i++)sample(1,0);
assert.equal(test.moonLights.length,24,'moon pass hard caps firefly lights');
assert.ok(test.moonLights.every(l=>l[2]<=19&&l[4]<=.98));
console.log('Fireflies: original visibility gates, stronger night pulse, 19-unit light bound, cache, culling and reduced motion passed.');
