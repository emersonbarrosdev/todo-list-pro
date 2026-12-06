// Regression checks use byte copies of the real build and reviewed inputs, never mutate the checkout.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { buildNotice, loadReviewedSdk, loadNestedInventory, loadSourceProvenance, noticeDir, publicPath, sourceDir } from './prepare-web-notices.mjs';

import { verifyCca } from './quality-cca-provenance.mjs';

const root=process.cwd();
const licenseScript=fileURLToPath(new URL('./quality-licenses.mjs',import.meta.url));
// Baseline must be valid in the real checkout before exercising negative fixtures.
const verified=loadReviewedSdk();
assert.deepEqual(readFileSync(publicPath),buildNotice(verified));
const sandbox=mkdtempSync(join(tmpdir(),'nottiva-notice-regression-'));
try {
  // Only files required by the real validators; no hardlinks, symlinks or package execution.
  for(const path of [noticeDir,'dist/todo-list/3rdpartylicenses.txt',publicPath,sourceDir,'package-lock.json','node_modules/@clerk/clerk-js/package.json',verified.sdk.path]) {
    const dest=join(sandbox,path);
    mkdirSync(dirname(dest),{recursive:true});
    cpSync(join(root,path),dest,{recursive:true});
  }
  process.chdir(sandbox);
  const inventoryPath=join(noticeDir,'inventory.json');
  const manifest=loadReviewedSdk();
  const mutate=(file,transform,check)=>{
    const bytes=readFileSync(file);
    try { writeFileSync(file,transform(bytes)); check(); }
    finally { writeFileSync(file,bytes); }
  };
  assert.deepEqual(readFileSync(publicPath),buildNotice(manifest));
  mutate(publicPath,b=>b.subarray(0,b.length-100),()=>{
    const run=spawnSync(process.execPath,[licenseScript],{encoding:'utf8'});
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
    const run=spawnSync(process.execPath,[licenseScript],{encoding:'utf8'});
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
  mutate(join(noticeDir,'upstream-candidates.json'),b=>{
    const m=JSON.parse(b);m.candidates=m.candidates.slice(1);return JSON.stringify(m);
  },()=>assert.throws(()=>buildNotice(),/Upstream source candidate inventory changed/));
  console.log('NOTICE_NEGATIVE_TESTS 12 passed (including upstream candidate removal; isolated temporary copies)');

} finally {
  process.chdir(root);
  rmSync(sandbox,{recursive:true,force:true,maxRetries:3});
}
