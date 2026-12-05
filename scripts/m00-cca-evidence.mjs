// Temporary read-only provenance check. Never execute telemetry, only compare bytes.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const p=JSON.parse(readFileSync('third-party/clerk-6.40.0/source-provenance.json','utf8'));
const hash=(data,alg='sha256')=>createHash(alg).update(data).digest('hex');
const blob=b=>hash(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b]),'sha1');
async function source(path,expected){
 const response=await fetch('https://raw.githubusercontent.com/'+p.cca.repo+'/'+p.cca.ref+'/'+path,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('Source HTTP '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(blob(bytes)!==expected)throw Error('Source git blob mismatch '+path);
 return bytes.toString('utf8');
}
const raw=await source(p.cca.path,p.cca.gitBlobSha);
const generated=await source(p.cca.generatedPath,p.cca.generatedGitBlobSha);
const sdk=readFileSync('node_modules/@clerk/clerk-js/dist/clerk.mjs','utf8');
const mainName=readdirSync('dist/todo-list/browser').find(x=>/^main-.*\.js$/.test(x));
const main=readFileSync('dist/todo-list/browser/'+mainName,'utf8');
const variants=[{kind:'raw',text:raw},{kind:'raw-trim',text:raw.trim()},{kind:'JSON-escaped',text:JSON.stringify(raw).slice(1,-1)},{kind:'JSON-escaped-trim',text:JSON.stringify(raw.trim()).slice(1,-1)}];
const moduleRegex=/(?:^|[,{])(\d+):(?:(?:\([^)]*\)|\w+)=>\{|function\([^)]*\)\{)/g;
const matches=[...raw.matchAll(moduleRegex)];
const modules=matches.map((m,i)=>{
 const segment=raw.slice(m.index,matches[i+1]?.index??raw.length);
 const probe=segment.slice(0,Math.min(250,segment.length));
 return {id:Number(m[1]),start:m.index,length:segment.length,sha256:hash(segment),sdkRaw:sdk.includes(probe),mainRaw:main.includes(probe),sdkEscaped:sdk.includes(JSON.stringify(probe).slice(1,-1)),mainEscaped:main.includes(JSON.stringify(probe).slice(1,-1))};
});
console.log('CCA_PROVENANCE '+JSON.stringify({rawBytes:Buffer.byteLength(raw),rawSha256:hash(raw),generatedSha256:hash(generated),sdkSha256:hash(sdk),mainName,mainSha256:hash(main),variants:variants.map(v=>({kind:v.kind,bytes:Buffer.byteLength(v.text),sha256:hash(v.text),generatedIndex:generated.indexOf(v.text),sdkIndex:sdk.indexOf(v.text),mainIndex:main.indexOf(v.text)})),modules}));
for(const x of p.sourceAttributions){
 const bytes=readFileSync('third-party/clerk-6.40.0/'+x.file);
 console.log('SOURCE_ATTRIBUTION '+JSON.stringify({id:x.id,file:x.file,sha256:hash(bytes),blob:blob(bytes)}));
}

import ts from 'typescript';
function extract(text,name){
 const ast=ts.createSourceFile(name,text,ts.ScriptTarget.Latest,true, name.endsWith('.ts')?ts.ScriptKind.TS:ts.ScriptKind.JS);
 const hits=[];
 function visit(n){
  if((ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))&&n.text.includes('incrementUjNavigation')&&n.text.includes('stringToBytes(unescape(encodeURIComponent'))hits.push(n.text);
  ts.forEachChild(n,visit);
 }
 visit(ast);
 return hits.map(v=>({length:v.length,bytes:Buffer.byteLength(v),sha256:hash(v),equalRaw:v===raw,commonPrefix:(()=>{let i=0;while(i<raw.length&&i<v.length&&raw[i]===v[i])i++;return i})(),moduleMatches:matches.map((m,i)=>{const end=matches[i+1]?.index??raw.length;const part=raw.slice(m.index,end);return {id:Number(m[1]),fullMatch:v.includes(part)}})}));
}
console.log('CCA_DECODED '+JSON.stringify({generated:extract(generated,'telemetry.ts'),sdk:extract(sdk,'clerk.mjs'),main:extract(main,mainName)}));
