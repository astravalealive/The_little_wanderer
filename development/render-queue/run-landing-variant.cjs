'use strict';
// Run the existing route benchmark with a single response-only code change.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const runner=fs.readFileSync(path.join(root,'tests/live/rebirth-render-profile.cjs'),'utf8');
const start=runner.indexOf('   if(process.env.BREAKDOWN)await p.route');
const end=runner.indexOf("   p.on('response'",start);
assert.ok(start>=0&&end>start);
const injected=`   await p.route('**/haigen-engine-v588.js?*',async r=>{
    const response=await r.fetch(),original=await response.body();
    assert.equal(hash(original),exactEngine);
    const audit=fs.readFileSync(path.join(sourceRoot,'development/render-queue/landing-clear-audit.cjs'),'utf8');
    const candidate=audit.slice(audit.indexOf(' function qaBoundedLandingClear'),audit.indexOf(' window.qaLandingBounds'));
    let src=original.toString('utf8');
    const begin=src.indexOf('function landingClear('),end=src.indexOf('function landingBlocked(',begin);
    assert.ok(begin>=0&&end>begin&&candidate.includes('return false;'));
    src=src.slice(0,begin)+candidate.replace('qaBoundedLandingClear','landingClear')+src.slice(end);
    profileEngine=hash(Buffer.from(src));await r.fulfill({response,body:src});
   });
`;
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'haigen-route-audit-'));
try{
 const copy=path.join(scratch,'run.cjs');
 fs.writeFileSync(copy,(runner.slice(0,start)+injected+runner.slice(end)).replace('engineSHA256:exactEngine,browser','engineSHA256:profileEngine,browser'));
 const result=spawnSync(process.execPath,[copy],{stdio:'inherit',env:{...process.env,FIXTURES:root}});
 if(result.error)throw result.error;
 process.exitCode=result.status??1;
}finally{fs.rmSync(scratch,{recursive:true,force:true});}
