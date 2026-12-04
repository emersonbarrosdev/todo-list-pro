// Temporary read-only evidence collector. No deployment, credentials, or package scripts.
import { readFileSync, readdirSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='node_modules/@clerk/clerk-js';
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);
const files=walk(root);
console.log('M00_SDK_FILES '+JSON.stringify(files.filter(f=>/\.map$|license|notice|package\.json|\.mjs$/i.test(f)).map(f=>({f,bytes:statSync(f).size})).slice(0,100)));
const sdk=readFileSync(join(root,'dist/clerk.mjs'));
console.log('M00_SDK_SHA '+createHash('sha256').update(sdk).digest('hex'));
const text=sdk.toString('utf8');
console.log('M00_SDK_MARKERS '+JSON.stringify([...new Set(text.match(/(?:viem|ox)@\d+\.\d+\.\d+/g)||[])]));
for(const file of files.filter(f=>f.endsWith('.map'))){
 try{
 const m=JSON.parse(readFileSync(file,'utf8'));
 const src=m.sources||[];
 const deps=[...new Set(src.map(s=>s.match(/(?:node_modules\/|\.pnpm\/)((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean))];
 console.log('M00_SDK_MAP '+JSON.stringify({file,sources:src.length,dependencies:deps.slice(0,180),first:src.slice(0,12)}));
 }catch(e){console.log('MAP_ERROR '+file+' '+e.message)}
}
const targets=['glob-to-regexp@0.4.1','browser-tabs-lock@1.3.0','@zxcvbn-ts/language-common@3.0.4','viem@2.38.6','ox@0.1.1','standardwebhooks@1.1.1'];
const tmp=mkdtempSync(join(tmpdir(),'m00-license-'));
try{
 for(const target of targets){
   const manifest=JSON.parse(execFileSync('npm',['view',target,'--json'],{encoding:'utf8',maxBuffer:10*1024*1024}));
   const packed=JSON.parse(execFileSync('npm',['pack',target,'--ignore-scripts','--json','--pack-destination',tmp],{encoding:'utf8',maxBuffer:10*1024*1024}))[0];
   if(packed.integrity!==manifest.dist.integrity)throw Error('Integrity mismatch '+target);
   console.log('M00_TARBALL '+JSON.stringify({target,name:manifest.name,version:manifest.version,license:manifest.license,integrity:packed.integrity,tarball:manifest.dist.tarball,gitHead:manifest.gitHead,repository:manifest.repository}));
   const archive=join(tmp,packed.filename);
   const paths=packed.files.map(f=>f.path).filter(p=>/^(?:licen[cs]e|notice|copying|copyright)(?:[._-].*)?$/i.test(p)||target.startsWith('glob-to-regexp')&&/^README\.md$/i.test(p));
   for(const path of paths){
     let body=execFileSync('tar',['-xOf',archive,'package/'+path],{encoding:'utf8'});
     if(/^readme/i.test(path)){const i=body.indexOf('## License');if(i<0)throw Error('README license not found');body=body.slice(i+'## License'.length).trim()+'\n';}
     console.log('M00_LICENSE_TEXT '+JSON.stringify({target,path,body}));
   }
 }
}finally{rmSync(tmp,{recursive:true,force:true})}
