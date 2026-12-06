// Full tracked-file inventory; no content or credentials printed. Validate identity and immutable contracts.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildRoot, browserDir } from './quality-web-paths.mjs';

const git = args => execFileSync('git', args, { maxBuffer: 32 * 1024 * 1024 });
const baseline = JSON.parse(readFileSync('docs/engineering/33-technical-identity/baseline.json', 'utf8'));
const index = new Map(git(['ls-files','-s','-z']).toString('utf8').split('\0').filter(Boolean).map(line => {
  const match = /^(\d+) ([0-9a-f]+) 0\t([\s\S]+)$/.exec(line);
  assert.ok(match, 'Unexpected index entry');
  return [match[3],match[2]];
}));
for (const item of baseline.protectedBlobs) assert.equal(index.get(item.path),item.sha,'Protected blob changed: '+item.path);
const bytes = path => git(['show', ':'+path]);
const restoredBlob = (path, from, to, expected, count) => {
  const original=bytes(path).toString('utf8');
  assert.equal(original.split(from).length-1,count,'Unexpected identity replacements in '+path);
  const reverted=Buffer.from(original.replaceAll(from,to));
  const hash=createHash('sha1').update('blob '+reverted.length+'\0').update(reverted).digest('hex');
  assert.equal(hash,expected,'Non-identity changes in '+path);
};
restoredBlob('package.json','"name": "nottiva"','"name": "todo-list"','4f304d2545b3983c8a95cbe21c8a646efa640580',1);
restoredBlob('package-lock.json','"name": "nottiva"','"name": "todo-list"','14bc3669511a11699ce9cfabb9d4c3801e14b3c8',2);
restoredBlob('wrangler.json','./dist/nottiva/browser','./dist/todo-list/browser','9caaece942c808283f186198eb39c702f0cd4f6a',1);
const cfg=JSON.parse(bytes('wrangler.json'));
assert.equal(cfg.name,baseline.external.worker);
assert.equal(cfg.d1_databases[0].database_name,baseline.external.database);
assert.equal(cfg.d1_databases[0].binding,baseline.external.binding);
assert.equal(join(cfg.assets.directory),browserDir);
assert.equal(buildRoot,join('dist','nottiva'));
const gate=JSON.parse(bytes('docs/engineering/31-quality/release-status.json'));
assert.equal(gate.releaseReady,false);
assert.equal(gate.gates.length,22);
assert.ok(gate.gates.every(x=>x.status==='pending'));
assert.deepEqual(bytes('src/favicon.svg'),bytes('docs/brand/nottiva/v1/svg/icone-digital.svg'),'Favicon must be exact approved SVG');
const ico=bytes('src/favicon.ico');
assert.equal(ico.readUInt16LE(0),0);assert.equal(ico.readUInt16LE(2),1);assert.equal(ico.readUInt16LE(4),2);
for(let i=0;i<2;i++){const pos=6+i*16,size=[16,32][i],offset=ico.readUInt32LE(pos+12),length=ico.readUInt32LE(pos+8);assert.equal(ico[pos],size);assert.equal(ico[pos+1],size);assert.ok(offset+length<=ico.length);assert.equal(ico.subarray(offset,offset+8).toString('hex'),'89504e470d0a1a0a');assert.equal(ico.readUInt32BE(offset+16),size);assert.equal(ico.readUInt32BE(offset+20),size);}
const categories = path => path.startsWith('third-party/')?'upstream-protected':path.startsWith('migrations/')?'migration-history':baseline.protectedBlobs.some(x=>x.path===path)?'protected-contract-or-evidence':path.startsWith('docs/')?'documentation-or-history':path.startsWith('e2e/')||/\.spec\.|test-setup/.test(path)?'test-fixture':path.startsWith('src/')||path.startsWith('worker/')?'runtime':'tooling-or-configuration';
const patterns={legacy:/todo[-_ ]?(?:pro|list)|todopro/i,brand:/nottiva/i,origin:/workers\.dev/i};
const rows=[];
for(const [path,sha] of index){
  const raw=readFileSync(path);
  const row={path,gitBlob:sha,bytes:raw.length,category:categories(path),pathLegacy:patterns.legacy.test(path),text:false,legacyLines:[],brandLines:[],originLines:[]};
  if(!/\.(pdf|ico|png|jpg|jpeg|webp|zip|woff2?|ttf)$/i.test(path)&&!raw.includes(0)){
    let content;try{content=new TextDecoder('utf-8',{fatal:true}).decode(raw)}catch{}
    if(content!==undefined){row.text=true;content.split(/\r?\n/).forEach((line,i)=>{for(const [name,re] of Object.entries(patterns))if(re.test(line))row[name+'Lines'].push(i+1);});}
  }
  rows.push(row);
}
const stats={trackedFiles:rows.length,textFiles:rows.filter(x=>x.text).length,binaryFiles:rows.filter(x=>!x.text).length,legacyFiles:rows.filter(x=>x.pathLegacy||x.legacyLines.length).length,brandFiles:rows.filter(x=>x.brandLines.length).length,originFiles:rows.filter(x=>x.originLines.length).length,protectedBlobs:baseline.protectedBlobs.length,releasePending:22};
assert.ok(rows.length>=baseline.trackedFiles,'Unexpected loss of tracked files');
const active=rows.filter(x=>x.category==='runtime'&&(x.pathLegacy||x.legacyLines.length)).map(x=>({path:x.path,legacyLines:x.legacyLines}));
mkdirSync('tmp/quality',{recursive:true});
writeFileSync('tmp/quality/technical-identity-inventory.json',JSON.stringify({base:baseline.base,head:git(['rev-parse','HEAD']).toString().trim(),stats,activeLegacy:active,files:rows},null,2)+'\n');
console.log('TECHNICAL_IDENTITY_VERIFIED '+JSON.stringify(stats));
console.log('IDENTITY_ACTIVE_LEGACY '+JSON.stringify(active));
