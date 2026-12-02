'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'), crypto=require('node:crypto');
const root=path.join(__dirname,'..'), file=path.join(root,'haigen.html');
const html=fs.readFileSync(file,'utf8');
const misses=[];
const updated=html.replace(/(<script\s+src=")((?:\.\/)?[a-zA-Z0-9_/-]+\.js)(\?[^"]*)?(")/g,(full,prefix,asset,query='',end)=>{
 const args=new URLSearchParams(query);
 const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,asset))).digest('hex').slice(0,12);
 if(args.get('v')!=='sha-'+hash)misses.push(asset);
 args.set('v','sha-'+hash);
 return prefix+asset+'?'+args+end;
});
if(process.argv.includes('--write')){
 if(updated!==html)fs.writeFileSync(file,updated);
 console.log('Updated script hashes: '+misses.length);
}else{
 assert.equal(misses.length,0,'Unstamped scripts: '+misses.join(', ')+'. Run node tests/script-cache-contract.cjs --write.');
 console.log('All local game scripts have current cache hashes.');
}
