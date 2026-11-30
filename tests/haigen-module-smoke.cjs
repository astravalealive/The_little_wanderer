'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync('haigen.html','utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
const engine=scripts.find(p=>/haigen-engine-v\d+\.js$/.test(p));
assert(engine,'Engine missing');
for(const path of scripts){assert(fs.existsSync(path),path+' missing');new vm.Script(fs.readFileSync(path,'utf8'),{filename:path});}
const source=fs.readFileSync(engine,'utf8');
const ctx=vm.createContext({window:{}});
const modules=scripts.filter(p=>/haigen-(resource|digging|camp|construction|farm|combat|navigation|survival)-tasks\.js$/.test(p));
assert.equal(modules.length,8);
for(const path of modules){assert(scripts.indexOf(path)<scripts.indexOf(engine));vm.runInContext(fs.readFileSync(path,'utf8'),ctx);}
for(const [_,name,method] of source.matchAll(/window\.(Haigen\w+Tasks)\.(\w+)\(/g)){if(!['HaigenConstructionTasks','HaigenFarmTasks','HaigenCombatTasks','HaigenNavigationTasks','HaigenSurvivalTasks'].includes(name))continue;assert.equal(typeof ctx.window[name]?.[method],'function',name+'.'+method);}
for(const name of ['HaigenResourceTasks','HaigenDiggingTasks','HaigenCampTasks'])assert.equal(typeof ctx.window[name],'function');
console.log('Script syntax, loader order and eight module exports passed. Browser gameplay not covered.');
