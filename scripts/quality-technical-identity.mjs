// Consistent index snapshot; no secret contents emitted. Permanent invariants + opt-in T33 freeze.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { buildRoot, browserDir } from './quality-web-paths.mjs';
import { permanentBlob, unexpectedLegacy, validateWrangler, validateGates } from './quality-identity-policy.mjs';
const git = args => execFileSync('git',args,{maxBuffer:32*1024*1024});
const args=process.argv.slice(2);
assert.ok(args.length===0||(args.length===1&&args[0]==='--freeze-t33'),'Unknown identity mode');
const freeze=args.includes('--freeze-t33');
// Reject unstaged tracked changes, including config used by the path resolver.
git(['diff','--exit-code','--quiet','--']);
const index=new Map(git(['ls-files','-s','-z']).toString('utf8').split('\0').filter(Boolean).map(line=>{
 const m=/^(\d+) ([0-9a-f]+) 0\t([\s\S]+)$/.exec(line);assert.ok(m,'Unexpected index entry');return [m[3],m[2]];
}));
// Read immutable indexed blob IDs once; exact bytes independent of checkout EOL.
const ids=[...new Set(index.values())];
const packed=execFileSync('git',['cat-file','--batch'],{input:ids.join('\n')+'\n',maxBuffer:128*1024*1024});
const blobs=new Map();let offset=0;
for(const id of ids){
 const end=packed.indexOf(10,offset);assert.ok(end>=offset,'Missing Git blob header');
 const fields=packed.subarray(offset,end).toString('ascii').split(' ');
 assert.equal(fields[0],id);assert.equal(fields[1],'blob');
 const size=Number(fields[2]);assert.ok(Number.isSafeInteger(size)&&size>=0);
 const start=end+1;assert.equal(packed[start+size],10,'Invalid blob delimiter');
 blobs.set(id,packed.subarray(start,start+size));offset=start+size+1;
}
assert.equal(offset,packed.length);
const bytes=path=>{const b=blobs.get(index.get(path));assert.ok(b,'Missing tracked file '+path);return b};
const read=path=>JSON.parse(bytes(path));
const baseline=read('docs/engineering/33-technical-identity/baseline.json');
const protectedBlobs=baseline.protectedBlobs.filter(x=>freeze||permanentBlob(x.path));
for(const item of protectedBlobs)assert.equal(index.get(item.path),item.sha,'Protected blob changed: '+item.path);
const restoredBlob=(path,from,to,expected,count)=>{
 const original=bytes(path).toString('utf8');
 assert.equal(original.split(from).length-1,count);
 const reverted=Buffer.from(original.replaceAll(from,to));
 assert.equal(createHash('sha1').update('blob '+reverted.length+'\0').update(reverted).digest('hex'),expected,'Non-identity changes in '+path);
};
if(freeze){
 restoredBlob('package.json','"name": "nottiva"','"name": "todo-list"','4f304d2545b3983c8a95cbe21c8a646efa640580',1);
 restoredBlob('package-lock.json','"name": "nottiva"','"name": "todo-list"','14bc3669511a11699ce9cfabb9d4c3801e14b3c8',2);
 restoredBlob('wrangler.json','./dist/nottiva/browser','./dist/todo-list/browser','9caaece942c808283f186198eb39c702f0cd4f6a',1);
 assert.ok(read('docs/engineering/32-release/backlog.json').modules.slice(1).every(m=>m.status==='planned'));
}
const pkg=read('package.json'),lock=read('package-lock.json');
assert.equal(pkg.name,'nottiva');assert.equal(lock.name,pkg.name);assert.equal(lock.packages[''].name,pkg.name);
validateWrangler(read('wrangler.json'),baseline,browserDir.replaceAll('\\','/'));
assert.equal(buildRoot.replaceAll('\\','/'),'dist/nottiva');
const gate=read('docs/engineering/31-quality/release-status.json');
validateGates(gate,freeze);
assert.deepEqual(bytes('src/favicon.svg'),bytes('docs/brand/nottiva/v1/svg/icone-digital.svg'),'Favicon must be exact approved SVG');
const ico=bytes('src/favicon.ico');
assert.equal(ico.readUInt16LE(0),0);assert.equal(ico.readUInt16LE(2),1);assert.equal(ico.readUInt16LE(4),2);
for(let i=0;i<2;i++){const pos=6+i*16,size=[16,32][i],offset=ico.readUInt32LE(pos+12),length=ico.readUInt32LE(pos+8);assert.equal(ico[pos],size);assert.equal(ico[pos+1],size);assert.ok(offset+length<=ico.length);assert.equal(ico.subarray(offset,offset+8).toString('hex'),'89504e470d0a1a0a');assert.equal(ico.readUInt32BE(offset+16),size);assert.equal(ico.readUInt32BE(offset+20),size);}
const categories=path=>path.startsWith('third-party/')?'upstream-protected':path.startsWith('migrations/')?'migration-history':baseline.protectedBlobs.some(x=>x.path===path)?'protected-contract-or-evidence':path.startsWith('docs/')?'documentation-or-history':path.startsWith('e2e/')||/\.spec\.|test-setup/.test(path)?'test-fixture':path.startsWith('src/')||path.startsWith('worker/')?'runtime':'tooling-or-configuration';
const patterns={legacy:/todo[-_ ]?(?:pro|list)|todopro/i,brand:/nottiva/i,origin:/workers\.dev/i};
const rows=[],active=[];
for(const [path,sha] of index){
 const raw=bytes(path);
 const runtime=(path.startsWith('src/')||path.startsWith('worker/'))&&!/\.spec\.|test-setup/.test(path);
 const row={path,gitBlob:sha,bytes:raw.length,category:categories(path),pathLegacy:patterns.legacy.test(path),text:false,legacyLines:[],brandLines:[],originLines:[]};
 // Historical T24 evidence has a literal NUL, but is UTF-8 text; preserve bytes.
 const nulEvidence=path==='docs/design/24-translation/evidence.md';
 if(!/\.(pdf|ico|png|jpg|jpeg|webp|zip|woff2?|ttf)$/i.test(path)&&(!raw.includes(0)||nulEvidence)){
  let content;try{content=new TextDecoder('utf-8',{fatal:true}).decode(raw)}catch{}
  if(content!==undefined){
   row.text=true;content.split(/\r?\n/).forEach((line,i)=>{for(const [name,re] of Object.entries(patterns))if(re.test(line))row[name+'Lines'].push(i+1);});
   if(runtime){const lines=unexpectedLegacy(path,content);if(lines.length||row.pathLegacy)active.push({path,legacyLines:lines});}
  }
 }
 if(runtime&&!row.text&&/\.(ts|js|mjs|html|scss|css|json)$/i.test(path))throw Error('Runtime source is not readable UTF-8: '+path);
 rows.push(row);
}
const stats={trackedFiles:rows.length,textFiles:rows.filter(x=>x.text).length,binaryFiles:rows.filter(x=>!x.text).length,legacyFiles:rows.filter(x=>x.pathLegacy||x.legacyLines.length).length,brandFiles:rows.filter(x=>x.brandLines.length).length,originFiles:rows.filter(x=>x.originLines.length).length,protectedBlobs:protectedBlobs.length,releasePending:gate.gates.filter(x=>x.status==='pending').length,mode:freeze?'freeze-t33':'permanent'};
if(freeze)assert.ok(rows.length>=baseline.trackedFiles,'Unexpected loss of tracked files');
assert.deepEqual(active,[],'Unexpected legacy references in runtime');
mkdirSync('tmp/quality',{recursive:true});
writeFileSync(freeze?'tmp/quality/technical-identity-freeze-t33.json':'tmp/quality/technical-identity-inventory.json',JSON.stringify({base:baseline.base,head:git(['rev-parse','HEAD']).toString().trim(),stats,activeLegacy:active,files:rows},null,2)+'\n');
console.log('TECHNICAL_IDENTITY_VERIFIED '+JSON.stringify(stats));
console.log('IDENTITY_ACTIVE_LEGACY '+JSON.stringify(active));
