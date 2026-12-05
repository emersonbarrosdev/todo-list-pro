// Regression checks against the actual build. Always restore the files touched.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { buildNotice, loadReviewedSdk, loadNestedInventory, loadSourceProvenance, noticeDir, publicPath, sourceDir } from './prepare-web-notices.mjs';

import { verifyCca } from './quality-cca-provenance.mjs';

const inventoryPath=join(noticeDir,'inventory.json');
const manifest=loadReviewedSdk();
const mutate=(file,transform,check)=>{
  const bytes=readFileSync(file);
  try { writeFileSync(file,transform(bytes)); check(); }
  finally { writeFileSync(file,bytes); }
};
assert.deepEqual(readFileSync(publicPath),buildNotice(manifest));
mutate(publicPath,b=>b.subarray(0,b.length-100),()=>{
  const run=spawnSync(process.execPath,['scripts/quality-licenses.mjs'],{encoding:'utf8'});
  assert.equal(run.status,1);
  assert.match(run.stderr,/Public notice missing or incomplete/);
});
mutate(join(noticeDir,manifest.components[0].noticeFile),b=>b.subarray(0,b.length-100),()=>{
  assert.throws(()=>buildNotice(),/Original license text changed/);
});
mutate(inventoryPath,b=>{
  const m=JSON.parse(b);m.components=m.components.slice(1);return JSON.stringify(m);
},()=>assert.throws(()=>loadReviewedSdk(),/inventory incomplete/));
mutate(inventoryPath,b=>{
  const m=JSON.parse(b);m.sdk.sha256='0'.repeat(64);return JSON.stringify(m);
},()=>assert.throws(()=>loadReviewedSdk(),/SDK changed/));
mutate(join(noticeDir,'nested-inventory.json'),b=>{
  const m=JSON.parse(b);m.observations=m.observations.slice(1);return JSON.stringify(m);
},()=>assert.throws(()=>loadNestedInventory(),/inventory incomplete/));
mutate(join(sourceDir,'ethereumjs-util.cjs.txt'),b=>b.subarray(0,b.length-10),()=>{
  const run=spawnSync(process.execPath,['scripts/quality-licenses.mjs'],{encoding:'utf8'});
  assert.equal(run.status,1);
  assert.match(run.stderr,/Public MPL source missing or changed/);
});
mutate(join(noticeDir,'nested-inventory.json'),b=>{
  const m=JSON.parse(b);m.candidates=m.candidates.filter(c=>c.target!=='md5@2.3.0');return JSON.stringify(m);
},()=>assert.throws(()=>loadNestedInventory(),/Nested reference inventory incomplete/));
mutate(join(noticeDir,'nested-inventory.json'),b=>{
  const m=JSON.parse(b);m.sources=m.sources.filter(s=>!s.file.endsWith('eth-eip712-util.LICENSE.txt'));return JSON.stringify(m);
},()=>assert.throws(()=>loadNestedInventory(),/Vendored source inventory incomplete/));
const provenance=loadSourceProvenance();
mutate(join(noticeDir,'source-provenance.json'),b=>{
  const m=JSON.parse(b);m.sourceAttributions=m.sourceAttributions.slice(1);return JSON.stringify(m);
},()=>assert.throws(()=>loadSourceProvenance(),/Source attribution inventory incomplete/));
mutate(join(noticeDir,provenance.sourceAttributions[0].file),b=>b.subarray(0,b.length-10),()=>assert.throws(()=>loadSourceProvenance(),/Source attribution changed/));
assert.throws(()=>verifyCca('const unrelated = "incrementUjNavigation stringToBytes(unescape(encodeURIComponent";','mutant.js',provenance),/Decoded CCA script changed or missing/);
console.log('NOTICE_NEGATIVE_TESTS 11 passed (8 prior checks, missing source attribution, changed source attribution, false CCA marker match)');
