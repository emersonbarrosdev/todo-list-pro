// Keep lock inventory separate from an explicitly scoped embedded component supplement.
import { readFileSync, writeFileSync, readdirSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { loadReviewedSdk, loadNestedInventory, loadSourceProvenance, sha256, noticeDir } from './prepare-web-notices.mjs';

import { verifyCcaArtifacts } from './quality-cca-provenance.mjs';
import { writeEmbeddedTriage } from './quality-embedded-triage.mjs';

import { buildRoot as root } from './quality-web-paths.mjs';
const statsCandidates=[join(root,'browser-stats.json'),join(root,'stats.json'),join(root,'browser','stats.json')].filter(existsSync);
if(statsCandidates.length!==1)throw Error('Expected exactly one Angular build statistics file; found '+JSON.stringify(statsCandidates)+'; output: '+JSON.stringify(readdirSync(root)));
const statsPath=statsCandidates[0];
const stats=JSON.parse(readFileSync(statsPath,'utf8'));
// Keep build internals outside the public assets directory, alongside the evidence.
renameSync(statsPath,join('tmp','quality','angular-stats.json'));
const m=loadReviewedSdk();
const input=Object.keys(stats.inputs||{}).find(p=>p.replaceAll('\\','/').endsWith('@clerk/clerk-js/dist/clerk.mjs'));
if (!input) throw Error('Expected reviewed SDK not found in Angular build stats');
const files=readdirSync(join(root,'browser')).filter(n=>n.endsWith('.js'));
const outputs=files.map(name=>({name,bytes:readFileSync(join(root,'browser',name))}));
const markers=['browser-tabs-lock-key','viem@2.38.6','ox@0.1.1'];
for (const marker of markers) if(!outputs.some(f=>f.bytes.includes(marker))) throw Error('Reviewed embedded marker missing: '+marker);
const nested=loadNestedInventory();
const provenance=loadSourceProvenance();
const cca=verifyCcaArtifacts();
console.log('CCA_VERIFIED '+JSON.stringify(cca));
writeEmbeddedTriage(stats,join(root,'browser'),join('tmp','quality','clerk-embedded-triage.json'));
for(const o of nested.observations) if(!outputs.some(f=>o.markers.every(marker=>f.bytes.includes(marker)))) throw Error('Observed code markers missing: '+o.name);
const upstream=JSON.parse(readFileSync(join(noticeDir,'upstream-candidates.json'),'utf8'));
const lock=JSON.parse(readFileSync(process.argv[2],'utf8'));
if(lock.bomFormat!=='CycloneDX'||!lock.components?.length)throw Error('Invalid lock SBOM');
const purl=c=>'pkg:npm/'+c.name.replace(/^@/,'%40')+'@'+c.version;
const sdkRef='embedded-sdk:'+m.sdk.name+'@'+m.sdk.version;
const components=m.components.map(c=>({type:'library','bom-ref':'embedded:'+c.target,name:c.name,version:c.version,purl:purl(c),licenses:[{license:{id:c.license}}],externalReferences:[{type:'distribution',url:c.tarball}],properties:[{name:'nottiva:scope',value:c.scope},{name:'nottiva:integrity',value:c.integrity},{name:'nottiva:evidence',value:c.evidence}]}));
const observed=nested.observations.map(o=>({type:'library','bom-ref':'observed:'+o.name,name:o.name,licenses:[{license:{id:o.license}}],properties:[{name:'nottiva:scope',value:o.scope},{name:'nottiva:candidate-versions',value:o.candidateVersions.join(',')||'unresolved'},{name:'nottiva:evidence',value:o.evidence}],...(o.source?{externalReferences:[{type:'vcs',url:o.source}]}:{})}));
const all=[...components,...observed];
const bom={bomFormat:'CycloneDX',specVersion:'1.5',version:1,metadata:{component:{type:'library','bom-ref':sdkRef,name:m.sdk.name,version:m.sdk.version,hashes:[{alg:'SHA-256',content:m.sdk.sha256}]},properties:[{name:'nottiva:inventory-scope',value:m.scope},{name:'nottiva:lock-sbom-components',value:String(lock.components.length)}]},components:all,dependencies:[{ref:sdkRef,dependsOn:all.map(c=>c['bom-ref'])}]};
writeFileSync(process.argv[3],JSON.stringify(bom,null,2)+'\n');
// Candidate closure is separate from the verified embedded BOM to prevent false runtime claims.
writeFileSync(join('tmp','quality','clerk-upstream-candidates.json'),JSON.stringify(upstream,null,2)+'\n');
writeFileSync(join('tmp','quality','clerk-nested-inventory.json'),JSON.stringify(nested,null,2)+'\n');
writeFileSync(join('tmp','quality','clerk-source-provenance.json'),JSON.stringify({...provenance,currentBuild:cca},null,2)+'\n');
console.log('WEB_EMBEDDED_SBOM '+JSON.stringify({components:components.map(c=>c.name+'@'+c.version),observations:observed.map(c=>c.name),lockComponents:lock.components.length,buildInputs:input,assets:outputs.map(f=>({name:f.name,sha256:sha256(f.bytes)}))}));
