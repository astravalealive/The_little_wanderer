'use strict';
// Real reader/writer slices; synthetic slots only. Never load or modify a player's save.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'haigen.html'),'utf8'),engine=html.match(/<script src="\.\/(haigen-engine-[^"?]+)/)?.[1];assert(engine);
const source=fs.readFileSync(path.join(root,engine),'utf8'),reader=source.slice(source.indexOf(' function readHaigenSave(storage,restore){'),source.indexOf('\n const useLiveSnapshot=')),writer=source.slice(source.indexOf('function writeGameSave(verify){'),source.indexOf('function gameSaveSnapshot(){'));
const primary='wandererV127PreviewSave',backup='wandererV127CorruptBackup',legacy=['wandererV126PreviewSave','wandererV125PreviewSave','wandererV121PreviewSave','wandererTestSave'];
const progress={wood:37,stone:9,daytime:20160,worldLayout:3000,structures:[{kind:'campfire',x:1520,y:1490,lit:false}],memories:['A genuine synthetic memory'],removed:[123],incaMind:{inventory:{berries:3}},nikoSandbox:{test:'preserve as raw field'}};
const raw=JSON.stringify(progress),oldRaw=JSON.stringify({...progress,wood:19});let cases=0;
function harness(entries={},opts={}){
 const data=new Map(Object.entries(entries)),writes=[],reads=[];
 const storage={getItem(k){reads.push(k);if(opts.failRead===k)throw Error('read error');return data.has(k)?data.get(k):null;},setItem(k,v){writes.push(k);if(opts.failWrite===k)throw Error('quota');if(opts.ignoreWrite!==k)data.set(k,v);},removeItem(k){writes.push('remove:'+k);data.delete(k)}};
 const window={__haigenWorldReady:false},c=vm.createContext({window,localStorage:storage,gameSaveSnapshot:()=>progress,nikoValeSaveProtected:()=>!!opts.valeProtected});vm.runInContext(reader+'\n'+writer,c);window.__haigenSaveOwnerBlocked=!!opts.ownerBlocked;
 return {data,writes,reads,window,c,read(restore=false){return JSON.parse(JSON.stringify(c.readHaigenSave(storage,restore,v=>{vm.runInContext('haigenSaveBaseline = '+JSON.stringify(v),c)})))},write(verify=true){return c.writeGameSave(verify)},ready(){window.__haigenWorldReady=true}};
}
for(let i=0;i<legacy.length;i++){
 const entries=Object.fromEntries(legacy.slice(0,i).map(k=>[k,'{invalid']));entries[legacy[i]]=oldRaw;
 for(const restore of [false,true]){
  const h=harness(entries);assert.deepEqual(h.read(restore),JSON.parse(oldRaw));assert.equal(h.write(),false,'never persist during startup');assert.equal(h.data.has(primary),false);h.ready();h.c.gameSaveSnapshot=()=>JSON.parse(oldRaw);assert.equal(h.write(),true);assert.equal(h.data.get(primary),oldRaw);for(const [k,v] of Object.entries(entries))assert.equal(h.data.get(k),v,'legacy bytes remain');cases++;
 }
}
for(const brokenOld of [false,true]){
 const slots={[primary]:raw,...(brokenOld?Object.fromEntries(legacy.map(k=>[k,'{bad'])):{})};const h=harness(slots);
 assert.deepEqual(h.read(true),progress,'restore with no readable legacy must retain current, not seed a fresh world');assert.deepEqual(h.writes,[]);h.ready();assert.equal(h.write(),true);assert.equal(h.data.get(primary),raw);cases++;
}
let h=harness({[primary]:raw,[legacy[0]]:oldRaw});assert.deepEqual(h.read(false),progress);assert.deepEqual(h.read(true),JSON.parse(oldRaw),'explicit restore still prefers legitimate legacy');cases++;
for(const invalid of ['{broken','[]','null','{"structures":{}}','{"memories":42}']){
 for(const restore of [false,true]){
  h=harness({[primary]:invalid,[legacy[2]]:oldRaw});assert.deepEqual(h.read(restore),JSON.parse(oldRaw));assert.equal(h.data.get(backup),invalid);assert.equal(h.data.get(primary),invalid);h.ready();h.c.gameSaveSnapshot=()=>JSON.parse(oldRaw);assert.equal(h.write(),true);assert.equal(h.data.get(primary),oldRaw);assert.equal(h.data.get(legacy[2]),oldRaw);cases++;
 }
}
// An interrupted write must not replace damaged data when backup retention is unconfirmed.
for(const opts of [{failWrite:backup},{ignoreWrite:backup},{failRead:backup},{ownerBlocked:true}]){
 h=harness({[primary]:'{bad',[legacy[0]]:oldRaw},opts);assert.deepEqual(h.read(),JSON.parse(oldRaw));h.ready();assert.equal(h.write(),false);assert.equal(h.data.get(primary),'{bad');assert.equal(h.data.get(legacy[0]),oldRaw);cases++;
}
h=harness({[primary]:'{bad',[backup]:'historic damaged save',[legacy[0]]:oldRaw});h.read();h.ready();assert.equal(h.write(),false);assert.equal(h.data.get(backup),'historic damaged save');assert.equal(h.data.get(primary),'{bad');cases++;
h=harness({[primary]:'{bad',[backup]:'',[legacy[0]]:oldRaw});h.read(true);h.ready();assert.equal(h.write(),false);assert.equal(h.data.get(backup),'');assert.equal(h.data.get(primary),'{bad');cases++;
h=harness({[primary]:raw},{valeProtected:true});h.read();h.ready();assert.equal(h.write(),false,'unreadable Vale is protected');assert.equal(h.data.get(primary),raw);cases++;
h=harness({[primary]:raw});h.read();h.ready();h.data.set(primary,oldRaw);assert.equal(h.write(),false,'other tab changed save between read and write');assert.equal(h.data.get(primary),oldRaw);cases++;
h=harness({[primary]:raw},{failRead:primary});assert.deepEqual(h.read(),{});h.ready();assert.equal(h.write(),false,'unreadable baseline cannot authorize write');assert.equal(h.data.get(primary),raw);cases++;
console.log('PASS actual save migration matrix: '+cases+' fixture cases, legacy order, restore fallback, interrupted backup and stale writers.');
