// Temporary evidence collection: downloads exact published tarballs, never installs/runs package scripts.
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
const exec=promisify(execFile);
const run=async (cmd,args)=>(await exec(cmd,args,{encoding:'utf8',maxBuffer:32*1024*1024})).stdout;
const graph=JSON.parse(readFileSync('third-party/clerk-6.40.0/upstream-candidates.json','utf8'));
const temp=mkdtempSync(join(tmpdir(),'upstream-notices-'));
const queue=[...graph.candidates];
async function collect(c){
 try{
 const m=JSON.parse(await run('npm',['view',c.target,'--json']));
 const p=JSON.parse(await run('npm',['pack',c.target,'--ignore-scripts','--json','--pack-destination',temp]))[0];
 if(m.dist.integrity!==p.integrity)throw Error('Integrity mismatch');
 const archive=join(temp,p.filename);
 const paths=p.files.map(f=>f.path);
 const roots=paths.filter(p=>/^(?:licen[cs]e|notice|copying|copyright)(?:[._-].*)?$/i.test(p));
 const records=[];
 for(const path of roots){
   const body=await run('tar',['-xOf',archive,'package/'+path]);
   if(body.trim())records.push({path,body,sha256:createHash('sha256').update(body).digest('hex')});
 }
 if(!records.length){
 const readme=paths.find(p=>/^README(?:\.md|\.txt)?$/i.test(p));
 if(readme){
 const raw=await run('tar',['-xOf',archive,'package/'+readme]);
 const match=/^#{1,6}\s+licen[cs]e\b[^\n]*\n/im.exec(raw);
 if(match){const body=raw.slice(match.index+match[0].length).split(/^#{1,6}\s+/m)[0].trim()+'\n';if(body.trim())records.push({path:readme+'#license',body,sha256:createHash('sha256').update(body).digest('hex')});}
 }}
 console.log('UPSTREAM_NOTICE '+JSON.stringify({target:c.target,license:m.license??null,integrity:p.integrity,tarball:m.dist.tarball,gitHead:m.gitHead??null,repository:m.repository??null,records}));
 }catch(e){console.log('UPSTREAM_ERROR '+JSON.stringify({target:c.target,error:String(e.message).slice(0,300)}));}
}
try{await Promise.all(Array.from({length:6},async()=>{while(queue.length){await collect(queue.shift())}}));}
finally{rmSync(temp,{recursive:true,force:true})}
