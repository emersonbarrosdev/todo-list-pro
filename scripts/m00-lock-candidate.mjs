// Temporary M00 CI helper: report only public package metadata; never push or deploy.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const before = JSON.parse(execFileSync('git', ['show', 'HEAD:package-lock.json'], { encoding: 'utf8' }));
const after = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
for (const [key, value] of Object.entries(after.packages)) {
  if (value.resolved && !value.resolved.startsWith('https://registry.npmjs.org/')) {
    throw new Error('Unexpected registry resolution: ' + key);
  }
}
console.log('M00_MANIFEST ' + JSON.stringify(manifest));
const { packages, ...root } = after;
console.log('M00_LOCK_ROOT ' + JSON.stringify(root));
let changed = 0;
for (const key of [...new Set([...Object.keys(before.packages), ...Object.keys(packages)])].sort()) {
  const previous = before.packages[key];
  const current = packages[key];
  if (JSON.stringify(previous) !== JSON.stringify(current)) {
    console.log('M00_LOCK_ENTRY ' + JSON.stringify([key, current ?? null]));
    changed++;
  }
}
console.log('M00_LOCK_END ' + JSON.stringify({ changed, entries: Object.keys(packages).length }));
