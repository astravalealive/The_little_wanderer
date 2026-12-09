'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'), crypto=require('node:crypto');
const root=path.join(__dirname,'..'), file=path.join(root,'haigen.html');
const html=fs.readFileSync(file,'utf8');
const misses=[];
const stamp=(full,prefix,asset,query='',end)=>{
 const args=new URLSearchParams(query);
 const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,asset))).digest('hex').slice(0,12);
 if(args.get('v')!=='sha-'+hash)misses.push(asset);
 args.set('v','sha-'+hash);
 return prefix+asset+'?'+args+end;
};
const updated=html
 .replace(/(<script\s+src=")((?:\.\/)?[a-zA-Z0-9_/-]+\.js)(\?[^"]*)?(")/g,stamp)
 .replace(/(<link\s+rel="stylesheet"\s+href=")((?:\.\/)?[a-zA-Z0-9_/-]+\.css)(\?[^"]*)?(")/g,stamp);
// A compatible game build can get several patches without changing its engine filename.
// The normalized, restamped entry includes the fingerprints of all loaded scripts and stylesheets.
const meta=/<meta name="haigen-revision" content="(\d+)">/;
assert.equal([...updated.matchAll(new RegExp(meta,'g'))].length,1,'Missing or duplicate release meta');
const versionFile=path.join(root,'haigen-version.json');
const manifest=JSON.parse(fs.readFileSync(versionFile,'utf8'));
const fingerprint=crypto.createHash('sha256').update(updated.replace(meta,'')).digest('hex');
const write=process.argv.includes('--write');
// The isolated Forge preview embeds its own HTML to protect the real save.
 // Keep shared asset pins and release metadata aligned without replacing its
 // review-only scripts, DOM, or storage wrapper.
function syncForge(canonical,write){
 const reviewFile=path.join(root,'forge-review.html');
 const source=fs.readFileSync(reviewFile,'utf8');
 const embedded=/(<script type="application\/json" id="forgeReviewDocument">)([^\n]*)(<\/script>)/;
 const match=source.match(embedded);
 assert.ok(match,'Forge review HTML missing');
 const re=/(\.\/[\w./-]+)\?v=sha-([a-f0-9]{12})/g;
 const pins=new Map(Array.from(canonical.matchAll(re),m=>[m[1],m[2]]));
 const decoded=JSON.parse(match[2]);
 const own=new Set(Array.from(decoded.matchAll(re),m=>m[1]));
 for(const pin of pins.keys())assert.ok(own.has(pin),'Add shared dependency to Forge review in load order: '+pin);
 const stamped=decoded.replace(re,(full,name)=>pins.has(name)?name+'?v=sha-'+pins.get(name):full)
  .replace(meta,canonical.match(meta)[0]);
 if(stamped===decoded)return;
 assert.ok(write,'Forge review pins or revision are stale. Run node tests/script-cache-contract.cjs --write.');
 const serialized=JSON.stringify(stamped).replace(/</g,()=>String.fromCharCode(92)+'u003c');
 fs.writeFileSync(reviewFile,source.replace(embedded,()=>match[1]+serialized+match[3]));
}
if(write){
 const previous=Number.isSafeInteger(manifest.revision)&&manifest.revision>=0?manifest.revision:0;
 const revision=manifest.fingerprint===fingerprint&&previous>0?previous:previous+1;
 assert.ok(Number.isSafeInteger(revision),'Patch revision exhausted');
 const patched=updated.replace(meta,'<meta name="haigen-revision" content="'+revision+'">');
 syncForge(patched,true);
 if(patched!==html)fs.writeFileSync(file,patched);
 if(revision!==manifest.revision||fingerprint!==manifest.fingerprint){
  fs.writeFileSync(versionFile,JSON.stringify({...manifest,revision,fingerprint})+'\n');
 }
 console.log('Updated asset hashes: '+misses.length+'; game patch '+revision);
}else{
 assert.equal(misses.length,0,'Unstamped local assets: '+misses.join(', ')+'. Run node tests/script-cache-contract.cjs --write.');
 assert.ok(Number.isSafeInteger(manifest.revision)&&manifest.revision>0,'Missing released patch revision');
 assert.equal(Number(updated.match(meta)[1]),manifest.revision,'Entry and update manifest disagree');
 assert.equal(fingerprint,manifest.fingerprint,'Patch manifest is stale. Run node tests/script-cache-contract.cjs --write.');
 syncForge(updated,false);
 console.log('All local game scripts, stylesheets and the patch revision match.');
}
