'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync('haigen.html','utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
const engine=scripts.find(p=>/haigen-engine-v\d+\.js$/.test(p));
assert(engine,'Engine missing');
for(const path of scripts){assert(fs.existsSync(path),path+' missing');new vm.Script(fs.readFileSync(path,'utf8'),{filename:path});}
const source=fs.readFileSync(engine,'utf8');
const ctx=vm.createContext({});
ctx.window=ctx;
for(const path of scripts.slice(0,scripts.indexOf(engine))){
 vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
}
const referenced=new Set([...source.matchAll(/window\.(Haigen\w+)/g)].map(match=>match[1]));
assert(referenced.size>0,'No engine module dependencies found');
for(const name of referenced)assert.ok(ctx[name],name+' missing before the engine loads');
console.log('Script syntax and '+referenced.size+' engine module dependencies passed.');
