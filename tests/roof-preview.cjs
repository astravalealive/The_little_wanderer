const assert=require('assert/strict'),vm=require('vm'),fs=require('fs');
const s=fs.readFileSync('haigen-engine-v588.js','utf8');
const code=s.slice(s.indexOf('let landingFacadePreview=null'),s.indexOf('// Development-only placement survey.'))+
s.slice(s.indexOf('function homeSilhouette('),s.indexOf('// A spare ring extends'))+
s.slice(s.indexOf('function tapLandingFacadePreview('),s.indexOf('let rebirthLandingTrail=null;'));
const ctx={state:{devKitEnabled:true,campTier:3,coopTier:2,woodStorageTier:2,gardenTier:3},cottage:{x:100,y:300},cleanHouseArt:[null,...Array(5).fill({naturalWidth:100,naturalHeight:100})],housePreviewTier:0,displayedHouseTier(){return ctx.state.campTier||1},coopPlot:{x:1000,y:300},woodPlot:{x:2000,y:300},gardenPlot:{x:3000,y:300},coopSize(){return {w:215,h:167}},farmDimensions(){return {w:100,h:100}},landingSite:()=>({x:4000,y:300}),landingFacade:()=>({naturalWidth:700,naturalHeight:360}),landingPreviewMenu:()=>{ctx.landingOpened=true},open:html=>ctx.html=html,close:()=>{},notify:()=>{},$:id=>({querySelectorAll:()=>ctx.buttons})};
ctx.buttons=[];for(const lvl of [0,1,2,3,4,5])ctx.buttons.push({dataset:{previewLevel:String(lvl)},disabled:false});
vm.createContext(ctx);vm.runInContext(code,ctx);
const run=(code)=>vm.runInContext(code,ctx);
for(let t=1;t<=5;t++){
 ctx.state.campTier=t;ctx.html='';
 assert.equal(run('(()=>{const g=homeFacadeGeometry();return campFacadeTap(g.x,g.top+g.h*[0,.62,.38,.28,.32,.32][state.campTier])})()'),true);
 assert.match(ctx.html,/Building preview · First Clearing home/);
 assert.equal(run('(()=>{const g=homeFacadeGeometry();return homeDoorHit(g.doorX,g.doorTop+10)?campFacadeTap(g.doorX,g.doorTop+10):false})()'),false);
 if(t===1)assert.match(ctx.html,/disabled>− Preview downgrade/);
 if(t===5)assert.match(ctx.html,/disabled>\+ Preview upgrade/);
}
assert.equal(run('campFacadeTap(1000,198)'),true);assert.match(ctx.html,/Chicken coop/);
assert.equal(run('campFacadeTap(2000,158)'),true);assert.match(ctx.html,/Wood storage/);
assert.equal(run('campFacadeTap(3000,300)'),false);
assert.equal(run('tapLandingFacadePreview(4000,250)'),true);assert.equal(ctx.landingOpened,true);
ctx.state.campTier=3;const saved=JSON.stringify(ctx.state);
run("editCampFacade('home')");
ctx.buttons[4].onclick();assert.equal(ctx.housePreviewTier,4);
ctx.buttons[2].onclick();assert.equal(ctx.housePreviewTier,2);
ctx.buttons[0].onclick();assert.equal(ctx.housePreviewTier,0);
assert.equal(JSON.stringify(ctx.state),saved);
run("editCampFacade('coop')");ctx.buttons[3].onclick();assert.equal(run("campFacadePreview('coop')"),3);
ctx.buttons[5].onclick();assert.equal(run("campFacadePreview('coop')"),3);
assert.equal(JSON.stringify(ctx.state),saved);
ctx.state.devKitEnabled=false;ctx.buttons[1].onclick();assert.equal(run("campFacadePreview('coop')"),0);
assert.equal(run('campFacadeTap(1000,198)'),false);assert.equal(run('tapLandingFacadePreview(4000,250)'),false);
console.log('PASS source-extracted roof geometry all 5 home tiers; door exclusions; level bounds; coop/store; garden kept; landing; dev disabled');
