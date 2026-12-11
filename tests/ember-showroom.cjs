'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const s=require('../ember-showroom.js'),t=require('../ember-trade.js'),f=require('../ember-forge.js');
const persisted=o=>JSON.parse(JSON.stringify(o));
const context=()=>({
 showroom:s.clean(null),ledger:t.clean({version:1,active:true,hinges:3,gold:4}),
 player:{tools:{axe:0,shovel:1,bow:2},gloamBoss:{defeated:true}},wallet:{purse:40},atCounter:true,actor:'haigen'
});
test('old saves do not mint stock; malformed or newer stock cannot sell',()=>{
 const c=context();
 assert.equal(s.offer('axe',c).status,'sold-out');
 assert.deepEqual(s.clean(null),s.clean(undefined));
 const raw={version:1,stock:{axe:9,shovel:2,pickaxe:'2',bow:-1,crossbow:1,cookset:9,unicorn:5}};
 assert.deepEqual(s.clean(raw).stock,{axe:0,shovel:2,pickaxe:0,bow:0,crossbow:1});
 c.showroom=s.clean({version:2,stock:{axe:1}});
 assert.equal(s.offer('cookset',c).status,'closed');
 assert.equal(s.clean(persisted(c.showroom)).disabled,true);
});
test('actual authored gear costs finished bars, never replaces hinge production',()=>{
 const c=context(),work=f.clean({version:1,bars:5,phase:'idle'});
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,0),false);
 c.ledger.reserved=true;
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,1),false);
 c.ledger.reserved=false;c.ledger.hinges=2;
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,1),false);
 c.ledger.hinges=3;
 work.phase='hammer';
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,1),false);
 work.phase='idle';
 assert.equal(s.restock('cookset',c.showroom,work,c.ledger,1),false);
 assert.equal(work.bars,5);
 assert.equal(s.restock('crossbow',c.showroom,work,c.ledger,1),true);
 assert.equal(s.restock('crossbow',c.showroom,work,c.ledger,2),false);
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,1),false);
 assert.equal(work.bars,3);
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,2),true);
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,3),true);
 assert.equal(s.restock('axe',c.showroom,work,c.ledger,4),false);
 assert.equal(work.bars,1);
 c.showroom=s.clean(persisted(c.showroom));
 assert.equal(c.showroom.stock.axe,2);
 assert.equal(c.showroom.lastRestock,3);
 c.showroom.stock.crossbow=0;
 assert.equal(s.restock('crossbow',c.showroom,work,c.ledger,3),false);
 assert.equal(s.restock('crossbow',c.showroom,work,c.ledger,4),false);
});
test('authorised sale uses actual inventory/wallet; repeat or owned gear does not cost gold',()=>{
 const c=context();
 c.showroom.stock.axe=2;
 c.showroom.stock.bow=1;
 c.showroom.stock.crossbow=1;
 const balance=c.wallet.purse+c.ledger.gold;
 assert.equal(s.offer('axe',c).status,'available');
 assert.equal(s.buy('axe',c).ok,true);
 assert.equal(c.player.tools.axe,1);
 assert.equal(c.showroom.stock.axe,1);
 assert.equal(c.wallet.purse,37);
 assert.equal(s.buy('axe',c).status,'owned');
 assert.equal(s.buy('bow',c).status,'owned');
 assert.equal(c.player.tools.bow,2);
 c.player.gloamBoss.defeated=false;
 assert.equal(s.buy('crossbow',c).status,'progression-locked');
 assert.equal(c.showroom.stock.crossbow,1);
 assert.equal(c.wallet.purse,37);
 c.player.gloamBoss.defeated=true;
 assert.equal(s.buy('crossbow',c).ok,true);
 assert.equal(c.player.tools.crossbow,1);
 assert.equal(c.wallet.purse,28);
 assert.equal(c.wallet.purse+c.ledger.gold,balance);
 const promoted={...persisted(c),showroom:s.clean(persisted(c.showroom)),ledger:t.clean(persisted(c.ledger))};
 assert.equal(s.buy('axe',promoted).status,'owned');
 assert.equal(promoted.wallet.purse,28);
 assert.equal(promoted.showroom.stock.axe,1);
});
test('remote visitors, wrong actor, unsafe balances, and stale offers leave no partial changes',()=>{
 const c=context();c.showroom.stock.axe=1;
 assert.equal(s.offer('axe',c).status,'available');
 for(const [part,expected] of [
  [{atCounter:false},'closed'],
  [{actor:'inca'},'closed'],
  [{wallet:{purse:2}},'not-enough-gold'],
  [{wallet:{purse:2.9}},'ledger-unavailable'],
  [{ledger:{...c.ledger,gold:1e9}},'ledger-unavailable'],
  [{player:{tools:{axe:'1'}}},'inventory-unavailable'],
  [{showroom:{...c.showroom,stock:{axe:0}}},'sold-out']
 ]){
  const snap=persisted({...c,...part});
  const stale={...c,...part};
  assert.equal(s.buy('axe',stale).status,expected);
  assert.deepEqual(stale,snap);
 }
 assert.equal(s.buy('__proto__',c).status,'unknown-item');
});
test('iron pot/tripod shares Ore Tally stock, price, installation and saved ownership in both purchase orders',()=>{
 for(const tallyFirst of [true,false]){
  const c=context(),before=c.wallet.purse+c.ledger.gold;
  assert.equal(s.offer('cookset',c).price,4);
  const first=tallyFirst?t.buyCookset(c.ledger,c.player,c.wallet):s.buy('cookset',c).ok;
  assert.equal(first,true);
  assert.equal(c.player.emberCookset,'carried');
  const reloaded={...persisted(c),ledger:t.clean(persisted(c.ledger)),showroom:s.clean(persisted(c.showroom))};
  const retry=tallyFirst?s.buy('cookset',reloaded).ok:t.buyCookset(reloaded.ledger,reloaded.player,reloaded.wallet);
  assert.equal(retry,false);
  assert.equal(reloaded.wallet.purse,36);
  assert.equal(reloaded.wallet.purse+reloaded.ledger.gold,before);
  assert.equal(t.installCookset(reloaded.player,false,reloaded.ledger),false);
  assert.equal(t.installCookset(reloaded.player,true,reloaded.ledger),true);
  assert.equal(s.offer('cookset',reloaded).status,'owned');
 }
});
test('canonical browser dependencies load before the UMD module without opening a shop',()=>{
 const {readFileSync}=require('node:fs'),{join}=require('node:path'),{runInNewContext}=require('node:vm');
 const browser={window:{}};
 for(const file of ['ember-forge.js','ember-trade.js','ember-showroom.js']){
  runInNewContext(readFileSync(join(__dirname,'..',file),'utf8'),browser);
 }
 assert.deepEqual(Array.from(browser.window.HaigenEmberShowroom.catalog,o=>o.id),s.catalog.map(o=>o.id));
 assert.equal(browser.window.HaigenEmberShowroom.offer('cookset').status,'closed');
});
