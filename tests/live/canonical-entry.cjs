'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

function readCanonicalEntry(root){
 const html=fs.readFileSync(path.join(root,'haigen.html'),'utf8');
 const scripts=[...html.matchAll(/<script\s+[^>]*src=["'](?:\.\/)?(haigen-engine-v\d+\.js)(?:\?[^"']*)?["']/g)];
 assert.equal(scripts.length,1,'haigen.html must load exactly one local game engine');
 const engineFile=scripts[0][1];
 const engine=fs.readFileSync(path.join(root,engineFile),'utf8');
 const version=JSON.parse(fs.readFileSync(path.join(root,'haigen-version.json'),'utf8'));
 assert.equal(engineFile,'haigen-engine-v'+version.build+'.js','entry engine and version manifest disagree');
 assert.match(engine,new RegExp('const GAME_BUILD\\s*=\\s*'+Number(version.build)+'\\b'));
 return {engineFile,engine,version};
}

function launchOptions(){
 const executablePath=process.env.HAIGEN_TEST_CHROMIUM;
 return {...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox']};
}

module.exports={readCanonicalEntry,launchOptions};
