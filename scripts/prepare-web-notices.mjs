// Preserve Angular's notice and supplement verified prebundled Clerk components.
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { originalNoticePath, publicNoticePath, publicSourceDir } from './quality-web-paths.mjs';

export const noticeDir = 'third-party/clerk-6.40.0';
export const originalPath = originalNoticePath;
export const publicPath = publicNoticePath;
export const sha256 = data => createHash('sha256').update(data).digest('hex');

export function loadReviewedSdk() {
  const m = JSON.parse(readFileSync(join(noticeDir, 'inventory.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync('node_modules/@clerk/clerk-js/package.json', 'utf8'));
  if (pkg.version !== m.sdk.version || sha256(readFileSync(m.sdk.path)) !== m.sdk.sha256) {
    throw new Error('Clerk SDK changed: independently review bundled components and notices before release');
  }
  const mandatory = ['glob-to-regexp@0.4.1','browser-tabs-lock@1.3.0','@zxcvbn-ts/language-common@3.0.4','viem@2.38.6'];
  const ids = m.components.map(c => c.name+'@'+c.version);
  if (new Set(ids).size !== ids.length || mandatory.some(id => !ids.includes(id))) throw new Error('Reviewed SDK inventory incomplete');
  return m;
}

export function loadNestedInventory() {
  const m = JSON.parse(readFileSync(join(noticeDir,'nested-inventory.json'),'utf8'));
  const mandatory = ['ox','md5','crypt','charenc','is-buffer','perfume.js','web-vitals','ua-parser-js','react','eth-eip712-util','ethereumjs-abi','ethereumjs-util'];
  const ids = m.observations.map(o=>o.name);
  if (ids.length!==mandatory.length || new Set(ids).size!==ids.length || mandatory.some(id=>!ids.includes(id))) throw Error('Nested observation inventory incomplete');
  const requiredReferences=['md5@2.3.0','crypt@0.0.2','charenc@0.0.2','is-buffer@1.1.6','perfume.js@9.0.0-rc.3','web-vitals@3.1.0','ua-parser-js@1.0.35','ethereumjs-abi@0.6.8','ethereumjs-util@5.2.1','ethereumjs-util@6.2.1','path-to-regexp@6.3.0','path-to-regexp@6.2.1'];
  const refs=m.candidates.map(c=>c.target);
  if(refs.length!==requiredReferences.length||new Set(refs).size!==refs.length||requiredReferences.some(id=>!refs.includes(id))||m.candidates.some(c=>!c.notices?.length)) throw Error('Nested reference inventory incomplete');
  const requiredSources=['vendored/path-to-regexp.LICENSE.txt','vendored/eth-eip712-util.LICENSE.txt','vendored/ethereumjs-util.cjs.txt','vendored/ethereumjs-abi.cjs.txt','vendored/eth-eip712-util.cjs.txt'];
  const files=m.sources.map(s=>s.file);
  if(files.length!==requiredSources.length||new Set(files).size!==files.length||requiredSources.some(file=>!files.includes(file))) throw Error('Vendored source inventory incomplete');
  for(const o of m.observations) if(!o.markers?.length||!o.evidence||!o.scope||!Array.isArray(o.candidateVersions)) throw Error('Incomplete observed code evidence: '+o.name);
  for (const c of m.candidates) for (const n of c.notices) {
    if (sha256(readFileSync(join(noticeDir,n.file)))!==n.sha256) throw Error('Nested reference license changed: '+c.target);
  }
  for (const s of m.sources) {
    const bytes=readFileSync(join(noticeDir,s.file));
    const hash=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    if (hash!==s.gitBlobSha) throw Error('Vendored source or notice changed: '+s.file);
  }
  return m;
}

export const sourceDir = publicSourceDir;
export function sourceFiles(m=loadNestedInventory()) {
  const source=m.sources.find(s=>s.scope==='observed-vendored-source'&&s.license==='MPL-2.0');
  if (!source) throw Error('MPL covered source missing');
  const ref=m.candidates.find(c=>c.name==='ethereumjs-util'&&c.license==='MPL-2.0');
  if (!ref?.notices.length) throw Error('MPL license text missing');
  return {
    'ethereumjs-util.cjs.txt':readFileSync(join(noticeDir,source.file)),
    'MPL-2.0.txt':readFileSync(join(noticeDir,ref.notices[0].file)),
    'README.txt':Buffer.from('Source form of the MPL-2.0-covered vendored file distributed within the Clerk SDK. Unmodified copy from '+source.sourceUrl+'\nGit blob SHA: '+source.gitBlobSha+'\nThe original npm version is unresolved. See MPL-2.0.txt. The remainder of Nottiva is not licensed under MPL solely because of this file.\n'),
  };
}

export function loadSourceProvenance() {
  const p = JSON.parse(readFileSync(join(noticeDir,'source-provenance.json'),'utf8'));
  const required=['coinbase-root-mit','base-root-mit','web-vitals-source-copyright'];
  if (p.sourceAttributions.length!==required.length || required.some(id=>!p.sourceAttributions.some(s=>s.id===id))) throw Error('Source attribution inventory incomplete');
  if(p.cca.ref!=='9c780f11064e828622c4b8d52b5091012609aa52'||p.cca.evidence.rawBytes!==83300||p.cca.evidence.rawSha256!=='373bcdaea9398c1f586404f0a39045e09a11949d361ec9c58a46ca5e010f75a4') throw Error('CCA provenance changed; review required');
  for(const s of p.sourceAttributions) {
    const bytes=readFileSync(join(noticeDir,s.file));
    if(sha256(bytes)!==s.sha256) throw Error('Source attribution changed: '+s.id);
  }
  return p;
}

export function buildNotice(m = loadReviewedSdk()) {
  const original = readFileSync(originalPath);
  if (!original.length) throw new Error('Empty Angular third-party notice');
  const sections = [...m.components, ...m.additionalNotices].map(c => {
    const bytes = readFileSync(join(noticeDir,c.noticeFile));
    const blobHash = createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    if (blobHash !== c.noticeGitBlobSha) throw new Error('Original license text changed: '+c.target);
    const text = bytes.toString('utf8');
    if (!text.trim() || !text.includes('Copyright')) throw new Error('Missing original attribution: '+c.target);
    return '\n\n--- '+c.name+'@'+c.version+' ('+c.license+') ---\n'+
      'Scope: '+c.scope+'\nSource: '+(c.sourceUrl||c.tarball)+'\n'+text+
      (c.additionalAttribution?'\nAdditional source attribution:\n'+c.additionalAttribution+'\n':'');
  });
  const graph = JSON.parse(readFileSync(join(noticeDir,'upstream-candidates.json'),'utf8'));
  if (graph.source.commit !== 'ec91b9b1826328a327154d0f56ea928f57c277a7' ||
      graph.candidates.length !== 63 || new Set(graph.candidates.map(c=>c.target)).size !== 63) {
    throw Error('Upstream source candidate inventory changed; review required');
  }
  const groups = new Map();
  for (const c of graph.candidates) {
    if (!c.notices.length) {
      throw Error('Missing source notice '+c.target);
    }
    for (const n of c.notices) {
      const bytes = readFileSync(join(noticeDir,n.file));
      if (sha256(bytes) !== n.sha256) throw Error('Upstream source license text changed: '+c.target);
      if (c.scope === 'confirmed-embedded-covered-by-reviewed-inventory') continue;
      const group = groups.get(n.sha256) || { text: bytes.toString('utf8'), packages: [] };
      group.packages.push(c.target+' ('+c.license+') — '+c.tarball+' — '+n.sourcePath);
      groups.set(n.sha256,group);
    }
  }
  const nested = loadNestedInventory();
  for (const c of nested.candidates) for (const n of c.notices) {
    const bytes = readFileSync(join(noticeDir,n.file));
    if (sha256(bytes) !== n.sha256) throw Error('Nested reference license changed: '+c.target);
    const group = groups.get(n.sha256) || { text: bytes.toString('utf8'), packages: [] };
    group.packages.push(c.target+' ('+c.license+') — reference only — '+c.tarball+' — '+n.sourcePath);
    groups.set(n.sha256,group);
  }
  const vendored = nested.sources.filter(s=>s.file.endsWith('LICENSE.txt')).map(s=>
    '\n\n'+s.scope+' — '+s.sourceUrl+' ('+s.license+')\n'+readFileSync(join(noticeDir,s.file),'utf8')).join('');
  const sourceProvenance=loadSourceProvenance();
  const sourceGroups=new Map();
  for(const s of sourceProvenance.sourceAttributions){
    const group=sourceGroups.get(s.sha256)||{text:readFileSync(join(noticeDir,s.file),'utf8'),refs:[]};
    group.refs.push(s.scope+' — '+s.sourceUrl+' ('+s.license+')');
    sourceGroups.set(s.sha256,group);
  }
  const sourceNotices=[...sourceGroups.values()].map(g=>'\n\n'+g.refs.join('\n')+'\n'+g.text).join('');
  const observations = nested.observations.map(o=>o.name+' ('+o.license+') — '+o.scope+' — candidate versions: '+(o.candidateVersions.join(', ')||'unknown')+' — '+o.evidence).join('\n');
  const conservative = [...groups.values()].map(g=>'\n\n'+g.packages.join('\n')+'\n'+g.text).join('');
  return Buffer.concat([original,Buffer.from('\n\n=== Reviewed embedded SDK notices and supplemental attributions ===\n'+sections.join('')+
    '\n\n=== Conservative source-lock and nested reference notices (not all confirmed distributed) ===\n'+conservative+
    '\n\n=== Observed nested and vendored code (version uncertainty retained) ===\n'+observations+
    '\n\n=== Vendored source attributions ===\n'+vendored+sourceNotices+
    '\n\nMPL-2.0 covered vendored source is available with this distribution at ./third-party-source/ethereumjs-util.cjs.txt (unmodified copy of the Coinbase vendored source), and its original immutable URL is listed above and in ./third-party-source/README.txt. This does not relicense Nottiva.\n')]);

}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const m = loadReviewedSdk();
  const notice = buildNotice(m);
  writeFileSync(publicPath,notice);
  mkdirSync(sourceDir,{recursive:true});
  for(const [name,bytes] of Object.entries(sourceFiles())) writeFileSync(join(sourceDir,name),bytes);
  console.log('Prepared Web notice:',publicPath,'bytes:',statSync(publicPath).size,'sha256:',sha256(notice));
}
