const assert=require('node:assert/strict');
global.window={};require('../../camp-companion.js');
const run=()=>{const f={leader:{x:0,y:0},follower:{x:90,y:0,ready:true},camp:{x:0,y:0},now:0,outside:true,manualInca:false,busy:false,fit:true,canReturn:true,safe:()=>true,walkable:()=>true,campSpot:()=>({x:10,y:0})};
const out={walk:0,field:0,stop:0,reset:0,say:[],target:null},move={walk(p,r){out.walk++;out.target={...p,r};const d=Math.hypot(p.x-f.follower.x,p.y-f.follower.y);if(d>r){f.follower.x+=(p.x-f.follower.x)/d*Math.min(8,d-r);f.follower.y+=(p.y-f.follower.y)/d*Math.min(8,d-r)}},fieldWork(){out.field++;return false},stop(){out.stop++},reset(){out.reset++},say(s){out.say.push(s)}};
const c=window.HaigenCampCompanion();assert.ok(c.invite(f,move));return {f,out,move,c,tick(dt=50){f.now+=dt;return c.tick(f,move)}}};
{
 const a=run(),{f,c,move,out}=a;assert.ok(c.command(f,move,'wait'));const p={...f.follower};f.leader.x=-100;for(let i=0;i<100;i++)a.tick();assert.deepEqual(f.follower,p);assert.equal(out.field,0);assert.equal(out.walk,0);assert.equal(c.cue,'wait');a.tick(10000);assert.equal(c.cue,null);assert.equal(c.phase,'following');assert.ok(out.say.at(-1).includes('following'));
}
{
 const a=run(),{f,c,move,out}=a;assert.ok(c.command(f,move,'wait'));f.leader.x=-140;assert.ok(c.command(f,move,'regroup'));for(let i=0;i<50&&c.cue;i++)a.tick();assert.equal(c.cue,null);assert.ok(Math.hypot(f.follower.x-f.leader.x,f.follower.y-f.leader.y)<=75);assert.equal(out.field,0);assert.ok(out.walk>0);assert.equal(out.target.r,65);
}
for(const [label,change] of [['danger',f=>f.safe=()=>false],['low needs',f=>f.fit=false],['directed work',f=>f.busy=true],['room',f=>f.follower.room='home'],['control',f=>f.manualInca=true],['outside',f=>f.outside=false],['nap',f=>f.follower.napping=true],['far',f=>f.leader.x=-500]]){
 const a=run();a.c.command(a.f,a.move,'wait');change(a.f);a.tick();assert.equal(a.c.cue,null,label);assert.notEqual(a.c.phase,'following',label);assert.equal(a.c.command(a.f,a.move,'regroup'),false,label);
}
{
 const a=run();a.c.command(a.f,a.move,'wait');a.f.leader.x=-250;a.tick();assert.equal(a.c.cue,null);assert.equal(a.c.phase,'following');assert.equal(a.out.field,0);
}
{
 const a=run();a.c.command(a.f,a.move,'regroup');a.f.walkable=()=>false;a.tick();assert.equal(a.c.cue,null);assert.equal(a.out.walk,0);
}
{
 const a=run();assert.ok(a.c.command(a.f,a.move,'wait'));assert.ok(a.c.command(a.f,a.move,'retreat'));assert.equal(a.c.cue,null);assert.equal(a.c.phase,'returning');for(let i=0;i<30&&a.c.phase!=='idle';i++)a.tick();assert.equal(a.c.phase,'idle');assert.equal(a.c.command(a.f,a.move,'wait'),false);
}
console.log('PASS 13 scenarios: wait/expiry, regroup movement, danger, needs, work, room, control, outside, nap, far, bounded separation, invalid terrain, retreat');

// The same observed facts gate both availability and explanation; refusals
// never mutate the current cue or emit a world notice.
const refusals=[
 ['health','Inca needs healing first.',f=>{f.fit=false;f.needs={health:50,energy:90,hunger:90}}],
 ['energy','Inca needs rest first.',f=>{f.fit=false;f.needs={health:90,energy:15,hunger:90}}],
 ['food','Inca needs food first.',f=>{f.fit=false;f.needs={health:90,energy:90,hunger:30}}],
 ['unknown need','Inca needs food, rest or healing first.',f=>{f.fit=false}],
 ['busy','Inca is busy with another request.',f=>f.busy=true],
 ['danger','It is not safe for Inca to do that right now.',f=>f.safe=()=>false],
 ['realm','Meet Inca outdoors on land first.',f=>f.outside=false],
 ['nap','Inca is resting.',f=>f.follower.napping=true],
 ['room','Inca is indoors.',f=>f.follower.room='home'],
 ['not ready','Inca is not ready yet.',f=>f.follower.ready=false],
 ['manual','You are controlling Inca now.',f=>f.manualInca=true],
 ['wait far','Come closer to Inca before asking her to wait.',f=>f.leader.x=-150],
 ['wait blocked','Inca needs a safe place to wait.',f=>f.walkable=()=>false],
 ['regroup far','Inca is too far away to regroup.',f=>f.leader.x=-300,'regroup'],
 ['regroup blocked','Haigen needs a walkable spot to regroup.',f=>f.walkable=()=>false,'regroup']
];
for(const [name,text,change,kind='wait'] of refusals){
 const a=run(),before=a.out.say.length;change(a.f);
 assert.equal(a.c.cueRefusal(a.f,kind),text,name);assert.equal(a.c.cueAvailable(a.f,kind),false,name);assert.equal(a.c.command(a.f,a.move,kind),false,name);
 assert.equal(a.c.phase,'following',name);assert.equal(a.c.cue,null,name);assert.equal(a.out.say.length,before,name);
}
{const a=run();assert.equal(a.c.cueRefusal(a.f,'wait'),'');assert.ok(a.c.command(a.f,a.move,'retreat'));assert.equal(a.c.cueRefusal(a.f,'wait'),'Inca is already heading back to camp.');}
console.log('PASS 16 concise known refusal reasons without notification/state mutation');
