// Temporary, read-only evidence. Never run package code or publish.
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const run=(c,a)=>execFileSync(c,a,{encoding:'utf8',maxBuffer:32*1024*1024});
const hash=b=>createHash('sha256').update(b).digest('hex');
const sdk=readFileSync('node_modules/@clerk/clerk-js/dist/clerk.mjs','utf8');
const base='dist/todo-list/browser';
const outputs=readdirSync(base).filter(x=>x.endsWith('.js')).map(name=>({name,body:readFileSync(join(base,name),'utf8')}));
const main=outputs.find(x=>x.name.startsWith('main-'));
if(!main)throw Error('No main JS');
console.log('NESTED_BUNDLE '+JSON.stringify({name:main.name,sha256:hash(main.body),sdk:hash(sdk)}));
const markers=['ox@0.1.1','viem@2.38.6','perfume.js','perfume','md5','charenc','is-buffer','browser-tabs-lock-key','getEntriesByType','first-input','largest-contentful-paint','_ff','_gg','_hh','_ii','0x67452301','1732584193','-271733879','-1732584194','271733878','-680876936','-389564586','606105819','isBuffer','_isBuffer','binary.stringToBytes','bytesToHex','randomBytes','Copyright','@license'];
for(const marker of markers){
 const i=main.body.indexOf(marker),j=sdk.indexOf(marker);
 console.log('NESTED_MARKER '+JSON.stringify({marker,main:i,sdk:j,excerpt:i<0?null:main.body.slice(Math.max(0,i-110),i+190),sdkExcerpt:j<0?null:sdk.slice(Math.max(0,j-70),j+110)}));
}
const targets=['@types/prop-types@15.7.15','@types/react@18.3.28','ox@0.1.1','ox@0.6.9','ox@0.9.6','md5@2.3.0','is-buffer@1.1.6','crypt@0.0.2','charenc@0.0.2','@base-org/account@2.0.1','@coinbase/wallet-sdk@4.3.7'];
const tmp=mkdtempSync(join(tmpdir(),'m00-nested-'));
const scan=(body,markers)=>markers.filter(s=>body.includes(s));
try{
for(const target of targets){
 const m=JSON.parse(run('npm',['view',target,'--json']));
 const p=JSON.parse(run('npm',['pack',target,'--ignore-scripts','--json','--pack-destination',tmp]))[0];
 if(m.dist.integrity!==p.integrity)throw Error('Integrity mismatch '+target);
 const archive=join(tmp,p.filename);
 const list=run('tar',['-tzf',archive]).split('\n').filter(Boolean);
 const notices=list.filter(x=>/(?:^|\/)(?:licen[cs]e|notice|copying|copyright)(?:[._-][^/]*)?$/i.test(x)&&x.split('/').length<=3);
 const rec=[];
 for(const path of notices){const body=run('tar',['-xOf',archive,path]);if(body.trim())rec.push({path,body,sha256:hash(body)})}
 console.log('NESTED_TARBALL '+JSON.stringify({target,name:m.name,version:m.version,license:m.license,integrity:p.integrity,tarball:m.dist.tarball,gitHead:m.gitHead??null,repository:m.repository??null,dependencies:m.dependencies??{},notices:rec}));
 const sourceFiles=list.filter(x=>/\.(?:js|mjs|cjs|ts)$/.test(x)&&!x.endsWith('.d.ts')&&/version|md5|crypt|charenc|is-buffer|perfume|(?:^|\/)index\.(?:js|mjs)|\/(?:dist|lib)\//.test(x));
 const hits=[];
 for(const path of sourceFiles.slice(0,350)){
  const body=run('tar',['-xOf',archive,path]);
  const found=scan(body,markers.slice(0,25));
  if(found.length)hits.push({path,markers:found});
  if(target.startsWith('ox@')&&/version/.test(path)&&body.includes('0.1.1'))console.log('OX_VERSION_SOURCE '+JSON.stringify({target,path,body:body.slice(0,1200)}));
  if(['md5@2.3.0','is-buffer@1.1.6','crypt@0.0.2','charenc@0.0.2'].includes(target)&&sourceFiles.length<20) console.log('NESTED_SOURCE '+JSON.stringify({target,path,body:body.slice(0,14000)}));
 }
 console.log('NESTED_HITS '+JSON.stringify({target,files:sourceFiles.length,hits:hits.slice(0,35)}));
}
}finally{rmSync(tmp,{recursive:true,force:true})}
