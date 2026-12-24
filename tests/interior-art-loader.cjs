'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../haigen-engine-v588.js'),'utf8');
const take=(a,b)=>{const x=src.indexOf(a),y=src.indexOf(b,x);assert.ok(x>=0&&y>x);return src.slice(x,y);};
let now=0,notices=[];
class ImageProbe{
 constructor(){this.complete=true;this.naturalWidth=0;this.calls=[];this.listeners={};}
 addEventListener(k,h){this.listeners[k]=h;}
 set src(v){this.calls.push(v);this.complete=false;this.naturalWidth=0;}
 removeAttribute(k){assert.equal(k,'src');}
 fail(){this.complete=true;this.listeners.error();}
 succeed(){this.complete=true;this.naturalWidth=1536;}
}
const env=vm.createContext({performance:{now:()=>now},notify:s=>notices.push(s)});
vm.runInContext(take('const interiorArtRequests=new WeakMap();','const workshopArt=new Image();')+'\nthis.qa={requestInteriorArt,interiorArtNotice};',env);
const {requestInteriorArt:request,interiorArtNotice:notice}=env.qa,a=new ImageProbe(),b=new ImageProbe();
assert.equal(request(a,'room-a'),false);assert.equal(request(a,'room-a'),false);assert.deepEqual(a.calls,['room-a']);assert.equal(b.calls.length,0);
notice(a,'Cave');notice(a,'Cave');assert.equal(notices.length,1);
a.fail();now=3499;assert.equal(request(a,'room-a'),false);assert.equal(a.calls.length,1);
now=3500;assert.equal(request(a,'room-a'),false);assert.equal(a.calls.length,2);
a.fail();now=7000;assert.equal(request(a,'room-a'),false);assert.equal(a.calls.length,2,'automatic retries are bounded');
assert.equal(request(a,'room-a',true),false);assert.equal(a.calls.length,3,'new explicit retry after cooldown');
a.succeed();assert.equal(request(a,'room-a'),true);assert.equal(request(a,'room-a',true),true);assert.equal(a.calls.length,3);
assert.equal(request(b,'room-b'),false);b.succeed();assert.equal(request(b,'room-b'),true);assert.deepEqual(b.calls,['room-b']);
console.log('Interior art loader: one request per entrance, bounded automatic retry, explicit retry and independent ready state.');
