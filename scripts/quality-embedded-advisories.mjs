// Public OSV advisory queries for versioned references; no account, secret or app data.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root='third-party/clerk-6.40.0';
const read=name=>JSON.parse(readFileSync(join(root,name),'utf8'));
const inv=read('inventory.json'),upstream=read('upstream-candidates.json'),nested=read('nested-inventory.json');
const targets=new Map();
function add(name,version,scope){
 if(!name||!version)throw Error('Missing advisory query identity');
 const id=name+'@'+version;
 const item=targets.get(id)||{name,version,scopes:[]};
 if(!item.scopes.includes(scope))item.scopes.push(scope);
 targets.set(id,item);
}
add(inv.sdk.name,inv.sdk.version,'sdk-exact');
for(const x of inv.components)add(x.name,x.version,'reviewed-exact');
for(const x of inv.additionalNotices)add(x.name,x.version,x.scope);
for(const x of upstream.candidates)add(x.name,x.version,x.scope);
for(const x of nested.candidates)add(x.name,x.version,'nested-reference-not-exact');
for(const o of nested.observations)for(const v of o.candidateVersions)add(o.name,v,o.scope);
const items=[...targets.values()].sort((a,b)=>(a.name+'@'+a.version).localeCompare(b.name+'@'+b.version));
const results=[];
for(let i=0;i<items.length;i+=25){
 const batch=items.slice(i,i+25);
 const response=await fetch('https://api.osv.dev/v1/querybatch',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({queries:batch.map(p=>({package:{ecosystem:'npm',name:p.name},version:p.version}))}),
  signal:AbortSignal.timeout(45000)
 });
 if(!response.ok)throw Error('OSV HTTP '+response.status);
 const data=await response.json();
 if(!Array.isArray(data.results)||data.results.length!==batch.length)throw Error('Incomplete OSV batch');
 for(let j=0;j<batch.length;j++){
  const advisories=data.results[j].vulns??[];
  if(!Array.isArray(advisories)||advisories.some(x=>typeof x.id!=='string'))throw Error('Invalid OSV results');
  results.push({...batch[j],advisoryIds:[...new Set(advisories.map(x=>x.id))].sort()});
 }
}
const report={generatedAt:new Date().toISOString(),source:'https://api.osv.dev/v1/querybatch',scope:'Versioned public references only; candidate matches are not findings of shipped vulnerability. Unknown versions and unrecognized code remain outside the scan. This is evidence, not a release approval.',queried:results.length,results};
mkdirSync('tmp/quality',{recursive:true});
writeFileSync('tmp/quality/clerk-reference-advisories.json',JSON.stringify(report,null,2)+'\n');
const matched=results.filter(x=>x.advisoryIds.length);
console.log('OSV_REFERENCE_SUMMARY '+JSON.stringify({queried:results.length,matched:matched.length,exactMatched:matched.filter(x=>x.scopes.some(s=>s==='sdk-exact'||s==='reviewed-exact')).length}));
for(const x of matched)console.log('OSV_REFERENCE_MATCH '+JSON.stringify(x));
// Do not silently approve matches or infer affected runtime versions from candidates.
// Independent review must determine applicability; T31 remains blocked.
