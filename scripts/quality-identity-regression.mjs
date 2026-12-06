import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {permanentBlob,unexpectedLegacy,validateWrangler,validateGates} from './quality-identity-policy.mjs';
import {validateBacklog} from '../docs/engineering/32-release/backlog-policy.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const base=read('docs/engineering/33-technical-identity/baseline.json'),cfg=read('wrangler.json'),g=read('docs/engineering/31-quality/release-status.json'),b=read('docs/engineering/32-release/backlog.json');
let count=0;const test=(name,fn)=>{fn();count++;console.log('PASS '+name)};
const exists=r=>['../33-quality-baseline/owner-approval.md','evidence.md','approval.md',...b.modules.map(m=>m.prompt)].includes(r);
test('permanent vs freeze file scope',()=>{for(const p of ['worker/index.ts','package-lock.json','src/environments/environment.ts','docs/engineering/31-quality/release-status.json'])assert.equal(permanentBlob(p),false);for(const p of ['.gitattributes','FREE_TIER.md','migrations/0001_create_todo_pro_d1.sql','third-party/a','docs/brand/nottiva/v1/svg/a.svg'])assert.equal(permanentBlob(p),true)});
test('known legacy occurrence accepted',()=>assert.deepEqual(unexpectedLegacy('src/environments/environment.ts','__TODO_PRO_ENV__\n__TODO_PRO_ENV__'),[]));
test('new legacy occurrence rejected in previously protected runtime',()=>assert.deepEqual(unexpectedLegacy('src/environments/environment.ts','__TODO_PRO_ENV__\n__TODO_PRO_ENV__\n__TODO_PRO_ENV__'),[3]));
test('new legacy brand rejected',()=>assert.deepEqual(unexpectedLegacy('src/new.ts','const label = "TODO PRO";'),[1]));
test('same legacy literal outside its file rejected',()=>assert.deepEqual(unexpectedLegacy('src/new.ts','__TODO_PRO_ENV__'),[1]));
test('baseline Wrangler accepted',()=>validateWrangler(cfg,base,'dist/nottiva/browser'));
test('D1 uuid mutation rejected',()=>{const x=structuredClone(cfg);x.d1_databases[0].database_id='wrong';assert.throws(()=>validateWrangler(x,base,'dist/nottiva/browser'))});
test('unapproved worker rename rejected',()=>assert.throws(()=>validateWrangler({...cfg,name:'nottiva'},base,'dist/nottiva/browser')));
test('asset routing mutation rejected',()=>{const x=structuredClone(cfg);x.assets.run_worker_first=[];assert.throws(()=>validateWrangler(x,base,'dist/nottiva/browser'))});
test('baseline gates pass both modes',()=>{validateGates(g);validateGates(g,true)});
test('future gate with evidence permitted only permanent',()=>{const x=structuredClone(g);x.gates[0].status='passed';x.gates[0].evidence='review.md';validateGates(x);assert.throws(()=>validateGates(x,true))});
test('gate without evidence rejected',()=>{const x=structuredClone(g);x.gates[0].status='passed';assert.throws(()=>validateGates(x))});
test('release flag cannot bypass pending gates',()=>assert.throws(()=>validateGates({...g,releaseReady:true})));
test('duplicate gate rejected',()=>{const x=structuredClone(g);x.gates[1].id=x.gates[0].id;assert.throws(()=>validateGates(x))});
test('baseline backlog accepted',()=>validateBacklog(b,exists,g));
test('future authorized progress structurally accepted',()=>{const x=structuredClone(b);Object.assign(x.modules[1],{status:'in_progress',evidence:'evidence.md'});validateBacklog(x,exists,g);Object.assign(x.modules[1],{status:'integrated',ownerApproval:'approval.md'});validateBacklog(x,exists,g)});
test('progress without evidence rejected',()=>{const x=structuredClone(b);x.modules[1].status='in_progress';assert.throws(()=>validateBacklog(x,exists,g))});
test('integration without owner approval rejected',()=>{const x=structuredClone(b);Object.assign(x.modules[1],{status:'integrated',evidence:'evidence.md'});assert.throws(()=>validateBacklog(x,exists,g))});
test('dependent module cannot start early',()=>{const x=structuredClone(b);Object.assign(x.modules[2],{status:'in_progress',evidence:'evidence.md'});assert.throws(()=>validateBacklog(x,exists,g))});
test('backlog release flag cannot bypass gates',()=>assert.throws(()=>validateBacklog({...b,releaseReady:true},exists,g)));
test('real git index/worktree mismatch rejected in isolated repository',()=>{
 const dir=mkdtempSync(join(tmpdir(),'nottiva-index-'));
 try{
  const git=args=>execFileSync('git',args,{cwd:dir,stdio:['ignore','pipe','pipe']});
  git(['init','-q']);writeFileSync(join(dir,'sample.txt'),'baseline\n');git(['add','sample.txt']);
  git(['diff','--exit-code','--quiet','--']);writeFileSync(join(dir,'sample.txt'),'changed\n');
  assert.throws(()=>git(['diff','--exit-code','--quiet','--']));git(['add','sample.txt']);git(['diff','--exit-code','--quiet','--']);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
// Actual CLI regressions, not only pure model tests. Isolate Git checkout/index in temporary directory.
test('identity CLI distinguishes future runtime changes from frozen evidence',()=>{
 const dir=mkdtempSync(join(tmpdir(),'nottiva-identity-'));
 const source=new URL('../',import.meta.url);
 try{
  const run=(args,options={})=>execFileSync('git',args,{cwd:dir,stdio:['ignore','pipe','pipe'],...options});
  const names=execFileSync('git',['ls-files','-z'],{cwd:source}).toString('utf8').split('\0').filter(Boolean);
  for(const name of names){const dest=join(dir,name);mkdirSync(join(dest,'..'),{recursive:true});writeFileSync(dest,execFileSync('git',['show',':'+name],{cwd:source,maxBuffer:32*1024*1024}));}
  run(['init','-q']);run(['config','core.autocrlf','false']);run(['add','.']);run(['-c','user.name=Identity test','-c','user.email=identity@example.invalid','commit','-qm','fixture']);
  const cli=freeze=>execFileSync(process.execPath,['scripts/quality-technical-identity.mjs',...(freeze?['--freeze-t33']:[])],{cwd:dir,stdio:['ignore','pipe','pipe']});
  cli(false);
  // Freeze is expected only on the identity PR. Future module runs need not pass old freeze.
  const isT33=b.modules.slice(1).every(m=>m.status==='planned');
  if(isT33)cli(true);
  const path='worker/index.ts',original=readFileSync(join(dir,path));
  writeFileSync(join(dir,path),Buffer.concat([original,Buffer.from('\n// future legitimate runtime edit\n')]));
  assert.throws(()=>cli(false)); // unstaged edit
  run(['add',path]);cli(false);
  if(isT33)assert.throws(()=>cli(true),e=>String(e.stderr).includes('Protected blob changed'));
  writeFileSync(join(dir,path),Buffer.concat([original,Buffer.from('\n// TODO PRO\n')]));run(['add',path]);
  assert.throws(()=>cli(false),e=>String(e.stderr).includes('Unexpected legacy references'));
  writeFileSync(join(dir,path),original);run(['add',path]);cli(false);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
console.log('IDENTITY_REGRESSION '+JSON.stringify({passed:count,isolated:true}));
