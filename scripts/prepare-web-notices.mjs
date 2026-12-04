// Preserve Angular's notice and supplement verified prebundled Clerk components.
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const noticeDir = 'third-party/clerk-6.40.0';
export const originalPath = 'dist/todo-list/3rdpartylicenses.txt';
export const publicPath = 'dist/todo-list/browser/3rdpartylicenses.txt';
export const sha256 = data => createHash('sha256').update(data).digest('hex');

export function loadReviewedSdk() {
  const m = JSON.parse(readFileSync(join(noticeDir, 'inventory.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync('node_modules/@clerk/clerk-js/package.json', 'utf8'));
  if (pkg.version !== m.sdk.version || sha256(readFileSync(m.sdk.path)) !== m.sdk.sha256) {
    throw new Error('Clerk SDK changed: independently review bundled components and notices before release');
  }
  const mandatory = ['glob-to-regexp@0.4.1','browser-tabs-lock@1.3.0','@zxcvbn-ts/language-common@3.0.4','viem@2.38.6','ox@0.1.1'];
  const ids = m.components.map(c => c.name+'@'+c.version);
  if (new Set(ids).size !== ids.length || mandatory.some(id => !ids.includes(id))) throw new Error('Reviewed SDK inventory incomplete');
  return m;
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
      if (!['@types/prop-types@15.7.15','@types/react@18.3.28'].includes(c.target)) throw Error('Missing source notice '+c.target);
      continue; // type declarations, tracked in source evidence, not claimed as emitted JS.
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
  const conservative = [...groups.values()].map(g=>'\n\n'+g.packages.join('\n')+'\n'+g.text).join('');
  return Buffer.concat([original,Buffer.from('\n\n=== Reviewed embedded SDK notices and supplemental attributions ===\n'+sections.join('')+
    '\n\n=== Conservative source-lock candidate notices (not all confirmed distributed) ===\n'+conservative)]);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const m = loadReviewedSdk();
  const notice = buildNotice(m);
  writeFileSync(publicPath,notice);
  console.log('Prepared Web notice:',publicPath,'bytes:',statSync(publicPath).size,'sha256:',sha256(notice));
}
