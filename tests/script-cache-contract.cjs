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
if(write){
 const previous=Number.isSafeInteger(manifest.revision)&&manifest.revision>=0?manifest.revision:0;
 const revision=manifest.fingerprint===fingerprint&&previous>0?previous:previous+1;
 assert.ok(Number.isSafeInteger(revision),'Patch revision exhausted');
 const patched=updated.replace(meta,'<meta name="haigen-revision" content="'+revision+'">');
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
 console.log('All local game scripts, stylesheets and the patch revision match.');
}
